// =====================================================================
// sfx.js  -  Efek suara (dibuat langsung dari kode, tanpa file) + pengatur BGM (file mp3)
//
// Cara pakai di scene mana pun:
//   SFX.play("click")                 bunyi sekali
//   SFX.loop("rain", 0.8)             bunyi terus-menerus (angka = kekuatan 0-1), panggil lagi untuk mengubah kekuatan
//   SFX.stopLoop("rain", 800)         hentikan bunyi terus-menerus (fade 800 ms)
//   SFX.playBgm(this, "camp")         putar BGM (lihat BGM_FILES di bawah)
//
// Browser baru mengizinkan suara setelah klik / tombol pertama. Itu normal.
// =====================================================================

const SFX = (() => {
    // ---------- BGM ----------
    // Lagu yang dipakai tiap bagian. Bagian dengan file yang sama = lagu tetap jalan, tidak mulai ulang.
    const BGM_FILES = {
        lobby: "assets/audio/lobby.mp3",     // lobby, guidebook, papan info, pilihan checkpoint
        poster: "assets/audio/poster.mp3",   // mulai dari dialog awal Kandi (setelah Start) + pilih karakter
        sangga: "assets/audio/poster.mp3",   // ikut lagu terakhir (poster)
        rumah: "assets/audio/rumah.mp3",     // termasuk HP WhatsUp
        bus: "assets/audio/bus.mp3",
        camp: "assets/audio/bus.mp3",        // ikut lagu terakhir (bus)
        rain: "assets/audio/bus.mp3"
    };
    // Kekerasan tiap lagu (0-1). Sengaja kecil supaya tidak menimpa efek suara.
    const BGM_VOLUME = {
        "assets/audio/lobby.mp3": 0.15,
        "assets/audio/poster.mp3": 0.15,
        "assets/audio/rumah.mp3": 0.15,
        "assets/audio/bus.mp3": 0.15
    };
    const BGM_FADE_IN = 1500;    // ms, lagu baru masuk pelan
    const BGM_FADE_OUT = 1200;   // ms, lagu lama keluar pelan
    const BGM_DUCK = 0.5;        // saat dialog / popup, BGM jadi 50%

    // ---------- pengaturan suara (disimpan di browser) ----------
    const KEY = "ifventure_audio";
    const st = (() => {
        const base = { sfx: true, bgm: true, sfxVol: 0.8, bgmVol: 0.7 };
        try { return { ...base, ...(JSON.parse(localStorage.getItem(KEY)) || {}) }; } catch (e) { return base; }
    })();
    const saveSt = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { } };

    let ctx = null, sfxBus = null, noiseBuf = null;
    const last = {};       // jeda minimum antar bunyi yang sama
    const loops = {};

    function init() {
        if (ctx) return ctx;
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
        // (tanpa kompresor: kompresor bawaan browser meredam bunyi pendek seperti blip dan langkah kaki)
        sfxBus = ctx.createGain();
        sfxBus.gain.value = st.sfx ? st.sfxVol : 0;
        sfxBus.connect(ctx.destination);
        noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
        const d = noiseBuf.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        return ctx;
    }
    // Satu AudioContext dipakai bersama oleh efek suara DAN Phaser (BGM, voice note).
    // iPhone/iPad sering "membekukan" suara (suspended / interrupted) saat pindah aplikasi, notifikasi,
    // atau layar dikunci, dan hanya mau menyalakan lagi kalau ada sentuhan. Jadi setiap sentuhan/klik
    // kita coba nyalakan lagi, supaya BGM dan voice note tidak hilang.
    const unlock = () => {
        init();
        if (ctx && ctx.state !== "running" && ctx.state !== "closed") ctx.resume().catch(() => { });
    };
    ["pointerdown", "pointerup", "touchstart", "touchend", "click", "keydown"]
        .forEach((ev) => window.addEventListener(ev, unlock, { capture: true, passive: true }));
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") unlock(); });
    window.addEventListener("focus", unlock);
    init();   // dibuat sekarang (masih "suspended") supaya Phaser bisa memakai context yang sama
    const ok = () => ctx && ctx.state === "running" && st.sfx;
    const rnd = (a, b) => a + Math.random() * (b - a);

    // ---------- bahan dasar ----------
    function out(node, pan) {
        if (pan && ctx.createStereoPanner) {
            const p = ctx.createStereoPanner();
            p.pan.value = Math.max(-1, Math.min(1, pan));
            node.connect(p); p.connect(sfxBus);
        } else node.connect(sfxBus);
    }
    // naik cepat (linear), lalu meluruh alami (bukan dipotong), supaya bunyi terdengar lembut dan bulat
    function env(g, t, a, peak, d) {
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(peak, t + a);
        g.gain.setTargetAtTime(0, t + a, d / 4);
    }
    // nada: type sine/triangle/square/sawtooth, f -> f2 meluncur
    function tone({ type = "sine", f = 440, f2 = 0, t = 0, a = 0.005, d = 0.1, vol = 0.2, pan = 0, lp = 0 }) {
        const now = ctx.currentTime + t;
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = type;
        o.frequency.setValueAtTime(f, now);
        if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + a + d);
        env(g, now, a, vol, d);
        let n = o;
        if (lp) { const fl = ctx.createBiquadFilter(); fl.type = "lowpass"; fl.frequency.value = lp; o.connect(fl); n = fl; }
        n.connect(g); out(g, pan);
        o.start(now); o.stop(now + a + d + 0.05);
    }
    // desis: filter bandpass/lowpass/highpass, f -> f2 meluncur
    function noise({ t = 0, a = 0.005, d = 0.1, vol = 0.2, filter = "bandpass", f = 1000, f2 = 0, q = 1, pan = 0 }) {
        const now = ctx.currentTime + t;
        const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
        s.buffer = noiseBuf; s.loop = true;
        fl.type = filter; fl.Q.value = q;
        fl.frequency.setValueAtTime(f, now);
        if (f2) fl.frequency.exponentialRampToValueAtTime(f2, now + a + d);
        env(g, now, a, vol, d);
        s.connect(fl); fl.connect(g); out(g, pan);
        s.start(now, rnd(0, 1.5)); s.stop(now + a + d + 0.05);
    }

    // ---------- resep bunyi ----------
    const R = {
        // dialog: "pop" lembut seperti gelembung, nada sedikit acak supaya tidak terdengar seperti robot
        blip() {
            const f = rnd(540, 640);
            tone({ type: "sine", f, f2: f * 0.8, a: 0.004, d: 0.055, vol: 0.06 });
            tone({ type: "triangle", f: f / 2, f2: f * 0.42, a: 0.004, d: 0.045, vol: 0.025 });
        },
        // ketuk kayu
        click() {
            noise({ filter: "bandpass", f: 1900, q: 4, d: 0.03, vol: 0.22 });
            tone({ f: 340, f2: 190, d: 0.05, vol: 0.1 });
        },
        select() { tone({ type: "triangle", f: 620, f2: 900, d: 0.08, vol: 0.12 }); },
        confirm() {
            tone({ type: "triangle", f: 523, d: 0.09, vol: 0.13 });
            tone({ type: "triangle", f: 784, t: 0.08, d: 0.16, vol: 0.13 });
        },
        whoosh() { noise({ filter: "bandpass", f: 400, f2: 2200, q: 0.8, a: 0.06, d: 0.2, vol: 0.22 }); },
        whooshDown() { noise({ filter: "bandpass", f: 2200, f2: 380, q: 0.8, a: 0.04, d: 0.22, vol: 0.2 }); },
        thud() {
            tone({ f: 150, f2: 60, d: 0.15, vol: 0.16 });
            noise({ filter: "lowpass", f: 320, d: 0.08, vol: 0.12 });
        },
        boardDrop() { R.whooshDown(); setTimeout(() => ok() && R.thud(), 380); },
        // lembar buku dibalik: desir kertas (naik lalu turun) + gemerisik halus + tepukan kecil saat lembar jatuh
        page() {
            noise({ filter: "bandpass", f: 1400, f2: 4200, q: 0.6, a: 0.07, d: 0.16, vol: 0.2 });
            noise({ filter: "highpass", f: 5000, a: 0.05, d: 0.12, vol: 0.06 });
            for (let i = 0; i < 7; i++) noise({ filter: "highpass", f: rnd(3000, 6500), q: 1, t: rnd(0.02, 0.2), a: 0.002, d: 0.008, vol: rnd(0.04, 0.09) });
            noise({ filter: "lowpass", f: 1100, t: 0.21, a: 0.004, d: 0.05, vol: 0.12 });
        },
        // buku dibuka: sampul berat "dug" pelan, lalu satu lembar terbalik
        bookOpen() {
            noise({ filter: "lowpass", f: 380, a: 0.003, d: 0.09, vol: 0.32 });
            tone({ f: 120, f2: 75, d: 0.1, vol: 0.1 });
            setTimeout(() => ok() && R.page(), 140);
        },
        // buku ditutup: lembar-lembar menyatu lalu "plok"
        bookClose() {
            noise({ filter: "bandpass", f: 3000, f2: 1200, q: 0.7, a: 0.03, d: 0.08, vol: 0.12 });
            noise({ filter: "lowpass", f: 450, t: 0.08, a: 0.002, d: 0.08, vol: 0.38 });
            tone({ f: 105, f2: 60, t: 0.08, d: 0.11, vol: 0.13 });
        },
        // tombol Next di papan materi: ketuk kayu ringan + nada naik pendek
        next() {
            noise({ filter: "bandpass", f: 2000, q: 3, d: 0.025, vol: 0.18 });
            tone({ type: "triangle", f: 587, f2: 784, t: 0.02, d: 0.09, vol: 0.09 });
        },
        locked() {
            noise({ filter: "bandpass", f: 2600, q: 6, d: 0.03, vol: 0.35 });
            noise({ filter: "bandpass", f: 2400, q: 6, t: 0.07, d: 0.03, vol: 0.3 });
        },
        correct() {
            tone({ type: "triangle", f: 660, d: 0.08, vol: 0.12 });
            tone({ type: "triangle", f: 880, t: 0.07, d: 0.08, vol: 0.12 });
            tone({ type: "triangle", f: 1320, t: 0.14, d: 0.22, vol: 0.11 });
        },
        wrong() {
            tone({ type: "triangle", f: 330, f2: 300, d: 0.12, vol: 0.13 });
            tone({ type: "triangle", f: 247, f2: 215, t: 0.13, d: 0.22, vol: 0.13 });
        },
        coin() {
            tone({ type: "triangle", f: 988, d: 0.06, vol: 0.09 });
            tone({ type: "triangle", f: 1319, t: 0.06, d: 0.2, vol: 0.09 });
            tone({ f: 2637, t: 0.06, d: 0.12, vol: 0.025 });
        },
        sparkle() {
            [1568, 2093, 2637].forEach((f, i) => tone({ f, t: i * 0.05, d: 0.12, vol: 0.07 }));
        },
        // bar XP: k = 0..1 makin tinggi
        xpTick(o = {}) { tone({ f: 700 + (o.k || 0) * 600, d: 0.035, vol: 0.035 }); },
        xpFull() { tone({ type: "triangle", f: 880, f2: 1760, d: 0.25, vol: 0.07 }); },
        levelUp() {
            [523, 659, 784, 1047].forEach((f, i) => tone({ type: "triangle", f, t: i * 0.09, d: 0.18, vol: 0.12 }));
            tone({ f: 1047, t: 0.38, d: 0.7, vol: 0.06 });
            tone({ f: 1319, t: 0.38, d: 0.7, vol: 0.05 });
            noise({ filter: "highpass", f: 6000, t: 0.38, a: 0.05, d: 0.5, vol: 0.025 });
        },
        deduct() { tone({ type: "triangle", f: 440, f2: 300, d: 0.2, vol: 0.1 }); },
        // ponsel
        notif() {
            tone({ f: 880, d: 0.1, vol: 0.1 }); tone({ type: "triangle", f: 440, d: 0.08, vol: 0.03 });
            tone({ f: 1175, t: 0.1, d: 0.25, vol: 0.1 });
        },
        send() {
            noise({ filter: "bandpass", f: 800, f2: 3000, q: 1, d: 0.12, vol: 0.08 });
            tone({ f: 600, f2: 1200, d: 0.08, vol: 0.05 });
        },
        // mesin ketik: "klak" tajam huruf + "tok" badan mesin, sedikit acak tiap tombol
        key() {
            noise({ filter: "highpass", f: rnd(3200, 4200), q: 1, a: 0.001, d: 0.012, vol: 0.1 });
            noise({ filter: "bandpass", f: rnd(800, 1100), q: 2.5, t: 0.004, a: 0.001, d: 0.03, vol: 0.12 });
            tone({ f: rnd(150, 190), f2: 110, t: 0.004, d: 0.03, vol: 0.04 });
        },
        // mesin ketik di akhir baris: "ting"
        keyBell() { tone({ f: 2100, d: 0.4, vol: 0.06 }); tone({ f: 4200, d: 0.25, vol: 0.02 }); },
        door() {
            tone({ f: 115, f2: 80, d: 0.1, vol: 0.22 }); noise({ filter: "lowpass", f: 450, d: 0.06, vol: 0.12 });
            tone({ f: 110, f2: 78, t: 0.15, d: 0.1, vol: 0.2 }); noise({ filter: "lowpass", f: 450, t: 0.15, d: 0.06, vol: 0.1 });
        },
        pop() { tone({ f: 420, f2: 900, d: 0.07, vol: 0.1 }); },
        popDown() { tone({ f: 720, f2: 300, d: 0.08, vol: 0.09 }); },
        ding() { tone({ f: 1320, d: 0.14, vol: 0.06 }); tone({ f: 1980, t: 0.02, d: 0.1, vol: 0.025 }); },
        drip() { tone({ f: rnd(1300, 1900), f2: 2600, d: 0.03, vol: 0.06 }); },
        // langkah kaki di tanah (o.vol untuk partner yang lebih pelan)
        step(o = {}) {
            const v = o.vol ?? 1;
            noise({ filter: "lowpass", f: rnd(320, 480), q: 0.7, d: 0.045, vol: 0.22 * v, pan: o.pan || 0 });
            tone({ f: rnd(80, 100), d: 0.035, vol: 0.08 * v });
        },
        // ---------- reaksi karakter yang lucu (tipis) ----------
        boing() {
            tone({ f: 220, f2: 520, d: 0.09, vol: 0.07 });
            tone({ f: 520, f2: 320, t: 0.09, d: 0.12, vol: 0.05 });
        },
        hop() { tone({ f: 330, f2: 600, d: 0.08, vol: 0.06 }); },
        wobble() { [0, 1, 2, 3].forEach((i) => tone({ f: i % 2 ? 620 : 500, t: i * 0.06, d: 0.05, vol: 0.07 })); },
        huh() { tone({ type: "triangle", f: 300, f2: 540, a: 0.01, d: 0.18, vol: 0.08 }); },
        giggle() { [900, 1010, 1130].forEach((f, i) => tone({ f, f2: f * 0.9, t: i * 0.07, d: 0.05, vol: 0.07 })); },
        laugh() { [800, 900, 820, 940].forEach((f, i) => tone({ f, f2: f * 0.85, t: i * 0.08, d: 0.06, vol: 0.07 })); },
        sick() {
            tone({ f: 210, f2: 150, d: 0.22, vol: 0.07 });
            tone({ f: 180, f2: 120, t: 0.2, d: 0.26, vol: 0.065 });
        },
        yell() {
            tone({ f: 95, f2: 55, d: 0.25, vol: 0.25 });
            noise({ filter: "lowpass", f: 220, d: 0.2, vol: 0.12 });
        },
        // ---------- quest ----------
        splash() { noise({ filter: "bandpass", f: 1500, f2: 600, q: 1, d: 0.12, vol: 0.3 }); },
        pour(o = {}) {   // air dituang (o.dur detik, o.low untuk air dibuang)
            const dur = o.dur || 1, base = o.low ? 420 : 680;
            noise({ filter: "bandpass", f: base, q: 1.1, a: 0.06, d: dur, vol: 0.16 });
            for (let i = 0; i < dur / 0.09; i++) noise({ filter: "bandpass", f: base + rnd(-120, 320), q: 3, t: i * 0.09, d: 0.06, vol: 0.18 });
        },
        rub(o = {}) {
            const n = o.n || 6;
            for (let i = 0; i < n; i++) noise({ filter: "lowpass", f: rnd(700, 1100), q: 1.5, t: i * 0.17, a: 0.02, d: 0.08, vol: 0.22 });
        },
        tug() {
            noise({ filter: "bandpass", f: 320, f2: 160, q: 3, a: 0.01, d: 0.12, vol: 0.2 });
            tone({ f: 110, f2: 70, t: 0.02, d: 0.1, vol: 0.12 });
        },
        stake() {
            tone({ f: 120, f2: 45, d: 0.28, vol: 0.25 });
            noise({ filter: "lowpass", f: 260, d: 0.16, vol: 0.18 });
        },
        slip() {
            noise({ filter: "bandpass", f: 2000, f2: 500, q: 2, d: 0.25, vol: 0.13 });
            tone({ f: 600, f2: 250, d: 0.2, vol: 0.05 });
        },
        fly() { noise({ filter: "bandpass", f: 500, f2: 2500, q: 1, a: 0.2, d: 0.6, vol: 0.28 }); },
        fireUp() {
            noise({ filter: "lowpass", f: 300, f2: 2600, a: 0.03, d: 0.35, vol: 0.16 });
            for (let i = 0; i < 4; i++) noise({ filter: "highpass", f: 2800, t: 0.1 + i * rnd(0.04, 0.09), d: 0.012, vol: 0.09 });
        },
        fizz() { noise({ filter: "highpass", f: 2500, f2: 900, a: 0.01, d: 0.35, vol: 0.08 }); },
        fireOut() { noise({ filter: "highpass", f: 2200, f2: 500, a: 0.02, d: 1.2, vol: 0.13 }); },
        fireLit() { R.fireUp(); setTimeout(() => ok() && R.sparkle(), 250); },
        thunder() {
            noise({ filter: "highpass", f: 1500, d: 0.08, vol: 0.2 });
            noise({ filter: "lowpass", f: 900, f2: 70, a: 0.02, d: 2.2, vol: 0.4 });
            tone({ f: 55, f2: 38, a: 0.05, d: 1.5, vol: 0.18 });
        },
        // kendaraan lewat dari kiri ke kanan (o.dur detik, o.kind: bus/mobil/truk/motor)
        vehicle(o = {}) {
            const dur = o.dur || 4, now = ctx.currentTime;
            const kind = o.kind || "mobil";
            const big = kind === "bus" || kind === "truk", moto = kind === "motor";
            const g = ctx.createGain(), p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
            const peak = (moto ? 0.25 : big ? 0.5 : 0.4);
            g.gain.setValueAtTime(0.0001, now);
            g.gain.exponentialRampToValueAtTime(peak, now + dur * 0.5);
            g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
            if (p) { p.pan.setValueAtTime(-0.9, now); p.pan.linearRampToValueAtTime(0.9, now + dur); g.connect(p); p.connect(sfxBus); } else g.connect(sfxBus);
            const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter();
            s.buffer = noiseBuf; s.loop = true; fl.type = "lowpass"; fl.frequency.value = big ? 420 : moto ? 1400 : 700;
            s.connect(fl); fl.connect(g); s.start(now); s.stop(now + dur + 0.1);
            const o2 = ctx.createOscillator(), f2 = ctx.createBiquadFilter(), g2 = ctx.createGain();
            o2.type = "sawtooth"; o2.frequency.value = big ? 48 : moto ? 130 : 70;
            f2.type = "lowpass"; f2.frequency.value = moto ? 900 : 260; g2.gain.value = moto ? 0.5 : 0.7;
            o2.connect(f2); f2.connect(g2); g2.connect(g); o2.start(now); o2.stop(now + dur + 0.1);
        }
    };

    // jeda minimum (ms) supaya bunyi tidak menumpuk
    const GAP = { blip: 55, key: 45, step: 90, ding: 250, xpTick: 60, drip: 40, click: 40, pop: 40, vehicle: 0 };

    function play(name, o) {
        if (!ok() || !R[name]) return;
        const t = performance.now(), gap = GAP[name] ?? 20;
        if (last[name] && t - last[name] < gap) return;
        last[name] = t;
        try { R[name](o || {}); } catch (e) { /* abaikan bunyi yang gagal */ }
    }

    // ---------- bunyi terus-menerus ----------
    const LOOPS = {
        rain(L) {   // hujan: dua lapis desis
            const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
            const f1 = ctx.createBiquadFilter(); f1.type = "bandpass"; f1.frequency.value = 1100; f1.Q.value = 0.5;
            const f2 = ctx.createBiquadFilter(); f2.type = "highpass"; f2.frequency.value = 4500;
            const g2 = ctx.createGain(); g2.gain.value = 0.35;
            s.connect(f1); f1.connect(L.gain); s.connect(f2); f2.connect(g2); g2.connect(L.gain);
            s.start(); L.nodes.push(s);
            L.max = 0.24;
        },
        drizzle(L) {
            const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
            const f = ctx.createBiquadFilter(); f.type = "highpass"; f.frequency.value = 3800;
            s.connect(f); f.connect(L.gain); s.start(); L.nodes.push(s);
            L.max = 0.045;
            L.timer = setInterval(() => { if (Math.random() < 0.5 * L.level) play("drip"); }, 220);
        },
        engine(L) {   // dengung mesin bus
            const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = 46;
            const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 170;
            const lfo = ctx.createOscillator(), lg = ctx.createGain();
            lfo.frequency.value = 2.6; lg.gain.value = 0.25;
            const g = ctx.createGain(); g.gain.value = 1;
            lfo.connect(lg); lg.connect(g.gain);
            o.connect(f); f.connect(g); g.connect(L.gain);
            const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
            const nf = ctx.createBiquadFilter(); nf.type = "lowpass"; nf.frequency.value = 220;
            const ng = ctx.createGain(); ng.gain.value = 0.6;
            s.connect(nf); nf.connect(ng); ng.connect(L.gain);
            o.start(); lfo.start(); s.start(); L.nodes.push(o, lfo, s);
            L.max = 0.07;
        },
        fire(L) {   // api unggun berderak
            const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
            const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 650;
            s.connect(f); f.connect(L.gain); s.start(); L.nodes.push(s);
            L.max = 0.06;
            L.timer = setInterval(() => {
                if (!ok() || Math.random() > 0.25 + 0.6 * L.level) return;
                noise({ filter: "highpass", f: rnd(2200, 4200), d: 0.01, vol: 0.05 + 0.07 * L.level });
            }, 70);
        }
    };

    function loop(name, level = 1) {
        if (!init() || !LOOPS[name]) return;
        level = Math.max(0, Math.min(1, level));
        let L = loops[name];
        if (!L) {
            L = loops[name] = { gain: ctx.createGain(), nodes: [], level, max: 0.1, timer: null };
            L.gain.gain.value = 0.0001;
            L.gain.connect(sfxBus);
            LOOPS[name](L);
        }
        L.level = level;
        L.gain.gain.setTargetAtTime(Math.max(0.0001, L.max * level), ctx.currentTime, 0.15);
    }

    function stopLoop(name, fadeMs = 400) {
        const L = loops[name];
        if (!L) return;
        delete loops[name];
        if (L.timer) clearInterval(L.timer);
        L.gain.gain.setTargetAtTime(0.0001, ctx.currentTime, fadeMs / 4000);
        setTimeout(() => { L.nodes.forEach((n) => { try { n.stop(); } catch (e) { } }); try { L.gain.disconnect(); } catch (e) { } }, fadeMs + 100);
    }
    const stopAllLoops = (fadeMs = 300) => Object.keys(loops).forEach((k) => stopLoop(k, fadeMs));

    // ---------- BGM (file mp3 lewat Phaser) ----------
    const bgm = { key: null, sound: null, base: 1, duck: 1 };
    function bgmTarget() { return st.bgm ? st.bgmVol * bgm.base * bgm.duck : 0; }
    // ubah volume pelan-pelan (fade). Fade lama pada lagu yang sama dibatalkan dulu supaya tidak saling tarik.
    function fadeTo(sound, to, ms, done) {
        if (sound._fadeT) clearInterval(sound._fadeT);
        const from = sound._vol ?? sound.volume, steps = Math.max(1, Math.round(ms / 40));
        let i = 0;
        const t = setInterval(() => {
            i++;
            const k = i / steps, v = from + (to - from) * (k * k * (3 - 2 * k));   // kurva halus
            try { sound.setVolume(v); sound._vol = v; } catch (e) { clearInterval(t); return; }
            if (i >= steps) { clearInterval(t); sound._fadeT = null; if (done) done(); }
        }, 40);
        sound._fadeT = t;
        return t;
    }
    const bgmKey = (file) => "bgm_" + file.split("/").pop().replace(/\.\w+$/, "");
    // ---------- BGM diunduh belakangan (tidak menahan layar loading) ----------
    // Dulu semua lagu (±20 MB) diunduh sebelum lobby muncul, jadi loading awal lama sekali.
    // Sekarang lagu baru diunduh saat dibutuhkan, di latar belakang. Selama diunduh, game tetap jalan;
    // lagunya langsung diputar begitu siap. Setelah itu lagu-lagu berikutnya ikut diunduh satu per satu.
    const BGM_ORDER = ["lobby", "poster", "rumah", "bus"];   // urutan unduh di latar belakang
    const bgmLoading = {};      // key -> Promise
    let bgmGame = null, bgmWant = null;
    function fetchBgm(game, file) {
        const key = bgmKey(file);
        if (game.cache.audio.exists(key)) return Promise.resolve(key);
        if (bgmLoading[key]) return bgmLoading[key];
        const ac = game.sound && game.sound.context;
        if (!ac) return Promise.reject(new Error("no audio context"));
        bgmLoading[key] = fetch(file)
            .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.arrayBuffer(); })
            .then((buf) => new Promise((ok, fail) => ac.decodeAudioData(buf, ok, fail)))
            .then((audio) => { if (!game.cache.audio.exists(key)) game.cache.audio.add(key, audio); return key; })
            .catch((e) => { delete bgmLoading[key]; throw e; });   // gagal (mis. offline): boleh dicoba lagi nanti
        return bgmLoading[key];
    }
    // unduh lagu berikutnya yang belum ada, satu per satu, supaya pindah bagian tidak menunggu
    function prefetchBgm() {
        if (!bgmGame) return;
        const next = BGM_ORDER.map((n) => BGM_FILES[n]).find((f) => f && !bgmGame.cache.audio.exists(bgmKey(f)) && !bgmLoading[bgmKey(f)]);
        if (next) fetchBgm(bgmGame, next).then(prefetchBgm, () => { });
    }
    function loadBgm(scene) { bgmGame = scene.sys.game; }   // (tidak lagi mengunduh semua lagu di awal)
    function playBgm(scene, name) {
        const file = BGM_FILES[name];
        if (!file) return;                       // bagian tanpa lagu: lagu terakhir tetap jalan
        const key = bgmKey(file);
        bgmGame = scene.sys.game;
        bgmWant = name;
        if (bgm.key === key && bgm.sound) return;   // lagu sama: lanjut terus, tidak mulai ulang
        if (!scene.cache.audio.exists(key)) {
            // belum diunduh: unduh dulu, lalu putar kalau bagian ini masih membutuhkannya
            fetchBgm(scene.sys.game, file).then(() => {
                if (bgmWant === name) playBgm(scene.sys.game.scene.getScenes(true)[0] || scene, name);
                prefetchBgm();
            }, () => { });
            return;
        }
        if (scene.sound.locked) {                   // browser belum mengizinkan suara: tunggu klik pertama
            scene.sound.once("unlocked", () => playBgm(scene, name));
            return;
        }
        stopBgm(BGM_FADE_OUT);
        const snd = scene.sound.add(key, { loop: true, volume: 0 });
        bgm.key = key; bgm.sound = snd; bgm.base = BGM_VOLUME[file] ?? 0.15;
        snd.play();
        snd.setVolume(0); snd._vol = 0;          // mulai dari senyap. Volume dicatat sendiri karena nilai baca dari browser bisa telat
        fadeTo(snd, bgmTarget(), BGM_FADE_IN);
        prefetchBgm();
    }
    function stopBgm(ms = BGM_FADE_OUT) {
        const s = bgm.sound;
        bgm.key = null; bgm.sound = null;
        if (s) fadeTo(s, 0, ms, () => { try { s.stop(); s.destroy(); } catch (e) { } });
    }
    // BGM mengecil saat dialog / popup
    function duck(on) {
        bgm.duck = on ? BGM_DUCK : 1;
        if (bgm.sound) fadeTo(bgm.sound, bgmTarget(), 300);
    }

    // ---------- pengaturan (dipakai menu home) ----------
    function setSfx(on) {
        st.sfx = !!on; saveSt();
        if (sfxBus) sfxBus.gain.setTargetAtTime(st.sfx ? st.sfxVol : 0, ctx.currentTime, 0.05);
    }
    function setBgm(on) {
        st.bgm = !!on; saveSt();
        if (bgm.sound) fadeTo(bgm.sound, bgmTarget(), 300);
    }

    // langkah kaki selama ms milidetik (untuk karakter yang berjalan dengan tween)
    function steps(scene, ms, o = {}) {
        const every = o.every || 300;
        const n = Math.max(1, Math.floor(ms / every));
        return scene.time.addEvent({ delay: every, repeat: n - 1, callback: () => play("step", o) });
    }

    return {
        play, loop, stopLoop, stopAllLoops, steps,
        loadBgm, playBgm, stopBgm, duck,
        context: () => init(),   // dipakai config Phaser (main.js): audio: { context: SFX.context() }
        wake: unlock,            // panggil sebelum memutar suara penting (mis. voice note)
        setSfx, setBgm,
        _debug: () => ({ ctx, bus: sfxBus, names: Object.keys(R) }),   // untuk pengecekan
        get sfxOn() { return st.sfx; },
        get bgmOn() { return st.bgm; }
    };
})();

window.SFX = SFX;
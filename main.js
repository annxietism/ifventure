// ==== FIX LAYAR HP/TABLET (tidak perlu ubah style.css / index.html) ====
(function fixMobileLayout() {
    // meta viewport: kunci zoom & pakai seluruh layar
    let vp = document.querySelector('meta[name="viewport"]');
    if (!vp) { vp = document.createElement("meta"); vp.name = "viewport"; document.head.appendChild(vp); }
    vp.content = "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover";

    // CSS: halaman tidak bisa scroll, tinggi = layar yang benar-benar terlihat
    const css = document.createElement("style");
    css.textContent = `
        html, body { margin:0 !important; padding:0 !important; width:100%; height:100%;
            overflow:hidden !important; background:#000; overscroll-behavior:none; touch-action:none; }
        body { position:fixed; inset:0; }
        #game-container { position:fixed; inset:0; display:block !important; padding:0 !important; margin:0 !important; width:100vw; height:100vh; height:100dvh; }
        #game-container canvas { display:block; }
    `;
    document.head.appendChild(css);
})();

// ==== KOTAK KETIK UNTUK HP / TABLET (IFV_TYPE) ====
// Di HP/tablet, keyboard layar menutupi bagian bawah game. Saat pemain mengetuk kotak ketik,
// layar game di-zoom otomatis ke area kotak itu (misalnya kolom ketik WhatsUp) supaya terlihat
// di atas keyboard. Saat keyboard ditutup, zoom kembali normal. Autocorrect dimatikan.
// Di laptop/PC tidak ada zoom.
// Dipakai di chat.js dan camp.js:
//     IFV_TYPE.bind(el, scene, { zoom: () => ({ x, y, w, h }),   // area yang ditampilkan (koordinat game 1920x1080)
//                                place: () => posisikanKotak() })  // dipanggil ulang selama zoom
const IFV_TYPE = (() => {
    const isTouch = () => (window.matchMedia && matchMedia("(pointer: coarse)").matches) || navigator.maxTouchPoints > 1;
    let cur = null, raf = 0, base = null, last = "", endT = 0, canvasEl = null;
    // yang di-zoom canvas-nya (bukan wadahnya), supaya ukuran game Phaser tidak ikut berubah
    const box = () => canvasEl;

    function apply(z) {
        const c = box();
        if (!c) return;
        c.style.transformOrigin = "0 0";
        c.style.transition = "transform .25s ease-out";
        const t = z ? `translate(${z.tx.toFixed(1)}px, ${z.ty.toFixed(1)}px) scale(${z.s.toFixed(3)})` : "";
        if (t !== last) { c.style.transform = t; last = t; }
    }

    function compute() {
        const o = cur.opts, r = o.zoom && o.zoom();
        // ukuran canvas tanpa zoom, diukur ulang tiap frame (di Android layar ikut mengecil saat keyboard muncul)
        if (canvasEl) base = { left: canvasEl.offsetLeft, top: canvasEl.offsetTop, width: canvasEl.offsetWidth };
        if (!r || !base || !base.width) return null;
        const vv = window.visualViewport;
        const vx = vv ? vv.offsetLeft : 0, vy = vv ? vv.offsetTop : 0;
        const vw = vv ? vv.width : innerWidth, vh = vv ? vv.height : innerHeight;
        const k = base.width / 1920;
        // ukuran area di layar (sebelum zoom)
        const rx = base.left + r.x * k, ry = base.top + r.y * k, rw = r.w * k, rh = r.h * k;
        const s = Math.max(1, Math.min(3, (vw * 0.96) / rw, (vh * 0.94) / rh));
        // taruh area di tengah bagian layar yang terlihat (di atas keyboard).
        // transform dihitung dari pojok kiri atas canvas (transform-origin 0 0)
        const tx = vx + vw / 2 - base.left - s * (rx + rw / 2 - base.left);
        const ty = vy + vh / 2 - base.top - s * (ry + rh / 2 - base.top);
        return { s, tx, ty };
    }

    // --- deteksi keyboard layar ---
    // Tinggi layar penuh dicatat saat tidak sedang mengetik. Kalau area terlihat jauh lebih pendek,
    // berarti keyboard sedang terbuka.
    const vvH = () => (window.visualViewport ? window.visualViewport.height : innerHeight);
    let fullH = vvH(), seenKb = false, startAt = 0;
    const kbOpen = () => fullH - vvH() > 120;
    const remember = () => { if (!cur) fullH = vvH(); };
    if (window.visualViewport) window.visualViewport.addEventListener("resize", remember);
    window.addEventListener("resize", remember);
    window.addEventListener("orientationchange", () => setTimeout(remember, 400));

    function tick() {
        raf = requestAnimationFrame(tick);
        if (cur) {
            if (!cur.el.isConnected || cur.el.style.visibility === "hidden") { stop(); return; }
            if (kbOpen()) {
                seenKb = true;
                apply(compute());              // keyboard terbuka: zoom ke kotak ketik
            } else if (seenKb) {
                const el = cur.el;             // keyboard baru saja diturunkan: kembalikan zoom
                stop();
                el.blur();
                return;
            } else {
                apply(null);                   // keyboard belum muncul (atau pakai keyboard fisik): tanpa zoom
            }
        } else if (performance.now() > endT) {
            cancelAnimationFrame(raf); raf = 0;
        }
        // kotak ketik & sentuhan Phaser ikut posisi baru
        const g = lastGame;
        if (g && g.scale) g.scale.updateBounds();
        if (lastRec && lastRec.opts.place) { try { lastRec.opts.place(); } catch (e) { } }
    }
    let lastGame = null, lastRec = null;

    function start(rec) {
        // ukuran canvas tanpa zoom (offset* tidak terpengaruh transform)
        const cv = rec.scene.game.canvas;
        canvasEl = cv;
        if (!cur) { fullH = Math.max(fullH, vvH()); seenKb = false; startAt = performance.now(); }
        base = { left: cv.offsetLeft, top: cv.offsetTop, width: cv.offsetWidth };
        cur = rec; lastRec = rec; lastGame = rec.scene.game;
        if (!raf) raf = requestAnimationFrame(tick);
    }

    function stop() {
        cur = null;
        seenKb = false;
        apply(null);
        base = null;
        endT = performance.now() + 400;   // tetap rapikan posisi selama animasi zoom-out
        if (!raf) raf = requestAnimationFrame(tick);
        setTimeout(() => { if (!cur) { window.scrollTo(0, 0); window.dispatchEvent(new Event("resize")); } }, 300);
    }

    function bind(el, scene, opts = {}) {
        el.setAttribute("autocomplete", "off");
        el.setAttribute("autocorrect", "off");
        el.setAttribute("autocapitalize", "off");
        el.setAttribute("spellcheck", "false");
        el.setAttribute("enterkeyhint", "send");
        if (!isTouch()) return el;   // laptop/PC: tanpa zoom
        const rec = { el, scene, opts };
        el.addEventListener("focus", () => start(rec));
        el.addEventListener("blur", () => setTimeout(() => {
            if (cur === rec && document.activeElement !== el) stop();
        }, 150));
        return el;
    }

    return { bind, isTouch, stop };
})();
window.IFV_TYPE = IFV_TYPE;

// ===================================
// WATERMARK (tampil di semua scene)
// ===================================

const WATERMARK = {
    text: "© 2026 Ananda A.A & Helga P.O · v1.0",
    corner: "bottom-left",   // "bottom-left" atau "top-left"
    margin: 18,              // jarak dari tepi layar
    size: 20,                // ukuran huruf (px)
    alpha: 0.5               // 0 = tak terlihat, 1 = penuh
};

class WatermarkScene extends Phaser.Scene {
    constructor() { super({ key: "Watermark", active: true }); }

    create() {
        const W = WATERMARK, top = W.corner === "top-left";
        this.add.text(W.margin, top ? W.margin : 1080 - W.margin, W.text, {
            fontFamily: "King", fontSize: W.size + "px", color: "#ffffff",
            stroke: "#000000", strokeThickness: 4
        }).setOrigin(0, top ? 0 : 1).setAlpha(W.alpha);
        this.input.enabled = false;   // tidak menghalangi klik
        this.makeNetBanner();
    }

    // ---------- tanda online / offline ----------
    // Muncul kecil di tengah atas. Offline: tetap tampil sampai jaringan kembali.
    // Online lagi: tampil sebentar lalu hilang.
    makeNetBanner() {
        const c = this.add.container(960, -60).setDepth(1000);
        const bg = this.add.graphics();
        const dot = this.add.circle(0, 0, 9, 0xffffff);
        const t = this.add.text(0, 0, "", { fontFamily: "King", fontSize: "26px", color: "#ffffff" }).setOrigin(0, 0.5);
        c.add([bg, dot, t]);
        let hideT = null;
        const show = (online) => {
            if (hideT) { hideT.remove(false); hideT = null; }
            t.setText(online ? "You're back online" : "You're offline. Check your connection");
            const col = online ? 0x2e7d32 : 0xb71c1c;
            const w = t.width + 76, h = 50;
            bg.clear();
            bg.fillStyle(0x000000, 0.25).fillRoundedRect(-w / 2 + 3, -h / 2 + 4, w, h, 25);
            bg.fillStyle(col, 0.95).fillRoundedRect(-w / 2, -h / 2, w, h, 25);
            bg.lineStyle(3, 0xffffff, 0.85).strokeRoundedRect(-w / 2, -h / 2, w, h, 25);
            dot.setPosition(-w / 2 + 28, 0).setFillStyle(online ? 0xb9f6ca : 0xffcdd2);
            t.setPosition(-w / 2 + 48, 1);
            this.tweens.killTweensOf(c);
            this.tweens.add({ targets: c, y: 42, duration: 320, ease: "Back.Out" });
            if (online) hideT = this.time.delayedCall(2500, () => this.tweens.add({ targets: c, y: -60, duration: 300, ease: "Quad.In" }));
        };
        const onOff = () => show(false), onOn = () => show(true);
        window.addEventListener("offline", onOff);
        window.addEventListener("online", onOn);
        this.events.once("shutdown", () => { window.removeEventListener("offline", onOff); window.removeEventListener("online", onOn); });
        if (navigator.onLine === false) show(false);
    }

    update() {
        // kalau ada scene lain yang naik ke atas, watermark ikut naik lagi
        const list = this.scene.manager.scenes;
        if (list[list.length - 1] !== this) this.scene.bringToTop();
    }
}

const config = {
    type: Phaser.AUTO,
    parent: "game-container",
    scale: {
        mode: Phaser.Scale.FIT,
        autoCenter: Phaser.Scale.CENTER_BOTH,
        width: 1920,
        height: 1080
    },
    backgroundColor: "#000000",
    // pakai AudioContext yang sama dengan sfx.js, supaya suara bisa dinyalakan lagi di iPhone/iPad
    audio: (window.SFX && SFX.context && SFX.context()) ? { context: SFX.context() } : {},
    
    scene: [
    { key: "Lobby", preload: preload, create: create },
    SanggaScene,
    RumahScene,
    ChatScene,
    BusScene,
    CampScene,
    MarketScene,        // market.js (dibuka dari tombol Market di lobby)
    CharacterBookScene, // characters.js (dibuka dari tombol Characters di lobby)
    WatermarkScene      // selalu paling atas, di semua scene
]
};

// ===================================
// PRELOAD
// ===================================

function preload() {

    // ---------- layar loading (bar + persen), supaya layar tidak hitam saat mengunduh ----------
    {
        const lw = 640, lh = 26, lx = 960 - lw / 2, ly = 560;
        const box = this.add.graphics();
        box.fillStyle(0xffffff, 0.12).fillRoundedRect(lx - 6, ly - 6, lw + 12, lh + 12, 18);
        const bar = this.add.graphics();
        const label = this.add.text(960, ly - 46, "Loading...", { fontFamily: "sans-serif", fontSize: "30px", color: "#f6e7c8" }).setOrigin(0.5);
        const pct = this.add.text(960, ly + lh + 40, "0%", { fontFamily: "sans-serif", fontSize: "24px", color: "#c9b48f" }).setOrigin(0.5);
        const onProgress = (v) => {
            if (!pct.active) return;
            bar.clear();
            bar.fillStyle(0xf39c34, 1).fillRoundedRect(lx, ly, Math.max(lh, lw * v), lh, 13);
            pct.setText(Math.round(v * 100) + "%");
        };
        this.load.on("progress", onProgress);
        // hanya untuk loading awal: setelah selesai, pendengarnya dilepas (lobby juga memuat aset lain nanti)
        this.load.once("complete", () => {
            this.load.off("progress", onProgress);
            box.destroy(); bar.destroy(); label.destroy(); pct.destroy();
        });
    }

    SFX.loadBgm(this);   // file BGM (kalau sudah diisi di sfx.js)
    loadMarketAssets(this);   // aset Market (market.js), dipakai juga popup peringatan Start
    this.load.image("paper", "assets/ui/paper.png");
        this.load.image("quitNormal", "assets/ui/quit/normal.png");
this.load.image("quitPressed", "assets/ui/quit/pressed.png");

        // Tombol 3-bagian & ikon info
this.load.image("btn_left", "assets/ui/button/normal/left.png");
this.load.image("btn_middle", "assets/ui/button/normal/middle.png");
this.load.image("btn_right", "assets/ui/button/normal/right.png");
this.load.image("sangga_info", "assets/sangga/info.png");

    // Background
    this.load.image("lobby", "assets/backgrounds/lobby.png");
    this.load.image("classroom", "assets/backgrounds/classroom.png");

    // Lobby title and buttons
    this.load.image("title", "assets/ui/title.png");
    this.load.image("continue", "assets/ui/continue.png");
    this.load.image("start", "assets/ui/start.png");
    this.load.image("shop", "assets/ui/market.png");
    this.load.image("gallery", "assets/ui/gallery.png");
    this.load.image("review", "assets/ui/guidebook.png");
    this.load.image("characters", "assets/ui/characters.png");

    // Profile, settings, and pin
    this.load.image("profile", "assets/ui/profile.png");
    this.load.image("home", "assets/ui/home.png");   // ikon home di pojok (pengganti ikon setting)
    this.load.image("pin", "assets/ui/pin.png");

    // Character choosing
    this.load.image("done_normal", "assets/ui/done_normal.png");
    this.load.image("done_pressed", "assets/ui/done_pressed.png");
    this.load.image("box_unselected", "assets/characters/box_unselected.png");
    this.load.image("box_selectedjuna", "assets/characters/box_selectedjuna.png");
    this.load.image("box_selectedkandi", "assets/characters/box_selectedkandi.png");

    // Back button assets
    this.load.image("backNormal", "assets/ui/back/normal.png");
    this.load.image("backPressed", "assets/ui/back/pressed.png");

    // Guidebook book
    this.load.image("guidebookBook", "assets/guidebook/book.png");

    // Guidebook headline
    this.load.image("headlineLeft", "assets/guidebook/headlines/headline_left.png");
    this.load.image("headlineMiddle", "assets/guidebook/headlines/headline_middle.png");
    this.load.image("headlineRight", "assets/guidebook/headlines/headline_right.png");

    // Guidebook type buttons - normal
    this.load.image("buttonNormalLeft", "assets/guidebook/button/normal/left.png");
    this.load.image("buttonNormalMiddle", "assets/guidebook/button/normal/middle.png");
    this.load.image("buttonNormalRight", "assets/guidebook/button/normal/right.png");

    // Guidebook type buttons - pressed
    this.load.image("buttonPressedLeft", "assets/guidebook/button/pressed/left.png");
    this.load.image("buttonPressedMiddle", "assets/guidebook/button/pressed/middle.png");
    this.load.image("buttonPressedRight", "assets/guidebook/button/pressed/right.png");

    // Character Board
    this.load.image("board_upperleft", "assets/ui/board/board_upleft.png");
    this.load.image("board_upperright", "assets/ui/board/board_upright.png");
    this.load.image("board_lowerleft", "assets/ui/board/board_downleft.png");
    this.load.image("board_lowerright", "assets/ui/board/board_downright.png");

    this.load.image("board_middle", "assets/ui/board/board_middle.png");
    this.load.image("board_middleup", "assets/ui/board/board_middleup.png");
    this.load.image("board_middledown", "assets/ui/board/board_middledown.png");
    this.load.image("board_middleleft", "assets/ui/board/board_middleleft.png");
    this.load.image("board_middleright", "assets/ui/board/board_middleright.png");

    // Character Card
    this.load.image("characterCard", "assets/characters/card.png");
    this.load.image("characterCardLocked", "assets/characters/card_locked.png");

    this.load.image("characterInfo", "assets/characters/info_normal.png");
    this.load.image("characterInfoPressed", "assets/characters/info_pressed.png");

    this.load.image("characterLock", "assets/characters/lock.png");

    // Character Portraits (SMA)
    this.load.image("dikaPortrait", "assets/characters/potraits/dikasma.PNG");
    this.load.image("junaPortrait", "assets/characters/potraits/junasma.PNG");
    this.load.image("kandiPortrait", "assets/characters/potraits/kandisma.PNG");
    this.load.image("raniPortrait", "assets/characters/potraits/ranisma.PNG");
    this.load.image("endangPortrait", "assets/characters/potraits/endang.PNG");
    this.load.image("ibuPortrait", "assets/characters/potraits/ibu.PNG");
    this.load.image("tarjoPortrait", "assets/characters/potraits/tarjo.PNG");
    this.load.image("wiryoPortrait", "assets/characters/potraits/wiryo.PNG");
    this.load.image("yudhisPortrait", "assets/characters/potraits/yudhissma.PNG");

    // Character Portraits (Pramuka)
    this.load.image("dikaScout", "assets/characters/potraits/dikapra.PNG");
    this.load.image("junaScout", "assets/characters/potraits/junapra.PNG");
    this.load.image("kandiScout", "assets/characters/potraits/kandipra.PNG");
    this.load.image("raniScout", "assets/characters/potraits/ranipra.PNG");
    this.load.image("yudhisScout", "assets/characters/potraits/yudhispra.PNG");

    // Act 1 papan poster
    this.load.image("kandiback", "assets/characters/kandiback.PNG");
    this.load.image("junaback", "assets/characters/junaback.PNG");
    this.load.image("poster", "assets/posters/poster.PNG");

    // Translate
    this.load.image("translate", "assets/ui/translate.PNG");
}

// =========================
// IFVENTURE SAVE SYSTEM
// =========================

const SAVE_KEY = "ifventureSave";

function loadGameSave() {
    try {
        const savedData = localStorage.getItem(SAVE_KEY);

        if (!savedData) {
            return {
                version: 1,
                checkpoint: null,
                session: null,
                selectedCharacter: null,
                checkpointHistory: {}
            };
        }

        const data = JSON.parse(savedData);

        return {
            version: 1,
            checkpoint: data.checkpoint ?? null,
            session: data.session ?? null,
            selectedCharacter: data.selectedCharacter ?? null,
            checkpointHistory: data.checkpointHistory ?? {}   // semua CP yang pernah dicapai (untuk pilih checkpoint di lobby)
        };

    } catch (error) {
        console.error("Gagal membaca save:", error);

        return {
            version: 1,
            checkpoint: null,
            session: null,
            selectedCharacter: null,
            checkpointHistory: {}
        };
    }
}

function updateGameSave(newData) {
    const currentData = loadGameSave();

    const updatedData = {
        ...currentData,
        ...newData
    };

    localStorage.setItem(
        SAVE_KEY,
        JSON.stringify(updatedData)
    );

    return updatedData;
}

function saveCheckpointMax(stage, cp, extra = {}) {
    const cur = loadGameSave().checkpoint;
    if ((cur?.cp ?? 0) >= cp) return;   // hapus pengecekan stage
    const entry = { stage, cp, ...extra, savedAt: Date.now() };
    updateGameSave({
        checkpoint: entry,
        // salinan tiap CP, supaya nanti pemain bisa memilih checkpoint di lobby
        checkpointHistory: { ...loadGameSave().checkpointHistory, [cp]: entry }
    });
}

// Simpan posisi sesi untuk auto-resume
function saveGameSession(stage, data = {}) {
    updateGameSave({
        session: {
            stage,
            ...data,
            savedAt: Date.now()
        }
    });
}

// Simpan checkpoint untuk tombol Continue
function saveGameCheckpoint(stage, data = {}) {
    const entry = { stage, ...data, savedAt: Date.now() };
    const extra = data.cp ? { checkpointHistory: { ...loadGameSave().checkpointHistory, [data.cp]: entry } } : {};
    updateGameSave({ checkpoint: entry, ...extra });
}

// Hapus sesi sementara setelah sesi selesai
function clearGameSession() {
    updateGameSave({
        session: null
    });
}

// ===================================
// CREATE - LOBBY
// ===================================

function create() {

    const scene = this;
    this.cpPickerOpen = false;
    const lobbyObjects = [];

    // Baca sesi terakhir saat game dibuka
    const savedSession = loadGameSave().session;
    // Sesi terakhir di Sangga: langsung ke scene itu
// Sesi terakhir di scene mana pun: langsung lanjut ke scene itu
const resumeScene = SCENE_BY_STAGE[savedSession?.stage];

if (resumeScene) {
    this.scene.start(resumeScene);
    return;
}
    SFX.stopAllLoops(300);
    // lagu lobby; kalau refresh di tengah adegan poster / pilih karakter, langsung lagu poster
    const inPoster = savedSession && (savedSession.stage === "posterDialogue" || savedSession.stage === "characterBoard");
    SFX.playBgm(this, inPoster ? "poster" : "lobby");

    // Pengaturan kamera
    this.cameras.main.setBounds(0, 0, 1920, 2160);
    this.cameras.main.setScroll(0, 0);

    // Classroom dibuat di belakang objek Guidebook,
    // tetapi di depan background Lobby ketika transisi.
    const classroomBackground = this.add.image(960, 540, "classroom")
        .setDisplaySize(1920, 1080)
        .setAlpha(0)
        .setDepth(1);

    // Background Lobby
    const background = this.add.image(960, 540, "lobby")
        .setDisplaySize(1920, 1080)
        .setDepth(0);

    lobbyObjects.push(background);

    // Background Lobby bagian bawah
    const backgroundBottom = this.add.image(960, 1620, "lobby")
        .setDisplaySize(1920, 1080)
        .setDepth(0);

    lobbyObjects.push(backgroundBottom);

    // Poster Camping
    const poster = this.add.image(1020, 1620, "poster")
        .setDepth(1);

    const posterScale = Math.min(
        1200 / poster.width,
        900 / poster.height
    );

    poster.setScale(posterScale);
    lobbyObjects.push(poster);

    // Kandi - tampak belakang
    const kandiBack = this.add.image(280, 2280, "kandiback");

    const kandiScale = Math.min(
        1150 / kandiBack.width,
        1750 / kandiBack.height
    );

    kandiBack.setScale(kandiScale);
    kandiBack.setAlpha(0);
    kandiBack.setDepth(2);

    // Juna - tampak belakang
    const junaBack = this.add.image(1640, 2280, "junaback");

    const junaScale = Math.min(
        1150 / junaBack.width,
        1750 / junaBack.height
    );

    junaBack.setScale(junaScale);
    junaBack.setAlpha(0);
    junaBack.setDepth(2);

    // =========================
    // RESTORE SESSION (auto-resume)
    // =========================
    if (
        savedSession &&
        (
            savedSession.stage === "posterDialogue" ||
            savedSession.stage === "characterBoard"
        )
    ) {
        // Langsung ke area poster tanpa animasi Lobby
        this.cameras.main.setScroll(0, 1080);

        kandiBack.setPosition(280, 2220);
        kandiBack.setAlpha(1);

        const resumeIndex = savedSession.dialogueIndex ?? 0;

        if (savedSession.stage === "characterBoard" || resumeIndex > 0) {
            junaBack.setPosition(1640, 2220);
            junaBack.setAlpha(1);
        }

        if (savedSession.stage === "posterDialogue") {
            startPosterDialogue(this, kandiBack, junaBack, resumeIndex);
        } else {
            createCharacterBoard(this);
        }

        return; // lewati animasi Lobby
    }

    // Judul
    const title = this.add.image(1020, 0, "title");
    addDropShadow(title);

    const titleScale = Math.min(
        900 / title.width,
        375 / title.height
    );

    title.setScale(titleScale);
    title.setY(-title.displayHeight);
    title.setAlpha(0);
    title.setDepth(2);

    lobbyObjects.push(title);

    // Profile (di pojok kanan atas)
const profile = this.add.image(1840, 90, "profile");

const iconSize = 100;

profile.setScale(Math.min(iconSize / profile.width, iconSize / profile.height));
profile.setDepth(2);

lobbyObjects.push(profile);

addDropShadow(profile);
addPinInteraction(this, profile, "Profile");
profile.on("pointerdown", () => this.time.delayedCall(450, () => openProfile(this)));   // papan profil (profile.js)

    // Background Lobby fade in
    this.tweens.add({
        targets: background,
        alpha: 1,
        duration: 1500,
        ease: "Linear",
        onComplete: () => {

            // Judul bounce in
            this.tweens.add({
                targets: title,
                y: 230,
                alpha: 1,
                duration: 1200,
                ease: "Bounce.Out",
                onComplete: () => {
                    // Animasi judul melayang
                    this.tweens.add({
                        targets: title,
                        y: 240,
                        angle: 2,
                        duration: 1800,
                        ease: "Sine.InOut",
                        yoyo: true,
                        repeat: -1
                    });

                    const hasSavedGame =
                        loadGameSave().checkpoint !== null;

                    const menuButtons = [
                        { key: "start", x: 825, y: 500 },
                        { key: "continue", x: 1215, y: 500 },
                        { key: "review", x: 825, y: 700 },
                        { key: "characters", x: 1215, y: 700 },
                        { key: "gallery", x: 825, y: 900 },
                        { key: "shop", x: 1215, y: 900 }
                    ];

                    const buttonLabels = {
                        start: "START",
                        continue: "CONTINUE",
                        review: "GUIDEBOOK",
                        characters: "CHARACTER",
                        gallery: "GALLERY",
                        shop: "MARKET"
                    };

                    const labelFontSizes = {
                        start: 40,
                        continue: 27,
                        review: 27,
                        characters: 26,
                        gallery: 32,
                        shop: 34
                    };

                    const labelPositions = {
                        start: 70,
                        continue: 68,
                        review: 59,
                        characters: 60,
                        gallery: 70,
                        shop: 70
                    };

                    // Membuat tombol Lobby
                    menuButtons.forEach((item, index) => {
                        const button = this.add.image(
                            item.x,
                            item.y,
                            item.key
                        );

                        addDropShadow(button);
                        button.setDepth(2);

                        const label = this.add.text(
                            item.x + labelPositions[item.key],
                            item.y,
                            buttonLabels[item.key],
                            {
                                fontFamily: "Kronika",
                                fontSize: `${labelFontSizes[item.key]}px`,
                                color: "#4D1A13",
                                align: "center"
                            }
                        );

                        label.setOrigin(0.5);
                        label.setDepth(3);

                        lobbyObjects.push(button, label);

                        const buttonScale = Math.min(
                            370 / button.width,
                            180 / button.height
                        );

                        button.setScale(0);
                        button.setAlpha(0);
                        label.setAlpha(0);

                        this.tweens.add({
                            targets: button,
                            scaleX: buttonScale,
                            scaleY: buttonScale,
                            alpha: 1,
                            duration: 500,
                            delay: index * 350,
                            ease: "Back.Out"
                        });

                        this.tweens.add({
                            targets: label,
                            alpha: 1,
                            duration: 500,
                            delay: index * 350,
                            ease: "Linear"
                        });

                        if (item.key === "continue" && !hasSavedGame) {
                            button.setTint(0x777777);
                            button.disableInteractive();
                        } else if (item.key === "start") {

                            addPinInteraction(this, button, "Start");

                            button.on("pointerdown", () => {
                                if (this.startBusy) return;
                                // sudah ada progres: tanya dulu sebelum semuanya dihapus
                                if (hasAnyProgress()) {
                                    this.startBusy = true;
                                    this.time.delayedCall(450, () => mkConfirm(this, {
                                        title: "New Game",
                                        text: "Starting a new game will erase your progress, XP, points, tokens, and purchased characters. Continue?",
                                        size: 26, w: 700, h: 440,
                                        yes: "Start", no: "Cancel",
                                        onNo: () => { this.startBusy = false; },
                                        onYes: () => { this.startBusy = false; beginNewGame(); }
                                    }));
                                } else {
                                    beginNewGame();
                                }
                            });

                            const beginNewGame = () => {
                                this.startBusy = true;

                                // permainan baru: XP, poin, token, terjemahan, dan materi kembali dari awal
                                // (di sini, sebelum adegan poster, supaya token di poster juga sudah penuh)
                                resetNewGame();

                                // Tunggu animasi pin selesai
                                this.time.delayedCall(500, () => {

                                    // Kamera bergerak ke bawah
                                    this.cameras.main.pan(
                                        960,
                                        1620,
                                        2000,
                                        "Sine.easeInOut"
                                    );

                                    // Kandi muncul terlebih dahulu
                                    this.time.delayedCall(2500, () => {

                                        this.tweens.add({
                                            targets: kandiBack,
                                            y: 2220,
                                            alpha: 1,
                                            duration: 800,
                                            ease: "Back.Out",

                                            onComplete: () => {

                                                // Klik Start = selalu mulai dari dialog pertama
                                                startPosterDialogue(
                                                    this,
                                                    kandiBack,
                                                    junaBack,
                                                    0
                                                );

                                            }
                                        });

                                    });

                                });

                            };

                        } else if (item.key === "review") {

                            addPinInteraction(this, button, "Guidebook");

                            button.on("pointerdown", () => {

                                // Tunggu sampai animasi pin selesai
                                scene.time.delayedCall(500, () => {

                                    // Hapus pin setelah Lobby mulai fade out
                                    const pin = scene.children.list.find(
                                        (object) =>
                                            object.texture &&
                                            object.texture.key === "pin" &&
                                            object.depth === button.depth + 1
                                    );

                                    if (pin) {
                                        lobbyObjects.push(pin);
                                    }

                                    saveGameSession("guidebook", {
                                        type: 0
                                    });

                                    // Masuk ke segmen Review
                                    openGuidebook(
                                        scene,
                                        lobbyObjects,
                                        classroomBackground
                                    );
                                });
                            });

                        } else if (item.key === "continue") {

    addPinInteraction(this, button, "Continue");

    button.on("pointerdown", () => {
    // papan pilihan checkpoint muncul setelah animasi pin
    this.time.delayedCall(500, () => openCheckpointPicker(this));
});

                        } else if (item.key === "characters") {

                            addPinInteraction(this, button, "Characters");
                            button.on("pointerdown", () => this.time.delayedCall(450, () => openCharacters(this)));

                        } else if (item.key === "gallery") {

                            addPinInteraction(this, button, "Gallery");
                            button.on("pointerdown", () => this.time.delayedCall(450, () =>
                                mkNotice(this, "Gallery", "Coming Soon!\nIllustrations you collect will appear here.")));

                        } else if (item.key === "shop") {

                            addPinInteraction(this, button, "Market");
                            button.on("pointerdown", () => this.time.delayedCall(450, () => openMarket(this)));

                        } else {
                            addPinInteraction(this, button, item.key);
                        }
                    });

                }
            });
        }
    });
}

function createVNBubble(scene, data) {

    const {
    name,
    text,
    translation,
    x,
    y,
    width,
    textColor,
    tailX,        // posisi x ujung ekor (kalau kosong, tanpa ekor)
        tailLength,   // panjang ekor, opsional
    tailDir       // "down" (default) atau "up"
} = data;

    const padding = 30;

    const englishText = scene.add.text(
        x + padding,
        y + 75,
        text,
        {
            fontFamily: "King",
            fontSize: "28px",
            color: "#302B27",
            wordWrap: {
                width: width - padding * 2
            },
            lineSpacing: 10
        }
    );

    const indonesiaText = scene.add.text(
        x + padding,
        y + 75,
        translation,
        {
            fontFamily: "King",
            fontSize: "28px",
            color: "#302B27",
            wordWrap: {
                width: width - padding * 2
            },
            lineSpacing: 10
        }
    );

    const textHeight = Math.max(
        englishText.height,
        indonesiaText.height
    );

    const height = textHeight + 155;

    const background = scene.add.graphics();

    background.fillStyle(0xF5F0E8, 1);
    background.fillRoundedRect(
        x, y, width, height, 22
    );

    background.lineStyle(4, 0x8B7863, 1);
    background.strokeRoundedRect(
        x, y, width, height, 22
    );

    // Ekor bubble: segitiga di sisi bawah, ujungnya menunjuk ke pembicara
// Ekor bubble: segitiga di sisi bawah atau atas, ujungnya menunjuk ke pembicara
if (tailX !== undefined) {
    const half = 22;                    // setengah lebar pangkal ekor
    const length = tailLength ?? 40;    // panjang ekor
    const up = tailDir === "up";

    const edge = up ? y : y + height;                 // sisi tempat ekor menempel
    const tipY = up ? y - length : y + height + length;

    // Pangkal ekor dijaga di dalam sisi bubble (menghindari sudut membulat)
    const bx = Phaser.Math.Clamp(tailX, x + 22 + half, x + width - 22 - half);

    background.fillStyle(0xF5F0E8, 1);
    background.fillTriangle(bx - half, edge, bx + half, edge, tailX, tipY);

    background.lineStyle(4, 0x8B7863, 1);
    background.lineBetween(bx - half, edge, tailX, tipY);
    background.lineBetween(bx + half, edge, tailX, tipY);

    // Tutup garis border di pangkal ekor supaya menyatu dengan bubble
    background.fillStyle(0xF5F0E8, 1);
    background.fillRect(bx - half + 2, edge - 2, half * 2 - 4, 5);
}

    const nameText = scene.add.text(
        x + padding,
        y + 22,
        name,
        {
            fontFamily: "Kronika",
            fontSize: "27px",
            color: "#806044"
        }
    );

    const translateButton = scene.add.image(
        x + width - 48,
        y + height - 43,
        "translate"
    );

    translateButton.setDisplaySize(48, 44);
    translateButton.setInteractive({
        useHandCursor: true
    });

    // Efek tombol translate: membesar saat disorot, menciut sekejap saat diklik
const baseScaleX = translateButton.scaleX;
const baseScaleY = translateButton.scaleY;
let pressTween = null;

translateButton.on("pointerover", () => {
    translateButton.setScale(baseScaleX * 1.1, baseScaleY * 1.1);
    translateButton.setTint(0xe8e0d0);
});

translateButton.on("pointerout", () => {
    if (pressTween) pressTween.stop();
    translateButton.setScale(baseScaleX, baseScaleY);
    translateButton.clearTint();
});

translateButton.on("pointerdown", () => {
    if (pressTween) pressTween.stop();

    pressTween = scene.tweens.add({
        targets: translateButton,
        scaleX: baseScaleX * 0.85,
        scaleY: baseScaleY * 0.85,
        duration: 70,
        yoyo: true,
        ease: "Quad.easeOut",
        onComplete: () => {
            translateButton.setScale(baseScaleX * 1.1, baseScaleY * 1.1);
        }
    });
});

    const tokenBalance = scene.add.text(
        x + width - 100,
        y + height - 55,
        String(getTranslationTokenData().balance),
        {
            fontFamily: "Kronika",
            fontSize: "25px",
            color: "#806044"
        }
    );

    if (textColor) {
    englishText.setColor(textColor);
    indonesiaText.setColor(textColor);
}

    indonesiaText.setVisible(false);

    const container = scene.add.container(0, 0, [
        background,
        nameText,
        englishText,
        indonesiaText,
        translateButton,
        tokenBalance
    ]);

    container.setDepth(100);

    let showingTranslation = false;
    const translationId = data.id;
let translationUnlocked = translationId
    ? isTranslationUnlocked(translationId)
    : false;

    translateButton.on(
        "pointerdown",
        (pointer, localX, localY, event) => {

            event.stopPropagation();
            SFX.play("pop");

            // Jika terjemahan sedang terbuka,
            // tutup tanpa menghabiskan token
            if (showingTranslation) {

                showingTranslation = false;

                englishText.setVisible(true);
                indonesiaText.setVisible(false);

                return;
            }

            // Terjemahan yang sudah dibuka
            // tidak perlu membayar lagi
            if (!translationUnlocked) {

                const success = spendTranslationToken();

                if (!success) {
    translateButton.setTint(0xff6b6b);   // kedip merah sebentar
    scene.time.delayedCall(250, () => translateButton.clearTint());
    return;
                }

                translationUnlocked = true;
                if (translationId) {
    unlockTranslation(translationId);
}

            }

            showingTranslation = true;

            englishText.setVisible(false);
            indonesiaText.setVisible(true);

            tokenBalance.setText(
                String(getTranslationTokenData().balance)
            );

        }
    );

    return {
        container,
        englishText
    };
}

function createCharacterBoard(scene) {

    const centerX = 960;
    const centerY = 540;

    const boardWidth = 1200;
    const boardHeight = 720;

    const left = centerX - boardWidth / 2;
    const top = centerY - boardHeight / 2;

    const objects = [];

    // =========================
    // BOARD 9-SLICE
    // =========================

    const s = 170;
    const mw = boardWidth - s * 2;
    const mh = boardHeight - s * 2;

    const x1 = left + s / 2;
    const x2 = centerX;
    const x3 = left + boardWidth - s / 2;

    const y1 = top + s / 2;
    const y2 = centerY;
    const y3 = top + boardHeight - s / 2;

    function piece(key, x, y, w, h) {
        const obj = scene.add.image(x, y, key)
            .setDisplaySize(w, h)
            .setDepth(200);

        objects.push(obj);
    }

    piece("board_upperleft", x1, y1, s, s);
    piece("board_middleup", x2, y1, mw, s);
    piece("board_upperright", x3, y1, s, s);

    piece("board_middleleft", x1, y2, s, mh);
    piece("board_middle", x2, y2, mw, mh);
    piece("board_middleright", x3, y2, s, mh);

    piece("board_lowerleft", x1, y3, s, s);
    piece("board_middledown", x2, y3, mw, s);
    piece("board_lowerright", x3, y3, s, s);

    // =========================
    // HEADLINE CHARACTER BOARD
    // =========================

    const headlineScale = 0.3;
    const sideWidth = 512 * headlineScale;
    const headlineHeight = 392 * headlineScale;
    const middleWidth = 300;

    const startX = 653;
    const headlineY = 218;

    const headlineLeft = scene.add.image(
        startX + sideWidth / 2,
        headlineY,
        "headlineLeft"
    ).setDisplaySize(sideWidth, headlineHeight);

    const headlineMiddle = scene.add.image(
        startX + sideWidth + middleWidth / 2,
        headlineY,
        "headlineMiddle"
    ).setDisplaySize(middleWidth, headlineHeight);

    const headlineRight = scene.add.image(
        startX + sideWidth + middleWidth + sideWidth / 2,
        headlineY,
        "headlineRight"
    ).setDisplaySize(sideWidth, headlineHeight);

    const headlines = [
        headlineLeft,
        headlineMiddle,
        headlineRight
    ];

    headlines.forEach(item => {
        item.setDepth(202);
        objects.push(item);
    });

    const headlineTitle = scene.add.text(
        955,
        207,
        "Choose Your Character!",
        {
            fontFamily: "Kronika",
            fontSize: "40px",
            color: "#4D1A13",
            align: "center"
        }
    ).setOrigin(0.5).setDepth(203);

    objects.push(headlineTitle);

    // =========================
    // KARAKTER KANDI
    // =========================

    const kandiElements = [];

    const kandiBox = scene.add.image(
        0, 0, "box_unselected"
    )
        .setScale(0.65)
        .setDepth(201)
        .setInteractive({ useHandCursor: true });

    const kandiPortrait = scene.add.image(
        5, 143, "kandiPortrait"
    )
        .setScale(0.54)
        .setCrop(0, 0, 700, 620)
        .setDepth(202)
        .setInteractive({ useHandCursor: true });

    const kandiName = scene.add.text(
        -2, -210, "I'm Srikandi!",
        {
            fontFamily: "Kronika",
            fontSize: "26px",
            color: "#a21515"
        }
    ).setOrigin(0.5).setDepth(203);

    kandiElements.push(kandiBox, kandiPortrait, kandiName);

    const kandiGroup = scene.add.container(670, 550, kandiElements);

    // =========================
    // KARAKTER JUNA
    // =========================

    const junaElements = [];

    const junaBox = scene.add.image(
        0, 0, "box_unselected"
    )
        .setScale(0.65)
        .setDepth(201)
        .setInteractive({ useHandCursor: true });

    const junaPortrait = scene.add.image(
        0, 143, "junaPortrait"
    )
        .setScale(0.54)
        .setCrop(0, 0, 700, 620)
        .setDepth(202)
        .setInteractive({ useHandCursor: true });

    const junaName = scene.add.text(
        0, -210, "Call me Arjuna!",
        {
            fontFamily: "Kronika",
            fontSize: "26px",
            color: "#14286b"
        }
    ).setOrigin(0.5).setDepth(203);

    junaElements.push(junaBox, junaPortrait, junaName);

    const junaGroup = scene.add.container(1250, 550, junaElements);

    // Masukkan kedua grup ke board
    objects.push(kandiGroup, junaGroup);

    // =========================
    // EFEK KLIK KARAKTER
    // =========================

    function addClickEffect(group, ...targets) {

        targets.forEach(target => {
            target.on("pointerdown", () => {

                scene.tweens.killTweensOf(group);

                scene.tweens.add({
                    targets: group,
                    scaleX: 0.94,
                    scaleY: 0.94,
                    duration: 80,
                    yoyo: true,
                    ease: "Power1"
                });

            });
        });
    }

    addClickEffect(kandiGroup, kandiBox, kandiPortrait);
    addClickEffect(junaGroup, junaBox, junaPortrait);

    // =========================
    // SISTEM PILIH KARAKTER
    // =========================

    let selectedCharacter = null;

    function selectCharacter(character) {
        SFX.play("select");

        selectedCharacter = character;
        GAME_STATE.character = selectedCharacter;

        if (character === "Kandi") {

            kandiBox.setTexture("box_selectedkandi");
            junaBox.setTexture("box_unselected");

        } else {

            kandiBox.setTexture("box_unselected");
            junaBox.setTexture("box_selectedjuna");

        }

    }

    kandiBox.on("pointerdown", () => {
        selectCharacter("Kandi");
    });

    kandiPortrait.on("pointerdown", () => {
        selectCharacter("Kandi");
    });

    junaBox.on("pointerdown", () => {
        selectCharacter("Juna");
    });

    junaPortrait.on("pointerdown", () => {
        selectCharacter("Juna");
    });

    // =========================
    // TOMBOL DONE
    // =========================

    const doneButton = scene.add.image(
        centerX, 805, "done_normal"
    )
        .setScale(0.5)
        .setDepth(204)
        .setInteractive({ useHandCursor: true });

    objects.push(doneButton);

    doneButton.on("pointerdown", () => {

        if (!selectedCharacter) {
            return;
        }

        doneButton.setTexture("done_pressed");

        scene.tweens.add({
            targets: doneButton,
            scale: 0.46,
            duration: 80,
            yoyo: true,
            ease: "Power1"
        });

    });

    doneButton.on("pointerup", () => {

        if (!selectedCharacter) {
            return;
        }
        SFX.play("confirm");

        doneButton.setTexture("done_normal");

        scene.registry.set("selectedCharacter", selectedCharacter);

            updateGameSave({
        selectedCharacter: selectedCharacter,
        checkpoint: null
    });

        const chosenGroup = selectedCharacter === "Kandi"
            ? kandiGroup
            : junaGroup;

        const otherGroup = selectedCharacter === "Kandi"
            ? junaGroup
            : kandiGroup;

        // Karakter yang tidak dipilih menghilang
        scene.tweens.add({
            targets: otherGroup,
            scale: 0.5,
            alpha: 0,
            duration: 450,
            ease: "Power2"
        });

        // Karakter terpilih menuju tengah
        scene.tweens.add({
            targets: chosenGroup,
            x: 960,
            scale: 1.25,
            duration: 650,
            ease: "Back.Out"
        });

        // Tombol Done menghilang
        scene.tweens.add({
            targets: doneButton,
            alpha: 0,
            duration: 250
        });

            // Pindah ke scene Sangga setelah animasi pilihan selesai
    scene.time.delayedCall(1500, () => {
        scene.cameras.main.fadeOut(600);

        scene.cameras.main.once("camerafadeoutcomplete", () => {
            saveGameSession("sangga");
            scene.scene.start("Sangga");
        });
    });

    });

    doneButton.on("pointerout", () => {
        doneButton.setTexture("done_normal");
    });

    // =========================
    // DARK OVERLAY BACKGROUND
    // =========================

    scene.add.rectangle(
        960, 1620,
        1920, 1080,
        0x000000,
        0.5
    ).setDepth(199);

    // =========================
    // GABUNGKAN BOARD
    // =========================

    const board = scene.add.container(0, 0, objects);

    board.setDepth(200);

    // =========================
    // ANIMASI KEMUNCULAN BOARD
    // =========================

    // Posisi awal board di atas layar
    board.setY(1080 - 900);

    // Sembunyikan karakter dan tombol dulu
    kandiGroup.setAlpha(0);
    junaGroup.setAlpha(0);
    doneButton.setAlpha(0);

    // Board turun dari atas
    scene.tweens.add({
        targets: board,
        y: 1080,
        duration: 700,
        ease: "Back.Out",
        onComplete: () => {

            // Karakter dan tombol fade in
            scene.tweens.add({
                targets: [kandiGroup, junaGroup, doneButton],
                alpha: 1,
                duration: 450,
                ease: "Power1"
            });

        }
    });

    return board;

}

function createInfoBoard(scene, options = {}) {
    SFX.play("boardDrop");
    SFX.duck(true);

    const {
    title = "Information",
    pages = [],
    fontSize = 30,
    unlockTypes = [0, 1],       // <-- tambahkan
    onClose
} = options;

    if (pages.length === 0) pages.push({ heading: "", lines: [] });

    // ---------- Pengaturan tombol & ikon ----------
    const BTN = {
        y: 805,
        scale: 0.5,            // sama dengan tombol Done lama
        textColor: "#4D1A13",  // sesuaikan dengan warna aset tombolmu
        textSize: 34,
        textOffsetY: 0         // geser teks naik(-) / turun(+) kalau kurang pas
    };
    const ICON = {
        gap: 18,               // jarak ikon dari judul bagian (piksel)
        heightRatio: 0.95      // tinggi ikon = tinggi judul bagian x angka ini
    };

    const centerX = 960;
    const centerY = 540;
    const boardWidth = 1200;
    const boardHeight = 720;
    const left = centerX - boardWidth / 2;
    const top = centerY - boardHeight / 2;

    const objects = [];       // elemen tetap (papan, headline, tombol)
    let pageObjects = [];     // elemen yang berganti tiap halaman
    let pageIndex = 0;
    let busy = true;          // true selama animasi, mencegah klik ganda
    let closed = false;

    // ---------- Overlay hitam ----------
    // Depth 199: di atas bubble (100), di bawah papan (200)
    const overlay = scene.add.rectangle(centerX, centerY, 1920, 1080, 0x000000, 1)
        .setAlpha(0)
        .setDepth(199)
        .setInteractive();

    overlay.on("pointerdown", (pointer, lx, ly, event) => {
        event.stopPropagation();
    });

    // ---------- Papan 9-slice ----------
    const s = 170;
    const mw = boardWidth - s * 2;
    const mh = boardHeight - s * 2;

    const x1 = left + s / 2;
    const x2 = centerX;
    const x3 = left + boardWidth - s / 2;
    const y1 = top + s / 2;
    const y2 = centerY;
    const y3 = top + boardHeight - s / 2;

    function piece(key, x, y, w, h) {
        objects.push(
            scene.add.image(x, y, key).setDisplaySize(w, h).setDepth(200)
        );
    }

    piece("board_upperleft", x1, y1, s, s);
    piece("board_middleup", x2, y1, mw, s);
    piece("board_upperright", x3, y1, s, s);
    piece("board_middleleft", x1, y2, s, mh);
    piece("board_middle", x2, y2, mw, mh);
    piece("board_middleright", x3, y2, s, mh);
    piece("board_lowerleft", x1, y3, s, s);
    piece("board_middledown", x2, y3, mw, s);
    piece("board_lowerright", x3, y3, s, s);

    // ---------- Headline (lebar otomatis mengikuti judul) ----------
    const headlineScale = 0.3;
    const sideWidth = 512 * headlineScale;
    const headlineHeight = 392 * headlineScale;
    const headlineY = 218;

    let titleSize = 40;
    const titleText = scene.add.text(centerX - 5, 207, title, {
        fontFamily: "Kronika",
        fontSize: titleSize + "px",
        color: "#4D1A13",
        align: "center"
    }).setOrigin(0.5).setDepth(203);

    const titlePadding = 90;
    const maxMiddle = boardWidth - 160 - sideWidth * 2;

    while (titleText.width + titlePadding > maxMiddle && titleSize > 24) {
        titleSize -= 2;
        titleText.setFontSize(titleSize);
    }

    const middleWidth = Math.max(300, titleText.width + titlePadding);
    const startX = centerX - (sideWidth * 2 + middleWidth) / 2;

    [
        ["headlineLeft", startX + sideWidth / 2, sideWidth],
        ["headlineMiddle", startX + sideWidth + middleWidth / 2, middleWidth],
        ["headlineRight", startX + sideWidth + middleWidth + sideWidth / 2, sideWidth]
    ].forEach(([key, x, w]) => {
        objects.push(
            scene.add.image(x, headlineY, key)
                .setDisplaySize(w, headlineHeight)
                .setDepth(202)
        );
    });

    objects.push(titleText);

    // ---------- Tombol Next / Done (3 bagian) ----------
    // Ukuran total mengikuti tombol Done lama (done_normal)
    const doneImg = scene.textures.get("done_normal").getSourceImage();
    const btnH = doneImg.height * BTN.scale;

    const leftSrc = scene.textures.get("btn_left").getSourceImage();
    const rightSrc = scene.textures.get("btn_right").getSourceImage();
    const sideLW = leftSrc.width * (btnH / leftSrc.height);
    const sideRW = rightSrc.width * (btnH / rightSrc.height);

    const btnW = Math.max(doneImg.width * BTN.scale, sideLW + sideRW + 10);
    const midW = btnW - sideLW - sideRW;

    const btnLeft = scene.add.image(-btnW / 2 + sideLW / 2, 0, "btn_left")
        .setDisplaySize(sideLW, btnH);
    const btnMid = scene.add.image(-btnW / 2 + sideLW + midW / 2, 0, "btn_middle")
        .setDisplaySize(midW, btnH);
    const btnRight = scene.add.image(btnW / 2 - sideRW / 2, 0, "btn_right")
        .setDisplaySize(sideRW, btnH);

    const btnLabel = scene.add.text(0, BTN.textOffsetY, "Next", {
        fontFamily: "Kronika",
        fontSize: BTN.textSize + "px",
        color: BTN.textColor,
        align: "center"
    }).setOrigin(0.5);

    const button = scene.add.container(centerX, BTN.y, [btnLeft, btnMid, btnRight, btnLabel])
    .setSize(btnW, btnH)
    .setDepth(204)
    .setInteractive(
        new Phaser.Geom.Rectangle(0, 0, btnW, btnH),
        Phaser.Geom.Rectangle.Contains
    );
button.input.cursor = "pointer";

    // Efek klik: menciut sekejap lalu kembali
    button.on("pointerdown", (pointer, lx, ly, event) => {
        event.stopPropagation();
        if (busy || closed) return;

        scene.tweens.add({
            targets: button,
            scale: 0.92,
            duration: 80,
            yoyo: true,
            ease: "Power1"
        });
    });

// Pindah ke halaman berikutnya saat tombol dilepas
button.on("pointerup", () => {
    if (busy || closed) return;
    if (pageIndex >= pages.length - 1) return;
    SFX.play("next");

    busy = true;
    pageIndex++;
    showPage(pageIndex);
});

    // ---------- Tombol Done (aset sendiri, hanya di halaman terakhir) ----------
const doneButton = scene.add.image(centerX, BTN.y, "done_normal")
    .setScale(BTN.scale)
    .setDepth(205)
    .setVisible(false)
    .setInteractive({ useHandCursor: true });

doneButton.input.enabled = false;
objects.push(doneButton);

doneButton.on("pointerdown", (pointer, lx, ly, event) => {
    event.stopPropagation();
    if (busy || closed) return;

    doneButton.setTexture("done_pressed");
    scene.tweens.add({
        targets: doneButton,
        scale: BTN.scale * 0.92,
        duration: 80,
        yoyo: true,
        ease: "Power1"
    });
});

doneButton.on("pointerup", () => {
    if (busy || closed) return;

    doneButton.setTexture("done_normal");
    SFX.play("confirm");
    SFX.duck(false);

    // Simpan materi yang terbuka
    if (unlockTypes.length > 0) {
        unlockGuidebookTypes(unlockTypes);
    }

    close();
});

    // ---------- Isi satu halaman ----------
    function showPage(i) {
        pageObjects.forEach((o) => o.destroy());
        pageObjects = [];

        const page = pages[i];
        let bodyY = 300;

        if (page.heading) {
    const headingText = scene.add.text(left + 160, bodyY, page.heading, {
        fontFamily: "Kronika",
        fontSize: "36px",
        color: "#4D1A13",
        wordWrap: { width: boardWidth - 320 }
    }).setDepth(203);

    pageObjects.push(headingText);

    // Ikon info: di sisi kiri judul bagian, sejajar vertikal
    if (page.icon !== false && scene.textures.exists("sangga_info")) {
        const src = scene.textures.get("sangga_info").getSourceImage();
        const h = headingText.height * ICON.heightRatio;
        const w = src.width * (h / src.height);

        // Ikon di posisi margin kiri, judul digeser ke kanan
        pageObjects.push(
            scene.add.image(
                left + 160 + w / 2,
                headingText.y + headingText.height / 2,
                "sangga_info"
            ).setDisplaySize(w, h).setDepth(203)
        );

        headingText.setX(left + 160 + w + ICON.gap);
        headingText.setWordWrapWidth(boardWidth - 320 - w - ICON.gap);
    }

    bodyY += headingText.height + 20;
}

        pageObjects.push(
            scene.add.text(left + 160, bodyY, (page.lines || []).join("\n\n"), {
                fontFamily: "King",
                fontSize: fontSize + "px",
                color: "#302B27",
                wordWrap: { width: boardWidth - 320 },
                lineSpacing: 10
            }).setDepth(203)
        );

        // Halaman terakhir: tombol Next diganti tombol Done (aset sendiri)
const isLast = i === pages.length - 1;

button.setVisible(!isLast);
button.input.enabled = !isLast;

doneButton.setVisible(isLast);
doneButton.input.enabled = isLast;

        // Lepas kunci berdasarkan waktu, tidak bergantung pada callback tween
scene.time.delayedCall(240, () => { busy = false; });
    }

    // ---------- Muncul perlahan ----------
    objects.forEach((o) => o.setAlpha(0));
    scene.tweens.add({ targets: overlay, alpha: 0.7, duration: 300 });
    scene.tweens.add({ targets: objects, alpha: 1, duration: 300 });
    showPage(0);
    

    // ---------- Tutup ----------
    function close() {
        if (closed) return;
        closed = true;

        scene.tweens.add({
            targets: [overlay, ...objects, ...pageObjects],
            alpha: 0,
            duration: 250,
            onComplete: () => {
                overlay.destroy();
                objects.forEach((o) => o.destroy());
                pageObjects.forEach((o) => o.destroy());
                if (onClose) onClose();
            }
        });
    }

    return { close };
}

function startPosterDialogue(scene, kandiBack, junaBack, startIndex = 0) {

    SFX.playBgm(scene, "poster");   // lagu poster mulai saat dialog awal Kandi

    const dialogues = [

        {
            name: "Kandi",
            text: "Hmm...",
            translation: "Hmm...",
            x: 170,
            y: 1900,
            width: 550
        },

        {
            name: "Juna",
            text: "Kandi, what are you doing?",
            translation: "Kandi, lagi apa?",
            x: 1200,
            y: 1900,
            width: 550
        },

        {
            name: "Kandi",
            text: "Just checking out this poster.",
            translation: "Lagi ngeliatin poster ini.",
            x: 170,
            y: 1900,
            width: 550
        },

        {
            name: "Juna",
            text: "Didn't we already sign up?",
            translation: "Bukannya kita udah daftar?",
            x: 1200,
            y: 1900,
            width: 550
        },

        {
            name: "Kandi",
            text: "Yeah, we're active members.",
            translation: "Iya, kita kan anggota aktif.",
            x: 170,
            y: 1900,
            width: 550
        },

        {
            name: "Juna",
            text: "So why are you staring at it?",
            translation: "Terus ngapain kamu liatin?",
            x: 1200,
            y: 1900,
            width: 550
        },

        {
            name: "Kandi",
            text: "It's just funny. Kak Rani and Kak Yudhis are on it.",
            translation: "Lucu aja, ada Kak Rani sama Kak Yudhis.",
            x: 170,
            y: 1900,
            width: 550
        },

        {
            name: "Juna",
            text: "Haha, okay. Anyway, we're gonna camp in Coban Kabut, I'm so excited for this!",
            translation: "Wkwk, oke. Kita bakal kemah di Coban Kabut loh, aku gak sabar banget!",
            x: 1200,
            y: 1800,
            width: 550,
            action: "excited"
        },

        {
            name: "Kandi",
            text: "Me too. I can't wait to blow up my gallery with tons of photos.",
            translation: "Aku juga. Ga sabar buat ledakin galeriku sama foto-foto.",
            x: 170,
            y: 1900,
            width: 550
        },

        {
            name: "Juna",
            text: "Do you think it's freezing up there?",
            translation: "Menurutmu dingin gak ya di sana?",
            x: 1200,
            y: 1900,
            width: 550
        },

        {
            name: "Kandi",
            text: "Obviously, it's a mountain. Don't ghost your jacket, okay?",
            translation: "Ya iyalah, tempatnya di gunung gitu. Kali ini jangan lupa jaketmu, oke?",
            x: 170,
            y: 1800,
            width: 550
        },

        {
            name: "Juna",
            text: "Relax, and you too. In case I forgot it, hehe.",
            translation: "Santai, kamu juga ya. Kalo aja aku beneran lupa, hehe.",
            x: 1200,
            y: 1900,
            width: 550
        },

        {
            name: "Kandi",
            text: "Juna! I'm serious!",
            translation: "Juna! Aku serius!",
            x: 170,
            y: 1900,
            width: 550,
            action: "serious"
        },

        {
            name: "Juna",
            text: "Okay, okay. Wanna head to Sangga together? I heard that there's a new member.",
            translation: "Iya, iya. Ke Sangga bareng yuk? Aku denger ada anggota baru.",
            x: 1200,
            y: 1800,
            width: 550
        },

        {
            name: "Kandi",
            text: "Sure, let's go.",
            translation: "Boleh, yuk.",
            x: 170,
            y: 1900,
            width: 550
        }

    ];

    let currentIndex = Math.min(startIndex, dialogues.length - 1);

    saveGameSession("posterDialogue", {
        dialogueIndex: currentIndex
    });

    // Jika dialog sudah pernah dimulai,
    // tampilkan Juna kembali saat melanjutkan.
    if (currentIndex > 0) {
        junaBack.setAlpha(1);
        junaBack.setY(2220);
    }

    let currentBubble = null;
    let typingEvent = null;
    let isTyping = false;
    let isBusy = false;
    let currentFullText = "";

// =========================
// ANIMASI KARAKTER SAAT DIALOG
// =========================

// Posisi dan skala normal masing-masing karakter
const baseKandi = { x: 280, y: 2220, scale: kandiBack.scaleX };
const baseJuna = { x: 1640, y: 2220, scale: junaBack.scaleX };

function resetCharacter(sprite, base) {
    scene.tweens.killTweensOf(sprite);
    sprite.setPosition(base.x, base.y);
    sprite.setScale(base.scale);
    sprite.setAngle(0);
}

function playCharacterAction(action) {

    // Juna: loncat-loncat kegirangan
    if (action === "excited") {

        resetCharacter(junaBack, baseJuna);

        scene.tweens.add({
            targets: junaBack,
            y: baseJuna.y - 60,
            angle: { from: -3, to: 3 },
            duration: 220,
            ease: "Sine.Out",
            yoyo: true,
            repeat: 3,
            onComplete: () => resetCharacter(junaBack, baseJuna)
        });
    }

    // Kandi: maju sedikit lalu gemetar tegas
    if (action === "serious") {

        resetCharacter(kandiBack, baseKandi);

        scene.tweens.add({
            targets: kandiBack,
            scaleX: baseKandi.scale * 1.06,
            scaleY: baseKandi.scale * 1.06,
            y: baseKandi.y - 15,
            duration: 150,
            ease: "Back.Out",
            onComplete: () => {

                // Goyang kiri-kanan cepat
                scene.tweens.add({
                    targets: kandiBack,
                    x: baseKandi.x + 12,
                    duration: 50,
                    yoyo: true,
                    repeat: 5,
                    onComplete: () => {

                        // Kembali ke posisi normal
                        scene.tweens.add({
                            targets: kandiBack,
                            x: baseKandi.x,
                            y: baseKandi.y,
                            scaleX: baseKandi.scale,
                            scaleY: baseKandi.scale,
                            duration: 250,
                            ease: "Sine.InOut"
                        });
                    }
                });
            }
        });
    }
}

    function showDialogue() {

        const data = dialogues[currentIndex];

        currentBubble = createVNBubble(scene, {
    ...data,
    id: "poster_" + currentIndex
});

        if (data.action) {
        playCharacterAction(data.action);
    }

        const textObject = currentBubble.englishText;

        currentFullText = data.text;

        textObject.setText("");

        let charIndex = 0;

        isTyping = true;

        typingEvent = scene.time.addEvent({

            delay: 30,

            repeat: currentFullText.length - 1,

            callback: () => {

                charIndex++;

                textObject.setText(
                    currentFullText.substring(0, charIndex)
                );
                if (charIndex % 2 === 0 && currentFullText[charIndex - 1] !== " ") SFX.play("blip");

                if (charIndex >= currentFullText.length) {

                    isTyping = false;
                    typingEvent = null;

                }

            }

        });

    }

    function advanceDialogue() {

        // Abaikan klik saat animasi Juna sedang berjalan
        if (isBusy) return;

        // Klik saat teks masih mengetik:
        // langsung tampilkan seluruh teks
        if (isTyping) {

            if (typingEvent) {
                typingEvent.remove();
                typingEvent = null;
            }

            currentBubble.englishText.setText(
                currentFullText
            );

            isTyping = false;

            return;
        }

        // Hapus bubble sebelumnya
        if (currentBubble) {

            currentBubble.container.destroy();
            currentBubble = null;

        }

        // Setelah dialog pertama, Juna muncul
        if (currentIndex === 0) {

            isBusy = true;

            scene.time.delayedCall(500, () => {

                scene.tweens.add({

                    targets: junaBack,
                    y: 2220,
                    alpha: 1,
                    duration: 800,
                    ease: "Back.Out",

                    onComplete: () => {

                        isBusy = false;
                        currentIndex++;

                        saveGameSession("posterDialogue", {
                            dialogueIndex: currentIndex
                        });

                        showDialogue();
                    }

                });

            });

            return;
        }

        // Lanjut ke dialog berikutnya
        currentIndex++;

        if (currentIndex < dialogues.length) {

            saveGameSession("posterDialogue", {
                dialogueIndex: currentIndex
            });

            showDialogue();

        } else {
            scene.input.off("pointerdown", advanceDialogue);
                if (scene.input.keyboard) {
        scene.input.keyboard.off("keydown-SPACE", onSpacePressed);
        scene.input.keyboard.removeCapture("SPACE");
    }

            saveGameSession("characterBoard");

            createCharacterBoard(scene);
        }

    }

    // Tampilkan dialog pertama
    showDialogue();

    // Klik layar untuk mempercepat atau melanjutkan
    scene.input.on(
        "pointerdown",
        advanceDialogue
    );

    // Tombol Space (PC) punya fungsi yang sama dengan klik
function onSpacePressed(event) {
    // Abaikan jika tombol Space ditahan
    if (event && event.repeat) return;

    advanceDialogue();
}

if (scene.input.keyboard) {
    // Cegah halaman ikut scroll saat Space ditekan
    scene.input.keyboard.addCapture("SPACE");
    scene.input.keyboard.on("keydown-SPACE", onSpacePressed);
}

}

// Daftar dialog yang terjemahannya sudah dibuka (tersimpan permanen)
const UNLOCKED_TRANSLATIONS_KEY = "ifventure_unlocked_translations";

function getUnlockedTranslations() {
    try {
        const saved = localStorage.getItem(UNLOCKED_TRANSLATIONS_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Gagal membaca terjemahan terbuka:", error);
        return [];
    }
}

function isTranslationUnlocked(id) {
    return getUnlockedTranslations().includes(id);
}

function unlockTranslation(id) {
    const list = getUnlockedTranslations();

    if (!list.includes(id)) {
        list.push(id);
        localStorage.setItem(
            UNLOCKED_TRANSLATIONS_KEY,
            JSON.stringify(list)
        );
    }
}

// Materi Guidebook yang sudah terbuka (tersimpan permanen)
const UNLOCKED_GUIDEBOOK_KEY = "ifventure_unlocked_guidebook";

function getUnlockedGuidebookTypes() {
    try {
        const saved = localStorage.getItem(UNLOCKED_GUIDEBOOK_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch (error) {
        console.error("Gagal membaca materi terbuka:", error);
        return [];
    }
}

function isGuidebookTypeUnlocked(type) {
    return getUnlockedGuidebookTypes().includes(type);
}

function unlockGuidebookTypes(types) {
    const list = getUnlockedGuidebookTypes();

    types.forEach((type) => {
        if (!list.includes(type)) list.push(type);
    });

    localStorage.setItem(UNLOCKED_GUIDEBOOK_KEY, JSON.stringify(list));
}

// Token terjemahan: diberikan sekali saat mulai permainan baru.
// Tambahan didapat dari Market (klaim harian 3 + beli pakai poin maks. 2 per hari).
const STARTING_TRANSLATION_TOKENS = 5;

// Data yang dihapus saat memulai permainan baru (tombol Start, setelah memilih karakter).
// Hapus baris dari daftar ini kalau ada yang ingin tetap tersimpan antar permainan (misalnya materi Guidebook).
const NEW_GAME_RESET_KEYS = [
    "ifventure_player",                 // XP, poin, hadiah yang sudah diklaim
    "ifventure_translation_tokens",     // sisa token terjemahan (kembali penuh)
    UNLOCKED_TRANSLATIONS_KEY,          // terjemahan dialog yang sudah dibuka
    "ifventure_unlocked_chats",         // terjemahan chat yang sudah dibuka
    "ifventure_chat_tokens",
    UNLOCKED_GUIDEBOOK_KEY,             // materi Guidebook yang sudah terbuka
    "ifventure_market"                  // karakter yang dibeli + klaim/beli token harian
];

// Ada progres yang akan hilang kalau mulai baru?
function hasAnyProgress() {
    const s = loadGameSave();
    const realSession = s.session && s.session.stage !== "guidebook";   // membuka Guidebook bukan progres
    return !!(s.checkpoint || realSession) ||
        ["ifventure_player", "ifventure_market"].some((k) => { try { return !!localStorage.getItem(k); } catch (e) { return false; } });
}

function resetNewGame() {
    NEW_GAME_RESET_KEYS.forEach((k) => { try { localStorage.removeItem(k); } catch (e) { } });
    updateGameSave({ checkpoint: null, session: null, checkpointHistory: {} });
}

function getTranslationTokenData() {

    const saved = localStorage.getItem("ifventure_translation_tokens");

    if (saved) {
        try {
            const data = JSON.parse(saved);
            if (typeof data.balance === "number") return data;   // tidak lagi diisi ulang otomatis tiap hari
        } catch (e) { }
    }

    const newData = {
        balance: STARTING_TRANSLATION_TOKENS
    };

    localStorage.setItem(
        "ifventure_translation_tokens",
        JSON.stringify(newData)
    );

    return newData;
}

function spendTranslationToken() {

    const data = getTranslationTokenData();

    if (data.balance <= 0) {
        return false;
    }

    data.balance--;

    localStorage.setItem(
        "ifventure_translation_tokens",
        JSON.stringify(data)
    );

    return true;
}

// ===================================
// OPEN GUIDEBOOK
// ===================================

function openGuidebook(scene, lobbyObjects, classroomBackground) {
    SFX.play("bookOpen");

    // Catat objek Lobby yang memang aktif sebelum Guidebook dibuka
    const previouslyInteractiveObjects = lobbyObjects.filter(
        (object) => object.input && object.input.enabled
    );

    // Catat semua objek yang sudah ada sebelum Guidebook dibuka
    const objectsBeforeGuidebook = new Set(scene.children.list);

    // Nonaktifkan interaksi semua objek Lobby
    lobbyObjects.forEach((object) => {
        if (object.input) {
            object.disableInteractive();
        }
    });

    // Classroom berada di atas background Lobby
    classroomBackground.setDepth(1);

    scene.tweens.add({
        targets: classroomBackground,
        alpha: 1,
        duration: 1000,
        ease: "Linear"
    });

    // Lobby memudar
    scene.tweens.add({
        targets: lobbyObjects,
        alpha: 0,
        duration: 1000,
        ease: "Linear",
        onComplete: () => {

            // ---------- Buku ----------
            const book = scene.add.image(960, -600, "guidebookBook");
            book.setData("isGuidebookObject", true);

            const bookScale = Math.min(
                1815 / book.width,
                1100 / book.height
            );

            book.setScale(bookScale);
            book.setDepth(2);

            // ---------- Headline ----------
            const headlineScale = 0.3;
            const sideWidth = 512 * headlineScale;
            const headlineHeight = 392 * headlineScale;
            const middleWidth = 300;

            const startX = 260;
            const headlineY = -650;

            const headlineLeft = scene.add.image(
                startX + sideWidth / 2,
                headlineY,
                "headlineLeft"
            ).setDisplaySize(sideWidth, headlineHeight);

            const headlineMiddle = scene.add.image(
                startX + sideWidth + middleWidth / 2,
                headlineY,
                "headlineMiddle"
            ).setDisplaySize(middleWidth, headlineHeight);

            const headlineRight = scene.add.image(
                startX + sideWidth + middleWidth + sideWidth / 2,
                headlineY,
                "headlineRight"
            ).setDisplaySize(sideWidth, headlineHeight);

            const headlines = [
                headlineLeft,
                headlineMiddle,
                headlineRight
            ];

            headlines.forEach((item) => item.setDepth(3));

            // ---------- Judul Guidebook ----------
            const headlineTitle = scene.add.text(
                560,
                -680,
                "Conditional Sentence",
                {
                    fontFamily: "Kronika",
                    fontSize: "40px",
                    color: "#4D1A13",
                    align: "center"
                }
            );

            headlineTitle.setOrigin(0.5);
            headlineTitle.setDepth(4);

            // ---------- Tombol Back ----------
            const backButton = scene.add.image(
                75,
                75,
                "backNormal"
            );

            backButton.setDisplaySize(90, 90);
            backButton.setDepth(10);
            backButton.setAlpha(0);
            backButton.setInteractive({
                useHandCursor: true
            });

            scene.tweens.add({
                targets: backButton,
                alpha: 1,
                duration: 600,
                delay: 1200,
                ease: "Linear"
            });

            // Menyimpan objek materi yang sedang tampil
            let currentMaterialObjects = [];

            let isChangingMaterial = false;

            // Kembali ke Lobby
            backButton.on("pointerdown", () => {

                if (isChangingMaterial) return;

                backButton.setTexture("backPressed");
                SFX.play("bookClose");
                backButton.disableInteractive();

                // Hanya objek yang dibuat setelah Guidebook dibuka
                const guidebookObjects = scene.children.list.filter(
                    (object) =>
                        !objectsBeforeGuidebook.has(object) &&
                        object !== classroomBackground
                );

                const objectsToHide = [
                    ...guidebookObjects,
                    classroomBackground
                ];

                scene.tweens.add({
                    targets: objectsToHide,
                    alpha: 0,
                    duration: 500,
                    ease: "Linear",

                    onComplete: () => {

                        // Hapus seluruh objek Guidebook
                        guidebookObjects.forEach((object) => {
                            object.destroy();
                        });

                        // Hapus pin yang tersisa di Lobby
                        for (let i = lobbyObjects.length - 1; i >= 0; i--) {
                            const object = lobbyObjects[i];
                            if (object.texture && object.texture.key === "pin") {
                                object.destroy();
                                lobbyObjects.splice(i, 1);
                            }
                        }

                        // Sesi Guidebook selesai
                        clearGameSession();

                        // Kembalikan seluruh objek Lobby
                        scene.tweens.add({
                            targets: lobbyObjects,
                            alpha: 1,
                            duration: 700,
                            ease: "Linear",

                            onComplete: () => {

                                // Aktifkan kembali interaksi yang sebelumnya aktif
                                previouslyInteractiveObjects.forEach((object) => {
                                    if (object.input) {
                                        object.input.enabled = true;
                                    }
                                });

                            }
                        });
                    }
                });
            });

            // ---------- Tombol Type ----------
            const typeButtons = [
                { label: "Type 0", centerX: 315 },
                { label: "Type 1", centerX: 480 },
                { label: "Type 2", centerX: 645 },
                { label: "Type 3", centerX: 810 }
            ];

            const buttonY = 250;

            // Daftar fungsi materi
            const materialFunctions = [
                createZeroConditionalMaterial,
                createFirstConditionalMaterial,
                createSecondConditionalMaterial,
                createThirdConditionalMaterial
            ];

            // Materi pertama yang sudah terbuka (undefined kalau semua terkunci)
            const firstUnlocked = [0, 1, 2, 3].find((i) => isGuidebookTypeUnlocked(i));

            // Menyimpan objek tombol
            const typeButtonObjects = [];

            // Fungsi mengganti materi dan tombol aktif
            function showMaterial(index) {

                // Cegah klik berulang saat pergantian materi
                if (isChangingMaterial) return;
                isChangingMaterial = true;
                SFX.play("page");   // lembar dibalik tiap ganti materi

                // Ubah tampilan tombol
                typeButtonObjects.forEach((button, i) => {
                    button.left.setTexture(
                        i === index ? "buttonPressedLeft" : "buttonNormalLeft"
                    );

                    button.right.setTexture(
                        i === index ? "buttonPressedRight" : "buttonNormalRight"
                    );
                });

                // Simpan materi lama
                const oldMaterial = [...currentMaterialObjects];

                // Fade out materi lama
                scene.tweens.add({
                    targets: oldMaterial,
                    alpha: 0,
                    duration: 250,
                    ease: "Linear",

                    onComplete: () => {

                        // Hapus semua objek materi lama
                        oldMaterial.forEach((object) => {
                            object.destroy();
                        });

                        currentMaterialObjects = [];

                        // Catat posisi awal objek materi baru
                        const materialStartIndex = scene.children.list.length;

                        // Buat materi baru
                        materialFunctions[index](scene, true);

                        // Simpan semua objek materi baru
                        currentMaterialObjects = scene.children.list.slice(
                            materialStartIndex
                        );

                        isChangingMaterial = false;
                    }
                });
            }

            typeButtons.forEach((item, index) => {

                const unlocked = isGuidebookTypeUnlocked(index);

                const left = scene.add.image(
                    item.centerX - 27,
                    buttonY,
                    index === firstUnlocked ? "buttonPressedLeft" : "buttonNormalLeft"
                );

                const right = scene.add.image(
                    item.centerX + 27,
                    buttonY,
                    index === firstUnlocked ? "buttonPressedRight" : "buttonNormalRight"
                );

                left.setDisplaySize(72, 56);
                right.setDisplaySize(72, 56);

                const label = scene.add.text(
                    item.centerX,
                    buttonY,
                    item.label,
                    {
                        fontFamily: "Kronika",
                        fontSize: "23px",
                        color: unlocked ? "#4D1A13" : "#8A7A70",
                        align: "center"
                    }
                );

                label.setOrigin(0.5);

                left.setDepth(4);
                right.setDepth(4);
                label.setDepth(5);

                // Tombol terkunci: abu-abu + ikon gembok
                let lock = null;

                if (!unlocked) {
                    left.setTint(0x777777);
                    right.setTint(0x777777);

                    lock = scene.add.image(item.centerX + 52, buttonY, "characterLock");
                    lock.setScale(34 / lock.height);   // tinggi gembok 34 px
                    lock.setDepth(7);
                    lock.setAlpha(0);
                }

                // Simpan objek tombol
                typeButtonObjects.push({
                    left: left,
                    right: right
                });

                const leftScaleX = left.scaleX;
                const leftScaleY = left.scaleY;
                const rightScaleX = right.scaleX;
                const rightScaleY = right.scaleY;

                left.setScale(0);
                right.setScale(0);
                label.setScale(0);

                left.setAlpha(0);
                right.setAlpha(0);
                label.setAlpha(0);

                const delay = 1200 + index * 200;

                scene.tweens.add({
                    targets: left,
                    scaleX: leftScaleX,
                    scaleY: leftScaleY,
                    alpha: 1,
                    duration: 600,
                    delay: delay,
                    ease: "Back.Out"
                });

                scene.tweens.add({
                    targets: right,
                    scaleX: rightScaleX,
                    scaleY: rightScaleY,
                    alpha: 1,
                    duration: 600,
                    delay: delay,
                    ease: "Back.Out"
                });

                scene.tweens.add({
                    targets: label,
                    scale: 1,
                    alpha: 1,
                    duration: 600,
                    delay: delay,
                    ease: "Back.Out"
                });

                if (lock) {
                    scene.tweens.add({
                        targets: lock,
                        alpha: 1,
                        duration: 600,
                        delay: delay,
                        ease: "Linear"
                    });
                }

                // Area klik tombol
                const hitArea = scene.add.zone(
                    item.centerX,
                    buttonY,
                    144,
                    56
                );

                hitArea.setDepth(6);
                hitArea.setInteractive({
                    useHandCursor: unlocked
                });

                hitArea.on("pointerdown", () => {

                    // Terkunci: gembok bergoyang, materi tidak berganti
                    if (!unlocked) {
                        SFX.play("locked");
                        scene.tweens.add({
                            targets: lock,
                            angle: { from: -12, to: 12 },
                            duration: 60,
                            yoyo: true,
                            repeat: 2,
                            onComplete: () => lock.setAngle(0)
                        });
                        return;
                    }

                    showMaterial(index);
                });
            });

            // ---------- Animasi buku ----------
            scene.tweens.add({
                targets: book,
                y: 555,
                duration: 1200,
                ease: "Back.Out"
            });

            // ---------- Animasi headline ----------
            scene.tweens.add({
                targets: headlines,
                y: 130,
                duration: 1200,
                ease: "Back.Out"
            });

            scene.tweens.add({
                targets: headlineTitle,
                y: 120,
                duration: 1200,
                ease: "Back.Out"
            });

            // ---------- Materi awal: materi terbuka pertama, atau pesan "terkunci" ----------
            const initialMaterialStartIndex = scene.children.list.length;

            if (firstUnlocked !== undefined) {
                materialFunctions[firstUnlocked](scene);
            } else {
                createLockedNotice(scene);
            }

            currentMaterialObjects = scene.children.list.slice(
                initialMaterialStartIndex
            );
        }
    });
}

// ===================================
// GUIDEBOOK MATERIAL - ZERO CONDITIONAL
// ===================================

function createZeroConditionalMaterial(scene, isSwitching = false) {
    const materialStartIndex = scene.children.list.length;

    // HALAMAN KIRI

    scene.add.text(230, 345, "Zero Conditional Sentence", {
        fontFamily: "Kronika",
        fontSize: "40px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 230, 405, [
        { text: "Kata kunci: kalau A terjadi, B pasti terjadi.", color: "#D00000", bold: true }
    ], 30);

    addStyledLine(scene, 230, 445, [
        { text: "Tidak ada kata “mungkin” atau “andai-andai”.", color: "#241C19" }
    ], 29);

    addStyledLine(scene, 235, 530, [
        { text: "•  ", color: "#241C19", bold: true },
        { text: "Rumus (Pola Kalimat)", color: "#241C19", bold: true, font: "Kronika" }
    ], 30);

    addStyledLine(scene, 295, 580, [
        { text: "If + Simple Present, Simple Present", color: "#2474C5" }
    ], 30);

    addStyledLine(scene, 295, 625, [
        { text: "If + Subject + ", color: "#241C19" },
        { text: "V1", color: "#D00000", bold: true },
        { text: ", Subject + ", color: "#241C19" },
        { text: "V1", color: "#D00000", bold: true }
    ], 30);

    scene.add.text(230, 720, "Note!", {
        fontFamily: "Kronika",
        fontSize: "30px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 285, 765, [
        { text: "1.  ", color: "#241C19" },
        { text: "Selalu pakai V1,", bold: true },
        { text: " perhatikan Subject" }
    ], 29);

    addStyledLine(scene, 285, 810, [
        { text: "2.  ", color: "#241C19" },
        { text: "Boleh diganti:", bold: true },
        { text: " if ↔ when / whenever", italic: true }
    ], 29);

    addStyledLine(scene, 285, 855, [
        { text: "3.  ", color: "#241C19" },
        { text: "Jangan pakai will", bold: true },
        { text: " di kedua klausa" }
    ], 29);

    // HALAMAN KANAN

    addStyledLine(scene, 1060, 125, [
        { text: "Kapan dipakai?", font: "Kronika", bold: true },
        { text: " Ketika menyatakan:", bold: true }
    ], 32);

    addStyledLine(scene, 1050, 180, [
        { text: "1.  " },
        { text: "Fakta atau hukum alam" }
    ], 29);

    addStyledLine(scene, 1110, 220, [
        { text: "➢  If you drop an apple, it falls to the ground." }
    ], 27);

    addStyledLine(scene, 1110, 260, [
        { text: "➢  If plants don’t get sunlight, they die." }
    ], 27);

    addStyledLine(scene, 1050, 305, [
        { text: "2.  " },
        { text: "Kebenaran umum" }
    ], 29);

    addStyledLine(scene, 1110, 345, [
        { text: "➢  If you eat too much sugar, you gain weight." }
    ], 27);

    addStyledLine(scene, 1110, 385, [
        { text: "➢  If it rains, the road gets wet." }
    ], 27);

    addStyledLine(scene, 1050, 430, [
        { text: "3.  " },
        { text: "Kebiasaan atau rutinitas" }
    ], 29);

    addStyledLine(scene, 1110, 470, [
        { text: "➢  If my sister feels sad, she listens to music." }
    ], 27);

    addStyledLine(scene, 1050, 515, [
        { text: "4.  " },
        { text: "Perintah atau petunjuk" }
    ], 29);

    addStyledLine(scene, 1110, 555, [
        { text: "➢  If you see a fire, call the fire department." }
    ], 27);

    addStyledLine(scene, 1110, 595, [
        { text: "➢  If the machine stops, press the red button." }
    ], 27);

    scene.add.text(
        1060,
        660,
        "Bentuk positif, negatif, maupun interogatif\npolanya tetap sama, selalu gunakan Simple Present.",
        {
            fontFamily: "King",
            fontSize: "27px",
            color: "#241C19",
            lineSpacing: 8
        }
    ).setDepth(6);

    // FADE IN SELURUH MATERI GUIDEBOOK
    fadeInMaterial(scene, materialStartIndex, isSwitching);
}

// ===================================
// GUIDEBOOK MATERIAL - FIRST CONDITIONAL
// ===================================

function createFirstConditionalMaterial(scene, isSwitching = false) {
    const materialStartIndex = scene.children.list.length;

    // HALAMAN KIRI

    scene.add.text(230, 345, "First Conditional Sentence", {
        fontFamily: "Kronika",
        fontSize: "40px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 230, 405, [
        { text: "Kata kunci: kalau A terjadi, B AKAN terjadi.", color: "#D00000", bold: true }
    ], 30);

    addStyledLine(scene, 230, 445, [
        { text: "Ada kemungkinan nyata di masa depan, bukan", color: "#241C19" }
    ], 29);

    addStyledLine(scene, 230, 480, [
        { text: "kepastian mutlak.", color: "#241C19" }
    ], 29);

    addStyledLine(scene, 235, 545, [
        { text: "•  ", color: "#241C19", bold: true },
        { text: "Rumus (Pola Kalimat)", color: "#241C19", bold: true, font: "Kronika" }
    ], 30);

    addStyledLine(scene, 295, 595, [
        { text: "If + Simple Present, will + V1", color: "#2474C5" }
    ], 30);

    addStyledLine(scene, 295, 640, [
        { text: "If + Subject + ", color: "#241C19" },
        { text: "V1", color: "#D00000", bold: true },
        { text: ", Subject + " },
        { text: "will", color: "#241C19", bold: true },
        { text: " + " },
        { text: "V1", color: "#D00000", bold: true }
    ], 30);

    scene.add.text(230, 725, "Note!", {
        fontFamily: "Kronika",
        fontSize: "30px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 285, 770, [
        { text: "1.  " },
        { text: "If-clause", bold: true },
        { text: " selalu pakai " },
        { text: "Simple Present", bold: true }
    ], 27);

    addStyledLine(scene, 285, 815, [
        { text: "2.  " },
        { text: "Will boleh diganti:", bold: true },
        { text: " can, may, might, should" }
    ], 27);

    addStyledLine(scene, 285, 860, [
        { text: "3.  " },
        { text: "Jangan pakai will", bold: true },
        { text: " di if-clause" }
    ], 27);

    // HALAMAN KANAN

    addStyledLine(scene, 1060, 125, [
        { text: "Kapan dipakai?", font: "Kronika", bold: true },
        { text: " Ketika menyatakan:", bold: true }
    ], 30);

    addStyledLine(scene, 1050, 175, [
        { text: "1.  " },
        { text: "Kemungkinan di masa depan" }
    ], 27);

    addStyledLine(scene, 1110, 215, [
        { text: "➢  If you study hard, you will pass the exam." }
    ], 25);

    addStyledLine(scene, 1050, 265, [
        { text: "2.  " },
        { text: "Rencana yang bergantung pada kondisi" }
    ], 27);

    addStyledLine(scene, 1110, 305, [
        { text: "➢  If my friend comes, we will play games." }
    ], 25);

    addStyledLine(scene, 1050, 355, [
        { text: "3.  " },
        { text: "Janji" }
    ], 27);

    addStyledLine(scene, 1110, 395, [
        { text: "➢  If you help me, I will buy you lunch." }
    ], 25);

    addStyledLine(scene, 1110, 435, [
        { text: "➢  If she calls me, I will answer it." }
    ], 25);

    addStyledLine(scene, 1050, 485, [
        { text: "4.  " },
        { text: "Peringatan atau ancaman" }
    ], 27);

    addStyledLine(scene, 1110, 525, [
        { text: "➢  If you touch the stove, you will get burned." }
    ], 25);

    addStyledLine(scene, 1110, 565, [
        { text: "➢  If you don't hurry, you will miss the bus." }
    ], 25);

    addStyledLine(scene, 1050, 615, [
        { text: "5.  " },
        { text: "Saran atau tawaran" }
    ], 27);

    addStyledLine(scene, 1110, 655, [
        { text: "➢  If you feel sick, you should see a doctor." }
    ], 25);

    addStyledLine(scene, 1110, 695, [
        { text: "➢  If you need help, I can help you." }
    ], 25);

    scene.add.text(
        1060,
        770,
        "Bentuk positif, negatif, maupun interogatif polanya tetap\nsama: if-clause selalu Simple Present, main clause\nmemakai will + V1.",
        {
            fontFamily: "King",
            fontSize: "25px",
            color: "#241C19",
            lineSpacing: 6
        }
    ).setDepth(6);

    // FADE IN SELURUH MATERI GUIDEBOOK
    fadeInMaterial(scene, materialStartIndex, isSwitching);
}

// ===================================
// GUIDEBOOK MATERIAL - SECOND CONDITIONAL
// ===================================

function createSecondConditionalMaterial(scene, isSwitching = false) {
    const materialStartIndex = scene.children.list.length;

    // HALAMAN KIRI

    scene.add.text(230, 345, "Second Conditional Sentence", {
        fontFamily: "Kronika",
        fontSize: "40px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 230, 405, [
        { text: "Kata kunci:", color: "#D00000", bold: true }
    ], 30);

    addStyledLine(scene, 230, 445, [
        { text: "kalau A terjadi (padahal tidak), B akan terjadi.", color: "#D00000", bold: true }
    ], 27);

    addStyledLine(scene, 230, 485, [
        { text: "Isinya khayalan, bukan fakta.", color: "#241C19" }
    ], 29);

    addStyledLine(scene, 235, 560, [
        { text: "•  ", color: "#241C19", bold: true },
        { text: "Rumus (Pola Kalimat)", color: "#241C19", bold: true, font: "Kronika" }
    ], 30);

    addStyledLine(scene, 295, 610, [
        { text: "If + Simple Past, Would + V1", color: "#2474C5" }
    ], 30);

    addStyledLine(scene, 295, 655, [
        { text: "If + Subject + " },
        { text: "V2", color: "#D00000", bold: true },
        { text: ", Subject + " },
        { text: "would", bold: true },
        { text: " + " },
        { text: "V1", color: "#D00000", bold: true }
    ], 30);

    scene.add.text(230, 735, "Note!", {
        fontFamily: "Kronika",
        fontSize: "30px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 285, 780, [
        { text: "1.  " },
        { text: "TO BE", bold: true },
        { text: " Simple Past selalu " },
        { text: "WERE", bold: true },
        { text: " (semua Subject)" }
    ], 26);

    addStyledLine(scene, 285, 825, [
        { text: "2.  " },
        { text: "Would boleh diganti:", bold: true },
        { text: " could, might", italic: true }
    ], 27);

    addStyledLine(scene, 285, 870, [
        { text: "3.  " },
        { text: "Jangan pakai would", bold: true },
        { text: " di if-clause" }
    ], 27);

    // HALAMAN KANAN

    addStyledLine(scene, 1060, 125, [
        { text: "Kapan dipakai?", font: "Kronika", bold: true },
        { text: " Ketika menyatakan:", bold: true }
    ], 30);

    addStyledLine(scene, 1050, 175, [
        { text: "1.  " },
        { text: "Khayalan atau pengandaian (mustahil)" }
    ], 26);

    addStyledLine(scene, 1110, 215, [
        { text: "➢  If I were a boy, I would be a football player." }
    ], 23);

    addStyledLine(scene, 1110, 255, [
        { text: "➢  If I had wings, I could fly anywhere." }
    ], 23);

    addStyledLine(scene, 1050, 300, [
        { text: "2.  " },
        { text: "Situasi yang berlawanan dengan kenyataan" }
    ], 26);

    addStyledLine(scene, 1110, 340, [
        { text: "➢  If she lived closer, she would visit us more often." }
    ], 23);

    addStyledLine(scene, 1050, 385, [
        { text: "3.  " },
        { text: "Kemungkinan yang sangat kecil" }
    ], 26);

    addStyledLine(scene, 1110, 425, [
        { text: "➢  If I won the lottery, I would buy a house." }
    ], 23);

    addStyledLine(scene, 1110, 465, [
        { text: "➢  If I met a famous artist, I would ask for a photo." }
    ], 23);

    addStyledLine(scene, 1050, 510, [
        { text: "4.  " },
        { text: "Memberi saran (If I were you)" }
    ], 26);

    addStyledLine(scene, 1110, 550, [
        { text: "➢  If I were you, I would apologize to her." }
    ], 23);

    addStyledLine(scene, 1110, 590, [
        { text: "➢  If I were you, I wouldn't skip the class." }
    ], 23);

    addStyledLine(scene, 1050, 635, [
        { text: "5.  " },
        { text: "Pengandaian yang sopan" }
    ], 26);

    addStyledLine(scene, 1110, 675, [
        { text: "➢  If you could help me, I would be very grateful." }
    ], 23);

    scene.add.text(
        1060,
        755,
        "Bentuk positif, negatif, maupun interogatif polanya tetap\nsama: if-clause selalu Simple Past, main clause\nmemakai would + V1.",
        {
            fontFamily: "King",
            fontSize: "24px",
            color: "#241C19",
            lineSpacing: 6
        }
    ).setDepth(6);

    // FADE IN SELURUH MATERI GUIDEBOOK
    fadeInMaterial(scene, materialStartIndex, isSwitching);
}

// ===================================
// GUIDEBOOK MATERIAL - THIRD CONDITIONAL
// ===================================

function createThirdConditionalMaterial(scene, isSwitching = false) {
    const materialStartIndex = scene.children.list.length;

    // HALAMAN KIRI

    scene.add.text(230, 345, "Third Conditional Sentence", {
        fontFamily: "Kronika",
        fontSize: "40px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 230, 405, [
        { text: "Kata kunci:", color: "#D00000", bold: true }
    ], 30);

    addStyledLine(scene, 230, 445, [
        { text: "kalau DULU A terjadi (padahal tidak),", color: "#D00000", bold: true }
    ], 27);

    addStyledLine(scene, 230, 485, [
        { text: "DULU B akan terjadi.", color: "#D00000", bold: true }
    ], 27);

    addStyledLine(scene, 230, 525, [
        { text: "Kondisi tidak nyata. Pengandaian atau penyesalan.", color: "#241C19" }
    ], 26);

    addStyledLine(scene, 235, 590, [
        { text: "•  ", color: "#241C19", bold: true },
        { text: "Rumus (Pola Kalimat)", color: "#241C19", bold: true, font: "Kronika" }
    ], 30);

    addStyledLine(scene, 295, 640, [
        { text: "If + Past Perfect, Would have + V3", color: "#2474C5" }
    ], 28);

    addStyledLine(scene, 295, 685, [
        { text: "If + S + " },
        { text: "had + V3", color: "#D00000", bold: true },
        { text: ", S + " },
        { text: "would have", bold: true },
        { text: " + " },
        { text: "V3", color: "#D00000", bold: true }
    ], 28);

    scene.add.text(230, 755, "Note!", {
        fontFamily: "Kronika",
        fontSize: "30px",
        color: "#241C19"
    }).setDepth(6);

    addStyledLine(scene, 285, 800, [
        { text: "1.  " },
        { text: " If-clause", bold: true },
        { text: " pakai " },
        { text: "had", bold: true },
        { text: ", main clause pakai " },
        { text: "would have", bold: true }
    ], 25);

    addStyledLine(scene, 285, 840, [
        { text: "2.  " },
        { text: "Selalu pakai V3", bold: true }
    ], 25);

    addStyledLine(scene, 285, 880, [
        { text: "3.  " },
        { text: "Jangan pakai would", bold: true },
        { text: " di if-clause" }
    ], 25);

    // HALAMAN KANAN

    addStyledLine(scene, 1060, 115, [
        { text: "Kapan dipakai?", font: "Kronika", bold: true },
        { text: " Ketika menyatakan:", bold: true }
    ], 30);

    // 1. Penyesalan masa lalu
    addStyledLine(scene, 1050, 170, [
        { text: "1.  Penyesalan masa lalu" }
    ], 27);

    addStyledLine(scene, 1110, 210, [
        { text: "➢  If I had studied harder," }
    ], 25);

    addStyledLine(scene, 1145, 245, [
        { text: "I would have passed the exam." }
    ], 25);

    // 2. Pengandaian masa lalu
    addStyledLine(scene, 1050, 295, [
        { text: "2.  Pengandaian masa lalu" }
    ], 27);

    addStyledLine(scene, 1110, 335, [
        { text: "➢  If I had known the truth, I would have told you." }
    ], 25);

    addStyledLine(scene, 1145, 375, [
        { text: "(Kenyataannya: dulu tidak tahu)" }
    ], 25);

    // 3. Kritik atau menyalahkan
    addStyledLine(scene, 1050, 420, [
        { text: "3.  Kritik atau menyalahkan" }
    ], 27);

    addStyledLine(scene, 1110, 460, [
        { text: "➢  If he had been more careful," }
    ], 25);

    addStyledLine(scene, 1145, 495, [
        { text: "he wouldn't have broken the phone." }
    ], 25);

    // 4. Rasa syukur atau lega
    addStyledLine(scene, 1050, 545, [
        { text: "4.  Rasa syukur atau lega" }
    ], 27);

    addStyledLine(scene, 1110, 585, [
        { text: "➢  If they hadn't helped me," }
    ], 25);

    addStyledLine(scene, 1145, 620, [
        { text: "I might have failed." }
    ], 25);

    // 5. Kemungkinan yang tidak terjadi
    addStyledLine(scene, 1050, 670, [
        { text: "5.  Kemungkinan yang tidak terjadi" }
    ], 27);

    addStyledLine(scene, 1110, 710, [
        { text: "➢  If he had applied, he might have gotten the job." }
    ], 25);

    // CATATAN BAWAH
    scene.add.text(
        1060,
        785,
        "Bentuk positif, negatif, maupun interogatif\npolanya tetap sama: if-clause selalu Past\nPerfect, main clause memakai would have + V3.",
        {
            fontFamily: "King",
            fontSize: "25px",
            color: "#241C19",
            lineSpacing: 7,
            wordWrap: {
                width: 680
            }
        }
    ).setDepth(6);

    // FADE IN SELURUH MATERI GUIDEBOOK
    fadeInMaterial(scene, materialStartIndex, isSwitching);
}

// Tampilan di halaman buku kalau semua materi masih terkunci
// Tampilan di halaman kanan buku kalau semua materi masih terkunci
function createLockedNotice(scene) {
    const startIndex = scene.children.list.length;

    const centerX = 1380;   // tengah halaman kanan buku

    const lock = scene.add.image(centerX, 400, "characterLock");
    lock.setScale(140 / lock.height);
    lock.setDepth(6);

    scene.add.text(
        centerX,
        540,
        "Material not unlocked yet.\nComplete the story to unlock it.",
        {
            fontFamily: "King",
            fontSize: "32px",
            color: "#241C19",
            align: "center",
            lineSpacing: 10,
            wordWrap: { width: 600 }
        }
    ).setOrigin(0.5, 0).setDepth(6);

    fadeInMaterial(scene, startIndex, false);
}

// ===================================
// HELPER FUNCTIONS
// ===================================

function fadeInMaterial(scene, materialStartIndex, isSwitching) {
    const materialObjects = scene.children.list.slice(materialStartIndex);

    materialObjects.forEach((object) => {
        object.setAlpha(0);
    });

    scene.tweens.add({
        targets: materialObjects,
        alpha: 1,
        duration: 600,
        delay: isSwitching ? 100 : 2500,
        ease: "Linear"
    });
}

function addStyledLine(scene, x, y, segments, fontSize = 30) {
    let currentX = x;
    const createdObjects = [];

    segments.forEach((item) => {
        const textObject = scene.add.text(currentX, y, item.text, {
            fontFamily: item.font || "King",
            fontSize: `${fontSize}px`,
            color: item.color || "#241C19",
            fontStyle: [
                item.bold ? "bold" : "",
                item.italic ? "italic" : ""
            ].filter(Boolean).join(" ")
        });

        textObject.setOrigin(0, 0);
        textObject.setDepth(6);

        createdObjects.push(textObject);

        currentX += textObject.width;
    });

    return createdObjects;
}

function addDropShadow(object) {
    if (object.preFX) {
        object.preFX.addShadow(
            3,
            -5,
            0.05,
            1,
            0x000000,
            4,
            0.25
        );
    }
}

// ===================================
// CONTINUE: PILIH CHECKPOINT
// ===================================

// Daftar pilihan. cp = nomor checkpoint (lihat CHECKPOINT_START di rumah.js)
const CP_PICKER = {
    title: "Checkpoint",
    main: [
        { label: "Latest Checkpoint", latest: true },
        { label: "Sangga", cp: 1 },
        { label: "Home", cp: 2 },
        { label: "Bus", cp: 4 },
        { label: "Camp", camp: true }
    ],
    camp: [
        { label: "Arrival", cp: 5 },      // turun bus (awal camp)
        { label: "Tent 1", cp: 6 },       // masuk area kemah, sebelum tenda 1
        { label: "Tent 2", cp: 7 },
        { label: "Tent 3", cp: 8 },
        { label: "Tent 4", cp: 9 },
        { label: "Tent 5", cp: 10 }
    ]
};

// Checkpoint n bisa dipilih kalau pernah tercapai (tersimpan di localStorage)
function cpAvailable(n) {
    const s = loadGameSave();
    return !!(s.checkpointHistory || {})[n] || (s.checkpoint?.cp ?? 0) >= n;
}

// Lanjut dari checkpoint terakhir (perilaku Continue yang lama)
function continueLatest(scene) {
    const save = loadGameSave();
    const cp = save.checkpoint;
    const start = CHECKPOINT_START[cp?.cp ?? 1] ?? CHECKPOINT_START[3];
    // Tulis session baru hanya kalau belum ada session di tahap yang sama.
    const cur = save.session;
    const sameStep = cur && cur.stage === start.stage && (cur.phase === start.phase || start.stage === "bus");
    if (!sameStep) saveGameSession(start.stage, { phase: start.phase, dialogueIndex: 0 });
    goToStage(scene, start.stage);
}

// Mulai dari checkpoint n (bisa lebih awal dari yang terakhir; checkpoint terakhir tidak dihapus)
function startFromCheckpoint(scene, n) {
    const start = CHECKPOINT_START[n];
    if (!start) return;
    if (start.stage === "camp" && n >= 6) {
        const hist = loadGameSave().checkpointHistory || {};
        const snap = (hist[n] && hist[n].camp) || campSnapshotFor(n);
        saveGameSession("camp", { ...snap, phase: "explore", part: "explore", rainDone: false });
    } else {
        saveGameSession(start.stage, { phase: start.phase, dialogueIndex: 0 });
    }
    goToStage(scene, start.stage);
}

// Cadangan data camp kalau riwayat checkpoint lama belum menyimpan posisinya
function campSnapshotFor(n) {
    const k = n - 6, done = {};
    for (let i = 1; i <= k; i++) done[i] = true;
    const tent = CAMP.tents[Math.min(k, CAMP.tents.length - 1)];
    return { tentDone: done, yudhisDone: k >= 1, partnerJoined: k >= 4, tutSeen2: k >= 2, carried: null, x: k === 0 ? CAMP.explore.startX : tent.x - 300 };
}

function goToStage(scene, stage) {
    SFX.play("confirm");
    scene.cameras.main.fadeOut(600);
    scene.cameras.main.once("camerafadeoutcomplete", () => scene.scene.start(SCENE_BY_STAGE[stage]));
}

function openCheckpointPicker(scene) {
    if (scene.cpPickerOpen) return;
    scene.cpPickerOpen = true;
    const cx = 960, cy = 540, W = 600, H = 820, left = cx - W / 2, top = cy - H / 2, right = cx + W / 2, bottom = cy + H / 2;
    const D = 600, all = [], items = [];
    const add = (o, d = 0) => { o.setScrollFactor(0).setDepth(D + d); all.push(o); return o; };
    const put = (o, d) => { add(o, d); items.push(o); return o; };
    let viewObjs = [], busy = true;

    const overlay = add(scene.add.rectangle(cx, cy, 1920, 1080, 0x000000, 1).setAlpha(0).setInteractive(), 0);
    overlay.on("pointerdown", (p, lx, ly, e) => e.stopPropagation());

    // papan + pita judul
    const s = 150, mw = W - s * 2, mh = H - s * 2;
    const x1 = left + s / 2, x3 = right - s / 2, y1 = top + s / 2, y3 = bottom - s / 2;
    const pc = (k, x, y, w, h) => put(scene.add.image(x, y, k).setDisplaySize(w, h), 1);
    pc("board_upperleft", x1, y1, s, s);   pc("board_middleup", cx, y1, mw, s);   pc("board_upperright", x3, y1, s, s);
    pc("board_middleleft", x1, cy, s, mh); pc("board_middle", cx, cy, mw, mh);    pc("board_middleright", x3, cy, s, mh);
    pc("board_lowerleft", x1, y3, s, s);   pc("board_middledown", cx, y3, mw, s); pc("board_lowerright", x3, y3, s, s);
    const title = put(scene.add.text(cx - 5, top + 27, CP_PICKER.title, { fontFamily: "Kronika", fontSize: "38px", color: "#4D1A13" }).setOrigin(0.5), 4);
    const sw = 512 * 0.3, hh = 392 * 0.3, midW = Math.max(120, title.width + 40), sx = cx - (sw * 2 + midW) / 2, hy = top + 38;
    put(scene.add.image(sx + sw / 2, hy, "headlineLeft").setDisplaySize(sw, hh), 3);
    put(scene.add.image(sx + sw + midW / 2, hy, "headlineMiddle").setDisplaySize(midW, hh), 3);
    put(scene.add.image(sx + sw + midW + sw / 2, hy, "headlineRight").setDisplaySize(sw, hh), 3);

    // tombol X
    const xb = put(scene.add.image(right - 20, top + 20, "quitPressed").setDisplaySize(70, 70).setInteractive({ useHandCursor: true }), 6);
    xb.on("pointerdown", (p, lx, ly, e) => { e.stopPropagation(); });
    xb.on("pointerup", () => { if (!busy) { SFX.play("click"); close(); } });

    // satu tombol 3 potongan. enabled = false: abu-abu dan tidak bisa diklik
    const button = (y, label, enabled, onClick) => {
        const bw = 400, bh = 72, objs = [];
        const L = scene.textures.get("btn_left").getSourceImage(), R = scene.textures.get("btn_right").getSourceImage();
        const lw = L.width * (bh / L.height), rw = R.width * (bh / R.height), bmw = bw - lw - rw;
        const parts = [
            scene.add.image(cx - bw / 2 + lw / 2, y, "btn_left").setDisplaySize(lw, bh),
            scene.add.image(cx - bw / 2 + lw + bmw / 2, y, "btn_middle").setDisplaySize(bmw, bh),
            scene.add.image(cx + bw / 2 - rw / 2, y, "btn_right").setDisplaySize(rw, bh)
        ];
        parts.forEach((o) => { add(o, 5); objs.push(o); if (!enabled) o.setTint(0x8a8a8a); });
        // Checkpoint terkunci: tampilkan gembok, bukan nama tempat (biar tidak spoiler)
        if (!enabled) {
            const lock = add(scene.add.image(cx, y, "characterLock"), 6);
            const lockH = bh * 0.6;   // tinggi gembok = 60% tinggi tombol
            lock.setScale(lockH / lock.height);
            objs.push(lock);
            objs.forEach((o) => o.setAlpha(0.75));
            return objs;
        }
        const t = add(scene.add.text(cx, y, label, { fontFamily: "Kronika", fontSize: "30px", color: "#4D1A13" }).setOrigin(0.5), 6);
        objs.push(t);
        const z = add(scene.add.zone(cx, y, bw, bh).setInteractive({ useHandCursor: true }), 7);
        objs.push(z);
        z.on("pointerover", () => parts.forEach((o) => o.setTint(0xfff0d6)));
        z.on("pointerout", () => { if (busy) return; parts.forEach((o) => o.clearTint()); t.setY(y); });
        z.on("pointerdown", (p, lx, ly, e) => { e.stopPropagation(); if (busy) return; parts.forEach((o) => o.setTint(0xcccccc)); t.setY(y + 3); });
        z.on("pointerup", () => { if (busy) return; parts.forEach((o) => o.clearTint()); t.setY(y); onClick(); });
        return objs;
    };

    const clearView = () => { viewObjs.forEach((o) => o.destroy()); viewObjs = []; };
    const choose = (n) => { busy = true; close(true); startFromCheckpoint(scene, n); };

    const showMain = () => {
        clearView();
        const latest = !!loadGameSave().checkpoint;
        CP_PICKER.main.forEach((it, i) => {
            const y = top + 175 + i * 105;
            let enabled, fn;
            if (it.latest) { enabled = latest; fn = () => { busy = true; close(true); continueLatest(scene); }; }
            else if (it.camp) { enabled = cpAvailable(5); fn = () => { SFX.play("page"); showCamp(); }; }
            else { enabled = cpAvailable(it.cp); fn = () => choose(it.cp); }
            viewObjs.push(...button(y, it.label + (it.camp ? "  >" : ""), enabled, fn));
        });
    };
    const showCamp = () => {
        clearView();
        CP_PICKER.camp.forEach((it, i) => {
            viewObjs.push(...button(top + 150 + i * 86, it.label, cpAvailable(it.cp), () => choose(it.cp)));
        });
        viewObjs.push(...button(bottom - 95, "<  Back", true, () => { SFX.play("page"); showMain(); }));
    };

    function close(keepOverlay) {
        busy = true;
        SFX.play("whoosh");
        // tombol ikut naik bersama papan
        scene.tweens.add({ targets: [...items, ...viewObjs], y: "-=1200", duration: 400, ease: "Back.In" });
        scene.tweens.add({
            targets: overlay, alpha: keepOverlay ? 0.6 : 0, duration: 400,
            onComplete: () => { all.forEach((o) => o.active && o !== overlay && o.destroy()); if (!keepOverlay) overlay.destroy(); scene.cpPickerOpen = false; }
        });
    }

    // masuk: papan turun dari atas
    SFX.play("boardDrop");
    showMain();                                   // tombol dibuat dulu, lalu ikut turun bersama papan
    const drop = [...items, ...viewObjs];
    drop.forEach((o) => { o.y -= 1200; });
    scene.tweens.add({ targets: overlay, alpha: 0.6, duration: 300 });
    scene.tweens.add({
        targets: drop, y: "+=1200", duration: 600, ease: "Back.Out",
        onComplete: () => { busy = false; }
    });
}

function addPinInteraction(scene, button, label) {
    button.setInteractive({ useHandCursor: true });

    let pin = null;

    button.on("pointerdown", () => {
        SFX.play("click");
        scene.tweens.add({
            targets: button,
            scaleX: button.scaleX * 0.95,
            scaleY: button.scaleY * 0.95,
            duration: 80,
            yoyo: true
        });

        const pinX = button.x;
        const pinY = button.y - button.displayHeight / 2 + 20;

        // pin lama (kalau masih ada) dibuang dulu supaya animasinya selalu dari awal
        if (pin && pin.active) {
            scene.tweens.killTweensOf(pin);
            pin.destroy();
        }

        pin = scene.add.image(pinX, pinY - 100, "pin");
        pin.setDisplaySize(45, 45);
        addDropShadow(pin);
        pin.setDepth(button.depth + 1);
        pin.setAlpha(0);
        pin.setAngle(-25);

        const me = pin;
        scene.tweens.add({
            targets: me,
            y: pinY,
            alpha: 1,
            angle: 0,
            duration: 500,
            ease: "Bounce.Out",
            onComplete: () => {
                // setelah menancap sebentar, pin memudar lalu hilang
                scene.tweens.add({
                    targets: me,
                    alpha: 0,
                    delay: 700,
                    duration: 300,
                    onComplete: () => me.destroy()
                });
            }
        });

        console.log("Tombol diklik:", label);
    });
}

// ===================================
// KURSOR PIXEL (panah, tangan, menggenggam)
// ===================================
const CURSORS = {
    arrow: "url(assets/ui/cursor/arrow.png) 0 0, auto",      // biasa
    hand: "url(assets/ui/cursor/hand.png) 10 0, pointer",    // di atas tombol / benda yang bisa diklik
    grab: "url(assets/ui/cursor/grab.png) 16 12, grabbing"   // saat tombol mouse ditahan di atas benda yang bisa diklik
};

// Phaser memakai kursor "pointer" untuk benda yang bisa diklik; di sini diganti dengan gambar kursor sendiri
function setupCursors(game) {
    const apply = () => {
        const c = game.canvas;
        if (!c) return;
        let down = false;
        const fix = () => {
            const cur = c.style.cursor;
            if (cur.includes("assets/ui/cursor/")) return;   // sudah kursor kita (browser menulis ulang teksnya, jadi cek lewat nama folder)
            c.style.cursor = cur === "pointer" ? (down ? CURSORS.grab : CURSORS.hand) : CURSORS.arrow;
        };
        new MutationObserver(fix).observe(c, { attributes: true, attributeFilter: ["style"] });
        c.addEventListener("pointerdown", () => { down = true; if (c.style.cursor.includes("hand.png")) c.style.cursor = CURSORS.grab; });
        window.addEventListener("pointerup", () => { down = false; if (c.style.cursor.includes("grab.png")) c.style.cursor = CURSORS.hand; });
        fix();
    };
    if (game.canvas) apply(); else game.events.once("ready", apply);
}

// ===================================
// LOAD FONTS, THEN START GAME
// ===================================

const kronikaFont = new FontFace(
    "Kronika",
    'url("assets/fonts/KRONIKA_.ttf")'
);

const kingFont = new FontFace(
    "King",
    'url("assets/fonts/King.ttf")'
);

const karmaticFont = new FontFace(
    "Karmatic",
    'url("assets/fonts/karmatic.ttf")'
);

Promise.all([
    kronikaFont.load(),
    kingFont.load(),
    karmaticFont.load()
]).then(([loadedKronika, loadedKing, loadedKarmatic]) => {
    document.fonts.add(loadedKronika);
    document.fonts.add(loadedKing);
    document.fonts.add(loadedKarmatic);

    const game = new Phaser.Game(config);
    setupCursors(game);

    // HP/tablet: hitung ulang ukuran saat address bar muncul/hilang atau layar diputar
    const refitGame = () => { window.scrollTo(0, 0); game.scale.refresh(); };
    window.addEventListener("resize", refitGame);
    window.addEventListener("orientationchange", () => setTimeout(refitGame, 300));
    if (window.visualViewport) window.visualViewport.addEventListener("resize", refitGame);
}).catch((error) => {
    console.error("Font gagal dimuat:", error);
});
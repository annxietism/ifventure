// ============================================================
// PENGATURAN SCENE SANGGA
// Semua angka yang perlu kamu ubah ada di sini saja.
// ============================================================

const SANGGA = {

    // Bayangan elips lembut di bawah kaki tiap karakter
    shadow: {
        enabled: true,
        alpha: 0.35,        // kegelapan (0 sampai 1)
        widthRatio: 0.45,   // lebar bayangan = tinggi karakter (di layar) x angka ini
        heightRatio: 0.18,  // tinggi bayangan = lebarnya x angka ini (makin kecil makin pipih)
        offsetY: 0          // geser bayangan: plus = turun, minus = naik (piksel)
    },

    // Panjang ekor bubble (piksel)
    bubbleTailLength: 40,

    // Nyalakan (true) saat testing: setiap refresh mulai dari awal, abaikan save.
    // Matikan (false) kalau game sudah dirilis.
    debugRestart: false,

    // ---------- Background ----------
    // Pembesaran 3 lapisan BG (env, inside, door), dari tengah secara horizontal
    // dan dari atas secara vertikal. 1 = ukuran asli, 1.5 = 50% lebih besar.
    bgScale: 1.5,

    // Geser BG ke bawah (piksel). 0 = menempel di atas layar, minus = naik.
    bgOffsetY: -40,

    // Geser BG ke samping (piksel). Minus = ke kiri, plus = ke kanan.
    // Batas aman tanpa celah: -960 * (bgScale - 1)  sampai  +960 * (bgScale - 1)
    // Dengan bgScale 1.5 batasnya -480 sampai 480.
    bgOffsetX: -300,

    // Pemudar BG (dibuat sekali di awal, tanpa beban). 1 = normal.
    bgFade: {
        saturation: 0.55,   // makin kecil makin pudar (0 = hitam putih)
        brightness: 0.95,
        contrast: 0.95
    },

    // Tint tiap lapisan (0xffffff = normal, makin abu = makin redup). Hapus baris untuk mematikan.
    bgFx: {
        // sangga_env:    { tint: 0xdddddd },
        // sangga_inside: { tint: 0xdddddd },
        // sangga_door:   { tint: 0xdddddd }
    },

    // Pengaturan khusus lapisan pintu
    door: {
        scale: 1,    // pengali ukuran tambahan. 1 = ikut bgScale
        x: 0,        // geser kanan(+) / kiri(-), piksel
        y: 0         // geser bawah(+) / atas(-), piksel
    },

    // ---------- Posisi & waktu ----------
    // Garis "kaki" karakter. Makin besar = karakter makin turun.
    groundY: 1050,

    // Lama Kandi dan Juna berjalan (milidetik)
    walkDuration: 3500,

    // Efek langkah (naik-turun kecil saat berjalan)
    bobHeight: 8,       // tinggi loncatan (piksel). 0 = matikan efek
    bobDuration: 250,   // makin besar = makin pelan

    // Kalau sprite jalan ternyata menghadap kanan, ubah ke true.
    // Berlaku untuk Kandi dan Juna (saat berjalan, idle setelahnya, dan setelah refresh).
    flipKandiJuna: true,

    // ---------- Ukuran frame tiap spritesheet ----------
    // Cek angka sebenarnya di Console (F12). Rumus untuk susunan horizontal:
    //   frameWidth  = lebar gambar / jumlah frame
    //   frameHeight = tinggi gambar
    sheets: {
        kandi_walk: { frameWidth: 768, frameHeight: 1160 },  // 1536x1160 = 2 frame
        juna_walk:  { frameWidth: 768, frameHeight: 1160 },  // 3072x1160 = 4 frame
        idle:       { frameWidth: 768, frameHeight: 1160 }   // 3840x1160 = 5 frame (semua idle)
    },

    // ---------- Kecepatan animasi (frame per detik) ----------
    // Makin kecil = makin lambat.
    fps: {
        idle: 4,
        kandiWalk: 4,   // sheet cuma 2 frame, jadi pelan saja
        junaWalk: 5
    },

    // Pengali ukuran semua karakter. 1 = normal, 1.2 = 20% lebih besar
    charScale: 1.4,

    // ---------- Karakter ----------
    // x kecil = kiri, x besar = kanan. Layar lebarnya 1920.
    // height = tinggi karakter di layar (piksel).
    chars: {
        rani:   { x: 410,  height: 430 },
        yudhis: { x: 620,  height: 450 },
        dika:   { x: 850,  height: 450 },

        // Kandi dan Juna: startX = mulai dari luar layar kanan,
        //                 stopX  = titik berhenti (lalu idle)
        kandi:  { startX: 2300, stopX: 1250, height: 430 },
        juna:   { startX: 2670, stopX: 1490, height: 450 }
    }
};

// Warna teks untuk bubble conditional. Pakai warna agak gelap supaya
// terbaca di bubble krem (oranye terang terlalu pucat).
const COND_COLORS = {
    0: "#a31616",   // merah   : zero conditional
    1: "#e75c00",   // oranye  : first conditional
    2: "#09600d",   // hijau   : second conditional
    3: "#05157a"    // biru    : third conditional
};

// Dialog scene Sangga
const SANGGA_DIALOGUES = [
    { name: "Rani", text: "Hi, Kandi. Are you ready?", translation: "Hai, Kandi. Udah siap?", x: 110, y: 30, width: 600 },
    { name: "Kandi", text: "Yep, all set!", translation: "Udah dong!", x: 950, y: 30, width: 600 },
    { name: "Juna", text: "What about me?", translation: "Aku gimana?", x: 1190, y: 30, width: 600 },
    { name: "Rani", text: "You look more than ready, Juna.", translation: "Kamu kayanya udah lebih dari siap, Juna.", x: 110, y: 30, width: 600 },
    { name: "Juna", text: "Ha! Exactly!", translation: "Betul sekali!", x: 1190, y: 30, width: 600 },
    { name: "Yudhis", text: "Kandi, Juna, this is our new member. New in town, and he's scouting with us tomorrow.", translation: "Kandi, Juna. Ini anggota baru yang baru pindah, dia bakal ikut kita kemah besok.", x: 320, y: -5, width: 600 },
    { name: "Dika", text: "Hello, everyone! Nice to meet you.", translation: "Halo, temen-temen! Salam kenal.", x: 550, y: 30, width: 600 },
    { name: "Kandi", text: "Hi, Dika. My name is Srikandi, but you can call me Kandi.", translation: "Hai, Dika. Namaku Srikandi, tapi kamu bisa panggil aku Kandi.", x: 950, y: 15, width: 600 },
    { name: "Juna", text: "I’m Arjuna, but Juna is fine too. I hope you’ll feel at home with us.", translation: "Aku Arjuna, Juna aja juga boleh. Semoga betah ya sama kita.", x: 1190, y: 15, width: 600 },
    { name: "Dika", text: "Thanks. To be honest, I’m a little bit nervous. It’s my first time camping outside of school.", translation: "Terima kasih. Jujur aja, aku agak gugup. Soalnya ini kali pertama aku ikut kemah di luar sekolah.", x: 550, y: -5, width: 600 },
    { name: "Rani", text: "Don’t worry, Dika. If you need anything, just come to us.", translation: "Tenang aja, Dika. Kalo butuh apa-apa, kamu tinggal panggil kita berdua.", x: 110, y: 15, width: 600 },
    { name: "Yudhis", text: "Or you can go to them. That’s much better.", translation: "Atau lari ke mereka aja juga gapapa banget.", x: 320, y: 15, width: 600 },
    { name: "Juna", text: "If Kak Yudhis needs anything, we take care of it.", translation: "Kalau Kak Yudhis butuh apa-apa, kami yang beresin.", x: 1190, y: 30, width: 600, cond: 0 },
    { name: "Juna", text: "We’re his wingman.", translation: "Udah biasa kita mah jadi tangan kanannya kak Yudhis.", x: 1190, y: 30, width: 600 },
    { name: "Dika", text: "I’ll be counting on you two, Kandi and Juna.", translation: "Mohon bantuannya ya, Kandi sama Juna.", x: 550, y: 15, width: 600 },
    { name: "Kandi", text: "Trust me, Dika. If you stay with us, this will be an adventure you’ll never forget.", translation: "Percaya deh, Dika. Kalau kamu ikut bareng kita, ini bakal jadi momen paling berkesan buat kamu.", x: 950, y: -5, width: 600, cond: 1 }
];

// ============================================================
// SCENE
// ============================================================

class SanggaScene extends Phaser.Scene {

    constructor() {
        super("Sangga");
    }

    preload() {
        const path = "assets/sangga/";

        // Aset UI bersama. Idealnya dimuat di preload main.js supaya aman
        // kalau game dibuka langsung di scene lain. Kalau sudah ada di sana,
        // baris-baris ini boleh dihapus (Phaser mengabaikan key yang sudah ada).
        this.load.image("paper", "assets/ui/paper.png");
        this.load.image("quitNormal", "assets/ui/quit/normal.png");
        this.load.image("quitPressed", "assets/ui/quit/pressed.png");

        // Tombol 3-bagian & ikon info
        this.load.image("btn_left", "assets/ui/button/normal/left.png");
        this.load.image("btn_middle", "assets/ui/button/normal/middle.png");
        this.load.image("btn_right", "assets/ui/button/normal/right.png");
        this.load.image("sangga_info", "assets/sangga/info.png");

        // Lapisan BG (1920x1080)
        this.load.image("sangga_env", path + "environment.png");
        this.load.image("sangga_inside", path + "inside.png");
        this.load.image("sangga_door", path + "door.png");

        // Sprite jalan (ukuran frame bisa beda per file)
        this.load.spritesheet("kandi_walk", path + "kandi_walk.png", SANGGA.sheets.kandi_walk);
        this.load.spritesheet("juna_walk", path + "juna_walk.png", SANGGA.sheets.juna_walk);

        // Sprite idle semua karakter
        ["kandi", "juna", "dika", "rani", "yudhis"].forEach((name) => {
            this.load.spritesheet(name + "_idle", path + name + "_idle.png", SANGGA.sheets.idle);
        });
    }

    create() {
        SFX.playBgm(this, "sangga");

        this.cameras.main.setBackgroundColor("#87ceeb");

        // ---------- Karakter pilihan pemain ----------
        const selected =
            this.registry.get("selectedCharacter") ??
            loadGameSave().selectedCharacter ??
            "Kandi";
        this.registry.set("selectedCharacter", selected);
        this.selected = selected;

        // ---------- Cek apakah ini lanjutan setelah refresh ----------
        // phase: intro -> dialogue -> board (papan info terbuka) -> done
        const saved = loadGameSave().session;
        const resuming =
            !SANGGA.debugRestart &&
            saved?.stage === "sangga" &&
            (saved.phase === "dialogue" || saved.phase === "board" || saved.phase === "done");
        const resumePhase = resuming ? saved.phase : null;
        const startIndex = resumePhase === "dialogue" ? (saved.dialogueIndex ?? 0) : 0;
        const dialogueDone = resumePhase === "board" || resumePhase === "done";

        // CP1: masuk Sangga (jangan timpa kalau CP2 sudah tercapai)
        const currentCp = loadGameSave().checkpoint;
        if ((currentCp?.cp ?? 0) < 2) {
            saveGameCheckpoint("sangga", { character: selected, cp: 1 });
        }

        // Sesi baru hanya dibuat kalau BUKAN lanjutan
        if (!resuming) {
            saveGameSession("sangga", { phase: "intro", dialogueIndex: 0 });
        }

        this.cameras.main.fadeIn(600);
        this.shadows = [];   // daftar bayangan, diikutkan ke posisi karakter di update()

        // Gambar bayangan lembut (gradasi radial), dibuat sekali
        if (!this.textures.exists("shadow_soft")) {
            const size = 256;
            const tex = this.textures.createCanvas("shadow_soft", size, size);
            const ctx = tex.getContext();
            const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
            g.addColorStop(0, "rgba(0,0,0,1)");
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, size, size);
            tex.refresh();
        }

        // ---------- Diagnosa ukuran aset (lihat di Console F12) ----------
        this.logSheetInfo();

        // ---------- Animasi karakter (diulang terus) ----------
        this.makeAnim("kandi_walk", SANGGA.fps.kandiWalk);
        this.makeAnim("juna_walk", SANGGA.fps.junaWalk);

        ["kandi", "juna", "dika", "rani", "yudhis"].forEach((name) => {
            this.makeAnim(name + "_idle", SANGGA.fps.idle);
        });

        // ---------- Helper lapisan BG ----------
        // Pemudar warna memakai salinan gambar yang diproses sekali (ringan),
        // bukan postFX yang berjalan terus tiap frame.
        const addBg = (key, depth, extra = {}) => {
            const s = extra.scale ?? 1;

            const img = this.add.image(
                    960 + (SANGGA.bgOffsetX ?? 0) + (extra.x ?? 0),
                    (SANGGA.bgOffsetY ?? 0) + (extra.y ?? 0),
                    makeFadedTexture(this, key, SANGGA.bgFade))
                .setOrigin(0.5, 0)
                .setDisplaySize(1920 * SANGGA.bgScale * s, 1080 * SANGGA.bgScale * s)
                .setDepth(depth);

            const fx = SANGGA.bgFx?.[key];
            if (fx && fx.tint !== undefined) img.setTint(fx.tint);

            return img;
        };

        // ---------- DEPTH 0: environment luar ----------
        addBg("sangga_env", 0);

        // ---------- DEPTH 1: sangga dalam ----------
        addBg("sangga_inside", 1);

        // Selubung pemudar: di atas BG dalam (depth 1), di bawah karakter (depth 2)
        this.add.rectangle(960, 540, 1920, 1080, 0xffffff, 0.15)
            .setDepth(1.5);

        // ---------- DEPTH 2: karakter ----------
        const C = SANGGA.chars;

        // Yang sudah menunggu: Rani, Yudhis (kiri), Dika (tengah)
        this.placeChar("rani_idle", C.rani.x, C.rani.height)
            .play({ key: "rani_idle", repeat: -1 });

        this.placeChar("yudhis_idle", C.yudhis.x, C.yudhis.height)
            .play({ key: "yudhis_idle", repeat: -1 });

        this.placeChar("dika_idle", C.dika.x, C.dika.height)
            .play({ key: "dika_idle", repeat: -1 });

        // Kandi dan Juna
        if (resuming) {
            // Lewati animasi jalan: langsung idle di titik berhenti
            // (flip disamakan dengan kondisi setelah berjalan)
            this.placeChar("kandi_idle", C.kandi.stopX, C.kandi.height)
                .setFlipX(SANGGA.flipKandiJuna)
                .play({ key: "kandi_idle", repeat: -1 });

            this.placeChar("juna_idle", C.juna.stopX, C.juna.height)
                .setFlipX(SANGGA.flipKandiJuna)
                .play({ key: "juna_idle", repeat: -1 });

        } else {
            // Masuk dari kanan layar, jalan ke kiri
            const kandi = this.placeChar("kandi_walk", C.kandi.startX, C.kandi.height);
            const juna = this.placeChar("juna_walk", C.juna.startX, C.juna.height);

            kandi.setFlipX(SANGGA.flipKandiJuna);
            juna.setFlipX(SANGGA.flipKandiJuna);

            this.walkTo(kandi, "kandi", C.kandi.stopX, SANGGA.walkDuration);
            this.walkTo(juna, "juna", C.juna.stopX, SANGGA.walkDuration);
        }

        // ---------- DEPTH 3: pintu (gambar pintunya harus transparan) ----------
        addBg("sangga_door", 3, SANGGA.door).setAlpha(0.9);

        // ---------- Alur setelah dialog ----------
        // Lanjutan: papan masih terbuka -> buka lagi. Sudah selesai -> ke Rumah.
        if (resumePhase === "board") {
            this.time.delayedCall(400, () => this.openInfoBoard());
        } else if (resumePhase === "done") {
            this.time.delayedCall(600, () => this.goToRumah());
        }

        // ---------- Dialog ----------
        if (SANGGA_DIALOGUES.length > 0 && !dialogueDone) {
            const delay = resuming ? 300 : SANGGA.walkDuration + 400;

            this.time.delayedCall(delay, () => {
                runDialogue(this, SANGGA_DIALOGUES, {
                    startIndex: startIndex,
                    idPrefix: "sangga_",

                    // Simpan nomor dialog tiap berganti
                    onIndexChange: (index) => {
                        saveGameSession("sangga", {
                            phase: "dialogue",
                            dialogueIndex: index
                        });
                    },

                    // Dialog selesai: buka papan info dulu.
                    // CP2 dan pindah ke Rumah dilakukan SETELAH papan ditutup.
                    onFinish: () => {
                        saveGameSession("sangga", { phase: "board" });
                        this.openInfoBoard();
                    }
                });
            });
        }

        // ---------- Ikon setting ----------
        createSettingsMenu(this, {
            // Warning muncul selama CP2 belum tercapai
            needsWarning: () => (loadGameSave().checkpoint?.cp ?? 0) < 2
        });
    }

    // ========================================================
    // PAPAN INFO TYPE 0 DAN 1
    // ========================================================

    openInfoBoard() {
        createInfoBoard(this, {
            title: "You have unlocked new knowledge!",
            fontSize: 26,
            unlockTypes: [0, 1],

            pages: [
                {
                    heading: "Zero Conditional Sentence!",
                    lines: [
                        "Imagine the Zero Conditional like a magic recipe or a rule of nature where the result is 100% guaranteed to happen!\n" +
                        "If you do A, then B will definitely happen, no doubt about it.\n" +
                        "Just like Juna and Kandi, always there for Kak Yudhis!",

                        "Another example: “If you mix red and blue, you get purple.”\n" +
                        "Super easy, right? You just use the basic verb form (Simple Present) in both parts of the sentence!"
                    ]
                },
                {
                    heading: "First Conditional Sentence!",
                    lines: [
                        "Think of the First Conditional as a real plan for the future.\n" +
                        "If you do A, then B will probably happen in the future, it's a real possibility.\n" +
                        "For example: “If you stay with us, this will be an adventure you’ll never forget.”",

                        "That’s what Kandi hopes for Dika, and it's not impossible.\n" +
                        "Check the details on your Guidebook!"
                    ]
                }
            ],

            // CP2 dan pindah scene hanya terjadi setelah papan ditutup
            onClose: () => {
                saveCheckpointMax("sangga", 2, { character: this.selected });
                saveGameSession("sangga", { phase: "done" });
                this.goToRumah();
            }
        });
    }

    goToRumah() {
        this.cameras.main.fadeOut(600);

        this.cameras.main.once("camerafadeoutcomplete", () => {
            saveGameSession("rumah", { phase: "intro", dialogueIndex: 0 });
            this.scene.start("Rumah");
        });
    }

    // ========================================================
    // ALAT BANTU
    // ========================================================

    // Diagnosa: tampilkan ukuran & jumlah frame, beri peringatan kalau tidak cocok
    logSheetInfo() {
        const configs = {
            kandi_walk: SANGGA.sheets.kandi_walk,
            juna_walk: SANGGA.sheets.juna_walk
        };
        ["kandi", "juna", "dika", "rani", "yudhis"].forEach((name) => {
            configs[name + "_idle"] = SANGGA.sheets.idle;
        });

        Object.keys(configs).forEach((key) => {
            if (!this.textures.exists(key)) {
                console.warn(key, "TIDAK DITEMUKAN (cek nama file di assets/sangga/)");
                return;
            }

            const tex = this.textures.get(key);
            const img = tex.getSourceImage();
            const cfg = configs[key];
            const frames = tex.frameTotal - 1;

            console.log(key, img.width + "x" + img.height, "jumlah frame:", frames);

            if (img.width % cfg.frameWidth !== 0 || img.height % cfg.frameHeight !== 0) {
                console.warn(
                    key + ": ukuran gambar tidak habis dibagi frame " +
                    cfg.frameWidth + "x" + cfg.frameHeight +
                    ". Frame akan terpotong meleset, sesuaikan SANGGA.sheets."
                );
            }
        });
    }

    // Menaruh karakter: origin di kaki, tinggi diatur lewat "height"
    placeChar(textureKey, x, height) {
        const shownHeight = height * SANGGA.charScale;

        const sprite = this.add.sprite(x, SANGGA.groundY, textureKey)
            .setOrigin(0.5, 1)
            .setDepth(2);

        sprite.setData("height", shownHeight);
        this.fitHeight(sprite);

        const S = SANGGA.shadow;
        if (S.enabled) {
            // Lebar bayangan mengikuti tinggi karakter yang tampil di layar
            const w = shownHeight * S.widthRatio;

            const shadow = this.add.image(x, SANGGA.groundY + S.offsetY, "shadow_soft")
                .setDisplaySize(w, w * S.heightRatio)
                .setAlpha(S.alpha)
                .setDepth(1.9);

            this.shadows.push({ sprite, shadow });
        }

        return sprite;
    }

    // Atur skala sprite supaya tingginya sesuai "height" untuk frame yang sedang tampil
    fitHeight(sprite) {
        sprite.setScale(sprite.getData("height") / sprite.frame.realHeight);
    }

    // Buat animasi dari semua frame spritesheet (aman dipanggil ulang)
    makeAnim(key, frameRate) {
        if (this.anims.exists(key)) return;

        this.anims.create({
            key: key,
            frames: this.anims.generateFrameNumbers(key),
            frameRate: frameRate,
            repeat: -1
        });
    }

    // Jalan ke targetX (dengan efek langkah), lalu ganti ke animasi idle karakter itu
    walkTo(sprite, name, targetX, duration) {
        sprite.play({ key: name + "_walk", repeat: -1 });
        SFX.steps(this, duration, { every: 320, vol: name === "kandi" ? 0.8 : 1 });

        // Efek langkah: naik-turun kecil
        let bob = null;
        if (SANGGA.bobHeight > 0) {
            bob = this.tweens.add({
                targets: sprite,
                y: SANGGA.groundY - SANGGA.bobHeight,
                duration: SANGGA.bobDuration,
                yoyo: true,
                repeat: -1,
                ease: "Sine.easeInOut"
            });
        }

        this.tweens.add({
            targets: sprite,
            x: targetX,
            duration: duration,
            ease: "Linear",
            onComplete: () => {
                if (bob) bob.stop();
                sprite.y = SANGGA.groundY;

                sprite.play({ key: name + "_idle", repeat: -1 });
                // Ukuran frame idle bisa beda dari frame jalan, jadi hitung ulang
                this.fitHeight(sprite);
            }
        });
    }

    // Bayangan mengikuti posisi x karakter (penting saat Kandi dan Juna berjalan)
    update() {
        this.shadows.forEach(({ sprite, shadow }) => {
            shadow.x = sprite.x;
        });
    }
}

// ============================================================
// FUNGSI DIALOG (dipakai scene Sangga dan Rumah)
// Memakai createVNBubble() dari main.js
// ============================================================

function runDialogue(scene, dialogues, options = {}) {

    const { startIndex = 0, idPrefix = "dlg_", onIndexChange, onFinish } = options;

    // Tidak ada yang bisa ditampilkan (kosong / index di luar jangkauan)
    if (startIndex >= dialogues.length) {
        if (onFinish) onFinish();
        return;
    }

    let index = startIndex;
    let bubble = null;
    let typing = null;
    let isTyping = false;
    let fullText = "";

    function show() {
        const data = dialogues[index];          // harus di atas semuanya

        // Posisi ekor: dari data dialog (tailX) kalau ada, kalau tidak dari SANGGA.chars
const speakerKey = String(data.name ?? "").toLowerCase();
const speaker = SANGGA.chars[speakerKey];
if (!speaker) console.warn("Karakter tidak ditemukan:", data.name, data);
        const speakerX = data.tailX ?? (speaker ? (speaker.x ?? speaker.stopX) : undefined);

        bubble = createVNBubble(scene, {
            ...data,
            y: data.y + 100,
            id: idPrefix + index,
            textColor: COND_COLORS[data.cond],
            tailX: speakerX,
            tailLength: SANGGA.bubbleTailLength,
            tailDir: data.tailDir ?? "down"
        });

        fullText = data.text;
        bubble.englishText.setText("");
        SFX.duck(true);

        let charIndex = 0;
        isTyping = fullText.length > 0;

        if (isTyping) {
            typing = scene.time.addEvent({
                delay: 30,
                repeat: fullText.length - 1,
                callback: () => {
                    charIndex++;
                    bubble.englishText.setText(fullText.substring(0, charIndex));
                    // bunyi dialog tiap 2 huruf (spasi dilewati)
                    if (charIndex % 2 === 0 && fullText[charIndex - 1] !== " ") SFX.play("blip");

                    if (charIndex >= fullText.length) {
                        isTyping = false;
                        typing = null;
                    }
                }
            });
        }

        if (onIndexChange) onIndexChange(index);
    }

    function advance() {
        // Teks masih mengetik: tampilkan penuh
        if (isTyping) {
            if (typing) typing.remove();
            typing = null;
            bubble.englishText.setText(fullText);
            isTyping = false;
            return;
        }

        bubble.container.destroy();
        bubble = null;
        index++;

        if (index < dialogues.length) {
            show();
        } else {
            stop();
            if (onFinish) onFinish();
        }
    }

    function onSpace(event) {
        if (event && event.repeat) return;
        if (scene.registry.get("modalOpen")) return;
        advance();
    }

    function stop() {
        SFX.duck(false);
        scene.input.off("pointerdown", advance);
        if (scene.input.keyboard) {
            scene.input.keyboard.off("keydown-SPACE", onSpace);
        }
    }

    show();
    scene.input.on("pointerdown", advance);
    if (scene.input.keyboard) {
        scene.input.keyboard.on("keydown-SPACE", onSpace);
    }

    // Bersihkan listener kalau scene berhenti/pindah di tengah dialog
    scene.events.once("shutdown", stop);
}

// ============================================================
// MENU HOME (ikon home di pojok + papan board "Back to Menu")
// Nama fungsi tetap createSettingsMenu supaya file lain tidak perlu diubah.
// ============================================================

function createSettingsMenu(scene, options = {}) {

    const { needsWarning = () => false } = options;

    // ----- PENGATURAN (atur sampai pas) -----
    const ICON = { x: 1840, y: 90, size: 100 };   // ikon home di pojok
    const BOARD = {
        w: 560, h: 700,      // ukuran papan (persegi panjang vertikal)
        corner: 150,         // ukuran potongan sudut papan (aset board_*)
        title: "Menu",       // tulisan di headline
        headScale: 0.3,      // ukuran headline (sama dengan papan materi)
        textPad: 110,        // jarak teks dari tepi kiri/kanan papan
        btnW: 340, btnH: 84, btnSize: 30,   // tombol Back to Menu
        btnDy: 140           // jarak tombol dari tepi bawah papan
    };
    const CLOSE_INSET = 20;                       // jarak tombol X dari sudut papan
    const DROP = 1200;                            // jarak papan turun dari atas

    scene.registry.set("modalOpen", false);

    let isOpen = false;
    let busy = false;

    // ----- Ikon home -----
    const icon = scene.add.image(ICON.x, ICON.y, "home")
        .setDepth(120)
        .setInteractive({ useHandCursor: true });

    const iconScale = Math.min(ICON.size / icon.width, ICON.size / icon.height);
    icon.setScale(iconScale);

    icon.on("pointerdown", (pointer, lx, ly, event) => {
        event.stopPropagation();   // supaya dialog di belakang tidak ikut maju
        SFX.play("click");

        scene.tweens.add({
            targets: icon,
            scaleX: iconScale * 0.9,
            scaleY: iconScale * 0.9,
            duration: 80,
            yoyo: true
        });

        if (!isOpen && !busy) open();
    });

    // ----- Buka papan -----
    function open() {
        isOpen = true;
        busy = true;
        scene.registry.set("modalOpen", true);
        SFX.play("boardDrop");
        SFX.duck(true);

        const items = [];   // semua objek yang ikut turun/naik bersama paper
        const cx = 960;
        const cy = 540;

        // Overlay gelap (menahan klik ke bawahnya)
        const overlay = scene.add.rectangle(cx, cy, 1920, 1080, 0x000000, 1)
            .setAlpha(0)
            .setDepth(300)
            .setInteractive();

        overlay.on("pointerdown", (pointer, lx, ly, event) => {
            event.stopPropagation();
        });

        // Papan 9 potongan (aset board_* yang sama dengan papan materi conditional)
        const pw = BOARD.w;
        const ph = BOARD.h;
        const left = cx - pw / 2;
        const top = cy - ph / 2;
        const bottom = cy + ph / 2;
        const right = cx + pw / 2;

        const boardKeys = ["board_upperleft", "board_middleup", "board_upperright", "board_middleleft", "board_middle",
            "board_middleright", "board_lowerleft", "board_middledown", "board_lowerright"];
        if (boardKeys.every((k) => scene.textures.exists(k))) {
            const s = BOARD.corner, mw = pw - s * 2, mh = ph - s * 2;
            const x1 = left + s / 2, x3 = right - s / 2, y1 = top + s / 2, y3 = bottom - s / 2;
            const put = (k, x, y, w, h) => items.push(scene.add.image(x, y, k).setDisplaySize(w, h).setDepth(301));
            put("board_upperleft", x1, y1, s, s);   put("board_middleup", cx, y1, mw, s);   put("board_upperright", x3, y1, s, s);
            put("board_middleleft", x1, cy, s, mh); put("board_middle", cx, cy, mw, mh);    put("board_middleright", x3, cy, s, mh);
            put("board_lowerleft", x1, y3, s, s);   put("board_middledown", cx, y3, mw, s); put("board_lowerright", x3, y3, s, s);
        } else {
            // cadangan kalau aset board belum dimuat
            const g = scene.add.graphics().setDepth(301);
            g.fillStyle(0xf5e6c8, 1).fillRoundedRect(left, top, pw, ph, 24);
            g.lineStyle(5, 0x8d6e63, 1).strokeRoundedRect(left, top, pw, ph, 24);
            items.push(g);
        }

        // Headline + judul (lebar mengikuti tulisan, sama seperti papan quest)
        const titleText = scene.add.text(cx - 5, top + 27, BOARD.title, {
            fontFamily: "Kronika",
            fontSize: "38px",
            color: "#4D1A13"
        }).setOrigin(0.5).setDepth(303);
        if (["headlineLeft", "headlineMiddle", "headlineRight"].every((k) => scene.textures.exists(k))) {
            const sw = 512 * BOARD.headScale, hh = 392 * BOARD.headScale;
            const midW = Math.max(120, titleText.width + 40);
            const sx = cx - (sw * 2 + midW) / 2, hy = top + 38;
            items.push(scene.add.image(sx + sw / 2, hy, "headlineLeft").setDisplaySize(sw, hh).setDepth(302));
            items.push(scene.add.image(sx + sw + midW / 2, hy, "headlineMiddle").setDisplaySize(midW, hh).setDepth(302));
            items.push(scene.add.image(sx + sw + midW + sw / 2, hy, "headlineRight").setDisplaySize(sw, hh).setDepth(302));
        }
        items.push(titleText);

        // Warning / info progres
        const warn = needsWarning();
        const message = warn
            ? "Warning!\nYour progress will be lost if you leave before reaching the next checkpoint."
            : "Your progress is saved.\nYou can continue from the last checkpoint.";

        items.push(
            scene.add.text(cx, cy - 95, message, {
                fontFamily: "King",
                fontSize: "28px",
                color: warn ? "#A21515" : "#302B27",
                align: "center",
                lineSpacing: 8,
                wordWrap: { width: pw - BOARD.textPad * 2 }
            }).setOrigin(0.5).setDepth(302)
        );

        // Tombol Sound / Music (nyala-mati, tersimpan di browser)
        const toggle = (x, label, getOn, setOn) => {
            const tw = 200, th = 54, ty = cy + 105;
            const g = scene.add.graphics().setDepth(302);
            const t = scene.add.text(x, ty, "", { fontFamily: "Kronika", fontSize: "26px", color: "#4D1A13" }).setOrigin(0.5).setDepth(303);
            const draw = () => {
                const on = getOn();
                g.clear();
                g.fillStyle(on ? 0xe2c48f : 0xcfc6b4, 1).fillRoundedRect(x - tw / 2, ty - th / 2, tw, th, 14);
                g.lineStyle(3, on ? 0x8d6e63 : 0x9a9a9a, 1).strokeRoundedRect(x - tw / 2, ty - th / 2, tw, th, 14);
                t.setText(label + (on ? ": On" : ": Off")).setColor(on ? "#4D1A13" : "#7a7a7a");
            };
            draw();
            const z = scene.add.zone(x, ty, tw, th).setDepth(304).setInteractive({ useHandCursor: true });
            z.on("pointerdown", (p, lx, ly, e) => { e.stopPropagation(); });
            z.on("pointerup", () => { if (busy) return; setOn(!getOn()); draw(); SFX.play("click"); });
            items.push(g, t, z);
        };
        toggle(cx - 112, "Sound", () => SFX.sfxOn, (v) => SFX.setSfx(v));
        toggle(cx + 112, "Music", () => SFX.bgmOn, (v) => SFX.setBgm(v));

        // Tombol "Back to Menu" (3 bagian, sama seperti tombol Next)
        const by = bottom - BOARD.btnDy;
        const btnH = BOARD.btnH;
        const btnW = BOARD.btnW;

        const lSrc = scene.textures.get("btn_left").getSourceImage();
        const rSrc = scene.textures.get("btn_right").getSourceImage();
        const lw = lSrc.width * (btnH / lSrc.height);
        const rw = rSrc.width * (btnH / rSrc.height);
        const mw = btnW - lw - rw;

        const bl = scene.add.image(cx - btnW / 2 + lw / 2, by, "btn_left")
            .setDisplaySize(lw, btnH).setDepth(302);
        const bm = scene.add.image(cx - btnW / 2 + lw + mw / 2, by, "btn_middle")
            .setDisplaySize(mw, btnH).setDepth(302);
        const br = scene.add.image(cx + btnW / 2 - rw / 2, by, "btn_right")
            .setDisplaySize(rw, btnH).setDepth(302);

        const label = scene.add.text(cx, by, "Back to Menu", {
            fontFamily: "Kronika",
            fontSize: BOARD.btnSize + "px",
            color: "#4D1A13"
        }).setOrigin(0.5).setDepth(303);

        const hit = scene.add.zone(cx, by, btnW, btnH)
            .setDepth(304)
            .setInteractive({ useHandCursor: true });

        items.push(bl, bm, br, label, hit);

        const pieces = [bl, bm, br];

        function releaseButton() {
            pieces.forEach((o) => o.clearTint());
            label.setY(by);
        }

        hit.on("pointerdown", (pointer, lx, ly, event) => {
            event.stopPropagation();
            if (busy) return;

            // Efek klik: menggelap + teks turun sedikit
            pieces.forEach((o) => o.setTint(0xcccccc));
            label.setY(by + 3);
        });

        hit.on("pointerout", releaseButton);

        hit.on("pointerup", () => {
            if (busy) return;
            releaseButton();
            SFX.play("confirm");
            goBackToMenu();
        });

        // Tombol X di sudut kanan atas papan
        const closeBtn = scene.add.image(right - CLOSE_INSET, top + CLOSE_INSET, "quitPressed")
            .setDisplaySize(70, 70)
            .setDepth(303)
            .setInteractive({ useHandCursor: true });

        const closeScale = closeBtn.scaleX;
        items.push(closeBtn);

        closeBtn.on("pointerdown", (pointer, lx, ly, event) => {
            event.stopPropagation();
            if (busy) return;

            scene.tweens.add({
                targets: closeBtn,
                scaleX: closeScale * 0.88,
                scaleY: closeScale * 0.88,
                duration: 80,
                yoyo: true
            });
        });

        closeBtn.on("pointerup", () => { SFX.play("click"); close(); });

        // Animasi: paper turun dari atas
        items.forEach((o) => { o.y -= DROP; });

        scene.tweens.add({ targets: overlay, alpha: 0.6, duration: 300 });

        scene.tweens.add({
            targets: items,
            y: "+=" + DROP,
            duration: 600,
            ease: "Back.Out",
            onComplete: () => { busy = false; }
        });

        // ----- Tutup papan -----
        function close() {
            if (busy) return;
            busy = true;
            SFX.play("whoosh");
            SFX.duck(false);

            scene.tweens.add({
                targets: items,
                y: "-=" + DROP,
                duration: 400,
                ease: "Back.In"
            });

            scene.tweens.add({
                targets: overlay,
                alpha: 0,
                duration: 400,
                onComplete: () => {
                    overlay.destroy();
                    items.forEach((o) => o.destroy());

                    isOpen = false;
                    busy = false;
                    scene.registry.set("modalOpen", false);
                }
            });
        }

        // ----- Kembali ke menu -----
        function goBackToMenu() {
            busy = true;
            scene.leavingToMenu = true;   // tanda untuk scene: berhenti menyimpan sesi (misalnya simpan berkala di camp)

            // Sesi dihapus supaya Lobby tidak langsung melempar balik ke scene ini.
            // Checkpoint tetap ada, jadi tombol Continue mulai dari checkpoint terakhir.
            clearGameSession();
            scene.registry.set("modalOpen", false);
            SFX.duck(false);
            SFX.stopAllLoops(400);

            scene.cameras.main.fadeOut(500);
            scene.cameras.main.once("camerafadeoutcomplete", () => {
                if (options.onLeave) options.onLeave();
                // hapus sesi sekali lagi: simpan otomatis bisa saja jalan selama layar memudar
                clearGameSession();
                scene.scene.start("Lobby");
            });
        }
    }
}
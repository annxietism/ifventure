// ============================================================
// PENGATURAN SCENE RUMAH
// Semua angka yang perlu kamu ubah ada di sini saja.
// ============================================================

const RUMAH = {

    // Garis "kaki" karakter di dapur. Makin besar = makin turun.
    groundY: 1140,

    // Lama pemain berjalan masuk (milidetik)
    walkDuration: 3000,

    // Arah hadap sprite. Kalau terbalik, ubah true/false.
    flipWalk: false,   // saat berjalan masuk dari kanan
    flipIdle: false,   // saat sudah berhenti (idle)
    flipIbuk: true,    // Ibuk dicerminkan

    // Bayangan lantai di kamar. Sitback dan sit PUNYA SETELAN SENDIRI-SENDIRI,
    // dan per karakter (Juna rebahan, jadi bayangannya lebih panjang dan pipih).
    //   alpha       : kegelapan (0 sampai 1)
    //   widthRatio  : lebar bayangan = lebar sprite x angka ini
    //   heightRatio : tinggi bayangan = lebarnya x angka ini (makin kecil makin pipih)
    //   offsetX/Y   : geser kanan(+)/kiri(-), turun(+)/naik(-)
    bedroomShadow: {
        enabled: true,

        sitback: {
            kandi: { alpha: 0.5, widthRatio: 1, heightRatio: 0.2,  offsetX: -45, offsetY: -25 },
            juna:  { alpha: 0.5, widthRatio: 1, heightRatio: 0.2,  offsetX: 0, offsetY: -25 }
        },

        sit: {
            kandi: { alpha: 0.6, widthRatio: 1.3, heightRatio: 0.2,  offsetX: 0, offsetY: -25 },
            juna:  { alpha: 0.6, widthRatio: 1.1, heightRatio: 0.12, offsetX: 0, offsetY: -20 }
        }
    },

    // Bayangan badan (cahaya dari kiri, bayangan jatuh ke kanan)
    shadow: {
        enabled: false,
        alpha: 0.1,        // kegelapan (0 sampai 1)
        angle: 10,         // 90 = rebah lurus ke kanan, makin kecil = makin miring ke belakang
        length: 0.9,       // panjang bayangan (x tinggi karakter). Sore hari: 0.9 sampai 1.3
        thickness: 3,   // ketebalan bayangan di lantai (makin kecil makin pipih)
        offsetX: 0,        // geser bayangan kanan(+) / kiri(-)
        offsetY: 0         // geser bayangan turun(+) / naik(-)
    },

    // Pemudar BG (dibuat sekali, tanpa beban). 1 = normal.
    bgFade: {
        saturation: 0.55,   // makin kecil makin pudar (0 = hitam putih)
        brightness: 0.95,   // sedikit lebih redup supaya karakter menonjol
        contrast: 0.95
    },

    chars: {
        // x = posisi kiri/kanan (layar lebar 1920), height = tinggi di layar (px)
        ibuk:   { x: 1350, height: 900, offsetY: 0 },
        player: { startX: 0, stopX: 620, height: 870, offsetY: 40 }
    },

    // Kamar (segmen WhatsUp): sprite duduk, tinggi diatur sendiri-sendiri
    // karena bentuk frame Kandi (potret) dan Juna (lanskap) berbeda.
        // Zoom ke wajah. faceX/faceY = titik wajah di dunia game (geser sampai pas).
        zoom: {
        screenX: 0.27,
        duration: 1500,
        kandi: { faceX: 500, faceY: 600, zoom: 2.2 },
        juna:  { faceX: 300, faceY: 700, zoom: 1.8 }
    },
    sit: {
        kandi: { x: 500, y: 900, height: 490 },
        juna:  { x: 500, y: 900, height: 390 }
    },

    // Sprite duduk menghadap belakang (statis), sebelum berganti ke sprite duduk beranimasi.
    // Awalnya disamakan dengan "sit" supaya pergantian terlihat mulus. Ubah kalau beda.
    sitback: {
        kandi: { x: 1510, y: 950, height: 485 },
        juna:  { x: 1550, y: 950, height: 530 }
    },

    // Tas di lantai kamar, di bawah sitback.
    // x = tengah, y = titik paling bawah tas, height = tinggi di layar.
    bag: {
        file: "tas.png",    // nama file di assets/rumah/
        depth: 1.95,        // 1.95 = di belakang karakter. Ubah ke 2.1 kalau ingin di depan.
        kandi: { x: 1590, y: 1000, height: 500 },
        juna:  { x: 1610, y: 1020, height: 550 }
    },

    // Bayangan di bawah tas
    bagShadow: {
        enabled: true,
        alpha: 0.4,         // kegelapan (0 sampai 1)
        widthRatio: 0.5,    // lebar bayangan = lebar tas x angka ini
        heightRatio: 0.15,  // tinggi bayangan = lebarnya x angka ini (makin kecil makin pipih)
        offsetX: 0,         // geser kanan(+) / kiri(-)
        offsetY: -125         // geser turun(+) / naik(-)
    },

    // Lama pergantian sitback -> sit (milidetik)
    swapDuration: 500,

    // Masa pengembangan: refresh di tahap chat mengulang dari sitback.
    // Ubah jadi false kalau quest chat sudah jadi (supaya lanjut di tengah quest).
    restartFromSitback: false,

    // rate = frame per detik (makin kecil = makin pelan)
    // cols = jumlah frame mendatar. Kalau tidak diisi, dihitung otomatis.
    // frames = urutan frame yang dipakai (mulai dari 0). Kalau tidak diisi, semua frame.
    sheets: {
        ibuk_idle:  { rate: 3 },
        kandi_walk: { rate: 6 },
        juna_walk:  { rate: 6, cols: 4 },
        kandi_idle: { rate: 3 },
        juna_idle:  { rate: 3 },
        kandi_sit:  { rate: 3, cols: 5, frames: [0, 1, 4] },
        juna_sit:   { rate: 1, cols: 2 }
    }
};

// Scene mana yang dibuka untuk tiap stage tersimpan
const SCENE_BY_STAGE = {
    sangga: "Sangga",
    rumah: "Rumah",
    bus: "Bus",
    camp: "Camp"
};

// Tombol Continue: tiap checkpoint dimulai dari mana
const CHECKPOINT_START = {
    1: { stage: "sangga", phase: "intro" },
    2: { stage: "rumah", phase: "intro" },     // akhir Sangga = masuk dapur
    3: { stage: "rumah", phase: "bedroom" },    // setelah materi Type 2: mulai dari sitback
    4: { stage: "bus", phase: "intro" },
    5: { stage: "camp", phase: "intro"},
    // Camp: posisi dan tenda yang sudah selesai diambil dari data checkpoint (camp.js)
    6: { stage: "camp", phase: "explore" },    // masuk area kemah (setelah turun bus + briefing)
    7: { stage: "camp", phase: "explore" },    // tenda 1 selesai
    8: { stage: "camp", phase: "explore" },    // tenda 2 selesai
    9: { stage: "camp", phase: "explore" },    // tenda 3 selesai
    10: { stage: "camp", phase: "explore" },   // tenda 4 selesai
    11: { stage: "camp", phase: "explore" },   // tenda 5 selesai (lanjut ke adegan hujan)
    12: { stage: "camp", phase: "rainDone" }   // hujan sudah reda
};

// Percakapan di dapur (who: "mc" = karakter pilihan pemain)
const RUMAH_DIALOGUE = [
    { who: "mc",   en: "I'm hoooome!", id: "Aku pulaaaang!" },
    { who: "mc",   en: "I'm so thirsty..", id: "Hausnya.." },
    { who: "ibuk", en: "Welcome home.", id: "Akhirnya pulang juga." },
    { who: "ibuk", en: "Have you washed your feet yet?", id: "Udah cuci kaki belum?" },
    { who: "mc",   en: "Nope, hehe", id: "Belum, hehe" },
    { who: "ibuk", en: "You never change, do you.", id: "Kebiasaan kamu ya." },
    { who: "ibuk", en: "If I were you, I wouldn't get on the bed before washing my feet.", id: "Kalau jadi kamu, Ibuk nggak bakal naik kasur sebelum cuci kaki.", cond: 2 },
    { who: "mc",   en: "My socks don't even smell, mom.", id: "Kaos kakiku ngga bau kok, Buk." },
    { who: "ibuk", en: "Ah, whatever. Haven't you read my chat yet?", id: "Ah, terserah kamu deh. Chat ibuk belum dibaca ya?" },
    { who: "mc",   en: "You text me?", id: "Eh, emang ibuk chat ya?" },
    { who: "ibuk", en: "Hmmm..", id: "Hmmm.." },
    { who: "mc",   en: "Sorry.. my phone's been dead since this afternoon, I swear!", id: "Maaf.. HPku batrenya abis sejak tadi siang lhoo." },
    { who: "ibuk", en: "If you had a power bank, your phone wouldn't die so easily.", id: "Kalo kamu punya power bank, HP-mu nggak bakal gampang mati.", cond: 2 },
    { who: "mc",   en: "Yeah, if I had one, I'd never run out of battery every noon.", id: "Yaa, andai aja aku punya, baterainya nggak bakal abis terus tiap siang.", cond: 2 },
    { who: "ibuk", en: "Alright, go wash up first.", id: "Yaudah, sana bersih-bersih dulu." },
    { who: "mc",   en: "OKAY!", id: "OKE!" }
];

// Bubble di kamar, sebelum sitback berganti ke sit.
// (cond: 0/1/2 kalau perlu warna.)
const RUMAH_BEDROOM_DIALOGUE = [
    { who: "mc", en: "Finally, my room.", id: "Akhirnya, kamarku." },
    { who: "mc", en: "I feel like I could take a 24 hours nap.", id: "Rasanya aku bisa tidur seharian penuh." },
    { who: "mc", en: "I wonder what my mother sent.", id: "Ibuk nge-chat apa sih tadi?" }
];

// ============================================================
// SCENE
// ============================================================

class RumahScene extends Phaser.Scene {

    constructor() {
        super("Rumah");
    }

    preload() {
        const selected =
            this.registry.get("selectedCharacter") ??
            loadGameSave().selectedCharacter ??
            "Kandi";
        const who = selected.toLowerCase();

        const rumah = "assets/rumah/";
        const sangga = "assets/sangga/";

        this.load.image("rumah_dapur", rumah + "dapur.png");
        this.load.image("rumah_bedroom", rumah + "bedroom.png");
        this.load.image("ibuk_idle", rumah + "ibuk_idle.png");
        this.load.image(who + "_sit", rumah + who + "_sit.png");
        this.load.image(who + "_sitback", rumah + who + "_sitback.png");
        this.load.image("rumah_tas", rumah + RUMAH.bag.file);

        // Sprite jalan dan idle karakter pilihan (dari folder Sangga).
        // Dimuat dengan key sendiri (awalan "r_") supaya tidak bentrok
        // dengan key yang dipakai scene Sangga.
        [who + "_walk", who + "_idle"].forEach((key) => {
            this.load.image("r_" + key, sangga + key + ".png");
        });
    }

    create() {
        SFX.playBgm(this, "rumah");

        // ---------- Karakter pilihan pemain ----------
        const selected =
            this.registry.get("selectedCharacter") ??
            loadGameSave().selectedCharacter ??
            "Kandi";

        this.registry.set("selectedCharacter", selected);
        this.selected = selected;
        this.who = selected.toLowerCase();

        // Objek yang dipakai segmen yang sedang tampil (dihapus saat pindah segmen)
        this.layer = [];
        this.shadows = [];

        // ---------- Cek lanjutan setelah refresh / Continue ----------
        const saved = loadGameSave().session;
        const resuming = saved?.stage === "rumah";
        let phase = resuming ? (saved.phase ?? "intro") : "intro";

        // Masa pengembangan: tahap chat selalu diulang dari sitback
        if (RUMAH.restartFromSitback && phase === "chat") {
            phase = "bedroom";
            saveGameSession("rumah", { phase: "bedroom", dialogueIndex: 0 });
        }

        const startIndex = (phase === "dialogue" || phase === "bedroom_dialogue")
            ? (saved.dialogueIndex ?? 0)
            : 0;

        // Masuk dapur: lanjutan dari CP2 (akhir Sangga), tidak ada checkpoint baru
        if (phase === "intro") {
            saveGameSession("rumah", { phase: "intro", dialogueIndex: 0 });
        }

        // Dialog dapur (nama pemain menyesuaikan pilihan karakter)
        this.dialogues = RUMAH_DIALOGUE.map((d) => ({
            name: d.who === "mc" ? selected : "Ibuk",
            text: d.en,
            translation: d.id,
            x: d.who === "mc" ? 150 : 1220,
            y: 650,
            width: 550,
            cond: d.cond,
            // Ekor menunjuk ke karakter, ikut posisi di blok RUMAH
            tailX: d.who === "mc" ? RUMAH.chars.player.stopX : RUMAH.chars.ibuk.x,
            tailDir: "up"
        }));

        // Dialog kamar (bubble tepat di atas sitback)
        const bedroomPos = RUMAH.sitback[this.who];
        this.bedroomDialogues = RUMAH_BEDROOM_DIALOGUE.map((d) => ({
            name: selected,
            text: d.en,
            translation: d.id,
            x: bedroomPos.x - 275,
            y: 120,
            width: 550,
            cond: d.cond,
            tailX: bedroomPos.x,
            tailDir: "down"
        }));

        this.cameras.main.fadeIn(600);

        const inBedroom = phase === "bedroom" || phase === "bedroom_dialogue" || phase === "chat";

        if (inBedroom) {
            this.showBedroom(phase, startIndex);
        } else {
            this.showKitchen(phase, startIndex);
        }

        // ---------- Ikon setting ----------
        createSettingsMenu(this, {
            // Warning muncul selama checkpoint berikutnya belum tercapai
            needsWarning: () => {
                const save = loadGameSave();
                const inRoom = ["bedroom", "bedroom_dialogue", "chat"].includes(save.session?.phase);
                const target = inRoom ? 4 : 3;
                return (save.checkpoint?.cp ?? 0) < target;
            }
        });
    }

    // ========================================================
    // SEGMEN 1: DAPUR
    // ========================================================

    showKitchen(phase, startIndex) {
        const C = RUMAH.chars;
        const who = this.who;
        const walking = phase === "intro";
        this.casting = true;    // karakter di dapur punya bayangan

        this.addLayer(
            this.add.image(960, 540, makeFadedTexture(this, "rumah_dapur", RUMAH.bgFade))
                .setDisplaySize(1920, 1080)
                .setDepth(0)
        );

        // Animasi (key sprite pemain di Rumah memakai awalan "r_")
        const walkKey = "r_" + who + "_walk";
        const idleKey = "r_" + who + "_idle";

        const ibukAnim = sliceSheet(this, "ibuk_idle", RUMAH.sheets.ibuk_idle);
        const walkAnim = sliceSheet(this, walkKey, RUMAH.sheets[who + "_walk"]);
        const idleAnim = sliceSheet(this, idleKey, RUMAH.sheets[who + "_idle"]);

        // Ibuk sudah ada di dapur
        const ibuk = this.placeSprite("ibuk_idle", C.ibuk.x, C.ibuk.height, RUMAH.groundY + C.ibuk.offsetY);
        ibuk.setFlipX(RUMAH.flipIbuk);
        ibuk.play(ibukAnim);

        // Pemain masuk dari kanan, atau langsung idle kalau lanjutan
        if (walking) {
            SFX.play("door");   // MC pulang, pintu dibuka
            this.time.delayedCall(350, () => SFX.steps(this, RUMAH.walkDuration - 350, { every: 320 }));
            const player = this.placeSprite(walkKey, C.player.startX, C.player.height, RUMAH.groundY + C.player.offsetY);
            player.setFlipX(RUMAH.flipWalk);
            player.play(walkAnim);

            this.tweens.add({
                targets: player,
                x: C.player.stopX,
                duration: RUMAH.walkDuration,
                ease: "Linear",
                onComplete: () => {
                    player.play(idleAnim);
                    player.setScale(this.scaleFor(idleKey, C.player.height));
                    player.setFlipX(RUMAH.flipIdle);
                }
            });

        } else {
            const player = this.placeSprite(idleKey, C.player.stopX, C.player.height, RUMAH.groundY + C.player.offsetY);
            player.setFlipX(RUMAH.flipIdle);
            player.play(idleAnim);
        }

        // Alur: jalan masuk -> dialog -> papan info Type 2
        if (phase === "board") {
            this.time.delayedCall(400, () => this.openTypeBoard());
        } else {
            const delay = walking ? RUMAH.walkDuration + 400 : 300;

            this.time.delayedCall(delay, () => this.startDialogue(startIndex));
        }
    }

    startDialogue(startIndex) {
        runDialogue(this, this.dialogues, {
            startIndex: startIndex,
            idPrefix: "rumah_",

            // Simpan nomor dialog tiap berganti
            onIndexChange: (index) => {
                saveGameSession("rumah", { phase: "dialogue", dialogueIndex: index });
            },

            onFinish: () => {
                saveGameSession("rumah", { phase: "board" });
                this.openTypeBoard();
            }
        });
    }

    // Papan info Type 2. Tombol Done membuka Type 2 di Guidebook.
    openTypeBoard() {
        createInfoBoard(this, {
            title: "You have unlocked new knowledge!",
            fontSize: 26,
            unlockTypes: [2],

            pages: [
                {
                    heading: "Second Conditional Sentence!",
                    lines: [
                        "Imagine the Second Conditional like a “what if”. It talks about something that isn’t true right now, or is very unlikely to happen.\n" +
                        "If you did A, then B would happen, but only in your imagination!\n" +
                        "Just like Ibuk telling you to wash your feet before getting on the bed.",

                        "Zero and First might seem easy, but watch out—this one loves to trick and confuse us! Check the details on your Guidebook!"
                    ]
                }
            ],

            onClose: () => this.finishKitchen()
        });
    }

    // Bagian dapur selesai: CP3 (kamar dimulai dari sitback), lalu pindah ke kamar
    finishKitchen() {
        saveCheckpointMax("rumah", 3, { character: this.selected });
        saveGameSession("rumah", { phase: "bedroom", dialogueIndex: 0 });

        this.cameras.main.fadeOut(600);

        this.cameras.main.once("camerafadeoutcomplete", () => {
            this.clearLayer();
            this.shadows = [];
            this.showBedroom("bedroom", 0);
            this.cameras.main.fadeIn(600);
        });
    }

    // ========================================================
    // SEGMEN 2: KAMAR (WhatsUp)
    // Alur: BG kamar + sitback statis -> bubble -> sitback memudar,
    // sit beranimasi muncul -> chat.
    // ========================================================

    showBedroom(phase = "bedroom", startIndex = 0) {
        const who = this.who;
        const sitKey = who + "_sit";
        const backKey = who + "_sitback";
        const s = RUMAH.sit[who];
        const b = RUMAH.sitback[who];
        const SH = RUMAH.bedroomShadow;

        this.casting = false;   // di kamar tanpa bayangan badan

        // Latar kamar
        this.addLayer(
            this.add.image(960, 540, makeFadedTexture(this, "rumah_bedroom", RUMAH.bgFade))
                .setDisplaySize(1920, 1080)
                .setDepth(0)
        );

        // Tas + bayangannya: selalu tampil, tidak ikut pergantian
        this.addBag(who);

        // Sprite duduk beranimasi + bayangannya sendiri
        const sitAnim = sliceSheet(this, sitKey, RUMAH.sheets[sitKey]);
        const sit = this.placeSprite(sitKey, s.x, s.height, s.y);
        sit.play(sitAnim);

        const sitShadow = SH.enabled
            ? this.makeFloorShadow(sit, s.x, s.y, SH.sit[who])
            : null;

            // SEMENTARA untuk uji bus: hapus kalau sudah selesai
if (RUMAH.devStartBus) {
    this.scene.start("Bus", { who: this.who });
    return;
}
        // Lanjutan setelah pergantian: langsung duduk, lewati sitback dan bubble
        if (phase === "chat") {
            this.startChat();
            return;
        }

        // BARU: quest chat sudah selesai, Rumah tampil tanpa membuka chat
if (phase === "chatDone") {
    this.cameras.main.fadeIn(600);
    // nanti diganti dengan masuk ke bus.js
    return;
}

        // Pengaman: kalau gambar sitback tidak ada, lewati langsung ke sit
        if (!this.textures.exists(backKey)) {
            console.warn(backKey + " tidak ditemukan (cek assets/rumah/). Melewati sitback.");
            saveGameSession("rumah", { phase: "chat", chat: null });
            this.startChat();
            return;
        }

        // Sit dan bayangannya disembunyikan dulu
        sit.setAlpha(0);
        if (sitShadow) sitShadow.setAlpha(0);

        // Sitback statis + bayangannya sendiri
        const back = this.add.image(b.x, b.y, backKey)
            .setOrigin(0.5, 1)
            .setDepth(2);
        back.setScale(b.height / back.height);
        this.addLayer(back);

        const backShadow = SH.enabled
            ? this.makeFloorShadow(back, b.x, b.y, SH.sitback[who])
            : null;

        // Bubble
        const delay = phase === "bedroom" ? 700 : 300;

        this.time.delayedCall(delay, () => {
            runDialogue(this, this.bedroomDialogues, {
                startIndex: startIndex,
                idPrefix: "bedroom_",

                onIndexChange: (index) => {
                    saveGameSession("rumah", { phase: "bedroom_dialogue", dialogueIndex: index });
                },

                onFinish: () => this.swapToSit({
                    sit: sit,
                    sitShadow: sitShadow,
                    sitShadowAlpha: SH.enabled ? SH.sit[who].alpha : 0,
                    back: back,
                    backShadow: backShadow
                })
            });
        });
    }

    // Sitback (+ bayangannya) memudar dan dihapus, sit (+ bayangannya) muncul.
    // Bayangan tidak berpindah tempat: masing-masing punya posisinya sendiri.
    swapToSit(parts) {
        const { sit, sitShadow, sitShadowAlpha, back, backShadow } = parts;

        saveGameSession("rumah", { phase: "chat", chat: null });

        this.tweens.add({
            targets: [back, backShadow].filter(Boolean),
            alpha: 0,
            duration: RUMAH.swapDuration,
            onComplete: () => {
                back.destroy();
                if (backShadow) backShadow.destroy();
            }
        });

        this.tweens.add({
            targets: sit,
            alpha: 1,
            duration: RUMAH.swapDuration,
            onComplete: () => this.startChat()
        });

        if (sitShadow) {
            this.tweens.add({
                targets: sitShadow,
                alpha: sitShadowAlpha,
                duration: RUMAH.swapDuration
            });
        }
    }

    // Tas di lantai kamar + bayangannya
    addBag(who) {
        const BAG = RUMAH.bag;
        const pos = BAG[who];

        if (!this.textures.exists("rumah_tas")) {
            console.warn("rumah_tas tidak ditemukan (cek assets/rumah/" + BAG.file + "). Tas dilewati.");
            return;
        }

        const bag = this.add.image(pos.x, pos.y, "rumah_tas")
            .setOrigin(0.5, 1)
            .setDepth(BAG.depth);

        bag.setScale(pos.height / bag.height);
        this.addLayer(bag);

        const BS = RUMAH.bagShadow;

        if (BS.enabled) {
            ensureSoftShadow(this);

            const w = bag.displayWidth * BS.widthRatio;

            this.addLayer(
                this.add.image(pos.x + BS.offsetX, pos.y + BS.offsetY, "shadow_soft")
                    .setDisplaySize(w, w * BS.heightRatio)
                    .setAlpha(BS.alpha)
                    .setDepth(BAG.depth - 0.05)   // tepat di bawah tas
            );
        }
    }

    // Bayangan lantai lembut di bawah sebuah sprite (x, y = titik kaki sprite)
    makeFloorShadow(sprite, x, y, cfg) {
        ensureSoftShadow(this);

        const w = sprite.displayWidth * cfg.widthRatio;

        const shadow = this.add.image(x + cfg.offsetX, y + cfg.offsetY, "shadow_soft")
            .setDisplaySize(w, w * cfg.heightRatio)
            .setAlpha(cfg.alpha)
            .setDepth(1.9);   // di atas BG (0), di bawah karakter (2)

        this.addLayer(shadow);

        return shadow;
    }
    
startChat() {
    this.scene.launch("Chat", { who: this.who });
    const chat = this.scene.get("Chat");

    chat.events.once("chatExit", () => {
    const cam = this.cameras.main;
    cam.fadeOut(600);
    cam.once("camerafadeoutcomplete", () => {
        this.scene.stop("Chat");
        saveGameSession("bus", { phase: "intro", dialogueIndex: 0 });
        this.scene.start("Bus", { who: this.who });
    });
});

    zoomToFace(this, this.who, () => chat.events.emit("showPhone"));
}

    // ========================================================
    // ALAT BANTU
    // ========================================================

    // Menaruh sprite: origin di kaki, tinggi diatur lewat "height"
    placeSprite(key, x, height, y = RUMAH.groundY) {
        const sprite = this.add.sprite(x, y, key, "f0")
            .setOrigin(0.5, 1)
            .setDepth(2);

        sprite.setScale(height / sprite.height);

        this.layer.push(sprite);
        if (this.casting && RUMAH.shadow.enabled) this.addShadow(sprite);

        return sprite;
    }

    // Membuat siluet hitam yang direbahkan ke lantai, memanjang ke kanan
    addShadow(sprite) {
        const S = RUMAH.shadow;

        const shadow = this.add.sprite(sprite.x, sprite.y, sprite.texture.key, sprite.frame.name)
            .setOrigin(0.5, 1)
            .setTint(0x000000)
            .setAlpha(S.alpha)
            .setAngle(S.angle)
            .setDepth(1.9);   // di atas BG (0), di bawah karakter (2)

        this.layer.push(shadow);
        this.shadows.push({ sprite, shadow });
    }

    // Bayangan mengikuti posisi, ukuran, frame, dan arah hadap karakternya
    update() {
        const S = RUMAH.shadow;

        (this.shadows || []).forEach(({ sprite, shadow }) => {
            if (!sprite.active || !shadow.active) return;

            if (shadow.texture.key !== sprite.texture.key ||
                shadow.frame.name !== sprite.frame.name) {
                shadow.setTexture(sprite.texture.key, sprite.frame.name);
            }

            shadow.setFlipX(sprite.flipX);
            shadow.setPosition(sprite.x + S.offsetX, sprite.y + S.offsetY);
            shadow.setScale(sprite.scaleX * S.thickness, sprite.scaleY * S.length);
        });
    }

    scaleFor(key, height) {
        return height / this.textures.getFrame(key, "f0").height;
    }

    addLayer(object) {
        this.layer.push(object);
        return object;
    }

    clearLayer() {
        this.layer.forEach((object) => object.destroy());
        this.layer = [];
    }
}

// ============================================================
// FUNGSI UMUM (bisa dipakai scene lain)
// ============================================================

// Gambar gradasi radial untuk bayangan lembut (dibuat sekali, dipakai ulang)
function ensureSoftShadow(scene) {
    if (scene.textures.exists("shadow_soft")) return;

    const size = 256;
    const tex = scene.textures.createCanvas("shadow_soft", size, size);
    const ctx = tex.getContext();
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);

    g.addColorStop(0, "rgba(0,0,0,1)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    tex.refresh();
}

// Membuat salinan BG yang sudah dipudarkan (sekali saja). Mengembalikan key tekstur.
// Kalau browser tidak mendukung filter canvas (Safari lama), kembali ke gambar asli.
function makeFadedTexture(scene, srcKey, opts = {}) {
    const { saturation = 0.6, brightness = 1, contrast = 1 } = opts;
    const destKey = srcKey + "_faded";

    if (scene.textures.exists(destKey)) return destKey;

    const img = scene.textures.get(srcKey).getSourceImage();
    const tex = scene.textures.createCanvas(destKey, img.width, img.height);
    const ctx = tex.getContext();

    if (!("filter" in ctx)) {
        scene.textures.remove(destKey);
        return srcKey;
    }

    ctx.filter =
        "saturate(" + saturation * 100 + "%) " +
        "brightness(" + brightness * 100 + "%) " +
        "contrast(" + contrast * 100 + "%)";
    ctx.drawImage(img, 0, 0);
    ctx.filter = "none";
    tex.refresh();

    return destKey;
}

// Memotong gambar sheet jadi frame-frame bernama "f0", "f1", ...
// lalu membuat animasi yang diulang terus. Mengembalikan nama animasinya.
function sliceSheet(scene, key, opts = {}) {
    const tex = scene.textures.get(key);
    const img = tex.getSourceImage();

    const rows = opts.rows ?? 1;
    const frameH = img.height / rows;

    // Tanpa "cols": hitung dari perbandingan frame karakter 769:1160
    const cols = opts.cols ?? Math.max(1, Math.round(img.width / (frameH * 769 / 1160)));
    const frameW = img.width / cols;

    if (!tex.has("f0")) {
        let n = 0;

        for (let r = 0; r < rows; r++) {
            for (let c = 0; c < cols; c++) {
                tex.add("f" + n, 0, c * frameW, r * frameH, frameW, frameH);
                n++;
            }
        }
    }

    const animKey = "rumah_" + key;

    if (!scene.anims.exists(animKey)) {
        const order = opts.frames ?? Array.from({ length: cols * rows }, (_, i) => i);

        const frames = order.map((i) => ({ key: key, frame: "f" + i }));

        scene.anims.create({
            key: animKey,
            frames: frames,
            frameRate: opts.rate ?? 6,
            repeat: -1
        });
    }

    // Diagnosa: lihat di Console (F12)
    console.log(key, img.width + "x" + img.height, "jumlah frame:", cols * rows);

    return animKey;
}
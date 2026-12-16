console.log("bus.js mulai dimuat");

(function () {
    // Satu-satunya titik sambung ke file lain. Kalau nama fungsi berubah, cukup ubah di sini.
    const DEPS = {
    bubble: (scene, data) => createVNBubble(scene, data),
    infoBoard: (scene, opts) => createInfoBoard(scene, opts),   // BARU
    saveSession: (data) => saveGameSession("bus", data),
    saveCheckpoint: (cp, extra) => saveCheckpointMax("bus", cp, extra),
computeReward: (kinds, wrong) => computeReward(kinds, wrong),
loadSession: () => { const s = loadGameSave().session; return s && s.stage === "bus" ? s : null; },
settings: (scene) => createSettingsMenu(scene, {
    // peringatan muncul selama CP 5 belum tercapai
    needsWarning: () => (loadGameSave().checkpoint?.cp ?? 0) < 5
}),
};

    const COND_COLORS = { 0: "#a31616", 1: "#e75c00", 2: "#09600d", 3: "#05157a" };

const BUS_ROAD = [
    { en: "Okay, everyone! We're halfway to Coban Kabut, so let me remind you of a few things.", id: "Oke, adik-adik! Kita sudah setengah perjalanan ke Coban Kabut, jadi aku ingatkan beberapa hal." },
    { en: "After we get off, gather right away as the coaches and Kak Yudhis instruct.", id: "Setelah turun, langsung kumpul sesuai arahan pembina dan Kak Yudhis." },
    { en: "The sky is getting cloudy, so we must set up the tents quickly in case of rain.", id: "Cuaca mulai mendung, jadi kita harus segera bangun tenda untuk antisipasi." },
    { en: "If we had left earlier this morning, we would have avoided these clouds.", id: "Kalau tadi pagi kita berangkat lebih awal, kita pasti sudah terhindar dari awan ini.", cond: 3 },
{ en: "But oh well, that's in the past and we can't redo it.", id: "Tapi yaudahlah ya, itu kejadian yang udah lampau dan nggak bisa kita ulang lagi." }];

const BUS_BENCH = [
    { who: "partner", en: "Do you think it's going to rain?", id: "Menurutmu bakal hujan nggak?" },
    { who: "mc", en: "Probably. Look at those clouds.", id: "Kayaknya iya. Lihat awannya." },
    { who: "dika", en: "Ugh... I feel so sick. And why is so cold in here?", id: "Aduhh... aku mual banget. Kenapa pula dingin banget di sini?" },
    { who: "partner", to: "dika", en: "You've been on your phone the whole trip, Dika.", id: "Kamu sih main HP terus dari tadi." },
    { who: "mc", en: "Right. If you hadn't played on your phone, you wouldn't have felt so sick.", id: "Betul. Kalau kamu nggak main HP, kamu nggak bakal mual begini.", cond: 3 },
    { who: "partner", en: "Wait, do you guys realize that we often use the conditional sentence?", id: "Bentar, kalian sadar gak kita selalu ngobrol pake kalimat kondisional?" },
    { who: "partner", en: "I always mix up those conditionals. Zero, first, second, third... which one is which?", id: "Aku selalu ketuker-ketuker deh sama conditional itu. Zero, first, second, third... mana yang mana sih?" },
{ who: "mc", en: "Ah, I remember that this is also our lesson in English subject.", id: "Ah iya, aku inget kalo ini juga materi kita di pelajaran Bahasa Inggris." },
{ who: "mc", en: "Let's sort them out together.", id: "Yuk kita pelajari bareng." },
{ who: "dika", en: "Please do it slowly... my head is spinning.", id: "Tolong pelan-pelan aja ya... kepalaku muter." }
];

// posisi duduk (x). Dika di kanan dan di-mirror. Tukar angka kalau mau urutan lain.
const BENCH_SEAT = {
    mc:      { x: 465,  y: 1650, scale: 1.3 },
    partner: { x: 975,  y: 1650, scale: 1.3, flip: true },
    dika:    { x: 1465, y: 1650, scale: 1.3, flip: true }
};

// pengali ukuran per karakter. Kecilkan angka untuk karakter yang kebesaran.
const BUS_CHAR_SCALE = {
    Kandi: 0.95,
    Juna: 1,
    Dika: 1
};

const BUS_QUEST = [
    {
        prompt: "Help your friend sort out the four conditionals. Drag each meaning to the right type.",
        hint: "Seret setiap arti ke tipe yang cocok.",
        items: [
            { t: "Things that are always true (facts)", z: 0 },
            { t: "Real possibilities in the future", z: 1 },
            { t: "Imaginary situations in the present", z: 2 },
            { t: "Imagining a different past", z: 3 }
        ]
    },
    {
        prompt: "Can you identify each sentence?",
        hint: "Lihat bentuk kata kerja setelah 'if' untuk menebaknya.",
        items: [
            { t: "If you heat water, it boils.", z: 0 },
            { t: "If it rains tonight, we will stay inside the tent.", z: 1 },
            { t: "If we had a bigger tent, we would sleep comfortably.", z: 2 },
            { t: "If we had brought a map, we wouldn't have gotten lost.", z: 3 }
        ]
    },
    {
        prompt: "Last check before we arrive. Match each pattern to its type.",
        hint: "Perhatikan bagian 'if' dan bagian hasilnya.",
        items: [
            { t: "If + present, present", z: 0 },
            { t: "If + present, will + V1", z: 1 },
            { t: "If + past, would + V1", z: 2 },
            { t: "If + had + V3, would have + V3", z: 3 }
        ]
    }
];

const BUS_QUEST_ZONES = [
    { label: "Zero", color: "#a31616" },
    { label: "First", color: "#e75c00" },
    { label: "Second", color: "#09600d" },
    { label: "Third", color: "#05157a" }
];

// kendaraan scene sawah. frameW/frameH = ukuran SATU frame (lebar total / 2).
// y = posisi kaki kendaraan, dur = lama menyeberang (ms, makin kecil makin cepat), delay = mulai setelah berapa ms
const BUS_FARM = [
    { key: "bus_bis",   file: "bis.png",   fw: 1304, fh: 632, y: 830, scale: 1, dur: 13000, delay: 0,    depth: 5 },
    { key: "bus_mobil", file: "mobil.png", fw: 768,  fh: 472, y: 800, scale: 0.7, dur: 9000,  delay: 5000, depth: 6 },
    { key: "bus_truk",  file: "truk.png",  fw: 768,  fh: 536, y: 800, scale: 0.8, dur: 9000, delay: 6800, depth: 7 },
    { key: "bus_motor", file: "motor.png", fw: 552,  fh: 544, y: 810, scale: 0.5, dur: 2800,  delay: 5000, depth: 20 }
];

class BusScene extends Phaser.Scene {
    
    constructor() { super({ key: "Bus" }); }

    preload() {
const p = "assets/bus/";
        this.load.image("bus_jalan", p + "jalan.png");
        this.load.image("bus_lorong", p + "lorong.png");
        this.load.image("bus_bangku", p + "bangku.png");
        // spritesheet: frameWidth = lebar total / jumlah frame
        this.load.spritesheet("bus_rani", p + "rani_praidle.png", { frameWidth: 768, frameHeight: 1160 }); // UKURAN SEMENTARA
        this.load.spritesheet("bus_kandi", p + "kandi_praidle.png", { frameWidth: 768, frameHeight: 1160 });
        this.load.spritesheet("bus_juna", p + "juna_praidle.png", { frameWidth: 768, frameHeight: 1160 });
        this.load.spritesheet("bus_dika", p + "dika_praidle.png", { frameWidth: 768, frameHeight: 1160 });
        this.load.image("bus_btn_left", "assets/ui/button/normal/left.png");
        this.load.image("bus_btn_middle", "assets/ui/button/normal/middle.png");
        this.load.image("bus_btn_right", "assets/ui/button/normal/right.png");
            if (!this.textures.exists("point")) this.load.image("point", "assets/ui/point.png");      // SESUAIKAN PATH
if (!this.textures.exists("xp_icon")) this.load.image("xp_icon", "assets/ui/xp.png");     // SESUAIKAN PATH
        this.load.spritesheet("bus_sawah", p + "sawah.png", { frameWidth: 2048, frameHeight: 1152 });
BUS_FARM.forEach((v) => this.load.spritesheet(v.key, p + v.file, { frameWidth: v.fw, frameHeight: v.fh }));

    }

    qSay(text, color) {
    this.tweens.killTweensOf(this.qMsg);
    this.qMsg.setColor(color).setText(text).setAlpha(0);
    this.tweens.add({ targets: this.qMsg, alpha: 1, duration: 300 });
}

    init(data) {
    const save = loadGameSave();
    const raw = (data && data.who)
        || this.registry.get("selectedCharacter")
        || save.selectedCharacter
        || (save.checkpoint && save.checkpoint.character)
        || "Juna";                      // cadangan terakhir supaya tidak crash
    // rumah.js mengirim huruf kecil ("kandi"), save menyimpan "Kandi". Samakan jadi "Kandi" / "Juna".
    this.who = String(raw).toLowerCase() === "kandi" ? "Kandi" : "Juna";
    this.registry.set("selectedCharacter", this.who);

    this.index = 0;
    this.bubble = null;
    this.locked = false;
    this.typing = null;
    this.onNext = null;
    this.fxQ = [];
    this.fxBusy = false;
    this.resumeStage = 0;
}

    coinPopup(x, y, value) {
    SFX.play("coin");
    const c = this.add.container(x, y).setDepth(450).setAlpha(0).setScale(0.4);
    const t = this.add.text(0, 0, "+" + value, {
        fontFamily: "King", fontSize: "28px", color: "#ffd54f", stroke: "#6d4c00", strokeThickness: 4
    }).setOrigin(0, 0.5);
    const hasIcon = this.textures.exists("point");
    const total = (hasIcon ? 42 : 0) + t.width;
    if (hasIcon) {
        const ic = this.add.image(-total / 2 + 17, 0, "point");
        ic.setScale(34 / Math.max(ic.width, ic.height));
        c.add(ic);
    }
    t.setPosition(-total / 2 + (hasIcon ? 42 : 0), 0);
    c.add(t);
    this.tweens.add({ targets: c, alpha: 1, scale: 1, duration: 260, ease: "Back.Out" });
    this.tweens.add({ targets: c, y: y - 80, duration: 1500, ease: "Sine.easeOut" });
    this.tweens.add({ targets: c, alpha: 0, delay: 1100, duration: 450, onComplete: () => c.destroy() });
}

    runFx() {
    if (this.fxBusy) return;
    const ev = this.fxQ.shift();
    if (!ev) return;
    this.fxBusy = true;
    const done = () => { this.fxBusy = false; this.time.delayedCall(200, () => this.runFx()); };
    if (ev.type === "bar") this.xpBanner(ev, done);
    else if (ev.type === "levelup" && this.levelPopup) this.levelPopup(ev, done);
    else if (ev.type === "points") this.pointsBanner(ev, done);
    else done();   // levelup tanpa levelPopup dilewati sementara
}

// tunggu semua banner selesai, lalu jalankan fn
afterFx(fn) {
    let called = false;
    const go = () => {
        if (called) return;
        called = true;
        poll.remove(false);
        safety.remove(false);
        this.time.delayedCall(600, fn);
    };
    const poll = this.time.addEvent({
        delay: 300, startAt: -1200, loop: true,
        callback: () => { if (!this.fxBusy && this.fxQ.length === 0) go(); }
    });
    const safety = this.time.delayedCall(30000, go);
}

xpBanner(ev, done) {
    const U = REWARD.ui, W = 560, H = 146, trackX = 120, trackW = W - trackX - 30, trackY = 60, trackH = 26;
    const c = this.add.container(U.x - W / 2, -H - 30).setDepth(400);

    const bg = this.add.graphics();
    bg.fillStyle(U.lavBg, 1).fillRoundedRect(0, 0, W, H, 24);
    bg.lineStyle(4, U.lavLine, 1).strokeRoundedRect(0, 0, W, H, 24);
    bg.fillStyle(U.lav, 1).fillCircle(62, H / 2, 38);
    bg.lineStyle(3, 0xffffff, 0.9).strokeCircle(62, H / 2, 38);

    const lvT = this.add.text(62, H / 2, ev.level, { fontFamily: "King", fontSize: "26px", color: "#ffffff" }).setOrigin(0.5);

    let xpMark;
    if (this.textures.exists("xp_icon")) {
        xpMark = this.add.image(trackX, 23, "xp_icon").setOrigin(0, 0);
        xpMark.setScale(U.xpIconH / xpMark.height);
    } else {
        xpMark = this.add.text(trackX, 16, "XP", { fontFamily: "King", fontSize: "28px", color: U.lavDark });
    }
    const lab = this.add.text(W - 30, 16, ev.label, { fontFamily: "King", fontSize: "28px", color: U.lavDark }).setOrigin(1, 0);
    const track = this.add.graphics();
    track.fillStyle(U.lavTrack, 1).fillRoundedRect(trackX, trackY, trackW, trackH, 13);
    const fill = this.add.graphics();
    const val = this.add.text(trackX, trackY + trackH + 10, "", { fontFamily: "King", fontSize: "18px", color: U.lavDark });
    const shine = this.add.graphics().setAlpha(0);
    shine.fillStyle(0xffffff, 0.55).fillRoundedRect(0, 0, 26, trackH - 6, 8);
    c.add([bg, lvT, xpMark, lab, track, fill, val, shine]);

    const draw = (v) => {
        fill.clear();
        const fw = trackW * (v / ev.need);
        if (fw > 2) fill.fillStyle(U.lav, 1).fillRoundedRect(trackX, trackY, fw, trackH, Math.min(13, fw / 2));
        val.setText(Math.round(v) + " / " + ev.need);
    };
    draw(ev.from);

    const span = ev.to - ev.from;
    const full = ev.to >= ev.need;

    this.tweens.add({
        targets: c, y: U.y, duration: 450, ease: "Back.Out",
        onComplete: () => this.time.delayedCall(500, () => {
            this.tweens.addCounter({
                from: 0, to: 1, duration: 500 + Math.min(1400, span * U.fillSpeed), ease: "Cubic.easeOut",
                onUpdate: (t) => { draw(ev.from + span * t.getValue()); SFX.play("xpTick", { k: t.getValue() }); },
                onComplete: () => {
                    const fw = trackW * (ev.to / ev.need);
                    if (fw > 40) {
                        shine.setPosition(trackX + 4, trackY + 3).setAlpha(1);
                        this.tweens.add({
                            targets: shine, x: trackX + fw - 30, duration: 500, ease: "Sine.easeInOut",
                            onComplete: () => this.tweens.add({ targets: shine, alpha: 0, duration: 200 })
                        });
                    }
                    for (let i = 0; i < 7; i++) {
                        const s = this.add.circle(trackX + fw, trackY + trackH / 2, Phaser.Math.Between(2, 4), i % 2 ? 0xffffff : U.lav);
                        c.add(s);
                        this.tweens.add({
                            targets: s, x: s.x + Phaser.Math.Between(-24, 30), y: s.y + Phaser.Math.Between(-40, 14),
                            alpha: 0, duration: Phaser.Math.Between(400, 800), onComplete: () => s.destroy()
                        });
                    }
                    if (full) SFX.play("xpFull");
                    if (full) this.tweens.add({ targets: fill, alpha: 0.35, duration: 120, yoyo: true, repeat: 3 });
                    this.time.delayedCall(full ? U.holdFull : U.holdBar, () => {
                        this.tweens.add({
                            targets: c, y: -H - 30, duration: 350, ease: "Back.In",
                            onComplete: () => { c.destroy(); done(); }
                        });
                    });
                }
            });
        })
    });
}

pointsBanner(ev, done) {
    const U = REWARD.ui, W = 560, H = 112;
    const c = this.add.container(U.x - W / 2, -H - 30).setDepth(400);

    const bg = this.add.graphics();
    bg.fillStyle(U.goldBg, 1).fillRoundedRect(0, 0, W, H, 24);
    bg.lineStyle(4, U.goldLine, 1).strokeRoundedRect(0, 0, W, H, 24);
    bg.fillStyle(U.goldMain, 1).fillCircle(62, H / 2, 38);
    bg.lineStyle(3, 0xffffff, 0.9).strokeCircle(62, H / 2, 38);
    c.add(bg);

    let icon;
    if (this.textures.exists("point")) {
        icon = this.add.image(62, H / 2, "point");
        icon.setScale(44 / Math.max(icon.width, icon.height));
    } else {
        icon = this.add.text(62, H / 2, "P", { fontFamily: "Kronika", fontSize: "32px", color: "#ffffff" }).setOrigin(0.5);
    }
    c.add(icon);

    const smallT = this.add.text(126, 16, "Points", { fontFamily: "King", fontSize: "24px", color: U.gold });
    const num = this.add.text(126, 46, String(ev.from), { fontFamily: "Kronika", fontSize: "34px", color: U.gold });
    c.add([smallT, num]);

    const delta = this.add.text(0, 0, ev.label, { fontFamily: "King", fontSize: "28px", color: U.gold }).setOrigin(0.5);
    const pw = delta.width + 40, ph = 46;
    const pill = this.add.graphics();
    pill.fillStyle(U.goldMain, 0.3).fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 23);
    pill.lineStyle(2, U.goldLine, 1).strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 23);
    const dc = this.add.container(W - 30 - pw / 2, H / 2, [pill, delta]).setScale(0);
    c.add(dc);

    const span = ev.to - ev.from;
    this.tweens.add({
        targets: c, y: U.y, duration: 450, ease: "Back.Out",
        onComplete: () => this.time.delayedCall(400, () => {
            this.tweens.add({ targets: dc, scale: 1, duration: 300, ease: "Back.Out" });
            SFX.play("coin");
            this.tweens.add({ targets: icon, angle: 12, duration: 140, yoyo: true, repeat: 3 });
            this.tweens.addCounter({
                from: 0, to: 1, duration: 1100, ease: "Cubic.easeOut",
                onUpdate: (t) => num.setText(String(Math.round(ev.from + span * t.getValue()))),
                onComplete: () => {
                    num.setText(String(ev.to));
                    for (let i = 0; i < 8; i++) {
    const s = this.add.circle(62, H / 2, Phaser.Math.Between(2, 4), i % 2 ? 0xffffff : U.goldMain);
    c.add(s);
    this.tweens.add({
        targets: s, x: 62 + Phaser.Math.Between(-46, 46), y: H / 2 + Phaser.Math.Between(-46, 46),
        alpha: 0, duration: Phaser.Math.Between(500, 900), onComplete: () => s.destroy()
    });
}
                    this.time.delayedCall(U.holdPoints, () => {
                        this.tweens.add({
                            targets: c, y: -H - 30, duration: 350, ease: "Back.In",
                            onComplete: () => { c.destroy(); done(); }
                        });
                    });
                }
            });
        })
    });
}

    create() {
    this.cameras.main.fadeIn(600);
    SFX.playBgm(this, "bus");
    this.events.once("shutdown", () => SFX.stopAllLoops(300));
    this.benchNames = { mc: this.who, partner: this.who === "Kandi" ? "Juna" : "Kandi", dika: "Dika" };

    this.input.on("pointerdown", this.advance, this);
    this.input.keyboard.on("keydown-SPACE", this.advance, this);

    const s = BUS_DEV_START ? null : DEPS.loadSession();
const phase = s && s.phase;
const idx = (s && s.dialogueIndex) || 0;
console.log("create baca:", phase, idx, JSON.stringify(s));

    if (phase === "bench") { this.buildRoadBg(); this.startBench(idx, true); }
else if (phase === "quest") { this.buildRoadBg(); this.resumeStage = idx; this.startBench(BUS_BENCH.length, true); }
else if (phase === "quest_done" || phase === "farm" || phase === "farm_done") { this.startFarm(); return; }
else { this.buildRoadBg(); this.startRoad(phase === "road" ? idx : 0); }

    DEPS.settings(this);
    // dengung mesin selama masih di dalam bus (sawah: dari luar, pakai bunyi kendaraan lewat)
    if (this.textures.exists("bus_lorong") && !(phase === "quest_done" || phase === "farm" || phase === "farm_done")) SFX.loop("engine", 1);
}

    // latar jalan: satu lapis statis + dua lapis zoom bergantian
buildRoadBg() {
    // blur dibuat sekali saja (bukan tiap frame), di kanvas setengah ukuran supaya murah
    if (!this.textures.exists("bus_jalan_blur")) {
        const src = this.textures.get("bus_jalan").getSourceImage();
        const tex = this.textures.createCanvas("bus_jalan_blur", 960, 540);
        const ctx = tex.getContext();
        ctx.filter = "blur(3px)";
        ctx.drawImage(src, -10, -10, 980, 560);   // sedikit melebar supaya tepi tidak memudar
        tex.refresh();
    }
    const key = "bus_jalan_blur";

    const base = this.add.image(960, 540, key).setDisplaySize(1920, 1080).setDepth(0);
    const baseScale = base.scaleX;

    const layers = [0, 0.5].map((offset) => {
        const img = this.add.image(960, 540, key).setDepth(1);
        img.setScale(baseScale);
        return { img, offset };
    });

    this.tweens.addCounter({
        from: 0, to: 1, duration: 3500, repeat: -1,
        onUpdate: (tw) => {
            const v = tw.getValue();
            layers.forEach(({ img, offset }) => {
                const t = (v + offset) % 1;
                img.setScale(baseScale * (1 + 0.25 * t));
                img.setAlpha(Math.sin(Math.PI * t));
            });
        }
    });
}

startRoad(index = 0) {
    this.index = index;
    DEPS.saveSession({ phase: "road", dialogueIndex: index });

    this.lorong = this.add.image(960, 540, "bus_lorong").setDisplaySize(1920, 1080).setDepth(2);

    if (!this.anims.exists("bus_rani_idle")) {
        this.anims.create({
            key: "bus_rani_idle",
            frames: this.anims.generateFrameNumbers("bus_rani", { start: 0, end: 4 }),
            frameRate: 5, repeat: -1
        });
    }
    const RANI_SCALE = 0.6, RANI_Y = 1030;
    this.rani = this.add.sprite(960, RANI_Y, "bus_rani", 0)
        .setOrigin(0.5, 1).setScale(RANI_SCALE).setDepth(3);
    this.rani.play("bus_rani_idle");

    this.locked = false;
    this.onNext = () => this.nextRoad();
    this.showRoadLine();
}

showRoadLine() {
    const d = BUS_ROAD[this.index];
    this.showBubble({
        id: "bus_road_" + this.index,
        name: "Rani", text: d.en, translation: d.id,
        x: 685, y: 60, width: 550,
        tailX: 960, tailDir: "down",
        textColor: d.cond !== undefined ? COND_COLORS[d.cond] : undefined
    });
}

nextRoad() {
    if (this.bubble) { this.bubble.container.destroy(true); this.bubble = null; }
    this.index++;
    if (this.index >= BUS_ROAD.length) { this.onNext = null; this.openTypeBoard(); return; }
    DEPS.saveSession({ phase: "road", dialogueIndex: this.index });
    this.showRoadLine();
}


openTypeBoard() {
        createInfoBoard(this, {
            title: "You have unlocked new knowledge!",
            fontSize: 26,
            unlockTypes: [3],

            pages: [
                {
                    heading: "Third Conditional Sentence!",
                    lines: [
                        "Since we cannot actually turn back time, this type lets you imagine a completely different outcome for a past event that is already set in stone.\n" +
                        "If you had done A, then B would have happened, usually filled with regret or relief! It's a real definition of Imagination.",

                        "Second Conditional dreams about now, while Third Conditional rewrites the past—don't mix up the tenses! Check the details on your Guidebook!"
                    ]
        }],

        onClose: () => {
            DEPS.saveSession({ phase: "bench", dialogueIndex: 0 });
            this.startBench();
        }
    });
}

// bubble + efek ketik
showBubble(data) {
    SFX.duck(true);
    this.bubble = DEPS.bubble(this, data);
    const t = this.bubble.englishText;
    t.setText("");
    this.typing = { t, full: data.text, i: 0 };
    this.typeEvent = this.time.addEvent({
        delay: 28, loop: true,
        callback: () => {
            if (!this.typing) return;   // scene sudah ditutup di tengah ketikan
            this.typing.i++;
            if (this.typing.i % 2 === 0 && this.typing.full[this.typing.i - 1] !== " ") SFX.play("blip");
            t.setText(this.typing.full.slice(0, this.typing.i));
            if (this.typing.i >= this.typing.full.length) this.finishTyping();
        }
    });
}

finishTyping() {
    if (!this.typing) return;
    if (this.typeEvent) { this.typeEvent.remove(false); this.typeEvent = null; }
    this.typing.t.setText(this.typing.full);
    this.typing = null;
}

// klik di mana saja atau spasi: selesaikan ketikan dulu, kalau sudah selesai lanjut
advance(pointer, currentlyOver) {
    if (currentlyOver && currentlyOver.length) return;      // klik pada tombol/ikon
    if (this.registry.get("modalOpen")) return;             // menu setting terbuka
    if (this.typing) { this.finishTyping(); return; }
    if (this.locked || !this.onNext) return;
    this.locked = true;
    this.onNext();
    this.time.delayedCall(150, () => { this.locked = false; });
}

// ===== SCENE 2: bangku + 3 karakter + dialog =====
startBench(index = 0, instant = false) {
    if (instant) { this.buildBench(index); return; }
    const cam = this.cameras.main;
    cam.fadeOut(400);
    cam.once("camerafadeoutcomplete", () => this.buildBench(index));
}

buildBench(index) {
    const cam = this.cameras.main;
    if (this.lorong) { this.lorong.destroy(); this.lorong = null; }
    if (this.rani) { this.rani.destroy(); this.rani = null; }

    this.add.image(960, 540, "bus_bangku").setDisplaySize(1920, 1080).setDepth(2);

    this.benchSprites = {};
    ["mc", "partner", "dika"].forEach((role) => {
        const name = this.benchNames[role];
        const key = "bus_" + name.toLowerCase();
        const animKey = key + "_idle";
        if (!this.anims.exists(animKey)) {
            this.anims.create({
                key: animKey,
                frames: this.anims.generateFrameNumbers(key, { start: 0, end: 4 }),
                frameRate: 5, repeat: -1
            });
        }
        const seat = BENCH_SEAT[role];
        const s = this.add.sprite(seat.x, seat.y, key, 0)
            .setOrigin(0.5, 1).setScale(seat.scale * (BUS_CHAR_SCALE[name] ?? 1)).setDepth(3);
        if (seat.flip) s.setFlipX(true);
        s.play(animKey);
        this.benchSprites[role] = { s, baseScale: s.scaleX, baseY: seat.y };
    });
    this.dikaSick = index > 2;

    cam.fadeIn(400);
    DEPS.saveSession({ phase: "bench", dialogueIndex: index });
    this.index = index;
    this.locked = false;

    if (index >= BUS_BENCH.length) {
        this.onNext = null;
        this.startQuest(this.resumeStage || 0);
    } else {
        this.onNext = () => this.nextBench();
        this.showBenchLine();
    }
}

showBenchLine() {
    const d = BUS_BENCH[this.index];
    const seat = BENCH_SEAT[d.who];
    this.showBubble({
        id: "bus_bench_" + this.index,
        name: this.benchNames[d.who], text: d.en, translation: d.id,
        x: seat.x - 275, y: 60, width: 550,
        tailX: seat.x, tailDir: "down",
        textColor: d.cond !== undefined ? COND_COLORS[d.cond] : undefined
    });
    this.benchReact(d);
}

// animasi kecil sesuai dialog
benchReact(d) {
    const sp = this.benchSprites;
    // partner menghadap MC, kecuali saat bicara ke Dika atau saat Dika bicara
sp.partner.s.setFlipX(d.to !== "dika" && d.who !== "dika");

    // kembalikan semua ke pose dasar dengan halus (bukan lompat langsung)
    Object.values(sp).forEach((o) => {
        this.tweens.killTweensOf(o.s);
        this.tweens.add({
            targets: o.s,
            scaleX: o.baseScale, scaleY: o.baseScale,
            angle: 0, y: o.baseY,
            duration: 350, ease: "Sine.easeOut"
        });
    });

    const nTalk = Math.min(6, Math.max(2, Math.floor(d.en.length / 14)));

    // anggukan kecil selama bicara, mulai setelah pemulihan selesai
    const talk = (o) => this.tweens.add({
        targets: o.s, scaleY: o.baseScale * 1.03, duration: 180,
        delay: 350, yoyo: true, repeat: nTalk, ease: "Sine.easeInOut"
    });

    // Dika mual: tint hijau halus + goyang sangat pelan
    if (d.who === "dika") { this.dikaSick = true; SFX.play("sick"); }   // Dika mual: bunyi "blub" pelan
    if (this.dikaSick) {
        const dk = sp.dika;
        dk.s.setTint(0xdfeedb);
        this.tweens.add({
            targets: dk.s,
            angle: d.who === "dika" ? { from: -2, to: 2 } : { from: -1, to: 1 },
            duration: d.who === "dika" ? 350 : 1000,
            yoyo: true, repeat: -1, ease: "Sine.easeInOut"
        });
    }

    if (d.who === "mc") {
    talk(sp.mc);
    // MC condong ke partner, partner sedikit condong ke MC
    this.tweens.add({ targets: sp.mc.s, angle: 3, duration: 400, delay: 350, ease: "Sine.easeOut" });
    this.tweens.add({ targets: sp.partner.s, angle: -2, duration: 400, delay: 350, ease: "Sine.easeOut" });
    if (d.cond !== undefined) {
        SFX.play("boing");   // MC melompat kecil saat kalimat conditional
        this.tweens.add({
            targets: sp.mc.s, y: sp.mc.baseY - 14, duration: 160,
            delay: 350, yoyo: true, ease: "Quad.easeOut"
        });
    }
} else if (d.who === "partner") {
    talk(sp.partner);
    // sudut negatif = condong ke kiri (MC), positif = ke kanan (Dika)
    this.tweens.add({
        targets: sp.partner.s, angle: d.to === "dika" ? 4 : -4,
        duration: 400, delay: 350, ease: "Sine.easeOut"
    });
} else if (d.who === "dika") {
    talk(sp.dika);
    this.tweens.add({ targets: sp.partner.s, angle: 2, duration: 400, delay: 350, ease: "Sine.easeOut" });
}
}

nextBench() {
    if (this.bubble) { this.bubble.container.destroy(true); this.bubble = null; }
    this.index++;
    if (this.index >= BUS_BENCH.length) { this.onNext = null; this.startQuest(); return; }
    DEPS.saveSession({ phase: "bench", dialogueIndex: this.index });
    this.showBenchLine();
}

startQuest(stage = 0) {
    this.onNext = null;
    SFX.duck(false);
    this.qStage = stage;
    this.buildQuestBoard();
    this.showQuestStage();
}

// papan + overlay gelap (tetap ada selama semua tahap)
buildQuestBoard() {
    SFX.play("boardDrop");
    const W = 1400, H = 880, cx = 960, cy = 540;
    const left = cx - W / 2, top = cy - H / 2;
    this.qB = { W, H, cx, left, top };
    const objs = (this.qBase = []);

    objs.push(this.add.rectangle(cx, cy, 1920, 1080, 0x000000, 0.6).setDepth(299).setInteractive());

    const keys = ["board_upperleft", "board_middleup", "board_upperright", "board_middleleft", "board_middle",
        "board_middleright", "board_lowerleft", "board_middledown", "board_lowerright"];
    if (keys.every((k) => this.textures.exists(k))) {
        const s = 170, mw = W - s * 2, mh = H - s * 2;
        const x1 = left + s / 2, x3 = left + W - s / 2, y1 = top + s / 2, y3 = top + H - s / 2;
        const put = (k, x, y, w, h) => objs.push(this.add.image(x, y, k).setDisplaySize(w, h).setDepth(300));
        put("board_upperleft", x1, y1, s, s);   put("board_middleup", cx, y1, mw, s);   put("board_upperright", x3, y1, s, s);
        put("board_middleleft", x1, cy, s, mh); put("board_middle", cx, cy, mw, mh);    put("board_middleright", x3, cy, s, mh);
        put("board_lowerleft", x1, y3, s, s);   put("board_middledown", cx, y3, mw, s); put("board_lowerright", x3, y3, s, s);
    } else {
        const g = this.add.graphics().setDepth(300);
        g.fillStyle(0xf5e6c8, 1).fillRoundedRect(left, top, W, H, 24);
        g.lineStyle(5, 0x8d6e63, 1).strokeRoundedRect(left, top, W, H, 24);
        objs.push(g);
    }

    // judul
    const title = this.add.text(cx - 5, top + 27, "Quest: 2", {
        fontFamily: "Kronika", fontSize: "38px", color: "#4D1A13"
    }).setOrigin(0.5).setDepth(303);
    if (["headlineLeft", "headlineMiddle", "headlineRight"].every((k) => this.textures.exists(k))) {
        const sw = 512 * 0.3, hh = 392 * 0.3, mid = Math.max(120, title.width + 40);
        const sx = cx - (sw * 2 + mid) / 2, hy = top + 38;
        objs.push(this.add.image(sx + sw / 2, hy, "headlineLeft").setDisplaySize(sw, hh).setDepth(302));
        objs.push(this.add.image(sx + sw + mid / 2, hy, "headlineMiddle").setDisplaySize(mid, hh).setDepth(302));
        objs.push(this.add.image(sx + sw + mid + sw / 2, hy, "headlineRight").setDisplaySize(sw, hh).setDepth(302));
    }
    objs.push(title);

    objs.forEach((o) => o.setAlpha(0));
    this.tweens.add({ targets: objs, alpha: 1, duration: 300 });
    this.qObjs = [];
}

showQuestStage() {
    this.clearQuestStage();
    DEPS.saveSession({ phase: "quest", dialogueIndex: this.qStage });
    const q = BUS_QUEST[this.qStage];
    const { cx, top, W, H } = this.qB;
    const keep = (o) => { this.qObjs.push(o); return o; };
    const late = [];   // objek yang punya animasi masuk sendiri

    // titik progres
    BUS_QUEST.forEach((_, i) => {
        const x = cx + (i - (BUS_QUEST.length - 1) / 2) * 44, y = top + 118;
        const done = i < this.qStage, cur = i === this.qStage;
        const dot = keep(this.add.circle(x, y, 11, done ? 0x5cc062 : cur ? 0xd7b98e : 0xfff8e1)
            .setStrokeStyle(3, 0x8d6e63).setDepth(310));
        if (cur) this.tweens.add({ targets: dot, scale: 1.25, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
    });

keep(this.add.text(cx, top + 205, q.prompt, {
        fontFamily: "King", fontSize: "30px", color: "#302B27", align: "center", wordWrap: { width: W - 340 }
    }).setOrigin(0.5).setDepth(310));
    keep(this.add.text(cx, top + 262, q.hint, {
        fontFamily: "King", fontSize: "23px", color: "#806044", align: "center", wordWrap: { width: W - 340 }
    }).setOrigin(0.5).setDepth(310));

    const ZW = 250, ZH = 210, GAP = 20, CW = 230, CH = 130;
    this.qDim = { CW, CH };
    const xs = (i) => cx - (4 * ZW + 3 * GAP) / 2 + ZW / 2 + i * (ZW + GAP);
    const zoneY = top + 440, poolY = top + 660;

    // 4 kotak tipe + cahaya sorot
    this.qSlots = [];
    this.qGlow = [];
    BUS_QUEST_ZONES.forEach((z, i) => {
        const col = parseInt(z.color.slice(1), 16);
        const g = keep(this.add.graphics().setDepth(310));
        g.fillStyle(0xfff8e1, 0.85).fillRoundedRect(xs(i) - ZW / 2, zoneY - ZH / 2, ZW, ZH, 16);
        g.lineStyle(4, col, 0.9).strokeRoundedRect(xs(i) - ZW / 2, zoneY - ZH / 2, ZW, ZH, 16);
        keep(this.add.text(xs(i), zoneY - ZH / 2 + 28, z.label, {
            fontFamily: "Kronika", fontSize: "30px", color: z.color
        }).setOrigin(0.5).setDepth(311));
        this.qSlots.push({ x: xs(i), y: zoneY + 28, card: null, col });

        const glow = this.add.graphics().setDepth(311).setAlpha(0);
        glow.fillStyle(col, 0.28).fillRoundedRect(xs(i) - ZW / 2, zoneY - ZH / 2, ZW, ZH, 16);
        glow.lineStyle(6, col, 1).strokeRoundedRect(xs(i) - ZW / 2, zoneY - ZH / 2, ZW, ZH, 16);
        this.qGlow.push(glow);
        late.push(glow);
    });

    // kartu (diacak), jatuh masuk bergantian
    const items = Phaser.Utils.Array.Shuffle(q.items.slice());
    this.qCards = items.map((it, i) => {
        const sh = this.add.graphics().setVisible(false);
        sh.fillStyle(0x000000, 0.25).fillRoundedRect(-CW / 2 + 8, -CH / 2 + 14, CW, CH, 14);
        const bg = this.add.graphics();
        const t = this.add.text(0, 0, it.t, {
            fontFamily: "King", fontSize: "22px", color: "#4D1A13", align: "center",
            wordWrap: { width: CW - 24 }
        }).setOrigin(0.5);
        let fs = 22;
        while (t.height > CH - 16 && fs > 14) { fs -= 1; t.setFontSize(fs); }

        const c = this.add.container(xs(i), poolY - 260, [sh, bg, t]).setSize(CW, CH).setDepth(320).setAlpha(0);
        c.setData({ z: it.z, home: { x: xs(i), y: poolY }, slot: null, sh, bg, drag: false });
        this.paintCard(c, 0x8d6e63);
        c.setInteractive(new Phaser.Geom.Rectangle(0, 0, CW, CH), Phaser.Geom.Rectangle.Contains);
        c.input.cursor = "pointer";
        this.input.setDraggable(c);
        c.on("pointerover", () => {
            if (!this.qLocked && !c.getData("drag")) this.tweens.add({ targets: c, scale: 1.06, duration: 100 });
        });
        c.on("pointerout", () => {
            if (!c.getData("drag")) this.tweens.add({ targets: c, scale: 1, duration: 100 });
        });
        this.tweens.add({ targets: c, y: poolY, alpha: 1, duration: 500, delay: 250 + i * 120, ease: "Back.Out" });
        late.push(c);
        return c;
    });

    // pesan
    this.qMsg = keep(this.add.text(cx, top + H - 140, "", {
        fontFamily: "King", fontSize: "26px", color: "#a31616", align: "center", wordWrap: { width: W - 340 }
    }).setOrigin(0.5).setDepth(310));

    // tombol Check (aset normal.png)
    const btn = keep(this.add.container(cx, top + H - 80).setDepth(320));
    const bw = 240, bh = 64;
if (["bus_btn_left", "bus_btn_middle", "bus_btn_right"].every((k) => this.textures.exists(k))) {
    const L = this.textures.get("bus_btn_left").getSourceImage();
    const R = this.textures.get("bus_btn_right").getSourceImage();
    const lw = L.width * bh / L.height, rw = R.width * bh / R.height;
    btn.add(this.add.image(-bw / 2, -bh / 2, "bus_btn_left").setOrigin(0, 0).setDisplaySize(lw, bh));
    btn.add(this.add.image(-bw / 2 + lw, -bh / 2, "bus_btn_middle").setOrigin(0, 0).setDisplaySize(bw - lw - rw, bh));
    btn.add(this.add.image(bw / 2 - rw, -bh / 2, "bus_btn_right").setOrigin(0, 0).setDisplaySize(rw, bh));
} else {
    const bb = this.add.graphics();
    bb.fillStyle(0xd7b98e, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    bb.lineStyle(3, 0x8d6e63, 1).strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    btn.add(bb);
}
    btn.add(this.add.text(0, 0, "Check", { fontFamily: "King", fontSize: "32px", color: "#4D1A13" }).setOrigin(0.5));
    btn.setSize(bw, bh).setInteractive(new Phaser.Geom.Rectangle(0, 0, bw, bh), Phaser.Geom.Rectangle.Contains);
    btn.input.cursor = "pointer";
    const bt = (props) => { this.tweens.killTweensOf(btn); this.tweens.add({ targets: btn, duration: 90, ...props }); };
    btn.on("pointerover", () => bt({ scale: 1.06 }));
    btn.on("pointerout", () => bt({ scale: 1 }));
    btn.on("pointerdown", () => bt({ scale: 0.93 }));
    btn.on("pointerup", () => { bt({ scale: 1.06 }); this.checkQuest(); });
    this.qLocked = false;

    // drag and drop: satu kartu per kotak
    this.qHandlers = {
        dragstart: (p, o) => {
            if (this.qLocked || !this.qCards.includes(o)) return;
            SFX.play("pop");
            const s = o.getData("slot");
            if (s !== null) {
                this.qSlots[s].card = null;
                o.setData("slot", null);
                this.paintCard(o, 0x8d6e63);
            }
            this.tweens.killTweensOf(o);
            o.setData("drag", true);
            o.getData("sh").setVisible(true);
            o.setDepth(400).setScale(1.1);
        },
        drag: (p, o, x, y) => {
            if (this.qLocked || !this.qCards.includes(o)) return;
            o.setAngle(Phaser.Math.Clamp((x - o.x) * 0.6, -10, 10));   // miring mengikuti gerakan
            o.setPosition(x, y);
            const near = this.nearestSlot(o);
            this.qGlow.forEach((g, i) => g.setAlpha(i === near ? 1 : 0));
        },
        dragend: (p, o) => {
            if (this.qLocked || !this.qCards.includes(o)) return;
            o.setData("drag", false);
            o.getData("sh").setVisible(false);
            this.qGlow.forEach((g) => g.setAlpha(0));
            o.setDepth(320);
            this.tweens.add({ targets: o, angle: 0, scale: 1, duration: 150 });
            const best = this.nearestSlot(o);
            if (best >= 0) {
                SFX.play("click");
                const s = this.qSlots[best];
                s.card = o;
                o.setData("slot", best);
                this.paintCard(o, s.col);   // tepi kartu ikut warna tipe yang dipilih
                this.tweens.add({
                    targets: o, x: s.x, y: s.y, duration: 260, ease: "Back.Out",
                    onComplete: () => this.questBurst(s.x, s.y, s.col, 8)
                });
            } else {
                const h = o.getData("home");
                SFX.play("popDown");
                this.tweens.add({ targets: o, x: h.x, y: h.y, duration: 220, ease: "Sine.easeOut" });
            }
            this.qMsg.setText("");
        }
    };
    Object.keys(this.qHandlers).forEach((k) => this.input.on(k, this.qHandlers[k]));

    this.qObjs.forEach((o) => { if (o.setAlpha) o.setAlpha(0); });
    this.tweens.add({ targets: this.qObjs.slice(), alpha: 1, duration: 250 });
    this.qObjs.push(...late);   // dihancurkan bersama saat tahap berganti
}

nearestSlot(o) {
    let best = -1, bestD = 160;
    this.qSlots.forEach((s, i) => {
        if (s.card) return;
        const d = Phaser.Math.Distance.Between(o.x, o.y, s.x, s.y);
        if (d < bestD) { bestD = d; best = i; }
    });
    return best;
}

paintCard(c, border) {
    const { CW, CH } = this.qDim;
    const bg = c.getData("bg");
    bg.clear();
    bg.fillStyle(0xe8d5b0, 1).fillRoundedRect(-CW / 2, -CH / 2, CW, CH, 14);
    bg.lineStyle(4, border, 1).strokeRoundedRect(-CW / 2, -CH / 2, CW, CH, 14);
}

questBurst(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const d = Phaser.Math.Between(50, 110);
        const s = this.add.circle(x, y, Phaser.Math.Between(4, 8), i % 3 === 0 ? 0xffffff : color).setDepth(450);
        this.tweens.add({
            targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, scale: 0.2,
            duration: Phaser.Math.Between(400, 700), ease: "Cubic.easeOut", onComplete: () => s.destroy()
        });
    }
}

checkQuest() {
    if (this.qLocked) return;
    const q = BUS_QUEST[this.qStage];
    if (!this.qSlots.every((s) => s.card)) {
SFX.play("locked");
this.qSay("Place every card first.", "#a31616");
        return;
    }
    const wrong = this.qSlots.filter((s, i) => s.card.getData("z") !== i);

    if (wrong.length === 0) {
        this.qLocked = true;
        const who = this.benchNames ? this.benchNames.partner : "Partner";
SFX.play("correct");
this.qSay("Correct!", "#09600d");
this.coinPopup(this.qB.cx, this.qB.top + 330, REWARD.quests["busSort" + (this.qStage + 1)].points);
        this.qSlots.forEach((s, i) => {
            this.time.delayedCall(i * 120, () => {
                this.tweens.add({ targets: s.card, scale: 1.15, duration: 140, yoyo: true, ease: "Quad.easeOut" });
                this.questBurst(s.x, s.y, s.col, 10);
            });
        });
        this.time.delayedCall(2200, () => {
            this.qStage++;
            if (this.qStage >= BUS_QUEST.length) this.finishQuest();
            else this.showQuestStage();
        });
        return;
    }

    // tanpa penalti: kartu yang salah merah sebentar, lalu kembali ke bawah
SFX.play("wrong");
this.qSay("Some cards are in the wrong place. Try again!", "#a31616");
    wrong.forEach((s) => {
        const c = s.card;
        s.card = null;
        c.setData("slot", null);
        this.paintCard(c, 0xa31616);
        const h = c.getData("home");
        this.tweens.add({
            targets: c, x: s.x + 8, duration: 50, yoyo: true, repeat: 3,
            onComplete: () => {
                this.paintCard(c, 0x8d6e63);
                this.tweens.add({ targets: c, x: h.x, y: h.y, duration: 300, ease: "Sine.easeOut" });
            }
        });
    });
}

clearQuestStage() {
    if (this.qHandlers) {
        Object.keys(this.qHandlers).forEach((k) => this.input.off(k, this.qHandlers[k]));
        this.qHandlers = null;
    }
    (this.qObjs || []).forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    this.qObjs = [];
    this.qCards = [];
    this.qSlots = [];
}

finishQuest() {
    this.clearQuestStage();
    const cx = this.qB.cx, cy = 540;

    // papan besar + headline lama memudar (overlay gelap qBase[0] tetap)
    const old = this.qBase.slice(1);
    this.tweens.add({ targets: old, alpha: 0, duration: 250, onComplete: () => old.forEach((o) => o.destroy()) });

    // teks akhir (diukur dulu untuk menentukan lebar papan)
    SFX.play("sparkle");
    const msg = this.add.text(cx, cy + 10, "Quest complete!", {
        fontFamily: "King", fontSize: "40px", color: "#09600d"
    }).setOrigin(0.5).setDepth(450);

    // reward: tampil kalau DEPS.reward() mengembalikan angka poin
    const rw = [];

    // papan kecil: lebar mengikuti teks
    const bw = msg.width + 150, bh = rw.length ? 220 : 170;
    const left = cx - bw / 2, top = cy - bh / 2, s = 56;
    const mw = bw - s * 2, mh = bh - s * 2;
    const small = [];
    const keys = ["board_upperleft", "board_middleup", "board_upperright", "board_middleleft", "board_middle",
        "board_middleright", "board_lowerleft", "board_middledown", "board_lowerright"];
    if (keys.every((k) => this.textures.exists(k))) {
        const x1 = left + s / 2, x3 = left + bw - s / 2, y1 = top + s / 2, y3 = top + bh - s / 2;
        const put = (k, x, y, w, h) => small.push(this.add.image(x, y, k).setDisplaySize(w, h).setDepth(440));
        put("board_upperleft", x1, y1, s, s);   put("board_middleup", cx, y1, mw, s);   put("board_upperright", x3, y1, s, s);
        put("board_middleleft", x1, cy, s, mh); put("board_middle", cx, cy, mw, mh);    put("board_middleright", x3, cy, s, mh);
        put("board_lowerleft", x1, y3, s, s);   put("board_middledown", cx, y3, mw, s); put("board_lowerright", x3, y3, s, s);
    } else {
        const g = this.add.graphics().setDepth(440);
        g.fillStyle(0xf5e6c8, 1).fillRoundedRect(left, top, bw, bh, 16);
        g.lineStyle(4, 0x8d6e63, 1).strokeRoundedRect(left, top, bw, bh, 16);
        small.push(g);
    }

    // headline sempit, mengikuti teks judul
    const ttl = this.add.text(cx, top - 5, "Quest: 2", {
        fontFamily: "Kronika", fontSize: "30px", color: "#4D1A13"
    }).setOrigin(0.5).setDepth(443);
    small.push(ttl);
    if (["headlineLeft", "headlineMiddle", "headlineRight"].every((k) => this.textures.exists(k))) {
        const sc = 0.2, sw = 512 * sc, hh = 392 * sc, mid = ttl.width + 20;
        const sx = cx - (sw * 2 + mid) / 2;
        small.push(this.add.image(sx + sw / 2, top, "headlineLeft").setDisplaySize(sw, hh).setDepth(442));
        small.push(this.add.image(sx + sw + mid / 2, top, "headlineMiddle").setDisplaySize(mid, hh).setDepth(442));
        small.push(this.add.image(sx + sw + mid + sw / 2, top, "headlineRight").setDisplaySize(sw, hh).setDepth(442));
    }

    // semua muncul perlahan setelah papan lama hilang
    const all = [...small, msg, ...rw];
    all.forEach((o) => o.setAlpha(0));
    this.tweens.add({ targets: all, alpha: 1, duration: 350, delay: 250 });
    this.time.delayedCall(450, () => {
        BUS_QUEST_ZONES.forEach((z, i) => {
            const col = parseInt(z.color.slice(1), 16);
            this.time.delayedCall(i * 120, () => this.questBurst(cx - 1.5 * 90 + i * 90, cy + 12, col, 10));
        });
    });

    let evs = null;
try { evs = DEPS.computeReward(["busSort1", "busSort2", "busSort3"], 0); } catch (e) { console.error("reward gagal:", e); }
// hadiah sudah tersimpan: tandai quest selesai SEKARANG, supaya refresh saat banner tidak memberi hadiah dua kali
DEPS.saveSession({ phase: "quest_done", dialogueIndex: 0 });
this.fxQ = evs || [];
this.time.delayedCall(1500, () => this.runFx());   // banner muncul setelah papan tampil

this.afterFx(() => {
        this.tweens.add({
            targets: [...all, this.qBase[0]], alpha: 0, duration: 400,
            onComplete: () => {
                all.forEach((o) => o.destroy());
                this.qBase.forEach((o) => o.destroy());
                this.qBase = [];
                DEPS.saveSession({ phase: "quest_done", dialogueIndex: 0 });
                this.startFarm();   // diganti startFarm() nanti
            }
        });
    });
}

// ===== SCENE 3: sawah + kendaraan =====
startFarm() {
    const cam = this.cameras.main;
    cam.fadeOut(500);
    cam.once("camerafadeoutcomplete", () => {
        // bersihkan semua isi scene bangku/jalan
        this.tweens.killAll();
        this.children.removeAll(true);
        this.onNext = null;

        DEPS.saveSession({ phase: "farm", dialogueIndex: 0 });

        // latar sawah (4 frame, 2048x1152 diskalakan ke 1920x1080)
        if (!this.anims.exists("bus_sawah_loop")) {
            this.anims.create({
                key: "bus_sawah_loop",
                frames: this.anims.generateFrameNumbers("bus_sawah", { start: 0, end: 3 }),
                frameRate: 4, repeat: -1
            });
        }
        this.add.sprite(960, 540, "bus_sawah", 0).setDisplaySize(1920, 1080).setDepth(0).play("bus_sawah_loop");

        // kendaraan: tiap satu menyeberang dari kiri ke kanan
        let finished = 0;
        SFX.stopLoop("engine", 600);
        BUS_FARM.forEach((v) => {
            const kind = v.key.replace("bus_", "").replace("bis", "bus");
            this.time.delayedCall(v.delay, () => SFX.play("vehicle", { dur: v.dur / 1000, kind }));
            const animKey = v.key + "_move";
            if (!this.anims.exists(animKey)) {
                this.anims.create({
                    key: animKey,
                    frames: this.anims.generateFrameNumbers(v.key, { start: 0, end: 1 }),
                    frameRate: 4, repeat: -1
                });
            }
            const w = v.fw * v.scale;
            const s = this.add.sprite(-w, v.y, v.key, 0)
                .setOrigin(0.5, 1).setScale(v.scale).setDepth(v.depth).play(animKey);

            this.tweens.add({
                targets: s, x: 1920 + w, duration: v.dur, delay: v.delay, ease: "Linear",
                onComplete: () => {
                    s.destroy();
                    finished++;
                    if (finished >= BUS_FARM.length) this.endFarm();
                }
            });
            // getaran kecil seperti kendaraan berjalan
            this.tweens.add({
                targets: s, y: v.y - 4, duration: 140 + Math.random() * 60,
                delay: v.delay, yoyo: true, repeat: -1, ease: "Sine.easeInOut"
            });
        });
DEPS.settings(this);
        cam.fadeIn(500);
    });
}

endFarm() {
    DEPS.saveSession({ phase: "farm_done", dialogueIndex: 0 });
    try { DEPS.saveCheckpoint(5, { character: this.who }); }
    catch (e) { console.error("saveCheckpointMax gagal:", e); }
    this.cameras.main.fadeOut(600);
    this.cameras.main.once("camerafadeoutcomplete", () => {
        saveGameSession("camp", { phase: "intro", dialogueIndex: 0 });
        this.scene.start("Camp", { who: this.who });
    });
}

}

// SEMENTARA untuk uji: "farm" = langsung ke sawah, null = alur normal
const BUS_DEV_START = null;

    window.BusScene = BusScene;
    console.log("BusScene terpasang");
})();
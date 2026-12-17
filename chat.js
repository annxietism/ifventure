// ===== PLAYER DATA (XP, poin) =====
const PLAYER_CFG = { key: "ifventure_player" };
const CHAT_CP = 4;   // checkpoint akhir segmen chat

// ===== PENGATURAN HADIAH =====
const REWARD = {
    segment: "rumah1",       // penanda segmen, supaya hadiah tidak diberikan dua kali
    debugRepeat: false,      // true saat testing (hadiah boleh berulang). Ubah ke false saat rilis.
    maxLevel: 4,             // batas level chapter 1
    needs: [20, 45, 90, 140, 200],   // XP untuk naik dari Lv 1, 2, 3, ... (level 4 ke atas: placeholder)
    needStep: 60,            // tambahan per level kalau melewati daftar di atas
    levelRewards: {
        2: { points: 20, xp: 10 },
        3: { points: 22, xp: 12 },   // sementara (ilustrasi menyusul)
        4: { points: 25, xp: 15 },
        5: { illu: "illu_lv5" },
        6: { points: 30, xp: 20 }
    },
    quests: {
        write:    { xp: 5,  points: 5 },   // listening Sangga
        classify: { xp: 5,  points: 5 },   // tahap 1
        identify: { xp: 10, points: 8 },   // tahap 2
        busSort1: { xp: 5, points: 3 },
busSort2: { xp: 5, points: 3 },
busSort3: { xp: 5, points: 3 },
        camp1: { xp: 15, points: 9 },
                camp2: { xp: 20, points: 15 },
                camp2fail: { xp: 20, points: 0 },
        camp3: { xp: 20, points: 12 },     // tenda 3: cuci beras
        camp5: { xp: 30, points: 15 },     // tenda 5: tali dan pasak (tanpa potongan poin)
    },
    ui: {
        x: 960, y: 60,                      // posisi banner (tengah-atas)
        lav: 0xb497e8, lavDark: "#6a4fb3", lavBg: 0xf6f0ff, lavLine: 0xb39ddb, lavTrack: 0xe4d9f6,
        gold: "#8a5a00", goldMain: 0xf2c94c, goldBg: 0xfffbea, goldLine: 0xf0d27a,
        red: "#b71c1c", redMain: 0xe57373, redBg: 0xfff1f1, redLine: 0xf0b4b4,
        holdBar: 2600,      // lama banner XP bertahan setelah bar terisi (ms)
        holdFull: 1800,     // kalau bar penuh (sebelum pop-up level up)
        holdPoints: 2800,   // lama banner poin / pengurangan bertahan
        fillSpeed: 70,      // makin besar = bar terisi makin lambat (ms per XP)
        xpIconH: 25,        // tinggi gambar xp.png di banner XP (px)

        // Papan Level Up
        doneScale: 0.5,     // ukuran tombol Done (sama dengan papan info)
        levelHead: { h: 100, size: 48, minW: 450, dy: -10 },   // headline: tinggi, ukuran huruf, lebar minimum, geser teks
        box: {
            w: 210,         // lebar box reward (px)
            gap: 30,        // jarak antar box
            iconSize: 78,   // ukuran ikon di atas box
            iconDy: -25,    // geser ikon dari tengah box (minus = naik)
            textSize: 30,   // ukuran tulisan reward
            textDy: 50      // geser tulisan dari tengah box (plus = turun)
        }
    }
};

function xpForLevel(lv) {
    const n = REWARD.needs;
    return lv <= n.length ? n[lv - 1] : n[n.length - 1] + REWARD.needStep * (lv - n.length);
}

function loadPlayer() {
    try {
        const d = JSON.parse(localStorage.getItem(PLAYER_CFG.key));
        return { xp: 0, points: 0, illus: [], claimed: {}, ...(d || {}) };
    } catch (e) { return { xp: 0, points: 0, illus: [], claimed: {} }; }
}

function savePlayer(p) {
    try { localStorage.setItem(PLAYER_CFG.key, JSON.stringify(p)); } catch (e) {}
}

// XP disimpan sebagai total; level dan sisa XP (carry-over) diturunkan dari tabel
function getPlayerLevel(p) {
    let lv = 1, left = p.xp;
    while (lv < REWARD.maxLevel && left >= xpForLevel(lv)) { left -= xpForLevel(lv); lv++; }
    return { level: lv, current: Math.min(left, xpForLevel(lv)), need: xpForLevel(lv) };
}

function addXP(n) {
    const p = loadPlayer();
    const before = getPlayerLevel(p).level;
    p.xp += n;
    savePlayer(p);
    const info = getPlayerLevel(p);
    return { ...info, leveledUp: info.level > before };
}

function addPoints(n) {
    const p = loadPlayer();
    p.points += n;
    savePlayer(p);
    return p.points;
}

// Menghitung hadiah gabungan beberapa quest (dipanggil sekali saat quest ketiga selesai),
// menyimpannya, dan mengembalikan daftar event animasi.
function computeReward(kinds, wrong) {
    const p = loadPlayer();
    const todo = kinds.filter((k) => REWARD.debugRepeat || !p.claimed[REWARD.segment + ":" + k]);
    if (!todo.length) return null;

    let baseXp = 0, basePts = 0;
    todo.forEach((k) => { baseXp += REWARD.quests[k].xp; basePts += REWARD.quests[k].points; });

    const events = [];
    const st = getPlayerLevel(p);
    let lv = st.level, cur = st.current;
    let pending = baseXp, totalXp = baseXp, levelPts = 0;

    while (pending > 0) {
        const need = xpForLevel(lv);
        const room = need - cur;
        if (lv >= REWARD.maxLevel || pending < room) {
            events.push({ type: "bar", level: lv, from: cur, to: Math.min(cur + pending, need), need: need, label: "+" + pending });
            pending = 0;
        } else {
            events.push({ type: "bar", level: lv, from: cur, to: need, need: need, label: "+" + pending });
            pending -= room;
            lv++;
            const rw = REWARD.levelRewards[lv] || {};
            events.push({ type: "levelup", level: lv, reward: rw });
            levelPts += rw.points || 0;
            if (rw.illu && !p.illus.includes(rw.illu)) p.illus.push(rw.illu);
            pending += rw.xp || 0;
            totalXp += rw.xp || 0;
            cur = 0;
        }
    }

    // Poin: tambah penuh dulu, pengurangan (khusus identifikasi) sebagai banner terpisah.
    // Pengurangan dibatasi sebesar poin quest identifikasi, jadi saldo tidak turun di bawah saldo awal.
    const gain = basePts + levelPts;
    const before = p.points;
    const deduct = todo.includes("identify")
        ? Math.min(REWARD.quests.identify.points, (wrong || 0) * QUEST.penalty)
        : 0;
    if (gain > 0) events.push({ type: "points", from: before, to: before + gain, label: "+" + gain });
    if (deduct > 0) events.push({ type: "deduct", from: before + gain, to: before + gain - deduct, label: "-" + deduct, wrong: wrong });

    p.xp += totalXp;
    p.points = before + gain - deduct;
    todo.forEach((k) => { p.claimed[REWARD.segment + ":" + k] = true; });
    savePlayer(p);
    return events;
}

// ===== ZOOM KE WAJAH (dipanggil dari RumahScene) =====
function zoomToFace(scene, charKey, onDone) {
    const z = RUMAH.zoom[charKey];
    const cam = scene.cameras.main;
    const d = RUMAH.zoom.duration;
    const cx = z.faceX + (0.5 - RUMAH.zoom.screenX) * 1920 / z.zoom;
    SFX.play("whoosh");
    cam.pan(cx, z.faceY, d, "Sine.easeInOut");
    cam.zoomTo(z.zoom, d, "Sine.easeInOut", false, (c, p) => {
        if (p === 1 && onDone) onDone();
    });
}

// ===== PENGATURAN CHAT =====
const CHAT = {
    panel: { x: 1190, y: 70, w: 520, h: 940 },
    radius: 44,
    frameW: 20,
    headerH: 96,
    rowH: 112,
    maxBubbleW: 330,
    font: "King",
    size: 22,
    avatarEvery: false,
    overlay: { fromX: 600, alpha: 0.85 },
    crop: { zoom: 0.55, top: 0.02 },
    c: {
        header: 0x008069, inboxBg: 0xffffff, chatBg: 0xefeae2,
        row: 0xffffff, rowHover: 0xf0f2f5, line: 0xe9edef,
        inBubble: 0xffffff, outBubble: 0xd9fdd3,
        text: "#111b21", sub: "#667781",
        badge: 0x25d366, pin: 0x667781, frame: 0x111111
    }
};

const AVATAR_COLORS = [0x7e57c2, 0x26a69a, 0xef6c00, 0x42a5f5, 0xec407a, 0x8d6e63, 0x66bb6a];
function avatarColor(name) {
    let h = 0;
    for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
    return AVATAR_COLORS[h % AVATAR_COLORS.length];
}

const PORTRAITS = {
    "Ibuk": "ibuPortrait", "Kak Rani": "raniPortrait", "Kak Yudhis": "yudhisPortrait",
    "Kandi": "kandiPortrait", "Juna": "junaPortrait"
};

const PORTRAIT_BG = {
    "Ibuk": 0xf4a261, "Kak Rani": 0x90caf9, "Kak Yudhis": 0xa5d6a7,
    "Kandi": 0xf48fb1, "Juna": 0x80cbc4
};

function circleTexture(scene, name, srcKey) {
    const key = "circ_" + name;
    if (scene.textures.exists(key)) return key;
    const SIZE = 128;
    const src = scene.textures.get(srcKey).getSourceImage();
    const tex = scene.textures.createCanvas(key, SIZE, SIZE);
    const ctx = tex.getContext();
    ctx.beginPath();
    ctx.arc(SIZE / 2, SIZE / 2, SIZE / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.fillStyle = "#" + (PORTRAIT_BG[name] || avatarColor(name)).toString(16).padStart(6, "0");
    ctx.fillRect(0, 0, SIZE, SIZE);
    const side = Math.min(src.width, src.height) * CHAT.crop.zoom;
    const sx = (src.width - side) / 2;
    const sy = src.height * CHAT.crop.top;
    ctx.drawImage(src, sx, sy, side, side, 0, 0, SIZE, SIZE);
    tex.refresh();
    return key;
}

function unreadCount(chat) {
    let i = chat.msgs.length - 1;
    if (chat.msgs[i].me) i--;
    let n = 0;
    while (i >= 0 && !chat.msgs[i].me) { n++; i--; }
    return n;
}

// ===== ISI CHAT =====
function buildChats(who) {
    const name = who === "kandi" ? "Kandi" : "Juna";
    const nick = who === "kandi" ? "Ndi" : "Jun";
    const partner = who === "kandi" ? "Juna" : "Kandi";
    const im = (f, t, o) => ({ f, t, ...o });
    const me = (t, o) => ({ me: true, t, ...o });

    return [
        { id: "ibuk", name: "Ibuk", pin: true, group: false, msgs: [
            im("Ibuk", "Have you eaten yet, " + name + "?"),
            me("Not yet, why mom?"),
            im("Ibuk", "Nothing, just asking."),
            im("Ibuk", "If you haven't eaten yet, we'll order something tonight."),
            me("Wo ya boleh wong ditawarin XD")
        ]},
        { id: "sangga", name: "Sangga Rajawali", pin: true, group: true, msgs: [
            im("Rama", "What time do we have to be at school tomorrow?"),
            im("Sesil", "At 6, Rama"),
            im("Rama", "Okay, thanks Cil"),
            im("Kak Yudhis", "Don't forget to double-check your stuff, so you don't cause trouble for everyone up there."),
            im("Kak Yudhis", "You're all grown up, we can't watch over you 24/7"),
            im("Kak Rani", "The weather's been all over the place, I suggest for you all to bring a disposable raincoat just in case"),
            im(partner, "Wait, I forgot to buy one.."),
            im("Tari", "Voice note", { vn: true }),
            im("Pandu", "Yeah, before it gets any darker"),
            me("If I were you, I would buy it right now, too.")
        ]},
        { id: "darma", name: "Darma", pin: false, group: false, msgs: [
            me("Darma, I already finished parts 1-3"),
            me("I made the file too, I'll send it in a bit"),
            me("I'll be slow to reply for the next few days, just so you know :D"),
            im("Darma", "Okay, " + nick + ". Thanks!"),
            im("Darma", "Hope your event goes smoothlyy"),
            im("Darma", "Take care"),
            me("Thanks!")
        ]},
        { id: "ningsih", name: "Ningsih", pin: false, group: false, msgs: [
            im("Ningsih", name),
            im("Ningsih", "Can I ask you a favor?"),
            me("What is it?"),
            im("Ningsih", "I got picked to be the flag raiser this coming Monday."),
            im("Ningsih", "If I didn't have a family event, I could totally do it myself."),
            im("Ningsih", "Can you fill in for me?"),
            me("Ah.. sorry Ning, I'm leaving for scout tomorrow, and I probably won't be back by Monday.")
        ]},
        { id: "elqi", name: "Elqi", pin: false, group: false, msgs: [
            me("Found it yet?"),
            im("Elqi", "Not yet, I think I'll just buy one after this"),
            me("Want to borrow mine?"),
            im("Elqi", "WAIT, why didn't you tell me earlier that you had two? -_-"),
            me("Hehe"),
            im("Elqi", "Okay then, lend me yours"),
            me("Aye-aye"),
            im("Elqi", "You know? If I'm in a tough spot, you're always the one who saves me"),
            im("Elqi", "My guardian ;)"),
            me("That's honorable :v anyway, I have the neckerchief but the yellow ring. Wanna use the green one? LOL")
        ]}
    ];
}

// ===== PENGATURAN BALASAN (TTR) =====
const TTR_IDS = ["ibuk", "darma", "ningsih", "elqi"];
const TTR = { speed: 55, composerH: 84, hint: "tap for reply", idle: "Type a message" };

const SANGGA_ANSWER = "If I were you, I would buy it right now";

const TIPS = {
    x: 660, w: 470, hold: 10000,
    listen: "This is a listening session.\nTap play on Tari's voice note and listen carefully. You'll need to write down what you hear.",
    read: "Nice! Now read all the messages in every chat.\nOpen each one, and pay attention to how people talk."
};

// ===== TOKEN TERJEMAHAN (adapter sementara, ganti dengan sistem token aslimu) =====
// perDay: 900 hanya untuk testing. Untuk rilis, ubah jadi 3 (atau jumlah harianmu).
const TOK = { perDay: 900, keyTokens: "ifventure_chat_tokens", keyUnlocked: "ifventure_unlocked_chats" };

function getTokens() {
    return getTranslationTokenData().balance;
}
function spendToken() {
    return spendTranslationToken();
}
function loadUnlockedChats() {
    try { return new Set(JSON.parse(localStorage.getItem(TOK.keyUnlocked)) || []); } catch (e) { return new Set(); }
}
function saveUnlockedChats(set) {
    try { localStorage.setItem(TOK.keyUnlocked, JSON.stringify([...set])); } catch (e) {}
}

// ===== NASKAH INDONESIA =====
// Urutan harus sama persis dengan pesan di buildChats (indeks 0, 1, 2, ...).
// "" = belum diisi, null = sengaja tidak diterjemahkan.
const TRANS = {
    ibuk: [
        "Sudah makan belum, {name}?",
        "Belum, kenapa Buk?",
        "Gak papa",
        "Kalo kamu belum makan, nanti malem kita pesen aja",
        null
    ],
    sangga: [
        "Besok harus di sekolah jam berapa?",
        "Jam 6, Rama",
        "Ok makasih cil",
        "Jangan lupa di cek lagi barang kalian, jangan ngerepotin di sana nanti.",
        "Kalian udah gede, kita gabisa mantau 24 jam",
        "Musim lagi ga nentu, jadi aku saranin bawa jas hujan sekali pakai buat jaga-jaga.",
        "Loh, aku lupa belom beli..",
        "Kalau aku jadi kamu, aku bakal beli sekarang juga",
        "Iya, keburu makin malem",
        "Kalau aku jadi kamu, aku juga bakal beli sekarang."
    ],
    darma: [
        "Aku udah kerjain yang bagian 1-3 ya, Dar.",
        "Filenya juga udah aku bikin, bentar lagi aku kirim.",
        "Beberapa hari ke depan aku bakal slowrespon soalnya :D",
        "Oke, {nick}. Makasih yaa.",
        "Semoga kegiatan kamu lancarr",
        "Tiati",
        "Makasih!"
    ],
    ningsih: [
        "{name}",
        "Boleh minta tolong gak?",
        "Apa tuh?",
        "Senin besok aku disuruh jadi pengibar bendera.",
        "Kalo aja aku gak ada acara keluarga, aku sih bisa-bisa aja sebenernya.",
        "Kamu bisa gantiin gak?",
        "Yah, maaf Ning, aku besok berangkat kemah, dan kayanya hari senin belum balik."
    ],
    elqi: [
        "Udah ketemu belum?",
        "Belum, kayanya mau beli aja abis ini.",
        "Apa mau pinjem punyaku?",
        "LAH, kenapa ga bilang dari tadi kalo punya dua -_-",
        "Hehe",
        "Boleh deh, pinjemin punyamu.",
        "Siap, laksanakan!",
        "Tau gak? Kalo aku lagi susah, kamu emang selalu jadi penyelamat",
        "Malaikatku ;)",
        "Sebuah kehormatan :v aku ada hasduknya doang tapi ring kuningnya gak ada. Mau gak pake yang warna ijo? WKWK"
    ]
};

// ===== PENGATURAN QUEST =====
// order/answers: chat yang mengandung conditional beserta tipenya. Darma sengaja tidak ada (jebakan).
const QUEST = {
    x: 300, w: 640,          // posisi dan lebar papan (ponsel mulai di x 1190)
    border: 56,              // ukuran sudut papan di layar (px). Semua potongan board diskalakan dari angka ini
    margin: 22,              // jarak teks dari bingkai papan
    size: 26,                // ukuran teks
    title: "Quest: 1",       // tulisan di headline
    titleFont: "Kronika", titleSize: 32,
    titleDy: -8,             // geser tulisan headline: minus = naik
    minH: 240,               // tinggi minimum papan (supaya potongan board tidak terjepit saat isinya sedikit)
    dim: { left: 0.7, right: 0.2, ms: 500 },   // gelapkan layar saat papan muncul (alpha kiri, kanan, durasi)
    ink: "#3e2a14", red: "#c62828", green: "#2e7d32", btnInk: "#3e2a14", headInk: "#3e2a14",
    order: ["ibuk", "sangga", "ningsih", "elqi"],
    answers: { ibuk: 1, sangga: 2, ningsih: 2, elqi: 0 },
    maxTries: 2,             // batas menjawab per chat; lebih dari itu lanjut ke chat berikutnya
    penalty: 2,              // pengurang poin per jawaban salah (XP tidak berkurang)
    intro: "Excellent! Now that you have read the entire message, it's time to test your basic understanding of Conditional Sentences.",
    pickQ: "Which chats contain conditional sentences?",
    pickHint: "Tap a chat in the list to pick it. Tap again to remove it.",
    pickMiss: "You haven't found all the conditional chats yet.",
    typeQ: (name, n, total) => "What types of conditional sentences are used in the " + name + "'s chat? (" + n + "/" + total + ")",
    typeHint: "Answer with a number: 0, 1, 2 or 3.",
    right: "Correct!",
    wrongTry: "Not quite. Try once more.",
    wrongLast: (t) => "Not quite. The answer is Type " + t + ".",
    doneText: "Quest complete!"
};

// ===== SCENE CHAT (overlay di atas RumahScene) =====
class ChatScene extends Phaser.Scene {
    constructor() { super({ key: "Chat" }); }

    init(data) { this.who = (data && data.who) || "kandi"; }

    preload() {
        if (!this.textures.exists("point")) this.load.image("point", "assets/ui/point.png");
        if (!this.textures.exists("xp_icon")) this.load.image("xp_icon", "assets/ui/xp.png");
        if (!this.textures.exists("box_point")) this.load.image("box_point", "assets/ui/box_point.png");
        if (!this.textures.exists("box_xp")) this.load.image("box_xp", "assets/ui/box_xp.png");
        this.load.audio("vn_tari", "assets/chat/vn_tari.mp3");
        this.load.image("qhead_left", "assets/ui/headlines/headline_left.png");
        this.load.image("qhead_middle", "assets/ui/headlines/headline_middle.png");
        this.load.image("qhead_right", "assets/ui/headlines/headline_right.png");
    }

    create() {
        this.chats = buildChats(this.who);
        this.read = new Set();
        this.sent = new Set();
        this.scroller = null;
        this.cv = null;
        this.sanggaStage = 0;   // 0 = VN belum selesai, 1 = menunggu jawaban, 2 = terkirim
        this.dom = null;
        this.translated = loadUnlockedChats();
        this.tipShown = {};
        this.tip = null;
        this.questFired = false;
        this.quest = null;
        this.qObjs = [];
        this.rowRefs = {};
        this.qFx = [];
        this.questDim = null;
        this.fxQ = [];
        this.fxBusy = false;
        this.modal = false;
                // pulihkan sesi kalau halaman di-refresh di tengah chat
        this.finished = false;
        this.view = "inbox";
        const st = this.loadState();
        if (st) {
            this.read = new Set(st.read || []);
            this.sent = new Set(st.sent || []);
            this.sanggaStage = st.stage || 0;
            this.tipShown = st.tips || {};
            this.questFired = !!st.questFired;
            this.finished = !!st.done;
            this.view = st.view || "inbox";
            if (st.quest && !this.finished) {
                this.quest = { ...st.quest, msg: null, busy: false, fresh: true };
            }
        }
                this.events.once("shutdown", () => {
            this.stopVN();
            this.removeInput();
            this.registry.events.off("changedata-modalOpen", this.onModalChange, this);
        });

        this.buildOverlay();
        this.root = this.add.container(0, 0).setDepth(10);
        const frame = this.buildFrame();   // kembalikan seperti semula
this.frameG = frame;               // TAMBAH baris ini

        this.root.setAlpha(0);
frame.setAlpha(0);
if (st) {
    this.root.setAlpha(1);
    frame.setAlpha(1);
} else {
    this.events.once("showPhone", () => {
        SFX.play("notif");
        this.tweens.add({ targets: [this.root, frame], alpha: 1, duration: 400 });
    });
}

        this.input.on("wheel", (p, o, dx, dy) => { if (this.scroller && !this.modal) this.scroller(-dy); });
        this.input.on("pointermove", (p) => {
            if (p.isDown && this.scroller && !this.modal) this.scroller(p.y - p.prevPosition.y);
        });

                // ikon setting: sembunyikan milik RumahScene (kameranya sedang zoom), pakai milik Chat
        const rm = this.scene.get("Rumah");
        if (rm) rm.children.list.forEach((o) => {
            if (o.texture && o.texture.key === "home") { o.setVisible(false); o.disableInteractive(); }
        });

        createSettingsMenu(this, {
            needsWarning: () => (loadGameSave().checkpoint?.cp ?? 0) < CHAT_CP,
            onLeave: () => this.scene.stop("Rumah")
        });
        this.registry.events.on("changedata-modalOpen", this.onModalChange, this);

        const resumeChat = this.view !== "inbox" && !this.quest
            ? this.chats.find((c) => c.id === this.view) : null;
        if (resumeChat) this.showChat(resumeChat); else this.showInbox();
    }

        // ===== SIMPAN / PULIHKAN SESI CHAT =====
    saveState(view) {
    if (view !== undefined) this.view = view;

    const q = this.quest;

    const chatData = {
        read: [...this.read],
        sent: [...this.sent],
        stage: this.sanggaStage,
        tips: this.tipShown,
        questFired: this.questFired,
        done: this.finished,
        view: this.view || "inbox",
        quest: q && q.stage !== "done"
            ? {
                stage: q.stage,
                picks: q.picks,
                idx: q.idx,
                tries: q.tries,
                wrong: q.wrong
            }
            : null
    };

    // Simpan untuk kebutuhan refresh browser
    saveGameSession("rumah", {
        phase: "chat",
        chat: chatData
    });

    // Simpan juga ke checkpoint setelah CP4 tercapai
    const checkpoint = loadGameSave().checkpoint;

    if (checkpoint?.stage === "chat" && checkpoint.cp >= CHAT_CP) {
        updateGameSave({
            checkpoint: {
                ...checkpoint,
                chat: chatData,
                savedAt: Date.now()
            }
        });
    }
}

    loadState() {
    const save = loadGameSave();
    const s = save.session;

    // Utamakan session untuk melanjutkan setelah refresh
    if (s && s.stage === "rumah" && s.phase === "chat" && s.chat) {
        return s.chat;
    }

    // Kalau session dihapus, pulihkan dari checkpoint
    const cp = save.checkpoint;

    if (cp?.stage === "chat" && cp.cp >= CHAT_CP && cp.chat) {
        return cp.chat;
    }

    return null;
}

        // dipanggil saat menu setting atau popup level dibuka/ditutup (registry "modalOpen")
    onModalChange(parent, value) {
        this.modal = !!value;
        this.placeInput();
    }

    isPending(chat) { return TTR_IDS.includes(chat.id) && !this.sent.has(chat.id); }
    visibleMsgs(chat) {
        if (chat.id === "sangga") {
            if (this.sanggaStage === 0) return chat.msgs.slice(0, -2);
            if (this.sanggaStage === 1) return chat.msgs.slice(0, -1);
            return chat.msgs;
        }
        return this.isPending(chat) ? chat.msgs.slice(0, -1) : chat.msgs;
    }

    buildOverlay() {
        const O = CHAT.overlay;
        const g = this.add.graphics().setDepth(5);
        g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, O.alpha, 0, O.alpha);
        g.fillRect(O.fromX, 0, 1920 - O.fromX, 1080);
        g.setAlpha(0);
this.overlayG = g;   // BARU
this.tweens.add({ targets: g, alpha: 1, duration: RUMAH.zoom.duration });
    }

    buildFrame() {
        const P = CHAT.panel, F = CHAT.frameW, R = CHAT.radius;
        const g = this.add.graphics().setDepth(20);

        g.fillStyle(0x2a2a2a, 1);
        g.fillRoundedRect(P.x + P.w + F - 6, P.y + 170, 8, 100, 4);
        g.fillRoundedRect(P.x + P.w + F - 6, P.y + 290, 8, 100, 4);
        g.fillRoundedRect(P.x - F - 2, P.y + 220, 8, 70, 4);

        g.lineStyle(F, CHAT.c.frame, 1);
        g.strokeRoundedRect(P.x - F / 2, P.y - F / 2, P.w + F, P.h + F, R + F / 2);
        g.lineStyle(3, 0x4a4a4a, 1);
        g.strokeRoundedRect(P.x - F, P.y - F, P.w + 2 * F, P.h + 2 * F, R + F);

        g.fillStyle(0x000000, 1).fillCircle(P.x + P.w / 2, P.y + 20, 9);
        g.fillStyle(0x1b2a4a, 1).fillCircle(P.x + P.w / 2, P.y + 20, 4);
        return g;
    }

    clearView() {
        this.clearQuestCard();
        this.hideTip();
        this.stopVN();
        this.removeInput();
        this.scroller = null;
        if (this.typeEvent) { this.typeEvent.remove(false); this.typeEvent = null; }
        if (this.hintTween) { this.hintTween.stop(); this.hintTween = null; }
        if (this.cv) { this.tweens.killTweensOf(this.cv.msgs); this.cv = null; }
        if (this.maskG) { this.maskG.destroy(); this.maskG = null; }
        this.tweens.killTweensOf(this.root.list.slice());
        this.root.removeAll(true);
    }

    avatar(parent, x, y, name, r) {
        const src = PORTRAITS[name];
        if (src && this.textures.exists(src)) {
            const img = this.add.image(x, y, circleTexture(this, name, src)).setDisplaySize(r * 2, r * 2);
            parent.add(img);
            return;
        }
        const g = this.add.graphics();
        g.fillStyle(avatarColor(name), 1).fillCircle(x, y, r);
        const t = this.add.text(x, y, name.replace("Kak ", "").charAt(0).toUpperCase(), {
            fontFamily: CHAT.font, fontSize: Math.round(r * 1.1) + "px", color: "#ffffff"
        }).setOrigin(0.5);
        parent.add([g, t]);
    }

    drawPin(parent, x, y, s, color) {
        const g = this.add.graphics({ x, y });
        g.fillStyle(color, 1);
        g.fillRoundedRect(-s * 0.32, -s * 0.5, s * 0.64, s * 0.14, s * 0.05);
        g.fillRect(-s * 0.13, -s * 0.38, s * 0.26, s * 0.3);
        g.fillRoundedRect(-s * 0.32, -s * 0.1, s * 0.64, s * 0.16, s * 0.05);
        g.lineStyle(s * 0.09, color, 1).lineBetween(0, s * 0.06, 0, s * 0.5);
        g.setRotation(Phaser.Math.DegToRad(45));
        parent.add(g);
    }

    drawMic(parent, x, y, s, color) {
        const g = this.add.graphics({ x, y });
        g.fillStyle(color, 1);
        g.fillRoundedRect(-s * 0.16, -s * 0.5, s * 0.32, s * 0.55, s * 0.16);
        g.lineStyle(s * 0.09, color, 1);
        g.beginPath();
        g.arc(0, -s * 0.05, s * 0.28, 0, Math.PI, false);
        g.strokePath();
        g.lineBetween(0, s * 0.23, 0, s * 0.42);
        g.lineBetween(-s * 0.15, s * 0.42, s * 0.15, s * 0.42);
        parent.add(g);
    }

    // ===== POPUP PETUNJUK =====
    showTip(text) {
        this.hideTip();
        const T = TIPS;
        const txt = this.add.text(24, 20, text, {
            fontFamily: CHAT.font, fontSize: "24px", color: "#ffffff",
            wordWrap: { width: T.w - 48 }, lineSpacing: 6
        });
        const close = this.add.text(24, txt.height + 34, "tap to close", {
            fontFamily: CHAT.font, fontSize: "18px", color: "#b0bec5"
        });
        const h = txt.height + 80;
        const y = 540 - h / 2;

        const bg = this.add.graphics();
        bg.fillStyle(0x000000, 0.55).fillRoundedRect(0, 0, T.w, h, 20);
        bg.lineStyle(2, 0xffffff, 0.35).strokeRoundedRect(0, 0, T.w, h, 20);

        const c = this.add.container(T.x, y, [bg, txt, close]).setDepth(30).setAlpha(0);
        const zone = this.add.zone(T.x + T.w / 2, y + h / 2, T.w, h)
            .setDepth(31).setInteractive({ useHandCursor: true });
        zone.once("pointerup", () => this.hideTip());

        this.tweens.add({ targets: c, alpha: 1, duration: 400 });
        const timer = this.time.delayedCall(T.hold, () => this.hideTip());
        this.tip = { c, zone, timer };
    }

    // efek tombol: scale (container) atau alpha (graphics/teks) saat hover, tekan, lepas
    fx(zone, target, useScale) {
        const to = (props) => {
            this.tweens.killTweensOf(target);
            this.tweens.add({ targets: target, duration: 90, ...props });
        };
        zone.on("pointerover", () => to(useScale ? { scale: 1.06 } : { alpha: 0.8 }));
        zone.on("pointerout", () => to(useScale ? { scale: 1 } : { alpha: 1 }));
        zone.on("pointerdown", () => to(useScale ? { scale: 0.93 } : { alpha: 0.55 }));
        zone.on("pointerup", () => to(useScale ? { scale: 1.06 } : { alpha: 0.8 }));
    }

    hideTip() {
        const t = this.tip;
        if (!t) return;
        this.tip = null;
        t.timer.remove(false);
        t.zone.destroy();
        this.tweens.add({ targets: t.c, alpha: 0, duration: 300, onComplete: () => t.c.destroy() });
    }

    checkAllRead() {
        if (this.questFired || this.sanggaStage < 2) return false;
        if (!this.chats.every((c) => this.read.has(c.id))) return false;
        this.questFired = true;
        this.time.delayedCall(600, () => this.onAllRead());
        return true;
    }

    onAllRead() {
        this.events.emit("allRead");
        this.tipShown.read = true;   // popup "baca semua" tidak perlu lagi
        this.quest = { stage: "pick", picks: [], idx: 0, tries: 0, wrong: 0, msg: null, busy: false, fresh: true };
        if (!this.cv) this.renderQuest();
    }

    onQuestDone() {
    const q = this.quest;
    this.events.emit("questDone", { wrong: q.wrong, deduct: q.wrong * QUEST.penalty });
    this.finished = true;
    try { saveCheckpointMax("chat", 4, { character: this.registry.get("selectedCharacter") }); }
    catch (e) { console.error("saveCheckpointMax gagal:", e); }

    this.afterRewards(() => {
        if (this.quest !== q) return;
        this.quest = null;
        this.clearQuestCard();
        this.hideQuestDim();
        this.exitToRumah();
    });

    try { this.giveReward("identify", { wrong: q.wrong }); }
    catch (e) { console.error("giveReward gagal:", e); }
    this.saveState();
}

afterRewards(fn) {
    let called = false;
    const go = () => {
        if (called) return;
        called = true;
        poll.remove(false);
        safety.remove(false);
        this.time.delayedCall(600, fn);
    };
    // mulai mengecek setelah 1,5 detik (giveReward baru memulai banner di 400 ms),
    // lalu cek tiap 300 ms: selesai kalau tidak ada banner berjalan dan antrean kosong
    const poll = this.time.addEvent({
        delay: 300,
        startAt: -1200,
        loop: true,
        callback: () => {
            if (!this.fxBusy && this.fxQ.length === 0) go();
        }
    });
    const safety = this.time.delayedCall(30000, go);   // pengaman
}

exitToRumah() {
    console.log("exitToRumah");
    this.hideTip();
    this.removeInput();
    const FADE = 700;
    const targets = [this.root, this.frameG, this.overlayG].filter(Boolean);
    this.tweens.add({ targets, alpha: 0, duration: FADE, ease: "Sine.easeInOut" });
    this.time.delayedCall(FADE, () => {
        console.log("emit chatExit");
        this.events.emit("chatExit", { duration: RUMAH.zoom.duration });
    });
}

    // ===== QUEST =====
    // baris inbox: biasa membuka chat, saat quest menjadi pilihan jawaban (chat terkunci)
    onRowTap(chat) {
        SFX.play("click");
        const q = this.quest;
        if (!q) { this.showChat(chat); return; }
        if (q.stage !== "pick" || q.busy) return;
        const i = q.picks.indexOf(chat.id);
        if (i >= 0) q.picks.splice(i, 1);
        else if (q.picks.length < QUEST.order.length) q.picks.push(chat.id);
        else return;
        q.msg = null;
        this.renderQuest();
        this.markPicks();
        const r = this.rowRefs[chat.id];
        if (r) this.tweens.add({ targets: r, alpha: 0.55, duration: 90, yoyo: true });
    }

    rowFill(id, hover) {
        const picked = this.quest && this.quest.picks && this.quest.picks.includes(id);
        if (picked) return hover ? 0xc8f0c0 : 0xd9fdd3;
        return hover ? CHAT.c.rowHover : CHAT.c.row;
    }

    markPicks() {
        Object.keys(this.rowRefs).forEach((id) => this.rowRefs[id].setFillStyle(this.rowFill(id, false)));
    }

    showQuestDim() {
        if (this.questDim) return;
        const D = QUEST.dim;
        const g = this.add.graphics().setDepth(6);
        g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, D.left, D.right, D.left, D.right);
        g.fillRect(0, 0, 1920, 1080);
        g.setAlpha(0);
        this.tweens.add({ targets: g, alpha: 1, duration: D.ms });
        this.questDim = g;
    }

    hideQuestDim() {
        const g = this.questDim;
        if (!g) return;
        this.questDim = null;
        this.tweens.add({ targets: g, alpha: 0, duration: QUEST.dim.ms, onComplete: () => g.destroy() });
    }

    clearQuestCard() {
        if (this.qFx && this.qFx.length) this.tweens.killTweensOf(this.qFx);
        this.qFx = [];
        (this.qObjs || []).forEach((o) => o.destroy());
        this.qObjs = [];
        this.removeInput();
    }

    // ukuran dan jarak papan, dihitung dari ukuran asli aset (diskalakan ke QUEST.border)
    boardInfo() {
        const keys = ["board_upperleft", "board_upperright", "board_lowerleft", "board_lowerright",
            "board_middle", "board_middleup", "board_middledown", "board_middleleft", "board_middleright"];
        const B = QUEST.border;
        if (!keys.every((k) => this.textures.exists(k))) return { ok: false, insetX: B, insetY: B };
        const src = (k) => this.textures.get(k).getSourceImage();
        const S = B / src("board_upperleft").width;
        const sz = (k) => ({ w: src(k).width * S, h: src(k).height * S });
        return {
            ok: true, sz,
            insetX: Math.max(sz("board_upperleft").w, sz("board_lowerleft").w, sz("board_middleleft").w, sz("board_middleright").w),
            insetY: Math.max(sz("board_upperleft").h, sz("board_upperright").h, sz("board_lowerleft").h,
                sz("board_middleup").h, sz("board_middledown").h)
        };
    }

    // papan dari 9 potongan aset board_*
    drawBoard(c, w, h, info) {
        const bc = this.add.container(0, 0);
        if (!info.ok) {
            const g = this.add.graphics();
            g.fillStyle(0xf5e6c8, 1).fillRoundedRect(0, 0, w, h, 20);
            g.lineStyle(4, 0x8d6e63, 1).strokeRoundedRect(0, 0, w, h, 20);
            bc.add(g);
            c.addAt(bc, 0);
            return;
        }
        const sz = info.sz;
        const put = (k, x, y, dw, dh) => bc.add(this.add.image(x, y, k).setOrigin(0, 0).setDisplaySize(dw, dh));
        const ul = sz("board_upperleft"), ur = sz("board_upperright");
        const ll = sz("board_lowerleft"), lr = sz("board_lowerright");
        const up = sz("board_middleup"), dn = sz("board_middledown");
        const lf = sz("board_middleleft"), rt = sz("board_middleright");
        put("board_middle", lf.w, up.h, w - lf.w - rt.w, h - up.h - dn.h);
        put("board_middleup", ul.w, 0, w - ul.w - ur.w, up.h);
        put("board_middledown", ll.w, h - dn.h, w - ll.w - lr.w, dn.h);
        put("board_middleleft", 0, ul.h, lf.w, h - ul.h - ll.h);
        put("board_middleright", w - rt.w, ur.h, rt.w, h - ur.h - lr.h);
        put("board_upperleft", 0, 0, ul.w, ul.h);
        put("board_upperright", w - ur.w, 0, ur.w, ur.h);
        put("board_lowerleft", 0, h - ll.h, ll.w, ll.h);
        put("board_lowerright", w - lr.w, h - lr.h, lr.w, lr.h);
        c.addAt(bc, 0);
    }

    // headline 3 bagian di tengah atas, tepat di garis tepi atas papan
    // opts (opsional): h = tinggi, size = ukuran huruf, minW = lebar minimum, dy = geser teks
    drawHeadline(c, W, title, opts = {}) {
        const H = opts.h || 68;
        const label = this.add.text(0, 0, title || QUEST.title, {
            fontFamily: QUEST.titleFont, fontSize: (opts.size || QUEST.titleSize) + "px", color: QUEST.headInk
        }).setOrigin(0.5);
        let w = Math.max(opts.minW || 280, label.width + 90);
        if (["qhead_left", "qhead_middle", "qhead_right"].every((k) => this.textures.exists(k))) {
            const L = this.textures.get("qhead_left").getSourceImage();
            const R = this.textures.get("qhead_right").getSourceImage();
            const lw = L.width * H / L.height, rw = R.width * H / R.height;
            w = Math.max(w, lw + rw + 40);
            const x = (W - w) / 2, y = -H / 2;
            c.add(this.add.image(x, y, "qhead_left").setOrigin(0, 0).setDisplaySize(lw, H));
            c.add(this.add.image(x + lw, y, "qhead_middle").setOrigin(0, 0).setDisplaySize(w - lw - rw, H));
            c.add(this.add.image(x + w - rw, y, "qhead_right").setOrigin(0, 0).setDisplaySize(rw, H));
        } else {
            const g = this.add.graphics();
            g.fillStyle(0xd7b98e, 1).fillRoundedRect((W - w) / 2, -H / 2, w, H, 16);
            g.lineStyle(3, 0x8d6e63, 1).strokeRoundedRect((W - w) / 2, -H / 2, w, H, 16);
            c.add(g);
        }
        label.setPosition(W / 2, opts.dy !== undefined ? opts.dy : QUEST.titleDy);
        c.add(label);
    }

    // tombol 3 bagian (btn_left/middle/right), dalam container supaya bisa diskalakan saat hover/tekan
    questBtn(c, zones, x, y, w, label, fn) {
        const H = 60;
        const bt = this.add.container(x + w / 2, y + H / 2);
        if (["btn_left", "btn_middle", "btn_right"].every((k) => this.textures.exists(k))) {
            const L = this.textures.get("btn_left").getSourceImage();
            const R = this.textures.get("btn_right").getSourceImage();
            const lw = L.width * H / L.height, rw = R.width * H / R.height;
            bt.add(this.add.image(-w / 2, -H / 2, "btn_left").setOrigin(0, 0).setDisplaySize(lw, H));
            bt.add(this.add.image(-w / 2 + lw, -H / 2, "btn_middle").setOrigin(0, 0).setDisplaySize(w - lw - rw, H));
            bt.add(this.add.image(w / 2 - rw, -H / 2, "btn_right").setOrigin(0, 0).setDisplaySize(rw, H));
        } else {
            const g = this.add.graphics();
            g.fillStyle(0xd7b98e, 1).fillRoundedRect(-w / 2, -H / 2, w, H, 14);
            g.lineStyle(3, 0x8d6e63, 1).strokeRoundedRect(-w / 2, -H / 2, w, H, 14);
            bt.add(g);
        }
        bt.add(this.add.text(0, 0, label, {
            fontFamily: CHAT.font, fontSize: "26px", color: QUEST.btnInk
        }).setOrigin(0.5));
        c.add(bt);
        zones.push({ x, y, w, h: H, fn, fx: bt });
    }

    renderQuest() {
        this.clearQuestCard();
        const q = this.quest;
        if (!q) return;
        this.saveState();
        const Q = QUEST, W = Q.w;
        const info = this.boardInfo();
        const padX = info.insetX + Q.margin, padY = info.insetY + Q.margin;
        const tw = W - padX * 2;
        const inkNum = parseInt(Q.ink.slice(1), 16);
        const c = this.add.container(Q.x, 0).setDepth(30);
        const zones = [];
        const txt = (x, y, s, size, color) => {
            const t = this.add.text(x, y, s, {
                fontFamily: CHAT.font, fontSize: size + "px", color,
                wordWrap: { width: tw - (x - padX) }, lineSpacing: 6
            });
            c.add(t);
            return t;
        };
        const msgLine = (y) => {
            if (!q.msg) return;
            const t = txt(padX, y, q.msg.t, Q.size - 2, q.msg.c);
            t.setAlpha(0);
            this.tweens.add({ targets: t, alpha: 1, duration: 200 });
        };
        const btnW = 220, btnX = (W - btnW) / 2, rowH = 48;

        let y = padY;
        let inputY = null;
        let doneTxt = null;

        if (q.stage === "pick") {
            y += txt(padX, y, Q.intro, Q.size, Q.ink).height + 18;
            y += txt(padX, y, Q.pickQ, Q.size, Q.ink).height + 14;
            for (let i = 0; i < Q.order.length; i++) {
                const chat = q.picks[i] ? this.chats.find((x) => x.id === q.picks[i]) : null;
                txt(padX, y, (i + 1) + ".", Q.size, Q.ink);
                if (chat) {
                    txt(padX + 44, y, chat.name, Q.size, Q.ink);
                    zones.push({
                        x: padX, y: y - 4, w: tw, h: rowH - 6,
                        fn: () => { q.picks.splice(i, 1); q.msg = null; this.renderQuest(); this.markPicks(); }
                    });
                }
                const ln = this.add.graphics();
                ln.lineStyle(2, inkNum, 0.5).lineBetween(padX + 40, y + 38, W - padX, y + 38);
                c.add(ln);
                y += rowH;
            }
            y += 6;
            y += txt(padX, y, Q.pickHint, 19, Q.ink).height + 8;
            msgLine(y);
            y += 64;
            this.questBtn(c, zones, btnX, y, btnW, "Check", () => this.checkPicks());
            y += 60;
        } else if (q.stage === "type") {
            const chat = this.chats.find((x) => x.id === Q.order[q.idx]);
            y += txt(padX, y, Q.typeQ(chat.name, q.idx + 1, Q.order.length), Q.size, Q.ink).height + 10;
            y += txt(padX, y, Q.typeHint, 19, Q.ink).height + 14;
            const g = this.add.graphics();
            g.fillStyle(0xfff8e1, 1).fillRoundedRect(padX, y, tw, 62, 14);
            g.lineStyle(3, inkNum, 0.8).strokeRoundedRect(padX, y, tw, 62, 14);
            c.add(g);
            inputY = y;
            y += 62 + 12;
            msgLine(y);
            y += 64;
            if (!q.busy) this.questBtn(c, zones, btnX, y, btnW, "Send", () => this.submitQuestType());
            y += 60;
        } else {
            doneTxt = txt(padX, y, Q.doneText, 32, Q.green);
            y += doneTxt.height;
        }

        const h = Math.max(y + padY, Q.minH);
        if (doneTxt) doneTxt.setAlign("center").setOrigin(0.5, 0.5).setPosition(W / 2, h / 2);
        this.drawBoard(c, W, h, info);
        this.drawHeadline(c, W);
        c.y = 540 - h / 2;

        const objs = [c];
        zones.forEach((z) => {
            const zone = this.add.zone(Q.x + z.x + z.w / 2, c.y + z.y + z.h / 2, z.w, z.h)
                .setDepth(31).setInteractive({ useHandCursor: true });
            if (z.fx) { this.fx(zone, z.fx, true); this.qFx.push(z.fx); }
            zone.on("pointerup", z.fn);
            objs.push(zone);
        });
        this.qObjs = objs;

        if (q.fresh) {
            SFX.play("boardDrop");
            q.fresh = false;
            c.setAlpha(0);
            this.tweens.add({ targets: c, alpha: 1, duration: QUEST.dim.ms });
            this.showQuestDim();
        }

        if (inputY !== null && !q.busy) {
            this.openQuestInput({ x: Q.x + padX, y: c.y + inputY, w: tw, h: 62, fs: Q.size });
        }
    }

    checkPicks() {
        const q = this.quest, ok = QUEST.order;
        const right = q.picks.length === ok.length && ok.every((id) => q.picks.includes(id));
        if (!right) {
            q.msg = { t: QUEST.pickMiss, c: QUEST.red };
            SFX.play("wrong");
            this.renderQuest();
            return;
        }
        q.stage = "type";
        SFX.play("correct");
        this.giveReward("classify", { coin: { x: QUEST.x + QUEST.w / 2, y: 400 } });
        q.idx = 0;
        q.tries = 0;
        q.msg = null;
        this.renderQuest();
    }

    openQuestInput(a) {
        const el = document.createElement("input");
        el.type = "text";
        el.autocomplete = "off";
        el.spellcheck = false;
        el.maxLength = 12;
        Object.assign(el.style, {
            position: "fixed", background: "transparent", border: "none", outline: "none",
            fontFamily: "King, sans-serif", color: "#3e2a14", zIndex: 10
        });
        el.addEventListener("keydown", (e) => { if (e.key === "Enter") this.submitQuestType(); });
        document.body.appendChild(el);
        // HP/tablet: layar zoom ke papan quest saat mengetik (lihat IFV_TYPE di main.js)
        if (window.IFV_TYPE) IFV_TYPE.bind(el, this, {
            zoom: () => this.answerRect && { x: this.answerRect.x - 40, y: this.answerRect.y - 200, w: this.answerRect.w + 80, h: 340 },
            place: () => this.placeInput()
        });
        this.dom = el;
        this.answerRect = a;
        this.scale.on("resize", this.placeInput, this);
        this.placeInput();
        el.focus();
    }

    // tampilkan pesan sebentar, lalu lanjut ke chat berikutnya
    questNext(delay) {
        const q = this.quest;
        q.busy = true;
        this.renderQuest();
        this.time.delayedCall(delay, () => {
            if (this.quest !== q) return;
            q.busy = false; q.tries = 0; q.msg = null; q.idx++;
            if (q.idx >= QUEST.order.length) {
                q.stage = "done";
                this.renderQuest();
                this.onQuestDone();
            } else {
                this.renderQuest();
            }
        });
    }

    submitQuestType() {
        const q = this.quest;
        if (!q || q.stage !== "type" || q.busy || !this.dom || this.modal) return;
        const id = QUEST.order[q.idx];
        const m = this.dom.value.match(/^\s*(type\s*)?([0-3])\s*$/i);
        if (m && Number(m[2]) === QUEST.answers[id]) {
            q.msg = { t: QUEST.right, c: QUEST.green };
            SFX.play("correct");
            this.questNext(900);
            return;
        }
        SFX.play("wrong");
        q.tries++;
        if (q.tries >= QUEST.maxTries) {
            q.wrong++;   // dihitung hanya kalau kesempatan habis (soal gagal), bukan di salah pertama
            q.msg = { t: QUEST.wrongLast(QUEST.answers[id]), c: QUEST.red };
            this.questNext(1800);
        } else {
            q.msg = { t: QUEST.wrongTry, c: QUEST.red };
            this.renderQuest();
        }
    }

    // ===== HADIAH: ANTREAN NOTIFIKASI =====
    // Listening (write) dan tahap 1 (classify) hanya menampilkan pop-up koin.
    // Semua banner (XP, level up, poin, pengurangan) baru muncul saat quest ketiga (identify) selesai,
    // dan menghitung hadiah ketiga quest sekaligus.
    giveReward(kind, o = {}) {
        if (kind !== "identify") {
            if (o.coin) this.coinPopup(o.coin.x, o.coin.y, REWARD.quests[kind].points);
            return;
        }
        const evs = computeReward(["write", "classify", "identify"], o.wrong || 0);
        if (!evs) { this.runFx(); return; }
        this.fxQ = this.fxQ.concat(evs);
        this.time.delayedCall(400, () => this.runFx());
    }

    runFx() {
        if (this.fxBusy) return;
        const ev = this.fxQ.shift();
if (!ev) return;
        this.fxBusy = true;
        const done = () => { this.fxBusy = false; this.time.delayedCall(200, () => this.runFx()); };
        if (ev.type === "bar") this.xpBanner(ev, done);
        else if (ev.type === "levelup") this.levelPopup(ev, done);
        else this.pointsBanner(ev, done);
    }

    // pop-up "+poin" berkoin yang mengambang (listening dan tahap 1)
    coinPopup(x, y, value) {
    SFX.play("coin");
        const c = this.add.container(x, y).setDepth(450).setAlpha(0).setScale(0.4);
        const t = this.add.text(0, 0, "+" + value, {
            fontFamily: CHAT.font, fontSize: "28px", color: "#ffd54f", stroke: "#6d4c00", strokeThickness: 4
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

    // banner XP (lavender): bar terisi, kilau, kerlip
    xpBanner(ev, done) {
        const U = REWARD.ui, W = 560, H = 146, trackX = 120, trackW = W - trackX - 30, trackY = 60, trackH = 26;
        const c = this.add.container(U.x - W / 2, -H - 30).setDepth(400);

        const bg = this.add.graphics();
        bg.fillStyle(U.lavBg, 1).fillRoundedRect(0, 0, W, H, 24);
        bg.lineStyle(4, U.lavLine, 1).strokeRoundedRect(0, 0, W, H, 24);
        bg.fillStyle(U.lav, 1).fillCircle(62, H / 2, 38);
        bg.lineStyle(3, 0xffffff, 0.9).strokeCircle(62, H / 2, 38);

        const lvT = this.add.text(62, H / 2, ev.level, {
            fontFamily: "King", fontSize: "26px", color: "#ffffff"
        }).setOrigin(0.5);

        // Penanda XP: gambar xp.png (cadangan: tulisan "XP" kalau gambarnya tidak ada)
        let xpMark;
        if (this.textures.exists("xp_icon")) {
            xpMark = this.add.image(trackX, 23, "xp_icon").setOrigin(0, 0);
            xpMark.setScale(U.xpIconH / xpMark.height);
        } else {
            xpMark = this.add.text(trackX, 16, "XP", { fontFamily: CHAT.font, fontSize: "28px", color: U.lavDark });
        }
        const lab = this.add.text(W - 30, 16, ev.label, { fontFamily: CHAT.font, fontSize: "28px", color: U.lavDark }).setOrigin(1, 0);
        const track = this.add.graphics();
        track.fillStyle(U.lavTrack, 1).fillRoundedRect(trackX, trackY, trackW, trackH, 13);
        const fill = this.add.graphics();
        const val = this.add.text(trackX, trackY + trackH + 10, "", { fontFamily: CHAT.font, fontSize: "18px", color: U.lavDark });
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

    // banner poin (kuning pastel, angka naik) dan pengurangan (merah pastel, angka turun)
    pointsBanner(ev, done) {
        const U = REWARD.ui, isDeduct = ev.type === "deduct";
        const W = 560, H = 112;
        const col = isDeduct ? U.red : U.gold;
        const main = isDeduct ? U.redMain : U.goldMain;
        const c = this.add.container(U.x - W / 2, -H - 30).setDepth(400);

        const bg = this.add.graphics();
        bg.fillStyle(isDeduct ? U.redBg : U.goldBg, 1).fillRoundedRect(0, 0, W, H, 24);
        bg.lineStyle(4, isDeduct ? U.redLine : U.goldLine, 1).strokeRoundedRect(0, 0, W, H, 24);
        bg.fillStyle(main, 1).fillCircle(62, H / 2, 38);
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

        const small = isDeduct ? "Wrong answer" + (ev.wrong > 1 ? " x" + ev.wrong : "") : "Points";
        const smallT = this.add.text(126, 16, small, { fontFamily: CHAT.font, fontSize: "24px", color: col });
        const num = this.add.text(126, 46, String(ev.from), { fontFamily: "Kronika", fontSize: "34px", color: col });
        c.add([smallT, num]);

        const delta = this.add.text(0, 0, ev.label, { fontFamily: CHAT.font, fontSize: "28px", color: col }).setOrigin(0.5);
        const pw = delta.width + 40, ph = 46;
        const pill = this.add.graphics();
        pill.fillStyle(main, 0.3).fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 23);
        pill.lineStyle(2, isDeduct ? U.redLine : U.goldLine, 1).strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 23);
        const dc = this.add.container(W - 30 - pw / 2, H / 2, [pill, delta]).setScale(0);
        c.add(dc);

        const span = ev.to - ev.from;

        this.tweens.add({
            targets: c, y: U.y, duration: 450, ease: "Back.Out",
            onComplete: () => this.time.delayedCall(400, () => {
                this.tweens.add({ targets: dc, scale: 1, duration: 300, ease: "Back.Out" });
            SFX.play(isDeduct ? "deduct" : "coin");
                this.tweens.add(isDeduct
                    ? { targets: icon, x: icon.x + 5, duration: 60, yoyo: true, repeat: 3 }
                    : { targets: icon, angle: 12, duration: 140, yoyo: true, repeat: 3 });

                this.tweens.addCounter({
                    from: 0, to: 1, duration: 1100, ease: "Cubic.easeOut",
                    onUpdate: (t) => num.setText(String(Math.round(ev.from + span * t.getValue()))),
                    onComplete: () => {
                        num.setText(String(ev.to));
                        if (!isDeduct) {
                            for (let i = 0; i < 8; i++) {
                                const s = this.add.circle(62, H / 2, Phaser.Math.Between(2, 4), i % 2 ? 0xffffff : main);
                                c.add(s);
                                this.tweens.add({
                                    targets: s, x: 62 + Phaser.Math.Between(-46, 46), y: H / 2 + Phaser.Math.Between(-46, 46),
                                    alpha: 0, duration: Phaser.Math.Between(500, 900), onComplete: () => s.destroy()
                                });
                            }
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

    // pop-up Level Up di tengah: overlay menahan semua klik sampai tombol Done ditekan
    levelPopup(ev, done) {
    SFX.play("levelUp");
    SFX.duck(true);
        this.hideTip();
        this.modal = true;
        this.registry.set("modalOpen", true);
        this.placeInput();
        if (this.dom) this.dom.blur();

        const U = REWARD.ui, B = U.box, W = 640;
        const info = this.boardInfo();
        const padY = info.insetY + 24;
        const c = this.add.container(0, 0);
        const zones = [];
        const rw = ev.reward || {};
        let y = padY + 30;

        // "LEVEL N" besar
        const lvl = this.add.text(W / 2, y + 20, "LEVEL " + ev.level, {
            fontFamily: "Karmatic", fontSize: "70px", color: U.lavDark
        }).setOrigin(0.5);
        c.add(lvl);
        y += 104;

        // Keterangan
        const cap = this.add.text(W / 2, y - 10, "You reached a new level!", {
            fontFamily: "Kronika", fontSize: "26px", color: QUEST.ink, align: "center",
            wordWrap: { width: W - 120 }
        }).setOrigin(0.5, 0);
        c.add(cap);
        y += cap.height + 30;

        // Box reward: ikon di atas box, tulisan reward di bawah ikon
        const rewards = [];
if (rw.points) rewards.push({
    boxKey: "box_point",
    icon: "point",
    text: "+" + rw.points,
    alt: "P",
    scale: 1
});
if (rw.xp) rewards.push({
    boxKey: "box_xp",
    icon: "xp_icon",
    text: "+" + rw.xp,
    alt: "XP",
    scale: 1.1
});

        if (rewards.length) {
            let boxH = B.w * 0.9;
            const first = rewards[0].boxKey;
            if (this.textures.exists(first)) {
                const s = this.textures.get(first).getSourceImage();
                boxH = B.w * (s.height / s.width);
            }
            const totalW = rewards.length * B.w + (rewards.length - 1) * B.gap;
            const x0 = W / 2 - totalW / 2;

            rewards.forEach((r, i) => {
                const bx = x0 + i * (B.w + B.gap);
                const cx = bx + B.w / 2, cy = y + boxH / 2;

                if (this.textures.exists(r.boxKey)) {
                    c.add(this.add.image(bx, y, r.boxKey).setOrigin(0, 0).setDisplaySize(B.w, boxH));
                } else {
                    const g = this.add.graphics();
                    g.fillStyle(0xfff3cf, 1).fillRoundedRect(bx, y, B.w, boxH, 20);
                    g.lineStyle(4, 0xe0b24a, 1).strokeRoundedRect(bx, y, B.w, boxH, 20);
                    c.add(g);
                }

                if (this.textures.exists(r.icon)) {
                    const ic = this.add.image(cx, cy + B.iconDy, r.icon);
                    ic.setScale(
    (B.iconSize / Math.max(ic.width, ic.height)) * r.scale
);
                    c.add(ic);
                } else {
                    c.add(this.add.text(cx, cy + B.iconDy, r.alt, {
                        fontFamily: "Kronika", fontSize: "40px", color: U.lavDark
                    }).setOrigin(0.5));
                }

                c.add(this.add.text(cx, cy + B.textDy, r.text, {
                    fontFamily: "Kronika", fontSize: B.textSize + "px", color: QUEST.ink
                }).setOrigin(0.5));
            });
            y += boxH + 24;
        }

        // Ilustrasi (Level 3 dan 5): belum ada aset box-nya, jadi sementara berupa tulisan
        if (rw.illu) {
            const t = this.add.text(W / 2, y, "ILLUSTRATION UNLOCKED!", {
                fontFamily: "Kronika", fontSize: "30px", color: U.lavDark, align: "center",
                wordWrap: { width: W - 120 }
            }).setOrigin(0.5, 0);
            c.add(t);
            y += t.height + 24;
        }

        // Tombol Done (aset sendiri, sama dengan papan info)
        let close = () => {};
        let doneC = null, doneInfo = null;
        if (this.textures.exists("done_normal")) {
            const dImg = this.add.image(0, 15, "done_normal").setScale(U.doneScale);
            const dw = dImg.displayWidth, dh = dImg.displayHeight;
            doneC = this.add.container(W / 2, y + dh / 2, [dImg]);
            c.add(doneC);
            doneInfo = { img: dImg, w: dw, h: dh, cy: y + dh / 2 };
            y += dh;
        } else {
            this.questBtn(c, zones, (W - 260) / 2, y, 260, "Done", () => close());
            y += 60;
        }

        const h = Math.max(y + padY, 340);
        this.drawBoard(c, W, h, info);
        this.drawHeadline(c, W, "Level Up!", U.levelHead);

        const ov = this.add.rectangle(960, 540, 1920, 1080, 0x000000, 1).setAlpha(0).setDepth(500).setInteractive();
        ov.on("pointerdown", (p, lx, ly, e) => e.stopPropagation());

        const holder = this.add.container(960, 540).setDepth(501).setScale(0.6).setAlpha(0);
        c.setPosition(-W / 2, -h / 2);
        holder.add(c);

        // kerlip di sekitar tulisan level
        const sparks = [];
        for (let i = 0; i < 18; i++) {
            const col = [0xb497e8, 0xffd54f, 0xffffff, 0xd1c4e9][i % 4];
            const s = this.add.circle(0, 0, Phaser.Math.Between(3, 6), col).setAlpha(0);
            holder.add(s);
            sparks.push(s);
            const loop = () => {
                if (!s.active) return;
                s.setPosition(Phaser.Math.Between(-W / 2 + 40, W / 2 - 40),
                    Phaser.Math.Between(-h / 2 + padY + 20, -h / 2 + padY + 150)).setAlpha(1).setScale(1);
                this.tweens.add({
                    targets: s, y: s.y - Phaser.Math.Between(20, 50), alpha: 0, scale: 0.2,
                    duration: Phaser.Math.Between(900, 1500), onComplete: loop
                });
            };
            this.time.delayedCall(i * 90, loop);
        }

        const zoneObjs = [];
        this.tweens.add({ targets: ov, alpha: 0.65, duration: 300 });
        this.tweens.add({
            targets: holder, scale: 1, alpha: 1, duration: 450, ease: "Back.Out",
            onComplete: () => {
                this.tweens.add({ targets: lvl, scale: 1.1, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

                // tombol cadangan (kalau done_normal tidak ada)
                zones.forEach((z) => {
                    const zone = this.add.zone(960 - W / 2 + z.x + z.w / 2, 540 - h / 2 + z.y + z.h / 2, z.w, z.h)
                        .setDepth(502).setInteractive({ useHandCursor: true });
                    this.fx(zone, z.fx, true);
                    zone.on("pointerup", z.fn);
                    zoneObjs.push(zone);
                });

                // tombol Done: gambar berganti ke done_pressed saat ditekan, menciut sedikit
                if (doneInfo) {
                    const zone = this.add.zone(960, 540 - h / 2 + doneInfo.cy, doneInfo.w, doneInfo.h)
                        .setDepth(502).setInteractive({ useHandCursor: true });
                    const to = (s) => {
                        this.tweens.killTweensOf(doneC);
                        this.tweens.add({ targets: doneC, scale: s, duration: 90 });
                    };
                    zone.on("pointerover", () => to(1.06));
                    zone.on("pointerout", () => { doneInfo.img.setTexture("done_normal"); to(1); });
                    zone.on("pointerdown", () => {
                        if (this.textures.exists("done_pressed")) doneInfo.img.setTexture("done_pressed");
                        to(0.93);
                    });
                    zone.on("pointerup", () => { doneInfo.img.setTexture("done_normal"); close(); });
                    zoneObjs.push(zone);
                }
            }
        });

        close = () => {
            close = () => {};
            SFX.play("confirm");
            SFX.duck(false);
            this.tweens.killTweensOf(sparks);
            this.tweens.killTweensOf(lvl);
            zoneObjs.forEach((z) => z.disableInteractive());
            this.tweens.add({
                targets: [holder, ov], alpha: 0, duration: 250,
                onComplete: () => {
                    zoneObjs.forEach((z) => z.destroy());
                    holder.destroy();
                    ov.destroy();
                    this.modal = false;
                    this.registry.set("modalOpen", false);
                    this.placeInput();
                    done();
                }
            });
        };
    }

    // ===== TERJEMAHAN =====
    trFor(chat, m) {
        if (!this.translated.has(chat.id)) return null;
        const idx = chat.msgs.indexOf(m);
        const t = (TRANS[chat.id] || [])[idx];
        if (t === null) return null;
        if (m.vn && this.sanggaStage < 2) return null;
        const nm = this.who === "kandi" ? "Kandi" : "Juna";
        const nick = this.who === "kandi" ? "Ndi" : "Jun";
        const pt = this.who === "kandi" ? "Juna" : "Kandi";
        return (t || "(terjemahan belum diisi)")
            .replace(/\{name\}/g, nm).replace(/\{nick\}/g, nick).replace(/\{partner\}/g, pt);
    }

    toast(msg) {
        const P = CHAT.panel;
        const t = this.add.text(P.x + P.w / 2, P.y + P.h - TTR.composerH - 22, msg, {
            fontFamily: CHAT.font, fontSize: "20px", color: "#d32f2f", backgroundColor: "#ffffff",
            padding: { x: 10, y: 4 }
        }).setOrigin(0.5);
        this.root.add(t);
        this.tweens.add({ targets: t, alpha: 0, delay: 1200, duration: 400, onComplete: () => t.destroy() });
    }

    drawTranslateBtn(chat) {
        const P = CHAT.panel;
        const cx = P.x + P.w - 56, cy = P.y + CHAT.headerH / 2 + 12;
        const done = this.translated.has(chat.id);

        const tb = this.add.container(cx, cy);
        const g = this.add.graphics();
        g.fillStyle(0xffffff, done ? 0.55 : 1).fillCircle(0, 0, 28);
        tb.add(g);

        if (this.textures.exists("translate")) {
            const im = this.add.image(0, 0, "translate");
            im.setScale(36 / Math.max(im.width, im.height));
            tb.add(im);
        } else {
            tb.add(this.add.text(0, 0, "Tr", {
                fontFamily: CHAT.font, fontSize: "24px", color: "#008069"
            }).setOrigin(0.5));
        }

        const bx = 22, by = 22;
        const b = this.add.graphics();
        b.fillStyle(done ? CHAT.c.badge : 0xe65100, 1).fillCircle(bx, by, 13);
        tb.add(b);
        if (done) {
            const ck = this.add.graphics();
            ck.lineStyle(3, 0xffffff, 1);
            ck.lineBetween(bx - 6, by, bx - 2, by + 5);
            ck.lineBetween(bx - 2, by + 5, bx + 6, by - 5);
            tb.add(ck);
        } else {
            tb.add(this.add.text(bx, by, String(getTokens()), {
                fontFamily: CHAT.font, fontSize: "14px", color: "#ffffff"
            }).setOrigin(0.5));
        }
        this.root.add(tb);

        const hit = this.add.zone(cx, cy, 64, 64).setInteractive({ useHandCursor: true });
        if (!done) this.fx(hit, tb, true);
        hit.on("pointerup", () => {
            if (this.translated.has(chat.id)) return;
            if (getTokens() <= 0) { SFX.play("wrong"); this.toast("No translation tokens left today"); return; }
            spendToken();
            SFX.play("sparkle");
            this.translated.add(chat.id);
            saveUnlockedChats(this.translated);
            this.showChat(chat);
        });
        this.root.add(hit);
    }

    // ===== PANEL =====
    drawPanel(title, chat) {
        const P = CHAT.panel, R = CHAT.radius;
        const bg = this.add.graphics();
        bg.fillStyle(chat ? CHAT.c.chatBg : CHAT.c.inboxBg, 1).fillRoundedRect(P.x, P.y, P.w, P.h, R);
        this.root.add(bg);

        const hd = this.add.graphics();
        hd.fillStyle(CHAT.c.header, 1).fillRoundedRect(P.x, P.y, P.w, CHAT.headerH, { tl: R, tr: R, bl: 0, br: 0 });
        this.root.add(hd);

        const cy = P.y + CHAT.headerH / 2 + 12;
        let tx = P.x + 30;

        if (chat) {
            const ar = this.add.graphics();
            ar.lineStyle(5, 0xffffff, 1);
            ar.lineBetween(P.x + 46, cy - 14, P.x + 32, cy);
            ar.lineBetween(P.x + 32, cy, P.x + 46, cy + 14);
            const hit = this.add.zone(P.x + 40, cy, 70, 70).setInteractive({ useHandCursor: true });
            this.fx(hit, ar, false);
            hit.on("pointerdown", () => { SFX.play("click"); this.showInbox(); });
            this.root.add([ar, hit]);

            this.avatar(this.root, P.x + 94, cy, chat.name, 26);
            tx = P.x + 134;
        }

        this.root.add(this.add.text(tx, cy, title, {
            fontFamily: CHAT.font, fontSize: "30px", color: "#ffffff"
        }).setOrigin(0, 0.5));

        if (chat) this.drawTranslateBtn(chat);
    }

    showInbox() {
        this.clearView();
        const P = CHAT.panel;
        this.drawPanel("WhatsUp", null);
        this.saveState("inbox");
        this.rowRefs = {};

        const list = [...this.chats].sort((a, b) => (b.pin ? 1 : 0) - (a.pin ? 1 : 0));

        list.forEach((chat, i) => {
            const y = P.y + CHAT.headerH + i * CHAT.rowH;
            const cy = y + CHAT.rowH / 2;

            const row = this.add.rectangle(P.x + P.w / 2, cy, P.w, CHAT.rowH - 2, this.rowFill(chat.id, false))
                .setInteractive({ useHandCursor: true });
            row.on("pointerover", () => row.setFillStyle(this.rowFill(chat.id, true)));
            row.on("pointerout", () => row.setFillStyle(this.rowFill(chat.id, false)));
            row.on("pointerup", () => this.onRowTap(chat));
            this.rowRefs[chat.id] = row;
            this.root.add(row);

            const ln = this.add.graphics();
            ln.lineStyle(2, CHAT.c.line, 1).lineBetween(P.x + 112, y + CHAT.rowH - 1, P.x + P.w, y + CHAT.rowH - 1);
            this.root.add(ln);

            this.avatar(this.root, P.x + 60, cy, chat.name, 34);

            const unread = this.read.has(chat.id) ? 0 : unreadCount(chat);
            const vis = this.visibleMsgs(chat);
            let last = vis[vis.length - 1];
            if (unread > 0 && last.me) last = vis[vis.length - 2];

            this.root.add(this.add.text(P.x + 112, y + 20, chat.name, {
                fontFamily: CHAT.font, fontSize: "26px", color: CHAT.c.text
            }));

            // pratinjau: awalan pengirim, lalu ikon mic kalau VN, atau teks biasa
            let pre = "";
            if (last.me) pre = "You: ";
            else if (chat.group) pre = last.f + ": ";
            const pstyle = { fontFamily: CHAT.font, fontSize: "20px", color: CHAT.c.sub };
            let px = P.x + 112;
            if (pre) {
                const pt = this.add.text(px, y + 62, pre, pstyle);
                this.root.add(pt);
                px += pt.width;
            }
            if (last.vn) {
                this.drawMic(this.root, px + 8, y + 74, 22, 0x34b7f1);
                this.root.add(this.add.text(px + 26, y + 62, "Voice note", pstyle));
            } else {
                let body = last.t;
                if ((pre + body).length > 22) body = body.slice(0, Math.max(0, 22 - pre.length)) + "...";
                this.root.add(this.add.text(px, y + 62, body, pstyle));
            }

            // sisi kanan: pin di ujung, badge di sebelah kirinya
            const ry = y + 80;
            let rx = P.x + P.w - 36;
            if (chat.pin) {
                this.drawPin(this.root, rx, ry, 26, CHAT.c.pin);
                rx -= 40;
            }
            if (unread > 0) {
                const bd = this.add.graphics();
                bd.fillStyle(CHAT.c.badge, 1).fillCircle(rx, ry, 17);
                this.root.add(bd);
                this.root.add(this.add.text(rx, ry, String(unread), {
                    fontFamily: CHAT.font, fontSize: "18px", color: "#ffffff"
                }).setOrigin(0.5));
            }
        });

        if (!this.checkAllRead() && this.sanggaStage === 2 && !this.tipShown.read && !this.questFired) {
            this.tipShown.read = true;
            this.time.delayedCall(400, () => this.showTip(TIPS.read));
        }
        if (this.quest) this.renderQuest();
    }

    showChat(chat) {
        this.read.add(chat.id);
        this.saveState(chat.id);
        this.clearView();
        const P = CHAT.panel;
        this.drawPanel(chat.name, chat);

        const top = P.y + CHAT.headerH;
        const viewH = P.h - CHAT.headerH - TTR.composerH;

        this.maskG = this.make.graphics({ x: 0, y: 0, add: false });
        this.maskG.fillStyle(0xffffff).fillRect(P.x, top, P.w, viewH);
        const msgs = this.add.container(0, 0);
        msgs.setMask(this.maskG.createGeometryMask());
        this.root.add(msgs);

        this.cv = { msgs, top, viewH, y: top + 20, minY: 0 };
        const list = this.visibleMsgs(chat);
        list.forEach((m, i) => this.addBubble(chat, m, list[i - 1], list[i + 1]));
        this.fitScroll(false);

        this.buildComposer(chat);

        const cv = this.cv;
        this.scroller = (d) => { cv.msgs.y = Phaser.Math.Clamp(cv.msgs.y + d, cv.minY, 0); };

        if (chat.id === "sangga" && this.sanggaStage === 0 && !this.tipShown.listen) {
            this.tipShown.listen = true;
            this.time.delayedCall(400, () => { if (this.cv === cv) this.showTip(TIPS.listen); });
        }
    }

    addBubble(chat, m, prev, next) {
        const P = CHAT.panel, cv = this.cv, msgs = cv.msgs;
        const pad = 16, avR = 20;
        const grp = chat.group;
        const avW = grp ? avR * 2 : 0;
        const firstOfRun = !prev || prev.me !== m.me || prev.f !== m.f;
        const lastOfRun = !next || next.me !== m.me || next.f !== m.f;
        const showName = grp && !m.me && firstOfRun;
        const y = cv.y;
        const VNW = 240;

        let txt = null;
        if (!m.vn) {
            txt = this.add.text(0, 0, m.t, {
                fontFamily: CHAT.font, fontSize: CHAT.size + "px", color: CHAT.c.text,
                wordWrap: { width: CHAT.maxBubbleW }
            });
        }

        const trText = this.trFor(chat, m);
        let trObj = null;
        if (trText) {
            trObj = this.add.text(0, 0, trText, {
                fontFamily: CHAT.font, fontSize: "18px", color: CHAT.c.sub,
                wordWrap: { width: CHAT.maxBubbleW }
            });
        }

        const nameH = showName ? 24 : 0;
        const mainH = m.vn ? 56 : txt.height;
        const mainW = m.vn ? VNW : txt.width;
        const trH = trObj ? trObj.height + 8 : 0;
        const w = Math.max(mainW, trObj ? trObj.width : 0, showName ? 90 : 0) + pad * 2;
        const h = mainH + trH + pad * 1.3 + nameH;
        const x = m.me ? P.x + P.w - 30 - w : P.x + 20 + avW + 14;

        const g = this.add.graphics();
        g.fillStyle(m.me ? CHAT.c.outBubble : CHAT.c.inBubble, 1);
        if (m.me) {
            g.fillRoundedRect(x, y, w, h, { tl: 14, tr: 0, bl: 14, br: 14 });
            g.fillTriangle(x + w - 1, y, x + w + 10, y, x + w - 1, y + 13);
        } else {
            g.fillRoundedRect(x, y, w, h, { tl: 0, tr: 14, bl: 14, br: 14 });
            g.fillTriangle(x + 1, y, x - 10, y, x + 1, y + 13);
        }
        msgs.add(g);

        if (grp && !m.me && (CHAT.avatarEvery || lastOfRun)) {
            this.avatar(msgs, P.x + 20 + avR, y + h - avR, m.f, avR);
        }

        if (showName) {
            msgs.add(this.add.text(x + pad, y + 8, m.f, {
                fontFamily: CHAT.font, fontSize: "17px",
                color: "#" + avatarColor(m.f).toString(16).padStart(6, "0")
            }));
        }

        const ty = y + pad * 0.65 + nameH;
        if (m.vn) {
            this.buildVN(msgs, x + pad, ty, VNW, chat);
        } else {
            txt.setPosition(x + pad, ty);
            msgs.add(txt);
        }
        if (trObj) {
            trObj.setPosition(x + pad, ty + mainH + 8);
            msgs.add(trObj);
        }

        cv.y += h + (lastOfRun ? 12 : 5);
    }

    fitScroll(animate) {
        const cv = this.cv;
        cv.minY = Math.min(0, (cv.top + cv.viewH) - (cv.y + 10));
        if (animate) this.tweens.add({ targets: cv.msgs, y: cv.minY, duration: 250 });
        else cv.msgs.y = cv.minY;
    }

    buildComposer(chat) {
        const P = CHAT.panel, R = CHAT.radius, H = TTR.composerH, cv = this.cv;
        const y0 = P.y + P.h - H, cy = y0 + H / 2;
        const pending = this.isPending(chat);

        const strip = this.add.graphics();
        strip.fillStyle(0xf0f2f5, 1).fillRoundedRect(P.x, y0, P.w, H, { tl: 0, tr: 0, bl: R, br: R });

        const bx = P.x + 26, bh = 56, bw = P.w - 26 - 24 - 56 - 12;
        const box = this.add.graphics();
        box.fillStyle(0xffffff, 1).fillRoundedRect(bx, cy - bh / 2, bw, bh, 28);

        const sx = P.x + P.w - 24 - 28;
        const send = this.add.graphics();
        send.fillStyle(CHAT.c.header, 1).fillCircle(sx, cy, 28);
        send.fillStyle(0xffffff, 1).fillTriangle(sx - 10, cy - 12, sx + 13, cy, sx - 10, cy + 12);

        const txt = this.add.text(bx + 22, cy, pending ? TTR.hint : TTR.idle, {
            fontFamily: CHAT.font, fontSize: "22px", color: CHAT.c.sub
        }).setOrigin(0, 0.5);

        this.root.add([strip, box, send, txt]);
        cv.box = box;
        cv.txt = txt;
        cv.send = send;
        cv.maxW = bw - 44;

        if (chat.id === "sangga" && this.sanggaStage < 2) this.sanggaComposer(chat, bx, bw, bh, cy, sx);

        if (pending && chat.id !== "sangga") {
            const hit = this.add.zone(bx + bw / 2, cy, bw, bh).setInteractive({ useHandCursor: true });
            hit.once("pointerup", () => { hit.disableInteractive(); this.startTyping(chat); });
            this.root.add(hit);
            this.hintTween = this.tweens.add({
                targets: box, alpha: 0.55, duration: 700, yoyo: true, repeat: -1
            });
        }
    }

    startTyping(chat) {
        const cv = this.cv;
        if (this.hintTween) { this.hintTween.stop(); this.hintTween = null; }
        cv.box.setAlpha(1);

        const full = chat.msgs[chat.msgs.length - 1].t;
        let n = 0;
        cv.txt.setColor(CHAT.c.text).setText("");

        this.typeEvent = this.time.addEvent({
            delay: TTR.speed,
            repeat: full.length - 1,
            callback: () => {
                n++;
                let s = full.slice(0, n);
                SFX.play("key");
                cv.txt.setText(s);
                while (cv.txt.width > cv.maxW && s.length > 1) {
                    s = s.slice(1);
                    cv.txt.setText("..." + s);
                }
                if (n >= full.length) {
                    SFX.play("keyBell");
                    this.time.delayedCall(300, () => { if (this.cv === cv) this.sendReply(chat); });
                }
            }
        });
    }

    sendReply(chat) {
        SFX.play("send");
        const cv = this.cv;
        this.sent.add(chat.id);
        this.saveState();
        this.typeEvent = null;

        const vis = chat.msgs.slice(0, -1);
        this.addBubble(chat, chat.msgs[chat.msgs.length - 1], vis[vis.length - 1], undefined);
        this.fitScroll(true);

        cv.txt.setColor(CHAT.c.sub).setText(TTR.idle);
    }

    // ===== VOICE NOTE =====
    buildVN(msgs, x, y, w, chat) {
        const heights = [10,18,26,14,22,32,18,10,24,30,16,12,28,20,10,26,32,14,22,18,10,24,16,12];
        const cx = x + 22, cy = y + 28;
        const g = this.add.graphics();
        msgs.add(g);
        this.vn = { g, cx, cy, bx: x + 60, step: (w - 66) / heights.length, heights, p: 0, playing: false };

        const hit = this.add.zone(cx, cy, 52, 52).setInteractive({ useHandCursor: true });
        const v = this.vn;
        if (this.sanggaStage === 0) {
            v.ring = 0;   // denyut cincin: petunjuk "ketuk di sini"
            v.pulse = this.tweens.addCounter({
                from: 0, to: 1, duration: 1100, repeat: -1,
                onUpdate: (t) => { v.ring = t.getValue(); this.drawVN(); }
            });
        }
        hit.on("pointerdown", () => { v.press = true; this.drawVN(); });
        hit.on("pointerout", () => { v.press = false; this.drawVN(); });
        hit.on("pointerup", () => { v.press = false; this.playVN(chat); });
        msgs.add(hit);
        this.drawVN();
    }

    drawVN() {
        const v = this.vn;
        if (!v) return;
        const g = v.g;
        g.clear();
        if (!v.playing && v.ring !== undefined) {
            g.lineStyle(3, 0x34b7f1, 0.6 * (1 - v.ring)).strokeCircle(v.cx, v.cy, 22 + 12 * v.ring);
        }
        g.fillStyle(CHAT.c.header, 1).fillCircle(v.cx, v.cy, v.press ? 20 : 22);
        g.fillStyle(0xffffff, 1);
        if (v.playing) {
            g.fillRect(v.cx - 8, v.cy - 9, 5, 18);
            g.fillRect(v.cx + 3, v.cy - 9, 5, 18);
        } else {
            g.fillTriangle(v.cx - 6, v.cy - 10, v.cx - 6, v.cy + 10, v.cx + 10, v.cy);
        }
        const n = v.heights.length;
        v.heights.forEach((h, i) => {
            g.fillStyle(i / n < v.p ? 0x34b7f1 : 0xb3b3b3, 1);
            g.fillRoundedRect(v.bx + i * v.step, v.cy - h / 2, 4, h, 2);
        });
    }

    playVN(chat) {
        SFX.play("click");
        const v = this.vn;
        if (!v || v.playing) return;
        v.playing = true;
        if (v.pulse) { v.pulse.stop(); v.pulse = null; }
        v.ring = undefined;
        let dur = 5000;   // simulasi kalau mp3 belum ada
        if (window.SFX && SFX.wake) SFX.wake();   // iPhone/iPad: pastikan suara tidak sedang "dibekukan"
        if (this.cache.audio.exists("vn_tari")) {
            if (v.snd) { try { v.snd.stop(); v.snd.destroy(); } catch (e) { } }
            v.snd = this.sound.add("vn_tari");
            dur = Math.max(1000, v.snd.duration * 1000);
            v.snd.play();
        }
        v.p = 0;
        this.drawVN();
        v.tw = this.tweens.addCounter({
            from: 0, to: 1, duration: dur,
            onUpdate: (t) => { v.p = t.getValue(); this.drawVN(); },
            onComplete: () => {
                v.playing = false; v.p = 0;
                this.drawVN();
                if (v.snd) { v.snd.destroy(); v.snd = null; }
                if (this.sanggaStage === 0) {
                    this.sanggaStage = 1;
                    this.time.delayedCall(300, () => { if (this.vn === v) this.showChat(chat); });
                }
            }
        });
    }

    stopVN() {
        const v = this.vn;
        if (!v) return;
        if (v.tw) v.tw.stop();
        if (v.pulse) v.pulse.stop();
        if (v.snd) { v.snd.stop(); v.snd.destroy(); }
        this.vn = null;
    }

    // ===== KOLOM JAWABAN GRUP =====
    sanggaComposer(chat, bx, bw, bh, cy, sx) {
        const cv = this.cv;
        if (this.sanggaStage === 0) {
            cv.txt.setText("Listen to the voice note first");
            return;
        }
        cv.txt.setText("tap to answer");
        this.hintTween = this.tweens.add({ targets: cv.box, alpha: 0.55, duration: 700, yoyo: true, repeat: -1 });

        const hit = this.add.zone(bx + bw / 2, cy, bw, bh).setInteractive({ useHandCursor: true });
        const sendHit = this.add.zone(sx, cy, 56, 56).setInteractive({ useHandCursor: true });
        this.root.add([hit, sendHit]);
        cv.zones = [hit, sendHit];
        this.fx(sendHit, cv.send, false);

        hit.on("pointerup", () => this.openAnswerInput(chat, bx, cy - bh / 2, bw, bh));
        sendHit.on("pointerup", () => this.submitAnswer(chat));
    }

    openAnswerInput(chat, x, y, w, h) {
        if (this.dom) return;
        const cv = this.cv;
        if (this.hintTween) { this.hintTween.stop(); this.hintTween = null; }
        cv.box.setAlpha(1);
        cv.txt.setText("");

        // textarea: jawaban panjang turun ke baris baru, kotak memanjang ke atas (seperti WhatsApp)
        const el = document.createElement("textarea");
        el.rows = 1;
        el.autocomplete = "off";
        el.spellcheck = false;
        el.maxLength = 120;
        el.placeholder = "Type a message";
        Object.assign(el.style, {
            position: "fixed", background: "#ffffff", border: "none", outline: "none", resize: "none",
            fontFamily: "King, sans-serif", color: "#111b21", zIndex: 10, boxSizing: "border-box",
            overflowY: "auto", whiteSpace: "pre-wrap", wordWrap: "break-word", lineHeight: "1.3", margin: "0"
        });
        el.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") { e.preventDefault(); this.submitAnswer(chat); }
        });
        el.addEventListener("input", () => this.placeInput());
        document.body.appendChild(el);
        // HP/tablet: layar zoom ke kolom ketik WhatsUp saat mengetik (lihat IFV_TYPE di main.js)
        if (window.IFV_TYPE) IFV_TYPE.bind(el, this, {
            zoom: () => ({ x: CHAT.panel.x, y: CHAT.panel.y + CHAT.panel.h - 380, w: CHAT.panel.w, h: 380 }),
            place: () => this.placeInput()
        });

        this.dom = el;
        this.answerRect = { x, y, w, h };
        this.scale.on("resize", this.placeInput, this);
        this.placeInput();
        el.focus();
    }

    placeInput() {
        if (!this.dom) return;
        const r = this.game.canvas.getBoundingClientRect();
        const k = r.width / 1920;
        const a = this.answerRect, st = this.dom.style;
        if (this.dom.tagName === "TEXTAREA") {
            // kotak putih menutupi kotak di game; tumbuh ke atas sampai 4 baris, lalu bisa di-scroll
            const fs = 22 * k;
            st.left = (r.left + a.x * k) + "px";
            st.width = (a.w * k) + "px";
            st.fontSize = fs + "px";
            st.padding = (14 * k) + "px " + (22 * k) + "px";
            st.borderRadius = (28 * k) + "px";
            st.height = "auto";
            const minH = a.h * k, maxH = fs * 1.3 * 4 + 28 * k;
            const h = Math.max(minH, Math.min(this.dom.scrollHeight, maxH));
            st.height = h + "px";
            st.top = (r.top + (a.y + a.h) * k - h) + "px";
            st.visibility = this.modal ? "hidden" : "visible";
            return;
        }
        st.left = (r.left + (a.x + 20) * k) + "px";
        st.top = (r.top + a.y * k) + "px";
        st.width = ((a.w - 40) * k) + "px";
        st.height = (a.h * k) + "px";
        st.fontSize = ((a.fs || 22) * k) + "px";
        st.visibility = this.modal ? "hidden" : "visible";
    }

    removeInput() {
        if (this.dom) { this.dom.remove(); this.dom = null; }
        this.scale.off("resize", this.placeInput, this);
    }

    submitAnswer(chat) {
        const cv = this.cv;
        if (!this.dom || !cv || this.modal) return;
        const norm = (s) => s.toLowerCase().replace(/[^a-z0-9\s]/g, "").replace(/\s+/g, " ").trim();

        if (norm(this.dom.value) !== norm(SANGGA_ANSWER)) {
            SFX.play("wrong");
            this.toast("Not quite, listen again");
            return;
        }

        this.removeInput();
        this.sanggaStage = 2;
        SFX.play("send");
        this.giveReward("write", { coin: { x: CHAT.panel.x + CHAT.panel.w / 2, y: CHAT.panel.y + CHAT.panel.h - TTR.composerH - 40 } });
        this.saveState();
        if (cv.zones) cv.zones.forEach((z) => z.disableInteractive());
        const vis = chat.msgs.slice(0, -1);
        this.addBubble(chat, chat.msgs[chat.msgs.length - 1], vis[vis.length - 1], undefined);
        this.fitScroll(true);
        cv.txt.setColor(CHAT.c.sub).setText(TTR.idle);
    }
}
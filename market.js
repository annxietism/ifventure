// ===================================
// market.js  -  Market (dibuka dari tombol Market/shop di lobby)
// Tab: Token (klaim harian + beli pakai poin), Karakter (beli karakter), Ilustrasi (coming soon)
// Juga berisi mkConfirm(): popup Ya/Batal yang dipakai juga untuk peringatan tombol Start
// ===================================

const MARKET = {
    key: "ifventure_market",            // data pembelian di localStorage (ikut di-reset saat Start)
    depth: 100,
    assets: {
        mk_bg: "assets/ui/market/bg.png",
        mk_sign: "assets/ui/market/sign.png",
        mk_card: "assets/ui/market/card.png",
        mk_cardSel: "assets/ui/market/card_selected.png",
        mk_panel: "assets/ui/market/panel.png",
        mk_calendar: "assets/ui/market/calendar.png",
        point: "assets/ui/point.png"
    },
    tokenIcon: "translate",             // ikon token = ikon translate
    backKeys: ["backNormal", "backPressed"],   // tombol kembali (assets/ui/back/)
    lockKey: "characterLock",           // gembok (assets/characters/lock.png)
    // papan isi (digambar dari kode, warna senada kartu & kertas deskripsi)
    board: { x: 420, y: 252, w: 1385, h: 740, fill: 0xfdecd6, line: 0xa86450, inner: 0xf0c9a0, shadow: 0x3b2418 },
    token: { dailyFree: 3, buyLimit: 2, price: 20 },
    // bagian potret yang dipakai (piksel gambar asli). card = kartu kecil, photo = foto di panel detail
    cropCard: { x: 170, y: 30, w: 400 },
    cropPhoto: { x: 150, y: 40, w: 470 },
    chars: [
        { id: "juna", name: "Arjuna", tex: "junaScout", price: 30, color: "#1f2f5c",
          traits: ["Firm", "Proactive", "Brave"],
          desc: "Firm and quick to act. When others hesitate, Arjuna is already taking the first step, and he never backs down from a challenge.",
          quote: "If no one wants to start, I will." },
        { id: "kandi", name: "Srikandi", tex: "kandiScout", price: 30, color: "#7a1f2b",
          traits: ["Brave", "Optimistic", "Clever"],
          desc: "Fearless and always looking on the bright side. When things go wrong, Srikandi finds a smart way out.",
          quote: "If you stay with us, this will be an adventure you'll never forget." },
        { id: "dika", name: "Dika", tex: "dikaScout", price: 40, color: "#4D1A13",
          traits: ["Clumsy", "Funny", "Loyal"],
          desc: "Clumsy, but always makes everyone laugh. Carsick or not, he never leaves his friends.",
          quote: "If my friends go, I'm going too!" },
        { id: "rani", name: "Rani", tex: "raniScout", price: 40, color: "#4D1A13",
          traits: ["Friendly", "Gentle", "Caring"],
          desc: "Rani greets everyone with a smile and speaks softly. She is always the first to notice when a friend needs help.",
          quote: "If you're tired, take a break. I'll help you finish." },
        { id: "yudhis", name: "Yudhis", tex: "yudhisScout", price: 40, color: "#4D1A13",
          traits: ["Fierce", "Firm", "Born Leader"],
          desc: "The strict senior scout with the loudest voice at camp. He is tough because he wants the team to succeed.",
          quote: "If you don't move fast, don't blame us when you get soaked!" },
        { id: "ibu", name: "Ibu", tex: "ibuPortrait", price: 30, color: "#4D1A13",
          traits: ["Warm", "Caring", "Talkative"],
          desc: "Always worried about clean socks and full stomachs. Her messages arrive at the best and worst times.",
          quote: "If you forget your raincoat, don't come home soaked!" },
        // belum muncul di cerita: tampil abu-abu + gembok, belum bisa dibeli
        { id: "endang", name: "Endang", tex: "endangPortrait", locked: true },
        { id: "tarjo", name: "Tarjo", tex: "tarjoPortrait", locked: true },
        { id: "wiryo", name: "Wiryo", tex: "wiryoPortrait", locked: true }
    ],
    tabs: [
        { id: "token", label: "Token", icon: "translate" },      // tiket token
        { id: "chars", label: "Characters", icon: "mk_head" },
        { id: "illu", label: "Illustrations", icon: "mk_pic" }
    ]
};

// ---------- ikon pixel kecil ----------
const MK_ICONS = {
    mk_back: [
        "..kkkkkkkkkkkk..",
        ".kccccccccccccck",
        "kcccccccccccccck",
        "kcccckcccccccck.",
        "kccckkcccccccck.",
        "kcckkkkkkkkkcck.",
        "kckkkkkkkkkkcck.",
        "kcckkkkkkkkkcck.",
        "kccckkcccccccck.",
        "kcccckcccccccck.",
        "kcccccccccccccck",
        ".kccccccccccccck",
        "..kkkkkkkkkkkkk."
    ],
    mk_coins: [
        "....kkkkk...",
        "...kyyyyyk..",
        "...kooooook.",
        "..kkkkkkkk..",
        ".kyyyyyyyk..",
        ".kooooooook.",
        "kkkkkkkkkk..",
        "kyyyyyyyyk..",
        "koooooooook.",
        "kyyyyyyyyk..",
        "koooooooook.",
        ".kkkkkkkkk.."
    ],
    mk_head: [
        "...kkkkkk...",
        "..kTTTTTTk..",
        ".kTTTTTTTTk.",
        ".kTppppppTk.",
        ".kppppppppk.",
        ".kpkppppkpk.",
        ".kppppppppk.",
        "..kpprrppk..",
        "...kkkkkk...",
        "..kttttttk..",
        ".kttttttttk.",
        ".kttttttttk."
    ],
    mk_pic: [
        "kkkkkkkkkkkk",
        "kcccccccccck",
        "kcbbbbbbbbck",
        "kcbbbbbyybck",
        "kcbbbbbyybck",
        "kcbbgbbbbbck",
        "kcbgggbbgbck",
        "kcggggggggck",
        "kcgGgggGggck",
        "kcccccccccck",
        "kkkkkkkkkkkk"
    ],
    mk_stall: [
        "rrwwrrwwrrww",
        "rrwwrrwwrrww",
        "RkRkRkRkRkRk",
        ".kttttttttk.",
        ".ktkkkkkktk.",
        ".ktkccccktk.",
        ".ktkccccktk.",
        ".kkkkkkkkkk."
    ],
    // tali (diulang ke bawah dengan tileSprite)
    mk_rope: [
        "khhmk",
        "kmhhk",
        "kjmhk",
        "khjmk"
    ],
    mk_cart: [
        "kk...........",
        "kwk..........",
        ".kwkkkkkkkkkk",
        ".kwwwwwwwwwwk",
        ".kwwkwwkwwwk.",
        "..kwwwwwwwwk.",
        "..kwkwwkwwk..",
        "..kwwwwwwwk..",
        "...kkkkkkkk..",
        "...kwk..kwk..",
        "....k....k..."
    ],
    mk_check: [
        ".........kk",
        "........kgk",
        ".......kgk.",
        "kk....kgk..",
        "kgk..kgk...",
        ".kgkkgk....",
        "..kggk.....",
        "...kk......"
    ],
    mk_lock: [
        "...kkkkk...",
        "..kEEEEEk..",
        ".kEk...kEk.",
        ".kEk...kEk.",
        "kkkkkkkkkkk",
        "kyyyyyyyyyk",
        "kyyyykyyyyk",
        "kyyyykyyyyk",
        "koooooooook",
        "kkkkkkkkkkk"
    ]
};
const MK_PAL = { ...PF_PAL, p: "#f3c79a", h: "#e2b77f", m: "#b8864f", j: "#7a5530" };

// tombol merah pixel (digambar dari kode): mk_red (normal), mk_redP (ditekan), mk_redOff (tidak bisa diklik)
const MK_RED = {
    w: 340, h: 100, u: 4,
    normal:  { out: 0x3b1414, body: 0xd94a40, hi: 0xf58c7c, sh: 0xa8322c, drop: 0x6e1d1a },
    pressed: { out: 0x3b1414, body: 0xc23d35, hi: 0xe07466, sh: 0x8f2a25, drop: 0x6e1d1a },
    off:     { out: 0x4a2a28, body: 0xa8746e, hi: 0xc4958e, sh: 0x8a5d58, drop: 0x5a3a36 }
};
function mkMakeRedButtons(scene) {
    const R = MK_RED, u = R.u, W = R.w, H = R.h;
    // kotak dengan sudut membulat bertangga (gaya pixel), r = jari-jari dalam satuan u
    const R5 = [5, 3, 2, 1, 1];   // lekukan tiap baris dari atas (makin besar makin bulat)
    const step = (g, x, y, w, h, col, inset = 0) => {
        g.fillStyle(col, 1);
        const prof = R5.map((v) => Math.max(0, v - inset));
        const r = prof.length;
        for (let i = 0; i < r; i++) {
            const d = prof[i] * u;
            g.fillRect(x + d, y + i * u, w - 2 * d, u);              // baris atas
            g.fillRect(x + d, y + h - (i + 1) * u, w - 2 * d, u);    // baris bawah
        }
        g.fillRect(x, y + r * u, w, h - 2 * r * u);
    };
    [["mk_red", R.normal, false], ["mk_redP", R.pressed, true], ["mk_redOff", R.off, false]].forEach(([key, c, pressed]) => {
        if (scene.textures.exists(key)) return;
        const g = scene.make.graphics({ add: false });
        const oy = pressed ? 2 * u : 0, bh = H - 2 * u;
        if (!pressed) step(g, 0, 2 * u, W, bh, c.drop);            // bayangan bawah
        step(g, 0, oy, W, bh, c.out);                              // garis luar
        step(g, u, oy + u, W - 2 * u, bh - 2 * u, c.hi, 1);        // tepi terang (atas/kiri)
        step(g, 2 * u, oy + 2 * u, W - 3 * u, bh - 3 * u, c.sh, 1);   // tepi gelap (bawah/kanan)
        step(g, 2 * u, oy + 2 * u, W - 4 * u, bh - 5 * u, c.body, 2); // isi
        g.fillStyle(0xffffff, 0.45).fillRect(5 * u, oy + 2 * u, 4 * u, u);   // kilau kecil
        g.generateTexture(key, W, H);
        g.destroy();
    });
}

function mkMakeIcons(scene) {
    pfMakeIcons(scene);   // dari profile.js: selotip, sparkle, tanda tanya
    mkMakeRedButtons(scene);
    Object.keys(MK_ICONS).forEach((k) => {
        if (!scene.textures.exists(k)) scene.textures.generate(k, { data: MK_ICONS[k], pixelWidth: k === "mk_rope" ? 3 : 4, palette: MK_PAL });
    });
}

// dipanggil dari preload Lobby (main.js), supaya popup Start juga bisa memakai tombolnya
function loadMarketAssets(scene) {
    Object.entries(MARKET.assets).forEach(([k, f]) => { if (!scene.textures.exists(k)) scene.load.image(k, f); });
}

// ---------- data ----------
function mkToday() { return new Date().toLocaleDateString("en-CA"); }
function mkLoad() {
    let d = {};
    try { d = JSON.parse(localStorage.getItem(MARKET.key)) || {}; } catch (e) { }
    d.owned = d.owned || {};
    if (d.day !== mkToday()) { d.day = mkToday(); d.claimed = false; d.bought = 0; }
    return d;
}
function mkSave(d) { try { localStorage.setItem(MARKET.key, JSON.stringify(d)); } catch (e) { } }
function mkPoints() { return loadPlayer().points || 0; }
function mkSpendPoints(n) {
    const p = loadPlayer();
    if ((p.points || 0) < n) return false;
    p.points -= n; savePlayer(p); return true;
}
function mkTokens() { return getTranslationTokenData().balance; }
function mkAddTokens(n) {
    const d = getTranslationTokenData();
    d.balance += n;
    try { localStorage.setItem("ifventure_translation_tokens", JSON.stringify(d)); } catch (e) { }
}
// karakter yang sudah dibeli (dipakai juga nanti oleh menu Characters)
function isCharacterOwned(id) { return !!mkLoad().owned[id]; }

// ---------- alat bantu tampilan ----------
// papan 9 potong (aset board_*)
function mkBoard(scene, cx, cy, W, H, corner, depth) {
    const s = Math.min(corner, W / 2, H / 2), mw = W - s * 2, mh = H - s * 2;
    const left = cx - W / 2, top = cy - H / 2;
    const x1 = left + s / 2, x3 = left + W - s / 2, y1 = top + s / 2, y3 = top + H - s / 2;
    const parts = [
        ["board_upperleft", x1, y1, s, s], ["board_middleup", cx, y1, mw, s], ["board_upperright", x3, y1, s, s],
        ["board_middleleft", x1, cy, s, mh], ["board_middle", cx, cy, mw, mh], ["board_middleright", x3, cy, s, mh],
        ["board_lowerleft", x1, y3, s, s], ["board_middledown", cx, y3, mw, s], ["board_lowerright", x3, y3, s, s]
    ];
    return parts.map(([k, x, y, w, h]) => scene.add.image(x, y, k).setDisplaySize(w, h).setScrollFactor(0).setDepth(depth));
}

// tombol 3 potong krem (btn_left/middle/right)
function mkBtn3(scene, x, y, w, h, depth) {
    const L = scene.textures.get("btn_left").getSourceImage(), R = scene.textures.get("btn_right").getSourceImage();
    const lw = L.width * (h / L.height), rw = R.width * (h / R.height), bmw = Math.max(1, w - lw - rw);
    return [
        scene.add.image(x - w / 2 + lw / 2, y, "btn_left").setDisplaySize(lw, h),
        scene.add.image(x - w / 2 + lw + bmw / 2, y, "btn_middle").setDisplaySize(bmw, h),
        scene.add.image(x + w / 2 - rw / 2, y, "btn_right").setDisplaySize(rw, h)
    ].map((o) => o.setScrollFactor(0).setDepth(depth));
}

// gembok dari aset (cadangan: gembok pixel buatan kode)
function mkLockImg(scene, x, y, size) {
    const key = scene.textures.exists(MARKET.lockKey) ? MARKET.lockKey : "mk_lock";
    const im = scene.add.image(x, y, key);
    im.setScale(size / Math.max(im.width, im.height));
    return im;
}

// potret yang dipotong pas ke jendela ww x wh. Titik (0,0) = pojok kiri atas jendela.
function mkPortrait(scene, key, crop, ww, wh) {
    if (!scene.textures.exists(key)) return scene.add.image(ww / 2, wh / 2, "pf_q").setScale(2).setTint(0x6b7177);
    const src = scene.textures.get(key).getSourceImage();
    const cw = Math.min(crop.w, src.width - crop.x), ch = Math.min(src.height - crop.y, Math.round(cw * wh / ww)), k = ww / cw;
    return scene.add.image(-crop.x * k, -crop.y * k, key).setOrigin(0, 0).setCrop(crop.x, crop.y, cw, ch).setScale(k);
}

// ===================================
// POPUP YA / BATAL (dipakai di Market dan tombol Start)
// ===================================
function mkConfirm(scene, o) {
    mkMakeIcons(scene);
    const D = o.depth ?? 2000, cx = 960, cy = 540, W = o.w || 640, H = o.h || 400;
    const objs = [];
    const add = (g, d = 0) => { g.setScrollFactor(0).setDepth(D + d); objs.push(g); return g; };
    const ov = add(scene.add.rectangle(cx, cy, 1920, 1080, 0x000000, 1).setAlpha(0).setInteractive(), 0);
    ov.on("pointerdown", (p, lx, ly, e) => e && e.stopPropagation && e.stopPropagation());
    const box = [];
    mkBoard(scene, cx, cy, W, H, 130, D + 1).forEach((b) => { objs.push(b); box.push(b); });
    if (o.title) {
        const t = add(scene.add.text(cx - 5, cy - H / 2 + 27, o.title, { fontFamily: "Kronika", fontSize: "36px", color: "#4D1A13" }).setOrigin(0.5), 4);
        const sw = 512 * 0.28, hh = 392 * 0.28, midW = Math.max(110, t.width + 40), sx = cx - (sw * 2 + midW) / 2, hy = cy - H / 2 + 36;
        box.push(t,
            add(scene.add.image(sx + sw / 2, hy, "headlineLeft").setDisplaySize(sw, hh), 3),
            add(scene.add.image(sx + sw + midW / 2, hy, "headlineMiddle").setDisplaySize(midW, hh), 3),
            add(scene.add.image(sx + sw + midW + sw / 2, hy, "headlineRight").setDisplaySize(sw, hh), 3));
    }
    const msg = add(scene.add.text(cx, cy - 30 + (o.title ? 15 : 0), o.text, {
        fontFamily: "Kronika", fontSize: (o.size || 30) + "px", color: "#4D1A13", align: "center", wordWrap: { width: W - 140 }, lineSpacing: 6
    }).setOrigin(0.5), 3);
    box.push(msg);
    const by = cy + H / 2 - 95, bw = 220, bh = 66;
    // tombol Ya (merah)
    // o.single = true: hanya satu tombol (misalnya "OK"), di tengah
    const yx = o.single ? cx : cx + 130;
    const yes = add(scene.add.image(yx, by, "mk_red").setDisplaySize(bw, bh), 3);
    const yesT = add(scene.add.text(yx, by - 2, o.yes || "Yes", { fontFamily: "Kronika", fontSize: "30px", color: "#ffffff" }).setOrigin(0.5), 4);
    box.push(yes, yesT);
    let noParts = [], noT = null, zn = null;
    if (!o.single) {
        // tombol Batal (krem)
        noParts = mkBtn3(scene, cx - 130, by, bw, bh, D + 3);
        noParts.forEach((p) => objs.push(p));
        noT = add(scene.add.text(cx - 130, by - 2, o.no || "Cancel", { fontFamily: "Kronika", fontSize: "30px", color: "#4D1A13" }).setOrigin(0.5), 4);
        box.push(...noParts, noT);
        zn = add(scene.add.zone(cx - 130, by, bw, bh).setInteractive({ useHandCursor: true }), 6);
    }
    const zy = add(scene.add.zone(yx, by, bw, bh).setInteractive({ useHandCursor: true }), 6);
    let done = false;
    const press = (img, txt) => { scene.tweens.add({ targets: [img, txt].flat(), scaleY: "*=0.92", duration: 70, yoyo: true }); };
    const finish = (ok) => {
        if (done) return; done = true;
        SFX.play(ok ? "confirm" : "click");
        scene.tweens.add({ targets: box, y: "-=900", duration: 350, ease: "Back.In" });
        scene.tweens.add({
            targets: ov, alpha: 0, duration: 350, onComplete: () => {
                objs.forEach((g) => g.active && g.destroy());
                if (ok && o.onYes) o.onYes(); else if (!ok && o.onNo) o.onNo();
            }
        });
    };
    zy.on("pointerdown", () => { yes.setTexture("mk_redP"); yesT.y = by + 2; });
    zy.on("pointerout", () => { yes.setTexture("mk_red"); yesT.y = by - 2; });
    zy.on("pointerup", () => { press(yes, yesT); finish(true); });
    if (zn) zn.on("pointerup", () => { press(noParts, noT); finish(false); });

    SFX.play("boardDrop");
    box.forEach((b) => { b.y -= 900; });
    scene.tweens.add({ targets: ov, alpha: 0.55, duration: 250 });
    scene.tweens.add({ targets: box, y: "+=900", duration: 550, ease: "Back.Out" });
}

// popup pemberitahuan dengan satu tombol OK (misalnya Gallery "Coming Soon")
function mkNotice(scene, title, text, onClose) {
    mkConfirm(scene, { title, text, single: true, yes: "OK", h: 420, size: 28, onYes: onClose });
}

// ===================================
// BUKA MARKET (dari lobby)
// ===================================
function openMarket(lobby) {
    if (lobby.scene.isActive("Market")) return;
    lobby.scene.pause();
    lobby.scene.launch("Market");
}

class MarketScene extends Phaser.Scene {
    constructor() { super({ key: "Market" }); }

    preload() { loadMarketAssets(this); }

    create() {
        mkMakeIcons(this);
        const M = MARKET, D = M.depth;
        // scene ini dipakai ulang setiap Market dibuka, jadi tanda "sedang menutup" harus direset.
        // (dulu tidak direset, sehingga tombol back hanya bekerja sekali sampai halaman di-refresh)
        this.closing = false;
        this.busy = true;
        this.tab = null;
        this.view = [];
        this.timers = [];
        this.selected = null;

        // latar: kelas (sama seperti Guidebook), sedikit buram, lalu kios di depannya
        if (this.textures.exists("classroom")) {
            const room = this.add.image(960, 540, "classroom").setDisplaySize(1920, 1080).setDepth(D - 1);
            if (room.preFX) room.preFX.addBlur(1, 2, 2, 1.2);
        }
        this.dim = this.add.rectangle(960, 540, 1920, 1080, 0x1b0f08, 1).setAlpha(0).setDepth(D);
        this.tweens.add({ targets: this.dim, alpha: 0.25, duration: 250 });
        this.bg = this.add.image(960, 540, "mk_bg").setDisplaySize(1920, 1080).setDepth(D + 1).setAlpha(0);
        const bgS = this.bg.scale;
        this.bg.setScale(bgS * 1.06);
        this.tweens.add({ targets: this.bg, alpha: 1, scale: bgS, duration: 380, ease: "Quad.Out" });
        SFX.play("whoosh");

        this.makeSign();
        this.makeBack();
        this.makeBalance();
        this.makeTabs();

        // papan isi (digambar dari kode)
        const B = M.board, bg = this.add.graphics().setDepth(D + 5);
        bg.fillStyle(B.shadow, 0.35).fillRoundedRect(B.x + 10, B.y + 12, B.w, B.h, 28);
        bg.fillStyle(B.line, 1).fillRoundedRect(B.x, B.y, B.w, B.h, 28);
        bg.fillStyle(B.fill, 1).fillRoundedRect(B.x + 7, B.y + 7, B.w - 14, B.h - 14, 22);
        bg.lineStyle(3, B.inner, 1).strokeRoundedRect(B.x + 18, B.y + 18, B.w - 36, B.h - 36, 16);
        // paku kecil di empat sudut
        [[B.x + 30, B.y + 30], [B.x + B.w - 30, B.y + 30], [B.x + 30, B.y + B.h - 30], [B.x + B.w - 30, B.y + B.h - 30]].forEach(([nx, ny]) => {
            bg.fillStyle(0x7a5530, 1).fillCircle(nx, ny, 7);
            bg.fillStyle(0xe2b77f, 1).fillCircle(nx - 2, ny - 2, 3);
        });
        this.board = [bg];
        bg.setAlpha(0); bg.y += 40;
        this.tweens.add({ targets: bg, alpha: 1, y: 0, duration: 380, delay: 200, ease: "Back.Out" });

        this.time.delayedCall(450, () => { this.busy = false; this.showTab("chars"); });
        this.input.keyboard?.on("keydown-ESC", () => this.closeMarket());
        this.events.once("shutdown", () => this.timers.forEach((t) => t.remove(false)));
    }

    // ---------- papan judul gantung ----------
    makeSign() {
        const D = MARKET.depth;
        const c = this.add.container(500, -6).setDepth(D + 35);   // di atas tali tab
        const img = this.add.image(0, 0, "mk_sign").setOrigin(0.5, 0).setScale(0.5);
        // bayangan papan (siluet gelap sedikit ke kanan bawah)
        const shadow = this.add.image(10, 12, "mk_sign").setOrigin(0.5, 0).setScale(0.5).setTintFill(0x2b1a12).setAlpha(0.35);
        // papan gantungnya miring (kanan lebih tinggi), jadi ikon dan tulisan ikut miring
        const tilt = -4;
        const ic = this.add.image(-175, 160, "mk_stall").setScale(2.1).setAngle(tilt);
        const t = this.add.text(40, 146, "Market", { fontFamily: "Kronika", fontSize: "84px", color: "#4D1A13" }).setOrigin(0.5).setAngle(tilt);
        c.add([shadow, img, ic, t]);
        c.setAngle(-16);
        this.tweens.add({ targets: c, angle: -2, duration: 900, ease: "Elastic.Out", delay: 150 });
        this.time.delayedCall(1100, () => this.tweens.add({ targets: c, angle: { from: -2, to: 1 }, duration: 1800, yoyo: true, repeat: -1, ease: "Sine.InOut" }));
    }

    // ---------- tombol kembali ----------
    makeBack() {
        const D = MARKET.depth;
        const [kN, kP] = MARKET.backKeys;
        const has = this.textures.exists(kN);
        const b = this.add.image(85, 80, has ? kN : "mk_back").setDepth(D + 25).setInteractive({ useHandCursor: true });
        const sc = 92 / Math.max(b.width, b.height);
        b.setScale(0);
        this.tweens.add({ targets: b, scale: sc, duration: 300, delay: 300, ease: "Back.Out" });
        b.on("pointerover", () => b.setTint(0xfff0d6));
        b.on("pointerdown", () => { if (has && this.textures.exists(kP)) b.setTexture(kP); });
        b.on("pointerout", () => { b.clearTint(); if (has) b.setTexture(kN); });
        b.on("pointerup", () => { SFX.play("click"); if (has) b.setTexture(kN); this.closeMarket(); });
    }

    closeMarket() {
        if (this.closing) return;
        this.closing = true;
        SFX.play("whoosh");
        this.cameras.main.fadeOut(260, 0, 0, 0);
        this.cameras.main.once("camerafadeoutcomplete", () => {
            const lobby = this.scene.get("Lobby");
            this.scene.stop();
            if (lobby) lobby.scene.resume();
        });
    }

    // ---------- saldo poin + token ----------
    makeBalance() {
        const D = MARKET.depth;
        const mk = (x, w, icon, val) => {
            const c = this.add.container(x, 172).setDepth(D + 20);
            const g = this.add.graphics();
            g.fillStyle(0x2b1a12, 0.4).fillRoundedRect(-w / 2 + 6, -36 + 8, w, 62, 31);   // bayangan
            g.fillStyle(0xfbe3c4, 1).fillRoundedRect(-w / 2, -36, w, 62, 31);
            g.lineStyle(4, 0x3b2418, 1).strokeRoundedRect(-w / 2, -36, w, 62, 31);
            const ic = this.add.image(-w / 2 + 34, -5, icon);
            ic.setScale(52 / Math.max(ic.width, ic.height));
            const t = this.add.text(w / 2 - 26, -5, String(val), { fontFamily: "King", fontSize: "34px", color: "#4D1A13" }).setOrigin(1, 0.5);
            c.add([g, ic, t]);
            c.setScale(0);
            this.tweens.add({ targets: c, scale: 1, duration: 300, delay: 350, ease: "Back.Out" });
            return { c, ic, t, v: val, base: ic.scale };
        };
        this.ptPill = mk(1420, 230, this.textures.exists("point") ? "point" : "pf_coin", mkPoints());
        this.tkPill = mk(1665, 200, MARKET.tokenIcon, mkTokens());
    }
    // angka saldo berubah pelan-pelan
    bump(pill, to) {
        const c = { v: pill.v };
        pill.v = to;
        this.tweens.add({ targets: c, v: to, duration: 500, ease: "Quad.Out", onUpdate: () => pill.t.setText(String(Math.round(c.v))) });
        this.tweens.add({ targets: pill.c, scale: 1.12, duration: 120, yoyo: true });
        this.tweens.add({ targets: pill.ic, angle: { from: -15, to: 15 }, duration: 90, yoyo: true, repeat: 2, onComplete: () => pill.ic.setAngle(0) });
    }

    // ---------- tab kiri ----------
    makeTabs() {
        const D = MARKET.depth;
        this.tabObjs = {};
        // tali tambang: dari atas ke tab 1, tab 1 ke tab 2, tab 2 ke tab 3
        const ropes = [];
        const segs = [[200, 300], [386, 430], [516, 560]];
        segs.forEach(([y1, y2]) => [205, 395].forEach((rx) => {
            const r = this.add.tileSprite(rx, y1 - 6, 15, y2 - y1 + 12, "mk_rope").setOrigin(0.5, 0).setDepth(D + 29);
            ropes.push(r);
            // ring logam di ujung bawah tali
            const ring = this.add.graphics().setDepth(D + 32);
            ring.fillStyle(0x3b2418, 1).fillCircle(rx, y2 + 2, 9);
            ring.fillStyle(0xd4a537, 1).fillCircle(rx, y2 + 2, 6);
            ring.fillStyle(0xfff1b8, 1).fillCircle(rx - 2, y2, 2);
            ropes.push(ring);
        }));
        ropes.forEach((r) => r.setAlpha(0));
        this.tweens.add({ targets: ropes, alpha: 1, duration: 300, delay: 300 });
        MARKET.tabs.forEach((tb, i) => {
            const y = 340 + i * 130;
            const c = this.add.container(300, y).setDepth(D + 30);   // tab di atas papan & kartu
            const parts = mkBtn3(this, 0, 0, 290, 92, 0);
            // bayangan tab
            const shade = mkBtn3(this, 7, 9, 290, 92, 0).map((o) => o.setTintFill(0x2b1a12).setAlpha(0.35));
            c.add(shade);
            const ic = this.add.image(-88, 0, tb.icon);
            ic.setScale(48 / Math.max(ic.width, ic.height));
            ic.base = ic.scale;
            const t = this.add.text(-48, 0, tb.label, { fontFamily: "Kronika", fontSize: "34px", color: "#4D1A13" }).setOrigin(0, 0.5);
            for (let fs = 34; t.width > 175 && fs > 20; fs -= 2) t.setFontSize(fs + "px");
            c.add([...parts, ic, t]);
            const z = this.add.zone(300, y, 290, 92).setInteractive({ useHandCursor: true }).setDepth(D + 33);
            z.on("pointerover", () => { if (this.tab !== tb.id) parts.forEach((p) => p.setTint(0xfff0d6)); });
            z.on("pointerout", () => { if (this.tab !== tb.id) parts.forEach((p) => p.clearTint()); });
            z.on("pointerup", () => { if (!this.busy && this.tab !== tb.id) { SFX.play("page"); this.showTab(tb.id); } });
            c.x = -300;
            this.tweens.add({ targets: c, x: 300, duration: 420, delay: 150 + i * 90, ease: "Back.Out" });
            this.tabObjs[tb.id] = { c, parts, ic, t };
        });
    }
    setTabLook(id) {
        Object.entries(this.tabObjs).forEach(([k, o]) => {
            const on = k === id;
            this.tweens.killTweensOf(o.c);
            this.tweens.add({ targets: o.c, x: on ? 322 : 300, scale: on ? 1.06 : 1, duration: 200, ease: "Back.Out" });
            o.parts.forEach((p) => on ? p.setTint(0xffe2a0) : p.clearTint());
            if (on) this.tweens.add({ targets: o.ic, angle: { from: -15, to: 0 }, scale: { from: o.ic.base * 1.3, to: o.ic.base }, duration: 300, ease: "Back.Out" });
        });
    }

    // ---------- isi tab ----------
    clearView() {
        this.timers.forEach((t) => t.remove(false));
        this.timers = [];
        const old = this.view;
        this.view = [];
        old.forEach((o) => this.tweens.killTweensOf(o));
        this.tweens.add({ targets: old.filter((o) => o.active), alpha: 0, duration: 140, onComplete: () => old.forEach((o) => o.active && o.destroy()) });
    }
    v(o, d = 10) { o.setDepth(MARKET.depth + d); this.view.push(o); return o; }

    showTab(id) {
        this.tab = id;
        this.setTabLook(id);
        this.clearView();
        const tb = MARKET.tabs.find((t) => t.id === id);
        // label kecil di pojok papan
        const chip = this.makeChip(tb);
        chip.setScale(0);
        this.tweens.add({ targets: chip, scale: 1, duration: 250, ease: "Back.Out" });

        if (id === "chars") this.showChars();
        else if (id === "token") this.showToken();
        else this.showIllu();
    }

    // label kecil (ikon + nama tab) di pojok kiri atas papan
    makeChip(tb) {
        const B = MARKET.board;
        const t = this.add.text(-56, 0, tb.label, { fontFamily: "Kronika", fontSize: "30px", color: "#4D1A13" }).setOrigin(0, 0.5);
        const w = t.width + 110;
        const chip = this.add.container(B.x + 70 + w / 2, B.y + 52);
        const g = this.add.graphics();
        g.fillStyle(0xfbe3c4, 1).fillRoundedRect(-w / 2, -30, w, 60, 30);
        g.lineStyle(3, 0xd9a36f, 1).strokeRoundedRect(-w / 2, -30, w, 60, 30);
        t.x = -w / 2 + 84;
        const ci = this.add.image(-w / 2 + 44, 0, tb.icon);
        ci.setScale(40 / Math.max(ci.width, ci.height));
        chip.add([g, ci, t]);
        this.v(chip, 12);
        return chip;
    }

    // ===================================
    // TAB KARAKTER
    // ===================================
    showChars() {
        const data = mkLoad();
        const cw = 160, ch = 202, gap = 14, x0 = 468, y0 = 352;
        this.cards = [];
        MARKET.chars.forEach((cd, i) => {
            const col = i % 5, row = Math.floor(i / 5);
            const x = x0 + cw / 2 + col * (cw + gap), y = y0 + ch / 2 + row * (ch + 18);
            const c = this.add.container(x, y);
            const bg = this.add.image(0, 0, "mk_card").setDisplaySize(cw, ch);
            const winW = 134, winH = 128;
            const win = this.add.container(-winW / 2, -ch / 2 + 12);
            const wbg = this.add.graphics();
            wbg.fillStyle(0xf9e3cf, 1).fillRoundedRect(0, 0, winW, winH, 10);
            const por = mkPortrait(this, cd.tex, cd.crop || MARKET.cropCard, winW, winH);
            win.add([wbg, por]);
            c.add([bg, win]);
            const owned = !!data.owned[cd.id];
            if (cd.locked) {
                por.setTint(0x4a4a4a).setAlpha(0.75);
                c.add(mkLockImg(this, 0, -ch / 2 + 12 + winH / 2, 64));
            }
            // label bawah: harga / owned / locked
            const pill = this.add.graphics();
            const py = ch / 2 - 32;
            const col2 = cd.locked ? 0xd8d2c8 : owned ? 0xd7f0c2 : 0xfff1c9;
            const line = cd.locked ? 0x8b857b : owned ? 0x5f9a3c : 0xe0b24f;
            pill.fillStyle(col2, 1).fillRoundedRect(-60, py - 20, 120, 40, 20);
            pill.lineStyle(3, line, 1).strokeRoundedRect(-60, py - 20, 120, 40, 20);
            c.add(pill);
            if (cd.locked) {
                c.add(this.add.text(0, py, "Locked", { fontFamily: "King", fontSize: "22px", color: "#5e5a54" }).setOrigin(0.5));
            } else if (owned) {
                c.add([this.add.image(-38, py, "mk_check").setScale(0.75),
                       this.add.text(-20, py, "Owned", { fontFamily: "King", fontSize: "22px", color: "#3f6f2a" }).setOrigin(0, 0.5)]);
            } else {
                const pi = this.add.image(-24, py, this.textures.exists("point") ? "point" : "pf_coin");
                pi.setScale(26 / Math.max(pi.width, pi.height));
                c.add([pi, this.add.text(-6, py, String(cd.price), { fontFamily: "King", fontSize: "24px", color: "#8a5a00" }).setOrigin(0, 0.5)]);
            }
            this.v(c, 12);
            c.setScale(0);
            this.tweens.add({ targets: c, scale: 1, duration: 300, delay: 60 + i * 45, ease: "Back.Out", onStart: () => { if (i % 2 === 0) SFX.play("pop"); } });
            const z = this.v(this.add.zone(x, y, cw, ch).setInteractive({ useHandCursor: true }), 14);
            z.on("pointerover", () => { if (this.selected !== i) this.tweens.add({ targets: c, scale: 1.04, duration: 120 }); });
            z.on("pointerout", () => { if (this.selected !== i) this.tweens.add({ targets: c, scale: 1, duration: 120 }); });
            z.on("pointerup", () => { if (!this.busy) this.selectChar(i); });
            this.cards.push({ c, bg, x, y, por, cd });
        });

        // keterangan di bawah grid
        const hint = this.v(this.add.text(896, 860, "Buy a character to read their full story in the Characters menu.", {
            fontFamily: "King", fontSize: "22px", color: "#9a7650", align: "center", wordWrap: { width: 760 }
        }).setOrigin(0.5), 12);
        hint.setAlpha(0);
        this.tweens.add({ targets: hint, alpha: 1, duration: 400, delay: 500 });

        // panel detail
        this.makeDetail();
        this.selected = null;
        this.time.delayedCall(420, () => this.selectChar(0, true));
    }

    makeDetail() {
        const px = 1565, pw = 420, ph = Math.round(pw * 920 / 768), py = 300 + ph / 2;
        this.det = { px, pw, ph, py, top: py - ph / 2, left: px - pw / 2 };
        const panel = this.v(this.add.image(px, py, "mk_panel").setDisplaySize(pw, ph), 11);
        panel.setAlpha(0);
        this.tweens.add({ targets: panel, alpha: 1, duration: 300, delay: 150 });
        this.det.parts = [];
        // tombol beli di bawah panel
        const by = py + ph / 2 + 64, bw = 340, bh = 100;
        this.buyBtn = this.v(this.add.image(px, by, "mk_red").setDisplaySize(bw, bh), 12);
        this.buyCart = this.v(this.add.image(px, by, "mk_cart").setScale(0.95), 13);
        this.buyIc = this.v(this.add.image(px, by, this.textures.exists("point") ? "point" : "pf_coin"), 13);
        this.buyIc.setScale(36 / Math.max(this.buyIc.width, this.buyIc.height));
        this.buyT = this.v(this.add.text(px, by, "", { fontFamily: "Kronika", fontSize: "38px", color: "#ffffff" }).setOrigin(0, 0.5), 13);
        this.buyBy = by;
        const z = this.v(this.add.zone(px, by, bw, bh).setInteractive({ useHandCursor: true }), 14);
        z.on("pointerdown", () => { if (this.buyState === "buy") this.paintBuy(true); });
        z.on("pointerout", () => this.paintBuy());
        z.on("pointerup", () => { if (!this.busy) { this.paintBuy(); this.onBuy(); } });
        [this.buyBtn, this.buyCart, this.buyIc, this.buyT].forEach((o) => o.setAlpha(0));
    }

    selectChar(i, quiet) {
        const card = this.cards[i];
        if (!card) return;
        const prev = this.cards[this.selected];
        if (prev && prev.c.active) {
            prev.bg.setTexture("mk_card");
            this.tweens.killTweensOf(prev.c);
            this.tweens.add({ targets: prev.c, y: prev.y, scale: 1, duration: 150 });
        }
        this.selected = i;
        card.bg.setTexture("mk_cardSel");
        this.tweens.killTweensOf(card.c);
        card.c.setScale(1.06);
        this.tweens.add({ targets: card.c, y: card.y - 6, duration: 700, yoyo: true, repeat: -1, ease: "Sine.InOut" });
        if (!quiet) SFX.play("select");
        this.fillDetail(card.cd);
    }

    fillDetail(cd) {
        const d = this.det, owned = isCharacterOwned(cd.id);
        d.parts.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
        d.parts = [];
        const add = (o, dep = 13) => { o.setDepth(MARKET.depth + dep); d.parts.push(o); this.view.push(o); return o; };
        const L = d.left, T = d.top;

        // foto polaroid kecil
        const fw = 160, fh = 160, fx = L + 112, fy = T + 140;
        const ph = this.add.container(fx, fy);
        const fr = this.add.graphics();
        fr.fillStyle(0x2b1a12, 0.25).fillRect(-fw / 2 - 8 + 6, -fh / 2 - 8 + 6, fw + 16, fh + 34);
        fr.fillStyle(0xfffaf0, 1).fillRect(-fw / 2 - 8, -fh / 2 - 8, fw + 16, fh + 34);
        fr.lineStyle(3, 0x2b1a12, 1).strokeRect(-fw / 2 - 8, -fh / 2 - 8, fw + 16, fh + 34);
        fr.fillStyle(0xf9e3cf, 1).fillRect(-fw / 2, -fh / 2, fw, fh);
        const pw = this.add.container(-fw / 2, -fh / 2);
        const por = mkPortrait(this, cd.tex, cd.cropPhoto || MARKET.cropPhoto, fw, fh);
        pw.add(por);
        const ln = this.add.graphics();
        ln.lineStyle(2, 0x2b1a12, 1).strokeRect(-fw / 2, -fh / 2, fw, fh);
        ph.add([fr, pw, ln]);
        if (cd.locked) { por.setTint(0x4a4a4a).setAlpha(0.75); ph.add(mkLockImg(this, 0, 0, 80)); }
        ph.setAngle(-5);
        add(ph, 13);
        const tape = add(this.add.image(fx - 40, fy - fh / 2 - 6, "pf_tape").setAngle(-25).setAlpha(0.88).setScale(0.9), 15);
        ph.setScale(0.4);
        this.tweens.add({ targets: ph, scale: 1, duration: 300, ease: "Back.Out" });
        tape.setScale(1.5).setAlpha(0);
        this.tweens.add({ targets: tape, scale: 0.9, alpha: 0.88, duration: 160, delay: 200, onStart: () => SFX.play("thud") });

        // nama + traits
        const nx = L + 222, nameW = d.pw - 222 - 22;
        const nm = add(this.add.text(nx, T + 58, cd.locked ? "???" : cd.name, {
            fontFamily: "Karmatic", fontSize: "38px", color: cd.locked ? "#6b7177" : cd.color
        }).setOrigin(0, 0.5));
        for (let fs = 38; nm.width > nameW && fs > 18; fs -= 2) nm.setFontSize(fs + "px");
        const traits = cd.locked ? ["???"] : cd.traits;
        traits.forEach((tr, k) => {
            const tt = add(this.add.text(nx + 4, T + 112 + k * 34, "• " + tr, { fontFamily: "King", fontSize: "22px", color: "#7a4a1e" }).setOrigin(0, 0.5));
            tt.setAlpha(0); tt.x += 20;
            this.tweens.add({ targets: tt, alpha: 1, x: tt.x - 20, duration: 220, delay: 120 + k * 80 });
        });

        // deskripsi + kalimat khas (di bawah garis panjang)
        const ly = T + d.ph * 500 / 920 + 18;
        const desc = cd.locked
            ? "This character hasn't appeared yet. Keep playing to meet them!"
            : cd.desc;
        const dt = add(this.add.text(L + 32, ly, desc, {
            fontFamily: "King", fontSize: "20px", color: "#4D1A13", wordWrap: { width: d.pw - 64 }, lineSpacing: 4
        }));
        if (!cd.locked) {
            add(this.add.text(L + 32, ly + dt.height + 12, "“" + cd.quote + "”", {
                fontFamily: "King", fontSize: "20px", color: "#a8703f", wordWrap: { width: d.pw - 64 }, lineSpacing: 4
            }));
        }
        [nm].forEach((o) => { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 200 }); });

        // tombol beli
        this.curChar = cd;
        this.buyState = cd.locked ? "locked" : owned ? "owned" : mkPoints() >= cd.price ? "buy" : "poor";
        [this.buyBtn, this.buyCart, this.buyIc, this.buyT].forEach((o) => o.setAlpha(1));
        this.paintBuy();
    }

    // isi tombol beli: ikon keranjang + ikon poin + harga (atau tulisan Owned / Locked)
    paintBuy(pressed) {
        if (!this.buyBtn || !this.buyBtn.active || !this.curChar) return;
        const s = this.buyState, cd = this.curChar, px = this.det.px;
        const y = this.buyBy + (pressed ? 4 : -4);
        this.buyBtn.setTexture(s === "buy" ? (pressed ? "mk_redP" : "mk_red") : "mk_redOff");
        if (s === "buy" || s === "poor") {
            const a = s === "buy" ? 1 : 0.75;
            this.buyT.setText(String(cd.price)).setAlpha(a);
            const cartW = this.buyCart.displayWidth, icW = this.buyIc.displayWidth, gap1 = 22, gap2 = 8;
            const total = cartW + gap1 + icW + gap2 + this.buyT.width;
            let x = px - total / 2;
            this.buyCart.setVisible(true).setAlpha(a).setPosition(x + cartW / 2, y);
            x += cartW + gap1;
            this.buyIc.setVisible(true).setAlpha(a).setPosition(x + icW / 2, y);
            x += icW + gap2;
            this.buyT.setOrigin(0, 0.5).setPosition(x, y);
        } else {
            this.buyCart.setVisible(false);
            this.buyIc.setVisible(false);
            this.buyT.setText(s === "owned" ? "Owned" : "Locked").setAlpha(0.85).setOrigin(0.5).setPosition(px, y);
        }
    }

    toast(text, x, y) {
        const t = this.add.text(x, y, text, { fontFamily: "King", fontSize: "24px", color: "#ffffff", backgroundColor: "#7a1f2b", padding: { x: 14, y: 6 } })
            .setOrigin(0.5).setDepth(MARKET.depth + 40);
        t.setScale(0);
        this.tweens.add({ targets: t, scale: 1, duration: 200, ease: "Back.Out" });
        this.tweens.add({ targets: t, y: y - 40, alpha: 0, delay: 1100, duration: 400, onComplete: () => t.destroy() });
    }
    shake(objs) {
        objs.forEach((o) => {
            const x = o.x;
            this.tweens.add({ targets: o, x: x + 8, duration: 50, yoyo: true, repeat: 3, onComplete: () => { o.x = x; } });
        });
    }

    onBuy() {
        const cd = this.curChar;
        if (!cd) return;
        if (this.buyState === "poor") {
            SFX.play("locked");
            this.shake([this.buyBtn, this.buyT, this.buyIc, this.buyCart, this.ptPill.c]);
            this.toast("Not enough points!", this.det.px, this.buyBy - 70);
            return;
        }
        if (this.buyState !== "buy") { SFX.play("locked"); this.shake([this.buyBtn, this.buyT]); return; }
        SFX.play("click");
        this.busy = true;
        mkConfirm(this, {
            depth: MARKET.depth + 100, title: "Market",
            text: "Buy " + cd.name + " for " + cd.price + " points?",
            yes: "Buy", no: "Cancel",
            onNo: () => { this.busy = false; },
            onYes: () => this.buyChar(cd)
        });
    }

    buyChar(cd) {
        if (!mkSpendPoints(cd.price)) { this.busy = false; return; }
        const d = mkLoad();
        d.owned[cd.id] = true;
        mkSave(d);
        this.bump(this.ptPill, mkPoints());
        const card = this.cards[this.selected];
        // koin terbang dari saldo ke kartu
        for (let k = 0; k < 6; k++) {
            const coin = this.add.image(this.ptPill.c.x - 80, 165, this.textures.exists("point") ? "point" : "pf_coin").setDepth(MARKET.depth + 45);
            coin.setScale(30 / Math.max(coin.width, coin.height));
            this.tweens.add({
                targets: coin, x: card.x + Phaser.Math.Between(-30, 30), y: card.y + Phaser.Math.Between(-30, 30), duration: 500, delay: k * 70, ease: "Cubic.In",
                onComplete: () => { SFX.play("coin"); coin.destroy(); }
            });
        }
        this.time.delayedCall(950, () => {
            SFX.play("levelUp");
            // kilat putih + kartu melompat
            const fl = this.add.rectangle(card.x, card.y, 160, 202, 0xffffff, 1).setDepth(MARKET.depth + 30);
            this.tweens.add({ targets: fl, alpha: 0, duration: 450, onComplete: () => fl.destroy() });
            for (let k = 0; k < 10; k++) {
                const sp = this.add.image(card.x, card.y, "pf_sparkle").setDepth(MARKET.depth + 31).setScale(0.6);
                this.tweens.add({ targets: sp, x: card.x + Phaser.Math.Between(-110, 110), y: card.y + Phaser.Math.Between(-130, 110), scale: 0, angle: 180, duration: 650, onComplete: () => sp.destroy() });
            }
            const sel = this.selected;
            this.showTabKeepSel(sel);
        });
    }
    // gambar ulang tab karakter (label kartu jadi Owned) lalu pilih kartu yang sama
    showTabKeepSel(i) {
        this.clearView();
        this.tab = "chars";
        const tb = MARKET.tabs[1];
        this.makeChip(tb);
        this.showChars();
        this.time.delayedCall(440, () => {
            this.selectChar(i, true);
            const c = this.cards[i];
            if (c) {
                const st = this.add.text(c.x, c.y - 20, "OWNED!", { fontFamily: "Karmatic", fontSize: "34px", color: "#3f6f2a", stroke: "#ffffff", strokeThickness: 6 })
                    .setOrigin(0.5).setDepth(MARKET.depth + 32).setAngle(-12).setScale(3).setAlpha(0);
                this.tweens.add({ targets: st, scale: 1, alpha: 1, duration: 260, ease: "Back.Out", onComplete: () => SFX.play("thud") });
                this.tweens.add({ targets: st, alpha: 0, delay: 1300, duration: 400, onComplete: () => st.destroy() });
            }
            this.busy = false;
        });
    }

    // ===================================
    // TAB TOKEN
    // ===================================
    showToken() {
        const T = MARKET.token;
        const cw = 360, ch = Math.round(360 * 968 / 768), cy = 615;
        const mkCard = (x, delay) => {
            const c = this.add.container(x, cy);
            c.add(this.add.image(0, 0, "mk_card").setDisplaySize(cw, ch));
            this.v(c, 12);
            c.setScale(0);
            this.tweens.add({ targets: c, scale: 1, duration: 320, delay, ease: "Back.Out", onStart: () => SFX.play("pop") });
            return c;
        };
        // tombol merah di kartu token. cart = true: isi ikon keranjang + poin + harga
        const btn = (c, label, enabled, cart) => {
            const by = ch / 2 - 62;
            const b = this.add.image(0, by, enabled ? "mk_red" : "mk_redOff").setDisplaySize(270, 80);
            const t = this.add.text(0, by - 3, label, { fontFamily: "Kronika", fontSize: "32px", color: "#ffffff" }).setOrigin(0.5).setAlpha(enabled ? 1 : 0.75);
            c.add([b, t]);
            let ic = null, ct = null;
            if (cart) {
                ct = this.add.image(0, by - 3, "mk_cart").setScale(0.78);
                ic = this.add.image(0, by - 3, this.textures.exists("point") ? "point" : "pf_coin");
                ic.setScale(30 / Math.max(ic.width, ic.height));
                const total = ct.displayWidth + 18 + ic.displayWidth + 6 + t.width;
                let x = -total / 2;
                ct.x = x + ct.displayWidth / 2; x += ct.displayWidth + 18;
                ic.x = x + ic.displayWidth / 2; x += ic.displayWidth + 6;
                t.setOrigin(0, 0.5).x = x;
                [ct, ic].forEach((o) => o.setAlpha(enabled ? 1 : 0.75));
                c.add([ct, ic]);
            }
            const set = (on) => {
                b.setTexture(on ? "mk_red" : "mk_redOff");
                [t, ic, ct].forEach((o) => o && o.setAlpha(on ? 1 : 0.75));
            };
            return { b, t, ic, ct, by, set };
        };

        // kotak terang di tengah kartu supaya ikon & hadiah menonjol
        const hiBox = (c) => {
            const g = this.add.graphics();
            g.fillStyle(0xfff6e8, 1).fillRoundedRect(-128, -134, 256, 180, 18);
            g.lineStyle(3, 0xe3b285, 1).strokeRoundedRect(-128, -134, 256, 180, 18);
            c.add(g);
        };
        // susun objek berjejer di tengah (angka = jarak)
        const row = (c, y, list) => {
            const w = list.reduce((a, o) => a + (typeof o === "number" ? o : o.displayWidth), 0);
            let x = -w / 2;
            list.forEach((o) => {
                if (typeof o === "number") { x += o; return; }
                if (o.type === "Text") o.setPosition(x, y); else o.setPosition(x + o.displayWidth / 2, y);
                x += o.displayWidth;
                c.add(o);
            });
        };

        const data = mkLoad();

        // ---- kartu klaim harian ----
        const dc = mkCard(880, 80);
        dc.add(this.add.text(0, -ch / 2 + 55, "Daily Token", { fontFamily: "Kronika", fontSize: "34px", color: "#4D1A13" }).setOrigin(0.5));
        hiBox(dc);
        const cal = this.add.image(0, -62, "mk_calendar");
        cal.setScale(100 / Math.max(cal.width, cal.height));
        dc.add(cal);
        this.tweens.add({ targets: cal, y: -70, duration: 900, yoyo: true, repeat: -1, ease: "Sine.InOut" });
        const gt = this.add.text(0, 0, "+" + T.dailyFree, { fontFamily: "King", fontSize: "34px", color: "#4D1A13" }).setOrigin(0, 0.5);
        const gi = this.add.image(0, 0, MARKET.tokenIcon);
        gi.setScale(42 / Math.max(gi.width, gi.height));
        row(dc, 16, [gt, 10, gi]);
        const left = this.add.text(0, 80, "", { fontFamily: "King", fontSize: "21px", color: "#7a4a1e" }).setOrigin(0.5);
        dc.add(left);
        const db = btn(dc, data.claimed ? "Claimed" : "Claim", !data.claimed, false);
        const dz = this.v(this.add.zone(880, cy + db.by, 270, 76).setInteractive({ useHandCursor: true }), 14);
        dz.on("pointerup", () => {
            if (this.busy) return;
            const dd = mkLoad();
            if (dd.claimed) { SFX.play("locked"); this.shake([db.b, db.t]); this.toast("Come back tomorrow!", 880, cy + db.by - 70); return; }
            dd.claimed = true; mkSave(dd);
            mkAddTokens(T.dailyFree);
            SFX.play("confirm");
            db.set(false); db.t.setText("Claimed");
            this.tweens.add({ targets: cal, angle: { from: -20, to: 20 }, duration: 80, yoyo: true, repeat: 3, onComplete: () => cal.setAngle(0) });
            this.flyTokens(880, cy - 40, T.dailyFree);
            updLeft();
        });
        const updLeft = () => {
            if (!left.active) return;
            if (!mkLoad().claimed) { left.setText("Free tokens every day!"); return; }
            const now = new Date(), mid = new Date(now); mid.setHours(24, 0, 0, 0);
            const s = Math.max(0, Math.floor((mid - now) / 1000));
            const hh = String(Math.floor(s / 3600)).padStart(2, "0"), mm = String(Math.floor(s / 60) % 60).padStart(2, "0"), ss = String(s % 60).padStart(2, "0");
            left.setText("Next claim in " + hh + ":" + mm + ":" + ss);
        };
        updLeft();
        this.timers.push(this.time.addEvent({ delay: 1000, loop: true, callback: updLeft }));

        // ---- kartu beli token ----
        const bc = mkCard(1335, 180);
        bc.add(this.add.text(0, -ch / 2 + 55, "Buy Token", { fontFamily: "Kronika", fontSize: "34px", color: "#4D1A13" }).setOrigin(0.5));
        hiBox(bc);
        const big = this.add.image(0, -62, MARKET.tokenIcon);
        big.setScale(100 / Math.max(big.width, big.height));
        const bigS = big.scale;
        bc.add(big);
        this.tweens.add({ targets: big, angle: { from: -6, to: 6 }, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.InOut" });
        const pri = this.add.image(0, 0, this.textures.exists("point") ? "point" : "pf_coin");
        pri.setScale(32 / Math.max(pri.width, pri.height));
        const pr = this.add.text(0, 0, T.price + " / token", { fontFamily: "King", fontSize: "30px", color: "#4D1A13" }).setOrigin(0, 0.5);
        row(bc, 16, [pri, 8, pr]);
        const today = this.add.text(0, 80, "", { fontFamily: "King", fontSize: "21px", color: "#7a4a1e" }).setOrigin(0.5);
        bc.add(today);
        const canBuy = () => { const dd = mkLoad(); return dd.bought < T.buyLimit && mkPoints() >= T.price; };
        const bb = btn(bc, String(T.price), canBuy(), true);
        const updToday = () => { if (today.active) today.setText("Bought today: " + mkLoad().bought + " / " + T.buyLimit); };
        updToday();
        const bz = this.v(this.add.zone(1335, cy + bb.by, 270, 76).setInteractive({ useHandCursor: true }), 14);
        bz.on("pointerup", () => {
            if (this.busy) return;
            const dd = mkLoad();
            if (dd.bought >= T.buyLimit) { SFX.play("locked"); this.shake([bb.b, bb.t, bb.ic, bb.ct]); this.toast("Daily limit reached!", 1335, cy + bb.by - 70); return; }
            if (mkPoints() < T.price) { SFX.play("locked"); this.shake([bb.b, bb.t, bb.ic, bb.ct, this.ptPill.c]); this.toast("Not enough points!", 1335, cy + bb.by - 70); return; }
            SFX.play("click");
            this.busy = true;
            mkConfirm(this, {
                depth: MARKET.depth + 100, title: "Market",
                text: "Buy 1 token for " + T.price + " points?", yes: "Buy", no: "Cancel",
                onNo: () => { this.busy = false; },
                onYes: () => {
                    if (!mkSpendPoints(T.price)) { this.busy = false; return; }
                    const d2 = mkLoad(); d2.bought++; mkSave(d2);
                    mkAddTokens(1);
                    this.bump(this.ptPill, mkPoints());
                    this.tweens.add({ targets: big, scale: bigS * 1.25, duration: 140, yoyo: true });
                    this.flyTokens(1335, cy - 40, 1);
                    updToday();
                    const ok = canBuy();
                    bb.set(ok);
                    this.busy = false;
                }
            });
        });

        const note = this.v(this.add.text(1110, 920, "Tokens are used to translate dialogues and chats.", { fontFamily: "King", fontSize: "22px", color: "#9a7650" }).setOrigin(0.5), 12);
        note.setAlpha(0);
        this.tweens.add({ targets: note, alpha: 1, duration: 400, delay: 400 });
    }

    // token terbang ke saldo token
    flyTokens(x, y, n) {
        const tx = this.tkPill.c.x - 66, ty = 167;
        for (let k = 0; k < n; k++) {
            const ic = this.add.image(x, y, MARKET.tokenIcon).setDepth(MARKET.depth + 45);
            ic.setScale(46 / Math.max(ic.width, ic.height));
            this.tweens.add({
                targets: ic, x: { from: x, to: tx }, y: { from: y, to: ty }, angle: 360, duration: 650, delay: k * 140, ease: "Cubic.In",
                onComplete: () => {
                    ic.destroy();
                    SFX.play("sparkle");
                    if (k === n - 1) this.bump(this.tkPill, mkTokens());
                }
            });
        }
    }

    // ===================================
    // TAB ILUSTRASI
    // ===================================
    showIllu() {
        // cukup tulisan di tengah papan
        const B = MARKET.board, mx = B.x + B.w / 2, my = B.y + B.h / 2;
        const t = this.v(this.add.text(mx, my - 20, "Coming Soon", { fontFamily: "Karmatic", fontSize: "64px", color: "#7a4a1e" }).setOrigin(0.5), 12);
        const s = this.v(this.add.text(mx, my + 50, "New illustrations will be sold here soon!", { fontFamily: "King", fontSize: "26px", color: "#9a7650" }).setOrigin(0.5), 12);
        t.setScale(0);
        this.tweens.add({ targets: t, scale: 1, duration: 380, ease: "Back.Out",
            onComplete: () => this.tweens.add({ targets: t, y: my - 28, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.InOut" }) });
        s.setAlpha(0);
        this.tweens.add({ targets: s, alpha: 1, duration: 300, delay: 300 });
    }
}
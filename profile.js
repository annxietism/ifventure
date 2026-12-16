// ===================================
// profile.js  -  Papan profil pemain (dibuka dari ikon Profile di lobby)
// Isi: foto MC, nama, level, XP, poin, peta progress Chapter 1
// Ikon kecil (bintang, selotip, daun, ikon peta) digambar langsung dari kode
// ===================================

const PROFILE = {
    title: "Profile",
    depth: 650,
    w: 760, h: 980, corner: 150,
    names: { Kandi: "Srikandi", Juna: "Arjuna" },
    nameColor: { Kandi: "#7a1f2b", Juna: "#1f2f5c" },   // marun / navy
    portraits: { Kandi: "kandiPortrait", Juna: "junaPortrait" },
    // bagian potret yang dipakai (piksel di gambar asli).
    // photo = close up sampai dada di polaroid, face = wajah di penanda peta
    crop: {
        Juna:  { photo: { x: 150, y: 40, w: 470 }, face: { x: 170, y: 0, s: 400 } },
        Kandi: { photo: { x: 150, y: 40, w: 470 }, face: { x: 170, y: 0, s: 400 } }
    },
    photo: { w: 260, h: 240 },         // ukuran jendela foto
    xpSegments: 12,                    // jumlah kotak di bar XP
    leafEvery: 650,                    // ms, jeda daun berguguran
    lines: [                           // kalimat acak saat foto diklik
        "Hi there!",
        "If I study, I will level up!",
        "If it rains, we stay in the tent.",
        "If I had wings, I would fly to camp!",
        "Let's go camping!"
    ],
    // tahap di peta Chapter 1. reach = checkpoint saat tahap ini sudah dicapai
    stages: [
        { icon: "pf_sangga", reach: 1 },
        { icon: "pf_house", reach: 2 },
        { icon: "pf_bus", reach: 4 },
        { icon: "pf_tentS", reach: 6 },
        { icon: "pf_tentS", reach: 7 },
        { icon: "pf_tentS", reach: 8 },
        { icon: "pf_tentS", reach: 9 },
        { icon: "pf_tentS", reach: 10 },
        { icon: "pf_flag", reach: 12 }
    ],
    lastCp: 12,
    assets: [["point", "assets/ui/point.png"], ["xp_icon", "assets/ui/xp.png"]]
};

// ---------- ikon pixel ----------
const PF_PAL = {
    k: "#2b1a12", w: "#ffffff", c: "#f2e3c2", y: "#ffd23f", o: "#f0a020", d: "#b86a12",
    r: "#e0553f", R: "#9e2b22", b: "#7cc4f0", B: "#2c5a9a", g: "#79c450", G: "#3f7f2e",
    t: "#a8703f", T: "#5e3a1f", s: "#ead9a6", S: "#f6ecc9", e: "#a5abb0", E: "#6b7177",
    f: "#ff7a2a", n: "#e98a3a", N: "#a8521c"
};

const PF_ICONS = {
    pf_coin: [
        "....kkkkkk....",
        "..kkyyyyyykk..",
        ".kyywwyyyyyok.",
        ".kywyyyyyyyok.",
        "kyywyooooyyyok",
        "kyyyoyyyyoyyok",
        "kyyyoyyyyoyyok",
        "kyyyoyyyyoyyok",
        "kyyyoyyyyoyyok",
        "kyyyyooooyyook",
        ".kyyyyyyyyyok.",
        ".kyyyyyyyyook.",
        "..kkooooookk..",
        "....kkkkkk...."
    ],
    pf_star: [
        ".......k.......",
        "......kyk......",
        "......kyk......",
        ".....kwyyk.....",
        "kkkkkkwyyykkkkk",
        "kyyyywyyyyyyyok",
        ".kyywyyyyyyyok.",
        "..kyyyyyyyyok..",
        "...kyyyyyyyok..",
        "...kyyyyyyyok..",
        "..kyyyyokyyyok.",
        "..kyyyok.kyyok.",
        ".kyyok....kyok.",
        ".kyok......kok.",
        ".kk.........kk."
    ],
    pf_tape: [
        "s.sSssSsssSssSssSssSs.",
        "ssSssSsssSssSssSssSsss",
        "sSssSsssSssSssSssSssSs",
        "SssSsssSssSssSssSssSss",
        "ssSsssSssSssSssSssSsss",
        "sSsssSssSssSssSssSssSs",
        "SsssSssSssSssSssSssSss",
        ".sSsssSssSssSssSssSs.s"
    ],
    pf_leaf: [
        "......kkk",
        "....kkggk",
        "...kgggGk",
        "..kggGggk",
        ".kgGgggk.",
        ".kGgggk..",
        "kGkkkk...",
        "Gk.......",
        "k........"
    ],
    pf_sparkle: [
        "...w...",
        "...w...",
        "..wyw..",
        "wwyyyww",
        "..wyw..",
        "...w...",
        "...w..."
    ],
    pf_sangga: [
        ".....kk.....",
        "....kTTk....",
        "..kkTttTkk..",
        ".kTttttttTk.",
        "kTttttttttTk",
        "kkkkkkkkkkkk",
        ".kck....kck.",
        ".kck....kck.",
        ".kck....kck.",
        "kkkkkkkkkkkk"
    ],
    pf_house: [
        "....kkkk....",
        "...kRrrRk...",
        "..kRrrrrRk..",
        ".kRrrrrrrRk.",
        "kkkkkkkkkkkk",
        ".kcccccccck.",
        ".kcbbckTkck.",
        ".kcbbckTkck.",
        ".kcccckTkck.",
        ".kkkkkkkkkk."
    ],
    pf_bus: [
        "kkkkkkkkkkkkk.",
        "kyyyyyyyyyyyyk",
        "kybbkbbkbbkbyk",
        "kybbkbbkbbkbyk",
        "kyyyyyyyyyyyyk",
        "kddddddddddddk",
        "kyyyyyyyyyyyok",
        "kkkEEkkkkEEkkk",
        "..kEEk..kEEk..",
        "...kk....kk..."
    ],
    pf_tentS: [
        ".....kk.....",
        "....kGGk....",
        "...kGggGk...",
        "..kGggggGk..",
        "..kGgkkgGk..",
        ".kGgkTTkgGk.",
        "kGgkTTTTkgGk",
        "kkkkkkkkkkkk"
    ],
    pf_flag: [
        "kk..........",
        "kTkkkkkkk...",
        "kTwwkkwwkk..",
        "kTwwkkwwkkk.",
        "kTkkwwkkwwk.",
        "kTkkwwkkwwk.",
        "kTkkkkkkkk..",
        "kT..........",
        "kT..........",
        "kT..........",
        "kkk........."
    ]
};

function pfMakeIcons(scene) {
    const gen = (key, data, px) => {
        if (!scene.textures.exists(key)) scene.textures.generate(key, { data, pixelWidth: px, palette: PF_PAL });
    };
    Object.keys(PF_ICONS).forEach((k) => gen(k, PF_ICONS[k], 4));
    // daun oranye: daun hijau dengan warna diganti
    gen("pf_leaf2", PF_ICONS.pf_leaf.map((r) => r.replace(/g/g, "n").replace(/G/g, "N")), 4);
    gen("pf_q", ["..kkkk..", ".kwwwwk.", "kwwkkwwk", "....kwwk", "...kwwk.", "...kwk..", "........", "...kwk..", "...kkk.."], 4);
}

// ---------- data ----------
function pfData() {
    const save = loadGameSave();
    const p = loadPlayer();
    const lv = getPlayerLevel(p);
    const hist = save.checkpointHistory || {};
    const cp = Math.max(save.checkpoint?.cp ?? 0, ...Object.keys(hist).map(Number).filter((n) => !isNaN(n)), 0);
    const ch = save.selectedCharacter;
    return {
        char: ch,
        name: PROFILE.names[ch] || "???",
        nameColor: PROFILE.nameColor[ch] || "#4D1A13",
        portrait: PROFILE.portraits[ch],
        crop: PROFILE.crop[ch] || PROFILE.crop.Juna,
        level: lv.level,
        xp: lv.current,
        need: lv.need,
        isMax: lv.level >= REWARD.maxLevel && lv.current >= lv.need,
        points: p.points || 0,
        cp,
        percent: Math.round(Math.min(cp, PROFILE.lastCp) / PROFILE.lastCp * 100)
    };
}

// ===================================
// BUKA PAPAN PROFIL
// ===================================
function openProfile(scene) {
    if (scene.profileOpen) return;
    scene.profileOpen = true;
    pfMakeIcons(scene);
    // ikon XP dan poin (dipakai juga di banner chat). Kalau belum dimuat di lobby, muat dulu.
    const need = PROFILE.assets.filter(([k]) => !scene.textures.exists(k));
    if (need.length) {
        need.forEach(([k, f]) => scene.load.image(k, f));
        scene.load.once("complete", () => buildProfile(scene));
        scene.load.start();
    } else {
        buildProfile(scene);
    }
}

function buildProfile(scene) {
    const P = PROFILE, D = pfData(), U = REWARD.ui;
    const cx = 960, cy = 540, W = P.w, H = P.h;
    const left = cx - W / 2, top = cy - H / 2, right = cx + W / 2, bottom = cy + H / 2;
    const all = [], items = [], timers = [];
    let busy = true;
    const add = (o, d = 0) => { o.setScrollFactor(0).setDepth(P.depth + d); all.push(o); return o; };
    const put = (o, d) => { add(o, d); items.push(o); return o; };   // ikut animasi turun/naik papan
    const later = (ms, fn) => { const t = scene.time.delayedCall(ms, fn); timers.push(t); return t; };
    const hex = (c) => typeof c === "string" ? parseInt(c.replace("#", ""), 16) : c;

    // gelap di belakang + penahan klik
    const overlay = add(scene.add.rectangle(cx, cy, 1920, 1080, 0x000000, 1).setAlpha(0).setInteractive(), 0);

    // ---------- papan 9 potong ----------
    const s = P.corner, mw = W - s * 2, mh = H - s * 2;
    const x1 = left + s / 2, x3 = right - s / 2, y1 = top + s / 2, y3 = bottom - s / 2;
    const pc = (k, x, y, w, h) => put(scene.add.image(x, y, k).setDisplaySize(w, h), 1);
    pc("board_upperleft", x1, y1, s, s);   pc("board_middleup", cx, y1, mw, s);   pc("board_upperright", x3, y1, s, s);
    pc("board_middleleft", x1, cy, s, mh); pc("board_middle", cx, cy, mw, mh);    pc("board_middleright", x3, cy, s, mh);
    pc("board_lowerleft", x1, y3, s, s);   pc("board_middledown", cx, y3, mw, s); pc("board_lowerright", x3, y3, s, s);

    // pita judul
    const title = put(scene.add.text(cx - 5, top + 27, P.title, { fontFamily: "Kronika", fontSize: "40px", color: "#4D1A13" }).setOrigin(0.5), 5);
    const sw = 512 * 0.3, hh = 392 * 0.3, midW = Math.max(120, title.width + 40), sx = cx - (sw * 2 + midW) / 2, hy = top + 38;
    put(scene.add.image(sx + sw / 2, hy, "headlineLeft").setDisplaySize(sw, hh), 4);
    put(scene.add.image(sx + sw + midW / 2, hy, "headlineMiddle").setDisplaySize(midW, hh), 4);
    put(scene.add.image(sx + sw + midW + sw / 2, hy, "headlineRight").setDisplaySize(sw, hh), 4);

    // tombol X
    const xb = put(scene.add.image(right - 22, top + 22, "quitPressed").setDisplaySize(72, 72).setInteractive({ useHandCursor: true }), 20);
    xb.on("pointerup", () => { if (!busy) { SFX.play("click"); close(); } });
    const onEsc = () => { if (!busy) close(); };
    if (scene.input.keyboard) scene.input.keyboard.on("keydown-ESC", onEsc);

    // ---------- foto polaroid ----------
    const ph = P.photo, phX = left + 70 + ph.w / 2 + 14, phY = top + 140 + ph.h / 2 + 14;
    const photo = scene.add.container(phX, phY);
    const frame = scene.add.graphics();
    const fx = -ph.w / 2 - 14, fy = -ph.h / 2 - 14, fw = ph.w + 28, fh = ph.h + 74;
    frame.fillStyle(0x2b1a12, 0.25).fillRect(fx + 8, fy + 8, fw, fh);         // bayangan
    frame.fillStyle(0xfffaf0, 1).fillRect(fx, fy, fw, fh);
    frame.lineStyle(4, 0x2b1a12, 1).strokeRect(fx, fy, fw, fh);
    // latar foto: dinding krem-persik dengan pola titik pixel + lantai
    const bx = -ph.w / 2, by = -ph.h / 2;
    frame.fillStyle(0xf9e3cf, 1).fillRect(bx, by, ph.w, ph.h);
    frame.fillStyle(0xf2cdb0, 1);
    for (let yy = 10, row = 0; yy < ph.h - 40; yy += 22, row++) {
        for (let xx = (row % 2) ? 22 : 11; xx < ph.w; xx += 22) frame.fillRect(bx + xx - 3, by + yy - 3, 6, 6);
    }
    frame.fillStyle(0xe8b48f, 1).fillRect(bx, by + ph.h - 38, ph.w, 38);
    frame.fillStyle(0xd99a72, 1).fillRect(bx, by + ph.h - 38, ph.w, 5);
    photo.add(frame);
    let mc = null;
    if (D.portrait && scene.textures.exists(D.portrait)) {
        const src = scene.textures.get(D.portrait).getSourceImage();
        const c = D.crop.photo;
        const cw = Math.min(c.w, src.width - c.x), chh = Math.min(src.height - c.y, Math.round(cw * ph.h / ph.w));
        const k = ph.w / cw;
        // setCrop memotong dari posisi asli, jadi gambar digeser supaya potongan pas di jendela
        mc = scene.add.image(bx - c.x * k, by - c.y * k, D.portrait).setOrigin(0, 0).setCrop(c.x, c.y, cw, chh).setScale(k);
        photo.add(mc);
    } else {
        photo.add(scene.add.image(0, -10, "pf_q").setScale(2.2).setTint(0x6b7177));
    }
    const lineG = scene.add.graphics();
    lineG.lineStyle(3, 0x2b1a12, 1).strokeRect(bx, by, ph.w, ph.h);
    photo.add(lineG);
    const caption = scene.add.text(0, ph.h / 2 + 30, D.name, { fontFamily: "King", fontSize: "26px", color: "#4D1A13" }).setOrigin(0.5);
    photo.add(caption);
    photo.setAngle(-4);
    put(photo, 6);
    // selotip di dua pojok atas
    const tapeL = put(scene.add.image(phX - ph.w / 2 + 4, phY - ph.h / 2 - 14, "pf_tape").setAngle(-35).setAlpha(0.88), 8);
    const tapeR = put(scene.add.image(phX + ph.w / 2 - 4, phY - ph.h / 2 - 20, "pf_tape").setAngle(30).setAlpha(0.88), 8);
    // klik foto: MC melompat + bicara
    const hit = add(scene.add.zone(phX, phY + 20, fw, fh).setInteractive({ useHandCursor: true }), 9);
    let bubble = null;
    hit.on("pointerup", () => {
        if (busy) return;
        SFX.play("boing");
        scene.tweens.add({ targets: photo, y: phY - 30, angle: 3, duration: 160, ease: "Quad.Out", yoyo: true,
            onComplete: () => photo.setAngle(-4) });
        say(Phaser.Utils.Array.GetRandom(P.lines));
    });
    function say(text) {
        if (bubble) bubble.destroy();
        const t = scene.add.text(0, 0, text, { fontFamily: "King", fontSize: "24px", color: "#2b1a12", wordWrap: { width: 300 }, align: "center" }).setOrigin(0.5);
        const bw = t.width + 36, bh = t.height + 26;
        const g = scene.add.graphics();
        g.fillStyle(0xffffff, 1).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        g.lineStyle(4, 0x2b1a12, 1).strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
        g.fillStyle(0xffffff, 1).fillTriangle(-30, bh / 2 - 2, -8, bh / 2 - 2, -34, bh / 2 + 20);
        g.lineStyle(4, 0x2b1a12, 1).lineBetween(-30, bh / 2, -34, bh / 2 + 20).lineBetween(-34, bh / 2 + 20, -8, bh / 2);
        bubble = add(scene.add.container(phX + 120, phY - ph.h / 2 - 60, [g, t]), 30);
        bubble.setScale(0);
        SFX.play("pop");
        scene.tweens.add({ targets: bubble, scale: 1, duration: 260, ease: "Back.Out" });
        const me = bubble;
        later(1800, () => { if (me.active) scene.tweens.add({ targets: me, scale: 0, alpha: 0, duration: 200, onComplete: () => me.destroy() }); });
    }

    // ---------- kolom kanan: nama, level, status ----------
    const colX = phX + ph.w / 2 + 64;
    const nameT = put(scene.add.text(colX, top + 205, D.name, { fontFamily: "Karmatic", fontSize: "54px", color: D.nameColor }).setOrigin(0, 0.5), 6);
    // nama panjang (misalnya Srikandi) dikecilkan sampai muat di dalam board
    const nameMaxW = right - 70 - colX;
    for (let fs = 54; nameT.width > nameMaxW && fs > 24; fs -= 2) nameT.setFontSize(fs + "px");    const star = put(scene.add.image(colX + 20, top + 272, "pf_star").setScale(0.75), 7);
    const lvT = put(scene.add.text(colX + 50, top + 274, "Level " + D.level + (D.isMax ? " (MAX)" : ""), { fontFamily: "Kronika", fontSize: "34px", color: "#7a4a1e" }).setOrigin(0, 0.5), 6);
    const role = put(scene.add.text(colX, top + 325, "Chapter 1: Camper", { fontFamily: "King", fontSize: "22px", color: "#9a7650" }).setOrigin(0, 0.5), 6);

    // ---------- kotak XP ----------
    const boxL = left + 70, boxW = W - 140;
    const xpTop = top + 486, xpH = 92, xpY = xpTop + xpH / 2;
    const xpBox = scene.add.graphics();
    xpBox.fillStyle(U.lavBg, 1).fillRoundedRect(boxL, xpTop, boxW, xpH, 20);
    xpBox.lineStyle(4, U.lavLine, 1).strokeRoundedRect(boxL, xpTop, boxW, xpH, 20);
    put(xpBox, 5);
    const iconX = boxL + 52;
    const xpIcon = put(scene.textures.exists("xp_icon")
        ? scene.add.image(iconX, xpY, "xp_icon")
        : scene.add.text(iconX, xpY, "XP", { fontFamily: "King", fontSize: "30px", color: U.lavDark }).setOrigin(0.5), 7);
    if (xpIcon.type === "Image") xpIcon.setScale(42 / xpIcon.height);
    const xpBase = xpIcon.scale;
    const barX = boxL + 104, barW = boxW - 104 - 28, barH = 26, barY = xpY + 8;
    const segN = P.xpSegments, gap = 3, segW = (barW - 8 - gap * (segN - 1)) / segN;
    const track = scene.add.graphics();
    track.fillStyle(hex(U.lavDark), 1).fillRoundedRect(barX, barY - barH / 2 - 3, barW, barH + 6, 10);
    track.fillStyle(U.lavTrack, 1).fillRoundedRect(barX + 3, barY - barH / 2, barW - 6, barH, 8);
    put(track, 6);
    const segs = [];
    for (let i = 0; i < segN; i++) {
        const seg = scene.add.graphics();
        seg.fillStyle(U.lav, 1).fillRect(0, 0, segW, barH - 6);
        seg.fillStyle(0xd9c8f7, 1).fillRect(0, 0, segW, 5);
        seg.fillStyle(0x8c6bd1, 1).fillRect(0, barH - 11, segW, 5);
        seg.setPosition(barX + 4 + i * (segW + gap), barY - barH / 2 + 3).setAlpha(0);
        segs.push(put(seg, 7));
    }
    const xpTxt = put(scene.add.text(barX + barW, barY - barH / 2 - 8, "0 / " + D.need, { fontFamily: "King", fontSize: "20px", color: U.lavDark }).setOrigin(1, 1), 7);
    const fillN = Math.round(Math.min(1, D.xp / Math.max(1, D.need)) * segN);

    // ---------- kotak poin ----------
    const ptTop = xpTop + xpH + 18, ptH = 78, ptY = ptTop + ptH / 2;
    const ptBox = scene.add.graphics();
    ptBox.fillStyle(U.goldBg, 1).fillRoundedRect(boxL, ptTop, boxW, ptH, 20);
    ptBox.lineStyle(4, U.goldLine, 1).strokeRoundedRect(boxL, ptTop, boxW, ptH, 20);
    put(ptBox, 5);
    const coin = put(scene.add.image(iconX, ptY, scene.textures.exists("point") ? "point" : "pf_coin"), 7);
    coin.setScale(44 / coin.height);
    const coinBase = coin.scale;
    const ptTxt = put(scene.add.text(barX, ptY, "0 Points", { fontFamily: "King", fontSize: "32px", color: U.gold }).setOrigin(0, 0.5), 7);

    // ---------- peta Chapter 1 ----------
    const chY = ptTop + ptH + 48;
    const mapY = chY + 122, mapL = left + 110, mapR = right - 110, nN = P.stages.length, step = (mapR - mapL) / (nN - 1);
    const chT = put(scene.add.text(boxL + 6, chY, "Chapter 1", { fontFamily: "King", fontSize: "30px", color: "#4D1A13" }).setOrigin(0, 0.5), 6);
    const pctT = put(scene.add.text(cx, mapY + 50, "0%", { fontFamily: "King", fontSize: "26px", color: "#7a4a1e" }).setOrigin(0.5), 6);
    const path = scene.add.graphics();
    put(path, 6);
    const nodes = [];
    let lastReached = -1;
    P.stages.forEach((st, i) => {
        const reached = D.cp >= st.reach;
        if (reached) lastReached = i;
        const nx = mapL + i * step;
        const g = scene.add.graphics();
        g.fillStyle(0x2b1a12, 1).fillCircle(0, 0, 27);
        g.fillStyle(reached ? 0xfff3d6 : 0xb9b3a8, 1).fillCircle(0, 0, 23);
        const ic = reached ? scene.add.image(0, 0, st.icon).setScale(st.icon === "pf_bus" ? 0.7 : 0.8)
                           : scene.add.image(0, 2, "pf_q").setScale(0.9).setTint(0x6b7177);
        const node = put(scene.add.container(nx, mapY, [g, ic]).setScale(0), 8);
        node.icon = ic;
        nodes.push(node);
    });
    const done = D.cp >= P.lastCp;

    // penanda MC (foto wajah bulat) yang berjalan di peta
    const mkY = mapY - 64;
    let marker = null, faceMask = null, syncMask = null;
    if (lastReached >= 0) {
        marker = scene.add.container(mapL, mkY);
        const ring = scene.add.graphics();
        ring.fillStyle(0x2b1a12, 1).fillCircle(0, 0, 28).fillTriangle(-10, 24, 10, 24, 0, 40);
        ring.fillStyle(0xffd23f, 1).fillCircle(0, 0, 24);
        ring.fillStyle(0xf9e3cf, 1).fillCircle(0, 0, 20);
        marker.add(ring);
        if (D.portrait && scene.textures.exists(D.portrait)) {
            const src = scene.textures.get(D.portrait).getSourceImage();
            const f = D.crop.face, side = Math.min(f.s, src.width - f.x, src.height - f.y);
            const k = 42 / side;
            const face = scene.add.image(0, 0, D.portrait).setCrop(f.x, f.y, side, side).setScale(k);
            // pindahkan supaya potongan pas di tengah lingkaran
            face.setPosition(-(f.x + side / 2 - src.width / 2) * k, -(f.y + side / 2 - src.height / 2) * k);
            faceMask = scene.make.graphics({ add: false });
            faceMask.fillStyle(0xffffff, 1).fillCircle(0, 0, 20);
            face.setMask(faceMask.createGeometryMask());
            marker.add(face);
            // lingkaran mask ikut posisi & ukuran penanda
            syncMask = () => { if (marker.active) { faceMask.setPosition(marker.x, marker.y); faceMask.setScale(marker.scale); } };
            scene.events.on("update", syncMask);
            syncMask();
        }
        marker.setAlpha(0);
        put(marker, 12);
    }

    // ---------- daun berguguran ----------
    let leavesOn = false;
    const leafEv = scene.time.addEvent({
        delay: P.leafEvery, loop: true, callback: () => {
            if (!leavesOn) return;
            const lf = add(scene.add.image(Phaser.Math.Between(left + 40, right - 40), top + 60, Math.random() < 0.5 ? "pf_leaf" : "pf_leaf2"), 2)
                .setScale(Phaser.Math.FloatBetween(0.8, 1.3)).setAngle(Phaser.Math.Between(0, 360)).setAlpha(0);
            const dx = Phaser.Math.Between(-90, 90);
            scene.tweens.add({ targets: lf, alpha: 0.85, duration: 300 });
            scene.tweens.add({ targets: lf, y: bottom - 60, duration: Phaser.Math.Between(4200, 6200), ease: "Sine.In",
                onComplete: () => lf.destroy() });
            scene.tweens.add({ targets: lf, x: lf.x + dx, angle: lf.angle + Phaser.Math.Between(-160, 160), duration: 1400, yoyo: true, repeat: 2, ease: "Sine.InOut" });
            scene.tweens.add({ targets: lf, alpha: 0, delay: 3800, duration: 500 });
        }
    });
    timers.push(leafEv);

    // sparkle kecil
    const sparkle = (x, y, n = 5, spread = 40) => {
        for (let i = 0; i < n; i++) {
            const sp = add(scene.add.image(x, y, "pf_sparkle").setScale(0.4), 25);
            scene.tweens.add({
                targets: sp, x: x + Phaser.Math.Between(-spread, spread), y: y + Phaser.Math.Between(-spread, spread),
                scale: { from: 0.9, to: 0 }, angle: 90, duration: Phaser.Math.Between(400, 700), onComplete: () => sp.destroy()
            });
        }
    };

    // ===================================
    // ANIMASI MASUK
    // ===================================
    const popIn = [photo, tapeL, tapeR, nameT, star, lvT, role, xpBox, xpIcon, track, xpTxt, ptBox, coin, ptTxt, chT, pctT];
    popIn.forEach((o) => o.setAlpha(0));
    SFX.play("boardDrop");
    items.forEach((o) => { o.y -= 1200; });
    scene.tweens.add({ targets: overlay, alpha: 0.6, duration: 300 });
    scene.tweens.add({ targets: items, y: "+=1200", duration: 650, ease: "Back.Out", onComplete: intro });

    function intro() {
        busy = false; leavesOn = true;
        // foto ditempel
        SFX.play("pop");
        photo.setScale(0.3).setAlpha(1);
        scene.tweens.add({ targets: photo, scale: 1, duration: 380, ease: "Back.Out" });
        [tapeL, tapeR].forEach((tp, i) => {
            tp.setScale(1.6);
            later(240 + i * 110, () => { SFX.play("thud"); scene.tweens.add({ targets: tp, alpha: 0.88, scale: 1, duration: 150, ease: "Quad.In" }); });
        });
        // MC di foto bernapas pelan
        if (mc) scene.tweens.add({ targets: mc, y: mc.y - 4, duration: 1100, yoyo: true, repeat: -1, ease: "Sine.InOut" });
        scene.tweens.add({ targets: tapeR, angle: 34, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.InOut", delay: 700 });

        // nama, bintang + level, status
        later(450, () => {
            nameT.x += 40;
            scene.tweens.add({ targets: nameT, alpha: 1, x: nameT.x - 40, duration: 300, ease: "Quad.Out" });
            later(180, () => {
                SFX.play("ding");
                star.setAlpha(1).setScale(0);
                scene.tweens.add({ targets: star, scale: 0.75, duration: 380, ease: "Back.Out",
                    onComplete: () => scene.tweens.add({ targets: star, angle: { from: -10, to: 10 }, duration: 900, yoyo: true, repeat: -1, ease: "Sine.InOut" }) });
                sparkle(star.x, star.y, 6, 40);
                scene.tweens.add({ targets: lvT, alpha: 1, duration: 250 });
            });
            later(380, () => scene.tweens.add({ targets: role, alpha: 1, duration: 250 }));
        });

        // kotak XP: muncul, lalu bar terisi kotak per kotak
        later(900, () => {
            [xpBox, track, xpTxt].forEach((o) => scene.tweens.add({ targets: o, alpha: 1, duration: 220 }));
            xpIcon.setAlpha(1).setScale(0);
            scene.tweens.add({ targets: xpIcon, scale: xpBase, duration: 320, ease: "Back.Out",
                onComplete: () => scene.tweens.add({ targets: xpIcon, scale: xpBase * 1.1, duration: 700, yoyo: true, repeat: -1, ease: "Sine.InOut" }) });
            const stepMs = 85;
            later(250, () => {
                for (let i = 0; i < fillN; i++) {
                    later(i * stepMs, () => {
                        const sg = segs[i];
                        SFX.play("xpTick", { k: (i + 1) / segN });
                        sg.setAlpha(1).setScale(1, 0.2);
                        const y0 = barY - barH / 2 + 3;
                        sg.y = y0 + 10;
                        scene.tweens.add({ targets: sg, scaleY: 1, y: y0, duration: 140, ease: "Back.Out" });
                        sparkle(sg.x + segW / 2, barY, 2, 20);
                    });
                }
                const c = { v: 0 };
                scene.tweens.add({ targets: c, v: D.xp, duration: Math.max(300, fillN * stepMs), ease: "Quad.Out",
                    onUpdate: () => { if (xpTxt.active) xpTxt.setText(Math.round(c.v) + " / " + D.need); },
                    onComplete: () => { if (fillN >= segN && !busy) SFX.play("xpFull"); } });
                segs.forEach((sg, i) => { if (i >= fillN) scene.tweens.add({ targets: sg, alpha: 0.15, duration: 200 }); });
            });
        });

        // kotak poin: ikon berputar, angka naik
        const ptStart = 1300 + fillN * 85;
        later(ptStart, () => {
            [ptBox, ptTxt].forEach((o) => scene.tweens.add({ targets: o, alpha: 1, duration: 220 }));
            coin.setAlpha(1).setScale(0);
            scene.tweens.add({ targets: coin, scale: coinBase, duration: 300, ease: "Back.Out",
                onComplete: () => scene.tweens.add({ targets: coin, scaleX: { from: coinBase, to: coinBase * 0.15 }, duration: 420, yoyo: true, repeat: -1, ease: "Sine.InOut" }) });
            const c = { v: 0 };
            scene.tweens.add({ targets: c, v: D.points, duration: Math.min(1200, 300 + D.points * 8), ease: "Quad.Out",
                onUpdate: () => { if (ptTxt.active) ptTxt.setText(Math.round(c.v) + " Points"); },
                onComplete: () => {
                    if (busy) return;
                    SFX.play("coin");
                    scene.tweens.add({ targets: ptTxt, y: ptY - 10, duration: 120, yoyo: true, ease: "Quad.Out" });
                    sparkle(coin.x, coin.y, 6, 40);
                } });
        });

        // peta Chapter 1
        const mapStart = ptStart + 700;
        later(mapStart, () => {
            [chT, pctT].forEach((o) => scene.tweens.add({ targets: o, alpha: 1, duration: 200 }));
            for (let x = mapL; x <= mapR; x += 18) {
                const passed = lastReached >= 0 && x <= mapL + lastReached * step;
                path.fillStyle(passed ? 0x8a5a33 : 0xb9a888, 1).fillRect(x - 4, mapY - 4, 9, 9);
            }
            path.setAlpha(0);
            scene.tweens.add({ targets: path, alpha: 1, duration: 300 });
            nodes.forEach((nd, i) => later(i * 70, () => {
                SFX.play("pop");
                scene.tweens.add({ targets: nd, scale: 1, duration: 260, ease: "Back.Out" });
            }));
            const c = { v: 0 };
            scene.tweens.add({ targets: c, v: D.percent, duration: 900, delay: 300, onUpdate: () => { if (pctT.active) pctT.setText(Math.round(c.v) + "%"); } });
        });

        // MC berjalan di peta sampai tahap terakhir yang dicapai
        later(mapStart + nN * 70 + 250, () => {
            if (!marker) return;
            marker.setAlpha(1).setScale(0);
            SFX.play("pop");
            scene.tweens.add({ targets: marker, scale: 1, duration: 260, ease: "Back.Out" });
            const walkMs = 260 * Math.max(1, lastReached);
            if (lastReached > 0) SFX.steps(scene, walkMs, { every: 260 });
            scene.tweens.add({ targets: marker, x: mapL + lastReached * step, duration: walkMs, delay: 280, ease: "Linear" });
            scene.tweens.add({ targets: marker, y: mkY - 10, duration: 130, delay: 280, yoyo: true, repeat: Math.max(0, lastReached - 1), ease: "Quad.Out",
                onComplete: () => {
                    marker.y = mkY;
                    SFX.play("hop");
                    scene.tweens.add({ targets: nodes[lastReached], scale: 1.2, duration: 140, yoyo: true });
                    scene.tweens.add({ targets: marker, y: mkY - 8, duration: 700, yoyo: true, repeat: -1, ease: "Sine.InOut" });
                    if (done) finishParty();
                } });
        });
    }

    // sudah tamat: bendera berkibar + confetti
    function finishParty() {
        const fl = nodes[nN - 1].icon;
        SFX.play("levelUp");
        scene.tweens.add({ targets: fl, scaleX: { from: 0.8, to: 0.55 }, duration: 260, yoyo: true, repeat: -1, ease: "Sine.InOut" });
        const cols = [0xe0553f, 0xffd23f, 0x79c450, 0x7cc4f0, 0xb497e8];
        for (let i = 0; i < 40; i++) {
            const pcs = add(scene.add.rectangle(nodes[nN - 1].x, mapY - 20, 8, 12, Phaser.Utils.Array.GetRandom(cols)), 26);
            scene.tweens.add({
                targets: pcs, x: pcs.x + Phaser.Math.Between(-260, 60), y: mapY - Phaser.Math.Between(120, 300),
                angle: Phaser.Math.Between(-360, 360), duration: Phaser.Math.Between(500, 800), ease: "Quad.Out",
                onComplete: () => scene.tweens.add({ targets: pcs, y: pcs.y + 260, alpha: 0, angle: pcs.angle + 180, duration: 1100, ease: "Quad.In", onComplete: () => pcs.destroy() })
            });
        }
    }

    // ===================================
    // TUTUP
    // ===================================
    function close() {
        busy = true; leavesOn = false;
        timers.forEach((t) => t.remove(false));
        if (scene.input.keyboard) scene.input.keyboard.off("keydown-ESC", onEsc);
        SFX.play("whoosh");
        if (bubble) bubble.destroy();
        const live = all.filter((o) => o.active && o !== overlay);
        live.forEach((o) => scene.tweens.killTweensOf(o));
        if (mc) scene.tweens.killTweensOf(mc);
        nodes.forEach((nd) => scene.tweens.killTweensOf(nd.icon));
        scene.tweens.add({ targets: live, y: "-=1200", duration: 420, ease: "Back.In" });
        scene.tweens.add({
            targets: overlay, alpha: 0, duration: 420,
            onComplete: () => {
                all.forEach((o) => o.active && o.destroy());
                if (syncMask) scene.events.off("update", syncMask);
                if (faceMask) faceMask.destroy();
                scene.profileOpen = false;
            }
        });
    }
}
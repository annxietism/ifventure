// ===================================
// characters.js  -  Menu Characters (dibuka dari tombol Characters di lobby)
// 1. Carousel: kartu karakter yang SUDAH DIBELI di Market (geser kiri/kanan)
// 2. Klik ikon buku -> halaman detail: gambar seluruh badan, cerita, ganti baju, atribut pramuka
// Penjelasan karakter & atribut berbahasa Indonesia, tulisan menu berbahasa Inggris
// ===================================

const CHARBOOK = {
    depth: 100,
    assets: {
        cb_card: "assets/ui/characters/card.png",
        cb_blob: "assets/ui/characters/blob.png",
        cb_round: "assets/ui/characters/round.png",
        cb_roundP: "assets/ui/characters/round_pressed.png",
        cb_roundOff: "assets/ui/characters/round_off.png",
        cb_roundOffP: "assets/ui/characters/round_off_pressed.png",
        cb_info: "assets/ui/characters/info.png"
    },
    badgeDir: "assets/ui/badges/",
    // bagian dalam bingkai kartu (piksel di card.png 1024 x 544)
    cardBox: { photo: [32, 32, 423, 511], name: [456, 64, 991, 159], desc: [456, 192, 991, 511] },
    cropCard: { x: 150, y: 30, w: 450 },        // potongan potret di kartu (atas badan)
    cardColorBg: false,                         // true = latar warna per karakter di foto kartu
    blobAlpha: 0.55,                            // kepekatan blob di belakang karakter (0 - 1)

    // ---------- data karakter ----------
    // outfits: sma / pra = kunci gambar potret (seluruh badan). Satu saja = tombol ganti baju disembunyikan.
    // color = warna latar kartu (pastel agak gelap)
    chars: {
        juna: {
            name: "Arjuna", gender: "m", color: 0x7d97c4,
            outfits: { pra: "junaScout", sma: "junaPortrait" },
            story: "Arjuna cukup dikenal di lingkungannya. Bukan karena dia paling populer atau paling banyak bicara, melainkan karena orang-orang tahu bahwa mereka bisa mengandalkannya.\n\nSebagai pemimpin sangga, dia sebenarnya menikmati perannya. Dia senang ketika teman-temannya bisa bekerja sama dan kegiatan berjalan sesuai rencana.\n\nNamun, Arjuna punya satu kebiasaan yang kurang menyenangkan: dia sering mengambil alih pekerjaan ketika merasa orang lain terlalu lambat.",
            badges: ["pandu_dunia", "pelantikan", "tku_bantara", "strip2", "tkk_berkemah_madya", "tkk_pengamat_madya", "tkk_pengaman_kampung_madya"]
        },
        kandi: {
            name: "Srikandi", gender: "f", color: 0xc98ca0,
            outfits: { pra: "kandiScout", sma: "kandiPortrait" },
            story: "Srikandi adalah tipe anak yang mudah akrab dengan orang lain. Dia cukup cerewet ketika sudah merasa nyaman, tetapi bisa sangat pendiam ketika berada di lingkungan baru.\n\nKandi juga peka terhadap detail kecil. Dia bisa menyadari ketika seseorang sedang tidak enak badan, atau ketika suasana kelompok mulai berubah.\n\nDalam kegiatan Pramuka, dia paling menikmati perkemahan. Baginya, bagian paling menyenangkan bukan hanya kegiatan resminya, tetapi juga saat semua anggota berkumpul, memasak bersama, bercanda, dan membereskan perlengkapan setelah kegiatan selesai.",
            badges: ["pandu_dunia", "pelantikan", "tku_bantara", "strip1", "tkk_juru_kebun_madya", "tkk_juru_masak_madya", "tkk_p3k_madya", "tkk_berkemah_madya"]
        },
        dika: {
            name: "Dika", gender: "m", color: 0x8fb08a,
            outfits: { pra: "dikaScout", sma: "dikaPortrait" },
            story: "Dika menjalani hari-harinya dengan santai. Dia tidak suka memikirkan sesuatu secara berlebihan dan lebih memilih menikmati apa yang sedang terjadi.\n\nDi antara teman-temannya, Dika dikenal humoris. Dia suka melontarkan komentar spontan, kadang di saat yang kurang tepat. Meski begitu, dia tidak pernah berniat mengganggu orang lain.\n\nDika punya banyak minat, tetapi tidak semuanya benar-benar dia tekuni. Dia bisa sangat bersemangat ketika menemukan sesuatu yang menarik, lalu beberapa minggu kemudian beralih ke hal lain.",
            badges: ["pandu_dunia", "pelantikan", "tkk_berkemah_purwa"]
        },
        rani: {
            name: "Rani", gender: "f", color: 0xb79ac9,
            outfits: { pra: "raniScout", sma: "raniPortrait" },
            story: "Rani sangat memperhatikan lingkungan sekitarnya. Dia suka mengamati orang, mendengarkan percakapan, dan mengingat kejadian-kejadian kecil yang mungkin luput dari perhatian orang lain.\n\nDia tertarik pada fotografi. Rani suka menyimpan foto-foto lama, dan kadang menghabiskan waktu cukup lama hanya untuk melihat kembali dokumentasi kegiatan sebelumnya.\n\nKebiasaannya memahami sudut pandang orang lain terkadang membuatnya sulit menentukan sikap sendiri. Dia bisa terlalu sibuk memikirkan perasaan semua orang sampai lupa memikirkan apa yang sebenarnya dia inginkan.",
            badges: ["pandu_dunia", "pelantikan", "tku_laksana", "strip2", "tkk_p3k_madya", "tkk_berkemah_madya", "tkk_juru_foto_madya", "tkk_semaphore_madya", "tkk_juru_damai_madya"]
        },
        yudhis: {
            name: "Yudhis", gender: "m", color: 0xc4a274,
            outfits: { pra: "yudhisScout", sma: "yudhisPortrait" },
            story: "Yudhis adalah anak yang terorganisasi. Dia suka tahu apa yang akan dilakukan, bagaimana melakukannya, dan apa saja yang perlu dipersiapkan.\n\nRasa ingin tahunya tinggi. Sebagai anggota Dewan Ambalan, Yudhis sudah lama terlibat dalam berbagai kegiatan. Namun, dia bukan orang yang selalu menyenangkan untuk diajak bekerja sama.\n\nYudhis cukup perfeksionis dan kadang sulit menerima cara kerja orang lain. Menurutnya, sesuatu yang bisa dikerjakan dengan baik sejak awal seharusnya tidak perlu diperbaiki berkali-kali.\n\nDia juga punya sisi kompetitif. Dia senang mendapat pengakuan atas usahanya, meskipun jarang mengakuinya secara langsung.",
            badges: ["pandu_dunia", "pelantikan", "tku_laksana", "strip3", "dewan_ambalan", "tkk_pengamat_utama", "tkk_berkemah_utama", "tkk_gerak_jalan_utama", "tkk_penjejak_utama", "tkk_penyelidik_utama", "tkk_pengaman_kampung_utama", "tkk_semaphore_madya", "tkk_pembaca_kitab_suci_madya"]
        },
        ibu: {
            name: "Ibu", gender: "f", color: 0xc9937a,
            outfits: { sma: "ibuPortrait" },
            story: "Ibu adalah seorang wanita berusia 42 tahun yang menjalankan usaha katering rumahan. Dia pekerja keras, mandiri, dan cukup cerewet, terutama soal kebiasaan buruk anaknya.\n\nIbu sering mengomel karena kamar yang berantakan, pakaian kotor yang tidak segera dicuci, kebiasaan menunda pekerjaan, sampai terlalu lama bermain game. Baginya, anaknya sudah cukup besar untuk belajar bertanggung jawab atas dirinya sendiri.\n\nIbu bukan tipe yang mudah menunjukkan rasa khawatir secara langsung. Perhatian dan rasa sayangnya justru muncul lewat omelan-omelan kecil sehari-hari.",
            badges: []
        }
    },
    // urutan tampil
    order: ["juna", "kandi", "dika", "rani", "yudhis", "ibu"],

    // ---------- atribut pramuka (tooltip) ----------
    badges: {
        pandu_dunia:    { name: "Tanda Pandu Dunia", desc: "Tanda bahwa pemakainya adalah anggota gerakan kepanduan sedunia (WOSM). Untuk putri berbentuk lingkaran." },
        pandu_dunia_pa: { name: "Tanda Pandu Dunia", desc: "Tanda bahwa pemakainya adalah anggota gerakan kepanduan sedunia (WOSM). Untuk putra berbentuk persegi." },
        pelantikan:     { name: "Tanda Pelantikan", desc: "Dipakai setelah seorang anggota resmi dilantik masuk golongannya." },
        tku_bantara:    { name: "TKU Penegak Bantara", desc: "Tanda Kecakapan Umum tingkat pertama golongan Penegak, setelah menyelesaikan syarat-syarat Bantara." },
        tku_laksana:    { name: "TKU Penegak Laksana", desc: "Tanda Kecakapan Umum tingkat kedua golongan Penegak, satu tingkat di atas Bantara." },
        dewan_ambalan:  { name: "Tanda Dewan Ambalan", desc: "Dipakai pengurus Dewan Ambalan yang mengatur kegiatan para Penegak di ambalan." },
        strip1:         { name: "Wakil Pemimpin Sangga", desc: "Tanda jabatan berupa satu balok merah. Membantu Pemimpin Sangga memimpin kelompoknya." },
        strip2:         { name: "Pemimpin Sangga", desc: "Tanda jabatan berupa dua balok merah. Memimpin satu sangga (kelompok kecil Penegak)." },
        strip3:         { name: "Pradana", desc: "Tanda jabatan berupa tiga balok merah. Pemimpin para Penegak di satu ambalan." },
    }
};

// ---------- TKK (Tanda Kecakapan Khusus) ----------
// file gambar: assets/ui/badges/tkk_<nama>_<tingkat>.png
const CB_TKK = {
    berkemah:           { name: "Berkemah", desc: "Mahir mendirikan tenda, menyiapkan perlengkapan, dan hidup di alam terbuka." },
    pengamat:           { name: "Pengamat", desc: "Jeli memakai pancaindra untuk mengenali dan mengingat benda di sekitarnya." },
    pengaman_kampung:   { name: "Pengaman Kampung", desc: "Ikut menjaga keamanan lingkungan, misalnya ronda dan siskamling." },
    juru_kebun:         { name: "Juru Kebun", desc: "Terampil menanam dan merawat tanaman." },
    juru_masak:         { name: "Juru Masak", desc: "Bisa membuat api, mengenal bahan, dan memasak, termasuk saat berkemah." },
    p3k:                { name: "P3K", desc: "Mampu memberi Pertolongan Pertama Pada Kecelakaan." },
    semaphore:          { name: "Semaphore", desc: "Mampu mengirim dan membaca pesan memakai isyarat dua bendera." },
    pembaca_kitab_suci: { name: "Pembaca Kitab Suci", desc: "Fasih membaca kitab suci agamanya." },
    juru_foto:          { name: "Juru Foto", desc: "Terampil memotret dan mendokumentasikan kegiatan." },
    juru_damai:         { name: "Juru Damai", desc: "Pandai menengahi perselisihan dan menjaga kerukunan." },
    gerak_jalan:        { name: "Gerak Jalan", desc: "Kuat dan tertib berjalan jauh dalam barisan." },
    penjejak:           { name: "Penjejak", desc: "Mampu mengenali dan mengikuti jejak di alam." },
    penyelidik:         { name: "Penyelidik", desc: "Teliti mengamati dari jauh dan mengumpulkan keterangan." },
    penjahit:           { name: "Penjahit", desc: "Bisa menjahit, baik dengan tangan maupun mesin." },
    pengatur_rumah:     { name: "Pengatur Rumah", desc: "Pandai menata, menghias, dan merawat rumah beserta perabotnya." },
    penabung:           { name: "Penabung", desc: "Rajin menabung secara teratur." }
};
const CB_TKK_LEVEL = {
    purwa: "Tingkat purwa (pertama), berbentuk lingkaran.",
    madya: "Tingkat madya (kedua), berbentuk persegi.",
    utama: "Tingkat utama (tertinggi), berbentuk segilima."
};
// daftarkan semua TKK yang dipakai karakter ke tabel atribut
Object.values(CHARBOOK.chars).forEach((ch) => (ch.badges || []).forEach((b) => {
    const m = /^tkk_(.+)_(purwa|madya|utama)$/.exec(b);
    if (!m || CHARBOOK.badges[b]) return;
    const t = CB_TKK[m[1]] || { name: m[1], desc: "" };
    const lv = m[2][0].toUpperCase() + m[2].slice(1);
    CHARBOOK.badges[b] = { name: "TKK " + t.name + " (" + lv + ")", desc: t.desc + " " + CB_TKK_LEVEL[m[2]] };
}));

// ---------- ikon pixel kecil ----------
const CB_ICONS = {
    cb_arrowL: [
        "....kk..",
        "...kck..",
        "..kcck..",
        ".kccck..",
        "kcccckkk",
        "kcccccck",
        ".kccccck",
        "..kcckkk",
        "...kck..",
        "....kk.."
    ],
    cb_hanger: [
        ".....kk.....",
        "....kyyk....",
        "....k..k....",
        ".......k....",
        "......k.....",
        ".....kk.....",
        "...kkyykk...",
        "..kyykkyyk..",
        ".kyk....kyk.",
        "kykkkkkkkkyk",
        "kyyyyyyyyyyk",
        "kkkkkkkkkkkk"
    ]
};

function cbMakeIcons(scene) {
    mkMakeIcons(scene);   // dari market.js (tombol merah, sparkle, dll.)
    cbMakeSquareButtons(scene);
    // bingkai kartu kecil: kotak foto saja, sisi kanan dicerminkan dari sisi kiri supaya sudutnya membulat rapi
    if (!scene.textures.exists("cb_cardMini") && scene.textures.exists("cb_card")) {
        const src = scene.textures.get("cb_card").getSourceImage();
        const half = 228, W = half * 2, H = src.height;
        const ct = scene.textures.createCanvas("cb_cardMini", W, H);
        const ctx = ct.getContext();
        ctx.imageSmoothingEnabled = false;
        ctx.drawImage(src, 0, 0, half, H, 0, 0, half, H);
        ctx.save(); ctx.scale(-1, 1);
        ctx.drawImage(src, 0, 0, half, H, -W, 0, half, H);
        ctx.restore();
        ct.refresh();
    }
    Object.keys(CB_ICONS).forEach((k) => {
        if (!scene.textures.exists(k)) scene.textures.generate(k, { data: CB_ICONS[k], pixelWidth: 5, palette: { ...PF_PAL, c: "#fdf0dc" } });
    });
    // panah kanan = panah kiri dibalik
    if (!scene.textures.exists("cb_arrowR")) {
        scene.textures.generate("cb_arrowR", { data: CB_ICONS.cb_arrowL.map((r) => r.split("").reverse().join("")), pixelWidth: 5, palette: { ...PF_PAL, c: "#fdf0dc" } });
    }
}

function loadCharbookAssets(scene) {
    Object.entries(CHARBOOK.assets).forEach(([k, f]) => { if (!scene.textures.exists(k)) scene.load.image(k, f); });
    Object.keys(CHARBOOK.badges).forEach((b) => { const k = "bdg_" + b; if (!scene.textures.exists(k)) scene.load.image(k, CHARBOOK.badgeDir + b + ".png"); });
    loadMarketAssets(scene);
}

function cbOwnedList() { return CHARBOOK.order.filter((id) => CHARBOOK.chars[id] && isCharacterOwned(id)); }

function openCharacters(lobby) {
    if (lobby.scene.isActive("CharacterBook")) return;
    lobby.scene.pause();
    lobby.scene.launch("CharacterBook");
}

// tombol panah persegi bersudut tumpul (gaya pixel), digambar dari kode: cb_sq (normal), cb_sqP (ditekan), cb_sqOff (mati)
function cbMakeSquareButtons(scene) {
    const u = 5, S = 100;
    const prof = [4, 2, 1, 1];
    const step = (g, x, y, w, h, col, inset = 0) => {
        g.fillStyle(col, 1);
        const pr = prof.map((v) => Math.max(0, v - inset));
        for (let i = 0; i < pr.length; i++) {
            const d = pr[i] * u;
            g.fillRect(x + d, y + i * u, w - 2 * d, u);
            g.fillRect(x + d, y + h - (i + 1) * u, w - 2 * d, u);
        }
        g.fillRect(x, y + pr.length * u, w, h - 2 * pr.length * u);
    };
    const sets = [
        ["cb_sq", { out: 0x3b2418, body: 0xfbe3c4, hi: 0xfff4e2, sh: 0xe0b07f, drop: 0x7a4a2a }, false],
        ["cb_sqP", { out: 0x3b2418, body: 0xf0cfa6, hi: 0xfbe3c4, sh: 0xd09b68, drop: 0x7a4a2a }, true],
        ["cb_sqOff", { out: 0x5a4a40, body: 0xcfc4b8, hi: 0xe2d9cf, sh: 0xa99c90, drop: 0x5a4a40 }, false]
    ];
    sets.forEach(([key, c, pressed]) => {
        if (scene.textures.exists(key)) return;
        const g = scene.make.graphics({ add: false });
        const bh = S - 2 * u, oy = pressed ? 2 * u : 0;
        if (!pressed) step(g, 0, 2 * u, S, bh, c.drop);
        step(g, 0, oy, S, bh, c.out);
        step(g, u, oy + u, S - 2 * u, bh - 2 * u, c.hi, 1);
        step(g, 2 * u, oy + 2 * u, S - 3 * u, bh - 3 * u, c.sh, 1);
        step(g, 2 * u, oy + 2 * u, S - 4 * u, bh - 5 * u, c.body, 2);
        g.generateTexture(key, S, S);
        g.destroy();
    });
}

// tombol panah persegi. Kembalikan { c, set(enabled) }
function cbArrowButton(scene, x, y, size, icon, onClick, depth) {
    const c = scene.add.container(x, y).setDepth(depth);
    const b = scene.add.image(0, 0, "cb_sq").setDisplaySize(size, size);
    const ic = scene.add.image(0, -4, icon).setTint(0x4D1A13);
    ic.setScale((size * 0.42) / Math.max(ic.width, ic.height));
    c.add([b, ic]);
    let on = true;
    const z = scene.add.zone(x, y, size, size).setInteractive({ useHandCursor: true }).setDepth(depth + 1);
    z.on("pointerdown", () => { if (on) { b.setTexture("cb_sqP"); ic.y = 4; } });
    z.on("pointerout", () => { b.setTexture(on ? "cb_sq" : "cb_sqOff"); ic.y = -4; });
    z.on("pointerup", () => {
        b.setTexture(on ? "cb_sq" : "cb_sqOff"); ic.y = -4;
        if (!on) { SFX.play("locked"); return; }
        onClick();
    });
    return {
        c, z, ic,
        set(v) { on = v; b.setTexture(v ? "cb_sq" : "cb_sqOff"); ic.setAlpha(v ? 1 : 0.45); },
        destroy() { c.destroy(); z.destroy(); }
    };
}

// tombol bulat (aset) berisi ikon. Kembalikan { c, set(enabled) }
function cbRoundButton(scene, x, y, size, icon, onClick, depth) {
    const c = scene.add.container(x, y).setDepth(depth);
    const b = scene.add.image(0, 0, "cb_round").setDisplaySize(size, size);
    const ic = scene.add.image(0, -2, icon);
    ic.setScale((size * 0.42) / Math.max(ic.width, ic.height));
    c.add([b, ic]);
    let on = true;
    const z = scene.add.zone(x, y, size, size).setInteractive({ useHandCursor: true }).setDepth(depth + 1);
    z.on("pointerdown", () => { b.setTexture(on ? "cb_roundP" : "cb_roundOffP"); ic.y = 2; });
    z.on("pointerout", () => { b.setTexture(on ? "cb_round" : "cb_roundOff"); ic.y = -2; });
    z.on("pointerup", () => {
        b.setTexture(on ? "cb_round" : "cb_roundOff"); ic.y = -2;
        if (!on) { SFX.play("locked"); return; }
        onClick();
    });
    return {
        c, z, ic,
        set(v) { on = v; b.setTexture(v ? "cb_round" : "cb_roundOff"); ic.setAlpha(v ? 1 : 0.6); },
        destroy() { c.destroy(); z.destroy(); }
    };
}

// ---------- alat bantu ----------
// warna lebih gelap / lebih terang dari warna dasar
function cbShade(c, k) {
    const r = (c >> 16) & 255, g = (c >> 8) & 255, b = c & 255;
    const f = (v) => Math.max(0, Math.min(255, Math.round(k < 1 ? v * k : v + (255 - v) * (k - 1))));
    return (f(r) << 16) | (f(g) << 8) | f(b);
}
const cbHex = (c) => "#" + c.toString(16).padStart(6, "0");
// deskripsi kartu = deskripsi di Market (supaya sama)
function cbShort(id) { const m = (MARKET.chars || []).find((c) => c.id === id); return m ? m.desc : ""; }
// atribut menurut jenis kelamin (Tanda Pandu Dunia putra berbentuk persegi)
function cbBadgeId(b, ch) { return b === "pandu_dunia" && ch.gender === "m" ? "pandu_dunia_pa" : b; }
// tutup sudut kotak (warna `fill`) supaya isi kotak terlihat membulat
function cbRoundCorners(g, x, y, w, h, r, fill) {
    g.fillStyle(fill, 1);
    const corner = (cx, cy, sx, sy) => {
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + sx * r, cy);
        for (let a = 0; a <= 8; a++) {
            const t = (Math.PI / 2) * (a / 8);
            g.lineTo(cx + sx * (r - r * Math.sin(t)), cy + sy * (r - r * Math.cos(t)));
        }
        g.closePath();
        g.fillPath();
    };
    corner(x, y, 1, 1); corner(x + w, y, -1, 1); corner(x, y + h, 1, -1); corner(x + w, y + h, -1, -1);
}
const CB_FRAME_FILL = 0xf0dcc6;   // warna isi bingkai kartu

class CharacterBookScene extends Phaser.Scene {
    constructor() { super({ key: "CharacterBook" }); }

    preload() { loadCharbookAssets(this); }

    create() {
        cbMakeIcons(this);
        const D = CHARBOOK.depth;
        this.D = D;
        this.ids = cbOwnedList();
        this.cur = 0;
        this.mode = "list";
        this.busy = true;
        this.view = [];
        this.loops = [];

        // latar kelas (sama seperti Guidebook), sedikit buram + gelap
        const bg = this.add.image(960, 540, "classroom").setDisplaySize(1920, 1080).setDepth(D - 2);
        if (bg.preFX) bg.preFX.addBlur(1, 2, 2, 1.2);
        this.add.rectangle(960, 540, 1920, 1080, 0x2b1a12, 0.35).setDepth(D - 1);
        this.cameras.main.fadeIn(250, 0, 0, 0);

        // papan + pita judul (pita hanya di halaman kartu)
        this.setBoard(1560, 860);
        this.title = this.add.text(955, 560 - 430 + 27, "Characters", { fontFamily: "Kronika", fontSize: "44px", color: "#4D1A13" }).setOrigin(0.5).setDepth(D + 4);
        const sw = 512 * 0.34, hh = 392 * 0.34, midW = Math.max(160, this.title.width + 50), sx = 960 - (sw * 2 + midW) / 2, hy = 560 - 430 + 40;
        this.ribbon = [
            this.add.image(sx + sw / 2, hy, "headlineLeft").setDisplaySize(sw, hh).setDepth(D + 3),
            this.add.image(sx + sw + midW / 2, hy, "headlineMiddle").setDisplaySize(midW, hh).setDepth(D + 3),
            this.add.image(sx + sw + midW + sw / 2, hy, "headlineRight").setDisplaySize(sw, hh).setDepth(D + 3)
        ];
        const drop = [...this.board, this.title, ...this.ribbon];
        drop.forEach((o) => { o.y -= 1100; });
        SFX.play("boardDrop");
        this.tweens.add({ targets: drop, y: "+=1100", duration: 600, ease: "Back.Out", onComplete: () => { this.busy = false; this.showList(true); } });

        // tombol kembali
        const has = this.textures.exists("backNormal");
        const back = this.add.image(85, 80, has ? "backNormal" : "mk_back").setDepth(D + 40).setInteractive({ useHandCursor: true });
        back.setScale(92 / Math.max(back.width, back.height));
        back.on("pointerdown", () => { if (has && this.textures.exists("backPressed")) back.setTexture("backPressed"); });
        back.on("pointerout", () => { if (has) back.setTexture("backNormal"); });
        back.on("pointerup", () => { if (has) back.setTexture("backNormal"); SFX.play("click"); this.goBack(); });

        // panah kiri / kanan
        this.arL = cbArrowButton(this, 110, 560, 100, "cb_arrowL", () => this.step(-1), D + 30);
        this.arR = cbArrowButton(this, 1810, 560, 100, "cb_arrowR", () => this.step(1), D + 30);
        [this.arL, this.arR].forEach((a) => { a.c.setScale(0); this.tweens.add({ targets: a.c, scale: 1, duration: 300, delay: 450, ease: "Back.Out" }); });

        // keyboard
        this.input.keyboard?.on("keydown-LEFT", () => this.step(-1));
        this.input.keyboard?.on("keydown-RIGHT", () => this.step(1));
        this.input.keyboard?.on("keydown-ESC", () => this.goBack());

        // geser (swipe) di area kartu
        this.input.on("pointerdown", (p) => { this.dragX = p.x; });
        this.input.on("pointerup", (p) => {
            if (this.dragX == null || this.mode !== "list") return;
            const dx = p.x - this.dragX;
            this.dragX = null;
            if (Math.abs(dx) > 90 && p.y > 220 && p.y < 900) this.step(dx < 0 ? 1 : -1);
        });
    }

    // papan 9 potong dengan ukuran tertentu (dibuat ulang saat pindah halaman)
    setBoard(w, h) {
        (this.board || []).forEach((b) => b.destroy());
        this.board = mkBoard(this, 960, 560, w, h, 150, this.D);
        this.boardW = w;
    }
    placeArrows(gapFromCenter) {
        this.tweens.add({ targets: [this.arL.c, this.arL.z], x: 960 - gapFromCenter, duration: 250, ease: "Cubic.Out" });
        this.tweens.add({ targets: [this.arR.c, this.arR.z], x: 960 + gapFromCenter, duration: 250, ease: "Cubic.Out" });
    }

    // ---------- navigasi ----------
    step(dir) {
        if (this.busy || !this.ids.length) return;
        const n = this.cur + dir;
        if (n < 0 || n >= this.ids.length) { SFX.play("locked"); return; }
        this.cur = n;
        SFX.play("whoosh");
        if (this.mode === "list") this.slideList(dir);
        else this.showDetail(dir);
    }
    updateArrows() {
        const many = this.ids.length > 1;
        [this.arL, this.arR].forEach((a) => { a.c.setVisible(many); a.z.input.enabled = many; });
        this.arL.set(this.cur > 0);
        this.arR.set(this.cur < this.ids.length - 1);
    }
    goBack() {
        if (this.busy) return;
        if (this.mode === "detail") { SFX.play("page"); this.showList(); return; }
        this.busy = true;
        SFX.play("whoosh");
        this.cameras.main.fadeOut(260, 0, 0, 0);
        this.cameras.main.once("camerafadeoutcomplete", () => {
            const lobby = this.scene.get("Lobby");
            this.scene.stop();
            if (lobby) lobby.scene.resume();
        });
    }
    clearView() {
        const old = this.view;
        this.view = [];
        old.forEach((o) => this.tweens.killTweensOf(o));
        old.forEach((o) => o.active && o.destroy());
        this.loops.forEach((t) => t.remove(false));
        this.loops = [];
        if (this.scroll) { this.input.off("wheel", this.scroll.onWheel); this.scroll = null; }
        this.hideTip();
    }
    v(o, d = 10) { o.setDepth(this.D + d); this.view.push(o); return o; }
    loop(ms, fn) { const t = this.time.addEvent({ delay: ms, loop: true, callback: fn }); this.loops.push(t); return t; }

    // ===================================
    // CAROUSEL
    // ===================================
    showList(first) {
        this.mode = "list";
        this.clearView();
        if (this.boardW !== 1560) this.setBoard(1560, 860);
        [this.title, ...this.ribbon].forEach((o) => o.setVisible(true));
        this.placeArrows(850);
        this.updateArrows();
        if (!this.ids.length) { this.showEmpty(); return; }

        this.minis = this.ids.map((id) => this.makeMini(id));
        this.full = this.makeFull(this.ids[this.cur]);
        this.placeMinis(false);
        this.makeDots();
        if (first) {
            this.full.setScale(0.6).setAlpha(0);
            this.tweens.add({ targets: this.full, scale: 1, alpha: 1, duration: 380, ease: "Back.Out" });
        }
    }

    showEmpty() {
        [this.arL, this.arR].forEach((a) => { a.c.setVisible(false); a.z.input.enabled = false; });
        const t = this.v(this.add.text(960, 500, "No characters yet", { fontFamily: "Karmatic", fontSize: "54px", color: "#7a4a1e" }).setOrigin(0.5));
        const s = this.v(this.add.text(960, 570, "Buy characters in the Market to meet them here.", { fontFamily: "King", fontSize: "28px", color: "#9a7650" }).setOrigin(0.5));
        const b = this.v(this.add.image(960, 680, "mk_red").setDisplaySize(320, 94), 11);
        const bt = this.v(this.add.text(960, 676, "Go to Market", { fontFamily: "Kronika", fontSize: "32px", color: "#ffffff" }).setOrigin(0.5), 12);
        const z = this.v(this.add.zone(960, 680, 320, 94).setInteractive({ useHandCursor: true }), 13);
        z.on("pointerdown", () => { b.setTexture("mk_redP"); bt.y = 680; });
        z.on("pointerout", () => { b.setTexture("mk_red"); bt.y = 676; });
        z.on("pointerup", () => {
            SFX.play("confirm");
            this.busy = true;
            this.cameras.main.fadeOut(260, 0, 0, 0);
            this.cameras.main.once("camerafadeoutcomplete", () => {
                this.scene.stop();
                this.scene.launch("Market");   // lobby tetap dijeda, Market melanjutkannya saat ditutup
            });
        });
        [t, s, b, bt].forEach((o, i) => { o.setAlpha(0); this.tweens.add({ targets: o, alpha: 1, duration: 300, delay: i * 100 }); });
    }

    // potret atas badan yang pas ke kotak (w x h), titik (0,0) = pojok kiri atas kotak
    cardPortrait(id, w, h) {
        const ch = CHARBOOK.chars[id];
        const key = ch.outfits.pra || ch.outfits.sma;
        return mkPortrait(this, key, ch.crop || CHARBOOK.cropCard, w, h);
    }

    // kotak foto berwarna dengan sudut membulat
    photoBox(c, id, x, y, w, h, r) {
        const ch = CHARBOOK.chars[id];
        const g = this.add.graphics();
        // potret sedikit masuk ke dalam supaya tidak menabrak sudut bingkai yang membulat
        const pad = Math.round(r * 0.5);
        const win = this.add.container(x + pad, y + pad);
        const por = this.cardPortrait(id, w - pad * 2, h - pad * 2);
        win.add(por);
        const list = [g, win];
        if (CHARBOOK.cardColorBg) {
            g.fillStyle(ch.color, 1).fillRect(x, y, w, h);
            const cov = this.add.graphics();
            cbRoundCorners(cov, x, y, w, h, r, CB_FRAME_FILL);
            list.push(cov);
        }
        c.add(list);
        return { g, win, por };
    }

    // kartu kecil di samping: hanya kotak foto
    makeMini(id) {
        const B = CHARBOOK.cardBox.photo, k = 0.62;
        const w = (B[2] - B[0]) * k, h = (B[3] - B[1]) * k;
        const c = this.add.container(960, 560);
        const fr = this.add.image(0, 0, "cb_cardMini").setOrigin(0, 0).setScale(k);
        fr.x = -456 * k / 2; fr.y = -544 * k / 2;
        c.add(fr);
        this.photoBox(c, id, fr.x + B[0] * k, fr.y + B[1] * k, w, h, 14);
        c.id = id;
        return this.v(c, 8);
    }

    // kartu utama: bingkai penuh, foto, nama, ikon buku, deskripsi singkat
    makeFull(id) {
        const ch = CHARBOOK.chars[id], BX = CHARBOOK.cardBox;
        const W = 1024, H = 544;
        const c = this.add.container(960, 545);
        const ox = -W / 2, oy = -H / 2;
        const fr = this.add.image(ox, oy, "cb_card").setOrigin(0, 0);
        c.add(fr);
        const P = BX.photo, px = ox + P[0], py = oy + P[1], pw = P[2] - P[0], ph = P[3] - P[1];
        const pb = this.photoBox(c, id, px, py, pw, ph, 22);
        const N = BX.name;
        const nm = this.add.text(ox + N[0] + 30, oy + (N[1] + N[3]) / 2, ch.name, { fontFamily: "Kronika", fontSize: "58px", color: cbHex(cbShade(ch.color, 0.45)) }).setOrigin(0, 0.5);
        for (let fs = 58; nm.width > (N[2] - N[0]) - 180 && fs > 30; fs -= 2) nm.setFontSize(fs + "px");
        // ikon buku -> detail (lebih kecil)
        const info = this.add.image(ox + N[2] - 70, oy + (N[1] + N[3]) / 2, "cb_info").setDisplaySize(108, 60);
        const Dd = BX.desc;
        const desc = this.add.text(ox + Dd[0] + 34, oy + Dd[1] + 34, cbShort(id), {
            fontFamily: "King", fontSize: "30px", color: "#4D1A13", wordWrap: { width: (Dd[2] - Dd[0]) - 68 }, lineSpacing: 10
        });
        c.add([nm, info, desc]);
        this.tweens.add({ targets: info, scaleX: info.scaleX * 1.08, scaleY: info.scaleY * 1.08, duration: 650, yoyo: true, repeat: -1, ease: "Sine.InOut" });
        // kilauan & gelembung kecil di dalam foto
        const sparkleIn = () => {
            if (!c.active) return;
            const sp = this.add.image(px + Phaser.Math.Between(30, pw - 30), py + Phaser.Math.Between(30, ph - 60), "pf_sparkle").setScale(0);
            c.add(sp);
            this.tweens.add({ targets: sp, scale: Phaser.Math.FloatBetween(0.5, 0.9), angle: 90, duration: 450, yoyo: true, onComplete: () => sp.destroy() });
        };
        this.loop(500, sparkleIn);
        this.v(c, 15);
        const z = this.v(this.add.zone(960 + info.x, 545 + info.y, 108, 60).setInteractive({ useHandCursor: true }), 16);
        z.on("pointerup", () => {
            if (this.busy) return;
            SFX.play("bookOpen");
            this.tweens.add({ targets: info, angle: { from: -10, to: 10 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => info.setAngle(0) });
            this.time.delayedCall(200, () => this.showDetail(0));
        });
        c.infoZone = z;
        return c;
    }

    // posisi kartu mini menurut jaraknya dari kartu yang aktif
    placeMinis(anim) {
        const slots = { "-1": [410, 0.92, 0.95], "1": [1510, 0.92, 0.95], "-2": [330, 0.7, 0.55], "2": [1590, 0.7, 0.55] };
        this.minis.forEach((m, i) => {
            const off = i - this.cur;
            const s = slots[String(off)];
            const tx = s ? s[0] : (off < 0 ? 330 : 1590), ts = s ? s[1] : 0.6, ta = s ? s[2] : 0;
            m.setDepth(this.D + 8 - Math.abs(off));
            if (off === 0) { m.setAlpha(0); m.x = 960; return; }
            if (anim) this.tweens.add({ targets: m, x: tx, scale: ts, alpha: ta, duration: 320, ease: "Cubic.Out" });
            else { m.x = tx; m.setScale(ts); m.setAlpha(ta); }
        });
    }

    slideList(dir) {
        this.busy = true;
        const old = this.full;
        this.tweens.killTweensOf(old);
        this.loops.forEach((t) => t.remove(false));
        this.loops = [];
        this.tweens.add({ targets: old, x: 960 - dir * 380, scale: 0.6, alpha: 0, duration: 260, ease: "Cubic.In", onComplete: () => { if (old.infoZone) old.infoZone.destroy(); old.destroy(); } });
        this.placeMinis(true);
        this.updateArrows();
        this.time.delayedCall(140, () => {
            this.full = this.makeFull(this.ids[this.cur]);
            this.full.x = 960 + dir * 380; this.full.setScale(0.6).setAlpha(0);
            this.full.infoZone.input.enabled = false;
            this.tweens.add({ targets: this.full, x: 960, scale: 1, alpha: 1, duration: 320, ease: "Back.Out", onComplete: () => { this.full.infoZone.input.enabled = true; this.busy = false; } });
            this.paintDots();
        });
    }

    makeDots() {
        this.dots = [];
        const n = this.ids.length, gap = 44, x0 = 960 - (n - 1) * gap / 2;
        for (let i = 0; i < n; i++) {
            const g = this.v(this.add.graphics(), 20);
            g.x = x0 + i * gap; g.y = 905;
            const z = this.v(this.add.zone(g.x, g.y, 36, 36).setInteractive({ useHandCursor: true }), 21);
            z.on("pointerup", () => { if (!this.busy && i !== this.cur) { const d = i - this.cur; this.cur = i; SFX.play("whoosh"); this.slideList(Math.sign(d)); } });
            this.dots.push(g);
        }
        this.paintDots();
    }
    paintDots() {
        (this.dots || []).forEach((g, i) => {
            if (!g.active) return;
            g.clear();
            const on = i === this.cur;
            g.fillStyle(0x3b2418, 1).fillCircle(0, 0, on ? 15 : 12);
            g.fillStyle(on ? 0xf0b429 : 0xfbe3c4, 1).fillCircle(0, 0, on ? 11 : 8);
            if (on) g.fillStyle(0xffe58a, 1).fillCircle(-3, -3, 4);
            if (on) { g.setScale(0.6); this.tweens.add({ targets: g, scale: 1, duration: 220, ease: "Back.Out" }); }
        });
    }

    // ===================================
    // HALAMAN DETAIL
    // ===================================
    showDetail(dir) {
        this.mode = "detail";
        this.clearView();
        // papan lebih ramping, tanpa pita judul
        if (this.boardW !== 1400) this.setBoard(1400, 840);
        [this.title, ...this.ribbon].forEach((o) => o.setVisible(false));
        this.placeArrows(770);
        this.updateArrows();
        const id = this.ids[this.cur], ch = CHARBOOK.chars[id];
        this.outfit = ch.outfits.pra ? "pra" : "sma";
        const left = 960 - 700, top = 560 - 420;
        const slideIn = (o, d = 0, a = 1) => {
            if (!dir) { o.setAlpha(0); this.tweens.add({ targets: o, alpha: a, duration: 260, delay: d }); return; }
            const x = o.x; o.x += dir * 120; o.setAlpha(0);
            this.tweens.add({ targets: o, x, alpha: a, duration: 300, delay: d, ease: "Cubic.Out" });
        };

        // ---- kiri: blob warna (diam) + gambar seluruh badan ----
        const bx = left + 285, bh = 800, by = top + 20 + bh / 2;
        const blob = this.v(this.add.image(bx, by, "cb_blob"), 6);
        blob.setScale(bh / blob.height).setTint(ch.color);
        const floorY = by - bh / 2 + bh * 0.94;
        this.body = this.v(this.add.image(bx, floorY, ch.outfits[this.outfit]).setOrigin(0.5, 1), 8);
        this.fitBody();
        this.bodyScale = this.body.scaleY;
        slideIn(blob, 0, CHARBOOK.blobAlpha); slideIn(this.body, 60);
        // karakter bernapas
        this.tweens.add({ targets: this.body, scaleY: this.bodyScale * 1.015, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.InOut", delay: 400 });
        this.makeAura(bx, by, bh, ch);

        // ---- kanan atas: pita nama ----
        const rx = left + 560, rw = 1400 - 560 - 50;
        this.nameRibbon(rx + 20, top + 50, 440, 110, ch, slideIn);

        // ---- kanan atas: dua tombol baju (cokelat = Pramuka, abu-abu = SMA) ----
        if (ch.outfits.pra && ch.outfits.sma) this.outfitButtons(rx + rw - 120, top + 100);

        const list = (ch.badges || []).map((b) => cbBadgeId(b, ch));

        // ---- cerita (bisa di-scroll). Tanpa atribut (misalnya Ibu): kotak cerita memanjang sampai bawah ----
        const sx = rx, sy = top + 230, sw = rw, sh = list.length ? 330 : 840 - 230 - 50;
        this.panel(sx, sy, sw, sh, "Background Story");
        const txt = this.v(this.add.text(sx + 34, sy + 40, ch.story, { fontFamily: "King", fontSize: "26px", color: "#4D1A13", wordWrap: { width: sw - 90 }, lineSpacing: 8 }), 12);
        this.makeScroll(txt, sx + 20, sy + 30, sw - 40, sh - 50);
        slideIn(txt, 120);

        // ---- atribut: satu baris, bisa digeser ke samping kalau banyak ----
        if (list.length) {
            const ay = sy + sh + 56, ah = 170;
            this.panel(sx, ay, sw, ah, "Attributes");
            this.badgeRow(list, sx + 24, ay + 30, sw - 48, ah - 46);
        }
        this.busy = false;
    }

    // deretan atribut. Kalau lebih lebar dari kotak: geser dengan tarik, roda mouse, atau panah kecil
    badgeRow(list, x, y, w, h) {
        const size = 92, gap = 14, total = list.length * size + Math.max(0, list.length - 1) * gap;
        const scrollable = total > w;
        const startX = scrollable ? x + size / 2 : x + w / 2 - total / 2 + size / 2;
        const cy = y + h / 2 - (scrollable ? 6 : 0);
        const items = [];
        const mask = this.make.graphics({ add: false });
        mask.fillStyle(0xffffff).fillRect(x, y - 10, w, h + 20);
        const gm = mask.createGeometryMask();
        this.view.push({ active: true, destroy: () => mask.destroy() });
        let off = 0, dragging = false;
        const maxOff = Math.max(0, total - w);
        const inView = (px) => px > x && px < x + w;
        list.forEach((b, i) => {
            const bx = startX + i * (size + gap);
            const key = "bdg_" + b;
            const holder = this.v(this.add.graphics(), 11);
            holder.fillStyle(0xfff6e8, 1).fillRoundedRect(-size / 2, -size / 2, size, size, 14);
            holder.lineStyle(3, 0xe3b285, 1).strokeRoundedRect(-size / 2, -size / 2, size, size, 14);
            holder.setPosition(bx, cy).setMask(gm);
            const im = this.v(this.add.image(bx, cy, this.textures.exists(key) ? key : "pf_q"), 12).setMask(gm);
            const base = (size - 14) / Math.max(im.width, im.height);
            im.setScale(0);
            this.tweens.add({ targets: im, scale: base, duration: 260, delay: 250 + i * 50, ease: "Back.Out" });
            const z = this.v(this.add.zone(bx, cy, size, size).setInteractive({ useHandCursor: true }), 13);
            z.on("pointerover", (p) => { if (dragging || !inView(p.x)) return; this.tweens.add({ targets: im, scale: base * 1.15, duration: 120 }); this.tip(b, im.x, cy - size / 2 - 12); });
            z.on("pointerout", () => { this.tweens.add({ targets: im, scale: base, duration: 120 }); this.hideTip(); });
            z.on("pointerup", (p) => {
                if (dragging || !inView(p.x)) return;
                SFX.play("pop");
                this.tweens.add({ targets: im, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 1, onComplete: () => im.setAngle(0) });
                this.tip(b, im.x, cy - size / 2 - 12);
            });
            items.push({ holder, im, z, bx });
        });
        if (!scrollable) return;

        // batang geser kecil di bawah
        const bar = this.v(this.add.graphics(), 13);
        const trackW = w - 20, thumbW = Math.max(60, trackW * w / total), by = y + h - 4;
        const draw = () => {
            bar.clear();
            bar.fillStyle(0xe3b285, 0.6).fillRoundedRect(x + 10, by, trackW, 8, 4);
            bar.fillStyle(0xa86450, 1).fillRoundedRect(x + 10 + (trackW - thumbW) * (off / maxOff), by, thumbW, 8, 4);
        };
        const set = (v) => {
            off = Phaser.Math.Clamp(v, 0, maxOff);
            items.forEach((it) => { const nx = it.bx - off; it.holder.x = nx; it.im.x = nx; it.z.x = nx; });
            draw();
        };
        draw();
        // tarik ke kiri/kanan
        let downX = null, startOff = 0;
        const zone = this.v(this.add.zone(x + w / 2, cy, w, h).setInteractive(), 10);
        const onDown = (p) => { if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) { downX = p.x; startOff = off; dragging = false; } };
        const onMove = (p) => {
            if (downX == null || !p.isDown) return;
            if (Math.abs(p.x - downX) > 8) { dragging = true; this.hideTip(); }
            if (dragging) set(startOff - (p.x - downX));
        };
        const onUp = () => { downX = null; this.time.delayedCall(30, () => { dragging = false; }); };
        this.input.on("pointerdown", onDown);
        this.input.on("pointermove", onMove);
        this.input.on("pointerup", onUp);
        const onWheel = (p, objs, dx, dy) => { if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) { this.hideTip(); set(off + (dx || dy) * 0.8); } };
        this.input.on("wheel", onWheel);
        this.view.push({ active: true, destroy: () => { this.input.off("pointerdown", onDown); this.input.off("pointermove", onMove); this.input.off("pointerup", onUp); this.input.off("wheel", onWheel); } });
        // petunjuk: geser sedikit lalu kembali
        this.time.delayedCall(900, () => {
            if (!bar.active) return;
            const t = { v: 0 };
            this.tweens.add({ targets: t, v: Math.min(60, maxOff), duration: 500, yoyo: true, ease: "Sine.InOut", onUpdate: () => set(t.v) });
        });
        this.busy = false;
    }

    // animasi di sekeliling karakter: bintang berputar, kilauan, gelembung naik
    makeAura(bx, by, bh, ch) {
        const orbit = [];
        for (let i = 0; i < 5; i++) {
            const sp = this.v(this.add.image(bx, by, "pf_sparkle").setScale(0.7), 9);
            sp.t = (Math.PI * 2 * i) / 5;
            orbit.push(sp);
        }
        const rx = 210, ry = bh * 0.42;
        this.loop(16, () => {
            orbit.forEach((sp, i) => {
                if (!sp.active) return;
                sp.t += 0.012;
                sp.x = bx + Math.cos(sp.t) * rx;
                sp.y = by + Math.sin(sp.t) * ry * 0.9;
                const front = Math.sin(sp.t) > 0;
                sp.setDepth(this.D + (front ? 9 : 7));
                sp.setScale(front ? 0.85 : 0.5).setAlpha(front ? 1 : 0.6);
                sp.angle += 2;
            });
        });
        // kilauan muncul acak
        this.loop(260, () => {
            const sp = this.v(this.add.image(bx + Phaser.Math.Between(-190, 190), by + Phaser.Math.Between(-bh * 0.42, bh * 0.38), "pf_sparkle").setScale(0), 9);
            this.tweens.add({ targets: sp, scale: Phaser.Math.FloatBetween(0.5, 1.1), angle: 90, duration: 380, yoyo: true, onComplete: () => sp.destroy() });
        });
        // gelembung warna naik dari lantai
        this.loop(220, () => {
            const c = Phaser.Utils.Array.GetRandom([0xffffff, cbShade(ch.color, 1.35), cbShade(ch.color, 1.15)]);
            const b = this.v(this.add.circle(bx + Phaser.Math.Between(-170, 170), by + bh * 0.4, Phaser.Math.Between(4, 10), c, 0.75), 7);
            this.tweens.add({ targets: b, y: by - bh * Phaser.Math.FloatBetween(0.1, 0.45), x: b.x + Phaser.Math.Between(-30, 30), alpha: 0, scale: 0.4, duration: Phaser.Math.Between(1800, 2800), ease: "Sine.Out", onComplete: () => b.destroy() });
        });
    }

    // pita nama memakai aset pita (headlineLeft / Middle / Right), sama untuk semua karakter
    nameRibbon(x, y, w, h, ch, slideIn) {
        const nm = this.add.text(0, 0, ch.name, { fontFamily: "Kronika", fontSize: "46px", color: "#4D1A13" }).setOrigin(0.5);
        const sc = h / 392, sw = 512 * sc, midW = Math.max(120, Math.min(w - sw * 2, nm.width + 40));
        for (let fs = 46; nm.width > midW - 20 && fs > 26; fs -= 2) nm.setFontSize(fs + "px");
        const total = sw * 2 + midW, sx = x + (w - total) / 2, cy = y + h / 2;
        const parts = [
            this.v(this.add.image(sx + sw / 2, cy, "headlineLeft").setDisplaySize(sw, h), 10),
            this.v(this.add.image(sx + sw + midW / 2, cy, "headlineMiddle").setDisplaySize(midW, h), 10),
            this.v(this.add.image(sx + sw + midW + sw / 2, cy, "headlineRight").setDisplaySize(sw, h), 10)
        ];
        nm.setPosition(sx + sw + midW / 2 - 4, cy - h * 0.07);
        this.v(nm, 11);
        [...parts, nm].forEach((o) => slideIn(o, 80));
    }

    // dua tombol bulat sejajar: cokelat = Pramuka, abu-abu = SMA. Yang sedang dipakai tampil "ditekan".
    outfitButtons(cx, cy) {
        const size = 70, gap = 16;
        const mk = (x, kind) => {
            const isPra = kind === "pra";
            const img = this.v(this.add.image(x, cy, isPra ? "cb_round" : "cb_roundOff").setDisplaySize(size, size), 12);
            const z = this.v(this.add.zone(x, cy, size, size).setInteractive({ useHandCursor: true }), 13);
            z.on("pointerover", () => { if (this.outfit !== kind) img.setTint(0xfff0d6); });
            z.on("pointerout", () => img.clearTint());
            z.on("pointerup", () => { img.clearTint(); if (this.outfit === kind) { SFX.play("click"); return; } this.swapOutfit(kind); });
            img.setScale(0);
            this.tweens.add({ targets: img, displayWidth: size, displayHeight: size, duration: 280, delay: 200, ease: "Back.Out" });
            return { img, kind };
        };
        this.outBtns = [mk(cx - size / 2 - gap / 2, "pra"), mk(cx + size / 2 + gap / 2, "sma")];
        this.v(this.add.text(cx, cy + size / 2 + 22, "Change Outfit", { fontFamily: "Kronika", fontSize: "24px", color: "#4D1A13" }).setOrigin(0.5), 12);
        this.paintOutfit();
    }
    paintOutfit() {
        (this.outBtns || []).forEach((b) => {
            if (!b.img.active) return;
            const on = this.outfit === b.kind, pra = b.kind === "pra";
            b.img.setTexture(pra ? (on ? "cb_roundP" : "cb_round") : (on ? "cb_roundOffP" : "cb_roundOff"));
        });
    }

    // panel isi dengan judul kecil di atasnya
    panel(x, y, w, h, title) {
        const g = this.v(this.add.graphics(), 10);
        g.fillStyle(0x3b2418, 0.15).fillRoundedRect(x + 5, y + 6, w, h, 22);
        g.fillStyle(0xfdf3e3, 1).fillRoundedRect(x, y, w, h, 22);
        g.lineStyle(4, 0xe3b285, 1).strokeRoundedRect(x, y, w, h, 22);
        const t = this.add.text(0, 0, title, { fontFamily: "Kronika", fontSize: "28px", color: "#4D1A13" }).setOrigin(0, 0.5);
        const pw = t.width + 50;
        const chip = this.v(this.add.graphics(), 11);
        chip.fillStyle(0xfbe3c4, 1).fillRoundedRect(x + 24, y - 24, pw, 48, 24);
        chip.lineStyle(3, 0xd9a36f, 1).strokeRoundedRect(x + 24, y - 24, pw, 48, 24);
        t.setPosition(x + 49, y);
        this.v(t, 12);
    }

    // teks panjang bisa di-scroll (roda mouse atau tarik)
    makeScroll(txt, x, y, w, h) {
        const mask = this.make.graphics({ add: false });
        mask.fillStyle(0xffffff).fillRect(x, y, w, h);
        txt.setMask(mask.createGeometryMask());
        this.view.push({ active: true, destroy: () => mask.destroy() });
        const top0 = txt.y, maxS = Math.max(0, txt.height - h + 30);
        if (maxS <= 0) return;
        const bar = this.v(this.add.graphics(), 13);
        const trackH = h - 20, thumbH = Math.max(40, trackH * h / (txt.height + 30));
        let s = 0;
        const draw = () => {
            bar.clear();
            bar.fillStyle(0xe3b285, 0.6).fillRoundedRect(x + w - 14, y + 10, 8, trackH, 4);
            bar.fillStyle(0xa86450, 1).fillRoundedRect(x + w - 14, y + 10 + (trackH - thumbH) * (s / maxS), 8, thumbH, 4);
        };
        const set = (v) => { s = Phaser.Math.Clamp(v, 0, maxS); txt.y = top0 - s; draw(); };
        draw();
        const onWheel = (p, objs, dx, dy) => { if (p.x > x && p.x < x + w && p.y > y && p.y < y + h) set(s + dy * 0.6); };
        this.input.on("wheel", onWheel);
        const z = this.v(this.add.zone(x + w / 2, y + h / 2, w, h).setInteractive(), 14);
        let dragY = null, startS = 0;
        z.on("pointerdown", (p) => { dragY = p.y; startS = s; });
        z.on("pointermove", (p) => { if (dragY != null && p.isDown) set(startS - (p.y - dragY)); });
        z.on("pointerup", () => { dragY = null; });
        z.on("pointerout", () => { dragY = null; });
        this.scroll = { onWheel };
    }

    // tooltip melayang
    tip(id, x, y) {
        this.hideTip();
        const b = CHARBOOK.badges[id] || { name: id, desc: "" };
        const w = 420;
        const t1 = this.add.text(0, 0, b.name, { fontFamily: "Kronika", fontSize: "26px", color: "#ffffff", wordWrap: { width: w - 40 } });
        const t2 = this.add.text(0, 0, b.desc, { fontFamily: "King", fontSize: "21px", color: "#fdf0dc", wordWrap: { width: w - 40 }, lineSpacing: 4 });
        const h = t1.height + t2.height + 44;
        // kotak digeser supaya tidak keluar papan; ujung panah tetap menunjuk ikon
        const cx = Phaser.Math.Clamp(x, 280 + w / 2, 1640 - w / 2);
        const ax = Phaser.Math.Clamp(x - cx, -w / 2 + 24, w / 2 - 24);
        const g = this.add.graphics();
        g.fillStyle(0x2b1a12, 0.35).fillRoundedRect(-w / 2 + 5, -h + 5, w, h, 16);
        g.fillStyle(0x5c3a26, 1).fillRoundedRect(-w / 2, -h, w, h, 16);
        g.lineStyle(3, 0xe3b285, 1).strokeRoundedRect(-w / 2, -h, w, h, 16);
        g.fillStyle(0x5c3a26, 1).fillTriangle(ax - 12, -2, ax + 12, -2, ax, 14);
        t1.setPosition(-w / 2 + 20, -h + 16);
        t2.setPosition(-w / 2 + 20, -h + 22 + t1.height);
        const c = this.add.container(cx, y, [g, t1, t2]).setDepth(this.D + 60);
        c.setScale(0.6).setAlpha(0);
        this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 160, ease: "Back.Out" });
        this.tooltip = c;
    }
    hideTip() { if (this.tooltip) { this.tooltip.destroy(); this.tooltip = null; } }

    // ---------- ganti baju ----------
    fitBody() {
        const b = this.body;
        b.setScale(1);
        b.setScale(Math.min(790 / b.height, 470 / b.width));
    }
    swapOutfit(to) {
        if (this.busy) return;
        const ch = CHARBOOK.chars[this.ids[this.cur]];
        if (!(ch.outfits.pra && ch.outfits.sma)) return;
        this.busy = true;
        SFX.play("pop");
        const b = this.body;
        this.tweens.killTweensOf(b);
        this.tweens.add({
            targets: b, scaleX: 0, duration: 140, ease: "Quad.In",
            onComplete: () => {
                this.outfit = to || (this.outfit === "pra" ? "sma" : "pra");
                b.setTexture(ch.outfits[this.outfit]);
                this.fitBody();
                this.bodyScale = b.scaleY;
                const sx = b.scaleX;
                b.scaleX = 0;
                for (let i = 0; i < 10; i++) {
                    const sp = this.add.image(b.x + Phaser.Math.Between(-140, 140), b.y - Phaser.Math.Between(80, 600), "pf_sparkle").setDepth(this.D + 20).setScale(0.9);
                    this.tweens.add({ targets: sp, scale: 0, angle: 180, duration: 520, onComplete: () => sp.destroy() });
                }
                SFX.play("sparkle");
                this.paintOutfit();
                this.tweens.add({
                    targets: b, scaleX: sx, duration: 220, ease: "Back.Out",
                    onComplete: () => {
                        this.busy = false;
                        this.tweens.add({ targets: b, scaleY: this.bodyScale * 1.015, duration: 1300, yoyo: true, repeat: -1, ease: "Sine.InOut" });
                    }
                });
            }
        });
    }
}
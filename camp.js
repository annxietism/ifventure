// =====================================================================
// camp.js  -  BAGIAN 1 : kerangka, turun bus, Yudhis berteriak di hutan
// Scene key: "Camp"
// Bagian berikutnya (explore, tenda 1-5, hujan, CP6) ditambahkan bertahap.
// =====================================================================

// ---------- PENGATURAN (ubah angka di sini, tidak perlu cari di bawah) ----------
const CAMP = {
    W: 1920, H: 1080,
    charScale: 0.5,
    groundY: 1050,
    idleFps: 4,
    fade: 450,
    yudhisYell: { x: -20, y: 1200, scale: 1.4, fps: 3 },
    scaleMul: { kandi: 1, juna: 1.05, dika: 1.05, yudhis: 1.1 },   // pengali skala per karakter, naikkan juna kalau kurang besar

    // posisi tiap karakter: x = titik tengah kaki, flip = true untuk mirror
        pos: {
        mc:    { x: 700,  flip: false },
        mitra: { x: 900,  flip: false },   // partner
        dika:  { x: 1200, flip: true  },
    },

        // ===== KHUSUS TES (kembalikan ke null / false sebelum rilis) =====
        startFrom: null,      // 1-5: refresh langsung mulai di depan tenda ini (tenda sebelumnya dianggap selesai). 6: langsung adegan hujan. null = pakai save asli
        devOpenQuest: false,  // true + startFrom terisi: quest tenda itu langsung terbuka (tanpa jalan dan dialog)

        // ===== CHECKPOINT CAMP (permanen, untuk tombol Continue) =====
        // CP 6 = masuk area kemah (setelah turun bus + briefing Yudhis)
        // CP 7, 8, 9, 10, 11 = tenda 1, 2, 3, 4, 5 selesai
        cpExplore: 6,
        cpTentBase: 6,        // CP tenda n = cpTentBase + n

    tents: [   // x = tengah tenda, scale = pengali, y = posisi bawah (opsional), doorX = geser titik interaksi (opsional)
        { x: 2900, scale: 1.3, y: 960, apex: [0.6, 0.4] },
        { x: 4300, scale: 1 },
        { x: 5400, scale: 1 },
        { x: 6500, scale: 1 },
        { x: 7700, scale: 1 },
    ],

        quest1: {
                    perAnswer: 3,   // poin yang tampil di popup tiap jawaban benar
        freeWrong: 2, penalty: 3,       // BELUM DIPAKAI. Yang berjalan: salah 2x di satu soal = soal gagal, poin dikurangi perAnswer di akhir quest
        qs: [   // tiap soal harus punya 4 pilihan
            {
                need: 1, cond: 0, options: ["peluit", "senter", "kacamata", "p3k"], answer: ["peluit"],
                text: "Your teammate wandered off, and the fog is so thick you can’t see two steps ahead. If they can hear you but not see you, what do you use to call them?",
                tr: "Temanmu menghilang, dan kabutnya setebal itu sampai kamu tidak bisa melihat dua langkah di depan. Kalau dia bisa mendengarmu tapi tidak bisa melihatmu, apa yang kamu pakai untuk memanggilnya?",
                full: "If they can hear you but can’t see you, you use a whistle.",
                fullTr: "Kalau mereka bisa mendengarmu tapi tidak bisa melihatmu, kamu pakai peluit.",
                why: { senter: "Light scatters in thick fog, so it won’t help.", kacamata: "Sunglasses can’t help you call anyone.", p3k: "A first aid kit can’t help someone find you." }
            },
            {
                need: 2, cond: 1, options: ["korek", "pisaulipat", "bensin", "air"], answer: ["korek", "pisaulipat"],
                text: "It’s raining, and the firewood is soaked on the outside. If you want the fire to catch, you need a flame and dry wood. Which two items help you?",
                tr: "Hujan turun, dan kayu bakarnya basah di bagian luar. Kalau kamu ingin api menyala, kamu butuh api dan kayu kering. Dua barang apa yang membantumu?",
                full: "If you split the wet log with a knife, the dry inside will catch fire from a lighter.",
                fullTr: "Kalau kamu membelah kayu basah itu dengan pisau, bagian dalamnya yang kering akan menyala oleh korek.",
                why: { bensin: "Petrol makes the fire flare up. It’s dangerous!", air: "Water makes the wood even wetter." }
            },
            {
                need: 1, cond: 0, options: ["tali", "sandal", "kacamata", "p3k"], answer: ["tali"],
                text: "The path uphill is steep and muddy. If you can’t walk it safely on your own, what helps the whole group climb?",
                tr: "Jalan menanjaknya curam dan berlumpur. Kalau kamu tidak bisa melewatinya dengan aman sendirian, apa yang membantu seluruh regu mendaki?",
                full: "If you can’t walk the path safely on your own, a rope helps the whole group climb.",
                fullTr: "Kalau kamu tidak bisa melewati jalan itu dengan aman sendirian, tali membantu seluruh regu mendaki.",
                why: { sandal: "Sandals get slippery in the mud.", kacamata: "Sunglasses won’t help you climb.", p3k: "A first aid kit helps after a fall, not before it." }
            },
        ]
    },

       quest2: {
    start: 35, decay: 1.2,
    gain: 10, hitOne: 10, hitBoth: 20,      // 2 benar +20, 1 salah 0, 2 salah -20
    phases: [
        {
            ifText: "If the firewood is soaked,", ifTr: "Kalau kayu bakarnya basah kuyup,",
            mains: [
                { t: "you split it open to find dry wood", tr: "kamu membelahnya untuk mencari kayu kering", ok: true },
                { t: "you light it with a spark", tr: "kamu menyalakannya dengan percikan", why: "Soaked wood won’t catch a spark." },
                { t: "you set it down to dry quickly", tr: "kamu menaruhnya supaya cepat kering", why: "Soaked wood takes hours to dry." },
            ],
            items: ["pisaulipat", "korek", "tali", "bensin"], answer: "pisaulipat",
            why: { korek: "A lighter can’t dry soaked wood.", tali: "Rope can’t open up the wood.", bensin: "Petrol is dangerous. Never use it on a fire!" },
            full: "If the firewood is soaked, you split it open with a knife.",
            fullTr: "Kalau kayu bakarnya basah kuyup, kamu membelahnya dengan pisau."
        },
        {
            ifText: "If you want to light the fire,", ifTr: "Kalau kamu mau menyalakan api,",
            mains: [
                { t: "you make a spark", tr: "kamu membuat percikan", ok: true },
                { t: "you shine a light on the logs", tr: "kamu menyorotkan cahaya ke kayu", why: "Light alone has no heat to start a fire." },
                { t: "you blow hard on the logs", tr: "kamu meniup kayu kuat-kuat", why: "Blowing can’t start a fire without a spark." },
            ],
            items: ["korek", "senter", "peluit", "bensin"], answer: "korek",
            why: { senter: "A flashlight makes light, not heat.", peluit: "A whistle makes noise, not a spark.", bensin: "Petrol is dangerous. Never use it to start a fire!" },
            full: "If you want to light the fire, you make a spark with a lighter.",
            fullTr: "Kalau kamu mau menyalakan api, kamu membuat percikan dengan korek."
        },
        {
            ifText: "If the sun goes down,", ifTr: "Kalau matahari terbenam,",
            mains: [
                { t: "you light up the dark", tr: "kamu menerangi kegelapan", ok: true },
                { t: "you make the fire bigger", tr: "kamu membesarkan apinya", why: "A huge fire wastes wood and can get out of control." },
                { t: "you take off your jacket", tr: "kamu melepas jaketmu", why: "It gets colder at night." },
            ],
            items: ["senter", "kacamata", "korek", "p3k"], answer: "senter",
            why: { kacamata: "Sunglasses make it even harder to see.", korek: "A tiny lighter flame can’t light up the camp.", p3k: "A first-aid kit can’t light anything." },
            full: "If the sun goes down, you light up the dark with a flashlight.",
            fullTr: "Kalau matahari terbenam, kamu menerangi kegelapan dengan senter."
        }
    ]
},

    // Tenda 3: cuci beras bersama Siska. Pemain MENGETIK kata yang kosong.
    // verb = kata kerja petunjuk di dalam kurung, answers = semua jawaban yang diterima.
    // step = animasi baskom setelah soal selesai: pour (tuang air), rub (remas), drain (buang air), rinse (bilas, air bening)
    quest3: {
        perAnswer: 3,       // popup poin tiap jawaban benar (4 soal x 3 = 12, sama dengan REWARD camp3)
        tries: 2,           // kesempatan per soal
        penalty: 2,         // poin dikurangi per soal yang sempat salah (seperti quest chat)
        panelTitle: "Siska's rice",
        // ukuran kanvas aset baskom (semua gambar quest3 sama ukurannya) dan titik permukaan isinya
        geo: { w: 864, h: 736, cx: 368, surfX: 372, surfY: 368 },
        basinScale: 0.45,   // ukuran baskom di panel (lebih besar dari 0.45, genangan air keluar dari panel)
        // jumlah frame dan kecepatan (ms per frame) animasi tuang air dan buang air
        frames: { pour: 8, drain: 10, ms: 130, drainMs: 170 },
        qs: [
            {
                cond: 0, step: "pour", verb: "float", answers: ["floats"],
                before: "If you pour water on the rice, the dust", after: "up.",
                tr: "Kalau kamu menuang air ke beras, debunya mengapung.",
                hint: "Zero conditional: the result is in the present tense."
            },
            {
                cond: 1, step: "rub", verb: "stay", answers: ["will stay", "'ll stay"],
                before: "If you only stir the rice, it", after: "dirty.",
                tr: "Kalau kamu cuma mengaduk berasnya, berasnya akan tetap kotor.",
                hint: "First conditional: use will + verb."
            },
            {
                cond: 1, step: "drain", verb: "get", answers: ["will get", "'ll get"],
                before: "If you throw away the cloudy water, the rice", after: "cleaner.",
                tr: "Kalau kamu membuang air yang keruh, berasnya akan jadi lebih bersih.",
                hint: "First conditional: use will + verb."
            },
            {
                cond: 0, step: "rinse", verb: "be", answers: ["is"],
                before: "If the water is clear, the rice", after: "ready to cook.",
                tr: "Kalau airnya sudah bening, berasnya siap dimasak.",
                hint: "Zero conditional: 'be' in the present tense."
            }
        ],
        showFormula: false,   // true = tampilkan rumus di bawah nama tipe
        showHint: false,      // true = salah pertama menampilkan petunjuk (hint) soal
        typeName: { 0: "Zero Conditional", 1: "First Conditional", 2: "Second Conditional", 3: "Third Conditional" },
        formula: { 0: "If + present, present", 1: "If + present, will + verb", 2: "If + past, would + verb", 3: "If + had + V3, would have + V3" },
        intro: [
            { who: "siska", text: "Hey, can you help me? I'm washing the rice for dinner.", translation: "Eh, bisa bantu aku nggak? Aku lagi nyuci beras buat makan malam." },
            { who: "siska", text: "I just stir it a little and it's done, right?", translation: "Diaduk dikit terus udah, kan?" },
            { who: "mc", text: "Wait! Let me show you the right way.", translation: "Eh, tunggu! Sini aku tunjukin cara yang bener." }
        ],
        outro: [
            { who: "siska", text: "Whoa, the water is so clear now!", translation: "Wah, airnya jadi bening banget!" },
            { who: "siska", text: "Thanks! I'll wash it like this from now on.", translation: "Makasih ya! Mulai sekarang aku nyucinya kayak gini." }
        ]
    },

    // Tenda 4: menjemput partner, hanya dialog (cond = warna tipe conditional)
    tent4: {
        lines: [
            { who: "mc", cond: 1, text: "You done yet? If you are, let's go get Dika.", translation: "Udah belom? Kalo udah, ayo jemput Dika." },
            { who: "partner", text: "Yeah, I'm done. But it's raining... I'm too lazy to go out.", translation: "Udah sih, tapi ujan nih, males keluar." },
            { who: "mc", text: "But you're already outside!", translation: "Tapi kamu kan udah di luar!" },
            { who: "partner", text: "Huh, you're right. Okay, let's go.", translation: "Iya juga sih. Yaudah, ayo." }
        ]
    },

    // Tenda 5: ambil tali di area perlengkapan, lalu mini game menarik tali (pilihan ganda + waktu)
    quest5: {
        item: "tali",       // barang yang harus dibawa ke Dika (id di CAMP.items)
        chances: 2,         // kesempatan salah untuk seluruh mini game. Habis = tali terbang kembali
        time: 15,           // detik per soal (habis = dihitung salah)
        perAnswer: 5,       // popup poin tiap jawaban benar (3 x 5 = 15, sama dengan REWARD camp5)
        tentDoneKey: "camp_tent5_done",   // gambar tenda 5 versi jadi. Isi tentDoneFile kalau asetnya sudah ada
        tentDoneFile: "assets/camp/quest5/tent5fixed.png",   // tenda 5 versi jadi (null = tetap gambar lama)
        qs: [
            {
                cond: 1, text: "If you pull the rope tight, the tent ___ up.",
                tr: "Kalau kamu menarik talinya kencang, tendanya akan berdiri.",
                options: ["will stand", "stood", "would have stood"], answer: "will stand"
            },
            {
                cond: 2, text: "If we ___ more rope, we would finish faster.",
                tr: "Kalau kita punya tali lebih banyak, kita akan selesai lebih cepat.",
                options: ["had", "have", "will have"], answer: "had"
            },
            {
                cond: 3, text: "If Dika ___ the rope earlier, the tent would have been ready.",
                tr: "Kalau tadi Dika membawa talinya lebih awal, tendanya pasti sudah siap.",
                options: ["had brought", "brings", "would bring"], answer: "had brought"
            }
        ],
        // tata letak mini game (layar 1920 x 1080)
        stake: { x: 960, y: 800, scale: 1.45 },          // titik tengah tanah = tengah layar bawah
        geo: { cx: 232, cy: 368, headX: 232, headY: 200, tipX: 232, tipY: 405 },   // titik di kanvas aset pasak/tanah (768 x 512): tengah tanah, kepala dan ujung pasak
        // layar tangan: x/y = posisi kepalan (titik tali keluar), pull = jarak sentakan ke kiri bawah
        // dir = arah tarikan, searah tali ke sudut kiri bawah (tali di gambar miring 1203 : 720)
        // pulls = jarak tiap sentakan dari posisi awal (bertambah, tidak kembali), exit = jarak saat keluar layar
        hand: { ax: 845, ay: 750, scale: 1.3, x: 1000, y: 640, dir: { x: -0.857, y: 0.513 }, pulls: [120, 250], exit: 700 },
        stakeTilt: 28,      // kemiringan pasak di awal (derajat, plus = condong ke kanan, searah tali)
        stakeLift: 45,      // seberapa tinggi pasak saat baru tegak, sebelum tertancap (piksel aset)
        // dialog singkat setelah tiap tarikan. {partner} diganti nama non-MC
        pullLines: [
            { who: "dika", text: "Hold it right there!", translation: "Pegangin di situ!" },
            { who: "mc", text: "The rain's getting heavier!", translation: "Hujannya makin deres nih!" },
            { who: "dika", text: "There, done!", translation: "Nah, selesai!" }
        ],
        // dialog saat salah / waktu habis (urut sesuai kesempatan yang hilang)
        slipLines: [
            { who: "mc", text: "My hands are slippery!", translation: "Tanganku licin!" },
            { who: "mc", text: "{partner}, help me!", translation: "{partner}, bantuin!" }
        ],
        lineMs: 1700,       // lama dialog tampil (bisa dilewati dengan klik)
        dika: [
            { who: "dika", text: "Guys! Our tent isn't ready yet. We don't have enough rope.", translation: "Guys! Tenda kita belum jadi nih. Talinya kurang." },
            { who: "dika", cond: 1, text: "If you get a rope from the equipment area, we can finish it!", translation: "Kalau kalian ambil tali di tempat perlengkapan, kita bisa beresin!" },
            { who: "mc", text: "Got it! Wait here.", translation: "Oke! Tunggu di sini ya." }
        ],
        wrongItem: [
            { who: "dika", cond: 1, text: "That's not a rope! If you bring the rope, we can start.", translation: "Itu bukan tali! Kalau kamu bawa talinya, kita bisa mulai." }
        ],
        start: [
            { who: "dika", text: "Nice, a rope! Pull it tight while I hold the tent!", translation: "Mantap, ada tali! Tarik yang kencang, aku pegangin tendanya!" }
        ],
        win: [
            { who: "dika", cond: 1, text: "We did it! If it rains tonight, we'll stay dry!", translation: "Berhasil! Kalau nanti malam hujan, kita tetap kering!" }
        ],
        failToast: "The rope slipped back! Go get it again."
    },

        dikaWalk: { speed: 270 },   // kecepatan Dika berjalan keluar (px/detik)
            sick: { tint: 0xd6efc2, fadeIn: 1400, fadeOut: 900 },   // warna dan lama transisi (ms) saat Dika mual

    semak: { y: 0, depth: 20 },   // y = geser vertikal (plus = turun), depth di atas karakter (10)

    drizzle: { count: 12, speed: [600, 800], color: 0xcfe3f5, alpha: 0.6, splashMs: 260 },

    // Adegan hujan setelah tenda 5: bumikemah gelap + hujan deras, lalu reda dan gambar asli terlihat
    rain: {
        cp: 12,                 // checkpoint setelah hujan reda
        startDelay: 800,        // jeda setelah banner hadiah tenda 5 selesai (ms)
        stormMs: 6500,          // lama hujan deras (ms)
        clearMs: 3500,          // lama transisi reda (ms)
        darkColor: 0x16202c, darkAlpha: 0.55,   // lapisan mendung
        tint: 0x7d8796,         // warna gambar saat mendung (0xffffff = normal)
        drops: 260,             // jumlah tetes hujan saat paling deras
        speed: [1400, 1900],    // kecepatan jatuh (px/detik)
        wind: 0.22,             // kemiringan hujan (plus = ke kanan)
        color: 0xbfd3e6, alpha: 0.75,
        groundY: [760, 1070],   // tetes mendarat di area tanah ini
        lightning: [1500, 4200, 4500],   // waktu kilat (ms sejak mulai)
        lines: []               // dialog saat hujan (opsional), contoh: { who: "mc", text: "...", translation: "..." }
    },

    // Papan "Chapter 1 Complete" setelah hujan reda
    complete: {
        title: "Chapter 1",     // tulisan di pita (headline)
        delayAfterRain: 2000,   // jeda setelah hujan reda (ms)
        delayContinue: 1000,    // jeda saat lanjut dari Continue / refresh: bumikemah tampil dulu (ms)
        w: 620, h: 560,         // ukuran papan
        corner: 150,            // ukuran potongan sudut papan
        imgW: 440,              // lebar gambar completed.png di papan
        imgY: 0.44              // posisi vertikal gambar (pecahan tinggi papan dari atas)
    },

        itemPath: "assets/camp/quest/",   // folder png barang, ubah kalau foldermu beda
    items: [
        { id: "senter", name: "Flashlight" },
        { id: "p3k", name: "First aid kit" },
        { id: "peluit", name: "Whistle" },
        { id: "pisaulipat", name: "Folding knife" },
        { id: "korek", name: "Lighter" },
        { id: "air", name: "Water" },
        { id: "bensin", name: "Petrol" },
        { id: "tali", name: "Rope" },
        { id: "sandal", name: "Sandals" },
        { id: "kacamata", name: "Sunglasses" },
    ],
        gear: { x: 2180, range: 240, iconDy: 330, iconDx: 150, carrySize: 90, title: "Equipment" },

        apexDefault: [0.63, 0.25],   // puncak tenda sebagai pecahan gambar: [kiri-kanan, atas-bawah]

        ui: {                       // palet banner, ganti-ganti di sini
        bg: 0xeadbb8,           // isi krem
        shadow: 0xc7b387,       // bayangan bawah
        line: 0x8b6b3d,         // garis tepi
        lineW: 5,               // tebal garis tepi
        accent: 0xd2a85a,       // lingkaran ikon
        text: "#4a3516",
        hold: 2200,             // lama banner bertahan (ms)
        lockedTint: 0xa0a0a0,    // warna tenda terkunci
                slot: 0xf7efd9,         // warna kotak barang
        headOvL: 14,            // geser headline kiri ke tengah (px), naikkan kalau masih terputus
        headOvR: 0,             // geser headline kanan ke tengah (px)
                quitInset: 12,          // jarak tombol quit dari sudut kanan atas papan
    },

        explore: {
        screens:5,          // panjang dunia = 3 layar
        speed: 420,          // kecepatan jalan (px/detik)
        startX: 300,
        groundY: 950,       // posisi kaki karakter di explore
        margin: 120,         // jarak minimal dari ujung dunia
        fadeW: 350,          // lebar gradasi gelap di tepi dunia
        facesRight: true,     // sprite aslinya menghadap kanan? ubah ke false kalau terbalik
        touchUI: true,       // true = selalu tampil (untuk tes di laptop), "auto" = hanya di layar sentuh
        partnerDelay: 450,   // partner telat berapa ms di belakang MC
        partnerGap: 150,     // jarak partner di belakang MC saat berhenti (px)
                yudhisX: 900,        // posisi Yudhis di dunia
                        yudhisBubbleY: -60,   // makin kecil (bisa minus) = bubble makin naik
        talkRange: 260,      // jarak MC supaya ikon "!" muncul
        carrySpeed: 1.5,     // pengali kecepatan jalan saat membawa barang
        dikaWait: { dx: -230, flip: true },   // posisi Dika di depan tenda 5 (geser dari tengah tenda)
                yudhisFlip: false,   // true = mirror Yudhis
                tentRange: 300,      // jarak MC supaya ikon interaksi tenda muncul
        badgeDy: 520,        // tinggi lencana nomor di atas tanah
        iconDy: 350,         // tinggi ikon "!" tenda di atas tanah

        // Partner (non-MC) menunggu di tenda ini sampai quest tenda tersebut selesai, lalu ikut berjalan
        partnerWait: {
            tent: 4,         // nomor tenda tempat partner menunggu
            dx: -220,        // geser dari tengah tenda (minus = kiri, ke arah datangnya MC)
            flip: true,      // true = menghadap kiri (ke arah MC datang)
        },
    },

    settingsDepth: 1500,

    // Cadangan hadiah kalau chat.js belum punya datanya (samakan dengan REWARD.quests di chat.js)
    rewardFallback: { camp3: { xp: 20, points: 12 }, camp5: { xp: 30, points: 15 } },     // ikon dan papan setting ditaruh di atas papan quest dan gerimis
};

class CampScene extends Phaser.Scene {

    constructor() { super({ key: "Camp" }); }

    preload() {
        const p = "assets/camp/", b = "assets/bus/";

        // Latar belakang
        this.load.image("camp_turunbis", p + "turunbis.png");
        this.load.image("camp_hutan", p + "hutan.png");
        this.load.image("camp_explore", p + "explore.png");
        this.load.image("camp_bumikemah", p + "bumikemah.png");

        // Karakter (frameWidth = lebar total / jumlah frame)
        this.load.spritesheet("camp_yudhis_yell", p + "yudhis_yell.png", { frameWidth: 1024, frameHeight: 816 });   // 2 frame
        this.load.spritesheet("camp_yudhis_idle", p + "yudhis_praidle.png", { frameWidth: 768, frameHeight: 1160 }); // 5 frame
        this.load.spritesheet("camp_kandi_walk", p + "kandi_prawalk.png", { frameWidth: 768, frameHeight: 1160 });   // 2 frame
        this.load.spritesheet("camp_juna_walk", p + "juna_prawalk.png", { frameWidth: 768, frameHeight: 1160 });     // 4 frame
                this.load.spritesheet("camp_dika_walk", p + "dika_prawalk.png", { frameWidth: 768, frameHeight: 1160 });   // 4 frame

        // Idle dari folder bus (5 frame)
        this.load.spritesheet("camp_kandi_idle", b + "kandi_praidle.png", { frameWidth: 768, frameHeight: 1160 });
        this.load.spritesheet("camp_juna_idle", b + "juna_praidle.png", { frameWidth: 768, frameHeight: 1160 });
        this.load.spritesheet("camp_dika_idle", b + "dika_praidle.png", { frameWidth: 768, frameHeight: 1160 });
    
        this.load.image("btn_normal_left", "assets/ui/button/normal/left.png");
this.load.image("btn_normal_middle", "assets/ui/button/normal/middle.png");
this.load.image("btn_normal_right", "assets/ui/button/normal/right.png");
        if (!this.textures.exists("xp_icon")) this.load.image("xp_icon", "assets/ui/xp.png");
                if (!this.textures.exists("box_point")) this.load.image("box_point", "assets/ui/box_point.png");
        if (!this.textures.exists("box_xp")) this.load.image("box_xp", "assets/ui/box_xp.png");


                this.load.image("camp_semak", p + "semak.png");
                            if (!this.textures.exists("point")) this.load.image("point", "assets/ui/point.png");      // SESUAIKAN PATH

                CAMP.items.forEach((it) => this.load.image("camp_item_" + it.id, CAMP.itemPath + it.id + ".png"));

        for (let i = 1; i <= 5; i++) this.load.image("camp_tent" + i, p + "tent" + i + ".png");

        // Tenda 3 (cuci beras): baskom 5 keadaan, tangan 2 frame, frame tuang dan buang air
        const q3 = p + "quest3/";
        for (let i = 0; i <= 4; i++) this.load.image("camp_q3_basin_" + i, q3 + "basin_" + i + ".png");
        this.load.image("camp_q3_hand_0", q3 + "hand_0.png");
        this.load.image("camp_q3_hand_1", q3 + "hand_1.png");
        for (let i = 0; i < CAMP.quest3.frames.pour; i++) {
            this.load.image("camp_q3_pourA_" + i, q3 + "pourA_" + i + ".png");
            this.load.image("camp_q3_pourB_" + i, q3 + "pourB_" + i + ".png");
        }
        for (let i = 0; i < CAMP.quest3.frames.drain; i++) this.load.image("camp_q3_drain_" + i, q3 + "drain_" + i + ".png");

        // Tenda 5 (tali dan pasak)
        const q5 = p + "quest5/";
        ["rumput", "tangan", "pasak", "pasaknancap", "tanah"].forEach((k) => this.load.image("camp_q5_" + k, q5 + k + ".png"));
        if (CAMP.quest5.tentDoneFile) this.load.image(CAMP.quest5.tentDoneKey, CAMP.quest5.tentDoneFile);
        if (!this.textures.exists("ui_completed")) this.load.image("ui_completed", "assets/ui/completed.png");
    }

    init(data) {
        const save = loadGameSave();
        this.who = (data && data.who)
            || this.registry.get("selectedCharacter")
            || save.selectedCharacter
            || (save.checkpoint && save.checkpoint.character)
            || "Juna";                      // cadangan terakhir supaya tidak crash
        // MC = karakter pilihan, partner = yang satunya
        this.mc = String(this.who).toLowerCase() === "kandi" ? "kandi" : "juna";   // "kandi" / "juna"
        this.partner = this.mc === "kandi" ? "juna" : "kandi";
        this.mcName = this.mc === "kandi" ? "Kandi" : "Juna";
        this.partnerName = this.partner === "kandi" ? "Kandi" : "Juna";
        this.who = this.mcName;                                   // selalu "Kandi" / "Juna"
        this.registry.set("selectedCharacter", this.who);
        GAME_STATE.character = this.mcName;   // sinkronkan shared.js dengan karakter pilihan

        this.fxQ = [];
        this.fxBusy = false;
    }

    create() {
        this.leavingToMenu = false;   // reset tanda "kembali ke menu" (objek scene dipakai ulang)
        console.log("who:", this.who, "mc:", this.mcName, "partner:", this.partnerName);
        this.makeAnim("camp_kandi_idle", 4, CAMP.idleFps);
        this.makeAnim("camp_juna_idle", 4, CAMP.idleFps);
        this.makeAnim("camp_dika_idle", 4, CAMP.idleFps);
        this.makeAnim("camp_yudhis_idle", 4, CAMP.idleFps);
        this.makeAnim("camp_yudhis_yell", 1, CAMP.yudhisYell.fps);
        this.makeAnim("camp_kandi_walk", 1, 6);
        this.makeAnim("camp_juna_walk", 3, 8);
                this.makeAnim("camp_dika_walk", 3, 8);
        this.cameras.main.setBackgroundColor("#000000");
        SFX.playBgm(this, "camp");
        this.events.once("shutdown", () => SFX.stopAllLoops(300));
                // kotak ketik quest tenda 3 adalah elemen HTML: hapus kalau scene berhenti (misalnya ke menu)
        this.events.once("shutdown", () => { this.q3RemoveInput(); this.q3 = null; });
                this.begin();
    }

    // ---------------------------------------------------------------
    // Util
    // ---------------------------------------------------------------
    makeAnim(key, endFrame, fps) {
        if (this.anims.exists(key + "_loop")) return;
        this.anims.create({
            key: key + "_loop",
            frames: this.anims.generateFrameNumbers(key, { start: 0, end: endFrame }),
            frameRate: fps,
            repeat: -1
        });
    }

    bg(key) {
        return this.add.image(CAMP.W / 2, CAMP.H / 2, key).setDisplaySize(CAMP.W, CAMP.H).setDepth(0);
    }

    // Karakter idle, origin di kaki supaya gampang disejajarkan
  char(key, x, opts = {}) {
    const s = this.add.sprite(x, opts.y ?? CAMP.groundY, key)
        .setOrigin(0.5, 1)
        .setScale((opts.scale ?? CAMP.charScale) * (CAMP.scaleMul?.[key.split("_")[1]] ?? 1))
        .setDepth(10)
        .setFlipX(!!opts.flip);
    s.play(key + "_loop");
    return s;
}

    // Pindah BG: fade out -> bersihkan -> bangun scene baru -> fade in
    swapTo(buildFn) {
        const cam = this.cameras.main;
        cam.fadeOut(CAMP.fade, 0, 0, 0);
        cam.once("camerafadeoutcomplete", () => {
            this.tweens.killAll();
            this.children.removeAll(true);
            SFX.stopLoop("drizzle", 600);
            SFX.stopLoop("fire", 300);
                        this.drizzle = null;
            buildFn.call(this);
            cam.fadeIn(CAMP.fade, 0, 0, 0);
        });
    }

    // Ikon setting di pojok kanan atas (sama seperti Sangga, Rumah, Chat, Bus).
    // Dipanggil ulang tiap bangun latar baru, karena swapTo menghapus semua objek.
    // Kamera camp bisa bergeser (explore), jadi ikon dan papannya dibuat diam di layar (scrollFactor 0).
    addSettings() {
        if (typeof createSettingsMenu !== "function") return;
        createSettingsMenu(this, {
            // peringatan muncul kalau ada progres yang belum masuk checkpoint
            needsWarning: () => (loadGameSave().checkpoint?.cp ?? 0) < this.campExpectedCp()
        });

        const LIFT = CAMP.settingsDepth;
        const icon = this.children.list.find((o) => o.texture && o.texture.key === "home" && o.scrollFactorX !== 0);
        if (!icon) return;
        icon.setScrollFactor(0).setDepth(LIFT + icon.depth);

        // Papan setting dibuat saat ikon ditekan (depth 300-304 di sangga.js).
        // Listener ini jalan setelah papan dibuat, lalu menaikkan dan menahan papan di layar.
        icon.on("pointerdown", () => {
            this.children.list.forEach((o) => {
                if (o === icon || o.scrollFactorX === 0 && o.depth >= LIFT) return;
                if (o.depth >= 300 && o.depth <= 304) o.setScrollFactor(0).setDepth(LIFT + o.depth);
            });
        });
    }

    // ---------------------------------------------------------------
    // SCENE 1 : turun bus, 3 karakter idle, dialog singkat
    // ---------------------------------------------------------------
            stageBus() {
        this.bg("camp_turunbis");
        this.addSettings();
        saveGameSession("camp", { phase: "intro", part: "bus" });

        const P = CAMP.pos;
        const mc = this.char("camp_" + this.mc + "_idle", P.mc.x, { flip: P.mc.flip });
        const pt = this.char("camp_" + this.partner + "_idle", P.mitra.x, { flip: P.mitra.flip });
        const dk = this.char("camp_dika_idle", P.dika.x, { flip: P.dika.flip });
        this.busChars = { mc, pt, dk };
        this.prepChars([mc, pt, dk]);
                // semak menimpa kaki ketiga karakter
        const sm = this.add.image(CAMP.W / 2, CAMP.H + CAMP.semak.y, "camp_semak").setOrigin(0.5, 1).setDepth(CAMP.semak.depth);
        sm.setScale(CAMP.W / sm.width);

        [mc, pt, dk].forEach((s, i) => {
            s.setAlpha(0).y += 40;
            this.tweens.add({ targets: s, alpha: 1, y: CAMP.groundY, duration: 500, delay: 200 + i * 150, ease: "Back.Out" });
        });

        // bubble berada di dekat pembicara, ekornya menunjuk ke karakter
        const at = (px) => ({ x: Phaser.Math.Clamp(px - 300, 40, CAMP.W - 640), tailX: px });

                const partA = [
            { name: "Dika", text: "Ugh... I think I’m gonna throw up.", translation: "Aduh.. aku mau muntah rasanya.", ...at(P.dika.x) },
            { name: this.mcName, text: "Whoa, wait, I don’t have a bag!", translation: "Weh, aku nggak ada plastik!", ...at(P.mc.x) },
            { name: this.partnerName, text: "Or just throw it right here.", translation: "Buat apa plastik, muntah aja di sini.", ...at(P.mitra.x) },
            { name: this.partnerName, text: "You can cover it with the sand after.", translation: "Nanti tinggal ditutup pakai pasir.", ...at(P.mitra.x) },
            { name: "Dika", text: "You guys are way too serious, lol.", translation: "Serius amat sih kalian, wkwk.", ...at(P.dika.x) },
            { name: "Dika", text: "Come on. Kak Yudhis is already hollering.", translation: "Udah yuk, suaranya Kak Yudhis udah menggelegar tuh.", ...at(P.dika.x) },
        ];
        const partB = [
            { name: this.mcName, text: "Huh..?", translation: "Lah?", ...at(P.mc.x) },
            { name: this.partnerName, text: "He’s so funny.", translation: "Kocak.", ...at(P.mitra.x) },
        ];

            const actsA = [
            { dk: "sick" },
            { mc: "panic", dk: "sick" },
            { dk: "sick" },
            { dk: "sick" },
            {},
            {}
        ];
        const actsB = [{ mc: "huh" }, { pt: "giggle" }];
        partA.forEach((l, i) => { l.act = actsA[i]; });
        partB.forEach((l, i) => { l.act = actsB[i]; });
        const hA = this.actHandler(partA), hB = this.actHandler(partB);

        this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0);
                this.time.delayedCall(1100, () => {
            hA(0);
            sayLines(this, partA, () => this.dikaWalkOff(() => {
                hB(0);
                sayLines(this, partB, () => this.swapTo(this.stageForest), { onIndexChange: hB });
            }), { onIndexChange: hA });
        });
    }

    // Pengait untuk adegan Dika berjalan ke kiri dan MC berbalik (menyusul). Sementara langsung lanjut.
        // Dika berjalan ke kiri melewati partner dan MC; MC berbalik saat Dika lewat
        dikaWalkOff(next) {
        Object.values(this.busChars).forEach((s) => {
            this.tweens.killTweensOf(s);
            s.setAngle(0).setScale(s.bs);
            this.tintTo(s, null, 400);
                        s.setPosition(s.bx, CAMP.groundY);
            s.curFx = "";
        });

        const { mc, pt, dk } = this.busChars;
        dk.play("camp_dika_walk_loop");
        dk.setFlipX(true);                       // menghadap kiri

        // karakter berbalik + lompat kecil saat Dika lewat di sampingnya
        SFX.steps(this, (dk.x + 300) / CAMP.dikaWalk.speed * 1000, { every: 260, vol: 0.8 });
        const turn = (s) => {
            SFX.play("hop");
            s.setFlipX(true);
            this.tweens.add({ targets: s, y: s.y - 22, duration: 120, yoyo: true });
        };
        let ptTurned = false, mcTurned = false;
        this.tweens.add({
            targets: dk, x: -300, ease: "Linear",
            duration: (dk.x + 300) / CAMP.dikaWalk.speed * 1000,
            onUpdate: () => {
                if (!ptTurned && dk.x < pt.x + 60) { ptTurned = true; turn(pt); }
                if (!mcTurned && dk.x < mc.x + 60) { mcTurned = true; turn(mc); }
            },
            onComplete: () => { dk.destroy(); this.time.delayedCall(400, next); }
        });
    }

    // ---------------------------------------------------------------
    // SCENE 2 : hutan, Yudhis berteriak menyuruh berkumpul
    // ---------------------------------------------------------------
    stageForest() {
        this.bg("camp_hutan");
        this.addSettings();
        // refresh di hutan: lanjut dari hutan, tidak mengulang adegan turun bus
        saveGameSession("camp", { phase: "forest", part: "forest" });

        const Y = CAMP.yudhisYell;
        const yu = this.add.sprite(Y.x, Y.y, "camp_yudhis_yell")
            .setOrigin(0, 1).setScale(Y.scale).setDepth(10);
        yu.play("camp_yudhis_yell_loop");
                this.tweens.add({
            targets: yu, scaleX: Y.scale * 1.025, scaleY: Y.scale * 1.025,
            duration: 180, yoyo: true, repeat: -1, repeatDelay: 720, ease: "Sine.easeOut"
        });

            const lines = [
            { name: "Yudhis", text: "Hurry up and get over here! Quick briefing!", translation: "Ayo cepet kumpul sini! Briefing sebentar!" },
            { name: "Yudhis", text: "The weather’s turning bad! You need to get your tents up ASAP!", translation: "Cuaca mulai nggak bersahabat! Kalian harus bangun tenda secepatnya!" },
            { name: "Yudhis", text: "If you don’t move fast, don’t blame us when you get soaked!", translation: "Kalau kalian nggak cepet-cepet, kami nggak tanggung jawab kalau kalian basah kuyup!", cond: 1 },
            { name: "Yudhis", text: "If you need help, go straight to the troop leaders, me, or Kak Rani!", translation: "Kalau butuh bantuan, langsung ke pembina, aku, atau Kak Rani!", cond: 1 },
        ];

        // getar kamera tiap "teriakan"
        this.time.addEvent({
            delay: 900, loop: false,
            callback: () => { this.cameras.main.shake(250, 0.004); SFX.play("yell"); }
        });
        this.time.delayedCall(800, () => sayLines(this, lines, () => this.swapTo(this.startExplore)));
    }

    // ---------------------------------------------------------------
    // BAGIAN 2 (menyusul): explore. Untuk sekarang hanya penanda.
    // ---------------------------------------------------------------
        startExplore() {
        const E = CAMP.explore;
        this.worldW = CAMP.W * E.screens;
        this.addSettings();

        // BG disambung; salinan ganjil di-mirror supaya tepinya nyambung
        for (let i = 0; i < E.screens; i++) {
            this.add.image(i * CAMP.W + CAMP.W / 2, CAMP.H / 2, "camp_explore")
                .setDisplaySize(CAMP.W, CAMP.H).setFlipX(i % 2 === 1).setDepth(0);
        }

        // Gradasi gelap di kedua ujung dunia
        const v = this.add.graphics().setDepth(900);
        v.fillGradientStyle(0, 0, 0, 0, 1, 0, 1, 0).fillRect(0, 0, E.fadeW, CAMP.H);
        v.fillGradientStyle(0, 0, 0, 0, 0, 1, 0, 1).fillRect(this.worldW - E.fadeW, 0, E.fadeW, CAMP.H);

        // Pemain (MC)
        this.player = this.char("camp_" + this.mc + "_idle", E.startX, { y: E.groundY });
        this.wasMoving = false;

        // Kamera
        const cam = this.cameras.main;
        cam.setBounds(0, 0, this.worldW, CAMP.H);
        cam.startFollow(this.player, true, 0.1, 0.1);

        // Kontrol: panah atau A/D
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey("A");
        this.keyD = this.input.keyboard.addKey("D");

        // Partner: menunggu di tenda (CAMP.explore.partnerWait), baru mengikuti MC setelah dijemput
        const PW = E.partnerWait;
        const waitTent = CAMP.tents[PW.tent - 1];
        this.partnerWaitX = waitTent.x + (waitTent.doorX ?? 0) + PW.dx;
        this.partnerSprite = this.char("camp_" + this.partner + "_idle", this.partnerWaitX, { y: E.groundY, flip: PW.flip });
        this.partnerSprite.setDepth(9);                    // di belakang MC, di depan tenda
        this.partnerJoined = false;
        this.ptMoving = false;
        this.lastDir = 1;
        this.trail = [{ t: this.time.now, x: E.startX }];

                // Dika menunggu di depan tenda 5 (tendanya belum jadi karena tali kurang)
        const t5 = CAMP.tents[4], DW = E.dikaWait;
        this.dikaSprite = this.char("camp_dika_idle", t5.x + (t5.doorX ?? 0) + DW.dx, { y: E.groundY, flip: DW.flip }).setDepth(8);

                // Yudhis (pemberi instruksi)
        this.yudhis = this.char("camp_yudhis_idle", E.yudhisX, { y: E.groundY }).setDepth(8);
        this.yudhis.setFlipX(E.yudhisFlip);
                this.yudhisDone = false;
        this.talking = false;
        this.keyE = this.input.keyboard.addKey("E");

        this.makeTalkIconTexture();
        this.talkIcon = this.add.image(E.yudhisX, E.groundY - this.yudhis.displayHeight - 30, "camp_talk_icon")
            .setDepth(920).setVisible(false).setInteractive();
        this.talkIcon.on("pointerdown", () => this.talkYudhis());
        this.tweens.add({ targets: this.talkIcon, y: this.talkIcon.y - 10, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

                // Tenda
        this.tentObjs = CAMP.tents.map((c, i) => {
            const key = "camp_tent" + (i + 1);
            const img = this.add.image(c.x, c.y ?? (c.cover ? CAMP.H : E.groundY), key)
                .setOrigin(0.5, 1).setDepth(i === 0 ? 4 : 5);
            const base = c.cover ? Math.max(CAMP.W / img.width, CAMP.H / img.height) : 1;
            const s = base * (c.scale ?? 1);
            img.setScale(s);
            const left = img.x - img.displayWidth / 2, top = img.y - img.displayHeight;

                        // Kanopi daun pixel: gumpalan bertumpuk, cahaya dari kiri atas
            let strip = null;

            // Ikon "!" di atas puncak tenda (otomatis), bisa digeser dengan iconDx / iconDy
            const ap = c.apex ?? CAMP.apexDefault;
            const A = c.scan ? this.tentApex(key, c.scan) : { x: ap[0] * img.width, y: ap[1] * img.height };
                        return {
                img, strip,
                doorX: c.x + (c.doorX ?? 0),
                iconX: left + A.x * s + (c.iconDx ?? 0),
                iconY: top + A.y * s - 70 + (c.iconDy ?? 0),
                st: "locked"
            };
        });
        this.tentDone = {};
        this.nearTent = 0;
        this.refreshTentBadges();
        this.tentIcon = this.add.image(0, 0, "camp_talk_icon").setDepth(920).setVisible(false).setInteractive();
        this.tentIcon.on("pointerdown", () => { if (this.nearTent) this.enterTent(this.nearTent); });

                // Perlengkapan
        const G = CAMP.gear;
        this.carried = null;
        this.gearIcon = this.add.image(G.x + (G.iconDx ?? 0), E.groundY - G.iconDy, "camp_talk_icon").setDepth(920).setInteractive();
        this.gearIcon.on("pointerdown", () => { if (this.nearGear) this.openGear(); else this.toast("Walk closer to the equipment!"); });
                this.tweens.add({ targets: this.gearIcon, y: this.gearIcon.y - 10, duration: 500, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

            this.time.delayedCall(1200, () => this.startDrizzle());

                this.makeTouchControls();
        this.exploring = true;
                this.applyResume();
    }

            // Tekstur tombol pixel (dibuat sekali dari peta pixel)
        makeTouchTextures() {
        if (this.textures.exists("camp_btn_left")) return;
        const PX = 8;
        // krem beige: o = garis tepi, h = terang, b = isi, s = bayangan bawah
        const pal = { o: 0x6b4f2a, h: 0xfff6e0, b: 0xf3e2bb, s: 0xd9c291 };
        const body = [
            "....oooooooo....",
            "..oohhhhhhhhoo..",
            ".ohhhhhhhhhhhho.",
            ".ohbbbbbbbbbbbo.",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            "obbbbbbbbbbbbbbo",
            ".obbbbbbbbbbbbo.",
            ".o" + "ssssssssssss" + "o.",
            "..oossssssssoo..",
            "....oooooooo...."
        ];
        // panah kecil (4 kolom x 7 baris), pangkal di kolom 0
        const arrow = ["w...", "ww..", "www.", "wwww", "www.", "ww..", "w..."];

        const make = (key, mirror) => {
            const g = this.make.graphics({ x: 0, y: 0, add: false });
            body.forEach((row, y) => [...row].forEach((c, x) => {
                if (c === ".") return;
                g.fillStyle(pal[c], 1).fillRect(x * PX, y * PX, PX, PX);
            }));
            // pipi pink
            g.fillStyle(0xff9fbf, 1);
            [[2, 10], [3, 10], [12, 10], [13, 10]].forEach(([x, y]) => g.fillRect(x * PX, y * PX, PX, PX));
            // panah: bayangan cokelat dulu, lalu putih
            const ox = mirror ? 5 : 7;     // geser supaya titik berat segitiga pas di tengah box
            const drawArrow = (oy, color) => arrow.forEach((row, y) => [...row].forEach((c, x) => {
                if (c !== "w") return;
                g.fillStyle(color, 1).fillRect((ox + (mirror ? 3 - x : x)) * PX, (oy + y) * PX, PX, PX);
            }));
            drawArrow(5, 0x6b4f2a);
            drawArrow(4, 0xffffff);
            g.generateTexture(key, 16 * PX, 16 * PX);
            g.destroy();
        };
        make("camp_btn_right", false);
        make("camp_btn_left", true);
    }

    // Tombol kiri/kanan di sudut kiri bawah
    makeTouchControls() {
        const E = CAMP.explore;
        const show = E.touchUI === "auto" ? this.sys.game.device.input.touch : E.touchUI;
        if (!show) return;

        this.touch = { left: false, right: false };
        this.input.addPointer(2);            // dukung beberapa jari
        this.makeTouchTextures();

        const y = CAMP.H - 110;
        [{ key: "camp_btn_left", x: 110, dir: "left" }, { key: "camp_btn_right", x: 270, dir: "right" }]
            .forEach((s, i) => {
                const b = this.add.image(s.x, y, s.key)
                    .setScrollFactor(0).setDepth(950).setAlpha(0.9).setInteractive();

                // goyang pelan, bergantian kiri dan kanan
                this.tweens.add({ targets: b, y: y - 6, duration: 700, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: i * 350 });

                const press = () => {
                    this.touch[s.dir] = true;
                    b.setTint(0xdddddd);
                    this.tweens.add({ targets: b, scale: 0.88, duration: 70 });
                };
                const release = () => {
                    this.touch[s.dir] = false;
                    b.clearTint();
                    this.tweens.add({ targets: b, scale: 1, duration: 120, ease: "Back.Out" });
                };
                b.on("pointerdown", press);
                b.on("pointerup", release);
                b.on("pointerout", release);
            });
    }

            update(time, delta) {
        if (this.rainFx) this.updateRain(delta);
        if (!this.exploring || !this.player) return;
                this.updateDrizzle(delta);
        const E = CAMP.explore, p = this.player;
        const step = E.speed * (this.carried ? E.carrySpeed : 1) * delta / 1000;   // lebih cepat saat membawa barang

        // ----- MC -----
                const blocked = this.registry.get("modalOpen") || this.talking;
        const t = this.touch || {};
        const left = this.cursors.left.isDown || this.keyA.isDown || t.left;
        const right = this.cursors.right.isDown || this.keyD.isDown || t.right;
        const dir = blocked ? 0 : (right ? 1 : 0) - (left ? 1 : 0);
        

        const px0 = p.x;
        p.x = Phaser.Math.Clamp(p.x + dir * step, E.margin, this.worldW - E.margin);
        this.stepAcc = (this.stepAcc || 0) + Math.abs(p.x - px0);
        if (this.stepAcc > (this.carried ? 150 : 115)) { this.stepAcc = 0; SFX.play("step"); }
        if (dir !== 0) {
            this.lastDir = dir;
            p.setFlipX(E.facesRight ? dir < 0 : dir > 0);
        }
        const moving = dir !== 0;
        if (moving !== this.wasMoving) {
            p.play("camp_" + this.mc + (moving ? "_walk_loop" : "_idle_loop"));
            this.wasMoving = moving;
        }

                // ----- Yudhis -----
        const near = !this.talking && Math.abs(p.x - this.yudhis.x) < E.talkRange;
        if (near && !this.talkIcon.visible) SFX.play("ding");
        this.talkIcon.setVisible(near);
        if (near && Phaser.Input.Keyboard.JustDown(this.keyE)) this.talkYudhis();

        // ----- Perlengkapan -----
        const nearGear = !this.talking && Math.abs(p.x - CAMP.gear.x) < CAMP.gear.range;
        this.nearGear = nearGear;
                if (nearGear && Phaser.Input.Keyboard.JustDown(this.keyE)) this.openGear();
        if (this.carryIcon) this.carryIcon.setPosition(p.x, p.y - p.displayHeight - 30 + Math.sin(time / 250) * 6);

                // ----- Tenda -----
        let nearTent = -1;
        if (!this.talking && !near) {
            this.tentObjs.forEach((t, i) => { if (Math.abs(p.x - t.doorX) < E.tentRange) nearTent = i; });
        }
        if (nearTent >= 0 && !this.tentIcon.visible) SFX.play("ding");
        this.tentIcon.setVisible(nearTent >= 0);
        this.nearTent = nearTent + 1;
        if (nearTent >= 0) {
            const T = this.tentObjs[nearTent];
            this.tentIcon.setPosition(T.iconX, T.iconY + Math.sin(time / 250) * 8);
        if (Phaser.Input.Keyboard.JustDown(this.keyE)) this.enterTent(this.nearTent);
        }

        // ----- Partner -----
        const pt = this.partnerSprite;
        this.trail.push({ t: time, x: p.x });
        if (!this.partnerJoined) {
            // masih menunggu di tenda: diam, menoleh ke arah MC kalau MC sudah dekat
            if (Math.abs(p.x - pt.x) < 500) pt.setFlipX(E.facesRight ? p.x < pt.x : p.x > pt.x);
            while (this.trail.length > 2) this.trail.shift();
            return;
        }
        const cut = time - E.partnerDelay;
        while (this.trail.length > 1 && this.trail[1].t <= cut) this.trail.shift();

        const target = Phaser.Math.Clamp(this.trail[0].x - this.lastDir * E.partnerGap, E.margin, this.worldW - E.margin);
        const diff = target - pt.x;
        const ptDir = Math.abs(diff) > 4 ? Math.sign(diff) : 0;

        if (ptDir !== 0) {
            pt.x += ptDir * Math.min(step, Math.abs(diff));
            this.ptStepAcc = (this.ptStepAcc || 0) + Math.min(step, Math.abs(diff));
            if (this.ptStepAcc > 125) { this.ptStepAcc = 0; this.time.delayedCall(45, () => SFX.play("step", { vol: 0.55 })); }
            pt.setFlipX(E.facesRight ? ptDir < 0 : ptDir > 0);
        } else if (!moving) {
            pt.setFlipX(E.facesRight ? this.lastDir < 0 : this.lastDir > 0);   // berhenti: menghadap arah MC
        }
        const ptMoving = ptDir !== 0;
        if (ptMoving !== this.ptMoving) {
            pt.play("camp_" + this.partner + (ptMoving ? "_walk_loop" : "_idle_loop"));
            this.ptMoving = ptMoving;
        }
    
    }

    // Papan quest (board + headline) dari asetmu. Semua objek dimasukkan ke array `objs`.
    buildBoard(objs, title, W = 1360, H = 780, ox = 0, dz = 0, oy = 0, dim = true) {
                const cx = CAMP.W / 2 + ox, cy = CAMP.H / 2 + oy, left = cx - W / 2, top = cy - H / 2, D = 970 + dz;
                const add = (o, d = 0) => { o.setScrollFactor(0).setDepth(D + d); objs.push(o); return o; };

        if (dim) add(this.add.rectangle(CAMP.W / 2, CAMP.H / 2, CAMP.W, CAMP.H, 0x000000, 0.6).setInteractive());
        SFX.play("whooshDown");

        const keys = ["board_upperleft", "board_middleup", "board_upperright", "board_middleleft", "board_middle",
            "board_middleright", "board_lowerleft", "board_middledown", "board_lowerright"];
        if (keys.every((k) => this.textures.exists(k))) {
            const s = 170, mw = W - s * 2, mh = H - s * 2;
            const x1 = left + s / 2, x3 = left + W - s / 2, y1 = top + s / 2, y3 = top + H - s / 2;
            const put = (k, x, y, w, h) => add(this.add.image(x, y, k).setDisplaySize(w, h), 1);
            put("board_upperleft", x1, y1, s, s);   put("board_middleup", cx, y1, mw, s);   put("board_upperright", x3, y1, s, s);
            put("board_middleleft", x1, cy, s, mh); put("board_middle", cx, cy, mw, mh);    put("board_middleright", x3, cy, s, mh);
            put("board_lowerleft", x1, y3, s, s);   put("board_middledown", cx, y3, mw, s); put("board_lowerright", x3, y3, s, s);
        } else {
            const g = add(this.add.graphics(), 1);
            g.fillStyle(0xf5e6c8, 1).fillRoundedRect(left, top, W, H, 24);
            g.lineStyle(5, 0x8d6e63, 1).strokeRoundedRect(left, top, W, H, 24);
        }

        const t = add(this.add.text(cx - 5, top + 27, title, {
            fontFamily: "Kronika", fontSize: "38px", color: "#4D1A13"
        }).setOrigin(0.5), 4);
        if (["headlineLeft", "headlineMiddle", "headlineRight"].every((k) => this.textures.exists(k))) {
            const sw = 512 * 0.3, hh = 392 * 0.3, mid = Math.max(120, t.width + 40);
            const sx = cx - (sw * 2 + mid) / 2, hy = top + 38;
            const ovL = CAMP.ui.headOvL ?? 14, ovR = CAMP.ui.headOvR ?? 0;
            add(this.add.image(sx + sw / 2 + ovL, hy, "headlineLeft").setDisplaySize(sw, hh), 3.2);
            add(this.add.image(sx + sw + mid / 2, hy, "headlineMiddle").setDisplaySize(mid, hh), 3);
            add(this.add.image(sx + sw + mid + sw / 2 - ovR, hy, "headlineRight").setDisplaySize(sw, hh), 3.2);
                }
        return { cx, cy, left, top, W, H, add };
    }

        makeTalkIconTexture() {
        if (this.textures.exists("camp_talk_icon")) return;
        const PX = 5;
        const pal = { o: 0x6b4f2a, b: 0xfff6e0, x: 0x6b4f2a };
        const map = [
            "..oooooooo..",
            ".obbbbbbbbo.",
            "obbbbxxbbbbo",
            "obbbbxxbbbbo",
            "obbbbxxbbbbo",
            "obbbbxxbbbbo",
            "obbbbbbbbbbo",
            "obbbbxxbbbbo",
            ".obbbbbbbbo.",
            "....obbo....",
            ".....oo....."
        ];
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        map.forEach((row, y) => [...row].forEach((c, x) => {
            if (c === ".") return;
            g.fillStyle(pal[c], 1).fillRect(x * PX, y * PX, PX, PX);
        }));
        g.generateTexture("camp_talk_icon", 12 * PX, map.length * PX);
        g.destroy();
    }

    talkYudhis() {
        if (this.talking) return;
        this.talking = true;
        this.talkIcon.setVisible(false);

        const cam = this.cameras.main;
        const bx = Phaser.Math.Clamp(this.yudhis.x - 300, cam.scrollX + 40, cam.scrollX + CAMP.W - 640);
        const tailX = Phaser.Math.Clamp(this.yudhis.x, bx + 60, bx + 540);
                // TODO: ganti teks sesuai ceritamu
                        const lines = this.yudhisDone
            ? [{ name: "Yudhis", text: "Grab whatever gear you need from under the tree!", translation: "Ambil perlengkapan yang kalian butuhkan di bawah pohon!" }]
            : [
                { name: "Yudhis", text: "It’s starting to drizzle! If your team’s done, go help the others!", translation: "Udah mulai gerimis! Bantu regu lain kalau ada yang sudah selesai!", cond: 1 },
                { name: "Yudhis", text: "Grab whatever gear you need from under the tree!", translation: "Ambil perlengkapan yang kalian butuhkan di bawah pohon!" }
            ];

        // jeda kecil supaya tap ikon tidak ikut dihitung sebagai "lanjut dialog"
        this.time.delayedCall(80, () => sayLines(this, lines.map((l) => ({ ...l, x: bx, y: CAMP.explore.yudhisBubbleY, tailX })), () => {
            this.talking = false;
            this.yudhisDone = true;
                        this.refreshTentBadges();
        }));
    }

        tentStatus(n) {
        if (this.tentDone[n]) return "done";
        const open = n === 1 ? this.yudhisDone : this.tentDone[n - 1];
        return open ? "active" : "locked";
    }

    // Lencana nomor: abu = terkunci, emas = aktif (bergoyang), hijau = selesai
            refreshTentBadges() {
        this.tentObjs.forEach((t, i) => {
            t.st = this.tentStatus(i + 1);
            [t.img, t.strip].forEach((o) => {
                if (o) { if (t.st === "locked") o.setTint(CAMP.ui.lockedTint); else o.clearTint(); }
            });
            // tenda 5 selesai: ganti ke gambar versi jadi kalau asetnya sudah ada
            if (i === 4 && t.st === "done" && this.textures.exists(CAMP.quest5.tentDoneKey) && t.img.texture.key !== CAMP.quest5.tentDoneKey) {
                t.img.setTexture(CAMP.quest5.tentDoneKey);
            }
        });
        if (this.exploreReady) this.saveCamp();   // cukup sekali, setelah semua tenda diperbarui
    }

    // Tandai tenda n selesai. Tenda tempat partner menunggu: partner dijemput dan ikut berjalan.
    completeTent(n) {
        this.tentDone[n] = true;
        if (n === CAMP.explore.partnerWait.tent && !this.partnerJoined) this.joinPartner();
        this.refreshTentBadges();   // sekaligus menyimpan sesi
        this.saveCampCheckpoint(CAMP.cpTentBase + n);   // CP permanen: tenda n selesai
    }

    // Partner berhenti menunggu dan mulai mengikuti MC. instant = langsung di belakang MC (dipakai saat lanjut dari save)
    joinPartner(instant = false) {
        const E = CAMP.explore, pt = this.partnerSprite, p = this.player;
        if (!pt || !p) return;
        this.partnerJoined = true;
        this.trail = [{ t: this.time.now, x: p.x }];
        if (instant) {
            pt.x = Phaser.Math.Clamp(p.x - this.lastDir * E.partnerGap, E.margin, this.worldW - E.margin);
            pt.setFlipX(E.facesRight ? this.lastDir < 0 : this.lastDir > 0);
        }
        // kalau tidak instant, logika di update() membuat partner berjalan sendiri ke belakang MC
        this.ptMoving = false;
        pt.play("camp_" + this.partner + "_idle_loop");
        if (this.exploreReady) this.saveCamp();
    }

    enterTent(n) {
        const st = this.tentStatus(n);
        if (st === "locked") { this.toast(n === 1 ? "Talk to Yudhis first!" : "Finish Tent " + (n - 1) + " first!"); return; }
        if (st === "done") { this.toast("Tent " + n + " is done."); return; }
        if (n === 1) { this.startQuest1(); return; }
        if (n === 2) { this.q2Tent = 2; this.startQuest2(); return; }
        // SEMENTARA: tenda 4-5 belum punya quest sendiri, jadi memakai quest tenda 2 untuk tes.
        // q2Tent memastikan yang ditandai selesai adalah tenda n (bukan tenda 2).
        // Kalau quest tenda n sudah dibuat, ganti baris di bawah ini dengan this.startQuestN().
        if (n === 3) { this.startQuest3Intro(); return; }
        if (n === 4) { this.tent4PickUp(); return; }
        if (n === 5) { this.tent5Enter(); return; }
        // cadangan: tenda tanpa quest langsung ditandai selesai supaya urutan kunci bisa dites
        this.toast("Quest tenda " + n + " menyusul");
        this.completeTent(n);
    }

        toast(text) {
        SFX.play("pop");
        const U = CAMP.ui, W = 760, H = 110;
        if (this.toastObj) {
            this.tweens.killTweensOf([this.toastObj, ...this.toastObj.list]);
            this.toastObj.destroy();
        }
        this.makeTalkIconTexture();

        const c = this.add.container(CAMP.W / 2 - W / 2, -H - 30).setScrollFactor(0).setDepth(960);
        const g = this.add.graphics();
        g.fillStyle(U.shadow, 1).fillRoundedRect(0, 8, W, H, 22);
        g.fillStyle(U.bg, 1).fillRoundedRect(0, 0, W, H, 22);
        g.lineStyle(U.lineW, U.line, 1).strokeRoundedRect(0, 0, W, H, 22);
        g.fillStyle(U.accent, 1).fillCircle(64, H / 2, 34);
        g.lineStyle(3, U.line, 1).strokeCircle(64, H / 2, 34);
        const ic = this.add.image(64, H / 2, "camp_talk_icon").setScale(0.7);
        const t = this.add.text(118, H / 2, text, {
            fontFamily: "King", fontSize: "34px", color: U.text, wordWrap: { width: W - 150 }
        }).setOrigin(0, 0.5);
        const shine = this.add.graphics().setAlpha(0);
        shine.fillStyle(0xffffff, 0.35).fillRect(0, 0, 40, H - 16);
        c.add([g, ic, t, shine]);
        this.toastObj = c;

        this.tweens.add({
            targets: c, y: 30, duration: 500, ease: "Back.Out",
            onComplete: () => {
                this.tweens.add({ targets: ic, angle: 14, duration: 120, yoyo: true, repeat: 3 });
                shine.setPosition(10, 16).setAlpha(1);
                this.tweens.add({ targets: shine, x: W - 50, duration: 550, ease: "Sine.easeInOut", onComplete: () => shine.setAlpha(0) });
            }
        });
        this.time.delayedCall(U.hold, () => {
            if (this.toastObj !== c) return;
            this.tweens.add({
                targets: c, y: -H - 30, duration: 350, ease: "Back.In",
                onComplete: () => { c.destroy(); if (this.toastObj === c) this.toastObj = null; }
            });
        });
    }

        // Baca piksel sebuah gambar sekali (untuk deteksi otomatis)
    texPixels(key) {
        this._px = this._px || {};
        if (!this._px[key]) {
            const src = this.textures.get(key).getSourceImage();
            const cv = document.createElement("canvas");
            cv.width = src.width; cv.height = src.height;
            const ctx = cv.getContext("2d", { willReadFrequently: true });
            ctx.drawImage(src, 0, 0);
            this._px[key] = { w: cv.width, h: cv.height, d: ctx.getImageData(0, 0, cv.width, cv.height).data };
        }
        return this._px[key];
    }

    // Puncak tenda = baris paling atas yang berisi piksel tidak transparan (dalam piksel gambar)
    tentApex(key, range) {
        const P = this.texPixels(key), a = Math.floor(P.w * range[0]), b = Math.floor(P.w * range[1]);
        for (let y = 0; y < P.h; y++) {
            let sum = 0, n = 0;
            for (let x = a; x < b; x += 2) if (P.d[(y * P.w + x) * 4 + 3] > 40) { sum += x; n++; }
            if (n) return { x: sum / n, y };
        }
        return { x: P.w / 2, y: 0 };
    }

            openGear() {
        if (this.talking) return;
        if (!this.yudhisDone) { this.toast("Talk to Yudhis first!"); return; }
        this.talking = true;
        if (this.touch) this.touch.left = this.touch.right = false;

        const U = CAMP.ui, objs = this.gearObjs = [], hits = [];
        const font = (size) => ({ fontFamily: "Kronika", fontSize: size + "px", color: U.text });
        const B = this.buildBoard(objs, CAMP.gear.title ?? "Equipment");

        B.add(this.add.text(B.cx, B.top + B.H - 105, "Tap an item to take it. Tap it again to put it back.", font(26)).setOrigin(0.5), 5);

        this.addQuitButton(B, () => this.closeGear());

        // kotak barang (5 kolom x 2 baris)
        const cols = 5, cw = 200, gap = 30;
        const x0 = B.cx - (cols * cw + (cols - 1) * gap) / 2 + cw / 2;
        CAMP.items.forEach((it, i) => {
            const cx = x0 + (i % cols) * (cw + gap), cy = B.top + 250 + Math.floor(i / cols) * 250;
            const held = this.carried === it.id;
            const sg = B.add(this.add.graphics(), 5);
            sg.fillStyle(U.slot, 1).fillRoundedRect(cx - cw / 2, cy - 110, cw, 230, 20);
            sg.lineStyle(held ? 7 : 3, held ? U.accent : U.line, 1).strokeRoundedRect(cx - cw / 2, cy - 110, cw, 230, 20);

            const img = B.add(this.add.image(cx, cy - 20, "camp_item_" + it.id), 6);
            const sc = 120 / Math.max(img.width, img.height);
            img.setScale(sc);
            B.add(this.add.text(cx, cy + 88, it.name, font(24)).setOrigin(0.5), 6);

            const hit = B.add(this.add.rectangle(cx, cy, cw, 230, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 8);
            hits.push(hit);
            hit.on("pointerover", () => this.tweens.add({ targets: img, scale: sc * 1.15, duration: 120 }));
            hit.on("pointerout", () => this.tweens.add({ targets: img, scale: sc, duration: 120 }));
            hit.on("pointerdown", () => {
                const putBack = this.carried === it.id;
                SFX.play(putBack ? "popDown" : "pop");
                this.setCarried(putBack ? null : it.id);
                this.closeGear();
                this.toast((putBack ? "Put back: " : "Took: ") + it.name);
            });
        });

        // muncul perlahan (area tap tidak ikut di-fade)
        const vis = objs.filter((o) => !hits.includes(o));
        vis.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: vis, alpha: 1, duration: 300 });
    }

    closeGear() {
        (this.gearObjs || []).forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
        this.gearObjs = [];
        this.talking = false;
    }

    // Barang yang dibawa MC (id dari CAMP.items, atau null)
    setCarried(id) {
        this.carried = id;
        if (this.carryIcon) { this.carryIcon.destroy(); this.carryIcon = null; }
        this.saveCamp();   // langsung simpan barang yang dibawa
        if (!id) return;
        const img = this.add.image(this.player.x, this.player.y - 400, "camp_item_" + id).setDepth(930);
        const sc = CAMP.gear.carrySize / Math.max(img.width, img.height);
        img.setScale(0);
        this.tweens.add({ targets: img, scale: sc, duration: 300, ease: "Back.Out" });
        this.carryIcon = img;
    }

        // Tombol back (aset "backNormal"), sama seperti di scene lain. onClick = fungsi yang dijalankan saat ditekan.
        // Tombol quit (aset "quitPressed") di sudut kanan atas papan, dengan animasi
    addQuitButton(B, onClick) {
        const inset = CAMP.ui.quitInset ?? 8;
const x = B.left + B.W - inset, y = B.top + inset;
        let b;
        if (this.textures.exists("quitPressed")) {
            b = this.add.image(x, y, "quitPressed").setDisplaySize(70, 70);
        } else {
            b = this.add.text(x, y, "X", { fontFamily: "King", fontSize: "56px", color: "#ffffff", stroke: "#4a3680", strokeThickness: 8 }).setOrigin(0.5);
        }
        B.add(b, 10);
        const base = b.scaleX;
        let ready = false, down = false;
        const to = (s, d, ease = "Sine.easeOut") => this.tweens.add({ targets: b, scaleX: base * s, scaleY: base * s, duration: d, ease });

        b.setInteractive({ useHandCursor: true });

        // muncul: membesar dengan pantulan, setelah papan turun
        b.setScale(0);
        this.tweens.add({
            targets: b, scaleX: base, scaleY: base, angle: { from: -90, to: 0 },
            duration: 500, delay: 350, ease: "Back.Out", onComplete: () => { ready = true; }
        });

        b.on("pointerover", () => { if (ready) to(1.12, 120); });
        b.on("pointerout", () => { down = false; if (ready) to(1, 140); });
        b.on("pointerdown", (p, lx, ly, e) => {
            if (e) e.stopPropagation();
            if (!ready) return;
            down = true;
            to(0.85, 70);
        });
        b.on("pointerup", () => {
            if (!down) return;
            SFX.play("click");
            down = false;
            ready = false;                                  // cegah klik ganda
            this.tweens.add({ targets: b, scaleX: base * 1.2, scaleY: base * 1.2, angle: 90, duration: 140, ease: "Back.Out" });
            this.time.delayedCall(150, onClick);
        });
        return b;
    }

        // Gerimis pixel: tetes jatuh, lalu percikan kecil di tanah. Muncul pelan, tidak mengganggu.
    startDrizzle() {
        if (this.drizzle) return;
        const D = CAMP.drizzle;
        this.drizzle = { g: this.add.graphics().setScrollFactor(0).setDepth(940).setAlpha(0), drops: [], splashes: [] };
        // SFX.loop("drizzle", 1);
        for (let i = 0; i < D.count; i++) this.drizzle.drops.push(this.newDrop(true));
        this.tweens.add({ targets: this.drizzle.g, alpha: 1, duration: 2500 });
    }

    newDrop(initial) {
        const D = CAMP.drizzle;
        return {
            x: Phaser.Math.Between(0, CAMP.W),
            y: initial ? Phaser.Math.Between(0, CAMP.H) : Phaser.Math.Between(-80, -10),
            v: Phaser.Math.Between(D.speed[0], D.speed[1]),
            len: Phaser.Math.RND.pick([12, 16, 20]),
            land: Phaser.Math.Between(CAMP.explore.groundY - 20, CAMP.H - 30)   // tetes mendarat di area tanah
        };
    }

    updateDrizzle(delta) {
        const R = this.drizzle;
        if (!R) return;
        const D = CAMP.drizzle, dt = delta / 1000, g = R.g;
        g.clear();
        R.drops.forEach((d) => {
            d.y += d.v * dt;
            if (d.y >= d.land) { R.splashes.push({ x: d.x, y: d.land, t: 0 }); Object.assign(d, this.newDrop(false)); }
            g.fillStyle(D.color, D.alpha).fillRect(Math.round(d.x), Math.round(d.y), 3, d.len);
        });
        for (let i = R.splashes.length - 1; i >= 0; i--) {
            const s = R.splashes[i];
            s.t += delta;
            if (s.t > D.splashMs) { R.splashes.splice(i, 1); continue; }
            const k = s.t / D.splashMs, o = Math.round(4 + k * 12), up = Math.round(k * 8);
            g.fillStyle(D.color, D.alpha * (1 - k));
            g.fillRect(Math.round(s.x - o), Math.round(s.y - up), 4, 4);
            g.fillRect(Math.round(s.x + o), Math.round(s.y - up), 4, 4);
        }
    }

        // ---------- Animasi karakter (tween halus) ----------
    prepChars(list) { list.forEach((s) => { s.bs = s.scaleX; s.bx = s.x; s.curFx = ""; }); }

    // kembali ke posisi diam dengan halus
    settle(s, cb) {
        this.tweens.killTweensOf(s);
        s.clearTint();
        this.tweens.add({
            targets: s, x: s.bx, y: CAMP.groundY, angle: 0, scaleX: s.bs, scaleY: s.bs,
            duration: 160, ease: "Sine.easeOut", onComplete: cb
        });
    }

    fx(s, kind) {
        if (!s || !s.active) return;
        if (s.curFx === kind && (kind === "sick" || kind === "rest")) return;   // jangan diulang dari awal
        s.curFx = kind;
        const FX_SND = { panic: "wobble", huh: "huh", giggle: "giggle", laugh: "laugh", shrug: "hop", gesture: "hop", call: "huh", sick: "sick" };
        if (FX_SND[kind]) SFX.play(FX_SND[kind]);
                if (kind === "sick") this.tintTo(s, CAMP.sick.tint, CAMP.sick.fadeIn);
        else this.tintTo(s, null, CAMP.sick.fadeOut);
        this.settle(s, () => {
            if (!s.active || s.curFx !== kind) return;
            const G = CAMP.groundY, b = s.bs, x = s.bx;
            const T = {
                rest:    { p: { scaleY: [b, b * 1.012, b] }, d: 1600, loop: true },
                sick:    { p: { angle: [0, 5, 0, -5, 0], scaleY: [b, b * 0.975, b, b * 0.975, b] }, d: 2600, loop: true, tint: 0xd6efc2 },
                panic:   { p: { y: [G, G - 48, G, G - 14, G], scaleY: [b, b * 1.07, b * 0.93, b * 1.03, b], scaleX: [b, b * 0.96, b * 1.05, b * 0.99, b], angle: [0, -6, 6, -4, 0] }, d: 800 },
                huh:     { p: { angle: [0, 7, 7, 0], y: [G, G - 6, G - 6, G] }, d: 1200 },
                shrug:   { p: { y: [G, G - 12, G, G - 8, G], angle: [0, 4, 4, 0, 0] }, d: 800 },
                gesture: { p: { angle: [0, -6, 3, 0], y: [G, G - 10, G, G] }, d: 800 },
                laugh:   { p: { y: [G, G - 16, G, G - 16, G, G - 10, G], angle: [0, -5, 5, -5, 5, -3, 0] }, d: 1000 },
                call:    { p: { x: [x, x - 28, x - 28, x], angle: [0, -8, -8, 0], y: [G, G - 12, G, G] }, d: 900 },
                giggle:  { p: { y: [G, G - 9, G, G - 9, G], angle: [0, 3, -3, 3, 0] }, d: 700 },
            };
            const a = T[kind] || T.rest;
            this.tweens.add({
                targets: s, ...a.p, duration: a.d, ease: "Sine.easeInOut", interpolation: "catmull",
                delay: kind === "rest" ? Phaser.Math.Between(0, 600) : 0,
                repeat: a.loop ? -1 : 0,
                onComplete: a.loop ? undefined : () => { if (s.active && s.curFx === kind) this.fx(s, "rest"); }
            });
        });
    }

    // Dipanggil tiap baris dialog berganti. Tiap baris punya act: { mc, pt, dk }; yang tidak disebut kembali diam.
    actHandler(lines) {
        const C = this.busChars;
        let last = -1;
        return (i) => {
            if (typeof i !== "number" || i === last || !lines[i]) return;
            last = i;
            ["mc", "pt", "dk"].forEach((k) => { if (C[k] && C[k].active) this.fx(C[k], (lines[i].act || {})[k] || "rest"); });
        };
    }

        // Transisi warna tint yang halus. color = angka warna, atau null untuk kembali normal.
    tintTo(s, color, dur = 800) {
        if (s.tintTw) s.tintTw.stop();
        if (color) s.tintCol = color;
        const from = s.tintK || 0, to = color ? 1 : 0;
        if (from === to) return;
        const W = Phaser.Display.Color.IntegerToColor(0xffffff);
        const C = Phaser.Display.Color.IntegerToColor(s.tintCol || 0xffffff);
        s.tintTw = this.tweens.addCounter({
            from, to, duration: dur * Math.abs(to - from), ease: "Sine.easeInOut",
            onUpdate: (tw) => {
                if (!s.active) return;
                const k = tw.getValue();
                s.tintK = k;
                if (k <= 0.01) { s.clearTint(); return; }
                const c = Phaser.Display.Color.Interpolate.ColorWithColor(W, C, 100, k * 100);
                s.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
            },
            onComplete: () => { if (s.active) { s.tintK = to; if (to === 0) s.clearTint(); } }
        });
    }

        // ---------- QUEST TENDA 1 ----------
    startQuest1() {
        if (this.talking) return;
        this.talking = true;
        this.pendingPenalty = 0;
        if (this.touch) this.touch.left = this.touch.right = false;

        const Q = CAMP.quest1, U = CAMP.ui;
        const font = (size, color) => ({ fontFamily: "King", fontSize: size + "px", color: color || U.text });
        const objs = this.qObjs = [], dyn = [];
        const B = this.buildBoard(objs, "Quest: Tent - 1", 1060, 820, -220);
        const D = (o, d = 5) => { B.add(o, d); dyn.push(o); return o; };
        const clearDyn = () => { dyn.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); }); dyn.length = 0; };

        // panel pilihan barang di samping papan (isi dibuat per soal)
        const pw = 400, ph = 560, px = B.left + B.W + 5, py = B.cy - ph / 2;
        const pg = B.add(this.add.graphics(), 1);
pg.fillStyle(U.shadow, 1).fillRoundedRect(px, py + 10, pw, ph, 26);
pg.fillStyle(0xd9b98a, 1).fillRoundedRect(px, py, pw, ph, 26);                  // bingkai kayu
pg.fillStyle(0xf3e6c8, 1).fillRoundedRect(px + 12, py + 12, pw - 24, ph - 24, 20); // isi
pg.fillStyle(0xe2c48f, 1).fillRoundedRect(px + 12, py + 12, pw - 24, 84, { tl: 20, tr: 20, bl: 0, br: 0 }); // header
pg.lineStyle(3, 0x8d6e63, 1).lineBetween(px + 12, py + 96, px + pw - 12, py + 96);
pg.lineStyle(U.lineW, U.line, 1).strokeRoundedRect(px, py, pw, ph, 26);
pg.lineStyle(3, 0x8d6e63, 1).strokeRoundedRect(px + 12, py + 12, pw - 24, ph - 24, 20);
// paku di empat sudut
[[px + 28, py + 28], [px + pw - 28, py + 28], [px + 28, py + ph - 28], [px + pw - 28, py + ph - 28]].forEach(([sx, sy]) => {
    pg.fillStyle(0x8d6e63, 1).fillCircle(sx, sy, 6);
    pg.fillStyle(0xffffff, 0.5).fillCircle(sx - 2, sy - 2, 2);
});

        const base = objs.slice();
        base.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: base, alpha: 1, duration: 300 });
        this.addQuitButton(B, () => this.closeQuest());

let qi = 0, wrong = 0, failed = 0, sel = [], locked = false, ok = false;
const results = [];   // results[i] = "ok" atau "fail"

        const finish = () => {
    this.closeQuest();
    // hadiah dihitung dan disimpan SEKARANG (bersamaan dengan tenda selesai),
    // supaya refresh di tengah animasi tidak membuat hadiah hilang. Animasinya saja yang ditunda.
    this.queueCampReward("camp1");     // banner XP dan poin masuk antrean dulu
    this.applyPenalty(failed);         // banner pengurangan masuk antrean paling akhir
    this.completeTent(1);
    this.time.delayedCall(400, () => this.runFx());
};

        const showQ = () => {
            clearDyn();
sel = []; locked = false; ok = false; wrong = 0;
            const q = Q.qs[qi], lx = B.left + 100, tw = B.W - 200;
            const tid = "camp1_q" + (qi + 1);
let unlocked = isTranslationUnlocked(tid), showTr = false;

Q.qs.forEach((_, i) => {
    const dx = B.cx + (i - (Q.qs.length - 1) / 2) * 44, dy = B.top + 118;
    const cur = i === qi;
    const res = results[i];
    const fill = res === "fail" ? 0xe57373 : res === "ok" ? 0x5cc062 : cur ? 0xd7b98e : 0xfff8e1;
    const dot = D(this.add.circle(dx, dy, 11, fill).setStrokeStyle(3, 0x8d6e63), 6);
    if (cur) this.tweens.add({ targets: dot, scale: 1.25, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
});
            const qt = D(this.add.text(lx, B.top + 160, q.text, { ...font(32), wordWrap: { width: tw } }));
const trq = D(this.add.text(lx, qt.y + qt.height + 14, q.tr, { ...font(24, "#8b6b3d"), wordWrap: { width: tw } }));
trq.setVisible(false);

            // umpan balik (alasan salah / kalimat conditional lengkap)
            const fb = D(this.add.text(lx, B.top + 500, "", { ...font(28), wordWrap: { width: tw } }));
            const fbTr = D(this.add.text(lx, B.top + 570, "", { ...font(22, "#8b6b3d"), wordWrap: { width: tw } }));
            let curTr = "";
const say = (t, color, tr) => {
    curTr = tr || "";
    fb.setText(t).setColor(color).setAlpha(0);
    fbTr.setText(curTr).setY(fb.y + fb.height + 8).setAlpha(0).setVisible(showTr);
    this.tweens.add({ targets: [fb, fbTr], alpha: 1, duration: 250 });
};

const tIcon = D(this.add.image(B.left + B.W - 90, B.top + B.H - 90, "translate"), 9);
tIcon.setDisplaySize(48, 44).setInteractive({ useHandCursor: true });
const tBal = D(this.add.text(tIcon.x - 36, tIcon.y, String(getTranslationTokenData().balance),
    { fontFamily: "Kronika", fontSize: "25px", color: "#806044" }).setOrigin(1, 0.5), 9);

const applyTr = () => { trq.setVisible(showTr); fbTr.setVisible(showTr); };

tIcon.on("pointerover", () => tIcon.setTint(0xe8e0d0));
tIcon.on("pointerout", () => tIcon.clearTint());
tIcon.on("pointerdown", () => {
    if (showTr) { showTr = false; applyTr(); return; }
    if (!unlocked) {
        if (!spendTranslationToken()) {
            tIcon.setTint(0xff6b6b);
            this.time.delayedCall(250, () => { if (tIcon.active) tIcon.clearTint(); });
            return;
        }
        unlocked = true;
        unlockTranslation(tid);
        tBal.setText(String(getTranslationTokenData().balance));
    }
    showTr = true; applyTr();
});

            // judul panel + kartu barang
            const ptitle = D(this.add.text(px + pw / 2, py + 52, "", font(30)).setOrigin(0.5));
            const cells = [];
            Phaser.Utils.Array.Shuffle([...q.options]).forEach((id, i) => {
                const cx = px + 105 + (i % 2) * 190, cy = py + 200 + Math.floor(i / 2) * 220;
                const g = D(this.add.graphics(), 5);
                const img = D(this.add.image(cx, cy - 25, "camp_item_" + id), 6);
                const sc = 100 / Math.max(img.width, img.height);
                img.setScale(sc);
                D(this.add.text(cx, cy + 72, CAMP.items.find((t) => t.id === id).name, font(21)).setOrigin(0.5), 6);
                const hit = D(this.add.rectangle(cx, cy, 170, 200, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 8);
                const c = { id, img, sc, state: "", x: cx, y: cy - 25 };
                c.fy = img.y;   // posisi dasar gambar
img.y = c.fy - 200; img.setAlpha(0);
this.tweens.add({
    targets: img, y: c.fy, alpha: 1,
    duration: 520, delay: 350 + i * 140, ease: "Bounce.easeOut",
    onComplete: () => {
        if (!img.active) return;
        c.float = this.tweens.add({
            targets: img, y: c.fy - 7, duration: 1300 + i * 170,
            yoyo: true, repeat: -1, ease: "Sine.easeInOut"
        });
    }
});
               c.draw = () => {
    const st = c.state;
    g.clear();
    g.fillStyle(0xc9ae7e, 1).fillRoundedRect(cx - 85, cy - 92, 170, 200, 18);   // bayangan bawah
    g.fillStyle(st === "ok" ? 0xe3f5e8 : st === "bad" ? 0xfbe4e4 : st === "sel" ? 0xfff3cf : 0xfaf1dc, 1)
        .fillRoundedRect(cx - 85, cy - 100, 170, 200, 18);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(cx - 77, cy - 92, 154, 40, 12);  // kilau atas
    g.fillStyle(0x000000, 0.07).fillRoundedRect(cx - 70, cy + 56, 140, 32, 10);  // alas nama
    g.lineStyle(st ? 7 : 4, st === "ok" ? 0x6fcf97 : st === "bad" ? 0xe57373 : st === "sel" ? U.accent : 0x8d6e63, 1)
        .strokeRoundedRect(cx - 85, cy - 100, 170, 200, 18);
};
                hit.on("pointerover", () => {
    if (locked || ok) return;
    this.tweens.add({ targets: img, scale: sc * 1.15, angle: -6, duration: 140, ease: "Back.Out" });
});
hit.on("pointerout", () => {
    this.tweens.add({ targets: img, scale: sc, angle: 0, duration: 140 });
});
hit.on("pointerdown", () => {
                    if (locked || ok) return;
                    const k = sel.indexOf(c);
                    SFX.play(k >= 0 ? "popDown" : "select");
                    if (k >= 0) sel.splice(k, 1);
                    else { sel.push(c); if (sel.length > q.need) sel.shift(); }
                    this.tweens.add({ targets: img, scale: sc * 1.2, duration: 90, yoyo: true });
                    refresh();
                });
                cells.push(c);
            });

            // tombol Confirm / Next / Finish
            const bx = B.cx, by = B.top + B.H - 120;
const btn = D(this.campButton(bx, by, "Confirm"), 9);
const updBtn = () => btn.setOn(ok || sel.length === q.need);
const refresh = () => {
                cells.forEach((c) => {
    const was = c.state;
    c.state = sel.includes(c) ? "sel" : "";
    c.draw();
    if (c.state === "sel" && was !== "sel") {
        this.tweens.add({ targets: c.img, scale: c.sc * 1.3, duration: 110, yoyo: true, ease: "Quad.easeOut" });
        this.questBurst(c.x, c.y, 0xd7b98e, 6);
    }
});
                ptitle.setText("Pick " + q.need + (q.need > 1 ? " items  " : " item  ") + sel.length + "/" + q.need);
                updBtn();
            };

            const advance = () => {
    locked = true;
    btn.hit.disableInteractive();
    btn.setVisible(false);
    this.time.delayedCall(2500, () => {
        if (this.qObjs !== objs) return;
        this.tweens.add({
            targets: dyn, alpha: 0, duration: 300,
            onComplete: () => {
                if (this.qObjs !== objs) return;
                if (++qi >= Q.qs.length) finish(); else showQ();
            }
        });
    });
};

            const check = () => {
                const got = sel.map((c) => c.id).sort().join(), want = [...q.answer].sort().join();
                if (got === want) {
                    SFX.play("correct");
                    ok = true;
                    results[qi] = "ok";
                                        this.coinPopup(B.cx, B.top + 140, Q.perAnswer);
                    cells.forEach((c) => { c.state = sel.includes(c) ? "ok" : ""; c.draw(); });
                    sel.forEach((c) => this.tweens.add({ targets: c.img, scale: c.sc * 1.25, duration: 160, yoyo: true, ease: "Back.Out" }));
                    sel.forEach((c, i) => this.time.delayedCall(i * 120, () => this.questBurst(c.x, c.y, 0x6fcf97, 12)));
                    const col = (typeof COND_COLORS !== "undefined" && COND_COLORS[q.cond]) || U.text;
                    say(q.full, col, q.fullTr);
advance();
                    return;
                }
                wrong++;
                SFX.play("wrong");
const bad = sel.find((c) => !q.answer.includes(c.id));
const shake = (c) => this.tweens.add({ targets: c.img, angle: { from: -10, to: 10 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => c.img.setAngle(0) });

if (wrong >= 2) {
    // gagal: tidak bisa menjawab lagi, jawaban benar ditampilkan
    failed++;
    results[qi] = "fail";
    this.penalty(Q.perAnswer);
    ok = true;
    cells.forEach((c) => {
        c.state = q.answer.includes(c.id) ? "ok" : (sel.includes(c) ? "bad" : "");
        c.draw();
        if (c.state === "bad") shake(c);
if (c.state === "ok") {
    this.tweens.add({ targets: c.img, scale: c.sc * 1.3, duration: 220, yoyo: true, repeat: 3, ease: "Sine.easeInOut" });
    this.questBurst(c.x, c.y, 0x6fcf97, 14);
}
    });
    const col = (typeof COND_COLORS !== "undefined" && COND_COLORS[q.cond]) || U.text;
    say(q.full, col, q.fullTr);
    advance();
    return;
}

// salah pertama: boleh coba lagi
say((bad && q.why[bad.id]) || "Not quite. Think about the situation again!", "#b71c1c");
sel.forEach((c) => {
    if (q.answer.includes(c.id)) return;
    c.state = "bad"; c.draw(); shake(c);
});
locked = true;
this.time.delayedCall(900, () => { if (this.qObjs !== objs) return; sel = []; locked = false; refresh(); });
            }

            btn.hit.on("pointerdown", () => {
    if (locked || ok) return;
    if (sel.length !== q.need) {
        this.tweens.add({ targets: btn, x: "+=8", duration: 50, yoyo: true, repeat: 2 });
        return;
    }
    check();
});

            refresh();
            const vis = dyn.filter((o) => !o.input && !cells.some((c) => c.img === o));
            vis.forEach((o) => o.setAlpha(0));
            this.tweens.add({ targets: vis, alpha: 1, duration: 450 });
        };
        showQ();
    }

        // ---------- QUEST TENDA 5 : TALI DAN PASAK ----------

    // Bicara dengan Dika: belum bawa tali -> disuruh ambil, bawa barang lain -> ditolak, bawa tali -> mini game
    tent5Enter() {
        if (this.talking) return;
        const Q = CAMP.quest5;
        if (this.carried === Q.item) { this.campTalk(Q.start, () => this.startQuest5()); return; }
        if (this.carried) { this.campTalk(Q.wrongItem); return; }
        this.campTalk(Q.dika);
    }

    startQuest5() {
        if (this.talking) return;
        this.talking = true;
        if (this.touch) this.touch.left = this.touch.right = false;

        const Q = CAMP.quest5, U = CAMP.ui;
        const font = (size, color) => ({ fontFamily: "King", fontSize: size + "px", color: color || U.text });
        const objs = this.qObjs = [], dyn = [];
        const add = (o, d = 0) => { o.setScrollFactor(0).setDepth(970 + d); objs.push(o); return o; };
        const S = this.q5 = { Q, qi: 0, chances: Q.chances, progress: 0, locked: true, evs: [] };

        // latar rumput menutupi area explore (dan menahan klik)
        add(this.add.image(CAMP.W / 2, CAMP.H / 2, "camp_q5_rumput").setDisplaySize(CAMP.W, CAMP.H).setInteractive(), -1);

        // tanah + pasak (semua aset pasak memakai kanvas 768 x 512 yang sama)
        const K = Q.stake, G = Q.geo, sc = K.scale;
        const ox = K.x - G.cx * sc, oy = K.y - G.cy * sc;
        S.sc = sc;
        S.tanah = add(this.add.image(ox, oy, "camp_q5_tanah").setOrigin(0).setScale(sc), 0);
        S.nancap = add(this.add.image(ox, oy, "camp_q5_pasaknancap").setOrigin(0).setScale(sc).setAlpha(0), 0.2);
        // origin di ujung bawah pasak, supaya bisa dimiringkan dan ditancapkan dari titik yang sama
        S.ground = { x: ox + G.tipX * sc, y: oy + G.tipY * sc };
        S.pasak = add(this.add.image(S.ground.x, S.ground.y, "camp_q5_pasak").setOrigin(G.tipX / 768, G.tipY / 512).setScale(sc), 0.3);
        S.head = { x: ox + G.headX * sc, y: oy + G.headY * sc };
        S.stakeObjs = [S.tanah, S.pasak, S.nancap];

        // keadaan pasak: 0 miring, 1 tegak, 2 tertancap, 3 terikat tali (selesai)
        S.setStake = (k) => {
            S.stakeK = k;
            S.pasak.setVisible(k < 3).setAngle(k === 0 ? Q.stakeTilt : 0).setY(S.ground.y - (k === 1 ? Q.stakeLift * sc : 0));
            S.nancap.setVisible(k >= 3);
        };
        S.setStake(0);

        // layar tangan (besar), tersembunyi sampai pemain menjawab
        const H = Q.hand;
        S.hand = add(this.add.image(H.x, H.y, "camp_q5_tangan").setOrigin(H.ax / 2048, H.ay / 1368).setScale(H.scale).setAlpha(0), 0.5);
        S.sceneObjs = [objs[0], S.tanah, S.pasak, S.nancap, S.hand];   // latar rumput + pasak + tangan (bukan papan soal)

        // papan soal di atas (tanpa layar gelap, supaya rumput tetap terlihat)
        const B = S.B = this.buildBoard(objs, "Quest: Tent - 5", 1300, 400, 0, 0, -320, false);
        const D = (o, d = 5) => { B.add(o, d); dyn.push(o); return o; };
        const clearDyn = () => { dyn.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); }); dyn.length = 0; };

        // sisa kesempatan (gulungan tali kecil) di kanan atas papan
        S.chanceG = B.add(this.add.graphics(), 6);
        S.drawChances = () => {
            const g = S.chanceG;
            g.clear();
            for (let i = 0; i < Q.chances; i++) {
                const x = B.left + B.W - 150 + i * 46, y = B.top + 105, on = i < S.chances;
                g.fillStyle(on ? 0xd9a35e : 0x9a9a9a, 1).fillCircle(x, y, 15);
                g.lineStyle(3, on ? 0x6b4f2a : 0x666666, 1).strokeCircle(x, y, 15).strokeCircle(x, y, 8);
            }
        };
        S.drawChances();

        // bar waktu (tali menegang) di bawah papan
        const bw = 620, bx = CAMP.W / 2 - bw / 2, by = B.top + B.H + 22;
        S.barG = add(this.add.graphics(), 6);
        S.drawBar = () => {
            const g = S.barG, k = Phaser.Math.Clamp(S.timeLeft / (Q.time * 1000), 0, 1);
            g.clear();
            g.fillStyle(0x2a1c0e, 1).fillRoundedRect(bx - 5, by - 5, bw + 10, 34, 10);
            g.fillStyle(0x7a5230, 1).fillRoundedRect(bx - 2, by - 2, bw + 4, 28, 8);
            g.fillStyle(0x1c120a, 1).fillRoundedRect(bx, by, bw, 24, 6);
            if (k > 0.01) g.fillStyle(k > 0.5 ? 0x8bc34a : k > 0.25 ? 0xf5a623 : 0xe53935, 1).fillRoundedRect(bx, by, Math.max(10, bw * k), 24, 6);
        };
        S.fb = add(this.add.text(CAMP.W / 2, by + 52, "", { ...font(30), stroke: "#fff6e0", strokeThickness: 6 }).setOrigin(0.5, 0), 6);

        this.addQuitButton(B, () => this.closeQuest());

        S.showQ = () => {
            clearDyn();
            const q = Q.qs[S.qi];
            // titik progres
            Q.qs.forEach((_, i) => {
                const dx = B.cx + (i - (Q.qs.length - 1) / 2) * 44, dy = B.top + 105;
                const fill = i < S.progress ? 0x5cc062 : i === S.qi ? 0xd7b98e : 0xfff8e1;
                const dot = D(this.add.circle(dx, dy, 11, fill).setStrokeStyle(3, 0x8d6e63), 6);
                if (i === S.qi) this.tweens.add({ targets: dot, scale: 1.25, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
            });
            S.sent = D(this.add.text(B.cx, B.top + 185, q.text.replace("___", "______"),
                { ...font(30), align: "center", wordWrap: { width: B.W - 300 } }).setOrigin(0.5));
            const opts = Phaser.Utils.Array.Shuffle([...q.options]);
            S.btns = opts.map((o, i) => {
                const b = D(this.campButton(B.cx + (i - (opts.length - 1) / 2) * 340, B.top + B.H - 92, o, { minW: 300, size: 30 }), 9);
                b.hit.on("pointerdown", () => this.q5Answer(o, b));
                return b;
            });
            S.fb.setText("");
            S.timeLeft = Q.time * 1000;
            S.locked = false;
            S.drawBar();
        };

        // waktu berjalan (berhenti saat menu home terbuka atau saat animasi)
        S.evs.push(this.time.addEvent({
            delay: 50, loop: true, callback: () => {
                if (this.q5 !== S || S.locked || this.registry.get("modalOpen")) return;
                S.timeLeft -= 50;
                S.drawBar();
                if (S.timeLeft <= 0) this.q5Answer(null, null);
            }
        }));

        const vis = objs.filter((o) => o !== S.hand && o !== S.nancap);   // tangan baru muncul setelah menjawab
        vis.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: vis, alpha: 1, duration: 350, onComplete: () => { if (this.q5 === S) S.showQ(); } });
    }

    q5Answer(choice, btn) {
        const S = this.q5;
        if (!S || S.locked) return;
        S.locked = true;
        const Q = S.Q, q = Q.qs[S.qi];
        S.btns.forEach((b) => b.hit.disableInteractive());

        if (choice === q.answer) {
            S.sent.setText(q.text.replace("___", q.answer));
            S.fb.setText("Pull!").setColor("#2e7d32");
            SFX.play("correct");
            this.coinPopup(btn.x, btn.y - 70, Q.perAnswer, 40);
            this.questBurst(btn.x, btn.y, 0x6fcf97, 10);
            const line = Q.pullLines[Math.min(S.progress, Q.pullLines.length - 1)];
            S.progress++;
            this.q5HandScene(true, line, () => {
                if (this.q5 !== S) return;
                if (S.progress >= Q.qs.length) this.q5Win();
                else { S.qi++; S.showQ(); }
            });
            return;
        }

        // salah atau waktu habis: tangan licin, satu kesempatan hilang, pasak tetap
        SFX.play("wrong");
        const lost = Q.chances - S.chances;          // urutan kesempatan yang hilang (0, 1, ...)
        S.chances--;
        S.drawChances();
        S.fb.setText(choice ? "The rope slipped!" : "Time's up!").setColor("#b71c1c");
        if (btn) btn.setOn(false);
        const line = Q.slipLines[Math.min(lost, Q.slipLines.length - 1)];
        this.q5HandScene(false, line, () => {
            if (this.q5 !== S) return;
            if (S.chances <= 0) this.q5Fail();
            else S.showQ();   // soal yang sama, pilihan diacak lagi
        });
    }

    // Pasak memudar -> tangan menarik (atau terlepas) -> dialog singkat -> tangan memudar -> pasak muncul lagi
    q5HandScene(pulled, line, done) {
        const S = this.q5, Q = S.Q, H = Q.hand, h = S.hand;
        const stake = S.stakeObjs.filter((o) => o.visible);
        this.tweens.add({ targets: stake, alpha: 0, duration: 250 });
        // papan soal, bar waktu, dan tombol ikut hilang: yang tampil hanya animasi tangan
        const ui = this.qObjs.filter((o) => o.active && o.visible && !S.sceneObjs.includes(o));
        ui.forEach((o) => { o._q5a = o.alpha; });
        this.tweens.add({ targets: ui, alpha: 0, duration: 250, onComplete: () => ui.forEach((o) => o.active && o.setVisible(false)) });
        // posisi tangan sejauh d piksel dari posisi awal, searah tali (plus = ke kiri bawah, minus = ke kanan atas)
        const at = (d) => ({ x: H.x + H.dir.x * d, y: H.y + H.dir.y * d });
        // karena gambar bergeser searah talinya sendiri, tali terlihat ikut tertarik, bukan gambarnya yang diseret
        h.setPosition(H.x, H.y).setAngle(0).setAlpha(0);
        this.tweens.add({
            targets: h, alpha: 1, duration: 250, delay: 150,
            onComplete: () => {
                if (this.q5 !== S) return;
                if (pulled) {
                    // dua sentakan ke sudut kiri bawah, makin jauh (tidak kembali)
                    const p1 = at(H.pulls[0]), p2 = at(H.pulls[1]);
                    this.tweens.add({
                        targets: h, x: p1.x, y: p1.y, duration: 200, ease: "Cubic.easeOut",
                        onComplete: () => {
                            this.cameras.main.shake(110, 0.003);
                            SFX.play("tug");
                            this.tweens.add({
                                targets: h, x: p2.x, y: p2.y, duration: 220, delay: 160, ease: "Cubic.easeOut",
                                onComplete: () => { this.cameras.main.shake(110, 0.003); SFX.play("tug"); }
                            });
                        }
                    });
                } else {
                    // tali melorot: tangan tertarik ke kanan atas (ke arah tenda) lalu goyang
                    const s1 = at(-150);
                    SFX.play("slip");
                    this.tweens.add({ targets: h, x: s1.x, y: s1.y, angle: 5, duration: 160, ease: "Quad.easeIn" });
                    this.tweens.add({ targets: h, angle: { from: 5, to: -4 }, duration: 90, yoyo: true, repeat: 3, delay: 180 });
                }
                this.time.delayedCall(750, () => this.q5Line(line, () => {
                    if (this.q5 !== S) return;
                    // keluar lewat sudut kiri bawah sambil memudar (tali panjangnya ikut hilang)
                    const out = at(H.exit);
                    this.tweens.add({ targets: h, x: out.x, y: out.y, angle: 0, duration: 380, ease: "Quad.easeIn" });
                    this.tweens.add({ targets: h, alpha: 0, duration: 220, delay: 140 });
                    // keadaan pasak berikutnya (salah: tetap)
                    if (pulled) S.setStake(Math.min(3, S.progress));
                    const show = S.stakeObjs.filter((o) => o.visible);
                    show.forEach((o) => o.setAlpha(0));
                    // papan soal muncul lagi
                    ui.filter((o) => o.active).forEach((o) => {
                        o.setVisible(true).setAlpha(0);
                        this.tweens.add({ targets: o, alpha: o._q5a ?? 1, duration: 300, delay: 200 });
                    });
                    this.tweens.add({
                        targets: show, alpha: 1, duration: 300, delay: 200,
                        onComplete: () => {
                            if (this.q5 !== S) return;
                            if (pulled && S.stakeK >= 2) {   // tertancap: getar + debu
                                SFX.play("stake");
                                this.cameras.main.shake(200, 0.007);
                                this.questBurst(S.ground.x, S.ground.y - 10, 0x9c6b3d, 14);
                            } else if (pulled) {
                                SFX.play("hop");             // pasak jadi tegak
                            } else {                         // pasak ikut goyang sebentar
                                this.tweens.add({ targets: S.pasak, angle: S.pasak.angle + 5, duration: 90, yoyo: true, repeat: 2 });
                            }
                            this.time.delayedCall(450, done);
                        }
                    });
                }));
            }
        });
    }

    // Balon dialog kecil di layar mini game (bukan balon dunia, karena kamera explore tertutup)
    q5Line(line, done) {
        const S = this.q5;
        if (!S || !line) { if (done) done(); return; }
        const U = CAMP.ui, names = { mc: this.mcName, partner: this.partnerName, dika: "Dika" };
        const fill = (t) => (t || "").replace(/\{partner\}/g, this.partnerName);
        const W = 760, x = CAMP.W / 2, y = 150;   // di atas (papan soal sedang tersembunyi), tidak menutupi kepalan
        const objs = [];
        const add = (o, d) => { o.setScrollFactor(0).setDepth(990 + d); objs.push(o); return o; };
        const g = add(this.add.graphics(), 0);
        g.fillStyle(U.shadow, 1).fillRoundedRect(x - W / 2, y - 62, W, 110, 22);
        g.fillStyle(U.bg, 1).fillRoundedRect(x - W / 2, y - 70, W, 110, 22);
        g.lineStyle(U.lineW, U.line, 1).strokeRoundedRect(x - W / 2, y - 70, W, 110, 22);
        add(this.add.text(x - W / 2 + 28, y - 58, names[line.who] || "", { fontFamily: "Kronika", fontSize: "26px", color: "#8b6b3d" }), 1);
        add(this.add.text(x - W / 2 + 28, y - 20, fill(line.text), { fontFamily: "King", fontSize: "34px", color: U.text, wordWrap: { width: W - 56 } }), 1);
        const hit = add(this.add.rectangle(CAMP.W / 2, CAMP.H / 2, CAMP.W, CAMP.H, 0x000000, 0.001).setInteractive(), 2);
        objs.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: objs.filter((o) => o !== hit), alpha: 1, y: "-=10", duration: 200 });
        let closed = false;
        const close = () => {
            if (closed) return;
            closed = true;
            this.tweens.add({ targets: objs, alpha: 0, duration: 180, onComplete: () => { objs.forEach((o) => o.destroy()); if (done) done(); } });
        };
        hit.on("pointerdown", close);
        SFX.play("blip");
        this.time.delayedCall(110, () => SFX.play("blip"));
        S.evs.push(this.time.delayedCall(S.Q.lineMs, close));
        S.lineObjs = objs;
    }

    q5Win() {
        const S = this.q5, Q = S.Q;
        S.locked = true;
        S.fb.setText("The tent is ready!").setColor("#2e7d32");
        SFX.play("sparkle");
        this.questBurst(S.head.x, S.head.y, 0xffe066, 14);
        this.time.delayedCall(1800, () => {
            if (this.q5 !== S) return;
            this.closeQuest();
            this.setCarried(null);                  // talinya sudah terpakai
            this.queueCampReward("camp5");          // tanpa potongan poin
            this.completeTent(5);                   // CP11 + tenda versi jadi
            const t = this.tentObjs[4];
            this.tweens.add({ targets: t.img, scaleY: t.img.scaleY * 1.04, duration: 140, yoyo: true, repeat: 1 });
            this.lastSnap = this.campSnapshot();   // dipakai checkpoint setelah hujan
            this.campTalk(Q.win, () => {
                this.talking = true;                // pemain diam sampai adegan hujan
                this.runFx();
                this.whenFxDone(() => this.time.delayedCall(CAMP.rain.startDelay, () => this.swapTo(this.stageRain)));
            });
        });
    }

    // Gagal: kembali ke explore, tali terbang melengkung ke area perlengkapan (kamera mengikuti),
    // memantul, lalu mengecil masuk ke perlengkapan. Pemain harus mengambilnya lagi.
    q5Fail() {
        const Q = CAMP.quest5, E = CAMP.explore, G = CAMP.gear, cam = this.cameras.main, p = this.player;
        this.closeQuest();
        this.talking = true;
        if (this.touch) this.touch.left = this.touch.right = false;

        const id = this.carried || Q.item;
        const sx = p.x, sy = p.y - p.displayHeight - 30;
        this.setCarried(null);
        const it = this.add.image(sx, sy, "camp_item_" + id).setDepth(930);
        const base = G.carrySize / Math.max(it.width, it.height);
        it.setScale(base);

        const tx = G.x + (G.iconDx ?? 0), ty = E.groundY - 40;
        const cx = (sx + tx) / 2, cy = Math.min(sy, ty) - 520;    // titik kendali lengkungan
        const dur = Phaser.Math.Clamp(Math.abs(tx - sx) / 2.4, 900, 2600);
        cam.stopFollow();
        cam.startFollow(it, true, 0.12, 0.12);
        SFX.play("fly");

        this.tweens.addCounter({
            from: 0, to: 1, duration: dur, ease: "Sine.easeInOut",
            onUpdate: (tw) => {
                const t = tw.getValue(), u = 1 - t;
                it.x = u * u * sx + 2 * u * t * cx + t * t * tx;
                it.y = u * u * sy + 2 * u * t * cy + t * t * ty;
                it.angle = t * 540;
            },
            onComplete: () => {
                it.setAngle(0);
                // memantul dua kali, lalu mengecil masuk ke perlengkapan
                SFX.play("hop");
                this.tweens.add({
                    targets: it, y: ty - 70, duration: 200, yoyo: true, ease: "Quad.easeOut",
                    onComplete: () => { SFX.play("hop"); this.tweens.add({
                        targets: it, y: ty - 28, duration: 140, yoyo: true, ease: "Quad.easeOut",
                        onComplete: () => { SFX.play("popDown"); this.tweens.add({
                            targets: it, scale: 0, alpha: 0, y: ty + 10, duration: 380, delay: 150, ease: "Back.In",
                            onComplete: () => {
                                it.destroy();
                                // kamera kembali ke pemain
                                cam.stopFollow();
                                cam.pan(p.x, CAMP.H / 2, 900, "Sine.easeInOut", true, (c, prog) => {
                                    if (prog < 1) return;
                                    cam.startFollow(p, true, 0.1, 0.1);
                                    this.talking = false;
                                    this.toast(Q.failToast);
                                });
                            }
                        }); }
                    }); }
                });
            }
        });
    }

        // ---------- QUEST TENDA 3 : CUCI BERAS (fill the blank, diketik) ----------

    // Dialog dengan Siska (tanpa sprite, hanya balon). Ekor balon Siska menunjuk ke tenda 3.
    // Balon dialog untuk pembicara di area explore. who: "mc" | "partner" | "dika" | "siska"
    campSay(lines, done) {
        const cam = this.cameras.main;
        const pos = {
            mc: () => this.player.x,
            partner: () => this.partnerSprite.x,
            dika: () => (this.dikaSprite ? this.dikaSprite.x : this.player.x),
            siska: () => this.tentObjs[2].doorX
        };
        const names = { mc: this.mcName, partner: this.partnerName, dika: "Dika", siska: "Siska" };
        const mapped = lines.map((l) => {
            const sx = pos[l.who]();
            const bx = Phaser.Math.Clamp(sx - 300, cam.scrollX + 40, cam.scrollX + CAMP.W - 640);
            return {
                name: names[l.who], text: l.text, translation: l.translation, cond: l.cond,
                x: bx, y: CAMP.explore.yudhisBubbleY, tailX: Phaser.Math.Clamp(sx, bx + 60, bx + 540)
            };
        });
        this.time.delayedCall(80, () => sayLines(this, mapped, done));
    }

    // Jalankan dialog sambil mengunci gerak pemain
    campTalk(lines, done) {
        this.talking = true;
        if (this.touch) this.touch.left = this.touch.right = false;
        this.campSay(lines, () => { this.talking = false; if (done) done(); });
    }

    // ---------- TENDA 4 : menjemput partner (tanpa quest) ----------
    tent4PickUp() {
        if (this.talking) return;
        this.campTalk(CAMP.tent4.lines, () => this.completeTent(4));   // completeTent(4) membuat partner ikut berjalan
    }

    q3Say(lines, done) {
        const cam = this.cameras.main, tentX = this.tentObjs[2].doorX;
        const mapped = lines.map((l) => {
            const sx = l.who === "mc" ? this.player.x : tentX;
            const bx = Phaser.Math.Clamp(sx - 300, cam.scrollX + 40, cam.scrollX + CAMP.W - 640);
            return {
                name: l.who === "mc" ? this.mcName : "Siska",
                text: l.text, translation: l.translation,
                x: bx, y: CAMP.explore.yudhisBubbleY,
                tailX: Phaser.Math.Clamp(sx, bx + 60, bx + 540)
            };
        });
        this.time.delayedCall(80, () => sayLines(this, mapped, done));
    }

    startQuest3Intro() {
        if (this.talking) return;
        this.talking = true;
        if (this.touch) this.touch.left = this.touch.right = false;
        this.q3Say(CAMP.quest3.intro, () => { this.talking = false; this.startQuest3(); });
    }

    startQuest3() {
        if (this.talking) return;
        this.talking = true;
        this.pendingPenalty = 0;
        if (this.touch) this.touch.left = this.touch.right = false;

        const Q = CAMP.quest3, U = CAMP.ui;
        const font = (size, color) => ({ fontFamily: "King", fontSize: size + "px", color: color || U.text });
        const objs = this.qObjs = [], dyn = [];
        const B = this.buildBoard(objs, "Quest: Tent - 3", 1060, 820, -220);
        const D = (o, d = 5) => { B.add(o, d); dyn.push(o); return o; };
        const clearDyn = () => { dyn.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); }); dyn.length = 0; };
        const S = this.q3 = { Q, B, qi: 0, tries: 0, wrongQs: 0, results: [], locked: true, el: null, evs: [] };

        // ----- panel baskom di samping papan (bingkai sama dengan tenda 1) -----
        const pw = 400, ph = 560, px = B.left + B.W + 5, py = B.cy - ph / 2;
        const pg = B.add(this.add.graphics(), 1);
        pg.fillStyle(U.shadow, 1).fillRoundedRect(px, py + 10, pw, ph, 26);
        pg.fillStyle(0xd9b98a, 1).fillRoundedRect(px, py, pw, ph, 26);
        pg.fillStyle(0xf3e6c8, 1).fillRoundedRect(px + 12, py + 12, pw - 24, ph - 24, 20);
        pg.fillStyle(0xe2c48f, 1).fillRoundedRect(px + 12, py + 12, pw - 24, 84, { tl: 20, tr: 20, bl: 0, br: 0 });
        pg.lineStyle(3, 0x8d6e63, 1).lineBetween(px + 12, py + 96, px + pw - 12, py + 96);
        pg.lineStyle(U.lineW, U.line, 1).strokeRoundedRect(px, py, pw, ph, 26);
        pg.lineStyle(3, 0x8d6e63, 1).strokeRoundedRect(px + 12, py + 12, pw - 24, ph - 24, 20);
        [[px + 28, py + 28], [px + pw - 28, py + 28], [px + 28, py + ph - 28], [px + pw - 28, py + ph - 28]].forEach(([sx, sy]) => {
            pg.fillStyle(0x8d6e63, 1).fillCircle(sx, sy, 6);
            pg.fillStyle(0xffffff, 0.5).fillCircle(sx - 2, sy - 2, 2);
        });
        B.add(this.add.text(px + pw / 2, py + 52, Q.panelTitle, font(30)).setOrigin(0.5), 4);

        // baskom (origin di bawah supaya goyangannya seperti "bernapas")
        // kanvas aset lebih lebar di kanan (ruang air buangan), jadi digeser supaya baskomnya di tengah panel
        S.bScale = Q.basinScale;
        S.basin = B.add(this.add.image(px + pw / 2 + (Q.geo.w / 2 - Q.geo.cx) * S.bScale, py + ph - 40, "camp_q3_basin_0").setOrigin(0.5, 1).setScale(S.bScale), 4);
        this.tweens.add({ targets: S.basin, scaleY: S.bScale * 1.025, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

        const base = objs.slice();
        base.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: base, alpha: 1, duration: 300 });
        this.addQuitButton(B, () => this.closeQuest());

        const sentence = (q, fill) => q.before + " " + fill + " " + q.after;

        S.showQ = () => {
            clearDyn();
            S.locked = false; S.tries = 0;
            const q = Q.qs[S.qi], lx = B.left + 100, tw = B.W - 200;
            const tid = "camp3_q" + (S.qi + 1);
            let unlocked = isTranslationUnlocked(tid), showTr = false;

            // titik progres
            Q.qs.forEach((_, i) => {
                const dx = B.cx + (i - (Q.qs.length - 1) / 2) * 44, dy = B.top + 118;
                const res = S.results[i], cur = i === S.qi;
                const fill = res === "fail" ? 0xe57373 : res === "ok" ? 0x5cc062 : cur ? 0xd7b98e : 0xfff8e1;
                const dot = D(this.add.circle(dx, dy, 11, fill).setStrokeStyle(3, 0x8d6e63), 6);
                if (cur) this.tweens.add({ targets: dot, scale: 1.25, duration: 600, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
            });

            // tipe conditional + rumusnya (petunjuk supaya tidak terlalu sulit)
            const col = (typeof COND_COLORS !== "undefined" && COND_COLORS[q.cond]) || U.text;
            D(this.add.text(lx, B.top + 150, Q.typeName[q.cond], font(30, col)));
            if (Q.showFormula) D(this.add.text(lx, B.top + 192, Q.formula[q.cond], font(22, "#8b6b3d")));

            // kalimat dengan bagian kosong + kata kerja petunjuk
            S.sent = D(this.add.text(lx, B.top + 245, sentence(q, "________ (" + q.verb + ")"),
                { ...font(34), wordWrap: { width: tw }, lineSpacing: 6 }));
            const trq = D(this.add.text(lx, S.sent.y + S.sent.height + 12, q.tr, { ...font(24, "#8b6b3d"), wordWrap: { width: tw } }));
            trq.setVisible(false);

            // kotak ketik (isinya elemen HTML yang ditaruh tepat di atas kotak ini)
            const iw = 520, ih = 72, ix = B.cx - iw / 2, iy = B.top + 495;
            const box = D(this.add.graphics(), 5);
            box.fillStyle(0xfff8e1, 1).fillRoundedRect(ix, iy, iw, ih, 16);
            box.lineStyle(4, U.line, 1).strokeRoundedRect(ix, iy, iw, ih, 16);
            S.boxRect = { x: ix, y: iy, w: iw, h: ih };

            S.fb = D(this.add.text(B.cx, iy + ih + 22, "", { ...font(26), wordWrap: { width: tw }, align: "center" }).setOrigin(0.5, 0));

            // token terjemahan (pola sama dengan tenda 1)
            const tIcon = D(this.add.image(B.left + B.W - 90, B.top + B.H - 90, "translate"), 9);
            tIcon.setDisplaySize(48, 44).setInteractive({ useHandCursor: true });
            const tBal = D(this.add.text(tIcon.x - 36, tIcon.y, String(getTranslationTokenData().balance),
                { fontFamily: "Kronika", fontSize: "25px", color: "#806044" }).setOrigin(1, 0.5), 9);
            tIcon.on("pointerover", () => tIcon.setTint(0xe8e0d0));
            tIcon.on("pointerout", () => tIcon.clearTint());
            tIcon.on("pointerdown", () => {
                if (showTr) { showTr = false; trq.setVisible(false); return; }
                if (!unlocked) {
                    if (!spendTranslationToken()) {
                        tIcon.setTint(0xff6b6b);
                        this.time.delayedCall(250, () => { if (tIcon.active) tIcon.clearTint(); });
                        return;
                    }
                    unlocked = true;
                    unlockTranslation(tid);
                    tBal.setText(String(getTranslationTokenData().balance));
                }
                showTr = true; trq.setVisible(true);
            });

            // tombol Check
            S.btn = D(this.campButton(B.cx, B.top + B.H - 120, "Check"), 9);
            S.btn.hit.on("pointerdown", () => this.q3Check());

            const vis = dyn.filter((o) => !o.input);
            vis.forEach((o) => { if (o !== trq) o.setAlpha(0); });
            this.tweens.add({ targets: vis.filter((o) => o !== trq), alpha: 1, duration: 400 });

            this.q3OpenInput();
        };

        S.fill = (ans) => S.sent.setText(sentence(Q.qs[S.qi], ans));
        S.showQ();
    }

    // Kotak ketik HTML (sama seperti quest chat). Keyboard Phaser dimatikan selama mengetik,
    // supaya huruf A, D, E dan spasi masuk ke kotak, bukan menggerakkan karakter.
    q3OpenInput() {
        const S = this.q3;
        if (!S) return;
        if (S.el) { S.el.remove(); S.el = null; }
        const el = document.createElement("input");
        el.type = "text";
        el.autocomplete = "off";
        el.spellcheck = false;
        el.maxLength = 24;
        el.placeholder = "type here";
        Object.assign(el.style, {
            position: "fixed", background: "transparent", border: "none", outline: "none",
            fontFamily: "King, sans-serif", color: "#4a3516", textAlign: "center", zIndex: 10
        });
        el.addEventListener("keydown", (e) => {
            e.stopPropagation();
            if (e.key === "Enter") this.q3Check();
        });
        el.addEventListener("input", () => { SFX.play("key"); if (S.fb && S.fb.active && !S.locked) S.fb.setText(""); });
        document.body.appendChild(el);
        // HP/tablet: layar zoom ke kotak ketik & kalimatnya saat mengetik (lihat IFV_TYPE di main.js)
        if (window.IFV_TYPE) IFV_TYPE.bind(el, this, {
            zoom: () => S.boxRect && { x: S.boxRect.x - 80, y: S.boxRect.y - 260, w: S.boxRect.w + 160, h: 380 },
            place: () => this.q3PlaceInput()
        });
        S.el = el;

        const kb = this.input.keyboard;
        if (kb && kb.enabled) { kb.enabled = false; kb.disableGlobalCapture(); }
        this.scale.off("resize", this.q3PlaceInput, this);
        this.scale.on("resize", this.q3PlaceInput, this);
        this.registry.events.off("changedata-modalOpen", this.q3PlaceInput, this);
        this.registry.events.on("changedata-modalOpen", this.q3PlaceInput, this);
        this.q3PlaceInput();
        el.focus();
    }

    q3PlaceInput() {
        const S = this.q3;
        if (!S || !S.el || !S.boxRect) return;
        const r = this.game.canvas.getBoundingClientRect(), k = r.width / CAMP.W;
        const a = S.boxRect, st = S.el.style;
        st.left = (r.left + (a.x + 16) * k) + "px";
        st.top = (r.top + a.y * k) + "px";
        st.width = ((a.w - 32) * k) + "px";
        st.height = (a.h * k) + "px";
        st.fontSize = (32 * k) + "px";
        // sembunyikan saat menu home terbuka atau saat animasi berjalan
        st.visibility = (this.registry.get("modalOpen") || S.locked) ? "hidden" : "visible";
        // (di HP/tablet tidak dipaksa fokus: keyboard hanya muncul kalau pemain mengetuk kotaknya)
        if (st.visibility === "visible" && document.activeElement !== S.el && !(window.IFV_TYPE && IFV_TYPE.isTouch())) S.el.focus();
    }

    q3RemoveInput() {
        const S = this.q3;
        if (S && S.el) { S.el.remove(); S.el = null; }
        if (S && S.evs) { S.evs.forEach((ev) => ev.remove(false)); S.evs = []; }
        if (this.scale) this.scale.off("resize", this.q3PlaceInput, this);
        this.registry.events.off("changedata-modalOpen", this.q3PlaceInput, this);
        const kb = this.input && this.input.keyboard;
        if (kb && !kb.enabled) { kb.enabled = true; kb.enableGlobalCapture(); kb.resetKeys(); }
    }

    q3Check() {
        const S = this.q3;
        if (!S || S.locked || !S.el || this.registry.get("modalOpen")) return;
        const Q = S.Q, q = Q.qs[S.qi], B = S.B;
        const norm = (s) => s.toLowerCase().replace(/[’`]/g, "'").replace(/[^a-z' ]/g, " ").replace(/\s+/g, " ").trim();
        const val = norm(S.el.value);
        const shakeBox = () => this.tweens.add({ targets: S.btn, x: "+=8", duration: 50, yoyo: true, repeat: 2 });

        if (!val) {
            S.fb.setText("Type your answer first.").setColor("#b71c1c");
            shakeBox();
            return;
        }

        if (q.answers.some((a) => norm(a) === val)) {
            S.results[S.qi] = "ok";
            SFX.play("correct");
            this.coinPopup(B.cx, S.boxRect.y - 40, Q.perAnswer, 44);   // besar, di atas kotak ketik
            this.q3Resolve(q.answers[0], "Correct!", "#09600d");
            return;
        }

        // salah: dihitung sekali per soal (seperti quest chat), poin dipotong di akhir quest
        S.tries++;
        SFX.play("wrong");
        SFX.play("splash");
        // potongan poin hanya untuk soal yang gagal (kesempatan habis), sama seperti quest chat
        if (S.tries >= Q.tries) { S.wrongQs++; this.penalty(Q.penalty); }
        const b = S.basin, surf = this.q3Surf();
        this.questBurst(surf.x, surf.y, 0xbfe3f5, 6);   // air memercik
        this.tweens.add({ targets: b, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => b.setAngle(0) });

        if (S.tries >= Q.tries) {
            S.results[S.qi] = "fail";
            this.q3Resolve(q.answers[0], "The answer is \"" + q.answers[0] + "\". Watch how it's done!", "#b71c1c");
            return;
        }
        S.fb.setText(Q.showHint ? "Not quite. " + q.hint : "Not quite. Try again!").setColor("#b71c1c");
        S.el.value = "";
        S.el.focus();
    }

    // Soal selesai (benar atau gagal): isi kalimat, jalankan animasi cuci, lalu soal berikutnya
    q3Resolve(answer, msg, color) {
        const S = this.q3;
        S.locked = true;
        this.q3PlaceInput();
        S.fill(answer);
        S.fb.setText(msg).setColor(color);
        S.btn.setVisible(false);
        S.btn.hit.disableInteractive();
        this.q3Animate(S.Q.qs[S.qi].step, () => {
            this.time.delayedCall(900, () => {
                if (this.q3 !== S) return;
                S.qi++;
                if (S.qi >= S.Q.qs.length) this.q3Finish();
                else S.showQ();
            });
        });
    }

    // Titik tengah permukaan isi baskom (koordinat layar), dari ukuran asli kanvas aset
    q3Surf() {
        const S = this.q3, b = S.basin, G = CAMP.quest3.geo, sc = S.bScale;
        return { x: b.x + (G.surfX - G.w / 2) * sc, y: b.y - (G.h - G.surfY) * sc };
    }

    // Animasi baskom. Air, gayung, dan tangan saat membuang air sudah digambar di dalam frame
    // (aset quest3/pourA_*, pourB_*, drain_*), jadi selalu pas dengan bibir baskom.
    q3Animate(step, done) {
        const S = this.q3;
        if (!S) return;
        const B = S.B, b = S.basin, sc = S.bScale, F = CAMP.quest3.frames;
        const surf = this.q3Surf();
        const tmp = [];
        const A = (o, d = 6) => { B.add(o, d); tmp.push(o); return o; };
        const end = () => {
            tmp.forEach((o) => { this.tweens.killTweensOf(o); if (o.active) o.destroy(); });
            S.evs.forEach((ev) => ev.remove(false));
            S.evs = [];
            if (this.q3 === S) done();
        };
        // putar frame satu per satu, lalu berhenti di gambar akhir
        const play = (prefix, count, ms, finalKey, after) => {
            let i = 0;
            S.evs.push(this.time.addEvent({
                delay: ms, repeat: count, callback: () => {
                    if (this.q3 !== S || !b.active) return;
                    if (i < count) b.setTexture("camp_q3_" + prefix + "_" + i);
                    else { b.setTexture(finalKey); after(); }
                    i++;
                }
            }));
        };
        const swap = (i) => {
            if (this.q3 !== S) return;   // quest sudah ditutup
            const nb = A(this.add.image(b.x, b.y, "camp_q3_basin_" + i).setOrigin(0.5, 1)
                .setScale(b.scaleX, b.scaleY).setAlpha(0), 4.5);
            this.tweens.add({ targets: nb, alpha: 1, duration: 500, onComplete: () => { if (b.active) b.setTexture("camp_q3_basin_" + i); nb.destroy(); } });
        };

        if (step === "pour") {
            this.time.delayedCall(F.ms, () => SFX.play("pour", { dur: F.ms * (F.pour - 2) / 1000 }));
            play("pourA", F.pour, F.ms, "camp_q3_basin_1", () => {
                // debu mengapung ke atas
                for (let i = 0; i < 8; i++) {
                    const d = A(this.add.rectangle(surf.x + Phaser.Math.Between(-90, 90), surf.y + 6, 8, 8, 0xa8987a), 7);
                    this.tweens.add({ targets: d, y: d.y - Phaser.Math.Between(20, 50), alpha: 0, duration: 900, delay: i * 70 });
                }
                this.time.delayedCall(1100, end);
            });
        } else if (step === "rub") {
            const hs = 0.6;
            const h = A(this.add.image(surf.x, surf.y - 260, "camp_q3_hand_0").setOrigin(0.5, 1).setScale(hs).setAlpha(0), 7);
            this.tweens.add({ targets: h, y: surf.y + 16, alpha: 1, duration: 400, ease: "Sine.easeOut" });
            this.time.delayedCall(450, () => {
                if (this.q3 !== S) return;
                let n = 0;
                S.evs.push(this.time.addEvent({
                    delay: 170, repeat: 9, callback: () => {
                        if (!h.active) return;
                        n++;
                        h.setTexture("camp_q3_hand_" + (n % 2));
                        SFX.play("rub", { n: 1 });
                        h.x = surf.x + (n % 2 ? 18 : -18);
                        const bub = A(this.add.circle(surf.x + Phaser.Math.Between(-85, 85), surf.y + Phaser.Math.Between(-4, 10), Phaser.Math.Between(5, 8), 0xffffff).setStrokeStyle(2, 0xc8c8c8), 6.5);
                        this.tweens.add({ targets: bub, y: bub.y - 22, alpha: 0, scale: 1.4, duration: 600 });
                        if (n === 5) swap(2);
                    }
                }));
                this.time.delayedCall(1900, () => {
                    if (this.q3 !== S) return;
                    this.tweens.add({ targets: h, y: surf.y - 260, alpha: 0, duration: 400, onComplete: end });
                });
            });
        } else if (step === "drain") {
            // miring, tangan menahan beras, air keruh menetes lewat sela jari, lalu tegak lagi
            this.time.delayedCall(F.drainMs, () => SFX.play("pour", { dur: F.drainMs * (F.drain - 2) / 1000, low: true }));
            play("drain", F.drain, F.drainMs, "camp_q3_basin_3", () => this.time.delayedCall(500, end));
        } else {
            this.time.delayedCall(F.ms, () => SFX.play("pour", { dur: F.ms * (F.pour - 2) / 1000 }));
            play("pourB", F.pour, F.ms, "camp_q3_basin_4", () => {
                SFX.play("sparkle");
                // berkilau + baskom melompat senang
                this.questBurst(surf.x, surf.y, 0x9fd8f5, 14);
                this.time.delayedCall(150, () => this.questBurst(surf.x, surf.y - 20, 0xffe066, 10));
                this.tweens.add({ targets: b, y: b.y - 18, duration: 160, yoyo: true, repeat: 1, ease: "Quad.easeOut" });
                this.time.delayedCall(900, end);
            });
        }
    }

    q3Finish() {
        const S = this.q3;
        if (!S) return;
        const wrong = S.wrongQs;
        this.closeQuest();
        // hadiah dan potongan langsung disimpan; banner jalan setelah Siska selesai bicara
        if (this.queueCampReward("camp3")) this.applyPenalty(wrong, "Wrong answer");
        else this.pendingPenalty = 0;   // hadiah sudah pernah diklaim: jangan cuma memotong poin
        this.completeTent(3);
        this.talking = true;
        this.time.delayedCall(300, () => this.q3Say(CAMP.quest3.outro, () => {
            this.talking = false;
            this.runFx();
        }));
    }

        // ---------- QUEST TENDA 2 ----------
    startQuest2() {
                if (this.talking) return;
        if (!this.tutSeen2) {
            this.talking = true;
            if (this.touch) this.touch.left = this.touch.right = false;
            this.q2Tutorial(
                () => { this.tutSeen2 = true; this.saveCamp(); this.talking = false; this.startQuest2(); },
                () => { this.talking = false; }
            );
            return;
        }
        this.talking = true;
        if (this.touch) this.touch.left = this.touch.right = false;

        const Q = CAMP.quest2, U = CAMP.ui;
        const font = (size, color) => ({ fontFamily: "King", fontSize: size + "px", color: color || U.text });
        const objs = this.qObjs = [], dyn = [];
        const B = this.buildBoard(objs, "Quest: Tent - " + (this.q2Tent || 2), 1060, 820, -220);
        const D = (o, d = 5) => { B.add(o, d); dyn.push(o); return o; };
        const clearDyn = () => { dyn.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); }); dyn.length = 0; };
        const S = this.q2 = { Q, B, D, clearDyn, font, qi: 0, results: [], level: Q.start, shown: Q.start, chances: 2, burnt: false, t: 0, over: false, showTr: false, unlocked: {} };

        // ----- panel api di samping papan: latar dipotong dari BG explore -----
        const pw = 400, ph = 560, px = B.left + B.W + 40, py = B.cy - ph / 2;
        const bgImg = B.add(this.add.image(0, 0, "camp_explore").setOrigin(0, 0), 1);
        const sc = Math.max(pw / bgImg.width, ph / bgImg.height);
        const cw = pw / sc, ch = ph / sc, cx0 = 0.5 * (bgImg.width - cw), cy0 = bgImg.height - ch;
        bgImg.setScale(sc).setPosition(px - cx0 * sc, py - cy0 * sc).setCrop(cx0, cy0, cw, ch);

        const pg = B.add(this.add.graphics(), 2);
        pg.fillStyle(0x0a0f1c, 0.4).fillRect(px, py, pw, ph);                 // gelapkan, supaya api menyala
        pg.lineStyle(U.lineW, U.line, 1).strokeRoundedRect(px, py, pw, ph, 10);

        const lbl = { fontFamily: "King", fontSize: "30px", color: "#fff6e0", stroke: "#4a3516", strokeThickness: 6 };
        B.add(this.add.text(px + pw / 2, py + 42, "Campfire", lbl).setOrigin(0.5), 4);
        B.add(this.add.text(px + pw / 2, py + ph - 122, "Fire", lbl).setOrigin(0.5), 4);

        const fx = S.fx = px + pw / 2, fy = S.fy = py + ph - 210;
        S.fireG = B.add(this.add.graphics(), 3);
        S.meterG = B.add(this.add.graphics(), 3);

        S.draw = () => {
    const g = S.fireG, lv = S.shown / 100, PX = 12, n = 9;
    g.clear();
    const w1 = S.burnt ? 0x1c1410 : 0x4a2f16, w2 = S.burnt ? 0x2a1d14 : 0x5a3a1c, w3 = S.burnt ? 0x3a2a1c : 0x7a5230;
    g.fillStyle(w1, 1).fillRect(fx - 50, fy + 20, 100, 14);
    g.fillStyle(w2, 1).fillRect(fx - 70, fy, 140, 20);
    g.fillStyle(w3, 1).fillRect(fx - 70, fy, 140, 6);
    if (!S.burnt && lv > 0.02) {
        for (let i = 0; i < n; i++) {
            const w = 1 - Math.abs(i - (n - 1) / 2) / ((n + 1) / 2);
            const flick = 0.75 + 0.25 * Math.sin(S.t * 0.012 + i * 1.7);
            const h = Math.max(PX, Math.round(lv * 230 * w * flick / PX) * PX);
            const x = fx - n * PX / 2 + i * PX;
            g.fillStyle(0xd9480f, 1).fillRect(x, fy - h, PX, h);
            if (w > 0.35) g.fillStyle(0xf59f00, 1).fillRect(x, fy - Math.round(h * 0.7 / PX) * PX, PX, Math.round(h * 0.7 / PX) * PX);
            if (w > 0.6) g.fillStyle(0xffe066, 1).fillRect(x, fy - Math.round(h * 0.4 / PX) * PX, PX, Math.round(h * 0.4 / PX) * PX);
        }
    }

    // ----- meter api: bingkai kayu, isi bergradasi, segmen 25% -----
    const m = S.meterG, mx = px + 76, mw = pw - 116, my = py + ph - 90, mh = 28;
    m.clear();
    m.fillStyle(0x2a1c0e, 1).fillRect(mx - 5, my - 5, mw + 10, mh + 10);
    m.fillStyle(0x7a5230, 1).fillRect(mx - 3, my - 3, mw + 6, mh + 6);
    m.fillStyle(0x1c120a, 1).fillRect(mx, my, mw, mh);
    if (lv > 0.005) {
        const fw = Math.min(mw, Math.max(8, Math.round(mw * lv / 4) * 4));   // maju per 4 px (gaya pixel)
        const low = lv < 0.25, mid = lv < 0.5;
        const a = low ? 0.75 + 0.25 * Math.sin(S.t * 0.015) : 1;              // berdenyut saat kritis
        const c1 = low ? 0xc62828 : mid ? 0xe08a00 : 0xf59f00;
        const c2 = low ? 0xef5350 : mid ? 0xf2c94c : 0xffd54f;
        m.fillStyle(c1, a).fillRect(mx, my, fw, mh);
        m.fillStyle(c2, a).fillRect(mx, my, fw, Math.round(mh * 0.45));
        m.fillStyle(0xffffff, 0.35).fillRect(mx, my + 3, fw, 4);
    }
    m.lineStyle(3, 0x1c120a, 1);
    for (let i = 1; i < 4; i++) m.lineBetween(mx + mw * i / 4, my, mx + mw * i / 4, my + mh);

    // ikon api kecil di kiri bar
    const ix = mx - 30, iy = my + mh / 2, lit = !S.burnt && lv > 0.02;
    m.fillStyle(lit ? 0xd9480f : 0x666666, 1).fillRect(ix - 10, iy - 4, 20, 16);
    m.fillStyle(lit ? 0xd9480f : 0x666666, 1).fillRect(ix - 6, iy - 12, 12, 10);
    m.fillStyle(lit ? 0xf59f00 : 0x888888, 1).fillRect(ix - 5, iy, 10, 12);
    m.fillStyle(lit ? 0xffe066 : 0x999999, 1).fillRect(ix - 2, iy + 4, 4, 8);

    // sisa kesempatan: dua api kecil di kanan atas papan
    for (let i = 0; i < 2; i++) {
        const x = B.left + B.W - 135 + i * 44, y = B.top + 100, on = i < S.chances;
        m.fillStyle(on ? 0xd9480f : 0x777777, 1).fillRect(x - 9, y - 2, 18, 16);
        m.fillStyle(on ? 0xd9480f : 0x777777, 1).fillRect(x - 5, y - 12, 10, 12);
        m.fillStyle(on ? 0xf59f00 : 0x999999, 1).fillRect(x - 5, y + 2, 10, 12);
    }
};

        // api turun pelan; kalau habis -> S.onOut (diisi di langkah 4)
S.onOut = () => this.q2Out();
S.timer = this.time.addEvent({
    delay: 30, loop: true,
    callback: () => {
        S.t += 30;
        if (!S.paused && !S.over) {
            S.level = Math.max(0, S.level - Q.decay * 0.03);
            if (S.level <= 0) { S.over = true; if (S.onOut) S.onOut(); }
        }
        S.shown += (S.level - S.shown) * 0.12;                       // meluncur halus
        if (Math.round(S.t / 30) % 8 === 0) SFX.loop("fire", S.burnt ? 0 : S.shown / 100);   // derak api ikut besar-kecil
        if (Math.abs(S.level - S.shown) < 0.05) S.shown = S.level;
        S.draw();
    }
});
        S.draw();

        // ----- token translate (posisi dan pola sama dengan tenda 1) -----
        const tIcon = B.add(this.add.image(B.left + B.W - 90, B.top + B.H - 90, "translate"), 9);
        tIcon.setDisplaySize(48, 44).setInteractive({ useHandCursor: true });
        const tBal = B.add(this.add.text(tIcon.x - 36, tIcon.y, String(getTranslationTokenData().balance),
            { fontFamily: "Kronika", fontSize: "25px", color: "#806044" }).setOrigin(1, 0.5), 9);
        tIcon.on("pointerover", () => tIcon.setTint(0xe8e0d0));
        tIcon.on("pointerout", () => tIcon.clearTint());
        tIcon.on("pointerdown", () => {
            const tid = "camp2_" + S.qi;
            if (S.showTr) { S.showTr = false; if (S.applyTr) S.applyTr(); return; }
            if (!S.unlocked[tid] && isTranslationUnlocked(tid)) S.unlocked[tid] = true;   // sudah dibeli sebelumnya
            if (!S.unlocked[tid]) {
                if (!spendTranslationToken()) {
                    tIcon.setTint(0xff6b6b);
                    this.time.delayedCall(250, () => { if (tIcon.active) tIcon.clearTint(); });
                    return;
                }
                S.unlocked[tid] = true;
                unlockTranslation(tid);
                tBal.setText(String(getTranslationTokenData().balance));
            }
            S.showTr = true; if (S.applyTr) S.applyTr();
        });

                // tombol "?" (buka tutorial lagi)
        const hx = B.left + 70, hy = B.top + 70;
        const hg = B.add(this.add.graphics(), 9);
        hg.fillStyle(U.accent, 1).fillCircle(hx, hy, 30);
        hg.lineStyle(3, U.line, 1).strokeCircle(hx, hy, 30);
        B.add(this.add.text(hx, hy - 2, "?", font(38, "#250c0c")).setOrigin(0.5), 10);
        B.add(this.add.circle(hx, hy, 34, 0xffffff, 0.001).setInteractive({ useHandCursor: true }), 11)
            .on("pointerdown", () => {
                if (S.over || this.tutObjs) return;
                S.paused = true;
                this.q2Tutorial(() => { S.paused = false; }, null, 60);
            });

        // muncul perlahan, lalu quit dan fase pertama
        const base = objs.slice();
        base.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: base, alpha: 1, duration: 300 });
        this.addQuitButton(B, () => this.closeQuest());
        this.q2ShowPhase();
    }

    // Tampilan satu fase. Langkah 2 menambahkan kartu dan tali di akhir method ini.
    q2ShowPhase() {
        const S = this.q2;
        if (!S) return;
        S.clearDyn();
        S.showTr = false;
        const { B, D, Q, font } = S;

        // petunjuk (langkah 3 memakai teks ini untuk umpan balik)
        S.hint = D(this.add.text(B.left + 110, B.top + 725, "Pull each rope to the card that fits.", font(26, "#8b6b3d")));

        // ----- kartu -----
        this.makeLogTexture();
        const U = CAMP.ui, ph = Q.phases[S.qi];
        const cx = B.cx, yMain = B.top + 235, yIf = B.top + 425, yItem = B.top + 615;
        const ifCol = (typeof COND_COLORS !== "undefined" && COND_COLORS[0]) || U.text;
        const tr = [];                                   // semua teks terjemahan

        const card = (x, y, w, h, tone) => {
            const c = this.add.container(x, y);
            const g = this.add.graphics();
            g.fillStyle(U.shadow, 1).fillRoundedRect(-w / 2, -h / 2 + 8, w, h, 18);
            g.fillStyle(tone ?? U.slot, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 18);
            g.lineStyle(4, U.line, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
            c.add(g);
            return c;
        };

        // 3 kartu main clause (urutan diacak)
        S.mainCards = Phaser.Utils.Array.Shuffle(ph.mains.map((m) => ({ ...m }))).map((m, i) => {
    const x = cx + (i - 1) * 310;
    const c = D(card(x, yMain, 290, 140), 6);
    const t = this.add.text(0, -16, m.t, { ...font(25), wordWrap: { width: 255 }, align: "center" }).setOrigin(0.5);
    const t2 = this.add.text(0, 46, m.tr, { ...font(18, "#8b6b3d"), wordWrap: { width: 255 }, align: "center" }).setOrigin(0.5);
    const hole = this.add.circle(0, 70, 11, 0x3b2a16).setStrokeStyle(3, 0x5a3a1c);
    c.add([t, t2, hole]); tr.push(t2);
    return { c, x, y: yMain, w: 290, h: 140, data: m, hole };
});

        // kartu if-clause di tengah, menyimpan 2 kayu
        const ifW = 560, ifH = 140;
        const ifc = D(card(cx, yIf, ifW, ifH, 0xfff8e1), 7);
        const ifT = this.add.text(-ifW / 2 + 30, -20, ph.ifText, { ...font(28, ifCol), wordWrap: { width: 330 } }).setOrigin(0, 0.5);
        const ifTr = this.add.text(-ifW / 2 + 30, 38, ph.ifTr, { ...font(20, "#8b6b3d"), wordWrap: { width: 330 } }).setOrigin(0, 0.5);
        ifc.add([ifT, ifTr]); tr.push(ifTr);
        S.ifCard = { c: ifc, x: cx, y: yIf, w: ifW, h: ifH };
        S.logs = [-28, 26].map((dy) => D(this.add.image(cx + 175, yIf + dy, "camp_log").setScale(0), 8));
        S.anchors = { top: { x: cx, y: yIf - ifH / 2 }, bot: { x: cx, y: yIf + ifH / 2 } };   // pangkal tali (langkah 3)

        // 3 kartu item (urutan diacak)
        S.itemCards = Phaser.Utils.Array.Shuffle([...ph.items]).map((id, i) => {
    const x = cx + (i - 1.5) * 225;
    const c = D(card(x, yItem, 205, 140), 6);
    const img = this.add.image(0, -14, "camp_item_" + id);
    img.setScale(68 / Math.max(img.width, img.height));
    const t = this.add.text(0, 46, CAMP.items.find((o) => o.id === id).name, font(20)).setOrigin(0.5);
    const hole = this.add.circle(0, -70, 11, 0x3b2a16).setStrokeStyle(3, 0x5a3a1c);
    c.add([img, t, hole]);
    return { c, x, y: yItem, w: 205, h: 140, id, hole };
});

        S.applyTr = () => tr.forEach((t) => t.setVisible(S.showTr));
        S.applyTr();

        // animasi masuk: kartu jatuh bergantian, kayu muncul belakangan
        [...S.mainCards, S.ifCard, ...S.itemCards].forEach((k, i) => {
            const y = k.c.y;
            k.c.setAlpha(0).setY(y - 50);
            this.tweens.add({ targets: k.c, alpha: 1, y, duration: 450, delay: i * 80, ease: "Back.Out" });
        });
        S.logs.forEach((l, i) => this.tweens.add({ targets: l, scale: 1, duration: 350, delay: 650 + i * 120, ease: "Back.Out" }));
    
                // ----- tali: tarik dari pangkal ke kartu -----
        if (S.offInput) S.offInput();
        S.conn = { main: null, item: null };
        S.locked = false;
const ropeG = S.ropeG = D(this.add.graphics(), 8);
        const ropes = [];   // { from, to:{x,y} }
        const drawRopes = () => {
            ropeG.clear();
            ropes.forEach((r) => {
                ropeG.lineStyle(10, 0x5a3a1c, 1).lineBetween(r.from.x, r.from.y, r.to.x, r.to.y);
                ropeG.lineStyle(5, 0xc9a35e, 1).lineBetween(r.from.x, r.from.y, r.to.x, r.to.y);
            });
        };

        let drag = null;   // { kind, rope }
        const hitCard = (list, p) => list.find((k) => Math.abs(p.x - k.x) <= k.w / 2 && Math.abs(p.y - k.y) <= k.h / 2);

        const makeKnob = (kind, anchor, list, edgeY) => {
            const knob = D(this.add.circle(anchor.x, anchor.y, 16, 0xd7b98e).setStrokeStyle(4, 0x5a3a1c), 9);
            knob.setInteractive({ useHandCursor: true });
            knob.on("pointerover", () => { if (!S.locked && !S.conn[kind]) this.tweens.add({ targets: knob, scale: 1.2, duration: 100 }); });
            knob.on("pointerout", () => this.tweens.add({ targets: knob, scale: 1, duration: 100 }));
            knob.on("pointerdown", () => {
                if (S.locked || S.conn[kind]) return;
                SFX.play("pop");
                const rope = { from: anchor, to: { x: anchor.x, y: anchor.y } };
                ropes.push(rope);
                drag = { kind, rope, list, edgeY, knob };
            });
            return knob;
        };
        makeKnob("main", S.anchors.top, S.mainCards, -1);
        makeKnob("item", S.anchors.bot, S.itemCards, 1);

        const onMove = (p) => {
            if (!drag || this.q2 !== S) return;
            drag.rope.to.x = p.x; drag.rope.to.y = p.y;
            drawRopes();
        };
        const onUp = (p) => {
            if (!drag || this.q2 !== S) return;
            const d = drag; drag = null;
            const k = hitCard(d.list, p);
            if (!k || S.conn[d.kind]) {
                ropes.splice(ropes.indexOf(d.rope), 1);   // tali kembali
                drawRopes();
                return;
            }
            // tersambung ke tepi kartu yang menghadap kartu if
            d.rope.to = { x: k.x, y: k.y - d.edgeY * (k.h / 2) };
            S.conn[d.kind] = k;
            SFX.play("click");
            k.hole.setFillStyle(0xd7b98e);
            d.knob.disableInteractive();
            this.tweens.add({ targets: k.c, scale: 1.06, duration: 120, yoyo: true });
            drawRopes();
            if (S.conn.main && S.conn.item) this.q2Judge();
        };
        this.input.on("pointermove", onMove);
        this.input.on("pointerup", onUp);
        S.offInput = () => { this.input.off("pointermove", onMove); this.input.off("pointerup", onUp); S.offInput = null; };

    }

    q2Judge() {
    const S = this.q2;
    if (!S || S.locked) return;
    const Q = S.Q, ph = Q.phases[S.qi];
    S.locked = true;
    S.paused = true;
    if (S.offInput) S.offInput();

    const m = S.conn.main, it = S.conn.item;
    const okM = !!m.data.ok, okI = it.id === ph.answer;
    const bad = (okM ? 0 : 1) + (okI ? 0 : 1);
    const delta = (okM ? Q.gain : 0) + (okI ? Q.gain : 0) - (bad === 1 ? Q.hitOne : bad === 2 ? Q.hitBoth : 0);

    // umpan balik
    const msgs = [];
    if (!okM && m.data.why) msgs.push(m.data.why);
    if (!okI && ph.why[it.id]) msgs.push(ph.why[it.id]);
    SFX.play(bad === 0 ? "correct" : "wrong");
    if (bad === 0) S.hint.setText(ph.full).setColor("#09600d");
    else S.hint.setText(msgs.join(" ")).setColor("#b71c1c");
    S.hint.setWordWrapWidth(840);

    // warna kartu: hijau benar, merah salah
    const tint = (k, ok) => {
        const g = k.c.list[0];
        this.tweens.add({ targets: k.c, angle: { from: ok ? 0 : -3, to: ok ? 0 : 3 }, duration: 60, yoyo: true, repeat: ok ? 0 : 3, onComplete: () => k.c.setAngle(0) });
        this.questBurst(k.x, k.y, ok ? 0x6fcf97 : 0xe57373, ok ? 12 : 8);
    };
    tint(m, okM); tint(it, okI);

    // (tahap 2: kayu dilempar ke api; sementara api langsung berubah)
    this.time.delayedCall(900, () => {
        if (this.q2 !== S) return;
        this.q2AddFire(delta);
        this.time.delayedCall(1700, () => {
            if (this.q2 !== S || S.over) return;
            if (S.level >= 100) { S.over = true; this.q2Win(); return; }
if (S.level <= 0) { this.q2Out(); return; }
            S.qi = (S.qi + 1) % Q.phases.length;
            S.paused = false;
            this.q2ShowPhase();
        });
    });
}

// Api menyala penuh: popup "berhasil" dulu, baru quest ditutup
q2Win() {
    const S = this.q2;
    if (!S || S.winShown) return;
    S.winShown = true; S.over = true; S.locked = true; S.paused = true;
    SFX.play("fireLit");
    S.level = 100;
    if (S.offInput) S.offInput();
    const { B } = S;

    // percikan api naik dari api unggun
    for (let i = 0; i < 3; i++) {
        this.time.delayedCall(i * 250, () => {
            if (this.q2 !== S) return;
            this.questBurst(S.fx, S.fy - 80, [0xf59f00, 0xffe066, 0xd9480f][i], 14);
        });
    }

    // popup (gaya sama dengan "The fire went out!", warna hangat)
    const c = B.add(this.add.container(B.cx, B.cy), 20);
    const g = this.add.graphics();
    g.fillStyle(0x4a3516, 0.35).fillRoundedRect(-300, -85, 600, 190, 26);
    g.fillStyle(0xfff6e0, 1).fillRoundedRect(-300, -95, 600, 190, 26);
    g.lineStyle(5, 0xf59f00, 1).strokeRoundedRect(-300, -95, 600, 190, 26);
    // ikon api kecil
    const ic = this.add.graphics();
    ic.fillStyle(0xd9480f, 1).fillRect(-14, -18, 28, 30).fillRect(-8, -32, 16, 16);
    ic.fillStyle(0xf59f00, 1).fillRect(-9, -8, 18, 20);
    ic.fillStyle(0xffe066, 1).fillRect(-4, 0, 8, 12);
    ic.setPosition(-215, -30);
    const t1 = this.add.text(25, -35, "The fire is lit!", { fontFamily: "King", fontSize: "44px", color: "#d9480f" }).setOrigin(0.5);
    const t2 = this.add.text(0, 30, "Great job keeping it burning!", { fontFamily: "King", fontSize: "28px", color: "#8b6b3d" }).setOrigin(0.5);
    c.add([g, ic, t1, t2]);
    c.setScale(0.4).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 350, ease: "Back.Out" });
    this.tweens.add({ targets: ic, scale: 1.25, duration: 300, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });

    this.time.delayedCall(2600, () => {
        if (this.q2 !== S) return;
        this.tweens.add({ targets: c, alpha: 0, duration: 250, onComplete: () => this.q2Finish(true) });
    });
}

q2Finish(win) {
    const S = this.q2;
    if (!S || S.done) return;
    S.done = true; S.over = true;
    if (S.timer) S.timer.remove();
    if (S.offInput) S.offInput();
    this.closeQuest();
    this.q2 = null;
    const n = this.q2Tent || 2;
    this.q2Tent = null;
    // hadiah disimpan sekarang, animasinya ditunda (sama seperti tenda 1)
    this.queueCampReward(win ? "camp2" : "camp2fail");
    this.completeTent(n);
    this.time.delayedCall(450, () => this.runFx());
}

q2Out() {
    const S = this.q2;
    if (!S || S.outBusy || S.done) return;
    S.outBusy = true; S.over = true; S.locked = true; S.paused = true;
    if (S.offInput) S.offInput();
    S.chances--; S.burnt = true; S.level = 0;
    SFX.play("fireOut");
    const { B, Q } = S, more = S.chances > 0;

    // asap
    for (let i = 0; i < 10; i++) {
        const s = B.add(this.add.circle(S.fx + Phaser.Math.Between(-40, 40), S.fy - 10, Phaser.Math.Between(10, 18), 0x555555, 0.6), 6);
        this.tweens.add({
            targets: s, y: s.y - Phaser.Math.Between(100, 180), alpha: 0, scale: 2,
            duration: 1400, delay: i * 120, onComplete: () => s.destroy()
        });
    }

    // popup
    const c = B.add(this.add.container(B.cx, B.cy), 20);
    const g = this.add.graphics();
    g.fillStyle(0x4a3516, 0.35).fillRoundedRect(-280, -85, 560, 190, 26);
    g.fillStyle(0xfff1f1, 1).fillRoundedRect(-280, -95, 560, 190, 26);
    g.lineStyle(5, 0xe57373, 1).strokeRoundedRect(-280, -95, 560, 190, 26);
    const t1 = this.add.text(0, -35, "The fire went out!", { fontFamily: "King", fontSize: "44px", color: "#b71c1c" }).setOrigin(0.5);
    const t2 = this.add.text(0, 30, more ? "You have 1 more chance" : "You still earned XP",
        { fontFamily: "King", fontSize: "28px", color: "#8b6b3d" }).setOrigin(0.5);
    c.add([g, t1, t2]);
    c.setScale(0.4).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 350, ease: "Back.Out" });

    this.time.delayedCall(2300, () => {
        if (this.q2 !== S) return;
        if (!more) { this.q2Finish(false); return; }
        this.tweens.add({ targets: c, alpha: 0, duration: 250, onComplete: () => c.destroy() });
        // ulang dari awal
        S.level = Q.start; S.burnt = false; S.over = false; S.outBusy = false; S.paused = false; S.qi = 0;
        this.q2ShowPhase();
    });
}

    // Tambah (+) atau kurangi (-) api. Dipakai di langkah 3.
    q2AddFire(n) {
        const S = this.q2;
        if (!S || S.over) return;
        S.level = Phaser.Math.Clamp(S.level + n, 0, 100);
        SFX.play(n > 0 ? "fireUp" : "fizz");
        if (n > 0) this.questBurst(S.fx, S.fy - 60, 0xf59f00, 10);
        else this.tweens.add({ targets: S.fireG, alpha: 0.4, duration: 80, yoyo: true, repeat: 2 });
    }

        // Titik masuk: lanjut dari sesi terakhir, atau mulai dari awal
    begin() {
        const s = loadGameSave().session;
        const saved = (s && s.stage === "camp" && s.part === "explore") ? s : null;
        let R = null;
        // KHUSUS TES: langsung adegan hujan (tanpa menyimpan apa pun)
        if (CAMP.startFrom === 6) { this.devRain = true; this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0); this.stageRain(); return; }
        if (CAMP.startFrom) {
            const done = {};
            for (let i = 1; i < CAMP.startFrom; i++) done[i] = true;
            R = { tentDone: done, yudhisDone: true, partnerJoined: CAMP.startFrom > CAMP.explore.partnerWait.tent,
                  x: CAMP.tents[CAMP.startFrom - 1].x - 300, dev: true };
        } else if (saved) R = saved;
        else {
            // tidak ada sesi explore (misalnya dari tombol Continue): lanjut dari checkpoint camp terakhir
            const cp = loadGameSave().checkpoint;
            // phase "intro" = baru turun dari bus (selesai Bus, atau pilih checkpoint Arrival): mulai dari awal camp,
            // jangan lompat ke checkpoint camp terjauh yang pernah dicapai
            const fromBus = s && s.stage === "camp" && s.phase === "intro";
            if (!fromBus && cp && cp.stage === "camp" && (cp.cp ?? 0) >= CAMP.cpExplore && cp.camp && !(s && s.part === "forest")) R = cp.camp;
        }

        // adegan hujan (setelah tenda 5): refresh / Continue langsung ke sana
        if (!CAMP.startFrom) {
            const cs = s && s.stage === "camp" ? s : null;
            const cpCamp = loadGameSave().checkpoint?.camp;
            if (cs && (cs.part === "rainDone" || cs.phase === "rainDone")) { this.lastSnap = cpCamp; this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0); this.stageRain(true); return; }
            if (cs && cs.part === "rain") { this.lastSnap = cpCamp; this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0); this.stageRain(); return; }
            if (R && R.tentDone && R.tentDone[5]) { this.lastSnap = { ...R }; this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0); this.stageRain(!!R.rainDone); return; }
        }

        // refresh saat di hutan: lanjut dari hutan
        if (!R && s && s.stage === "camp" && s.part === "forest") {
            this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0);
            this.stageForest();
            return;
        }

        if (!R) { this.stageBus(); return; }
        this.resumeData = R;
        this.cameras.main.fadeIn(CAMP.fade, 0, 0, 0);
        this.startExplore();
    }

    // Jalankan fn setelah semua banner hadiah (XP, level up, poin) selesai
    whenFxDone(fn) {
        let called = false;
        const ev = this.time.addEvent({
            delay: 300, startAt: -1200, loop: true, callback: () => {
                if (called || this.fxBusy || this.fxQ.length) return;
                called = true;
                ev.remove(false);
                fn();
            }
        });
    }

    // ---------------------------------------------------------------
    // ADEGAN HUJAN : bumikemah mendung + hujan deras -> reda -> gambar asli
    // calm = true: langsung keadaan sudah reda (lanjut dari save)
    // ---------------------------------------------------------------
    stageRain(calm = false) {
        const R = CAMP.rain, cam = this.cameras.main;
        this.exploring = false;
        this.exploreReady = false;
        this.talking = true;
        cam.stopFollow();
        cam.setBounds(0, 0, CAMP.W, CAMP.H);
        cam.setScroll(0, 0);

        this.rainBg = this.bg("camp_bumikemah");
        SFX.playBgm(this, "rain");
        this.addSettings();
        if (calm) { this.rainEnd(true); return; }

        if (!this.devRain) saveGameSession("camp", { phase: "rain", part: "rain" });

        // mendung: gambar digelapkan + lapisan biru tua
        this.rainBg.setTint(R.tint);
        this.rainDark = this.add.rectangle(CAMP.W / 2, CAMP.H / 2, CAMP.W, CAMP.H, R.darkColor, R.darkAlpha).setDepth(5);
        this.rainFlash = this.add.rectangle(CAMP.W / 2, CAMP.H / 2, CAMP.W, CAMP.H, 0xffffff, 1).setDepth(15).setAlpha(0);

        // hujan deras
        const g = this.add.graphics().setDepth(10);
        this.rainFx = { g, drops: [], splashes: [], level: 1 };
        for (let i = 0; i < R.drops; i++) this.rainFx.drops.push(this.newRainDrop(true));
        SFX.stopLoop("drizzle", 300);
        SFX.loop("rain", 1);

        // kilat
        R.lightning.forEach((t) => this.time.delayedCall(t, () => this.rainLightning()));

        // dialog opsional saat hujan
        if (R.lines && R.lines.length) {
            this.time.delayedCall(1200, () => sayLines(this, R.lines.map((l) => ({
                name: l.who === "partner" ? this.partnerName : l.who === "dika" ? "Dika" : this.mcName,
                text: l.text, translation: l.translation, cond: l.cond
            })), null));
        }

        // reda: hujan menipis, mendung hilang, warna kembali normal
        this.time.delayedCall(R.stormMs, () => {
            if (!this.rainFx) return;
            const from = Phaser.Display.Color.IntegerToColor(R.tint), to = Phaser.Display.Color.IntegerToColor(0xffffff);
            this.tweens.addCounter({
                from: 0, to: 1, duration: R.clearMs, ease: "Sine.easeInOut",
                onUpdate: (tw) => {
                    const k = tw.getValue();
                    if (this.rainFx) this.rainFx.level = 1 - k;
                    SFX.loop("rain", 1 - k);   // suara hujan ikut mengecil
                    if (this.rainDark && this.rainDark.active) this.rainDark.setAlpha(R.darkAlpha * (1 - k));
                    const c = Phaser.Display.Color.Interpolate.ColorWithColor(from, to, 100, k * 100);
                    if (this.rainBg.active) this.rainBg.setTint(Phaser.Display.Color.GetColor(c.r, c.g, c.b));
                },
                onComplete: () => this.rainEnd(false)
            });
        });
    }

    newRainDrop(initial) {
        const R = CAMP.rain, pad = CAMP.H * R.wind;
        return {
            x: Phaser.Math.Between(-pad, CAMP.W),
            y: initial ? Phaser.Math.Between(-CAMP.H, CAMP.H) : Phaser.Math.Between(-200, -20),
            v: Phaser.Math.Between(R.speed[0], R.speed[1]),
            len: Phaser.Math.RND.pick([22, 28, 34]),
            land: Phaser.Math.Between(R.groundY[0], R.groundY[1])
        };
    }

    updateRain(delta) {
        const F = this.rainFx, R = CAMP.rain;
        if (!F || !F.g.active) return;
        const dt = delta / 1000, g = F.g;
        const active = Math.round(F.drops.length * F.level);
        g.clear();
        F.drops.forEach((d, i) => {
            d.y += d.v * dt;
            d.x += d.v * R.wind * dt;
            if (d.y >= d.land) {
                if (i < active) F.splashes.push({ x: d.x, y: d.land, t: 0 });
                Object.assign(d, this.newRainDrop(false));
            }
            if (i >= active) return;
            // garis hujan pixel: 3 potongan kecil miring
            for (let k = 0; k < 3; k++) {
                g.fillStyle(R.color, R.alpha).fillRect(Math.round(d.x + R.wind * d.len * k / 3), Math.round(d.y + d.len * k / 3), 3, Math.ceil(d.len / 3));
            }
        });
        for (let i = F.splashes.length - 1; i >= 0; i--) {
            const s = F.splashes[i];
            s.t += delta;
            if (s.t > 240) { F.splashes.splice(i, 1); continue; }
            const k = s.t / 240, o = Math.round(4 + k * 14), up = Math.round(k * 10);
            g.fillStyle(R.color, R.alpha * (1 - k));
            g.fillRect(s.x - o, s.y - up, 4, 4);
            g.fillRect(s.x + o, s.y - up, 4, 4);
        }
    }

    rainLightning() {
        if (!this.rainFx || !this.rainFlash || !this.rainFlash.active) return;
        const f = this.rainFlash;
        this.tweens.killTweensOf(f);
        f.setAlpha(0.75);
        this.tweens.add({ targets: f, alpha: 0, duration: 380, ease: "Quad.easeOut" });
        this.cameras.main.shake(200, 0.004);
        this.time.delayedCall(180, () => SFX.play("thunder"));
    }

    // Hujan selesai: efek dibuang, gambar asli terlihat, checkpoint disimpan
    rainEnd(instant) {
        SFX.stopLoop("rain", instant ? 200 : 900);
        if (this.rainFx) { this.rainFx.g.destroy(); this.rainFx = null; }
        if (this.rainDark && this.rainDark.active) this.rainDark.destroy();
        if (this.rainFlash && this.rainFlash.active) this.rainFlash.destroy();
        if (this.rainBg && this.rainBg.active) this.rainBg.clearTint();
        if (!this.devRain) {   // mode tes tidak menyimpan apa pun
            saveGameSession("camp", { phase: "rainDone", part: "rainDone" });
            try {
                saveCheckpointMax("camp", CAMP.rain.cp, {
                    character: this.mcName,
                    camp: { ...(this.lastSnap || loadGameSave().checkpoint?.camp || {}), rainDone: true }
                });
            } catch (e) { console.error("checkpoint hujan gagal:", e); }
        }
        this.talking = false;
        // papan Chapter 1 Complete
        this.time.delayedCall(instant ? CAMP.complete.delayContinue : CAMP.complete.delayAfterRain, () => this.showChapterComplete());
        // tetes air kecil yang masih jatuh dari daun (hanya saat baru reda)
        if (!instant) {
            for (let i = 0; i < 10; i++) {
                this.time.delayedCall(i * 260, () => {
                    const d = this.add.rectangle(Phaser.Math.Between(80, CAMP.W - 80), Phaser.Math.Between(0, 300), 4, 10, CAMP.rain.color, 0.8).setDepth(10);
                    this.time.delayedCall(700, () => SFX.play("drip"));
                    this.tweens.add({ targets: d, y: d.y + Phaser.Math.Between(300, 600), alpha: 0, duration: 900, ease: "Quad.easeIn", onComplete: () => d.destroy() });
                });
            }
        }
        // (adegan berikutnya menyusul)
    }

    // ---------------------------------------------------------------
    // PAPAN "CHAPTER 1 COMPLETE": papan + pita judul + gambar completed.png (memantul) + Back to Menu
    // ---------------------------------------------------------------
    showChapterComplete() {
        if (this.completeObjs) return;
        const C = CAMP.complete, cx = CAMP.W / 2, cy = CAMP.H / 2;
        const W = C.w, H = C.h, left = cx - W / 2, top = cy - H / 2, right = cx + W / 2, bottom = cy + H / 2;
        const objs = this.completeObjs = [];
        const add = (o, d = 0) => { o.setScrollFactor(0).setDepth(2000 + d); objs.push(o); return o; };
        this.talking = true;

        const overlay = add(this.add.rectangle(cx, cy, CAMP.W, CAMP.H, 0x000000, 1).setAlpha(0).setInteractive(), 0);
        const items = [];   // ikut turun bersama papan
        const put = (o, d) => { add(o, d); items.push(o); return o; };

        // papan 9 potongan (sama dengan papan materi dan menu)
        const keys = ["board_upperleft", "board_middleup", "board_upperright", "board_middleleft", "board_middle",
            "board_middleright", "board_lowerleft", "board_middledown", "board_lowerright"];
        if (keys.every((k) => this.textures.exists(k))) {
            const s = C.corner, mw = W - s * 2, mh = H - s * 2;
            const x1 = left + s / 2, x3 = right - s / 2, y1 = top + s / 2, y3 = bottom - s / 2;
            const pc = (k, x, y, w, h) => put(this.add.image(x, y, k).setDisplaySize(w, h), 1);
            pc("board_upperleft", x1, y1, s, s);   pc("board_middleup", cx, y1, mw, s);   pc("board_upperright", x3, y1, s, s);
            pc("board_middleleft", x1, cy, s, mh); pc("board_middle", cx, cy, mw, mh);    pc("board_middleright", x3, cy, s, mh);
            pc("board_lowerleft", x1, y3, s, s);   pc("board_middledown", cx, y3, mw, s); pc("board_lowerright", x3, y3, s, s);
        } else {
            const g = put(this.add.graphics(), 1);
            g.fillStyle(0xf5e6c8, 1).fillRoundedRect(left, top, W, H, 24);
            g.lineStyle(5, 0x8d6e63, 1).strokeRoundedRect(left, top, W, H, 24);
        }

        // pita judul "Chapter 1"
        const title = put(this.add.text(cx - 5, top + 27, C.title, { fontFamily: "Kronika", fontSize: "38px", color: "#4D1A13" }).setOrigin(0.5), 4);
        if (["headlineLeft", "headlineMiddle", "headlineRight"].every((k) => this.textures.exists(k))) {
            const sw = 512 * 0.3, hh = 392 * 0.3, midW = Math.max(120, title.width + 40);
            const sx = cx - (sw * 2 + midW) / 2, hy = top + 38;
            // sisi kiri/kanan digeser sedikit ke tengah (sama seperti pita papan quest) supaya tidak ada celah
            const ovL = CAMP.ui.headOvL ?? 14, ovR = CAMP.ui.headOvR ?? 0;
            put(this.add.image(sx + sw / 2 + ovL, hy, "headlineLeft").setDisplaySize(sw, hh), 3.2);
            put(this.add.image(sx + sw + midW / 2, hy, "headlineMiddle").setDisplaySize(midW, hh), 3);
            put(this.add.image(sx + sw + midW + sw / 2 - ovR, hy, "headlineRight").setDisplaySize(sw, hh), 3.2);
        }

        // gambar "Complete": muncul membesar, lalu memantul terus seperti tulisan Level Up
        let img;
        if (this.textures.exists("ui_completed")) {
            img = put(this.add.image(cx, top + H * C.imgY, "ui_completed"), 5);
            img.setScale(C.imgW / img.width);
        } else {
            img = put(this.add.text(cx, top + H * C.imgY, "COMPLETE!", { fontFamily: "Kronika", fontSize: "64px", color: "#d9480f" }).setOrigin(0.5), 5);
        }
        const base = img.scaleX;

        // tombol Back to Menu (3 potongan, sama dengan menu home)
        const by = bottom - 105, bh = 84, bw = 360;
        const pieces = [];
        if (["btn_left", "btn_middle", "btn_right"].every((k) => this.textures.exists(k))) {
            const L = this.textures.get("btn_left").getSourceImage(), Rr = this.textures.get("btn_right").getSourceImage();
            const lw = L.width * (bh / L.height), rw = Rr.width * (bh / Rr.height), mw = bw - lw - rw;
            pieces.push(put(this.add.image(cx - bw / 2 + lw / 2, by, "btn_left").setDisplaySize(lw, bh), 5));
            pieces.push(put(this.add.image(cx - bw / 2 + lw + mw / 2, by, "btn_middle").setDisplaySize(mw, bh), 5));
            pieces.push(put(this.add.image(cx + bw / 2 - rw / 2, by, "btn_right").setDisplaySize(rw, bh), 5));
        } else {
            const g = put(this.add.graphics(), 5);
            g.fillStyle(0xd7b98e, 1).fillRoundedRect(cx - bw / 2, by - bh / 2, bw, bh, 16);
            pieces.push(g);
        }
        const label = put(this.add.text(cx, by, "Back to Menu", { fontFamily: "Kronika", fontSize: "32px", color: "#4D1A13" }).setOrigin(0.5), 6);
        const hit = put(this.add.zone(cx, by, bw, bh).setInteractive({ useHandCursor: true }), 7);
        let leaving = false, ready = false;
        hit.on("pointerdown", () => { if (!ready) return; pieces.forEach((o) => o.setTint && o.setTint(0xcccccc)); label.setY(by + 3); });
        hit.on("pointerout", () => { pieces.forEach((o) => o.clearTint && o.clearTint()); label.setY(by); });
        hit.on("pointerup", () => {
            if (!ready || leaving) return;
            leaving = true;
            SFX.play("confirm");
            SFX.stopAllLoops(400);
            clearGameSession();      // checkpoint tetap ada: Continue membuka papan ini lagi
            this.cameras.main.fadeOut(500);
            this.cameras.main.once("camerafadeoutcomplete", () => this.scene.start("Lobby"));
        });

        // kerlip di sekitar gambar
        for (let i = 0; i < 16; i++) {
            const col = [0xffd54f, 0xffffff, 0xb497e8, 0xf59f00][i % 4];
            const sp = add(this.add.circle(0, 0, Phaser.Math.Between(3, 6), col).setAlpha(0), 6);
            const loop = () => {
                if (!sp.active) return;
                sp.setPosition(Phaser.Math.Between(left + 80, right - 80), Phaser.Math.Between(top + 110, top + H * C.imgY + 70)).setAlpha(1).setScale(1);
                this.tweens.add({ targets: sp, y: sp.y - Phaser.Math.Between(20, 50), alpha: 0, scale: 0.2, duration: Phaser.Math.Between(900, 1500), onComplete: loop });
            };
            this.time.delayedCall(900 + i * 90, loop);
        }

        // masuk: layar meredup, papan turun dari atas, gambar muncul memantul
        const DROP = 1100;
        items.forEach((o) => { o.y -= DROP; });
        img.setScale(0);
        SFX.play("boardDrop");
        this.tweens.add({ targets: overlay, alpha: 0.45, duration: 400 });
        this.tweens.add({
            targets: items, y: "+=" + DROP, duration: 650, ease: "Back.Out",
            onComplete: () => {
                SFX.play("levelUp");
                this.tweens.add({
                    targets: img, scale: base, duration: 500, ease: "Back.Out",
                    onComplete: () => {
                        ready = true;
                        this.tweens.add({ targets: img, scale: base * 1.08, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut" });
                    }
                });
            }
        });
    }

    // Terapkan data sesi ke dunia explore, lalu mulai menyimpan otomatis
    applyResume() {
        const R = this.resumeData;
        if (R) {
                        this.tutSeen2 = !!R.tutSeen2;
            this.tentDone = { ...(R.tentDone || {}) };
            this.yudhisDone = !!R.yudhisDone;
            if (R.x) {
                this.player.x = R.x;
                this.cameras.main.centerOn(R.x, CAMP.H / 2);
            }
            this.refreshTentBadges();
            // partner sudah dijemput (atau tenda tempatnya menunggu sudah selesai): langsung di belakang MC
            if (R.partnerJoined || this.tentDone[CAMP.explore.partnerWait.tent]) this.joinPartner(true);
            // barang yang sedang dibawa
            if (R.carried && CAMP.items.some((it) => it.id === R.carried)) this.setCarried(R.carried);
        }
        this.exploreReady = true;
        this.saveCamp();
        this.time.addEvent({ delay: 2000, loop: true, callback: () => this.saveCamp() });   // simpan posisi berkala
        if (!(R && R.dev)) this.saveCampCheckpoint(CAMP.cpExplore);   // CP6: turun bus dan briefing tidak diulang lagi

        // KHUSUS TES: langsung buka quest tenda startFrom
        if (R && R.dev && CAMP.devOpenQuest) this.time.delayedCall(600, () => {
            const n = CAMP.startFrom;
            if (n === 1) this.startQuest1();
            else if (n === 3) this.startQuest3();           // tanpa dialog Siska
            else if (n === 4) this.tent4PickUp();
            else if (n === 5) { this.setCarried("tali"); this.startQuest5(); }   // langsung mini game
            else { this.q2Tent = n; this.startQuest2(); }
        });
    }

    // Data explore yang dipakai untuk melanjutkan (sesi dan checkpoint memakai bentuk yang sama)
    campSnapshot() {
        return {
            part: "explore",
            tentDone: { ...this.tentDone },
            yudhisDone: !!this.yudhisDone,
            partnerJoined: !!this.partnerJoined,
            tutSeen2: !!this.tutSeen2,
            carried: this.carried || null,
            x: Math.round(this.player.x)
        };
    }

    // Checkpoint permanen camp. Hanya naik (CP lebih kecil diabaikan oleh saveCheckpointMax).
    // saveCheckpointMax (main.js) juga menyimpan salinannya di save.checkpointHistory untuk fitur pilih checkpoint nanti.
    saveCampCheckpoint(cp) {
        if (!this.exploreReady || !this.player || this.resumeData?.dev) return;
        const snap = this.campSnapshot();
        try {
            saveCheckpointMax("camp", cp, { character: this.mcName, camp: snap });
        } catch (e) { console.error("checkpoint camp gagal:", e); }
    }

    // CP yang seharusnya sudah tercapai untuk keadaan sekarang (dipakai peringatan menu home)
    campExpectedCp() {
        if (!this.exploring) return CAMP.cpExplore;
        const done = Object.keys(this.tentDone || {}).filter((k) => this.tentDone[k]).length;
        return CAMP.cpTentBase + done || CAMP.cpExplore;
    }

    saveCamp() {
        if (this.leavingToMenu) return;   // sedang kembali ke menu: jangan simpan sesi lagi
        if (!this.exploreReady || !this.player || !this.player.active) return;
        // phase "explore" disamakan dengan CHECKPOINT_START di rumah.js, supaya Continue tidak menimpa sesi ini
        saveGameSession("camp", { phase: "explore", ...this.campSnapshot() });
    }

        // Tekstur kayu pixel (dilempar ke api di langkah 3)
    makeLogTexture() {
        if (this.textures.exists("camp_log")) return;
        const PX = 6, pal = { o: 0x3b2410, b: 0x7a5230, h: 0x9a6b3d, e: 0xd9b27a };
        const map = [
            "..oooooooooo..",
            ".obhhhhhhhhbeo",
            "obbbbbbbbbbbeo",
            "obbbbbbbbbbbeo",
            ".obbbbbbbbbbeo",
            "..oooooooooo.."
        ];
        const g = this.make.graphics({ x: 0, y: 0, add: false });
        map.forEach((row, y) => [...row].forEach((c, x) => {
            if (c !== ".") g.fillStyle(pal[c], 1).fillRect(x * PX, y * PX, PX, PX);
        }));
        g.generateTexture("camp_log", 14 * PX, 6 * PX);
        g.destroy();
    }

    closeQuest() {
        SFX.stopLoop("fire", 400);
                if (this.q2) { if (this.q2.timer) this.q2.timer.remove(false); this.q2 = null; }
        if (this.q5) {
            (this.q5.evs || []).forEach((ev) => ev.remove(false));
            (this.q5.lineObjs || []).forEach((o) => { if (o.active) o.destroy(); });
            this.q5 = null;
        }
        if (this.q3) { this.q3RemoveInput(); this.q3 = null; }
        (this.qObjs || []).forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
        this.qObjs = null;
        this.talking = false;
    }

    // Pengurangan poin (tidak pernah di bawah 0). Sementara tampil sebagai banner krem.
    // Hitung penalti diam-diam, dipotong setelah quest selesai
penalty(n) {
    this.pendingPenalty = (this.pendingPenalty || 0) + n;
}

// Dipanggil sekali di akhir quest
applyPenalty(failedCount = 1, title) {
    const n = this.pendingPenalty || 0;
    this.pendingPenalty = 0;
    if (n <= 0) return 0;
    const have = loadPlayer().points || 0, d = Math.min(n, have);
    if (d <= 0) return 0;
    addPoints(-d);
    this.fxQ.push({ type: "deduct", label: "-" + d, from: have, to: have - d, wrong: failedCount, title });
    return d;
}

    // Hadiah quest (XP + poin) lewat computeReward milikmu
    giveCampReward(kind, wrong = 0) {
    this.queueCampReward(kind, wrong);
    this.runFx();
}

    // Hitung + simpan hadiah sekarang, banner masuk antrean (jalankan dengan runFx)
    // Hasil: true kalau hadiah benar-benar diberikan
    queueCampReward(kind, wrong = 0) {
    if (!REWARD.quests[kind] && CAMP.rewardFallback[kind]) {
        console.warn("REWARD.quests." + kind + " belum ada di chat.js, memakai cadangan dari camp.js");
        REWARD.quests[kind] = { ...CAMP.rewardFallback[kind] };
    }
    let evs = null;
    try { evs = computeReward([kind], wrong); } catch (e) { console.error("reward gagal:", e); }
    this.fxQ = this.fxQ.concat(evs || []);
    return !!(evs && evs.length);
}

    coinPopup(x, y, value, size = 28) {
    SFX.play("coin");
const c = this.add.container(x, y).setDepth(5000).setScrollFactor(0).setAlpha(0).setScale(0.4);
    const k = size / 28;   // ikon dan jarak ikut membesar
    const t = this.add.text(0, 0, "+" + value, {
        fontFamily: "King", fontSize: size + "px", color: "#ffd54f", stroke: "#6d4c00", strokeThickness: Math.round(4 * k)
    }).setOrigin(0, 0.5);
    const hasIcon = this.textures.exists("point");
    const total = (hasIcon ? 42 * k : 0) + t.width;
    if (hasIcon) {
        const ic = this.add.image(-total / 2 + 17 * k, 0, "point");
        ic.setScale(34 * k / Math.max(ic.width, ic.height));
        c.add(ic);
    }
    t.setPosition(-total / 2 + (hasIcon ? 42 * k : 0), 0);
    c.add(t);
    this.tweens.add({ targets: c, alpha: 1, scale: 1, duration: 260, ease: "Back.Out" });
    this.tweens.add({ targets: c, y: y - 80, duration: 1500, ease: "Sine.easeOut" });
    this.tweens.add({ targets: c, alpha: 0, delay: 1100, duration: 450, onComplete: () => c.destroy() });
}

questBurst(x, y, color, n = 12) {
    for (let i = 0; i < n; i++) {
        const a = (Math.PI * 2 * i) / n + Math.random() * 0.4;
        const d = Phaser.Math.Between(50, 110);
        const s = this.add.circle(x, y, Phaser.Math.Between(4, 8), i % 3 === 0 ? 0xffffff : color)
            .setScrollFactor(0).setDepth(5000);
        this.tweens.add({
            targets: s, x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, alpha: 0, scale: 0.2,
            duration: Phaser.Math.Between(400, 700), ease: "Cubic.easeOut", onComplete: () => s.destroy()
        });
    }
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

xpBanner(ev, done) {
    const U = REWARD.ui, F = "King", W = 560, H = 146, trackX = 120, trackW = W - trackX - 30, trackY = 60, trackH = 26;
    const c = this.add.container(U.x - W / 2, -H - 30).setDepth(5000).setScrollFactor(0);

    const bg = this.add.graphics();
    bg.fillStyle(U.lavBg, 1).fillRoundedRect(0, 0, W, H, 24);
    bg.lineStyle(4, U.lavLine, 1).strokeRoundedRect(0, 0, W, H, 24);
    bg.fillStyle(U.lav, 1).fillCircle(62, H / 2, 38);
    bg.lineStyle(3, 0xffffff, 0.9).strokeCircle(62, H / 2, 38);

    const lvT = this.add.text(62, H / 2, ev.level, { fontFamily: F, fontSize: "26px", color: "#ffffff" }).setOrigin(0.5);

    let xpMark;
    if (this.textures.exists("xp_icon")) {
        xpMark = this.add.image(trackX, 23, "xp_icon").setOrigin(0, 0);
        xpMark.setScale(U.xpIconH / xpMark.height);
    } else {
        xpMark = this.add.text(trackX, 16, "XP", { fontFamily: F, fontSize: "28px", color: U.lavDark });
    }
    const lab = this.add.text(W - 30, 16, ev.label, { fontFamily: F, fontSize: "28px", color: U.lavDark }).setOrigin(1, 0);
    const track = this.add.graphics();
    track.fillStyle(U.lavTrack, 1).fillRoundedRect(trackX, trackY, trackW, trackH, 13);
    const fill = this.add.graphics();
    const val = this.add.text(trackX, trackY + trackH + 10, "", { fontFamily: F, fontSize: "18px", color: U.lavDark });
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
    const U = REWARD.ui, F = "King", isDeduct = ev.type === "deduct";
    const W = 560, H = 112;
    const col = isDeduct ? U.red : U.gold;
    const main = isDeduct ? U.redMain : U.goldMain;
    const c = this.add.container(U.x - W / 2, -H - 30).setDepth(5000).setScrollFactor(0);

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

    const small = isDeduct ? (ev.title || "Failed question") + (ev.wrong > 1 ? " x" + ev.wrong : "") : "Points";
    const smallT = this.add.text(126, 16, small, { fontFamily: F, fontSize: "24px", color: col });
    const num = this.add.text(126, 46, String(ev.from), { fontFamily: "Kronika", fontSize: "34px", color: col });
    c.add([smallT, num]);

    const delta = this.add.text(0, 0, ev.label, { fontFamily: F, fontSize: "28px", color: col }).setOrigin(0.5);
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

levelPopup(ev, done) {
    SFX.play("levelUp");
    SFX.duck(true);
    this.talking = true;
    if (this.touch) this.touch.left = this.touch.right = false;

    const U = REWARD.ui, BX = U.box, ink = CAMP.ui.text;
    const rw = ev.reward || {};
    const rewards = [];
    if (rw.points) rewards.push({ boxKey: "box_point", icon: "point", text: "+" + rw.points, alt: "P", scale: 1 });
    if (rw.xp) rewards.push({ boxKey: "box_xp", icon: "xp_icon", text: "+" + rw.xp, alt: "XP", scale: 1.1 });

    let boxH = BX.w * 0.9;
    if (rewards.length && this.textures.exists(rewards[0].boxKey)) {
        const s = this.textures.get(rewards[0].boxKey).getSourceImage();
        boxH = BX.w * (s.height / s.width);
    }

    const W = 640;
const H = Math.round(420 + (rewards.length ? boxH + 24 : 0) + (rw.illu ? 70 : 0));
    const objs = [];
    const B = this.buildBoard(objs, "Level Up!", W, H, 0);
    const base = objs.slice();
    base.forEach((o) => o.setAlpha(0));
    this.tweens.add({ targets: base, alpha: 1, duration: 350 });

    let y = B.top + 150;
    const lvl = B.add(this.add.text(B.cx, y, "LEVEL " + ev.level, {
        fontFamily: "Karmatic", fontSize: "70px", color: U.lavDark
    }).setOrigin(0.5), 5);
    y += 65;
    B.add(this.add.text(B.cx, y, "You reached a new level!", {
        fontFamily: "Kronika", fontSize: "26px", color: ink
    }).setOrigin(0.5, 0), 5);
    y += 60;

    // box reward
    if (rewards.length) {
        const totalW = rewards.length * BX.w + (rewards.length - 1) * BX.gap;
        const x0 = B.cx - totalW / 2;
        rewards.forEach((r, i) => {
            const bx = x0 + i * (BX.w + BX.gap), cx = bx + BX.w / 2, cy = y + boxH / 2;
            if (this.textures.exists(r.boxKey)) {
                B.add(this.add.image(bx, y, r.boxKey).setOrigin(0, 0).setDisplaySize(BX.w, boxH), 5);
            } else {
                const g = B.add(this.add.graphics(), 5);
                g.fillStyle(0xfff3cf, 1).fillRoundedRect(bx, y, BX.w, boxH, 20);
                g.lineStyle(4, 0xe0b24a, 1).strokeRoundedRect(bx, y, BX.w, boxH, 20);
            }
            if (this.textures.exists(r.icon)) {
                const ic = B.add(this.add.image(cx, cy + BX.iconDy, r.icon), 6);
                ic.setScale((BX.iconSize / Math.max(ic.width, ic.height)) * r.scale);
            } else {
                B.add(this.add.text(cx, cy + BX.iconDy, r.alt, { fontFamily: "Kronika", fontSize: "40px", color: U.lavDark }).setOrigin(0.5), 6);
            }
            B.add(this.add.text(cx, cy + BX.textDy, r.text, { fontFamily: "Kronika", fontSize: BX.textSize + "px", color: ink }).setOrigin(0.5), 6);
        });
        y += boxH + 24;
    }

    // ilustrasi (Lv 3 dan 5): sementara tulisan
    if (rw.illu) {
        B.add(this.add.text(B.cx, y, "ILLUSTRATION UNLOCKED!", {
            fontFamily: "Kronika", fontSize: "30px", color: U.lavDark
        }).setOrigin(0.5, 0), 5);
    }

    // kerlip
    const sparks = [];
    for (let i = 0; i < 18; i++) {
        const col = [0xb497e8, 0xffd54f, 0xffffff, 0xd1c4e9][i % 4];
        const s = B.add(this.add.circle(0, 0, Phaser.Math.Between(3, 6), col).setAlpha(0), 7);
        sparks.push(s);
        const loop = () => {
            if (!s.active) return;
            s.setPosition(Phaser.Math.Between(B.left + 80, B.left + W - 80), Phaser.Math.Between(B.top + 120, B.top + 230)).setAlpha(1).setScale(1);
            this.tweens.add({
                targets: s, y: s.y - Phaser.Math.Between(20, 50), alpha: 0, scale: 0.2,
                duration: Phaser.Math.Between(900, 1500), onComplete: loop
            });
        };
        this.time.delayedCall(600 + i * 90, loop);
    }

    // tombol Done
    let closed = false;
    const close = () => {
        if (closed) return;
        closed = true;
        SFX.play("confirm");
        this.tweens.killTweensOf(lvl);
        sparks.forEach((s) => this.tweens.killTweensOf(s));
        this.tweens.add({
            targets: objs, alpha: 0, duration: 250,
            onComplete: () => {
                objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
                this.talking = false;
                SFX.duck(false);
                done();
            }
        });
    };

    const dy = B.top + B.H - 90;
    if (this.textures.exists("done_normal")) {
        const dImg = B.add(this.add.image(B.cx, dy, "done_normal").setScale(U.doneScale), 8);
        dImg.setInteractive({ useHandCursor: true });
        const sc = dImg.scaleX;
        dImg.on("pointerover", () => this.tweens.add({ targets: dImg, scale: sc * 1.06, duration: 90 }));
        dImg.on("pointerout", () => { dImg.setTexture("done_normal"); this.tweens.add({ targets: dImg, scale: sc, duration: 90 }); });
        dImg.on("pointerdown", () => {
            if (this.textures.exists("done_pressed")) dImg.setTexture("done_pressed");
            this.tweens.add({ targets: dImg, scale: sc * 0.93, duration: 90 });
        });
        dImg.on("pointerup", () => { dImg.setTexture("done_normal"); close(); });
    } else {
        const btn = B.add(this.campButton(B.cx, dy, "Done"), 9);
        btn.hit.on("pointerdown", close);
    }

    this.tweens.add({ targets: lvl, scale: 1.1, duration: 900, yoyo: true, repeat: -1, ease: "Sine.easeInOut", delay: 500 });
}

    // Tutorial tenda 2 (Bahasa Indonesia). onDone = tombol "Mengerti"; onQuit = tombol quit (default: sama dengan onDone)
    q2Tutorial(onDone, onQuit, dz = 0) {
        const U = CAMP.ui;
        const font = (size, color) => ({ fontFamily: "King", fontSize: size + "px", color: color || U.text });
        const objs = this.tutObjs = [];
        const B = this.buildBoard(objs, "Cara Bermain", 1000, 760, -220, dz);
        let demo = null, closing = false;

        const close = (cb) => {
            if (closing) return;
            closing = true;
            if (demo) demo.stop();
            this.tweens.add({
                targets: objs, alpha: 0, duration: 200,
                onComplete: () => {
                    objs.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
                    if (this.tutObjs === objs) this.tutObjs = null;
                    if (cb) cb();
                }
            });
        };

        // ----- teks langkah (kiri) -----
        const tx = B.left + 90, tw = 460;
        let y = B.top + 130;
        [
            "1. Baca kalimat di kartu tengah. Itu awal kalimatnya (if-clause).",
            "2. Tarik tali atas ke kartu lanjutan kalimat yang paling cocok.",
            "3. Tarik tali bawah ke barang yang dipakai."
        ].forEach((s) => {
            const t = B.add(this.add.text(tx, y, s, { ...font(26), wordWrap: { width: tw } }), 5);
            y += t.height + 18;
        });
        B.add(this.add.text(tx, y + 6, "Jawaban benar melempar kayu ke api. Jawaban salah membuat api mengecil. Kalau api padam, quest berhenti.",
            { ...font(22, "#8b6b3d"), wordWrap: { width: tw } }), 5);

        // ----- animasi contoh (kanan) -----
        const dx = B.left + 770;
        const ys = { top: B.top + 230, mid: B.top + 400, bot: B.top + 570 };
        const g = B.add(this.add.graphics(), 5);
        const card = (cy, w, h, label, tone) => {
            g.fillStyle(U.shadow, 1).fillRoundedRect(dx - w / 2, cy - h / 2 + 6, w, h, 14);
            g.fillStyle(tone, 1).fillRoundedRect(dx - w / 2, cy - h / 2, w, h, 14);
            g.lineStyle(3, U.line, 1).strokeRoundedRect(dx - w / 2, cy - h / 2, w, h, 14);
            B.add(this.add.text(dx, cy, label, font(21)).setOrigin(0.5), 6);
        };
        card(ys.top, 220, 70, "Lanjutan kalimat", U.slot);
        card(ys.mid, 240, 80, "Awal kalimat", 0xfff8e1);
        card(ys.bot, 220, 70, "Barang", U.slot);

        const rg = B.add(this.add.graphics(), 6);
        const hd = B.add(this.add.circle(0, 0, 14, 0xfff6e0).setStrokeStyle(4, 0x6b4f2a), 7).setVisible(false);
        const A1 = { x: dx, y: ys.mid - 40 }, T1 = { x: dx, y: ys.top + 35 };
        const A2 = { x: dx, y: ys.mid + 40 }, T2 = { x: dx, y: ys.bot - 35 };
        const ease = (x) => x * x * (3 - 2 * x);
        const seg = (a, b, p) => {
            if (p <= 0) return null;
            const x = a.x + (b.x - a.x) * p, yy = a.y + (b.y - a.y) * p;
            rg.lineStyle(6, 0x8a5a2b, 1).lineBetween(a.x, a.y, x, yy);
            return { x, y: yy };
        };
        const upd = (t) => {
            let pt = 0, pb = 0;
            if (t >= 0.12 && t < 0.4) pt = ease((t - 0.12) / 0.28);
            else if (t >= 0.4 && t < 0.55) pt = 1;
            else if (t >= 0.55 && t < 0.65) pt = 1 - ease((t - 0.55) / 0.1);
            if (t >= 0.65 && t < 0.88) pb = ease((t - 0.65) / 0.23);
            else if (t >= 0.88 && t < 0.97) pb = 1;
            else if (t >= 0.97) pb = 1 - ease((t - 0.97) / 0.03);
            rg.clear();
            if (pt >= 1) rg.lineStyle(5, 0x5cc062, 1).strokeRoundedRect(dx - 110, ys.top - 35, 220, 70, 14);
            if (pb >= 1) rg.lineStyle(5, 0x5cc062, 1).strokeRoundedRect(dx - 110, ys.bot - 35, 220, 70, 14);
            const e = seg(A1, T1, pt) || seg(A2, T2, pb);
            if (e) hd.setPosition(e.x, e.y).setVisible(true); else hd.setVisible(false);
        };
        demo = this.tweens.addCounter({
            from: 0, to: 1, duration: 4200, repeat: -1,
            onUpdate: (tw2) => { if (rg.active) upd(tw2.getValue()); }
        });

        // ----- tombol -----
        const btn = B.add(this.campButton(B.left + 320, B.top + B.H - 115, "Mengerti", { minW: 260 }), 6);
        btn.hit.on("pointerdown", () => close(onDone));
        this.addQuitButton(B, () => close(onQuit || onDone));

        objs.forEach((o) => o.setAlpha(0));
        this.tweens.add({ targets: objs, alpha: 1, duration: 300 });
    }

    // Tombol dari 3 potongan aset; lebar menyesuaikan teks, teks rata tengah
    campButton(x, y, label, opts = {}) {
        const H = opts.h || 76, size = opts.size || 34;
        const sc = H / 280, sideW = 360 * sc;
        const c = this.add.container(x, y);
        const L = this.add.image(0, 0, "btn_normal_left").setOrigin(0, 0.5).setScale(sc);
        const M = this.add.image(0, 0, "btn_normal_middle").setOrigin(0, 0.5);
        const R = this.add.image(0, 0, "btn_normal_right").setOrigin(0, 0.5).setScale(sc);
        const t = this.add.text(0, -2, label, { fontFamily: "King", fontSize: size + "px", color: "#4a3516" }).setOrigin(0.5);
const hit = this.add.rectangle(0, 0, 400, H, 0xffffff, 0.001).setInteractive({ useHandCursor: true });
        c.add([L, M, R, t, hit]);
        [L, M, R, t, hit].forEach((o) => o.setScrollFactor(0));

        c.hit = hit;
        c.enabledNow = true;

        const layout = () => {
            const total = Math.max(opts.minW || 280, t.width + 120);
            const sw = Math.round(sideW);
const midW = total - sw * 2 + 4;          // middle sedikit lebih lebar (tumpang tindih)
L.setPosition(-total / 2, 0).setDisplaySize(sw, H);
M.setPosition(-total / 2 + sw - 2, 0).setDisplaySize(midW, H);
R.setPosition(total / 2 - sw, 0).setDisplaySize(sw, H);
            t.setPosition(0, -2);
            hit.setSize(total, H);
if (hit.input) {
    hit.input.hitArea.width = total;
    hit.input.hitArea.height = H;
}
            c.setSize(total, H);
        };

        c.setLabel = (s) => { t.setText(s); layout(); };
        c.setOn = (on) => {
            c.enabledNow = on;
            [L, M, R].forEach((i) => (on ? i.clearTint() : i.setTint(0xbdb5a3)));
            t.setAlpha(on ? 1 : 0.5);
        };

        hit.on("pointerover", () => this.tweens.add({ targets: c, scale: 1.04, duration: 120 }));
        hit.on("pointerout", () => this.tweens.add({ targets: c, scale: 1, duration: 120 }));
        hit.on("pointerdown", () => {
            SFX.play("click");
            this.tweens.add({ targets: c, scale: 0.95, duration: 70, yoyo: true });
        });

        layout();
        return c;
    }

}
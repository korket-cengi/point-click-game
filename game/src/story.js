// The story content: scenes, hotspots, dialogue and the six puzzles.
// No drawing and no browser in here — just the words and the layout of what
// can be clicked, so the writing can be read (and judged) on its own.
//
// Puzzle chain (each puzzle: reason / obstacle / clue / link / reward):
//   P1 key -> chest -> wayang + song paper (market)
//   P2 fan + charcoal -> burning ember -> satay fire -> oil + skewer (market)
//   P3 oil + song/cloth/tablet clues -> lanterns red, gold, green (garden)
//   P4 oil + skewer -> rusted chain -> pendopo gate (garden)
//   P5 three memories in order -> Ibu Senja trusts Laras (pendopo)
//   P6 wayang on the kelir + letter to Ibu Senja -> climax (pendopo)
// The lantern order is NEVER in the HUD objective: it lives only in the
// world (song paper, cloth stall, stone tablet, dalang's song).

export const SCENE_MARKET = 'market';
export const SCENE_GARDEN = 'garden';
export const SCENE_PENDOPO = 'pendopo';

/** The order the garden lanterns must be woken in (in-world clue only). */
export const LANTERN_ORDER = ['red', 'gold', 'green'];
export const LANTERN_ID = { red: 'Merah', gold: 'Emas', green: 'Hijau' };

export const ITEM_LETTER = { id: 'letter', name: 'Surat Tersegel', blurb: 'Untuk Ibu Senja. Jangan dibuka.' };
export const ITEM_KEY = { id: 'key', name: 'Kunci Kuningan', blurb: 'Hangat seperti sate baru.' };
export const ITEM_PUPPET = { id: 'puppet', name: 'Wayang Arjuna', blurb: 'Arjuna, dicat emas.' };
export const ITEM_SONG = { id: 'song', name: 'Kertas Lagu', blurb: 'Notasi tiga nada dalang.' };
export const ITEM_FAN = { id: 'fan', name: 'Kipas Bambu', blurb: 'Ringan, anyaman rapat.' };
export const ITEM_CHARCOAL = { id: 'charcoal', name: 'Arang Kering', blurb: 'Hitam, ringan, siap bara.' };
export const ITEM_EMBER = { id: 'ember', name: 'Bara Menyala', blurb: 'Merah membara, hati-hati.' };
export const ITEM_OIL = { id: 'oil', name: 'Minyak Lentera', blurb: 'Untuk lentera taman.' };
export const ITEM_SKEWER = { id: 'skewer', name: 'Tusuk Sate Besi', blurb: 'Panjang dan kokoh.' };

export const ALL_ITEMS = [ITEM_LETTER, ITEM_KEY, ITEM_PUPPET, ITEM_SONG, ITEM_FAN,
  ITEM_CHARCOAL, ITEM_EMBER, ITEM_OIL, ITEM_SKEWER];
export function itemById(id) { return ALL_ITEMS.find((i) => i.id === id) || null; }

/**
 * Hotspots are rectangles in the 1280x720 playfield, each with a short label
 * (shown on hover and in the screenshot scenes), a look line, a verb hint,
 * and an id the world uses to decide what a click does.
 * kind: 'talk' | 'take' | 'use' | 'look' | 'exit' — drives the 4-verb cursor.
 */
export const HOTSPOTS = {
  market: [
    { id: 'dalang', label: 'Pak Dalang', x: 820, y: 300, w: 170, h: 240, kind: 'talk',
      look: 'Pak Dalang mengukir wayang baru di bawah lampu, bersenandung lagu lama.' },
    { id: 'mbok', label: 'Mbok Sate', x: 400, y: 360, w: 130, h: 200, kind: 'talk',
      look: 'Mbok Sate mengaduk bumbu dengan satu tangan, tangan lain memegang kipas yang diam.' },
    { id: 'cart', label: 'Gerobak Sate', x: 210, y: 380, w: 190, h: 190, kind: 'use',
      look: 'Bara di bawah abu masih merah. Asap sate naik pelan ke langit senja.' },
    { id: 'cloth', label: 'Kain Gerobak', x: 330, y: 462, w: 90, h: 52, kind: 'take',
      look: 'Kain ini hangat… ada yang keras di bawahnya, seperti kunci.' },
    { id: 'fan', label: 'Kipas Bambu', x: 150, y: 560, w: 90, h: 60, kind: 'take',
      look: 'Kipas bambu, ringan — cocok untuk menghidupkan bara.' },
    { id: 'charcoal', label: 'Tumpukan Arang', x: 430, y: 520, w: 90, h: 70, kind: 'take',
      look: 'Arang kering menumpuk di samping gerobak, menunggu api.' },
    { id: 'chest', label: 'Peti Wayang', x: 1050, y: 420, w: 150, h: 140, kind: 'use',
      look: 'Peti jati berukir, digembok tua. Kuncinya pasti di tempat yang hangat.' },
    { id: 'kiosk', label: 'Kios Kain', x: 40, y: 330, w: 170, h: 220, kind: 'look',
      look: 'Kain digantung berurutan: merah, emas, hijau — seperti urutan lampu pasar dulu.' },
    { id: 'board', label: 'Papan Pengumuman', x: 620, y: 330, w: 110, h: 140, kind: 'look',
      look: '“Pentas penutup: Wayang Arjuna. Pasar tutup tengah malam.”' },
    { id: 'exit-garden', label: 'Ke Taman →', x: 1180, y: 380, w: 100, h: 220, kind: 'exit',
      look: 'Jalan setapak ke Taman Lentera, di ujung pasar.' },
  ],
  garden: [
    { id: 'lantern-red', label: 'Lentera Merah', x: 250, y: 240, w: 120, h: 200, kind: 'use',
      look: 'Lentera kertas merah, padam. Baunya seperti bara.' },
    { id: 'lantern-gold', label: 'Lentera Emas', x: 580, y: 210, w: 120, h: 210, kind: 'use',
      look: 'Lentera kertas emas, padam. Berdengung pelan saat angin menyentuhnya.' },
    { id: 'lantern-green', label: 'Lentera Hijau', x: 910, y: 240, w: 120, h: 200, kind: 'use',
      look: 'Lentera kertas hijau, padam. Kunang-kunang mengelilinginya, menunggu.' },
    { id: 'tablet', label: 'Tablet Batu', x: 60, y: 430, w: 130, h: 130, kind: 'look',
      look: 'Terukir di batu: “Lentera menyala mengikuti lagu — merah memanggil emas, emas memanggil hijau.”' },
    { id: 'chain', label: 'Rantai Gerbang', x: 1120, y: 300, w: 130, h: 260, kind: 'use',
      look: 'Rantai berkarat menahan gerbang pendopo. Karat tebal… engselnya mungkin bisa dilumasi.' },
    { id: 'tree', label: 'Pohon Beringin', x: 1080, y: 180, w: 130, h: 200, kind: 'look',
      look: 'Beringin tua. Akarnya seperti jari-jari yang memegang tanah taman.' },
    { id: 'fireflies', label: 'Kunang-kunang', x: 380, y: 300, w: 150, h: 120, kind: 'look',
      look: 'Kunang-kunang menari di antara lentera yang padam.' },
    { id: 'exit-market', label: '← Kembali ke Pasar', x: 0, y: 380, w: 100, h: 220, kind: 'exit',
      look: 'Jalan kembali ke Pasar Senja.' },
  ],
  pendopo: [
    { id: 'ibu', label: 'Ibu Senja', x: 520, y: 300, w: 180, h: 260, kind: 'talk',
      look: 'Matanya menatap wayang di tangan Laras. Kebaya ungu, sanggul perak.' },
    { id: 'kelir', label: 'Kelir Wayang', x: 760, y: 220, w: 360, h: 280, kind: 'use',
      look: 'Layar putih… bayangan wayang akan hidup kalau ada cahaya dari belakang.' },
    { id: 'window', label: 'Jendela Taman', x: 60, y: 200, w: 150, h: 180, kind: 'look',
      look: 'Dari jendela ini taman terlihat — lentera-lenteranya menunggu nyala.' },
    { id: 'gamelan', label: 'Gamelan Kecil', x: 1050, y: 480, w: 150, h: 120, kind: 'look',
      look: 'Gamelan kecil — nadanya sama dengan lagu dalang.' },
    { id: 'exit-garden', label: '← Ke Taman', x: 0, y: 380, w: 90, h: 220, kind: 'exit',
      look: 'Pintu kembali ke Taman Lentera.' },
  ],
};

export const DIALOGUE = {
  dalangFirst: [
    { who: 'Pak Dalang', text: 'Laras! Surat untuk Ibu Senja? Ah — tapi dulu, peti wayangku terkunci. Kunci kuningan itu… terakhir kuletakkan di dekat api.' },
    { who: 'Laras', text: 'Di dekat api… gerobak sate satu-satunya api di pasar. Aku cari dulu, Pak.' },
  ],
  dalangHelped: [
    { who: 'Pak Dalang', text: 'Kau menemukannya! Arjuna kembali! Ambil kertas lagu ini — lagu lentera ada di dalamnya.' },
    { who: 'Laras', text: 'Kertas lagu… tiga nada. Terima kasih, Pak. Sekarang aku ke taman.' },
  ],
  dalangAfter: [
    { who: 'Pak Dalang', text: 'Arjuna sudah di tanganmu, Nak. Pentas penutup bisa jalan malam ini.' },
  ],
  dalangSong: [
    { who: 'Pak Dalang', text: 'Lagu itu… nadanya merah, emas, hijau. Tapi aku lupa baitnya. Kertas lagu itu lebih ingat daripada aku.' },
  ],
  dalangSenja: [
    { who: 'Pak Dalang', text: 'Ibu Senja? Ia menunggu di pendopo… sudah lama sekali. Kalau kau ke sana, katakan padanya dalang masih memainkan lagunya.' },
  ],
  mbokFirst: [
    { who: 'Mbok Sate', text: 'Apiku padam, Nak! Kipas ada, bara ada, tapi tanganku sibuk mengaduk… kalau ada yang mengipasi bara ini…' },
    { who: 'Laras', text: 'Kipas dan arang ada di sini. Biar aku yang mengipasi, Mbok.' },
  ],
  mbokHelped: [
    { who: 'Mbok Sate', text: 'Apinya hidup lagi! Ini minyak lentera dan tusuk besiku — hati-hati. Dulu lentera taman dinyalakan mengikuti lagu dalang…' },
    { who: 'Laras', text: 'Minyak untuk lentera, tusuk untuk… nanti. Terima kasih, Mbok!' },
  ],
  mbokAfter: [
    { who: 'Mbok Sate', text: 'Gerbang pendopo terbuka? Cepat, Nak — sebelum pasar tutup!' },
  ],
  mbokPast: [
    { who: 'Mbok Sate', text: 'Dulu pasar ini ramai… ada dalang muda dan gadis penjual bunga. Mereka berjanji bertemu di pendopo, tiga puluh tahun lalu.' },
  ],
  mbokOil: [
    { who: 'Mbok Sate', text: 'Minyakku simpan untuk lentera taman. Bantu aku dulu, baru kau boleh bawa.' },
  ],
  cartKey: [
    { who: 'Laras', text: 'Di bawah kain — kunci kuningan, hangat seperti sate baru. (Mendapat: Kunci Kuningan)' },
  ],
  cartEmpty: [
    { who: 'Laras', text: 'Hanya asap sate dan bawang sekarang. Kunci sudah di sakuku.' },
  ],
  fanTake: [
    { who: 'Laras', text: 'Kipas bambu — ringan dan anyamannya rapat. (Mendapat: Kipas Bambu)' },
  ],
  charcoalTake: [
    { who: 'Laras', text: 'Arang kering — hitam dan ringan. (Mendapat: Arang Kering)' },
  ],
  chestLocked: [
    { who: 'Laras', text: 'Terkunci. Dalang pasti tahu kuncinya di mana.' },
  ],
  chestOpen: [
    { who: 'Laras', text: 'Klik! Di dalam: wayang Arjuna dicat emas, dan selembar kertas lagu. (Mendapat: Wayang Arjuna, Kertas Lagu)' },
  ],
  chestEmpty: [
    { who: 'Laras', text: 'Peti terbuka, tinggal serbuk gergaji dan cahaya bintang.' },
  ],
  combineEmber: [
    { who: 'Laras', text: 'Kipas mengipasi arang… bara menyala merah! (Mendapat: Bara Menyala)' },
  ],
  fireLit: [
    { who: 'Mbok Sate', text: 'Apinya hidup lagi! Sate bisa dijual malam ini. Ini minyak dan tusuk besiku.' },
  ],
  cartCold: [
    { who: 'Laras', text: 'Bara di bawah abu masih merah, tapi apinya padam. Butuh udara — dan sesuatu untuk mengipasi.' },
  ],
  lanternOiled: {
    red: [{ who: 'Laras', text: 'Lentera merah diminyaki — sumbunya siap menyala.' }],
    gold: [{ who: 'Laras', text: 'Lentera emas diminyaki — sumbunya siap menyala.' }],
    green: [{ who: 'Laras', text: 'Lentera hijau diminyaki — sumbunya siap menyala.' }],
  },
  lanternDry: [
    { who: 'Laras', text: 'Lenteranya kering. Butuh minyak dulu.' },
  ],
  lanternWrong: [
    { who: 'Laras', text: 'Lentera padam lagi… lagu dalang itu, urutannya bagaimana ya?' },
  ],
  lanternRight: {
    red: [{ who: 'Laras', text: 'Lentera merah mekar menyala, seperti bara yang bangun.' }],
    gold: [{ who: 'Laras', text: 'Lentera emas menyusul — taman jadi sedikit lebih hangat.' }],
    green: [{ who: 'Laras', text: 'Lentera hijau menyala terakhir. Ketiganya membakar terang — jalannya kelihatan sekarang!' }],
  },
  tabletRead: [
    { who: 'Laras', text: '“Lentera menyala mengikuti lagu — merah memanggil emas, emas memanggil hijau.”' },
  ],
  tabletShadow: [
    { who: 'Laras', text: 'Bayangan wayang di tablet menunjuk lentera berikutnya… mengikuti lagu.' },
  ],
  chainOiled: [
    { who: 'Laras', text: 'Minyak menetes ke karat rantai… engselnya mulai longgar.' },
  ],
  chainLever: [
    { who: 'Laras', text: 'Tusuk besi mengungkit rantai — KRAK! Gerbang pendopo terbuka!' },
  ],
  chainLocked: [
    { who: 'Laras', text: 'Rantai berkarat, tak bisa ditarik. Gemboknya besar, tapi rantainya yang lemah.' },
  ],
  chainBent: [
    { who: 'Laras', text: 'Tusuknya melengkung — karatnya terlalu tebal. Rantai ini perlu dilumasi dulu.' },
  ],
  senjaRefuse: [
    { who: 'Ibu Senja', text: 'Surat dari siapa? Aku tidak menerima surat dari orang yang tak kukenal ceritanya.' },
  ],
  senjaSong: [
    { who: 'Ibu Senja', text: 'Lagu itu… siapa yang mengajarimu? Dalang masih memainkan lagu itu, rupanya.' },
  ],
  senjaWayang: [
    { who: 'Ibu Senja', text: 'Arjuna… dari mana kau dapat ini? Wayang itu hilang tiga puluh tahun lalu, di pasar malam yang sama.' },
  ],
  senjaPast: [
    { who: 'Ibu Senja', text: 'Pasar tiga puluh tahun lalu… kau tahu terlalu banyak untuk seorang kurir biasa. Lalu apa yang kau bawa?' },
  ],
  senjaTrust: [
    { who: 'Ibu Senja', text: 'Kau membawa lagunya, wayangnya, dan ingatan pasar itu. Duduklah, Nak. Surat itu… ditulis olehku, tiga puluh tahun lalu, untuk Pak Dalang. Surat perpisahan yang tak pernah terkirim.' },
    { who: 'Laras', text: 'Surat ini… tulisan Ibu sendiri? Jadi aku mengantar surat Ibu kembali kepada penulisnya — lewat Dalang?' },
    { who: 'Ibu Senja', text: 'Lewat wayang Arjuna. Pasang dia di kelir, Nak. Lalu bacakan surat itu di depannya.' },
  ],
  senjaPuppetEarly: [
    { who: 'Ibu Senja', text: 'Belum… ceritakan dulu siapa dirimu.' },
  ],
  kelirPuppet: [
    { who: 'Laras', text: 'Wayang Arjuna terpasang di kelir. Sekarang… suratnya.' },
  ],
  climax: [
    { who: 'Ibu Senja', text: '“Kalau wayang ini kembali, berarti pasar belum melupakan kita.”' },
  ],
  senjaAfter: [
    { who: 'Ibu Senja', text: 'Pasar Senja mengingat. Terima kasih, Laras.' },
  ],
};

/** Topic menus per NPC: { id, label, when(state) } — asked topics get a ✓. */
export const TOPICS = {
  dalang: [
    { id: 'wayang', label: 'Tentang wayang yang hilang' },
    { id: 'lagu', label: 'Tentang lagu lentera' },
    { id: 'senja', label: 'Tentang Ibu Senja' },
  ],
  mbok: [
    { id: 'api', label: 'Tentang api yang padam' },
    { id: 'dulu', label: 'Tentang pasar dulu' },
    { id: 'minyak', label: 'Tentang minyak lentera' },
  ],
  senja: [
    { id: 'lagu', label: 'Tentang lagu dalang' },
    { id: 'wayang', label: 'Tentang wayang Arjuna yang hilang' },
    { id: 'pasar', label: 'Tentang pasar 30 tahun lalu' },
  ],
};

/** Wrong-combination responses: item id + hotspot id -> one line. ≥20 total. */
export const WRONG_USE = {
  'letter:chest': 'Surat ini bukan kunci, Laras.',
  'letter:lantern-red': 'Surat ini tidak bisa menyalakan apa-apa.',
  'letter:lantern-gold': 'Surat ini tidak bisa menyalakan apa-apa.',
  'letter:lantern-green': 'Surat ini tidak bisa menyalakan apa-apa.',
  'letter:chain': 'Surat tidak bisa membuka rantai.',
  'puppet:chest': 'Wayangnya justru yang kucari di dalam peti ini.',
  'puppet:chain': 'Wayang bukan alat pembobol, Laras.',
  'puppet:cart': 'Wayang Arjuna tidak bisa mengipasi bara.',
  'key:chain': 'Kunci peti tidak cocok dengan gembok ini.',
  'key:cart': 'Kunci ini untuk peti, bukan gerobak.',
  'key:lantern-red': 'Kunci tidak menyalakan lentera.',
  'fan:mbok': 'Mbok malah kedinginan, Nak.',
  'fan:chain': 'Kipas tidak bisa mengusir karat.',
  'fan:chest': 'Mengipasi peti tidak membukanya.',
  'oil:cart': 'Jangan! Minyak itu untuk lentera — apinya bisa membesar tak terkendali.',
  'oil:chest': 'Minyak tidak membuka gembok.',
  'oil:dalang': 'Dalang menggeleng — minyak bukan untuk wayang.',
  'skewer:chest': 'Tusuk besi tidak muat di lubang gembok peti.',
  'skewer:cart': 'Tusuk ini untuk sate, bukan untuk mengaduk bara.',
  'charcoal:chain': 'Arang hanya mengotori rantai.',
  'song:chain': 'Lagu tidak membuka rantai — tapi nadanya membuka lentera.',
  'song:chest': 'Kertas lagu bukan kunci.',
  'ember:chain': 'Bara panas tidak melunakkan karat — butuh minyak.',
  'ember:lantern-red': 'Bara langsung menyalakan lentera? Tidak — minyak dulu, baru nyala berurutan.',
  'letter:kelir': 'Surat dibacakan nanti — wayangnya dulu yang dipasang.',
  'key:kelir': 'Kunci tidak ada urusan dengan kelir.',
  'fan:ibu': 'Angin dari kipasmu mengingatkanku pada malam pasar dulu…',
  'oil:ibu': 'Ibu Senja tersenyum — minyak bukan hadiah untuknya.',
  'skewer:ibu': 'Ibu Senja mengangkat alis. Tusuk sate bukan untuk pendopo, Nak.',
};

/** Three-tier hints per active puzzle (asked by the player, never automatic). */
export const HINTS = {
  p1: [
    'Perhatikan apa yang dikatakan Pak Dalang tentang kunci.',
    'Kunci itu di dekat api — satu-satunya api di pasar ada di gerobak sate.',
    'Lihat kain gerobak sate, lalu pakai Kunci Kuningan pada Peti Wayang.',
  ],
  p2: [
    'Mbok Sate butuh udara untuk baranya — kipas dan arang ada di dekat gerobak.',
    'Gabungkan Kipas Bambu dengan Arang Kering di inventory.',
    'Pakai Bara Menyala pada Gerobak Sate, lalu Mbok akan memberimu minyak dan tusuk.',
  ],
  p3: [
    'Perhatikan lagu yang dinyanyikan dalang.',
    'Urutan warna lentera ada di lagu itu — dan di kios kain, dan di tablet batu.',
    'Minyaki tiap lentera dulu, lalu nyalakan merah, emas, hijau berurutan.',
  ],
  p4: [
    'Rantai itu berkarat — perhatikan apa kata Laras saat melihatnya.',
    'Karat perlu dilumasi sebelum diungkit.',
    'Pakai Minyak Lentera pada rantai, lalu Tusuk Sate Besi pada rantai.',
  ],
  p5: [
    'Ibu Senja hanya percaya pada yang tahu ceritanya.',
    'Ceritakan yang kau pelajari sepanjang jalan — lagu, wayang, lalu pasar dulu.',
    'Pilih topik berurutan: lagu dalang, wayang Arjuna, pasar 30 tahun lalu.',
  ],
  p6: [
    'Kelir butuh wayang, dan surat butuh dibacakan.',
    'Pasang Wayang Arjuna di kelir dulu.',
    'Lalu pakai Surat Tersegel pada Ibu Senja.',
  ],
};

export const ENDING_LINES = [
  'Surat itu akhirnya sampai.',
  'Ibu Senja membacanya di depan kelir yang menyala —',
  'dan Pasar Senja mengingat, di bawah langit lentera.',
];

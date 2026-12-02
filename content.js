// All page copy, per language. The first language is the default.
// Keys are referenced from index.html as data-i18n="hero.lead" (text) or data-i18n-label="nav.home" (aria-label).
// A key missing in one language falls back to the default language.
//
// Product facts (pack.rows, safety.rows) come from the pharmacist's product deck (kept out of this repo)
// and the official box render.
// Before going public, check them against the leaflet and the BPOM registration.
// The indication wording is the registered one; do not add claims beyond it on this public page.

export default {
  id: {
    meta: {
      title: 'Antirol Soft Capsule',
      description: 'Antirol Soft Capsule: kapsul lunak berisi saponin dari akar Panax notoginseng.',
    },
    nav: {
      skip: 'Langsung ke isi',
      home: 'Antirol, ke atas',
      about: 'Tentang',
      process: 'Proses',
      pack: 'Kemasan',
      switchTo: 'EN',
      switchLabel: 'Switch to English',
    },
    hero: {
      lead: 'Kapsul lunak berisi saponin dari akar Panax notoginseng.',
      cta: 'Lihat isi kemasan',
      hintClick: 'Klik kotaknya untuk memutarnya.',
      hintTap: 'Ketuk kotaknya untuk memutarnya.',
    },
    about: {
      text: 'Panax notoginseng adalah kerabat ginseng yang tumbuh di dataran tinggi Yunnan. Akarnya sudah ratusan tahun dipakai dalam pengobatan tradisional Tiongkok. Antirol mengambil saponin dari akar itu dan mengemasnya dalam kapsul lunak.',
    },
    process: {
      title: 'Dari akar ke kapsul',
      steps: [
        { title: 'Akar', text: 'Bahan bakunya akar Panax notoginseng, yang juga dikenal sebagai sanqi atau tianqi.' },
        { title: 'Saponin', text: 'Dari akar itu diambil saponinnya, kandungan yang tertulis di kemasan sebagai Panax notoginseng saponins.' },
        { title: 'Kapsul lunak', text: 'Ekstraknya diisikan ke dalam kapsul lunak, lalu dikemas dalam blister.' },
      ],
    },
    pack: {
      title: 'Isi kemasan',
      hint: 'Terus gulir untuk membuka kotaknya.',
      rows: [
        { label: 'Bentuk', value: 'Kapsul lunak' },
        { label: 'Kandungan', value: 'Panax notoginseng saponins 100 mg per kapsul' },
        { label: 'Isi per kotak', value: '2 blister × 12 kapsul (24 kapsul)' },
        { label: 'Indikasi', value: 'Membantu melancarkan sirkulasi darah' },
        { label: 'Produsen', value: 'KPC, China' },
        { label: 'Dipasarkan oleh', value: 'mersi' },
      ],
    },
    safety: {
      title: 'Sebelum mengonsumsi',
      rows: [
        // PENDING QA (apoteker): read from a blurry marketplace photo of the blister foil, matching the
        // deck's 2 × 1 dose. Confirm against the leaflet. The BPOM number (POM TI…) was unreadable, so it is not shown.
        { label: 'Aturan pakai', value: '2 x sehari 1 kapsul' },
        { label: 'Jangan dikonsumsi oleh', value: 'Penderita stroke perdarahan (hemoragik) akut, dan orang yang alergi terhadap ginseng atau Panax notoginseng.' },
        { label: 'Kehamilan dan menyusui', value: 'Tidak dianjurkan, karena keamanannya belum dibuktikan.' },
        { label: 'Efek samping', value: 'Pusing, jantung berdebar, atau ruam kulit. Reaksi alergi berat (anafilaksis) jarang terjadi.' },
        { label: 'Bahan tambahan', value: 'Gliserol, gelatin, etilparaben, makrogol, air murni.' },
      ],
    },
    footer: {
      note: 'Konsultasikan dengan dokter atau apoteker sebelum mengonsumsi. Baca aturan pakai pada kemasan.',
      madeBy: 'Diproduksi oleh',
      marketedBy: 'Dipasarkan oleh',
      top: 'Kembali ke atas',
    },
    fallbackAlt: 'Kotak Antirol Soft Capsule',
  },

  en: {
    meta: {
      title: 'Antirol Soft Capsule',
      description: 'Antirol Soft Capsule: soft capsules containing saponins from Panax notoginseng root.',
    },
    nav: {
      skip: 'Skip to content',
      home: 'Antirol, back to top',
      about: 'About',
      process: 'Process',
      pack: 'In the box',
      switchTo: 'ID',
      switchLabel: 'Ganti ke Bahasa Indonesia',
    },
    hero: {
      lead: 'Soft capsules containing saponins from Panax notoginseng root.',
      cta: 'See what’s in the box',
      hintClick: 'Click the box to spin it.',
      hintTap: 'Tap the box to spin it.',
    },
    about: {
      text: 'Panax notoginseng is a relative of ginseng that grows in the highlands of Yunnan. Its root has been used in traditional Chinese medicine for hundreds of years. Antirol takes the saponins from that root and puts them in a soft capsule.',
    },
    process: {
      title: 'From root to capsule',
      steps: [
        { title: 'Root', text: 'It starts with the root of Panax notoginseng, also known as sanqi or tianqi.' },
        { title: 'Saponins', text: 'The saponins are extracted from the root. The box lists them as Panax notoginseng saponins.' },
        { title: 'Soft capsule', text: 'The extract is filled into soft capsules, which are then packed in blisters.' },
      ],
    },
    pack: {
      title: 'What’s in the box',
      hint: 'Keep scrolling to open the box.',
      rows: [
        { label: 'Form', value: 'Soft capsule' },
        { label: 'Contains', value: 'Panax notoginseng saponins, 100 mg per capsule' },
        { label: 'Per box', value: '2 blisters × 12 capsules (24 capsules)' },
        { label: 'Indication', value: 'Helps improve blood circulation' },
        { label: 'Made by', value: 'KPC, China' },
        { label: 'Marketed by', value: 'mersi' },
      ],
    },
    safety: {
      title: 'Before you take it',
      rows: [
        { label: 'How to take', value: '1 capsule, twice a day' },
        { label: 'Do not take if you have', value: 'An acute bleeding (haemorrhagic) stroke, or an allergy to ginseng or Panax notoginseng.' },
        { label: 'Pregnancy and breastfeeding', value: 'Not recommended, because its safety has not been established.' },
        { label: 'Side effects', value: 'Dizziness, palpitations or a skin rash. A severe allergic reaction (anaphylaxis) is rare.' },
        { label: 'Other ingredients', value: 'Glycerol, gelatin, ethylparaben, macrogol, purified water.' },
      ],
    },
    footer: {
      note: 'Talk to a doctor or pharmacist before use. Read the directions on the pack.',
      madeBy: 'Made by',
      marketedBy: 'Marketed by',
      top: 'Back to top',
    },
    fallbackAlt: 'Antirol Soft Capsule box',
  },
};

/**
 * Konfigurasi Utama Undangan Digital
 * Ubah seluruh teks, tanggal, tautan, warna dress code, dan path aset di file ini.
 */
window.INVITATION_CONFIG = {
  meta: {
    pageTitle: "The Wedding of Alya & Rafi",
    eyebrow: "The Wedding Of",
    coupleShort: "Alya & Rafi",
    brideShort: "Alya",
    groomShort: "Rafi",
    displayDate: "24 . 01 . 2027",
    defaultGuest: "Bapak/Ibu/Saudara/i",
    guestPrefix: "Kepada Yth.",
    guestNote: "Mohon maaf apabila terdapat kesalahan dalam penulisan nama maupun gelar.",
    openButtonText: "Buka Undangan"
  },

  // Tanggal acara utama untuk hitung mundur & simpan ke kalender (format ISO lokal / WIB)
  countdown: {
    targetDateISO: "2027-01-24T09:00:00+07:00",
    title: "Save The Date",
    calendarButtonText: "Simpan Tanggal",
    calendarEvent: {
      title: "Pernikahan Alya & Rafi",
      startUTC: "20270124T020000Z", // 09:00 WIB
      endUTC: "20270124T070000Z",   // 14:00 WIB
      location: "Glasshouse Pavilion, Jl. Taman Melati No. 18, Jakarta Selatan",
      details: "Merupakan suatu kehormatan bagi kami apabila Anda berkenan hadir dan memberikan doa restu."
    }
  },

  // Kutipan pembuka
  quote: {
    initials: "A & R",
    text: "“Cinta sejati bukan tentang memandang satu sama lain, melainkan memandang ke arah yang sama bersama-sama dalam setiap musim kehidupan.”",
    source: "— Ungkapan Kasih"
  },

  // Pengantar profil mempelai
  coupleIntro: {
    title: "Bride & Groom",
    greeting: "Salam Sejahtera",
    description: "Dengan penuh rasa syukur dan kebahagiaan, kami bermaksud mengundang Anda untuk menjadi bagian dari hari istimewa pernikahan kami."
  },

  // Profil mempelai wanita & pria
  bride: {
    nickname: "Alya",
    fullName: "Alya Nadhira Putri",
    parentsLine: "Putri pertama dari",
    parents: "Bapak Hendra Wijaya & Ibu Ratna Sari",
    instagram: "@alyanadhira",
    instagramUrl: "https://instagram.com/",
    photo: "assets/mempelai-wanita.jpg"
  },
  groom: {
    nickname: "Rafi",
    fullName: "Rafi Mahendra Kusuma",
    parentsLine: "Putra kedua dari",
    parents: "Bapak Surya Kusuma & Ibu Maya Lestari",
    instagram: "@rafimahendra",
    instagramUrl: "https://instagram.com/",
    photo: "assets/mempelai-pria.jpg"
  },

  // Detail dua acara (kartu kapsul)
  events: [
    {
      title: "Akad Nikah",
      day: "Minggu",
      dateNumber: "24",
      monthYear: "JANUARI 2027",
      time: "09:00 – 10:30 WIB",
      venueLabel: "Lokasi Acara",
      venueName: "Glasshouse Pavilion",
      address: "Jl. Taman Melati No. 18, Jakarta Selatan",
      mapButtonText: "Google Maps",
      mapUrl: "https://maps.google.com/?q=Jakarta+Selatan"
    },
    {
      title: "Resepsi",
      day: "Minggu",
      dateNumber: "24",
      monthYear: "JANUARI 2027",
      time: "11:30 – 14:30 WIB",
      venueLabel: "Lokasi Acara",
      venueName: "Conservatory Hall",
      address: "Jl. Taman Melati No. 18, Jakarta Selatan",
      mapButtonText: "Google Maps",
      mapUrl: "https://maps.google.com/?q=Jakarta+Selatan"
    }
  ],

  // Dress code (3 lingkaran warna)
  dressCode: {
    title: "Dress Code",
    description: "Kehadiran Anda akan semakin selaras bila mengenakan busana bernuansa berikut pada hari bahagia kami.",
    colors: [
      { name: "Navy", hex: "#10265A" },
      { name: "Dusty Blue", hex: "#6B84A8" },
      { name: "Sage", hex: "#A9CBCB" }
    ]
  },

  // Live streaming
  liveStream: {
    title: "Live Streaming",
    description: "Bagi keluarga dan sahabat yang belum dapat hadir secara langsung, silakan bergabung menyaksikan momen sakral kami secara virtual.",
    buttonText: "Lihat Live Streaming",
    url: "https://youtube.com/"
  },

  // Perjalanan cinta (timeline bertitik hati)
  loveStoryTitle: "Love Story",
  loveStory: [
    {
      date: "12 AGUSTUS 2023",
      description: "Berawal dari sebuah proyek kolaborasi di Jakarta, perkenalan singkat itu tumbuh menjadi percakapan panjang yang selalu kami nantikan setiap akhir pekan.",
      photo: "assets/story-1.jpg"
    },
    {
      date: "19 MEI 2024",
      description: "Setelah saling mengenal nilai, impian, dan keluarga masing-masing, kami mantap melangkah bersama sebagai pasangan dalam satu komitmen.",
      photo: "assets/story-2.jpg"
    },
    {
      date: "04 OKTOBER 2026",
      description: "Di tengah hangatnya pertemuan kedua keluarga, kami mengikat janji pertunangan dan mempersiapkan babak baru kehidupan bersama.",
      photo: "assets/story-3.jpg"
    }
  ],

  // Video (gunakan URL embed YouTube atau file lokal mp4 di assets/)
  video: {
    title: "Our Film",
    type: "mp4", // "mp4" atau "youtube"
    src: "assets/prewedding.mp4", // Jika YouTube, isi link embed: https://www.youtube.com/embed/ID_VIDEO
    poster: "assets/video-poster.jpg"
  },

  // Galeri 2 kolom
  galleryTitle: "Our Moments",
  gallery: [
    "assets/galeri-1.jpg",
    "assets/galeri-2.jpg",
    "assets/galeri-3.jpg",
    "assets/galeri-4.jpg",
    "assets/galeri-5.jpg",
    "assets/galeri-6.jpg"
  ],

  // Amplop Digital (ubah nomor rekening / alamat di sini)
  gift: {
    title: "Amplop Digital",
    description: "Doa restu Anda merupakan karunia yang sangat berarti bagi kami. Namun apabila memberi adalah ungkapan tanda kasih, Anda dapat mengirimkannya melalui tautan berikut.",
    toggleButtonText: "Kirim Hadiah",
    accounts: [
      {
        bank: "BCA",
        number: "1234567890",
        holder: "Alya Nadhira Putri"
      },
      {
        bank: "Bank Mandiri",
        number: "9876543210123",
        holder: "Rafi Mahendra Kusuma"
      },
      {
        bank: "DANA / GoPay",
        number: "081234567890",
        holder: "Alya Nadhira Putri"
      }
    ],
    physicalAddress: {
      label: "Kirim Kado Fisik",
      recipient: "Alya & Rafi",
      address: "Jl. Taman Melati No. 18, Jakarta Selatan 12430",
      phone: "081234567890"
    }
  },

  // RSVP & Ucapan
  rsvp: {
    title: "RSVP & Ucapan",
    description: "Mohon kesediaan Anda untuk mengonfirmasi kehadiran serta menuliskan doa terbaik bagi kami.",
    buttonText: "Kirim Konfirmasi",
    // Opsional: isi nomor WA format 628xxx jika ingin tombol "Kirim via WhatsApp" aktif
    whatsappNumber: "",
    // Contoh ucapan awal (boleh dikosongkan menjadi [])
    initialWishes: [
      {
        name: "Nadia & Dimas",
        status: "Hadir",
        guests: 2,
        message: "Selamat menempuh hidup baru Alya & Rafi. Semoga selalu diberkahi kebahagiaan dan ketenangan bersama!"
      }
    ]
  },

  // Penutup
  closing: {
    text: "Merupakan suatu kebahagiaan dan kehormatan bagi kami atas kehadiran serta doa restu Anda.",
    thanks: "Terima Kasih",
    couple: "Alya & Rafi"
  },

  // Seluruh path aset relatif (siap GitHub Pages)
  assets: {
    bgSky: "assets/bg-langit.jpg",
    trees: "assets/pohon.png",
    building: "assets/bangunan.png",
    floralBottom: "assets/bunga-depan.png",
    floralSide: "assets/bunga-samping.png",
    gate: "assets/gerbang.png",
    doorLeft: "assets/pintu-kiri.png",
    bird: "assets/burung.png",
    floralTop: "assets/bunga-atas.png",
    capsuleFrame: "assets/bingkai-kapsul.png",
    crest: "assets/lambang.png",
    coverPhoto: "assets/foto-cover.jpg",
    archPhoto: "assets/foto-kubah.jpg",
    countdownPhoto: "assets/foto-countdown.jpg",
    music: "assets/musik.mp3"
  }
};

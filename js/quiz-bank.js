/**
 * RUANG LOGIKA — Bank Soal Uji Kompetensi per Materi (js/quiz-bank.js)
 * 5 soal pilihan ganda (A–E) untuk setiap materi. Kunci: indeks opsi (0 = A).
 * Pengembang: Yusuf Nurul Huda
 */
export const QUIZ_BANK = {
  "uk-1": [
    {
      "topic": "Dekomposisi",
      "question": "Rani ingin membuat aplikasi pencatat tugas sekolah. Ia memecah pekerjaannya menjadi tiga bagian: membuat formulir input tugas, menyimpan daftar tugas, dan menampilkan pengingat tenggat waktu. Pilar berpikir komputasional yang sedang Rani terapkan adalah...",
      "options": [
        "Abstraksi",
        "Pengenalan pola",
        "Dekomposisi",
        "Algoritma",
        "Debugging"
      ],
      "correctAnswer": 2,
      "explanation": "Dekomposisi adalah memecah masalah besar menjadi bagian-bagian kecil yang lebih mudah diselesaikan. Rani memecah aplikasi menjadi tiga bagian yang dapat dikerjakan satu per satu."
    },
    {
      "topic": "Pengenalan Pola",
      "question": "Seorang siswa memperhatikan bahwa antrean kantin, antrean printer, dan antrean loket tiket sama-sama melayani yang datang lebih dulu. Kegiatan menemukan kesamaan di antara beberapa masalah seperti ini disebut...",
      "options": [
        "Pengenalan pola (pattern recognition)",
        "Dekomposisi",
        "Abstraksi",
        "Algoritma",
        "Evaluasi"
      ],
      "correctAnswer": 0,
      "explanation": "Pengenalan pola adalah menemukan kesamaan atau keteraturan di antara beberapa masalah. Ketiga antrean memiliki pola yang sama (pertama datang, pertama dilayani), sehingga dapat diselesaikan dengan cara yang sama, yaitu Queue."
    },
    {
      "topic": "Abstraksi",
      "question": "Saat memodelkan tumpukan buku di meja sebagai struktur data Stack, informasi mana yang tepat dipertahankan dan mana yang diabaikan (abstraksi)?",
      "options": [
        "Mencatat warna sampul dan tebal setiap buku karena memengaruhi urutan",
        "Mencatat semua detail buku agar model selengkap mungkin",
        "Hanya mencatat jumlah buku tanpa memedulikan urutannya",
        "Mencatat urutan buku dari bawah ke atas, sedangkan warna, judul, dan berat buku diabaikan",
        "Mencatat posisi rak tempat tumpukan buku disimpan"
      ],
      "correctAnswer": 3,
      "explanation": "Abstraksi berarti mengambil informasi yang penting saja dan mengabaikan detail yang tidak diperlukan. Pada Stack, yang penting adalah urutan elemen (karena menentukan elemen TOP), bukan warna atau berat buku."
    },
    {
      "topic": "Pengantar Struktur Data",
      "question": "Pengertian struktur data yang paling tepat adalah...",
      "options": [
        "Bahasa pemrograman khusus untuk menyimpan data",
        "Cara mengatur dan menyimpan data di memori agar dapat diakses dan diolah secara efisien",
        "Perangkat keras penyimpan data seperti SSD dan flashdisk",
        "Kumpulan rumus matematika untuk menghitung data",
        "Aplikasi pengolah angka seperti spreadsheet"
      ],
      "correctAnswer": 1,
      "explanation": "Struktur data adalah cara mengorganisasi dan menyimpan data di memori komputer agar mudah diakses dan diolah. Stack dan Queue adalah contoh struktur data linear."
    },
    {
      "topic": "Algoritma & Pseudocode",
      "question": "Perhatikan pseudocode berikut:\nx ← 2\nUNTUK i ← 1 SAMPAI 3 LAKUKAN\n    x ← x × 2\nAKHIR UNTUK\nTAMPILKAN x\n\nNilai yang ditampilkan adalah...",
      "options": [
        "6",
        "8",
        "12",
        "16",
        "32"
      ],
      "correctAnswer": 3,
      "explanation": "Perulangan berjalan 3 kali: x = 2 × 2 = 4, lalu 4 × 2 = 8, lalu 8 × 2 = 16. Jadi nilai yang ditampilkan adalah 16."
    }
  ],
  "uk-2": [
    {
      "topic": "Karakteristik Mekanis Stack (LIFO)",
      "question": "Struktur data Stack menerapkan prinsip Last-In, First-Out (LIFO). Manakah skenario di bawah ini yang paling akurat merepresentasikan penerapan prinsip Stack dalam pemecahan masalah komputasi?",
      "options": [
        "Pelayanan tiket pada loket bioskop dengan sistem nomor antrean pertama datang pertama dilayani",
        "Penyimpanan riwayat perintah (Undo Stack) pada teks editor untuk membatalkan aksi pengetikan terakhir",
        "Penjadwalan cetak dokumen oleh server printer lokal secara berurutan sesuai waktu pengiriman",
        "Transmisi paket data video streaming melalui protokol UDP yang diurutkan oleh receiver buffer",
        "Penyimpanan kontak telepon pada buku alamat yang diurutkan menurut abjad nama depan"
      ],
      "correctAnswer": 1,
      "explanation": "Fitur Undo pada teks editor menerapkan prinsip Stack (LIFO). Setiap aksi pengetikan yang baru saja dilakukan akan di-PUSH ke puncak tumpukan (TOP). Saat pengguna menekan Ctrl+Z (Undo), aksi paling akhir di posisi TOP langsung di-POP untuk dibatalkan terlebih dahulu."
    },
    {
      "topic": "Penelusuran Operasi Stack (Tracing Algorithm)",
      "question": "Diberikan sebuah Stack S yang awalnya kosong. Dijalankan serangkaian operasi berikut: PUSH(15), PUSH(24), POP(), PUSH(38), PUSH(42), POP(), PUSH(19). Berapakah nilai elemen pada posisi TOP (puncak) dan berapakah total elemen yang tersisa di dalam Stack saat ini?",
      "options": [
        "Nilai TOP = 42 dan sisa elemen = 4",
        "Nilai TOP = 38 dan sisa elemen = 2",
        "Nilai TOP = 19 dan sisa elemen = 3",
        "Nilai TOP = 15 dan sisa elemen = 1",
        "Nilai TOP = 24 dan sisa elemen = 3"
      ],
      "correctAnswer": 2,
      "explanation": "Penelusuran langkah per langkah:\n1. PUSH(15) → [15]\n2. PUSH(24) → [15, 24]\n3. POP() → 24 keluar, sisa [15]\n4. PUSH(38) → [15, 38]\n5. PUSH(42) → [15, 38, 42]\n6. POP() → 42 keluar, sisa [15, 38]\n7. PUSH(19) → [15, 38, 19].\nMaka nilai TOP = 19 dan jumlah elemen = 3 ([15, 38, 19])."
    },
    {
      "topic": "Operasi PEEK & POP",
      "question": "Sebuah Stack berisi (dari bawah ke atas): 7, 3, 9. Operasi PEEK() dijalankan dua kali, lalu POP() satu kali. Bagaimana isi Stack sekarang dan nilai apa yang dikembalikan oleh POP()?",
      "options": [
        "Stack: 7 — POP mengembalikan 3",
        "Stack: 3, 9 — POP mengembalikan 7",
        "Stack: 7, 3, 9 — POP mengembalikan 9",
        "Stack kosong — POP mengembalikan 7",
        "Stack: 7, 3 — POP mengembalikan 9"
      ],
      "correctAnswer": 4,
      "explanation": "PEEK hanya melihat elemen TOP (9) tanpa mengeluarkannya, jadi dua kali PEEK tidak mengubah isi Stack. POP mengeluarkan elemen TOP, yaitu 9, sehingga isi Stack tersisa 7, 3."
    },
    {
      "topic": "Analisis Batasan Memori (Overflow & Underflow)",
      "question": "Kondisi di mana sistem program berusaha menyisipkan data baru ke dalam Stack yang kapasitas memorinya telah mencapai batas maksimal, serta kondisi saat mencoba mengambil data dari Stack yang kosong berturut-turut dinamakan...",
      "options": [
        "Deadlock dan Memory Leak",
        "Stack Overflow dan Stack Underflow",
        "Segmentation Fault dan Infinite Loop",
        "Out of Bounds Exception dan Null Pointer Exception",
        "Buffer Starvation dan Thrashing System"
      ],
      "correctAnswer": 1,
      "explanation": "Stack Overflow adalah kondisi kegagalan sistem ketika program mencoba melakukan PUSH ke dalam wadah memori yang sudah penuh. Sebaliknya, Stack Underflow terjadi saat operasi POP dijalankan pada tumpukan yang sama sekali tidak memiliki elemen (kosong)."
    },
    {
      "topic": "Aplikasi Algoritma: Parsing Ekspresi Matematika",
      "question": "Kompilator bahasa pemrograman memanfaatkan Stack untuk memvalidasi keseimbangan tanda kurung (Balanced Parentheses) seperti pada ekspresi '{ [ ( a + b ) * c ] }'. Mengapa Stack sangat tepat untuk fungsi ini?",
      "options": [
        "Karena tanda kurung yang dibuka paling terakhir harus ditutup paling pertama sesuai prinsip LIFO",
        "Karena tanda kurung pertama yang dibuka harus ditutup pertama kali sesuai prinsip FIFO",
        "Karena Stack dapat menghitung nilai numerik secara langsung tanpa membaca simbol tanda kurung",
        "Karena Stack mengabaikan seluruh urutan operator dan operand secara otomatis",
        "Karena kapasitas Stack tidak terbatas sehingga tidak memerlukan alokasi memori"
      ],
      "correctAnswer": 0,
      "explanation": "Setiap kurung buka ('(', '[', '{') di-PUSH ke Stack. Ketika ditemukan kurung tutup, kurung buka paling mutakhir yang berada di posisi TOP di-POP dan dicocokkan jenisnya. Hal ini sesuai dengan hierarki pembungkusan LIFO (yang terakhir dibuka harus pertama ditutup)."
    }
  ],
  "uk-3": [
    {
      "topic": "Karakteristik Mekanis Queue (FIFO)",
      "question": "Pada struktur data Queue murni (antrean FIFO), dimanakah operasi penambahan elemen baru (Enqueue) dan pengambilan elemen selesai (Dequeue) harus dilakukan agar asas keterurutan tetap terjaga?",
      "options": [
        "Enqueue di FRONT (ujung depan) dan Dequeue di REAR (ujung belakang)",
        "Enqueue di TOP (puncak) dan Dequeue di BOTTOM (dasar)",
        "Enqueue di REAR (ujung belakang) dan Dequeue di FRONT (ujung depan)",
        "Enqueue dan Dequeue keduanya dilakukan secara bebas di sembarang indeks array",
        "Enqueue di posisi tengah (MIDDLE) dan Dequeue di posisi awal (HEAD)"
      ],
      "correctAnswer": 2,
      "explanation": "Queue memiliki dua titik kendali pointer: elemen baru masuk mengantre melalui ujung belakang (REAR via operasi Enqueue), sedangkan elemen yang paling lama berada di depan dilayani dan dikeluarkan melalui ujung depan (FRONT via operasi Dequeue)."
    },
    {
      "topic": "Penelusuran Operasi Queue (FIFO Simulation)",
      "question": "Sebuah antrean Queue Q awalnya kosong. Dijalankan operasi: ENQUEUE('A'), ENQUEUE('B'), DEQUEUE(), ENQUEUE('C'), ENQUEUE('D'), DEQUEUE(), ENQUEUE('E'). Elemen manakah yang saat ini berada di posisi FRONT (terdepan) siap dilayani berikutnya?",
      "options": [
        "Elemen 'A'",
        "Elemen 'B'",
        "Elemen 'C'",
        "Elemen 'D'",
        "Elemen 'E'"
      ],
      "correctAnswer": 2,
      "explanation": "Penelusuran antrean FIFO:\n1. ENQUEUE('A') → [A]\n2. ENQUEUE('B') → [A, B]\n3. DEQUEUE() → 'A' keluar (dilayani), tersisa [B]\n4. ENQUEUE('C') → [B, C]\n5. ENQUEUE('D') → [B, C, D]\n6. DEQUEUE() → 'B' keluar (dilayani), tersisa [C, D]\n7. ENQUEUE('E') → [C, D, E].\nElemen di posisi FRONT (paling depan) saat ini adalah 'C'."
    },
    {
      "topic": "Queue Overflow",
      "question": "Sebuah Queue berkapasitas 4 berisi 'A', 'B', 'C' ('A' di posisi FRONT). Kemudian dilakukan ENQUEUE('D'), lalu ENQUEUE('E'). Apa yang terjadi saat ENQUEUE('E')?",
      "options": [
        "'E' masuk dan menggantikan 'A' di posisi FRONT",
        "'E' disisipkan di posisi FRONT",
        "Terjadi Queue Underflow karena antrean kosong",
        "Terjadi Queue Overflow sehingga 'E' ditolak karena antrean sudah penuh",
        "'A' otomatis keluar lalu 'E' masuk tanpa pemberitahuan"
      ],
      "correctAnswer": 3,
      "explanation": "Setelah ENQUEUE('D'), antrean berisi 4 elemen sehingga penuh. ENQUEUE berikutnya menyebabkan Queue Overflow: elemen baru ditolak dan tidak ada elemen lama yang otomatis keluar."
    },
    {
      "topic": "Posisi FRONT & REAR",
      "question": "Antrean pasien: FRONT → [Budi, Sari, Tono] ← REAR. Setelah DEQUEUE() satu kali lalu ENQUEUE('Wati'), siapa yang berada di posisi FRONT dan REAR?",
      "options": [
        "FRONT = Sari, REAR = Wati",
        "FRONT = Budi, REAR = Wati",
        "FRONT = Tono, REAR = Sari",
        "FRONT = Wati, REAR = Sari",
        "FRONT = Sari, REAR = Tono"
      ],
      "correctAnswer": 0,
      "explanation": "DEQUEUE mengeluarkan Budi dari FRONT, sehingga Sari menjadi FRONT. ENQUEUE menambahkan Wati di belakang, sehingga Wati menjadi REAR: [Sari, Tono, Wati]."
    },
    {
      "topic": "Aplikasi Nyata Queue: Sistem Operasi & Jaringan",
      "question": "Fitur antrean cetak dokumen (Printer Spooling) dan penanganan permintaan panggilan (Call Center Queue) dirancang menggunakan Queue karena pertimbangan etika komputasi yaitu...",
      "options": [
        "Memberikan prioritas eksklusif bagi dokumen berukuran paling kecil untuk dicetak terlebih dahulu",
        "Menjamin prinsip FCFS (First-Come, First-Served) sehingga tidak ada proses yang mengalami kelaparan (starvation) secara tidak adil",
        "Mengacak urutan dokumen agar beban pemrosesan prosesor terdistribusi secara seimbang",
        "Menyimpan hanya satu berkas dalam memori penyimpanan sementara untuk menghemat biaya RAM",
        "Menghapus dokumen secara otomatis jika waktu cetak melampaui 10 detik"
      ],
      "correctAnswer": 1,
      "explanation": "Struktur data Queue menjamin prinsip keadilan sistemik First-Come First-Served (FCFS). Permintaan komputasi yang tiba lebih awal wajib dieksekusi lebih dahulu sehingga tidak ada tugas pengguna yang tertahan tanpa batas (starvation) oleh permintaan yang baru tiba."
    }
  ],
  "uk-4": [
    {
      "topic": "Komparasi Kritis: Stack vs Queue",
      "question": "Perhatikan pernyataan-pernyataan berikut:\n(1) Stack menggunakan satu ujung akses tunggal (TOP) untuk penyisipan dan penghapusan.\n(2) Queue menggunakan dua ujung akses terpisah (FRONT untuk keluar, REAR untuk masuk).\n(3) Stack cocok untuk membalik urutan string (Reverse Algorithm).\n(4) Queue cocok untuk simulasi antrean tiket tol.\nPernyataan yang BENAR mengenai perbedaan Stack dan Queue adalah...",
      "options": [
        "Hanya (1) dan (3)",
        "Hanya (2) dan (4)",
        "Hanya (1), (2), dan (3)",
        "Hanya (2), (3), dan (4)",
        "(1), (2), (3), dan (4) semuanya benar"
      ],
      "correctAnswer": 4,
      "explanation": "Semua pernyataan bernilai BENAR. Stack hanya memanipulasi satu titik ujung (TOP) sehingga membalik urutan data (LIFO), sedangkan Queue memanipulasi dua titik ujung (FRONT dan REAR) sehingga menjaga urutan kedatangan secara konsisten (FIFO)."
    },
    {
      "topic": "Memilih Struktur Data",
      "question": "Tombol Back (kembali) pada browser membawa kita ke halaman yang terakhir dikunjungi. Struktur data yang paling tepat untuk menyimpan riwayat halaman ini adalah...",
      "options": [
        "Queue, karena halaman yang pertama dibuka harus dikembalikan lebih dulu",
        "Stack, karena halaman yang terakhir dikunjungi menjadi halaman pertama yang dituju saat menekan Back",
        "Queue prioritas, karena halaman favorit didahulukan",
        "Graf, karena setiap halaman saling terhubung",
        "Tidak memerlukan struktur data apa pun"
      ],
      "correctAnswer": 1,
      "explanation": "Riwayat Back bekerja dengan prinsip LIFO: setiap halaman baru di-PUSH, dan saat menekan Back, halaman terakhir di-POP. Karena itu Stack paling tepat."
    },
    {
      "topic": "Memilih Struktur Data",
      "question": "Sistem penjualan tiket konser online melayani pembeli berdasarkan urutan menekan tombol 'Beli'. Struktur data yang tepat beserta alasannya adalah...",
      "options": [
        "Stack — pembeli terakhir dilayani lebih dulu agar proses cepat",
        "Stack — karena lebih hemat memori",
        "Queue — pembeli yang lebih dulu menekan 'Beli' dilayani lebih dulu sehingga adil (FIFO)",
        "Queue — karena data dapat diambil dari bagian tengah antrean",
        "Stack dan Queue sama saja untuk kasus ini"
      ],
      "correctAnswer": 2,
      "explanation": "Pelayanan berdasarkan urutan kedatangan adalah prinsip FIFO, yaitu Queue. Dengan Queue, pembeli yang datang lebih dulu dilayani lebih dulu sehingga adil."
    },
    {
      "topic": "Kombinasi Stack & Queue",
      "question": "Data 1, 2, 3, 4 dimasukkan berurutan ke sebuah Stack, lalu seluruhnya dikeluarkan (POP). Hasil keluaran tersebut dimasukkan berurutan ke sebuah Queue, lalu seluruhnya dikeluarkan lagi (DEQUEUE). Bagaimana urutan keluaran akhir dari Queue?",
      "options": [
        "4, 3, 2, 1",
        "1, 2, 3, 4",
        "1, 3, 2, 4",
        "2, 1, 4, 3",
        "4, 1, 2, 3"
      ],
      "correctAnswer": 0,
      "explanation": "Stack membalik urutan sehingga keluarannya 4, 3, 2, 1. Queue mempertahankan urutan masuk, sehingga keluaran akhirnya tetap 4, 3, 2, 1."
    },
    {
      "topic": "Padanan Operasi",
      "question": "Manakah pasangan operasi Stack dan Queue yang fungsinya setara?",
      "options": [
        "PUSH ↔ DEQUEUE",
        "POP ↔ ENQUEUE",
        "PEEK ↔ ENQUEUE",
        "PUSH ↔ ENQUEUE, keduanya menambahkan elemen baru",
        "POP ↔ PEEK"
      ],
      "correctAnswer": 3,
      "explanation": "PUSH (Stack) dan ENQUEUE (Queue) sama-sama menambahkan elemen baru. Padanan lainnya: POP ↔ DEQUEUE (mengeluarkan elemen) dan PEEK/TOP ↔ FRONT (melihat elemen tanpa mengeluarkan)."
    }
  ],
  "uk-5": [
    {
      "topic": "Istilah Tree",
      "question": "Pada struktur data Tree, simpul paling atas yang tidak memiliki induk (parent) disebut...",
      "options": [
        "Leaf",
        "Root",
        "Edge",
        "Sibling",
        "Level"
      ],
      "correctAnswer": 1,
      "explanation": "Root (akar) adalah simpul paling atas pada Tree dan merupakan satu-satunya simpul yang tidak memiliki parent."
    },
    {
      "topic": "Istilah Tree",
      "question": "Simpul pada Tree yang tidak memiliki anak (child) disebut...",
      "options": [
        "Root",
        "Parent",
        "Leaf (daun)",
        "Subtree",
        "Vertex awal"
      ],
      "correctAnswer": 2,
      "explanation": "Leaf (daun) adalah simpul di ujung Tree yang tidak memiliki child."
    },
    {
      "topic": "Penerapan Tree",
      "question": "Contoh penerapan struktur data Tree dalam kehidupan sehari-hari adalah...",
      "options": [
        "Antrean pembayaran di kasir",
        "Tumpukan piring di dapur",
        "Antrean dokumen di printer",
        "Struktur folder dan subfolder di komputer",
        "Riwayat tombol Undo"
      ],
      "correctAnswer": 3,
      "explanation": "Folder berisi subfolder yang berisi subfolder lagi membentuk hierarki bercabang, yaitu Tree. Pilihan lainnya adalah contoh Queue atau Stack."
    },
    {
      "topic": "Pengertian Graf",
      "question": "Graf (graph) tersusun atas...",
      "options": [
        "Kumpulan simpul (vertex) dan sisi (edge) yang menghubungkan simpul-simpul tersebut",
        "Simpul root dan leaf saja",
        "Ujung TOP dan BOTTOM",
        "Ujung FRONT dan REAR",
        "Baris dan kolom pada tabel"
      ],
      "correctAnswer": 0,
      "explanation": "Graf terdiri atas simpul (vertex/node) dan sisi (edge). Berbeda dengan Tree, graf boleh memiliki siklus dan tidak harus memiliki root."
    },
    {
      "topic": "Rute Terpendek",
      "question": "Perhatikan graf rute pada materi pengayaan dengan bobot jarak: A–B = 5, A–C = 2, C–B = 1, B–D = 3, C–D = 7, B–E = 6, D–E = 2. Berapa panjang jalur terpendek dari A ke E?",
      "options": [
        "7",
        "8",
        "9",
        "10",
        "11"
      ],
      "correctAnswer": 1,
      "explanation": "Jalur terpendek adalah A → C → B → D → E = 2 + 1 + 3 + 2 = 8. Jalur lain lebih panjang, misalnya A → C → B → E = 9 dan A → B → D → E = 10."
    }
  ]
};

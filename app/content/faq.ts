type Localized = Record<'id' | 'en', string>

// Every question must be listed here to show up.
export const FAQ_GROUPS: { title: Localized; ids: string[] }[] = [
  {
    title: { id: 'Berdonasi', en: 'Donating' },
    ids: ['how-to-use', 'qr-validity', 'mcc', 'report'],
  },
  {
    title: { id: 'Menambah lokasi', en: 'Adding locations' },
    ids: ['contribute', 'moderation', 'why-login'],
  },
  {
    title: { id: 'Tentang InfaQRIS', en: 'About InfaQRIS' },
    ids: ['what-is-infaqris', 'what-is-qris', 'contribute-platform'],
  },
  {
    title: { id: 'Data dan privasi', en: 'Data and privacy' },
    ids: ['data-transparency', 'data-freshness', 'permissions', 'offline'],
  },
]

// Answers are trusted HTML, rendered with v-html. The ids are public anchors (/faq#mcc).
export function getFaqs(
  sheetUrl: string,
): { id: string; question: Localized; answer: Localized }[] {
  return [
    {
      id: 'what-is-qris',
      question: { id: `Apa itu QRIS?`, en: `What is QRIS?` },
      answer: {
        id: `QRIS (Quick Response Code Indonesian Standard) adalah standar kode QR nasional Indonesia untuk pembayaran digital. Satu kode QR dapat digunakan di berbagai aplikasi dompet digital seperti GoPay, OVO, Dana, dan lainnya.`,
        en: `QRIS is Indonesia's national QR code standard for digital payments. One QR code works across multiple e-wallet apps like GoPay, OVO, Dana, and more.`,
      },
    },
    {
      id: 'what-is-infaqris',
      question: { id: `Apa itu InfaQRIS?`, en: `What is InfaQRIS?` },
      answer: {
        id: `Platform crowdsource untuk menemukan dan berbagi lokasi titik QRIS masjid, mushola, dan tempat ibadah di Indonesia. Semua data dikontribusikan langsung oleh pengguna.`,
        en: `A crowdsourcing platform to find and share QRIS payment locations at mosques and prayer rooms across Indonesia. All data is user-contributed.`,
      },
    },
    {
      id: 'how-to-use',
      question: { id: `Bagaimana cara menggunakannya?`, en: `How do I use this?` },
      answer: {
        id: `Buka peta, temukan titik QRIS terdekat, klik untuk melihat kode QR, lalu scan untuk berdonasi. Gunakan tombol <strong>Terdekat</strong> di atas daftar untuk mengurutkan berdasarkan jarak dari posisi Anda. Untuk menambah data baru, login dengan akun Google terlebih dahulu. Pengeditan data yang sudah ada hanya dapat dilakukan oleh admin.`,
        en: `Open the map, find a nearby QRIS location, click to view the QR code, then scan to donate. Use the <strong>Nearest first</strong> button above the list to sort by distance from you. To add new entries, sign in with your Google account first. Editing existing data is handled by admins only.`,
      },
    },
    {
      id: 'qr-validity',
      question: {
        id: `Seberapa terpercaya kode QR di aplikasi ini?`,
        en: `How trustworthy are the QR codes in this app?`,
      },
      answer: {
        id: `Kami menyediakan beberapa lapisan untuk membantu Anda memverifikasi sebelum berdonasi. Pertama, info QRIS otomatis — setiap entri menampilkan nama merchant, bank penerbit, merchant ID, dan kota yang terdaftar; cocokkan dengan nama masjid atau mushola yang dituju. Kedua, moderasi admin — kiriman dari pengguna biasa masuk ke antrian tinjauan dan baru muncul di peta setelah disetujui. Saat meninjau, admin memverifikasi nama merchant dan kota yang tertera di QRIS dengan membandingkannya ke lokasi yang ditandai di peta menggunakan tampilan satelit atau Street View — memastikan nama terdaftar cocok dengan bangunan yang sebenarnya. Ketiga, akuntabilitas kontributor — setiap entri mencatat siapa yang menambahkan dan kapan. Meski demikian, kami tidak dapat menjamin keakuratan mutlak karena data bersifat crowdsource dan kode QR fisik bisa berubah setelah dimasukkan. Sebelum berdonasi, selalu periksa nama merchant yang tertera dan pastikan sesuai. Jika ragu, tanyakan langsung kepada pengurus setempat.`,
        en: `We provide several layers to help you verify before donating. First, automatic QRIS info — every entry shows the registered merchant name, issuing bank, merchant ID, and city; cross-check this against the mosque or prayer room you intend to donate to. Second, admin moderation — submissions from regular users enter a review queue and only appear on the map once approved. During review, admins verify the merchant name and city shown in the QRIS by cross-referencing the pinned location on the map using satellite or Street View — confirming the registered name matches the actual building. Third, contributor accountability — every entry records who added it and when. That said, we cannot guarantee absolute accuracy since data is crowdsourced and physical QR codes may change after submission. Always check the merchant name shown before donating. If in doubt, ask the local mosque administrator directly.`,
      },
    },
    {
      id: 'mcc',
      question: {
        id: `Apa itu MCC yang tertera di info QRIS?`,
        en: `What is the MCC shown in QRIS info?`,
      },
      answer: {
        id: `<strong>MCC (Merchant Category Code)</strong> adalah kode 4 digit yang ditetapkan oleh bank saat mendaftarkan QRIS, yang mengklasifikasikan jenis usaha atau organisasi pemilik QRIS tersebut — seperti restoran, toko retail, hotel, atau organisasi keagamaan. <br><br> Untuk masjid, mushola, atau tempat ibadah, MCC yang seharusnya terdaftar adalah: <ul style="list-style:disc;padding-left:1.25rem;margin-top:0.5rem;margin-bottom:0.5rem"> <li><strong>8661</strong> — Religious Organizations (Organisasi Keagamaan)</li> <li><strong>8398</strong> — Charitable and Social Service Organizations (Lembaga Sosial / Amal)</li> </ul> Jika MCC yang tertera berbeda dari kedua kode di atas — misalnya <strong>5992</strong> (Florists) atau <strong>5812</strong> (Eating Places) — QRIS tersebut terdaftar dalam kategori berbeda dari yang Anda harapkan. Ini tidak selalu berarti penipuan; bisa jadi kesalahan pendaftaran oleh bank atau masjid yang mendaftar menggunakan akun usaha lain. Namun sebaiknya Anda memverifikasi terlebih dahulu sebelum berdonasi — cocokkan nama merchant yang tertera dengan nama masjid yang dituju, atau tanyakan langsung kepada pengurus.`,
        en: `<strong>MCC (Merchant Category Code)</strong> is a 4-digit code assigned by the bank when registering a QRIS, classifying the type of business or organization — such as a restaurant, retail store, hotel, or religious organization. For mosques and prayer rooms, the expected MCCs are <strong>8661</strong> (Religious Organizations) or <strong>8398</strong> (Charitable and Social Service Organizations). If a different MCC appears — e.g. 5992 (Florists) or 5812 (Eating Places) — the QRIS is registered under a different category than expected. This isn't necessarily fraud; it may be a registration error. Always verify the merchant name and, if in doubt, ask the local administrator before donating.`,
      },
    },
    {
      id: 'why-login',
      question: { id: `Kenapa harus login?`, en: `Why do I need to login?` },
      answer: {
        id: `Login sepenuhnya opsional — Anda tetap bisa melihat peta, mencari lokasi, dan scan kode QR tanpa akun. Login hanya diperlukan jika Anda ingin menambah data baru, untuk menjaga kualitas dan akuntabilitas kontribusi.`,
        en: `Login is entirely optional — you can browse the map, search locations, and scan QR codes without an account. It's only required if you want to add new data, to keep contributions accurate and accountable.`,
      },
    },
    {
      id: 'permissions',
      question: {
        id: `Kenapa aplikasi meminta izin lokasi dan kamera? Aman kah?`,
        en: `It's asking for location and camera — is this safe?`,
      },
      answer: {
        id: `Aman, dan keduanya sepenuhnya opsional. Izin lokasi hanya digunakan untuk memusatkan peta ke posisi Anda — jika ditolak, peta tetap bisa digunakan secara normal. Kamera hanya aktif saat Anda memindai kode QR untuk menambah data baru — jika tidak tersedia, Anda bisa mengunggah foto kode QR dari galeri. Tidak ada lokasi atau gambar yang disimpan di server kami.`,
        en: `Safe, and both are entirely optional. Location permission only centers the map to your position — if denied, the map still works normally. Camera only activates when scanning a QR code to add new data — if unavailable, you can upload a QR image from your gallery instead. No location data or images are stored on our servers.`,
      },
    },
    {
      id: 'data-transparency',
      question: {
        id: `Bisakah saya melihat data yang digunakan di web ini?`,
        en: `Can I see the data powering this site?`,
      },
      answer: {
        id: `Ya! Semua data disimpan di Google Sheets yang dapat diakses publik. Data meliputi nama lokasi, koordinat, dan waktu kontribusi — tanpa informasi pribadi kontributor. Lihat langsung di <a href="${sheetUrl}" target="_blank" rel="noopener noreferrer">Google Sheets</a>.`,
        en: `Yes! All data is stored in a publicly accessible Google Sheets document, including location names, coordinates, and contribution timestamps — without contributor personal info. View it directly on <a href="${sheetUrl}" target="_blank" rel="noopener noreferrer">Google Sheets</a>.`,
      },
    },
    {
      id: 'data-freshness',
      question: { id: `Apakah data selalu up-to-date?`, en: `Is the data always up to date?` },
      answer: {
        id: `Data diambil langsung saat halaman dibuka, namun akurasi isi bergantung pada kontribusi pengguna. Jika menemukan data yang salah atau usang, silakan laporkan kepada kami — pengeditan dilakukan oleh admin.`,
        en: `Data is fetched live each time the page loads, but accuracy depends on user contributions. If you find incorrect or outdated data, please report it to us — edits are handled by admins.`,
      },
    },
    {
      id: 'contribute',
      question: {
        id: `Bagaimana cara menambah lokasi QRIS yang belum ada di peta?`,
        en: `How do I add a missing QRIS location?`,
      },
      answer: {
        id: `Login dengan akun Google, lalu klik tombol "+" di pojok kanan bawah peta. Ikuti langkah-langkahnya: scan kode QR → isi nama dan deskripsi → tandai lokasi di peta → simpan. Kiriman Anda akan diperiksa dan muncul di peta setelah disetujui.`,
        en: `Sign in with Google, then tap the "+" button at the bottom-right of the map. Follow the steps: scan the QR code → enter name and description → pin the location on the map → save. Your submission will be checked and appear on the map once approved.`,
      },
    },
    {
      id: 'moderation',
      question: {
        id: `Bagaimana proses moderasi kiriman baru?`,
        en: `How does moderation work for new submissions?`,
      },
      answer: {
        id: `Setiap kiriman dari pengguna biasa diperiksa terlebih dahulu: keabsahan QRIS, duplikat, dan keberadaan masjid di lokasi tersebut. AI dapat membantu mencocokkan nama merchant QRIS dengan nama masjid, dan kiriman yang jelas cocok dapat disetujui otomatis. Selain itu, kiriman masuk ke status pending dan ditinjau oleh admin — AI tidak pernah menolak kiriman. Jika disetujui, entri langsung tampil di peta untuk semua pengguna. Selama menunggu, Anda dapat melihat kiriman sendiri dengan label "Menunggu persetujuan admin". Proses ini menjaga kualitas data dan mencegah penyalahgunaan.`,
        en: `Every submission from a regular user is checked first: whether the QRIS is valid, whether it is a duplicate, and whether there is a mosque at that location. AI may help match the QRIS merchant name to the mosque name, and clear matches can be approved automatically. Everything else enters a pending state and is reviewed by an admin — AI never rejects a submission. Once approved, the entry appears on the map for all users. While waiting, you can see your own submission labeled "Pending admin approval". This process maintains data quality and prevents misuse.`,
      },
    },
    {
      id: 'offline',
      question: {
        id: `Bisakah saya menggunakan aplikasi ini saat offline?`,
        en: `Can I use the app offline?`,
      },
      answer: {
        id: `Ya, <strong>setelah setidaknya satu kali membuka aplikasi saat online</strong>. Kunjungan pertama menginstal service worker yang menyimpan cache aplikasi dan data lokasi ke perangkat Anda. Setelah itu, Anda dapat membuka dan menggunakan InfaQRIS tanpa koneksi internet — termasuk melihat kode QR dan mencari lokasi. Jika koneksi terputus saat aplikasi terbuka dan Anda sudah masuk, Anda tetap dapat menambah data baru; perubahan tersimpan di perangkat dan otomatis dikirim ke server saat koneksi kembali. Ubin peta pada area yang pernah dikunjungi juga tersedia secara offline. Jika aplikasi menampilkan pesan "offline" saat pertama kali dibuka tanpa koneksi, itu karena cache belum terbentuk — coba buka dulu saat online, kemudian fitur offline akan aktif.`,
        en: `Yes, <strong>after at least one online visit</strong>. The first visit installs a service worker that caches the app shell and location data to your device. After that, you can open and use InfaQRIS without an internet connection — including viewing QR codes and searching locations. If you lose your connection while signed in with the app open, you can still add new entries; changes are saved on your device and automatically synced to the server when connectivity returns. Map tiles for previously visited areas are also available offline. If the app shows an "offline" message the very first time you open it without a connection, that's because the cache hasn't been built yet — open it once while online first, and offline support will be active from then on.`,
      },
    },
    {
      id: 'contribute-platform',
      question: {
        id: `Bagaimana jika saya ingin berkontribusi pada pengembangan platform ini?`,
        en: `What if I want to contribute to this platform?`,
      },
      answer: {
        id: `Kami sangat terbuka untuk saran, ide fitur, atau laporan bug. Silakan buat issue di repositori GitHub kami di <a href="https://github.com/jarooda/infaqris" target="_blank" rel="noopener noreferrer">github.com/jarooda/infaqris</a>.`,
        en: `We welcome suggestions, feature ideas, or bug reports. Please open an issue on our GitHub repository at <a href="https://github.com/jarooda/infaqris" target="_blank" rel="noopener noreferrer">github.com/jarooda/infaqris</a>.`,
      },
    },
    {
      id: 'report',
      question: {
        id: `Bagaimana cara melaporkan data yang tidak akurat jika saya tidak punya akun?`,
        en: `How do I report inaccurate data without logging in?`,
      },
      answer: {
        id: `Klik tombol "Laporkan data tidak akurat" di halaman detail lokasi. Aplikasi email Anda akan terbuka dengan nama dan tautan lokasi sudah terisi; tambahkan apa yang tidak akurat, lalu kirim. Jika tidak terbuka, hubungi kami di <a href="mailto:me@jaluwibowo.id">me@jaluwibowo.id</a>.`,
        en: `Click the "Report inaccurate data" button on the location detail page. Your email app opens with the location name and link filled in; add what is inaccurate and send it. If it doesn't open, reach us at <a href="mailto:me@jaluwibowo.id">me@jaluwibowo.id</a>.`,
      },
    },
  ]
}

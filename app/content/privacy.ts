interface PrivacyContent {
  lastUpdated: string
  // Bodies are trusted HTML, rendered with v-html.
  sections: { title: string; body: string }[]
}

export const PRIVACY: Record<'id' | 'en', PrivacyContent> = {
  id: {
    lastUpdated: 'Desember 2026',
    sections: [
      {
        title: 'Data yang kami kumpulkan',
        body: `<p>Ketika Anda login dengan akun Google, kami menyimpan <strong>alamat email</strong> Anda di cookie sesi yang terenkripsi untuk keperluan autentikasi. Email ini juga disimpan di Google Sheets sebagai identitas kontributor pada setiap entri yang Anda tambahkan.</p>
<p>Ketika Anda menambahkan entri baru, kami menyimpan <strong>koordinat lokasi</strong> yang Anda tandai di peta, beserta nama dan deskripsi yang Anda tulis.</p>`,
      },
      {
        title: 'Bagaimana data digunakan',
        body: `<ul class="list-disc pl-5 space-y-1"><li>Autentikasi — memverifikasi identitas Anda sebelum menerima kontribusi</li><li>Moderasi — admin menggunakan email kontributor untuk meninjau dan menghubungi jika diperlukan</li><li>Akuntabilitas — setiap entri mencatat siapa yang menambahkan dan kapan</li></ul>
<p>Email Anda <strong>tidak ditampilkan</strong> kepada pengguna lain melalui API atau halaman publik aplikasi ini.</p>`,
      },
      {
        title: 'Di mana data disimpan',
        body: `<p>Semua data lokasi dan informasi kontributor disimpan di <strong>Google Sheets</strong> yang dikelola oleh pengelola platform. Data ini hanya dapat diakses oleh admin. Tampilan publik yang ditautkan di FAQ hanya menampilkan nama lokasi, koordinat, dan waktu kontribusi — tanpa email.</p>`,
      },
      {
        title: 'Berapa lama data disimpan',
        body: `<p>Data disimpan selama platform ini aktif beroperasi, atau hingga Anda meminta penghapusan. Cookie sesi berakhir dalam 30 hari atau saat Anda logout.</p>`,
      },
      {
        title: 'Hak Anda',
        body: `<p>Anda berhak meminta penghapusan data pribadi Anda (email dan entri yang Anda kontribusikan) kapan saja. Hubungi kami di <a href="mailto:me@jaluwibowo.id" class="text-(--accent) hover:underline">me@jaluwibowo.id</a> dengan subjek "Hapus data saya".</p>`,
      },
      {
        title: 'Layanan pihak ketiga',
        body: `<ul class="list-disc pl-5 space-y-1"><li><strong>Google Sign-In</strong> — digunakan untuk autentikasi; tunduk pada <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="text-(--accent) hover:underline">Kebijakan Privasi Google</a></li><li><strong>Google Sheets API</strong> — digunakan sebagai basis data; data disimpan di infrastruktur Google</li><li><strong>Cloudflare Turnstile</strong> — digunakan untuk verifikasi manusia pada formulir tambah lokasi</li><li><strong>OpenStreetMap / CartoDB / Photon (Komoot)</strong> — digunakan untuk tampilan peta dan untuk memeriksa apakah ada masjid di lokasi yang Anda tandai; koordinat kiriman dikirim tanpa identitas Anda</li><li><strong>Vikey (layanan AI) dan penyedia model AI-nya</strong> — dapat digunakan untuk membantu meninjau kiriman; menerima nama, deskripsi, nama merchant dan kota QRIS, serta alamat masjid di sekitar lokasi, tetapi bukan email Anda. Penyedia model dapat menyimpan data tersebut untuk waktu terbatas</li></ul>`,
      },
      {
        title: 'Kontak',
        body: `<p>Pertanyaan atau permintaan terkait privasi: hubungi <a href="mailto:me@jaluwibowo.id" class="text-(--accent) hover:underline">me@jaluwibowo.id</a>.</p>`,
      },
    ],
  },
  en: {
    lastUpdated: 'December 2026',
    sections: [
      {
        title: 'What we collect',
        body: `<p>When you sign in with Google, we store your <strong>email address</strong> in an encrypted session cookie for authentication. This email is also stored in Google Sheets as the contributor identity on each entry you add.</p>
<p>When you add a new entry, we store the <strong>location coordinates</strong> you pin on the map, along with the name and description you provide.</p>`,
      },
      {
        title: "How it's used",
        body: `<ul class="list-disc pl-5 space-y-1"><li>Authentication — verifying your identity before accepting contributions</li><li>Moderation — admins use contributor email to review and follow up if needed</li><li>Accountability — each entry records who added it and when</li></ul>
<p>Your email is <strong>not exposed</strong> to other users via the API or any public page of this app.</p>`,
      },
      {
        title: "Where it's stored",
        body: `<p>All location data and contributor information is stored in <strong>Google Sheets</strong> managed by the platform owner. This data is only accessible by admins. The public view linked in the FAQ only shows location names, coordinates, and timestamps — no emails.</p>`,
      },
      {
        title: 'Retention',
        body: `<p>Data is retained for as long as this platform is active, or until you request deletion. Session cookies expire after 30 days or when you log out.</p>`,
      },
      {
        title: 'Your rights',
        body: `<p>You may request deletion of your personal data (email and any entries you contributed) at any time. Contact us at <a href="mailto:me@jaluwibowo.id" class="text-(--accent) hover:underline">me@jaluwibowo.id</a> with the subject "Delete my data".</p>`,
      },
      {
        title: 'Third-party services',
        body: `<ul class="list-disc pl-5 space-y-1"><li><strong>Google Sign-In</strong> — used for authentication; subject to <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" class="text-(--accent) hover:underline">Google's Privacy Policy</a></li><li><strong>Google Sheets API</strong> — used as database; data stored on Google infrastructure</li><li><strong>Cloudflare Turnstile</strong> — used for human verification on the add-location form</li><li><strong>OpenStreetMap / CartoDB / Photon (Komoot)</strong> — used for map rendering and to check whether there is a mosque at the location you pin; submission coordinates are sent without your identity</li><li><strong>Vikey (AI service) and its AI model providers</strong> — may be used to help review submissions; receives the name, description, QRIS merchant name and city, and the address of mosques near the pin, but not your email. Model providers may retain this data for a limited time</li></ul>`,
      },
      {
        title: 'Contact',
        body: `<p>Privacy questions or requests: contact <a href="mailto:me@jaluwibowo.id" class="text-(--accent) hover:underline">me@jaluwibowo.id</a>.</p>`,
      },
    ],
  },
}

# PRODUCT REQUIREMENT DOCUMENT (PRD)

## Aeolus Studio — Official Agency Website & Web Configurator Engine

---

## 1. Identitas Brand & Filosofi Nama

* **Nama Perusahaan:** **Aeolus Studio** (atau **Aeolus Web Dev**)
* **Tagline:** *"Powering Your Digital Presence with Speed & Precision"*
* **Filosofi Nama:** 
  Diambil dari mitologi Yunani, **Aeolus** adalah penguasa dan penjaga angin yang memberikan arah dan dorongan bagi kapal-kapal untuk berlayar. **Aeolus Studio** hadir sebagai "angin pendorong" bagi para pemilik bisnis di Indonesia untuk mempercepat pertumbuhan digital mereka melalui website yang cepat, efisien, dan berorientasi pada konversi penjualan.

---

## 2. Ringkasan & Tujuan Produk

Website ini berfungsi sebagai platform digital resmi **Aeolus Studio** yang dirancang untuk memamerkan jasa pembuatan website hemat biaya serta mengonversi pengunjung (*traffic*) menjadi calon klien aktif secara instan (*frictionless*).

Fokus utama produk ini terletak pada **User Experience (UX) pemesanan instan** tanpa perlu *backend server* berbayar, yaitu dengan memanfaatkan **Form Configurator**, generator ringkasan order (**Copy-Inform**), serta enkripsi data yang langsung terhubung ke **WhatsApp Admin Aeolus**.

---

## 3. Platform & Infrastruktur Deployment

* **Hosting Target:** Vercel (Production & Staging).
* **Arsitektur:** Static Site Generation (SSG) / Single Page Application (SPA).
* **Tech Stack:** React (Vite) / Next.js / HTML5 + Tailwind CSS.
* **Biaya Server & Deployment:** **Rp 0 / Gratis** (Memanfaatkan Free Hobby Tier Vercel selamanya).
* **SSL / Keamanan:** Otomatis aktif via Vercel Edge Network.

---

## 4. Spesifikasi Fitur Utama (Functional Requirements)

### F1: Form Configurator & Generator "Copy-Inform"
Mekanisme formulir interaktif di mana input klien secara *real-time* dirangkai menjadi pesan teks terstruktur.

* **Logika Pengerjaan (Client-Side):**
  1. Klien mengisi kolom-kolom *brief* dasar.
  2. Sistem secara *real-time* membentuk format ringkasan teks (*live preview*) di layar.
  3. Menyediakan dua tombol aksi utama:
     * **Tombol 1: "Kirim via WhatsApp"** (Membuka aplikasi WhatsApp / WA Web dengan teks yang sudah terisi otomatis ke Admin Aeolus).
     * **Tombol 2: "Salin Ringkasan (Copy-Inform)"** (Menyalin teks ringkasan ke *clipboard* perangkat klien sebagai cadangan jika *pop-up* WhatsApp diblokir browser).

* **Struktur Teks Output "Copy-Inform":**
  ```text
  *HALLO ADMIN AEOLUS STUDIO, SAYA INGIN ORDER WEBSITE*
  --------------------------------------------------
  • Nama Klien : [Input Nama]
  • Nama Bisnis: [Input Bisnis]
  • Paket      : [Paket Starter / Business / Professional]
  • Domain     : [namabisnis.com]
  • Warna Tema : [Dominan Hitam/Hijau/dll]
  • Link Aset  : [Link Drive / Dikirim via WA]
  --------------------------------------------------
  Mohon dihitung total DP & estimasi pengerjaannya, terima kasih!
  ```

### F2: Dynamic Package Selector & Smooth Scroll
Fitur penyeleksi paket harga interaktif yang terhubung langsung dengan Form Configurator.

* **Logika Kerja:**
  * Pada tabel harga (Paket Starter Rp 400rb / Business Rp 1jt / Professional Rp 3jt), terdapat tombol **"Pilih Paket Ini"**.
  * Saat tombol diklik, sistem otomatis memilih (*select*) opsi paket tersebut di dalam Form Configurator di bawahnya.
  * Layar secara otomatis melakukan *smooth scroll* langsung menuju area formulir.

### F3: WhatsApp Payload Encoder Engine
Modul JavaScript yang bertugas mengonversi string teks ringkasan menjadi format *URL-encoded* resmi untuk API WhatsApp `wa.me`.

* **Spesifikasi Logika:**
  * **Target Number:** `628xxxxxxxxxx` (Nomor Admin Aeolus Studio).
  * **Sanitasi String:** Mengonversi karakter khusus, spasi, dan baris baru (`\n`) menjadi `%20` dan `%0A`.
  * **API Endpoint:** `https://wa.me/628xxxxxxxxxx?text=[ENCODED_PAYLOAD]`
  * **Fallback Notification:** Jika fitur *clipboard* aktif saat menekan tombol "Salin Ringkasan", tampilkan pesan *Toast Notification* visual: *"Ringkasan order berhasil disalin!"*.

### F4: Floating WhatsApp Quick Contact
Tombol WhatsApp melayang (*Floating Widget*) yang berada di sudut kanan bawah layar.

* **Fungsi:** Untuk calon klien yang ingin berkonsultasi terlebih dahulu tanpa mengisi formulir lengkap.
* **Pesan Default:**
  `"Halo Admin Aeolus Studio, saya mau konsultasi pembuatan website dulu nih."`

---

## 5. Skema Data State & Data Flow (Front-End)

```
[ Form Input Klien ] ──> [ React/JS State Manager ]
                                  │
                ┌─────────────────┴─────────────────┐
                ▼                                   ▼
[ Copy-Inform (Clipboard API) ]     [ WA Payload Encoder ]
`navigator.clipboard.writeText()`   `https://wa.me/628...?text=...`
```

### JSON Schema Input Data (State):
```json
{
  "client_name": "String (Wajib)",
  "business_name": "String (Wajib)",
  "package_selected": "Starter (Rp 400k) | Business (Rp 1m) | Professional (Rp 3m)",
  "domain_name": "String (Wajib)",
  "color_theme": "String (Opsional)",
  "drive_link": "String (Opsional)",
  "notes": "String (Opsional)"
}
```

---

## 6. Spesifikasi Non-Fungsional (Performance & Quality)

1. **Kecepatan Loading (Core Web Vitals):**
   * Target Largest Contentful Paint (LCP) < 1.2 detik.
   * Total Blocking Time (TBT) < 50 ms.
2. **Form Validation (Client-Side):**
   * Kolom *Nama*, *Nama Bisnis*, dan *Pilihan Paket* wajib diisi (*required*). Tombol WhatsApp tidak dapat diklik sebelum data utama terisi demi mencegah pesan kosong.
3. **Cross-Browser Compatibility:**
   * Kompatibel penuh di Chrome, Safari Mobile (iOS), Firefox, Edge, dan Android Webview.

---

## 7. Panduan Deployment ke Vercel

Sistem ini sangat mudah di-deploy ke Vercel secara gratis melalui GitHub:

```bash
# 1. Inisialisasi Git pada proyek web Aeolus
git init
git add .
git commit -m "feat: setup website Aeolus Studio dengan WA configurator"

# 2. Push ke Repository GitHub
git remote add origin https://github.com/USERNAME/aeolus-studio-web.git
git branch -M main
git push -u origin main

# 3. Hubungkan ke Vercel Dashboard
# - Login ke vercel.com
# - Pilih "Add New" > "Project"
# - Import repository 'aeolus-studio-web' dari GitHub
# - Klik "Deploy" (Selesai dalam < 1 menit)
```
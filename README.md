# PID Maze - Bean Robotics Lab

Simulasi robotika berbasis web untuk mempelajari, menyetel, dan memvisualisasikan algoritma kendali **PID (Proportional–Integral–Derivative)** pada robot *differential-drive* bertipe *wall-following* di dalam arena labirin 2D menggunakan pemindai **LiDAR 180°**.

---

## Fitur Utama

- **Tuning PID Real-Time ($K_p, K_i, K_d$)**
  - Ubah nilai $K_p$, $K_i$, dan $K_d$ secara langsung saat robot berjalan melalui *slider* presisi atau input angka.
  - Tersedia preset perilaku instan (**Optimal**, **Hanya P / Osilasi**, **Teredam Kuat**, dan **Agresif**) serta rincian sinyal langsung ($P$, $I$, $D$, dan $u(t)$).
  - Dilengkapi fitur *anti-windup* pada suku integral, pembatasan lonjakan derivatif di tikungan, serta tombol **Beri Gangguan** untuk menguji respons pemulihan PID.

- **Pemindai LiDAR 180° Penuh**
  - Memancarkan 61 sinar dari $-90^\circ$ (kiri) hingga $+90^\circ$ (kanan) dengan visualisasi kipas pemindaian, titik tumbukan dinding, dan vektor *setpoint*.
  - Menghitung jarak tegak lurus dinding acuan, kemiringan sudut terhadap dinding, dan jarak aman depan untuk manuver tikungan $90^\circ$ maupun jalan buntu.
  - Tersedia sakelar **Derau Sensor LiDAR** untuk mensimulasikan kebisingan sensor di dunia nyata.

- **Kontrol Kecepatan Motor Diferensial Intuitif**
  - Atur **Kecepatan Dasar Motor**, tombol cepat (*Pelan*, *Normal*, *Cepat*), **Batas Kecepatan Maks**, **Bias / Drift Motor**, sisi **Dinding Acuan** (Kiri / Kanan), dan **Target Jarak Dinding (Setpoint)** mulai dari `3 cm` hingga `48 cm`.
  - Pantau bar PWM dan kecepatan aktual (`cm/s`) **Motor Kiri** dan **Motor Kanan** secara langsung.

- **Grafik Error Real-Time Responsif**
  - Menampilkan kurva $e(t)$ dalam jendela gulir 15 detik dengan opsi menampilkan komponen $P$, $I$, dan $D$.
  - Menyajikan metrik **Error Saat Ini**, **Rata-rata |Error| (MAE)**, **Puncak |Error|**, status kendali, serta *hover crosshair* untuk membaca nilai historis pada titik waktu tertentu.

- **Preset Labirin & Editor Dinding Kustom**
  - 5 arena siap pakai: *Koridor S & Tikungan Klasik*, *Labirin Spiral 90°*, *Chicane & Slalom Sempit*, *Labirin Cabang & Buntu*, dan *Arena Terbuka*.
  - Mode **Editor Dinding** untuk menggambar atau menghapus dinding dengan klik-dan-seret, memindahkan titik awal (*spawn*) dan memutar arah robot, serta **menyimpan labirin kustom dengan nama khusus** ke `localStorage` browser.

- **Antarmuka Dwibahasa & Pintasan Keyboard**
  - Sakelar bahasa **Indonesia (`ID`)** dan **Inggris (`EN`)** secara instan.
  - Pintasan keyboard: `Space` untuk **Mulai / Jeda**, `R` untuk **Reset** posisi robot.

---

## Teknologi yang Digunakan

- **React 19** + **TypeScript**
- **Vite**
- **Tailwind CSS v4**
- **HTML5 Canvas** (rendering arena & LiDAR 180° beresolusi tinggi) & **SVG** (grafik *error* responsif)
- **Lucide React** (ikon antarmuka)

---

## Prasyarat

Pastikan perangkat Anda sudah terpasang:
- **Node.js** versi **20 LTS** atau **22 LTS** (sudah termasuk `npm`) — dapat diunduh di [nodejs.org](https://nodejs.org/).
- Browser modern (Chrome, Edge, Firefox, atau Safari).

> **Catatan:** Aplikasi simulasi ini berjalan 100% di sisi browser (*client-side*), sehingga tidak memerlukan API key atau konfigurasi database untuk dijalankan secara lokal.

---

## Langkah Menjalankan Secara Lokal

1. **Masuk ke direktori proyek** melalui Terminal (Mac/Linux) atau Command Prompt / PowerShell (Windows):
   ```bash
   cd path/ke/folder-project
   ```

2. **Pasang seluruh dependensi** (cukup dijalankan sekali di awal):
   ```bash
   npm install
   ```

3. **Jalankan server pengembangan lokal**:
   ```bash
   npm run dev
   ```

4. **Buka aplikasi di browser** dengan mengunjungi:
   ```text
   http://localhost:3000
   ```

---

## Skrip Tambahan

- **Memeriksa tipe TypeScript (`lint`):**
  ```bash
  npm run lint
  ```
- **Membuat build produksi (output di folder `dist/`):**
  ```bash
  npm run build
  ```
- **Pratinjau hasil build produksi secara lokal:**
  ```bash
  npm run preview
  ```

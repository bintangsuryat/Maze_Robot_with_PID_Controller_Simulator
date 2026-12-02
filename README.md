# PID Maze - Bean Robotics Lab

Simulasi robotika berbasis web untuk mempelajari, menyetel, dan memvisualisasikan algoritma kendali **PID (Proportional–Integral–Derivative)** pada robot *differential-drive* bertipe *wall-following* di dalam arena labirin 2D menggunakan pemindai **LiDAR 180°**.

---
<img width="1920" height="1080" alt="Screenshot 2026-12-02 160029" src="https://github.com/user-attachments/assets/b6aa6aeb-5c52-4fb5-8a6c-b72aea4d394a" />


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
- **Node.js** versi **20 LTS** atau **22 LTS** (sudah termasuk `npm`).
- **Browser modern** (Google Chrome, Microsoft Edge, Mozilla Firefox, atau Brave).

> **Catatan:** Aplikasi simulasi ini berjalan 100% di sisi browser (*client-side*), sehingga tidak memerlukan API key atau konfigurasi database untuk dijalankan secara lokal.

---

## Tutorial Menjalankan di Ubuntu (Linux)

### 1. Instal Node.js & npm (jika belum terpasang)
Buka **Terminal** (`Ctrl + Alt + T`) lalu jalankan perintah berikut untuk memasang Node.js 22 LTS melalui NodeSource:

```bash
sudo apt update
sudo apt install -y curl unzip
curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
sudo apt install -y nodejs
```

Verifikasi instalasi dengan mengecek versinya:
```bash
node -v
npm -v
```

### 2. Masuk ke Folder Proyek (`Maze_Robot_with_PID_Controller_Simulator`)
Jika Anda mengunduh dari GitHub via `git clone` atau file `.zip`, masuk ke folder proyeknya:
```bash
# Jika clone dari GitHub:
git clone https://github.com/<username>/Maze_Robot_with_PID_Controller_Simulator.git
cd Maze_Robot_with_PID_Controller_Simulator

# Atau jika ekstrak dari file .zip:
unzip Maze_Robot_with_PID_Controller_Simulator.zip -d ~/Maze_Robot_with_PID_Controller_Simulator
cd ~/Maze_Robot_with_PID_Controller_Simulator
```

### 3. Pasang Dependensi & Jalankan Aplikasi
```bash
npm install
npm run dev
```

Buka browser Anda dan kunjungi:
```text
http://localhost:3000
```
Untuk menghentikan server kapan saja, tekan `Ctrl + C` di Terminal.

---

## Tutorial Menjalankan di Windows OS

### 1. Instal Node.js & npm (jika belum terpasang)
1. Unduh installer **Node.js LTS (v20 atau v22)** dari situs resmi [nodejs.org](https://nodejs.org/) (pilih installer `.msi` untuk Windows).
2. Jalankan installer dan klik **Next** hingga selesai (biarkan opsi bawaan agar `node` dan `npm` otomatis masuk ke *System PATH*).
3. Buka **Command Prompt (CMD)** atau **PowerShell** (tekan `Win + R`, ketik `cmd` atau `powershell`, lalu `Enter`) dan cek versi:
   ```cmd
   node -v
   npm -v
   ```

> **Catatan PowerShell:** Jika muncul pesan error *running scripts is disabled on this system* saat menjalankan `npm` di PowerShell, gunakan **Command Prompt (CMD)** atau jalankan perintah ini sekali di PowerShell:
> ```powershell
> Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
> ```

### 2. Masuk ke Folder Proyek (`Maze_Robot_with_PID_Controller_Simulator`)
1. Unduh/ekstrak file `.zip` dari GitHub (atau `git clone`) sehingga folder proyek bernama `Maze_Robot_with_PID_Controller_Simulator` (misalnya di `D:\Projects\Maze_Robot_with_PID_Controller_Simulator`).
2. Di **Command Prompt** atau **PowerShell**, masuk ke folder proyek tersebut:
   ```cmd
   cd /d D:\Projects\Maze_Robot_with_PID_Controller_Simulator
   ```
   *(Di PowerShell cukup gunakan `cd D:\Projects\Maze_Robot_with_PID_Controller_Simulator`)*

### 3. Pasang Dependensi & Jalankan Aplikasi
```cmd
npm install
npm run dev
```

Buka browser (Chrome / Edge / Firefox) dan akses:
```text
http://localhost:3000
```
Untuk menghentikan server lokal, tekan `Ctrl + C` lalu ketik `Y` jika diminta konfirmasi.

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

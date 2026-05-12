# BuMi — Building Maintenance Monitoring Integration
## Dokumentasi Implementasi Lengkap v4.1

> **Dibuat oleh:** Curiousity by Adha (BTS Batch 5) — PT. Bintang Toedjoe  
> **Versi:** 4.1 Production  
> **Stack:** Vanilla HTML + CSS + JavaScript · Google Apps Script · Google Spreadsheet · Google Drive  
> **Status:** Production-ready, fully implemented

---

## Daftar Isi

1. [Gambaran Umum Sistem](#1-gambaran-umum-sistem)
2. [Arsitektur & Flow Sistem](#2-arsitektur--flow-sistem)
3. [Struktur Folder Project](#3-struktur-folder-project)
4. [Akun & Role Sistem](#4-akun--role-sistem)
5. [Setup Google Spreadsheet](#5-setup-google-spreadsheet)
6. [Setup Google Drive Folder](#6-setup-google-drive-folder)
7. [Setup Google Apps Script (Code.gs)](#7-setup-google-apps-script-codegs)
8. [Deploy Web App (GAS)](#8-deploy-web-app-gas)
9. [Menghubungkan GAS URL ke Frontend (script.js)](#9-menghubungkan-gas-url-ke-frontend-scriptjs)
10. [Menjalankan Project di Lokal (VS Code + Live Server)](#10-menjalankan-project-di-lokal-vs-code--live-server)
11. [Demo Mode — Testing Tanpa GAS](#11-demo-mode--testing-tanpa-gas)
12. [Panduan Testing Lengkap](#12-panduan-testing-lengkap)
13. [Referensi Lengkap Variabel & Field Name](#13-referensi-lengkap-variabel--field-name)
14. [Referensi Endpoint GAS API](#14-referensi-endpoint-gas-api)
15. [Struktur Spreadsheet Detail](#15-struktur-spreadsheet-detail)
16. [Alur Upload Foto ke Google Drive](#16-alur-upload-foto-ke-google-drive)
17. [Logika Status & Threshold IPAL](#17-logika-status--threshold-ipal)
18. [Troubleshooting Error Umum](#18-troubleshooting-error-umum)
19. [Bug & Temuan Teknis](#19-bug--temuan-teknis)
20. [Best Practice & Maintenance](#20-best-practice--maintenance)

---

## 1. Gambaran Umum Sistem

BuMi adalah sistem monitoring pemeliharaan gedung berbasis web yang menggabungkan:

- **Frontend** statis (HTML/CSS/JS) yang dapat dijalankan langsung dari browser tanpa server backend
- **Google Apps Script (GAS)** sebagai backend API serverless yang menerima data POST dan melayani data GET
- **Google Spreadsheet** sebagai database utama yang menyimpan semua data operasional
- **Google Drive** sebagai penyimpanan foto/dokumentasi

Sistem menangani dua domain pemeliharaan secara terpisah:

| Domain | Teknisi | Supervisor | Sheet | Drive Folder |
|--------|---------|------------|-------|--------------|
| IPAL (Instalasi Pengolahan Air Limbah) | Teknisi IPAL | Supervisor IPAL | `Monitoring IPAL` | `BUMI - Monitoring IPAL` |
| AC (Air Conditioner) | Teknisi AC | Supervisor AC | `Maintenance AC` | `BUMI - Maintenance AC` |

---

## 2. Arsitektur & Flow Sistem

### 2.1 Flow Utama — Input Data

```
[Teknisi membuka website di browser]
          │
          ▼
[Login dengan NIK + Password]
    (autentikasi lokal di script.js — array USERS)
          │
          ▼ (login berhasil)
[buildAppShell(user) dipanggil]
    → Render sidebar, topbar, section-dashboard, section-input
          │
          ▼
[Teknisi mengisi form Input Data]
    IPAL → form#form-ipal     (attachIPALForm)
    AC   → form#form-ac       (attachACForm)
          │
          ▼ (klik submit)
[Validasi field wajib di frontend]
    → vField(), vSelect(), vFile(), vRadio()
          │
          ▼ (semua valid)
[Foto dikonversi ke Base64]
    → fileToBase64(file)  — menggunakan FileReader API
          │
          ▼
[gasPost(payload) dipanggil]
    → fetch(GAS_URL, { method:'POST', mode:'no-cors', body: JSON.stringify(payload) })
          │
          ▼
[Google Apps Script — doPost(e)]
    → parse payload.formType ('IPAL' atau 'AC')
    → handleIPALSubmit(p) ATAU handleACSubmit(p)
          │
          ├─── [Upload foto ke Google Drive]
          │         uploadToDrive(base64, fileName, folderName)
          │         → getOrCreateDriveFolder(name)
          │         → Utilities.base64Decode(base64Data)
          │         → folder.createFile(blob)
          │         → file.setSharing(ANYONE_WITH_LINK, VIEW)
          │         → return file.getUrl()
          │
          └─── [Append row ke Google Spreadsheet]
                    SpreadsheetApp.openById(SPREADSHEET_ID)
                    → getOrCreateSheet(ss, SHEET_IPAL / SHEET_AC)
                    → ensureIPALHeader / ensureACHeader (auto-create header)
                    → sheet.appendRow([...29 kolom / ...15 kolom...])
                              │
                              ▼
                    [Data tersimpan di Spreadsheet]
```

### 2.2 Flow Utama — Membaca Dashboard (Supervisor)

```
[Supervisor login]
          │
          ▼
[buildAppShell(user) dipanggil]
    supervisor-ipal → loadIPALDashboard()
    supervisor-ac   → loadACDashboard('monthly')
          │
          ▼
[gasFetch(params) dipanggil]
    → fetch(GAS_URL + ?action=getIPALLatest&...)
          │
          ▼
[Google Apps Script — doGet(e)]
    → switch(p.action):
        getIPALLatest  → getIPALLatest()
        getIPALChart   → getIPALChart(p.date)
        getIPALHistory → getIPALHistory()
        getACStats     → getACStats(p.period)
        getACHistory   → getACHistory(p.period, p.unit)
        getOwnHistory  → getOwnHistory(p.role, p.nik)
          │
          ▼
[GAS membaca Spreadsheet → return JSON]
          │
          ▼
[Frontend render hasil]
    IPAL → renderIPALMonitorCards(data)  — gauge SVG + flow cards
         → renderIPALChart(data, zone, param)  — Chart.js line chart
    AC   → renderACTopList(containerId, dataObj, topN)  — ranking bars
         → renderACCompletionChart(period)  — Chart.js line chart
```

### 2.3 Flow Upload Foto

```
[User memilih foto di upload area]
    input#ipal-foto-svi     (IPAL — SVI30 photo)
    input#ac-foto-rusak     (AC — foto kerusakan)
    input#ac-foto-fix       (AC — foto setelah perbaikan)
          │
          ▼
[initUpload() — preview lokal dengan URL.createObjectURL]
    validasi: size max 5MB
          │
          ▼ (saat submit form)
[fileToBase64(file)]
    FileReader.readAsDataURL → split(',')[1]
          │
          ▼
[Dikirim dalam payload gasPost]
    fotoSviBase64   / namaFotoSvi    (IPAL)
    fotoRusakBase64 / namaFotoRusak  (AC rusak)
    fotoFixBase64   / namaFotoFix    (AC fix)
          │
          ▼
[GAS: uploadToDrive(base64Data, fileName, folderName)]
    → detectMimeType(fileName) → image/jpeg, image/png, dst.
    → Utilities.base64Decode(base64Data)
    → Utilities.newBlob(decoded, mimeType, fileName)
    → folder.createFile(blob)
    → file.setSharing(ANYONE_WITH_LINK, VIEW)
    → return file.getUrl()
          │
          ▼
[URL Drive disimpan di Spreadsheet]
    IPAL → kolom AB: URL Foto SVI30
    AC   → kolom K: URL Foto Kerusakan
    AC   → kolom N: URL Foto Setelah Fix
          │
          ▼
[Dashboard menampilkan link]
    <a href="${fotoSviUrl}" target="_blank" class="history-link">Lihat</a>
```

### 2.4 Mode Demo vs. Produksi

```javascript
// script.js — baris 226
const IS_DEMO = !GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID');
```

Jika `GAS_URL` masih berisi `YOUR_DEPLOYMENT_ID`, sistem otomatis masuk **Demo Mode**:
- Semua `gasFetch()` → dipanggil `getDemoData(params)` — data random dari fungsi `buildDemo*`
- Semua `gasPost()` → log ke console, tidak ada data dikirim ke GAS
- Dashboard, chart, history semuanya berjalan dengan data dummy
- **Tidak perlu setup apapun** untuk melihat tampilan aplikasi

---

## 3. Struktur Folder Project

```
bumi-v4.1/
├── index.html        ← Entry point aplikasi, halaman login + container app
├── style.css         ← Semua styling (theme light/dark, komponen, layout)
├── script.js         ← Semua logika aplikasi (2080 baris)
└── Code.gs           ← Google Apps Script backend (687 baris)
```

> **Catatan:** Project ini adalah single-page application (SPA) murni. Tidak ada framework, tidak ada `node_modules`, tidak ada build step. Semua berjalan langsung di browser.

### File yang Perlu Dimodifikasi untuk Deploy

| File | Baris | Yang Perlu Diubah |
|------|-------|-------------------|
| `script.js` | 11 | `GAS_URL` → URL deployment GAS Anda |
| `Code.gs` | 11 | `SPREADSHEET_ID` → ID spreadsheet Anda |

---

## 4. Akun & Role Sistem

Autentikasi menggunakan array statis `USERS` di `script.js` baris 15–20. **Tidak ada database**, tidak ada server auth.

```javascript
const USERS = [
  { nik:'K001', password:'ipal123',    nama:'Saepul',  role:'teknisi-ipal',   avatarLetter:'S' },
  { nik:'K002', password:'ac123',      nama:'Nasikin', role:'teknisi-ac',      avatarLetter:'N' },
  { nik:'K003', password:'spvipal123', nama:'Safril',  role:'supervisor-ipal', avatarLetter:'S' },
  { nik:'K004', password:'spvac123',   nama:'Ria',     role:'supervisor-ac',   avatarLetter:'R' },
];
```

### Perbedaan Fitur per Role

| Role | Dashboard | Input Data | History | Aksi GAS |
|------|-----------|-----------|---------|----------|
| `teknisi-ipal` | Statistik personal + riwayat input sendiri | Form IPAL | Embedded di dashboard | `getOwnHistory` (filter NIK) |
| `teknisi-ac` | Statistik personal + riwayat input sendiri | Form AC | Embedded di dashboard | `getOwnHistory` (filter NIK) |
| `supervisor-ipal` | Gauge realtime + chart IPAL | Form IPAL (input manual) | Section terpisah — semua data | `getIPALLatest`, `getIPALChart`, `getIPALHistory` |
| `supervisor-ac` | Analytics AC (Top-N, timeline) | Form AC (input manual) | Section terpisah — semua data | `getACStats`, `getACHistory` |

### Menambah/Mengubah Akun

Edit array `USERS` di `script.js`:

```javascript
const USERS = [
  { nik:'K001', password:'ipal123',    nama:'Saepul',  role:'teknisi-ipal',   avatarLetter:'S' },
  // Tambahkan baris baru di sini:
  { nik:'K005', password:'pass123',    nama:'Budi',    role:'teknisi-ipal',   avatarLetter:'B' },
];
```

> ⚠️ **Keamanan:** Password disimpan plaintext di file JavaScript yang dapat dilihat siapa saja. Jangan gunakan password yang sama dengan akun penting. Untuk produksi dengan keamanan tinggi, pertimbangkan autentikasi berbasis GAS + Google Account.

---

## 5. Setup Google Spreadsheet

### 5.1 Membuat Spreadsheet Baru

1. Buka [Google Sheets](https://sheets.google.com)
2. Klik **"Blank spreadsheet"** (buat baru)
3. Beri nama: `BuMi — Building Maintenance Monitoring Integration`
4. Spreadsheet akan berisi **1 sheet default** bernama `Sheet1` — biarkan saja, GAS akan membuat sheet baru secara otomatis

### 5.2 Mendapatkan Spreadsheet ID

URL spreadsheet Anda akan terlihat seperti:

```
https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms/edit#gid=0
```

ID spreadsheet adalah bagian di antara `/d/` dan `/edit`:

```
1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms
```

**Salin ID ini** — akan digunakan di `Code.gs`.

### 5.3 Sheet yang Akan Dibuat Otomatis oleh GAS

GAS akan membuat sheet secara otomatis ketika data pertama disubmit. Nama sheet sudah dikonfigurasi di `Code.gs`:

```javascript
const SHEET_IPAL = 'Monitoring IPAL';
const SHEET_AC   = 'Maintenance AC';
```

### 5.4 Membuat Sheet Secara Manual (Opsional)

Jika ingin menyiapkan sheet terlebih dahulu sebelum ada data:

1. Klik ikon **"+"** di pojok kiri bawah spreadsheet
2. Klik kanan tab sheet → **"Rename"**
3. Beri nama: `Monitoring IPAL`
4. Ulangi langkah 1–3 untuk sheet `Maintenance AC`

> GAS akan otomatis mengisi header saat data pertama masuk melalui fungsi `ensureIPALHeader()` dan `ensureACHeader()`.

### 5.5 Header Sheet Monitoring IPAL (29 Kolom, A–AC)

| Kolom | Nama Header | Tipe Data |
|-------|-------------|-----------|
| A | Timestamp Sistem | DateTime (auto) |
| B | Tanggal | Text (input teknisi) |
| C | Waktu | Text (input teknisi) |
| D | Nama Teknisi | Text |
| E | NIK | Text |
| F | Inlet Flowmeter | Number |
| G | Inlet Debit (m³) | Number |
| H | Outlet Flowmeter | Number |
| I | Outlet Debit (m³) | Number |
| J | RAS Flowmeter | Number |
| K | RAS Debit (m³) | Number |
| L | Recycle Flowmeter | Number |
| M | Recycle Debit (m³) | Number |
| N | pH Ekualisasi 2 | Number |
| O | Suhu Ekualisasi 2 (°C) | Number |
| P | pH Anaerob | Number |
| Q | Suhu Anaerob (°C) | Number |
| R | pH Aerasi 1 | Number |
| S | Suhu Aerasi 1 (°C) | Number |
| T | SVI30 Aerasi 1 (mL/g) | Number |
| U | pH Aerasi 2 | Number |
| V | Suhu Aerasi 2 (°C) | Number |
| W | SVI30 Aerasi 2 (mL/g) | Number |
| X | pH Aerasi 4 | Number |
| Y | Suhu Aerasi 4 (°C) | Number |
| Z | SVI30 Aerasi 4 (mL/g) | Number |
| AA | Keterangan Tambahan | Text |
| AB | URL Foto SVI30 | URL (Google Drive) |
| AC | Status | Text (`Normal` / `Perlu Perhatian`) |

### 5.6 Header Sheet Maintenance AC (15 Kolom, A–O)

| Kolom | Nama Header | Tipe Data |
|-------|-------------|-----------|
| A | Timestamp Sistem | DateTime (auto) |
| B | Tanggal | Text |
| C | Waktu | Text |
| D | Nama Teknisi | Text |
| E | NIK | Text |
| F | Unit AC | Text |
| G | Jenis Gangguan | Text |
| H | Waktu Mulai Kerusakan | Text |
| I | Penyebab Kerusakan | Text |
| J | Deskripsi Kerusakan | Text |
| K | URL Foto Kerusakan | URL (Google Drive) |
| L | Tindakan Perbaikan | Text |
| M | Deskripsi Perbaikan | Text |
| N | URL Foto Setelah Fix | URL (Google Drive) |
| O | Gangguan Kambuh | Text (`Ya` / `Tidak`) |

---

## 6. Setup Google Drive Folder

### 6.1 Cara Kerja Folder Drive di BuMi

Folder Google Drive **tidak perlu dibuat manual**. Fungsi `getOrCreateDriveFolder(name)` di `Code.gs` akan otomatis mencari atau membuat folder saat foto pertama diupload:

```javascript
// Code.gs — baris 206
function getOrCreateDriveFolder(name) {
  const folders = DriveApp.getFoldersByName(name);
  if (folders.hasNext()) return folders.next();
  const folder = DriveApp.createFolder(name);
  folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
  return folder;
}
```

Dua folder akan dibuat otomatis:

```
Google Drive (My Drive)/
├── BUMI - Monitoring IPAL/     ← Foto SVI30 dari form IPAL
└── BUMI - Maintenance AC/      ← Foto kerusakan + foto setelah fix dari form AC
```

### 6.2 Konfigurasi Nama Folder di Code.gs

```javascript
// Code.gs — baris 17–18
const DRIVE_FOLDER_IPAL = 'BUMI - Monitoring IPAL';
const DRIVE_FOLDER_AC   = 'BUMI - Maintenance AC';
```

> ⚠️ Jika Anda mengubah nama konstanta ini, folder baru akan dibuat dengan nama baru. Data lama tetap di folder lama.

### 6.3 Mendapatkan Folder ID (Jika Diperlukan)

Jika suatu saat ingin menggunakan Folder ID (bukan nama), caranya:

1. Buka Google Drive → buka folder `BUMI - Monitoring IPAL`
2. URL akan tampak seperti: `https://drive.google.com/drive/folders/1a2b3c4d5e6f7g8h9i`
3. ID folder adalah bagian setelah `/folders/`: `1a2b3c4d5e6f7g8h9i`

---

## 7. Setup Google Apps Script (Code.gs)

### 7.1 Membuka Apps Script Editor

**Cara 1 — dari Spreadsheet (Direkomendasikan):**

1. Buka spreadsheet BuMi Anda
2. Klik menu **Extensions** → **Apps Script**
3. Editor Apps Script akan terbuka dengan file `Code.gs` default

**Cara 2 — langsung dari script.google.com:**

1. Buka [script.google.com](https://script.google.com)
2. Klik **"New project"**
3. Ganti nama project menjadi `BuMi GAS v4.1`

### 7.2 Mengisi Code.gs

1. Di editor Apps Script, hapus semua isi file `Code.gs` yang ada
2. Copy seluruh isi file `Code.gs` dari project ini
3. Paste ke editor
4. **Wajib:** Ganti nilai `SPREADSHEET_ID` di baris 11:

```javascript
/* ── KONFIGURASI — WAJIB DIISI ───────────────────────────────── */
const SPREADSHEET_ID = 'GANTI_DENGAN_SPREADSHEET_ID_ANDA';
// Ganti dengan ID spreadsheet Anda, contoh:
// const SPREADSHEET_ID = '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms';
```

5. Klik **Ctrl+S** (atau Cmd+S di Mac) untuk menyimpan

### 7.3 Konfigurasi Lengkap Code.gs

```javascript
// Setelah editing, bagian atas Code.gs Anda harus terlihat seperti ini:

const SPREADSHEET_ID = '1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgVE2upms'; // ← ID ANDA

const SHEET_IPAL = 'Monitoring IPAL';   // ← Jangan ubah kecuali perlu
const SHEET_AC   = 'Maintenance AC';    // ← Jangan ubah kecuali perlu

const DRIVE_FOLDER_IPAL = 'BUMI - Monitoring IPAL';  // ← Nama folder Drive IPAL
const DRIVE_FOLDER_AC   = 'BUMI - Maintenance AC';   // ← Nama folder Drive AC
```

### 7.4 Testing Code.gs Sebelum Deploy

Sebelum deploy, test fungsi utama secara manual:

1. Di editor Apps Script, klik dropdown fungsi (biasanya bertulisan `Select function`)
2. Pilih `doGet`
3. Klik tombol **Run** (ikon ▶)
4. Jika muncul popup **"Authorization required"** → klik **"Review permissions"** → pilih akun Google Anda → klik **"Allow"**
5. Setelah otorisasi, cek tab **"Execution log"** — tidak ada error = setup benar

> ⚠️ **Penting:** Otorisasi ini hanya diperlukan sekali. GAS perlu izin untuk mengakses Spreadsheet dan Drive atas nama akun Anda.

---

## 8. Deploy Web App (GAS)

### 8.1 Langkah Deploy

1. Di editor Apps Script, klik tombol **"Deploy"** (pojok kanan atas)
2. Pilih **"New deployment"**
3. Klik ikon ⚙️ di sebelah "Select type" → pilih **"Web app"**
4. Isi form deployment:
   - **Description:** `BuMi v4.1 Production`
   - **Execute as:** `Me (email@gmail.com)` — **harus "Me"**, bukan "User accessing the web app"
   - **Who has access:** `Anyone` — **harus "Anyone"** agar frontend bisa akses tanpa login Google
5. Klik **"Deploy"**
6. Jika diminta otorisasi lagi → ikuti alur yang sama seperti di langkah 7.4
7. Setelah berhasil, Anda akan mendapatkan **Web App URL**

### 8.2 Contoh Web App URL

```
https://script.google.com/macros/s/AKfycbx1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ/exec
```

Format URL selalu: `https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec`

**Salin URL ini** — akan digunakan di `script.js`.

### 8.3 Re-deploy Setelah Edit Code.gs

Setiap kali Anda mengubah `Code.gs`, harus **re-deploy** agar perubahan aktif:

1. Klik **"Deploy"** → **"Manage deployments"**
2. Klik ikon ✏️ (edit) pada deployment aktif
3. Di dropdown **"Version"**, pilih **"New version"**
4. Klik **"Deploy"**

> ⚠️ **Penting:** URL deployment TIDAK berubah saat re-deploy. URL tetap sama.

### 8.4 Verifikasi Deployment Berhasil

Buka URL berikut di browser (ganti `{DEPLOYMENT_ID}` dengan ID Anda):

```
https://script.google.com/macros/s/{DEPLOYMENT_ID}/exec?action=ping
```

Respons yang benar (default action):

```json
{"status":"ok","message":"BuMi GAS API aktif."}
```

---

## 9. Menghubungkan GAS URL ke Frontend (script.js)

### 9.1 Lokasi Konfigurasi

Buka file `script.js`, cari baris 11:

```javascript
/* ════════════════════════════════════════════════════════════════
   KONFIGURASI — Ganti URL ini setelah deploy Apps Script
════════════════════════════════════════════════════════════════ */
const GAS_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';
```

### 9.2 Cara Mengisi

Ganti `YOUR_DEPLOYMENT_ID` dengan deployment ID GAS Anda:

```javascript
// Sebelum:
const GAS_URL = 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec';

// Sesudah (contoh):
const GAS_URL = 'https://script.google.com/macros/s/AKfycbx1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ/exec';
```

### 9.3 Cara Kerja `IS_DEMO`

Setelah mengisi `GAS_URL`, variabel `IS_DEMO` otomatis menjadi `false`:

```javascript
// script.js — baris 226
const IS_DEMO = !GAS_URL || GAS_URL.includes('YOUR_DEPLOYMENT_ID');
// IS_DEMO = false → semua request akan ke GAS sungguhan
```

### 9.4 Cara Kerja `gasFetch` dan `gasPost`

```javascript
// GET request (membaca data dari Spreadsheet)
async function gasFetch(params) {
  if(IS_DEMO){ /* ... return demo data */ }
  const url = new URL(GAS_URL);
  Object.entries(params).forEach(([k,v]) => url.searchParams.append(k,v));
  const res = await fetch(url.toString());
  return res.json();
}

// POST request (mengirim data ke Spreadsheet)
async function gasPost(payload) {
  if(IS_DEMO){ /* ... log only */ }
  await fetch(GAS_URL, {
    method: 'POST',
    mode: 'no-cors',        // ← CORS bypass untuk GAS
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return { status: 'ok' };
}
```

> **Catatan Penting `mode: 'no-cors'`:** Karena GAS menggunakan domain `script.google.com`, browser akan memblokir response dari POST request normal (CORS policy). Dengan `mode: 'no-cors'`, response tidak bisa dibaca, tapi request tetap terkirim. Itulah kenapa `gasPost` selalu return `{status:'ok'}` tanpa menunggu konfirmasi dari GAS. Data tetap masuk ke Spreadsheet dengan benar.

---

## 10. Menjalankan Project di Lokal (VS Code + Live Server)

### 10.1 Prasyarat

- [Visual Studio Code](https://code.visualstudio.com/) terinstall
- Extension **Live Server** oleh Ritwick Dey terinstall di VS Code

### 10.2 Instalasi Live Server

1. Buka VS Code
2. Tekan `Ctrl+Shift+X` (atau `Cmd+Shift+X` di Mac) — buka panel Extensions
3. Cari `Live Server`
4. Klik **Install** pada extension dari Ritwick Dey
5. Restart VS Code jika diminta

### 10.3 Menjalankan Project

**Opsi A — Klik kanan file:**
1. Buka folder project di VS Code: `File` → `Open Folder`
2. Di sidebar, klik kanan file `index.html`
3. Pilih **"Open with Live Server"**
4. Browser akan membuka `http://127.0.0.1:5500/index.html`

**Opsi B — Tombol di status bar:**
1. Buka file `index.html` di VS Code
2. Klik tombol **"Go Live"** di pojok kanan bawah VS Code
3. Browser akan terbuka otomatis

### 10.4 Akses dari Perangkat Lain di Jaringan yang Sama

Live Server berjalan di `http://127.0.0.1:5500`. Untuk akses dari HP atau komputer lain di jaringan Wi-Fi yang sama:

1. Cari IP komputer Anda (di Windows: `ipconfig`, di Mac: `ifconfig`)
2. Akses dari perangkat lain: `http://192.168.x.x:5500/index.html`

### 10.5 File yang TIDAK Perlu Server

Karena ini adalah static website, Anda juga bisa membuka `index.html` langsung dengan double-click. Namun ada 2 keterbatasan:

- Font Google Fonts tidak akan muncul jika offline
- Beberapa browser memblokir `fetch()` dari `file://` protocol → gunakan Live Server untuk menghindari ini

---

## 11. Demo Mode — Testing Tanpa GAS

Saat `GAS_URL` masih berisi `YOUR_DEPLOYMENT_ID`, aplikasi berjalan dalam **Demo Mode**:

### 11.1 Data Demo yang Dihasilkan

| Fungsi Demo | Menghasilkan |
|-------------|--------------|
| `buildDemoIPALLatest()` | 9 zona IPAL dengan nilai random (pH 6.2–8.8, Suhu 26–38, SVI30 18–54) |
| `buildDemoIPALChart()` | 12 data point per 2 jam untuk semua zona |
| `buildDemoIPALHistory()` | 30 entri history random, 20% status "Perlu Perhatian" |
| `buildDemoACStats('monthly')` | 62 laporan bulanan, ranking unit/jenis/penyebab/tindakan |
| `buildDemoACHistory('monthly','')` | 45 entri history AC random |
| `buildDemoOwnHistory(role)` | History sesuai role teknisi |

### 11.2 Akun Login Demo Mode

| NIK | Password | Role |
|-----|----------|------|
| K001 | ipal123 | Teknisi IPAL |
| K002 | ac123 | Teknisi AC |
| K003 | spvipal123 | Supervisor IPAL |
| K004 | spvac123 | Supervisor AC |

### 11.3 Indikator Demo Mode

Cek browser Console (`F12` → Console). Jika Demo Mode aktif, Anda akan melihat:

```
BuMi v4.1 — Building Maintenance Monitoring Integration
[DEMO MODE] Akun tersedia:
  Teknisi IPAL    : K001 / ipal123
  Teknisi AC      : K002 / ac123
  Supervisor IPAL : K003 / spvipal123
  Supervisor AC   : K004 / spvac123
Ganti GAS_URL di script.js untuk produksi.
```

---

## 12. Panduan Testing Lengkap

### 12.1 Testing Login

1. Buka `http://127.0.0.1:5500/index.html`
2. Test NIK kosong → harus muncul error: *"NIK tidak boleh kosong."*
3. Test password kosong → harus muncul error: *"Password tidak boleh kosong."*
4. Test NIK/password salah → harus muncul error: *"NIK atau password salah."*
5. Login dengan `K001 / ipal123` → harus masuk sebagai Teknisi IPAL
6. Klik logout → harus kembali ke halaman login
7. Ulangi untuk semua 4 akun

### 12.2 Testing Form IPAL (Teknisi IPAL — K001)

1. Login dengan `K001 / ipal123`
2. Klik menu **"Input Data"** di sidebar
3. **Test validasi:** Klik submit tanpa isi apapun → harus muncul 23 pesan error merah
4. **Test timestamp otomatis:** Tanggal, Waktu, dan Timestamp harus terisi otomatis saat halaman dibuka
5. Isi semua field yang required (tandai ikon `*`)
6. **Test upload foto (opsional untuk IPAL):**
   - Klik area upload foto SVI30
   - Pilih file gambar JPG/PNG
   - Preview gambar harus muncul
   - Coba upload file > 5MB → harus muncul notifikasi error
7. Klik **"Kirim Data Monitoring"**

**Di Demo Mode:** Akan muncul notifikasi hijau *"Data Berhasil Dikirim! Data monitoring IPAL tersimpan ke Google Spreadsheet."* — redirect ke Dashboard — history di dashboard terupdate.

**Di Produksi Mode:** Data masuk ke sheet `Monitoring IPAL` di Google Spreadsheet.

### 12.3 Testing Form AC (Teknisi AC — K002)

1. Login dengan `K002 / ac123`
2. Klik menu **"Input Data"**
3. **Test searchable dropdown Unit AC:**
   - Klik field "Unit AC" → dropdown muncul menampilkan 126 unit AC
   - Ketik "AC 5" → list terfilter
   - Klik salah satu → field terisi, dropdown tertutup
   - Klik tombol **✕** clear → field kembali kosong
4. **Test dropdown Penyebab Kerusakan:**
   - Klik field → dropdown muncul 11 pilihan penyebab
   - Coba ketik "freon" → terfilter ke "Freon habis atau bocor"
5. **Test upload 2 foto (WAJIB untuk AC):**
   - Upload foto kondisi kerusakan (`ac-foto-rusak`)
   - Upload foto setelah perbaikan (`ac-foto-fix`)
   - Kedua foto wajib ada sebelum submit
6. **Test radio button kambuh:**
   - Pilih "Ya, gangguan kembali" ATAU "Tidak, perbaikan berhasil"
7. Klik **"Kirim Laporan Maintenance"**

**Jika kambuh = Ya:** Notifikasi oranye/merah *"⚠️ Laporan tersimpan. Gangguan kembali — eskalasi diperlukan."*

**Jika kambuh = Tidak:** Notifikasi hijau *"Laporan tersimpan. Foto diunggah ke Google Drive."*

### 12.4 Testing Dashboard Supervisor IPAL (K003)

1. Login dengan `K003 / spvipal123`
2. Dashboard menampilkan:
   - **3 stat card:** Zona Normal, Perlu Perhatian, Zona Aktif
   - **4 flow monitor card:** Inlet, Outlet, RAS, Recycle (flowmeter + debit + max/min/avg)
   - **5 gauge card IPAL:** Ekualisasi 2, Anaerob, Aerasi 1, Aerasi 2, Aerasi 4 — dengan gauge SVG animated
   - **Card "Perlu Perhatian"** — menampilkan parameter yang melampaui threshold
   - **Line chart** (pH / Suhu / SVI30) dengan zone selector dan param toggle
3. **Test filter chart:**
   - Ubah dropdown Zone → chart berubah ke zona yang dipilih
   - Klik tombol "pH" / "Suhu" / "SVI30" → chart berubah parameter
   - Tombol "SVI30" hanya muncul untuk zona Aerasi 1, Aerasi 2, Aerasi 4
4. Klik tab **"History"** → tabel 100 data terbaru dari Spreadsheet
5. Klik tombol **"Refresh"** → data di-fetch ulang dari GAS

### 12.5 Testing Dashboard Supervisor AC (K004)

1. Login dengan `K004 / spvac123`
2. Dashboard menampilkan:
   - **3 stat card:** Total Laporan, Berhasil, Kambuh
   - **4 analytics card (2×2 grid):**
     - "AC dengan Kerusakan" — ranking AC bermasalah
     - "Jenis Kerusakan" — ranking jenis gangguan
     - "Penyebab Kerusakan" — ranking penyebab
     - "Tindakan Perbaikan" — ranking tindakan
   - **Grafik Penyelesaian Kerusakan** — Chart.js line chart
3. **Test filter periode:**
   - Klik "Harian" / "Bulanan" / "Mingguan" / "Tahunan" → semua data analytics berubah
4. **Test Top-N filter:** Klik tombol "5" / "10" / "15" / "All" di tiap analytics card → jumlah item berubah
5. Klik tab **"History"** → tabel history maintenance AC

### 12.6 Testing Upload ke Google Drive (Produksi)

1. Pastikan GAS sudah di-deploy dan `GAS_URL` sudah diisi di `script.js`
2. Login sebagai Teknisi AC (`K002 / ac123`)
3. Submit form AC dengan foto kerusakan dan foto perbaikan
4. Tunggu sekitar 5–15 detik (upload foto ke Drive memakan waktu)
5. Buka Google Drive → cek folder `BUMI - Maintenance AC`
6. Dua file foto harus muncul dengan nama format: `Rusak_K002_[timestamp].jpg` dan `Fix_K002_[timestamp].jpg`
7. Buka Google Spreadsheet → sheet `Maintenance AC`
8. Baris terbaru → kolom K (URL Foto Kerusakan) dan kolom N (URL Foto Setelah Fix) harus berisi link Google Drive

### 12.7 Testing Spreadsheet Response

1. Setelah submit data dari form (produksi mode)
2. Buka Google Spreadsheet secara langsung
3. Cek sheet `Monitoring IPAL` atau `Maintenance AC`
4. Baris terbaru harus ada dengan data yang baru disubmit
5. Kolom A (Timestamp Sistem) diisi otomatis oleh GAS dengan `new Date()`
6. Kolom AC/Status untuk IPAL diisi oleh `hitungStatusIPAL(p)` — "Normal" atau "Perlu Perhatian"

### 12.8 Testing Dark Mode

1. Klik ikon ☀️/🌙 di pojok kanan atas login page ATAU di topbar setelah login
2. Tema berubah antara light/dark
3. Preferensi disimpan di `localStorage` dengan key `bumi-theme`
4. Refresh halaman → tema tersimpan

---

## 13. Referensi Lengkap Variabel & Field Name

### 13.1 Payload IPAL yang Dikirim ke GAS

```javascript
// script.js — dalam attachIPALForm, fungsi submit
{
  formType: 'IPAL',

  // Identitas
  namaTeknisi: user.nama,          // dari USERS array
  nikTeknisi:  user.nik,           // dari USERS array

  // Waktu
  tanggal:   $('ipal-tanggal').value,    // input#ipal-tanggal
  waktu:     $('ipal-waktu').value,      // input#ipal-waktu
  timestamp: getNowTimestamp(),          // auto dari JS

  // Flowmeter & Debit
  inletFlow:   $('ipal-inlet-flow').value,
  inletDebit:  $('ipal-inlet-debit').value,
  outletFlow:  $('ipal-outlet-flow').value,
  outletDebit: $('ipal-outlet-debit').value,
  rasFlow:     $('ipal-ras-flow').value,
  rasDebit:    $('ipal-ras-debit').value,
  recFlow:     $('ipal-rec-flow').value,
  recDebit:    $('ipal-rec-debit').value,

  // Parameter pH & Suhu & SVI
  eq2Ph:    $('ipal-eq2-ph').value,
  eq2Suhu:  $('ipal-eq2-suhu').value,
  anrbPh:   $('ipal-anrb-ph').value,
  anrbSuhu: $('ipal-anrb-suhu').value,
  aer1Ph:   $('ipal-aer1-ph').value,
  aer1Suhu: $('ipal-aer1-suhu').value,
  aer1Svi:  $('ipal-aer1-svi').value,
  aer2Ph:   $('ipal-aer2-ph').value,
  aer2Suhu: $('ipal-aer2-suhu').value,
  aer2Svi:  $('ipal-aer2-svi').value,
  aer4Ph:   $('ipal-aer4-ph').value,
  aer4Suhu: $('ipal-aer4-suhu').value,
  aer4Svi:  $('ipal-aer4-svi').value,

  // Keterangan & Foto
  keteranganTambahan: $('ipal-keterangan')?.value || '',
  fotoSviBase64:      fotoB64,              // base64 string
  namaFotoSvi:        fotoFile.name,
  driveFolderTarget:  'BUMI - Monitoring IPAL',
}
```

### 13.2 Payload AC yang Dikirim ke GAS

```javascript
// script.js — dalam attachACForm, fungsi submit
{
  formType: 'AC',

  // Identitas
  namaTeknisi: user.nama,
  nikTeknisi:  user.nik,

  // Waktu
  tanggal:   $('ac-tanggal').value,
  waktu:     $('ac-waktu').value,
  timestamp: getNowTimestamp(),

  // Unit & Gangguan
  unitAC:            unitVal,                  // dari hidden input ac-unit-value
  jenisGangguan:     $('ac-gangguan').value,
  waktuMulaiRusak:   $('ac-waktu-rusak').value,
  penyebabKerusakan: penyebabVal,              // dari hidden input ac-penyebab-value

  // Dokumentasi Kerusakan
  fotoRusakBase64: rusakB64,
  namaFotoRusak:   $('ac-foto-rusak').files[0].name,
  deskripsiRusak:  $('ac-deskripsi-rusak').value,

  // Tindakan Perbaikan
  tindakan:          $('ac-tindakan').value,
  deskripsiPerbaikan:$('ac-deskripsi-perbaikan').value,
  fotoFixBase64:     fixB64,
  namaFotoFix:       $('ac-foto-fix').files[0].name,

  // Status Kambuh
  gangguanKambuh:    kambuh,               // 'Ya' atau 'Tidak'

  driveFolderTarget: 'BUMI - Maintenance AC',
}
```

---

## 14. Referensi Endpoint GAS API

Semua endpoint menggunakan URL deployment yang sama, dibedakan dengan parameter `action`.

### 14.1 GET Endpoints (gasFetch)

| Action | Parameter Tambahan | Fungsi GAS | Return |
|--------|-------------------|------------|--------|
| `getIPALLatest` | — | `getIPALLatest()` | Data terbaru + max/min/avg hari ini untuk 9 zona |
| `getIPALChart` | `date` (yyyy-MM-dd) | `getIPALChart(p.date)` | Array label waktu + array nilai per zona per parameter |
| `getIPALHistory` | — | `getIPALHistory()` | 100 baris terbaru dari sheet IPAL |
| `getACStats` | `period` (daily/weekly/monthly/yearly/all) | `getACStats(p.period)` | totalReports, berhasil, kambuh, byUnit, byType, byPenyebab, byAction, timeline |
| `getACHistory` | `period`, `unit` (opsional) | `getACHistory(p.period, p.unit)` | Max 100 baris terbaru, difilter periode dan/atau unit |
| `getOwnHistory` | `role`, `nik` | `getOwnHistory(p.role, p.nik)` | Data IPAL atau AC difilter NIK teknisi |

### 14.2 POST Endpoints (gasPost)

| `formType` dalam Payload | Fungsi GAS | Aksi |
|--------------------------|------------|------|
| `'IPAL'` | `handleIPALSubmit(p)` | Append row ke sheet `Monitoring IPAL` + upload foto SVI30 ke Drive |
| `'AC'` | `handleACSubmit(p)` | Append row ke sheet `Maintenance AC` + upload 2 foto ke Drive |

### 14.3 Contoh URL GET Manual

```
# Test API aktif
https://script.google.com/macros/s/{ID}/exec

# Ambil data IPAL terbaru
https://script.google.com/macros/s/{ID}/exec?action=getIPALLatest

# Ambil chart IPAL tanggal tertentu
https://script.google.com/macros/s/{ID}/exec?action=getIPALChart&date=2025-07-15

# Ambil statistics AC bulanan
https://script.google.com/macros/s/{ID}/exec?action=getACStats&period=monthly

# Ambil history AC unit tertentu
https://script.google.com/macros/s/{ID}/exec?action=getACHistory&period=monthly&unit=AC%205
```

---

## 15. Struktur Spreadsheet Detail

### 15.1 Kolom Data IPAL — Index 0-Based (Penting untuk Pemahaman GAS)

GAS menggunakan index 0-based saat membaca `allData`:

```
Index 0  = Timestamp Sistem    (kolom A)
Index 1  = Tanggal              (kolom B)
Index 2  = Waktu                (kolom C)
Index 3  = Nama Teknisi         (kolom D)
Index 4  = NIK                  (kolom E)
Index 5  = Inlet Flowmeter      (kolom F)
Index 6  = Inlet Debit (m³)     (kolom G)
Index 7  = Outlet Flowmeter     (kolom H)
Index 8  = Outlet Debit (m³)    (kolom I)
Index 9  = RAS Flowmeter        (kolom J)
Index 10 = RAS Debit (m³)       (kolom K)
Index 11 = Recycle Flowmeter    (kolom L)
Index 12 = Recycle Debit (m³)   (kolom M)
Index 13 = pH Ekualisasi 2      (kolom N)
Index 14 = Suhu Ekualisasi 2    (kolom O)
Index 15 = pH Anaerob           (kolom P)
Index 16 = Suhu Anaerob         (kolom Q)
Index 17 = pH Aerasi 1          (kolom R)
Index 18 = Suhu Aerasi 1        (kolom S)
Index 19 = SVI30 Aerasi 1       (kolom T)
Index 20 = pH Aerasi 2          (kolom U)
Index 21 = Suhu Aerasi 2        (kolom V)
Index 22 = SVI30 Aerasi 2       (kolom W)
Index 23 = pH Aerasi 4          (kolom X)
Index 24 = Suhu Aerasi 4        (kolom Y)
Index 25 = SVI30 Aerasi 4       (kolom Z)
Index 26 = Keterangan Tambahan  (kolom AA)
Index 27 = URL Foto SVI30       (kolom AB)
Index 28 = Status               (kolom AC)
```

### 15.2 Kolom Data AC — Index 0-Based

```
Index 0  = Timestamp Sistem         (kolom A)
Index 1  = Tanggal                   (kolom B)
Index 2  = Waktu                     (kolom C)
Index 3  = Nama Teknisi              (kolom D)
Index 4  = NIK                       (kolom E)
Index 5  = Unit AC                   (kolom F)
Index 6  = Jenis Gangguan            (kolom G)
Index 7  = Waktu Mulai Kerusakan     (kolom H)
Index 8  = Penyebab Kerusakan        (kolom I)
Index 9  = Deskripsi Kerusakan       (kolom J)
Index 10 = URL Foto Kerusakan        (kolom K)
Index 11 = Tindakan Perbaikan        (kolom L)
Index 12 = Deskripsi Perbaikan       (kolom M)
Index 13 = URL Foto Setelah Fix      (kolom N)
Index 14 = Gangguan Kambuh           (kolom O)
```

### 15.3 Filtering Periode oleh GAS

Fungsi `filterByPeriod(rows, tsColIdx, period)` memfilter berdasarkan timestamp di kolom index `tsColIdx`:

| `period` | Cutoff Waktu |
|----------|--------------|
| `'daily'` | Mulai hari ini pukul 00:00:00 |
| `'weekly'` | 7 hari ke belakang |
| `'monthly'` | 1 bulan ke belakang |
| `'yearly'` | 1 tahun ke belakang |
| `'all'` atau default | Semua data (tidak difilter) |

---

## 16. Alur Upload Foto ke Google Drive

### 16.1 Nama File yang Dihasilkan

**IPAL — Foto SVI30:**
- Jika teknisi mengisi nama file: menggunakan nama file asli dari `$('ipal-foto-svi').files[0].name`
- Fallback: `SVI30_{nikTeknisi}_{timestamp_ms}.jpg`

**AC — Foto Kerusakan:**
- Nama file asli dari `$('ac-foto-rusak').files[0].name`
- Fallback: `Rusak_{nikTeknisi}_{timestamp_ms}.jpg`

**AC — Foto Setelah Fix:**
- Nama file asli dari `$('ac-foto-fix').files[0].name`
- Fallback: `Fix_{nikTeknisi}_{timestamp_ms}.jpg`

### 16.2 Jenis File yang Didukung

```javascript
// Code.gs — detectMimeType()
const map = {
  jpg:  'image/jpeg',
  jpeg: 'image/jpeg',
  png:  'image/png',
  gif:  'image/gif',
  webp: 'image/webp'
};
// Jika ekstensi tidak dikenal → default 'image/jpeg'
```

### 16.3 Batas Ukuran File

- **Frontend:** Dibatasi 5MB di `initUpload()` — `if(f.size > 5*1024*1024) { ... showNotif('error', ...) }`
- **GAS:** Tidak ada batasan ukuran eksplisit di `uploadToDrive()`, tapi GAS memiliki limit eksekusi 6 menit. File sangat besar (>10MB) berisiko timeout

### 16.4 URL yang Tersimpan di Spreadsheet

URL yang disimpan adalah URL Google Drive biasa (bukan direct download):
```
https://drive.google.com/file/d/[FILE_ID]/view?usp=drivesdk
```

Permission di-set `ANYONE_WITH_LINK, VIEW` — siapa saja yang punya link bisa melihat foto tanpa login.

---

## 17. Logika Status & Threshold IPAL

### 17.1 Fungsi `hitungStatusIPAL(p)` di GAS

```javascript
// Code.gs — baris 613
function hitungStatusIPAL(p) {
  const checks = [
    parseFloat(p.eq2Ph),   parseFloat(p.anrbPh),
    parseFloat(p.aer1Ph),  parseFloat(p.aer2Ph),  parseFloat(p.aer4Ph),
  ];
  const suhu = [
    parseFloat(p.eq2Suhu), parseFloat(p.anrbSuhu),
    parseFloat(p.aer1Suhu),parseFloat(p.aer2Suhu),parseFloat(p.aer4Suhu),
  ];
  const svi = [parseFloat(p.aer1Svi), parseFloat(p.aer2Svi), parseFloat(p.aer4Svi)];

  for (const ph of checks)  { if (!isNaN(ph) && (ph > 7 || ph < 6)) return 'Perlu Perhatian'; }
  for (const s of suhu)     { if (!isNaN(s) && s > 35)               return 'Perlu Perhatian'; }
  for (const sv of svi)     { if (!isNaN(sv) && sv > 50)             return 'Perlu Perhatian'; }

  return 'Normal';
}
```

### 17.2 Threshold yang Digunakan

| Parameter | Threshold Warning | Di mana Digunakan |
|-----------|-------------------|-------------------|
| pH (semua zona) | > 7 atau < 6 | `hitungStatusIPAL()` di GAS + `renderIPALMonitorCards()` di frontend |
| Suhu (semua zona) | > 35°C | `hitungStatusIPAL()` di GAS + `renderIPALMonitorCards()` di frontend |
| SVI30 (Aerasi 1, 2, 4) | > 50 mL/g | `hitungStatusIPAL()` di GAS + `renderIPALMonitorCards()` di frontend |
| Debit (semua zona flow) | > 160 m³ | Hanya di `renderIPALMonitorCards()` frontend |

### 17.3 Threshold di Frontend (script.js)

```javascript
// script.js — baris 126
const IPAL_THRESHOLDS = {
  ph:    { max: 14, warn: 7, warnMin: 6 },
  suhu:  { max: 50, warn: 35 },
  debit: { warn: 160 },
  svi30: { max: 50, warn: 50 }
};
```

Threshold ini digunakan untuk:
1. Menentukan warna gauge (normal = biru, warning = oranye)
2. Menampilkan label "▲ TINGGI" atau "▼ RENDAH" di gauge SVG
3. Mengisi card "Perlu Perhatian" dengan detail parameter yang melampaui threshold
4. Menampilkan garis batas (dashed) di chart IPAL

---

## 18. Troubleshooting Error Umum

### 18.1 Error: "Gagal Mengirim — Periksa koneksi atau konfigurasi GAS"

**Penyebab kemungkinan:**

1. `GAS_URL` belum diisi atau salah
2. GAS belum di-deploy sebagai "Anyone" access
3. Koneksi internet bermasalah

**Solusi:**

```javascript
// Cek di browser console:
console.log(GAS_URL);
// Pastikan bukan 'https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec'
```

Verifikasi deployment:
- Buka Apps Script → Deploy → Manage deployments
- Pastikan "Who has access" = **Anyone**

### 18.2 Error: Dashboard Tidak Memuat Data (Supervisor)

**Penyebab:**
- GAS URL salah
- Spreadsheet ID salah di Code.gs
- Sheet belum ada (belum ada data yang disubmit)

**Solusi:**
1. Buka URL GAS langsung di browser: `https://script.google.com/macros/s/{ID}/exec?action=getIPALLatest`
2. Jika muncul error JSON → cek `SPREADSHEET_ID` di Code.gs
3. Jika muncul `{"status":"ok","data":{}}` → sheet kosong, submit data dulu

### 18.3 Error: Foto Tidak Upload ke Drive

**Penyebab:**
- GAS tidak punya izin akses Google Drive
- File terlalu besar (> ukuran yang bisa diproses dalam 6 menit eksekusi GAS)

**Solusi:**
1. Di Apps Script editor → klik Run pada fungsi apapun → ikuti otorisasi ulang, pastikan centang izin untuk Drive
2. Cek Apps Script Logs: **View** → **Logs** (atau `Ctrl+Enter`) untuk melihat error detail
3. Test dengan foto kecil (< 1MB) dulu

### 18.4 Data Masuk Spreadsheet tapi Foto Tidak Muncul

**Penyebab:**
- Karena `mode: 'no-cors'` pada `gasPost`, frontend tidak menerima response dari GAS
- GAS mungkin timeout saat upload foto (file terlalu besar)
- Base64 string corrupt

**Solusi:**
1. Cek Spreadsheet: kolom AB (IPAL) atau K/N (AC) — apakah ada URL?
2. Jika kolom URL kosong → buka GAS Logs untuk melihat error `uploadToDrive`
3. Pastikan foto di bawah 5MB

### 18.5 Dashboard Supervisor Menampilkan Data Lama

**Penyebab:**
- Browser cache
- Tidak ada auto-refresh di implementasi ini (semua load saat pertama login)

**Solusi:**
- Klik tombol **"Refresh"** di section History
- Untuk dashboard IPAL/AC: logout → login kembali (reload otomatis `loadIPALDashboard()` / `loadACDashboard()`)
- Hard refresh browser: `Ctrl+Shift+R`

### 18.6 Theme Tidak Tersimpan Setelah Refresh

**Penyebab:** Browser memblokir localStorage (mode private/incognito atau setting browser).

**Solusi:** Gunakan browser normal (bukan incognito). Cek: `localStorage.getItem('bumi-theme')` di console.

### 18.7 Error: Spreadsheet ID Not Found (GAS)

```
Exception: Spreadsheet not found: GANTI_DENGAN_SPREADSHEET_ID_ANDA
```

**Penyebab:** `SPREADSHEET_ID` di `Code.gs` belum diganti.

**Solusi:** Ganti `SPREADSHEET_ID` dengan ID spreadsheet nyata Anda dan re-deploy.

### 18.8 Error CORS saat Fetch

**Gejala:** Console menampilkan `Access to fetch ... has been blocked by CORS policy`

**Penjelasan:** Ini hanya terjadi pada GET request (`gasFetch`). GAS deployment dengan akses "Anyone" seharusnya tidak ada masalah CORS untuk GET. Jika terjadi:

1. Pastikan GAS di-deploy sebagai "Web app", bukan sebagai "API executable"
2. Pastikan access = "Anyone" (bukan "Anyone with Google Account")

---

## 19. Bug & Temuan Teknis

### 19.1 🐛 `gasPost` Tidak Dapat Membaca Response (by Design, bukan Bug)

**Temuan:** Fungsi `gasPost` menggunakan `mode: 'no-cors'`, sehingga selalu return `{status:'ok'}` tanpa benar-benar mengetahui apakah GAS berhasil memproses data.

```javascript
// script.js — baris 236
async function gasPost(payload) {
  if(IS_DEMO){ ... }
  await fetch(GAS_URL, { method:'POST', mode:'no-cors', ... });
  return { status:'ok' };  // ← selalu ok, meski GAS error
}
```

**Dampak:** Teknisi bisa mendapat notifikasi "Berhasil" padahal data gagal masuk spreadsheet (misalnya karena timeout GAS saat upload foto besar).

**Rekomendasi Fix:** Gunakan GAS sebagai JSONP atau gunakan CORS proxy. Alternatif: setelah submit, load `getOwnHistory` dan cek apakah data terbaru ada. Atau tambahkan pesan di notifikasi bahwa user perlu verifikasi di spreadsheet untuk konfirmasi.

### 19.2 🐛 `driveFolderTarget` di Payload Tidak Digunakan GAS

**Temuan:** Payload dari frontend mengirimkan `driveFolderTarget`, tapi GAS tidak menggunakannya — GAS selalu menggunakan konstanta `DRIVE_FOLDER_IPAL` dan `DRIVE_FOLDER_AC` langsung.

```javascript
// script.js (payload mengirim):
driveFolderTarget: 'BUMI - Monitoring IPAL',

// Code.gs (tidak membaca driveFolderTarget dari payload):
fotoSviUrl = uploadToDrive(
  p.fotoSviBase64,
  p.namaFotoSvi || ...,
  DRIVE_FOLDER_IPAL  // ← konstanta langsung, bukan dari payload
);
```

**Dampak:** Tidak ada bug fungsional — hanya data yang tidak perlu dikirim dalam payload.

**Rekomendasi:** Hapus `driveFolderTarget` dari payload di `script.js` (kedua form) untuk membersihkan kode.

### 19.3 ⚠️ Tidak Ada Auto-Refresh pada Dashboard

**Temuan:** Dashboard Supervisor IPAL dan AC hanya load data sekali saat login (`loadIPALDashboard()` dan `loadACDashboard('monthly')` dipanggil di `attachListeners`). Tidak ada `setInterval` untuk refresh otomatis.

**Dampak:** Supervisor harus logout → login kembali untuk melihat data terbaru dari teknisi.

**Rekomendasi:** Tambahkan auto-refresh setiap N menit:

```javascript
// Contoh tambahan di attachListeners, setelah loadIPALDashboard():
setInterval(() => {
  if(currentUser?.role === 'supervisor-ipal') {
    loadIPALDashboard();
  }
}, 5 * 60 * 1000); // refresh setiap 5 menit
```

### 19.4 ⚠️ Password Hardcoded di Frontend JavaScript

**Temuan:** Array `USERS` dengan password plaintext ada di `script.js` yang dapat diunduh siapa saja.

```javascript
const USERS = [
  { nik:'K001', password:'ipal123', ... },
  { nik:'K002', password:'ac123', ... },
  // ...
];
```

**Rekomendasi untuk produksi dengan keamanan lebih tinggi:**
1. Pindahkan autentikasi ke GAS — tambahkan endpoint `doGet` dengan `action=login` yang memvalidasi NIK/password dari sheet khusus "Users"
2. Atau gunakan Google Identity Services jika semua user memiliki akun Google perusahaan

### 19.5 ⚠️ Threshold IPAL Berbeda antara GAS dan Frontend

**Temuan:** Threshold untuk menentukan status "Normal" vs "Perlu Perhatian" didefinisikan di **dua tempat**:

Di `Code.gs` (fungsi `hitungStatusIPAL`):
```javascript
if (ph > 7 || ph < 6) return 'Perlu Perhatian';
if (s > 35)           return 'Perlu Perhatian';
if (sv > 50)          return 'Perlu Perhatian';
```

Di `script.js`:
```javascript
const IPAL_THRESHOLDS = { ph:{max:14,warn:7,warnMin:6}, suhu:{max:50,warn:35}, svi30:{max:50,warn:50} };
```

**Saat ini keduanya konsisten**, tapi jika threshold diubah di satu tempat tapi lupa di tempat lain, akan terjadi inkonsistensi — kolom Status di spreadsheet bisa berbeda dengan indikator di dashboard.

**Rekomendasi:** Dokumentasikan bahwa threshold wajib diubah di kedua file sekaligus jika ada perubahan kebijakan.

### 19.6 ℹ️ `getOwnHistory` di GAS Memanggil `getACHistory('all', '')` untuk Teknisi AC

**Temuan di `Code.gs`:**
```javascript
function getOwnHistory(role, nik) {
  if (role === 'teknisi-ipal' || role === 'supervisor-ipal') {
    // ...
  } else {
    const res = getACHistory('all', '');      // ← period = 'all', tidak ada filter periode
    if (nik && role === 'teknisi-ac') {
      res.data = res.data.filter(d => d.nikTeknisi === nik);
    }
    return res;
  }
}
```

`getACHistory` dipanggil dengan `period='all'` (semua data), lalu `getACHistory` memanggil `filterByPeriod` dengan `period='all'` → tidak difilter sama sekali → return semua data, lalu difilter berdasarkan NIK.

**Dampak:** Untuk data yang sangat banyak (ribuan baris), ini bisa lambat karena mengambil semua data lalu filter di GAS. Bisa dioptimasi dengan period yang lebih spesifik atau pagination.

---

## 20. Best Practice & Maintenance

### 20.1 Backup Spreadsheet Rutin

Google Sheets otomatis menyimpan revision history. Untuk backup manual:

1. Buka spreadsheet → **File** → **Download** → **Microsoft Excel (.xlsx)**
2. Simpan file backup dengan nama bertanggal: `BuMi_Backup_2025-07.xlsx`
3. Lakukan minimal bulanan

### 20.2 Monitoring Penggunaan GAS

Google Apps Script memiliki daily quota:

| Resource | Limit Harian (Gratis) |
|----------|----------------------|
| URL Fetch calls | 20,000 |
| Spreadsheet reads | 100 |
| Drive storage | 15 GB (total akun) |
| Script runtime | 6 menit per eksekusi |

Pantau: Apps Script editor → **View** → **Executions** untuk log semua eksekusi.

### 20.3 Menambah Unit AC Baru

Daftar unit AC ada di `script.js` baris 36–83, array `AC_UNITS`. Untuk menambah:

```javascript
const AC_UNITS = [
  // ... existing units ...
  'AC 127 (Ruang Baru - 2 PK)',  // ← tambahkan di sini
];
```

### 20.4 Menambah Jenis Gangguan atau Penyebab Kerusakan

```javascript
// script.js — baris 85, array PENYEBAB_KERUSAKAN_AC
const PENYEBAB_KERUSAKAN_AC = [
  'Freon habis atau bocor',
  // ...
  'Penyebab baru yang ditambahkan',  // ← tambahkan
];

// Untuk jenis gangguan — ada di getACFormHTML(), elemen select#ac-gangguan
// Tambahkan <option> baru di dalam select tersebut
```

### 20.5 Mengubah Threshold IPAL

Jika kebijakan threshold berubah, **wajib update di 2 tempat**:

1. **`Code.gs` — `hitungStatusIPAL()`** — untuk kolom Status di spreadsheet
2. **`script.js` — konstanta `IPAL_THRESHOLDS`** — untuk tampilan gauge dan dashboard

### 20.6 Prosedur Update Code.gs di Produksi

1. Edit `Code.gs` di Apps Script editor
2. Test lokal dengan Run → cek Execution Logs
3. Jika OK: **Deploy** → **Manage deployments** → Edit → New version → Deploy
4. URL tidak berubah — tidak perlu update `script.js`

### 20.7 Prosedur Update Frontend di Produksi

Jika website di-host di luar (misalnya via GitHub Pages atau hosting web):

1. Edit `script.js` atau `style.css`
2. Upload file yang diubah ke server/hosting
3. User mungkin perlu hard-refresh (`Ctrl+Shift+R`) untuk mendapatkan file terbaru karena browser cache

### 20.8 Checklist Deploy dari Nol

```
[ ] 1. Buat Google Spreadsheet baru → catat Spreadsheet ID
[ ] 2. Buka Apps Script dari Spreadsheet (Extensions → Apps Script)
[ ] 3. Paste Code.gs → ganti SPREADSHEET_ID → Save
[ ] 4. Run fungsi apapun → ikuti otorisasi (Drive + Sheets)
[ ] 5. Deploy sebagai Web App → Execute as: Me → Anyone → catat Web App URL
[ ] 6. Verifikasi: buka URL + ?action=getIPALLatest di browser → cek JSON response
[ ] 7. Edit script.js → ganti GAS_URL dengan URL deployment
[ ] 8. Jalankan dengan Live Server → login dengan K001 → cek console: IS_DEMO = false
[ ] 9. Test submit form IPAL → cek Spreadsheet: data masuk di sheet "Monitoring IPAL"
[ ] 10. Test submit form AC dengan 2 foto → cek Spreadsheet + cek Drive folder
[ ] 11. Login sebagai Supervisor → cek dashboard menampilkan data nyata
[ ] 12. ✅ Deploy selesai
```

---

*Dokumentasi ini dibuat berdasarkan analisis penuh kode existing BuMi v4.1.*  
*Seluruh nama variabel, fungsi, endpoint, sheet, dan folder sesuai dengan kode aktual.*

---

**BuMi v4.1** — PT. Bintang Toedjoe  
*Created by Curiousity by Adha (BTS Batch 5)*

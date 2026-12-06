# Catatan Perubahan Wiring Studio

Catatan ini merangkum perubahan yang tercatat pada proyek Wiring Studio hingga **6 Desember 2026**.

## Fitur aplikasi

- Merapikan susunan toolbar dan kontrol agar lebih sejajar, serta memindahkan kontrol zoom dan tema ke area indikator daya.
- Menambahkan dukungan kerja desktop: kanvas layar penuh, sidebar yang lebarnya dapat diubah, dan minimap untuk navigasi.
- Menambahkan penyuntingan routing kabel melalui titik siku yang dapat digeser, serta penanda koneksi dan persilangan.
- Menambahkan pemilihan beberapa komponen sekaligus, termasuk pemindahan dan pengaturan posisi grup.
- Memungkinkan tag nama komponen digeser bebas di sekitar komponen; posisi tag tersimpan bersama data komponen.
- Mengembangkan properti label dan beban:
  - Mode **Tegangan PLN**, **Identitas/Label Saja**, dan **Beban Aktif**.
  - Input tegangan, arus, daya, faktor daya, serta proteksi.
  - Sinkronisasi perhitungan arus dan watt, status kapasitas, serta integrasi beban ke pemeriksaan panel.
- Menambahkan komponen **Trafo Daya 3 Phasa** dengan terminal L1, L2, L3, N, dan PE.
  - Preset kapasitas 50–2000 kVA dan input Uk%.
  - Deteksi koneksi 1 fasa atau 3 fasa, dengan perhitungan In, Isc, arus fasa, dan arus netral.
  - Peringatan untuk koneksi fasa yang tidak lengkap.
- Menambahkan **Busbar Gabungan N+PE Terisolasi** dengan kelompok terminal N dan PE yang terpisah; Busbar N dan Busbar PE lama tetap tersedia.
  - Panel properti memantau arus netral feeder yang terhubung, rating busbar, jatuh tegangan netral, tahanan arde, dan tegangan sentuh simulasi.
  - Link PEN tersedia dalam keadaan OFF secara default; koneksi N–PE dan arus balik netral melalui PE memunculkan peringatan, dengan simulasi trip RCCB/RCBO sesuai sensitivitasnya.
  - Pin N/PE memberi warna kabel biru/kuning-hijau otomatis. Pratinjau kabel tidak lagi menutupi terminal tujuan saat pengguna menyelesaikan sambungan.
  - Penataan modul tetap mengacu pada pola yang relevan dari versi monolitik historis. Routing terminal memakai stub ortogonal; titik cabang pada junction diberi jarak minimal 20 px bila ruang memungkinkan.
- Menambahkan karakteristik MCB/RCBO 1P, 2P, dan 3P: kapasitas Watt/VA, rentang trip magnetik kurva B/C/D, dan batas thermal IEC 60898-1.
  - Beban aktif yang terhubung disinkronkan ke estimasi arus dan daya; jika belum ada beban aktif, daya dapat diisi manual.
  - MCB trip otomatis saat arus melampaui rating, menolak toggle ON selama overload, dan menampilkan status trip.
- Memperbaiki simulasi sumber dan beban:
  - Sinyal fasa/netral melewati masing-masing kutub MCB 2P secara terpisah; deteksi antar-fasa hanya berlaku jika beban menerima dua fasa berbeda.
  - MCB dan beban hanya dihitung bertegangan jika mendapat fasa dari sumber Meter PLN/trafo yang aktif dan jalur beban tertutup.
  - Beban lampu aktif menyelaraskan arus Meter PLN dan Busbar N/N+PE; SPD standby tidak ditambahkan sebagai beban aktif.
  - Teks dan badge Busbar N+PE tetap tegak saat diputar; indikator imbalance menampilkan N/A untuk sistem tanpa sumber 3 fasa.
- Memperbaiki error runtime `ReferenceError: def is not defined` pada pemeriksaan SPD dengan menempatkan validasi SPD di dalam loop komponen.
- Memperbaiki penutup blok render Busbar PE agar kesalahan sintaks tidak menghentikan seluruh JavaScript aplikasi.
- Memperbaiki fungsi penyelesaian kabel pada `finishWire()` agar kabel yang sudah selesai tetap disimpan ke daftar kabel, dipilih, dan ditampilkan kembali pada kanvas.
- Menstabilkan bar indikator PUIL pada lebar viewport 721–1280 px: indikator ditata dalam dua baris tetap agar perubahan badge setelah klik tidak menggeser kontrol kanvas.
- Memindahkan tombol **Panduan** dari toolbar atas ke bagian **Aksi Cepat Lembar Kerja** pada panel properti kanan; tombol **Keluar** tetap berada di toolbar.

## Login dan panduan

- Menambahkan pengaturan login GitHub melalui Cloudflare Worker. Rahasia OAuth disimpan di Worker, bukan di halaman web. Rincian konfigurasi ada di `AUTH_SETUP.md`.
- Menyiapkan panduan pengguna HTML dan prompt untuk pembuatan buku panduan.
- Menambahkan tangkapan layar untuk halaman login, ruang kerja, dan pustaka komponen.
- Memperbaiki konfigurasi Run and Debug VS Code agar membuka `index.html` langsung, tanpa bergantung pada server di `localhost:8080`.

## Pengujian yang tercatat

- Tata letak dan interaksi desktop diuji pada beberapa ukuran layar.
- Perhitungan beban dan trafo diuji untuk skenario yang dicatat; hasil arus 1 fasa dan 3 fasa diperiksa.
- Setelah perbaikan SPD, halaman dimuat ulang di browser tanpa error JavaScript; panel Problems juga tidak menemukan error pada `index.html`.
- Pada 5 Desember 2026, pemulihan penyimpanan kabel pada `finishWire()` diuji di browser; proses penyelesaian tidak lagi menghilangkan kabel dan tidak ditemukan error JavaScript baru.
- Tag nama komponen diuji dapat dipindah dengan drag, tetap bisa dipilih saat bertumpuk, tersimpan setelah reload, dan tetap dapat dibuka untuk edit dengan klik dua kali.
- Perbaikan tata letak diuji pada lebar 721, 900, 1100, dan 1280 px; tinggi bar indikator tetap 64 px dan posisi kontrol kanvas tidak berubah saat status indikator diperbarui. Pada 1281 px, tata letak kembali ke satu baris.
- Tombol Panduan diuji dari panel Aksi Cepat: modal panduan terbuka dan dapat ditutup tanpa error JavaScript.
- Karakteristik MCB tervalidasi di browser: 1-fasa 16 A menghasilkan 3.128 W / 3.680 VA dan 3-fasa 32 A menghasilkan 18.845 W / 22.170 VA; rentang kurva B/C/D serta batas thermal sesuai rating. Overload memicu trip, toggle ON ditolak selama overload, dan ON kembali diizinkan setelah beban aman.
- Busbar N+PE diuji di Live Server: 14 terminal tampil, warna otomatis N/PE sesuai, perubahan tahanan arde mengubah status PUIL, opsi Link PEN dapat diubah, sambungan N–PE menampilkan error, dan arus residual simulasi 50 mA memicu trip RCBO 30 mA tanpa error Console.
- Setelah perbaikan clearance cabang, uji Live Server memastikan sambungan baru ke backbone dipindahkan hingga berjarak 20 px dari junction terdekat bila jalur menyediakan ruang; preset Distribusi 3 Fasa dipulihkan setelah pengujian.
- Untuk perubahan MCB 2P/sumber/arus/rotasi terbaru, pemuatan aplikasi pada Live Server teramati; matriks skenario manual belum dijalankan ulang.
- `git diff --check` menandai baris tambahan di `index.html` sebagai trailing whitespace karena berkas memakai CRLF; baris yang ditambahkan tidak memiliki spasi atau tab di akhir teks.
- Perhitungan listrik merupakan estimasi alat bantu, bukan sertifikasi atau pengganti pemeriksaan tenaga kompeten. Nilai Isc dipengaruhi Uk% dan impedansi instalasi.

## Status berkas saat catatan dibuat

Pada saat catatan ini dibuat, branch lokal berada di `main` pada commit `8d8a484`. Pemeriksaan Git menunjukkan `index.html` masih berubah dan beberapa berkas belum dilacak: `PANDUAN_PENGGUNA.html`, `PROMPT_BUKU_PANDUAN.txt`, `_screenshot-test.png`, serta folder `manual-screenshots/`. Perubahan tersebut **belum seluruhnya tercatat dalam commit**.

Catatan ini dibuat sebagai ringkasan pekerjaan; bukan daftar lengkap setiap perubahan baris kode.

# GeoPadi Grobogan

Atlas WebGIS produktivitas padi sawah di Kabupaten Grobogan, Jawa Tengah, berdasarkan data tahun 2024.

🌐 **Lihat website:** https://s4m1dd.github.io/geopadi/

## Fitur

- Peta interaktif produktivitas padi di 19 kecamatan.
- Pencarian kecamatan dan informasi produksi, luas panen, serta produktivitas.
- Grafik dan tabel perbandingan data antar kecamatan.
- Peta cetak produktivitas, produksi, dan luas panen dalam format PNG dan PDF.
- Ringkasan metode pengolahan data.

## Teknologi

- HTML, CSS, dan JavaScript
- Leaflet untuk peta interaktif
- Chart.js untuk visualisasi data
- GitHub Pages untuk publikasi website

## Struktur proyek

- `index.html` — halaman utama
- `css/` — stylesheet dan aset Leaflet
- `js/` — logika peta, interaksi, dan grafik
- `data/` — data produktivitas dan geometri kecamatan
- `assets/` — gambar serta peta cetak PNG/PDF

## Data

Data atribut berasal dari layer `grobogan_padi` dalam GeoPackage proyek. Batas wilayah menggunakan layer administrasi kecamatan. Data yang ditampilkan mencakup produksi, luas panen, dan produktivitas padi sawah tahun 2024.

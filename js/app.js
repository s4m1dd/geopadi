/* GeoPadi Grobogan - logika halaman: statistik, grafik, tabel, dan interaksi UI.
   Data atribut berasal dari data/produktivitas.js (json_Produktivitas_0). */
(function () {
    'use strict';

    var features = (window.json_Produktivitas_0 && window.json_Produktivitas_0.features) || [];
    var rows = features.map(function (f) {
        var p = f.properties;
        return {
            nama: String(p['NAMOBJ'] || ''),
            produksi: Number(p['Data_pertanian_Produksi_Ton']) || 0,
            luas: Number(p['Data_pertanian_Luas_Panen_Ha']) || 0,
            produktivitas: Number(p['Produktivitas']) || 0
        };
    });

    var angka = function (v, d) {
        return Number(v).toLocaleString('id-ID', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
    };

    var kelas = function (v) {
        if (v <= 6.04) return { nama: 'Sangat Rendah', warna: '#b5f7f0' };
        if (v <= 6.17) return { nama: 'Rendah', warna: '#89bae3' };
        if (v <= 6.28) return { nama: 'Sedang', warna: '#5c7ed5' };
        if (v <= 6.40) return { nama: 'Tinggi', warna: '#3041c8' };
        return { nama: 'Sangat Tinggi', warna: '#0404ba' };
    };

    var totalProduksi = rows.reduce(function (s, r) { return s + r.produksi; }, 0);
    var totalLuas = rows.reduce(function (s, r) { return s + r.luas; }, 0);
    var rataProduktivitas = rows.length ? rows.reduce(function (s, r) { return s + r.produktivitas; }, 0) / rows.length : 0;

    // ---------- Statistik ringkas ----------
    var setText = function (id, text) {
        var el = document.getElementById(id);
        if (el) { el.textContent = text; }
    };

    setText('stat-kecamatan', String(rows.length));
    setText('stat-produksi', angka(totalProduksi, 0));
    setText('stat-rata', angka(rataProduktivitas, 2));
    setText('stat-luas', angka(totalLuas, 0));

    if (rows.length) {
        var maxPv = rows.reduce(function (a, b) { return b.produktivitas > a.produktivitas ? b : a; });
        var minPv = rows.reduce(function (a, b) { return b.produktivitas < a.produktivitas ? b : a; });
        var maxLuas = rows.reduce(function (a, b) { return b.luas > a.luas ? b : a; });
        setText('pv-tertinggi', maxPv.nama + ' (' + angka(maxPv.produktivitas, 2) + ')');
        setText('pv-terendah', minPv.nama + ' (' + angka(minPv.produktivitas, 2) + ')');
        setText('luas-terbesar', maxLuas.nama + ' (' + angka(maxLuas.luas, 0) + ' ha)');
    }

    // ---------- Korelasi & regresi (luas panen -> produksi) ----------
    var n = rows.length;
    if (n > 1) {
        var meanX = totalLuas / n;
        var meanY = totalProduksi / n;
        var sxx = 0, sxy = 0, syy = 0;
        rows.forEach(function (r) {
            var dx = r.luas - meanX;
            var dy = r.produksi - meanY;
            sxx += dx * dx;
            sxy += dx * dy;
            syy += dy * dy;
        });
        var slope = sxy / sxx;
        var intercept = meanY - slope * meanX;
        var r = sxy / Math.sqrt(sxx * syy);
        var r2 = r * r;

        setText('korelasi-r', r.toFixed(3).replace('.', ','));
        setText('korelasi-r2', r2.toFixed(3).replace('.', ','));
        setText('korelasi-tafsir', r >= 0.7 ? 'Korelasi positif kuat' : r >= 0.4 ? 'Korelasi positif sedang' : r > 0 ? 'Korelasi positif lemah' : 'Korelasi negatif');
        setText('regresi-persamaan', 'Produksi = ' + angka(slope, 3) + ' x Luas Panen ' + (intercept >= 0 ? '+ ' : '- ') + angka(Math.abs(intercept), 1));

        // ---------- Diagram pencar + garis regresi ----------
        var minX = Math.min.apply(null, rows.map(function (r) { return r.luas; }));
        var maxX = Math.max.apply(null, rows.map(function (r) { return r.luas; }));
        var scatterCtx = document.getElementById('grafik-korelasi');
        if (scatterCtx && window.Chart) {
            new Chart(scatterCtx, {
                type: 'scatter',
                data: {
                    datasets: [
                        {
                            label: 'Kecamatan',
                            data: rows.map(function (r) { return { x: r.luas, y: r.produksi, nama: r.nama }; }),
                            backgroundColor: 'rgba(31,107,59,0.85)',
                            borderColor: '#1F6B3B',
                            pointRadius: 6,
                            pointHoverRadius: 8
                        },
                        {
                            label: 'Garis regresi',
                            type: 'line',
                            data: [{ x: minX, y: slope * minX + intercept }, { x: maxX, y: slope * maxX + intercept }],
                            borderColor: '#D97706',
                            borderWidth: 2,
                            pointRadius: 0,
                            fill: false
                        }
                    ]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { display: true },
                        tooltip: {
                            callbacks: {
                                label: function (ctx) {
                                    var d = ctx.raw;
                                    if (ctx.dataset.type === 'line') { return null; }
                                    return (d.nama ? d.nama + ': ' : '') + angka(d.x, 0) + ' ha, ' + angka(d.y, 0) + ' ton';
                                }
                            }
                        }
                    },
                    scales: {
                        x: { title: { display: true, text: 'Luas Panen (ha)' } },
                        y: { title: { display: true, text: 'Produksi (ton)' } }
                    }
                }
            });
        }
    }

    // ---------- Grafik batang ----------
    var sortedByName = rows.slice().sort(function (a, b) { return a.nama.localeCompare(b.nama, 'id'); });

    var luasCtx = document.getElementById('grafik-luas');
    if (luasCtx && window.Chart) {
        new Chart(luasCtx, {
            type: 'bar',
            data: {
                labels: sortedByName.map(function (r) { return r.nama; }),
                datasets: [{
                    label: 'Luas panen (ha)',
                    data: sortedByName.map(function (r) { return r.luas; }),
                    backgroundColor: '#0E7490',
                    borderRadius: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: {
                    x: { ticks: { maxRotation: 60, minRotation: 45, font: { size: 10 } } },
                    y: { title: { display: true, text: 'hektare' } }
                }
            }
        });
    }

    var pvCtx = document.getElementById('grafik-produktivitas');
    if (pvCtx && window.Chart) {
        new Chart(pvCtx, {
            type: 'bar',
            data: {
                labels: sortedByName.map(function (r) { return r.nama; }),
                datasets: [{
                    label: 'Produktivitas (ton/ha)',
                    data: sortedByName.map(function (r) { return r.produktivitas; }),
                    backgroundColor: sortedByName.map(function (r) { return kelas(r.produktivitas).warna; }),
                    borderColor: 'rgba(15,31,22,0.35)',
                    borderWidth: 1,
                    borderRadius: 3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: { display: false },
                    tooltip: { callbacks: { label: function (ctx) { return angka(ctx.raw, 2) + ' ton/ha - ' + kelas(ctx.raw).nama; } } }
                },
                scales: {
                    x: { ticks: { maxRotation: 60, minRotation: 45, font: { size: 10 } } },
                    y: { suggestedMin: 5.9, suggestedMax: 6.55, title: { display: true, text: 'ton/ha' } }
                }
            }
        });
    }

    // ---------- Tabel data ----------
    var tbody = document.getElementById('tabel-data');
    if (tbody) {
        rows.slice().sort(function (a, b) { return b.produktivitas - a.produktivitas; }).forEach(function (r, i) {
            var k = kelas(r.produktivitas);
            var tr = document.createElement('tr');
            tr.tabIndex = 0;
            tr.title = 'Tampilkan ' + r.nama + ' di peta';
            tr.innerHTML =
                '<td>' + (i + 1) + '</td>' +
                '<td><b>' + r.nama + '</b></td>' +
                '<td class="num">' + angka(r.produksi, 0) + '</td>' +
                '<td class="num">' + angka(r.luas, 0) + '</td>' +
                '<td class="num">' + angka(r.produktivitas, 2) + '</td>' +
                '<td class="center"><span class="badge" style="--badge-color:' + k.warna + '">' + k.nama + '</span></td>';
            var buka = function () { pindahKeKecamatan(r.nama); };
            tr.addEventListener('click', buka);
            tr.addEventListener('keydown', function (e) {
                if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); buka(); }
            });
            tbody.appendChild(tr);
        });
    }

    // ---------- Pemilih kecamatan ----------
    var select = document.getElementById('pilih-kecamatan');
    if (select) {
        rows.slice().sort(function (a, b) { return a.nama.localeCompare(b.nama, 'id'); }).forEach(function (r) {
            var opt = document.createElement('option');
            opt.value = r.nama;
            opt.textContent = r.nama + ' - ' + angka(r.produktivitas, 2) + ' ton/ha';
            select.appendChild(opt);
        });

        select.addEventListener('change', function () {
            if (select.value) { pindahKeKecamatan(select.value); }
        });
    }

    function pindahKeKecamatan(nama) {
        if (typeof window.fokusKecamatan === 'function') {
            window.fokusKecamatan(nama);
        }
        var peta = document.getElementById('peta-section');
        if (peta) { peta.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    }

    var form = document.getElementById('form-cari');
    if (form) {
        form.addEventListener('submit', function (e) {
            e.preventDefault();
            if (select && select.value) { pindahKeKecamatan(select.value); }
            else if (select) { select.focus(); }
        });
    }

    // ---------- Header: solid once the hero scrolls away ----------
    var header = document.querySelector('.site-header');
    if (header) {
        var syncHeader = function () { header.classList.toggle('is-scrolled', window.scrollY > 40); };
        syncHeader();
        window.addEventListener('scroll', syncHeader, { passive: true });
    }

    // ---------- Menu mobile ----------
    var toggle = document.getElementById('navToggle');
    var nav = document.getElementById('navLinks');
    if (toggle && nav) {
        toggle.addEventListener('click', function () {
            var open = nav.classList.toggle('is-open');
            toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        });
        nav.addEventListener('click', function (e) {
            if (e.target.tagName === 'A') {
                nav.classList.remove('is-open');
                toggle.setAttribute('aria-expanded', 'false');
            }
        });
    }

    // ---------- Sorotan tautan navigasi ----------
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.site-nav a[href^="#"]'));
    var sections = navLinks.map(function (a) { return document.querySelector(a.getAttribute('href')); }).filter(Boolean);
    if ('IntersectionObserver' in window && sections.length) {
        var navObserver = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) { return; }
                navLinks.forEach(function (a) {
                    a.classList.toggle('active', a.getAttribute('href') === '#' + entry.target.id);
                });
            });
        }, { rootMargin: '-40% 0px -55% 0px' });
        sections.forEach(function (s) { navObserver.observe(s); });
    }

})();

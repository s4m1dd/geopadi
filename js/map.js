/* Peta produktivitas padi sawah — Kab. Grobogan
   Logika peta dipindahkan dari ekspor QGIS2Web (Leaflet). */

var map = L.map('map', {
    zoomControl: true,
    maxZoom: 19,
    minZoom: 6
});

var basemap = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Imagery &copy; Esri'
}).addTo(map);

var basemapLabels = L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}', {
    maxZoom: 19,
    attribution: 'Labels &copy; Esri',
    pane: 'shadowPane'
}).addTo(map);

map.setView([-7.16, 110.95], 10);

// Bingkai ke batas Grobogan setelah layer siap (jangan paksa zoom terlalu dekat di layar sempit)
function fitKeGrobogan() {
    map.fitBounds(layer_Produktivitas_0.getBounds(), { padding: [16, 16] });
}

function style_Produktivitas_0_0(feature) {
    if (feature.properties['Produktivitas'] >= 5.99 && feature.properties['Produktivitas'] <= 6.04) {
        return { pane: 'pane_Produktivitas_0', opacity: 1, color: 'rgba(35,35,35,1.0)', weight: 1, fill: true, fillOpacity: 1, fillColor: 'rgba(181,247,240,1.0)', interactive: true };
    }
    if (feature.properties['Produktivitas'] > 6.04 && feature.properties['Produktivitas'] <= 6.17) {
        return { pane: 'pane_Produktivitas_0', opacity: 1, color: 'rgba(35,35,35,1.0)', weight: 1, fill: true, fillOpacity: 1, fillColor: 'rgba(137,186,227,1.0)', interactive: true };
    }
    if (feature.properties['Produktivitas'] > 6.17 && feature.properties['Produktivitas'] <= 6.28) {
        return { pane: 'pane_Produktivitas_0', opacity: 1, color: 'rgba(35,35,35,1.0)', weight: 1, fill: true, fillOpacity: 1, fillColor: 'rgba(92,126,213,1.0)', interactive: true };
    }
    if (feature.properties['Produktivitas'] > 6.28 && feature.properties['Produktivitas'] <= 6.40) {
        return { pane: 'pane_Produktivitas_0', opacity: 1, color: 'rgba(35,35,35,1.0)', weight: 1, fill: true, fillOpacity: 1, fillColor: 'rgba(48,65,200,1.0)', interactive: true };
    }
    return { pane: 'pane_Produktivitas_0', opacity: 1, color: 'rgba(35,35,35,1.0)', weight: 1, fill: true, fillOpacity: 1, fillColor: 'rgba(4,4,186,1.0)', interactive: true };
}

function pilihLayer(layer) {
    layer_Produktivitas_0.eachLayer(function (l) {
        l.terpilih = false;
        l.setStyle({ weight: 1, color: 'rgba(35,35,35,1.0)', fillOpacity: 1 });
    });
    layer.terpilih = true;
    layer.setStyle({ weight: 2, color: '#e31a1c', fillOpacity: 0.7 });
    layer.bringToFront();
}

function formatAngka(v, desimal) {
    return Number(v).toLocaleString('id-ID', { minimumFractionDigits: desimal, maximumFractionDigits: desimal });
}

function kelasProduktivitas(v) {
    if (v <= 6.04) return { no: 1, nama: 'Sangat Rendah', warna: '#b5f7f0' };
    if (v <= 6.17) return { no: 2, nama: 'Rendah', warna: '#89bae3' };
    if (v <= 6.28) return { no: 3, nama: 'Sedang', warna: '#5c7ed5' };
    if (v <= 6.40) return { no: 4, nama: 'Tinggi', warna: '#3041c8' };
    return { no: 5, nama: 'Sangat Tinggi', warna: '#0404ba' };
}

function onEachFeature(feature, layer) {
    layer.on('mouseover', function () {
        layer.setStyle({ weight: 3, color: '#ff7800' });
        layer.bringToFront();
    });
    layer.on('mouseout', function () {
        if (layer.terpilih) {
            layer.setStyle({ weight: 2, color: '#e31a1c', fillOpacity: 0.7 });
        } else {
            layer.setStyle({ weight: 1, color: 'rgba(35,35,35,1.0)', fillOpacity: 1 });
        }
    });
    layer.on('click', function () { pilihLayer(layer); });

    var props = feature.properties;
    var st = style_Produktivitas_0_0(feature);
    var swatch = '<span style="display:inline-block;width:13px;height:13px;margin-right:6px;vertical-align:-2px;border:1px solid rgba(35,35,35,0.8);border-radius:2px;background:' + st.fillColor + ';"></span>';
    var nama = props['NAMOBJ'] != null ? String(props['NAMOBJ']) : '';
    var nilai = props['Produktivitas'] != null ? formatAngka(props['Produktivitas'], 2) : '-';
    var produksi = props['Data_pertanian_Produksi_Ton'] != null ? formatAngka(props['Data_pertanian_Produksi_Ton'], 0) : '-';
    var luas = props['Data_pertanian_Luas_Panen_Ha'] != null ? formatAngka(props['Data_pertanian_Luas_Panen_Ha'], 0) : '-';
    var kelas = props['Produktivitas'] != null ? kelasProduktivitas(props['Produktivitas']) : { nama: '-' };

    var content = '<table>' +
        '<tr><th colspan="2" style="text-align:left;font-size:0.95rem;">' + swatch + nama + '</th></tr>' +
        '<tr><td>Produktivitas</td><td>: ' + nilai + ' ton/ha</td></tr>' +
        '<tr><td>Produksi</td><td>: ' + produksi + ' ton</td></tr>' +
        '<tr><td>Luas panen</td><td>: ' + luas + ' ha</td></tr>' +
        '<tr><td>Kelas</td><td>: ' + kelas.nama + '</td></tr>' +
        '</table>';

    layer.bindPopup(content, { maxHeight: 300 });
}

var layer_Produktivitas_0 = new L.geoJson(json_Produktivitas_0, {
    interactive: true,
    pane: 'pane_Produktivitas_0',
    onEachFeature: onEachFeature,
    style: style_Produktivitas_0_0
});

map.createPane('pane_Produktivitas_0');
map.getPane('pane_Produktivitas_0').style.zIndex = 400;
map.getPane('pane_Produktivitas_0').style['mix-blend-mode'] = 'normal';

map.addLayer(layer_Produktivitas_0);
fitKeGrobogan();
map.on('resize', fitKeGrobogan);

var i = 0;
layer_Produktivitas_0.eachLayer(function (layer) {
    var props = layer.feature.properties;
    layer.bindTooltip(
        props['NAMOBJ'] != null ? String('<div>' + props['NAMOBJ'] + '</div>') : '',
        { permanent: true, direction: 'center', offset: [0, 0], className: 'css_Produktivitas_0' }
    );
    labels.push(layer);
    totalMarkers += 1;
    layer.added = true;
    addLabel(layer, i);
    i++;
});
resetLabels([layer_Produktivitas_0]);
map.on('zoomend', function () { resetLabels([layer_Produktivitas_0]); });

// Dipakai halaman (pemilih kecamatan, tabel data): sorot kecamatan, buka popup, bingkai peta.
function fokusKecamatan(nama) {
    var target = null;
    layer_Produktivitas_0.eachLayer(function (layer) {
        if (layer.feature && layer.feature.properties['NAMOBJ'] === nama) { target = layer; }
    });
    if (!target) { return false; }
    pilihLayer(target);
    map.fitBounds(target.getBounds(), { padding: [24, 24], maxZoom: 13 });
    target.openPopup();
    return true;
}

var loading = document.getElementById('mapLoading');
if (loading) { loading.classList.add('is-hidden'); }

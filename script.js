/* ================================================================
   GEOGUATAPÉ
   ================================================================ */

var MAPTILER_KEY = 'a5pqrnBqIYiWxR5SJVp1';
var formatoCoord = 'decimal';
var currentTheme = 'dark';

// ══════ CONFIGURACIÓN DE CAPAS ══════
var geojsonLayersConfig = {
    "chkCascoUrbano": {
        nombre: "Casco Urbano", url: "data/JSON/CASCO_URBANO.json",
        color: "#CC8C00", weight: 2, fillOpacity: 0.5
    },
    "chkZonaEstudio": {
        nombre: "Zona de Expansión", url: "data/JSON/Z_EXPANSION.json",
        color: "#a467ffe7", weight: 1, fillOpacity: 0.3,
        legendItems: [{ color: "#965dece8", label: "Zona de Expansión" }]
    },
    "chkZonaInfluencia": {
        nombre: "Zona Expansión Cobe", url: "data/JSON/Z_EXPAN_COBE.json",
        color: "#ad85fdab", weight: 1, fillOpacity: 0.25,
        legendItems: [{ color: "#b693fc93", label: "Zona Expansión Cobe" }]
    },
    "chkClasesCornare": {
        nombre: "Clases Cornare", url: "data/JSON/CLASES.json",
        color: "#8bc34a", weight: 1, fillOpacity: 0.5,
        styleFn: function(feature) {
            var sid = String(feature.properties.SymbolID || feature.properties.SYMBOLID || "");
            if (sid === "0") return { color: "#cdff78c5", weight: 1, fillColor: "#9cf057", fillOpacity: 0.6 };
            if (sid === "3") return { color: "#A60D0D", weight: 1, fillColor: "#A60D0D", fillOpacity: 0.6 };
            if (sid === "2") return { color: "#E4C878", weight: 1, fillColor: "#E4C878", fillOpacity: 0.6 };
            return { color: "#4bf84b", weight: 1, fillColor: "#6cfa4991", fillOpacity: 0.3 };
        },
        legendItems: [
            { color: "#cdff78c5", label: "SymbolID 0" },
            { color: "#E4C878", label: "SymbolID 2" },
            { color: "#A60D0D", label: "SymbolID 3" }
        ]
    },
    "chkQuebradas": {
        nombre: "Quebradas", url: "data/JSON/QUEBRADAS.json",
        color: "#00bcd4", weight: 2, fillOpacity: 0.3
    },
    "chkQRetiros": {
        nombre: "Retiros Quebradas", url: "data/JSON/QRETIROS.json",
        color: "#009688", weight: 2, fillOpacity: 0.5
    },
    "chkEmbalses": {
        nombre: "Embalses", url: "data/JSON/EMBALSE.json",
        color: "#4678C3", weight: 2, fillOpacity: 0.35,
        legendItems: [{ color: "#4678C3", label: "Embalse" }]
    },
    "chkConstruccion": {
        nombre: "Construcción", url: "data/JSON/CONSTRUCCION.json",
        color: "#D49090", weight: 1, fillOpacity: 0.35,
        legendItems: [{ color: "#D49090", label: "Construcción" }]
    },
    "chkUnidadConst": {
        nombre: "Unidad Construcción", url: "data/JSON/UNIDADCONSTRUCCION.json",
        color: "#000000", weight: 2, fillOpacity: 0,
        styleFn: function(feature) {
            return { color: "#000000", weight: 2, fillColor: "transparent", fillOpacity: 0, dashArray: "" };
        },
        legendItems: [{ color: "#000000", label: "Contorno (sin relleno)", noFill: true }]
    },
    "chkTerreno": {
        nombre: "Terreno", url: "data/JSON/TERRENO.json",
        color: "#A8A800", weight: 3, fillOpacity: 0.2,
        styleFn: function(feature) {
            return { color: "#8A8A00", weight: 3, fillColor: "#A8A800", fillOpacity: 0.2 };
        },
        legendItems: [{ color: "#A8A800", label: "Terreno", border: "#8A8A00" }]
    },
    "chkViasExpansion": {
        nombre: "Vías", url: "data/JSON/VIAS.json",
        color: "#8B0000", weight: 2, fillOpacity: 1,
        styleFn: function(feature) {
            var tipo = String(feature.properties.TIP_VIA || "").toLowerCase().trim();
            if (tipo === "primaria") return { color: "#8B0000", weight: 2, fillColor: "#8B0000", fillOpacity: 1 };
            if (tipo === "terciaria") return { color: "#DC6060", weight: 1, fillColor: "#DC6060", fillOpacity: 1 };
            return { color: "#8B0000", weight: 2, fillColor: "#8B0000", fillOpacity: 1 };
        },
        legendItems: [
            { color: "#8B0000", label: "Primaria (2pt)", line: true, lw: 3 },
            { color: "#DC6060", label: "Terciaria (1pt)", line: true, lw: 1 }
        ]
    },
    "chkViasCornare": {
        nombre: "Vías Cornare", url: "data/JSON/VIAS_CORNARE.json",
        color: "#B42828", weight: 2, fillOpacity: 1,
        legendItems: [{ color: "#B42828", label: "Vías Cornare (2pt)", line: true, lw: 3 }]
    },
    "chkViasBuffer6m": {
        nombre: "Retiros Vías 6m", url: "data/JSON/V_RETIROS.json",
        color: "#C84040", weight: 1, fillOpacity: 0.25,
        legendItems: [{ color: "#C84040", label: "Retiros Vías 6m" }]
    }
};
var loadedData = {};
var mapLayers = {};

// ===================== MAPAS BASE =====================
var osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { crossOrigin: 'anonymous', attribution: '&copy; OpenStreetMap' });
var sat = L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { crossOrigin: 'anonymous' });
var sat2015 = L.tileLayer('https://api.maptiler.com/tiles/satellite-v2/{z}/{x}/{y}.jpg?key=' + MAPTILER_KEY, { crossOrigin: 'anonymous' });
var topo = L.tileLayer('https://api.maptiler.com/maps/topo-v4/{z}/{x}/{y}.png?key=' + MAPTILER_KEY, { crossOrigin: 'anonymous', maxZoom: 22 });
var baseMaps = { "Calles": osm, "Satélite": sat, "Satelital 2015": sat2015, "Topográfico": topo };

// ===================== MAPA PRINCIPAL =====================
var map = L.map('map', { minZoom: 2, worldCopyJump: false, maxBounds: [[-90, -180], [90, 180]], maxBoundsViscosity: 1.0 }).setView([6.2342, -75.1635], 15);
sat.addTo(map);

// ===================== TEMA =====================
function initTheme() { if (localStorage.getItem('geoguatape-theme') === 'light') { currentTheme = 'light'; document.body.classList.add('light-mode'); document.getElementById('theme-toggle').checked = true; } }
function toggleTheme() { currentTheme = currentTheme === 'dark' ? 'light' : 'dark'; document.body.classList.toggle('light-mode', currentTheme === 'light'); localStorage.setItem('geoguatape-theme', currentTheme); adaptarColoresUI(currentTheme); mostrarToast('Modo ' + (currentTheme === 'dark' ? 'Oscuro' : 'Claro'), 'info'); }
initTheme();

// ===================== CARGA =====================
var loadingDone = false;
function hideLoading() { if (loadingDone) return; loadingDone = true; setTimeout(function() { var ls = document.getElementById('loading-screen'); if (ls) { ls.classList.add('hidden'); setTimeout(function() { ls.remove(); }, 1000); } }, 800); }
window.addEventListener('load', hideLoading); setTimeout(hideLoading, 3000);

// ===================== HELPERS =====================
function mostrarToast(mensaje, tipo) { tipo = tipo || 'info'; var c = document.getElementById('toast-container'); var t = document.createElement('div'); t.className = 'toast toast-' + tipo; t.textContent = mensaje; c.appendChild(t); t.offsetHeight; requestAnimationFrame(function() { t.classList.add('toast-show'); }); setTimeout(function() { t.classList.remove('toast-show'); setTimeout(function() { t.remove(); }, 400); }, 3000); }

// ══════════════════════════════════════════════════════════════════
// TRANSFORMADOR DE COORDENADAS
// ══════════════════════════════════════════════════════════════════

var GUATAPE_LAT = 6.2342;
var GUATAPE_LON = -75.1635;

var CRS_DEFS = {
    'EPSG:9377': '+proj=utm +zone=18 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
    'EPSG:3116': '+proj=utm +zone=18 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +no_defs',
    'EPSG:3115': '+proj=utm +zone=18 +south +ellps=International +towgs84=-74.1,125.6,15.1,0,0,0,0 +units=m +no_defs',
    'EPSG:4686': '+proj=longlat +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +no_defs',
    'EPSG:1116': '+proj=longlat +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +no_defs',
    'EPSG:32618': '+proj=utm +zone=18 +ellps=WGS84 +datum=WGS84 +units=m +no_defs',
    'EPSG:32718': '+proj=utm +zone=18 +south +ellps=WGS84 +datum=WGS84 +units=m +no_defs',
    'EPSG:32617': '+proj=utm +zone=17 +ellps=WGS84 +datum=WGS84 +units=m +no_defs',
    'EPSG:32619': '+proj=utm +zone=19 +ellps=WGS84 +datum=WGS84 +units=m +no_defs',
    'MAGNA_1M': '+proj=utm +zone=18 +south +ellps=GRS80 +towgs84=0,0,0,0,0,0,0 +units=m +x_0=1000000 +y_0=1000000 +no_defs',
    'EPSG:4326': '+proj=longlat +datum=WGS84 +no_defs',
    'EPSG:3857': '+proj=merc +a=6378137 +b=6378137 +lat_ts=0.0 +lon_0=0.0 +x_0=0.0 +y_0=0 +k=1.0 +units=m +nadgrids=@null +wktext +no_defs',
    'EPSG:28871': '+proj=utm +zone=18 +south +ellps=International +towgs84=-74.1,125.6,15.1,0,0,0,0 +units=m +no_defs',
    'EPSG:24518': '+proj=utm +zone=18 +south +ellps=International +towgs84=-281.9,175.4,-1.4,0,0,0,0 +units=m +no_defs'
};

function registrarCRS() { if (typeof proj4 === 'undefined') return; for (var key in CRS_DEFS) { try { proj4.defs(key, CRS_DEFS[key]); } catch (e) {} } }
registrarCRS();

function esProyectada(x, y) { return Math.abs(x) > 180 || Math.abs(y) > 90; }
function obtenerPrimerPunto(coords) { if (!coords) return null; if (typeof coords[0] === 'number') return coords; if (Array.isArray(coords[0])) return obtenerPrimerPunto(coords[0]); return null; }
function obtenerMuestraESRI(data) { if (!data.features || !data.features.length) return null; var geom = data.features[0].geometry; if (!geom) return null; if (geom.x !== undefined) return [geom.x, geom.y]; if (geom.rings && geom.rings[0] && geom.rings[0][0]) return geom.rings[0][0]; if (geom.paths && geom.paths[0] && geom.paths[0][0]) return geom.paths[0][0]; return null; }
function extraerWKID(data) { if (data.spatialReference) return data.spatialReference.wkid || data.spatialReference.latestWkid || null; return null; }

function detectarCRSPorProbing(x, y) {
    if (!esProyectada(x, y)) return 'EPSG:4326';
    var mejorCRS = null, mejorDist = Infinity;
    for (var key in CRS_DEFS) {
        if (key === 'EPSG:4326') continue;
        try {
            var r = proj4(CRS_DEFS[key], CRS_DEFS['EPSG:4326'], [x, y]);
            var dist = Math.sqrt(Math.pow(r[1] - GUATAPE_LAT, 2) + Math.pow(r[0] - GUATAPE_LON, 2));
            if (dist < mejorDist) { mejorDist = dist; mejorCRS = key; }
        } catch (e) {}
    }
    return mejorCRS;
}

function determinarCRS(data) {
    var wkid = extraerWKID(data);
    if (wkid) {
        var epsgKey = 'EPSG:' + wkid;
        if (CRS_DEFS[epsgKey]) {
            var muestra = obtenerMuestraESRI(data);
            if (muestra && esProyectada(muestra[0], muestra[1])) {
                try {
                    var prueba = proj4(CRS_DEFS[epsgKey], CRS_DEFS['EPSG:4326'], muestra);
                    var dist = Math.sqrt(Math.pow(prueba[1] - GUATAPE_LAT, 2) + Math.pow(prueba[0] - GUATAPE_LON, 2));
                    if (dist < 2) return epsgKey;
                } catch (e) {}
            } else if (muestra) { return 'EPSG:4326'; }
        }
    }
    var muestra = obtenerMuestraESRI(data);
    if (muestra && esProyectada(muestra[0], muestra[1])) return detectarCRSPorProbing(muestra[0], muestra[1]);
    return 'EPSG:4326';
}

function transformarPunto(x, y, crs) {
    if (!crs || crs === 'EPSG:4326' || crs === 'EPSG:4686' || crs === 'EPSG:1116') return [x, y];
    if (typeof proj4 === 'undefined') return [x, y];
    var def = CRS_DEFS[crs]; if (!def) return [x, y];
    try { return proj4(def, CRS_DEFS['EPSG:4326'], [x, y]); } catch (e) { return [x, y]; }
}
function transformarCoords(coords, crs) {
    if (!coords || !Array.isArray(coords)) return coords;
    if (typeof coords[0] === 'number' && typeof coords[1] === 'number') return transformarPunto(coords[0], coords[1], crs);
    return coords.map(function(c) { return transformarCoords(c, crs); });
}
function transformarGeometria(geom, crs) {
    if (!geom) return null;
    switch (geom.type) {
        case 'Point': geom.coordinates = transformarCoords(geom.coordinates, crs); break;
        case 'LineString': case 'MultiPoint': geom.coordinates = transformarCoords(geom.coordinates, crs); break;
        case 'Polygon': case 'MultiLineString': geom.coordinates = geom.coordinates.map(function(r) { return transformarCoords(r, crs); }); break;
        case 'MultiPolygon': geom.coordinates = geom.coordinates.map(function(p) { return p.map(function(r) { return transformarCoords(r, crs); }); }); break;
    }
    return geom;
}

// ══════ Formato y conversión ══════
function detectarFormato(data) {
    if (!data || typeof data !== 'object') return 'unknown';
    if (data.geometryType && data.geometryType.startsWith('esriGeometry')) return 'esri';
    if (data.fields && Array.isArray(data.fields) && data.features) return 'esri';
    if (data.displayFieldName !== undefined) return 'esri';
    if (data.type === 'FeatureCollection' || data.type === 'Feature') return 'geojson';
    if (Array.isArray(data)) return 'array';
    return 'unknown';
}
function esriRings(rings) { return rings.map(function(r) { return r.map(function(p) { return [p[0], p[1]]; }); }); }
function esriPaths(paths) { return paths.map(function(p) { return p.map(function(pt) { return [pt[0], pt[1]]; }); }); }
function esriGeomToGeoJson(eg) {
    if (!eg) return null;
    if (eg.x !== undefined) return { type: 'Point', coordinates: [parseFloat(eg.x), parseFloat(eg.y)] };
    if (eg.rings) { try { if (eg.rings.length === 1) return { type: 'Polygon', coordinates: esriRings(eg.rings) }; return { type: 'MultiPolygon', coordinates: eg.rings.map(function(r) { return esriRings([r]); }) }; } catch (e) { return null; } }
    if (eg.paths) { try { if (eg.paths.length === 1) return { type: 'LineString', coordinates: esriPaths(eg.paths)[0] }; return { type: 'MultiLineString', coordinates: esriPaths(eg.paths) }; } catch (e) { return null; } }
    return null;
}
function esriToGeoJson(ef, crs) { var gf = { type: 'Feature', properties: ef.attributes || {}, geometry: esriGeomToGeoJson(ef.geometry) }; if (gf.geometry) gf.geometry = transformarGeometria(gf.geometry, crs); return gf; }
function convertirEsriAGeoJSON(data, crs) {
    if (!data.features || !Array.isArray(data.features)) return null;
    var features = [];
    data.features.forEach(function(ef) { var gf = esriToGeoJson(ef, crs); if (gf.geometry !== null) features.push(gf); });
    return features.length ? { type: 'FeatureCollection', features: features } : null;
}
function normalizarAGeoJSON(data, fileId) {
    var formato = detectarFormato(data);
    console.log('PROCESANDO: ' + fileId + ' | Formato: ' + formato);
    switch (formato) {
        case 'geojson': {
            if (data.features && data.features.length > 0) {
                var pp = obtenerPrimerPunto(data.features[0].geometry && data.features[0].geometry.coordinates);
                if (pp && esProyectada(pp[0], pp[1])) { var crs = detectarCRSPorProbing(pp[0], pp[1]); if (crs !== 'EPSG:4326') { data.features.forEach(function(f) { if (f.geometry) f.geometry = transformarGeometria(f.geometry, crs); }); } }
            }
            return data;
        }
        case 'esri': { return convertirEsriAGeoJSON(data, determinarCRS(data)); }
        case 'array': return { type: 'FeatureCollection', features: data };
        default: if (data.features) return { type: 'FeatureCollection', features: data.features }; return null;
    }
}

// ===================== SIDEBAR & TEMA =====================
var sidebar = document.getElementById("sidebar"), btnToggle = document.getElementById("btn-toggle"), sidebarBackdrop = document.getElementById("sidebar-backdrop"), sidebarVisible = true;
function toggleSidebar() { sidebarVisible = !sidebarVisible; sidebar.classList.toggle("oculta", !sidebarVisible); btnToggle.innerHTML = sidebarVisible ? "\u25C1" : "\u25B7"; btnToggle.classList.toggle("movido", !sidebarVisible); sidebarBackdrop.classList.toggle("visible", !sidebarVisible && window.innerWidth <= 768); setTimeout(function() { map.invalidateSize(); minimap.invalidateSize(); updateMinimap(); }, 350); }
btnToggle.addEventListener("click", toggleSidebar);

var basemapDiv = document.getElementById("basemaps");
for (var key in baseMaps) { var btn = document.createElement("button"); btn.innerText = key; if (key === "Satélite") btn.classList.add('activo'); btn.onclick = (function(k) { return function() { for (var bm in baseMaps) map.removeLayer(baseMaps[bm]); baseMaps[k].addTo(map); basemapDiv.querySelectorAll('button').forEach(function(b) { b.classList.remove('activo'); }); this.classList.add('activo'); if (currentMinimapLayer) minimap.removeLayer(currentMinimapLayer); currentMinimapLayer = minimapBaseMaps[k]; currentMinimapLayer.addTo(minimap); }; })(key); basemapDiv.appendChild(btn); }
document.getElementById('theme-toggle').addEventListener('change', toggleTheme);

function toggleMenu(btn) { var menu = btn.nextElementSibling, isOpen = menu.classList.contains('show-menu'); document.querySelectorAll('.dropdown-menu.show-menu').forEach(function(m) { m.classList.remove('show-menu'); }); if (!isOpen) { var rect = btn.getBoundingClientRect(); menu.style.top = (rect.bottom + 4) + 'px'; menu.style.left = (rect.right + 6) + 'px'; menu.classList.add('show-menu'); } }
document.addEventListener('click', function(e) { if (!e.target.closest('.menu-container')) document.querySelectorAll('.dropdown-menu.show-menu').forEach(function(m) { m.classList.remove('show-menu'); }); });
document.querySelector('.sidebar-body').addEventListener('scroll', function() { document.querySelectorAll('.dropdown-menu.show-menu').forEach(function(m) { m.classList.remove('show-menu'); }); });
function toggleGrupo(h) { h.parentElement.classList.toggle('open'); }

// ===================== COORDENADAS =====================
var coordDisplay = document.getElementById("coord-display"), coordFrame = null;
function toDMS(d, isLat) { var dir = isLat ? (d >= 0 ? 'N' : 'S') : (d >= 0 ? 'E' : 'W'); d = Math.abs(d); return Math.floor(d) + '\u00B0' + Math.floor((d - Math.floor(d)) * 60) + "'" + (((d - Math.floor(d)) * 60 % 1) * 60).toFixed(2) + '"' + dir; }
map.on('mousemove', function(e) { if (!coordFrame) { coordFrame = requestAnimationFrame(function() { coordDisplay.textContent = formatoCoord === 'dms' ? toDMS(e.latlng.lng, false) + ' | ' + toDMS(e.latlng.lat, true) : "Long: " + e.latlng.lng.toFixed(6) + "W | Lat: " + e.latlng.lat.toFixed(6) + "N"; coordFrame = null; }); } });
document.getElementById('coord-toggle').addEventListener('click', function() { formatoCoord = formatoCoord === 'decimal' ? 'dms' : 'decimal'; this.textContent = formatoCoord === 'decimal' ? 'DMS' : 'DEC'; });
function adaptarColoresUI(tema) { var c = tema === 'oscuro' ? '#ffffff' : '#374151', s = tema === 'oscuro' ? '0 0 4px rgba(0,0,0,1)' : '-1px -1px 0 #fff, 1px -1px 0 #fff, -1px 1px 0 #fff, 1px 1px 0 #fff'; coordDisplay.style.color = c; coordDisplay.style.textShadow = s; }
setTimeout(function() { adaptarColoresUI(currentTheme); }, 100);

// ===================== MINIMAP =====================
var minimap = L.map('minimap', { center: [6.2342, -75.1635], zoom: 10, zoomControl: false, attributionControl: false, dragging: true, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false });
var minimapBaseMaps = { "Calles": L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { crossOrigin: 'anonymous' }), "Satélite": L.tileLayer('https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}', { crossOrigin: 'anonymous' }), "Satelital 2015": L.tileLayer('https://api.maptiler.com/tiles/satellite-v2/{z}/{x}/{y}.jpg?key=' + MAPTILER_KEY, { crossOrigin: 'anonymous' }), "Topográfico": L.tileLayer('https://api.maptiler.com/maps/topo-v4/{z}/{x}/{y}.png?key=' + MAPTILER_KEY, { crossOrigin: 'anonymous', maxZoom: 22 }) };
var currentMinimapLayer = minimapBaseMaps["Satélite"]; currentMinimapLayer.addTo(minimap);
var minimapRect = L.rectangle(map.getBounds(), { color: '#38bdf8', weight: 2, fillColor: '#38bdf8', fillOpacity: 0.15, interactive: false }).addTo(minimap);
minimap.on('click', function(e) { map.setView(e.latlng, map.getZoom()); });
function updateMinimap() { minimapRect.setBounds(map.getBounds()); minimap.setView(map.getCenter(), Math.max(2, Math.min(10, map.getZoom() - 5)), { animate: false }); }
map.on('move', function() { minimapRect.setBounds(map.getBounds()); }); map.on('moveend zoomend', updateMinimap);

// ===================== CAPAS GEOJSON =====================
function onEachFeature(feature, layer) {
    if (feature.properties) {
        var popupContent = '<table class="popup-table-dark">';
        for (var key in feature.properties) { var val = feature.properties[key]; if (val !== null && val !== undefined && key !== 'geometry') { popupContent += '<tr><td>' + key + '</td><td>' + val + '</td></tr>'; } }
        popupContent += '</table>';
        layer.bindPopup(popupContent, { className: 'dark-popup', maxWidth: 250 });
    }
}

Object.keys(geojsonLayersConfig).forEach(function(id) {
    var checkbox = document.getElementById(id);
    if (!checkbox) return;
    checkbox.onchange = function() {
        var config = geojsonLayersConfig[id]; var self = this;
        if (this.checked) {
            if (mapLayers[id]) { mostrarToast(config.nombre + ' ya está activa', 'info'); return; }
            mostrarToast('Cargando ' + config.nombre + '...', 'info');
            if (loadedData[id]) {
                crearCapa(id, config, loadedData[id]);
            } else {
                fetch(config.url).then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); }).then(function(texto) {
                    var data; try { data = JSON.parse(texto); } catch (e) { mostrarToast(config.nombre + ': Error JSON', 'error'); self.checked = false; return; }
                    var geojsonData = normalizarAGeoJSON(data, id);
                    if (!geojsonData || !geojsonData.features || geojsonData.features.length === 0) { mostrarToast(config.nombre + ': Sin datos', 'error'); self.checked = false; return; }
                    loadedData[id] = geojsonData;
                    crearCapa(id, config, geojsonData);
                }).catch(function(err) { console.error('Error carga:', err); mostrarToast('Error: ' + config.nombre, 'error'); self.checked = false; });
            }
        } else {
            if (mapLayers[id]) { map.removeLayer(mapLayers[id]); delete mapLayers[id]; }
        }
    };
});

// ══════ CREAR CAPA ══════
function crearCapa(id, config, data) {
    try {
        var styleOption = config.styleFn || function(feature) {
            return { color: config.color, weight: config.weight, fillOpacity: config.fillOpacity, fillColor: config.color };
        };
        var layer = L.geoJSON(data, {
            style: styleOption, onEachFeature: onEachFeature,
            pointToLayer: function(feature, latlng) {
                return L.circleMarker(latlng, { radius: 8, fillColor: config.color, color: '#fff', weight: 2, opacity: 1, fillOpacity: 0.9 });
            }
        }).addTo(map);
        var bounds = layer.getBounds(); var countLayers = 0; layer.eachLayer(function(l) { countLayers++; });
        if (bounds.isValid()) {
            mapLayers[id] = layer;
            mostrarToast(config.nombre + ' ✓ (' + countLayers + ')', 'success');
            if (countLayers > 0) map.fitBounds(bounds, { padding: [30, 30], maxZoom: 17, animate: true, duration: 0.5 });
        } else { mostrarToast(config.nombre + ': Bounds inválidos', 'error'); document.getElementById(id).checked = false; }
    } catch (err) { console.error('Error capa:', err); mostrarToast(config.nombre + ': Error', 'error'); document.getElementById(id).checked = false; }
}

// ══════ OPACIDAD ══════
function setOpacidad(id, val) {
    var layer = mapLayers[id]; if (!layer) return;
    var config = geojsonLayersConfig[id]; var opacity = val / 100;
    if (config.styleFn) {
        layer.eachLayer(function(l) { if (l.feature) { var style = config.styleFn(l.feature); style.opacity = opacity; style.fillOpacity = style.fillOpacity * opacity; l.setStyle(style); } });
    } else { layer.setStyle({ opacity: opacity, fillOpacity: opacity * config.fillOpacity }); }
    document.querySelectorAll('.opacity-control input[type="range"]').forEach(function(sl) { if (sl.value == val) { var lb = sl.parentElement.querySelector('.opacity-val'); if (lb) lb.textContent = val + '%'; } });
}

function desactivarTodas() { Object.keys(mapLayers).forEach(function(id) { map.removeLayer(mapLayers[id]); delete mapLayers[id]; }); document.querySelectorAll('.layer-item input[type="checkbox"]').forEach(function(cb) { cb.checked = false; }); mostrarToast('Capas desactivadas', 'info'); }

// ══════ BOTÓN LIMPIAR CAPAS ══════
map.whenReady(function() { setTimeout(function() { var zc = document.querySelector('.leaflet-control-zoom'); if (zc) { var sep = document.createElement('div'); sep.className = 'leaflet-control-separator'; zc.appendChild(sep); var b = document.createElement('a'); b.href = '#'; b.className = 'leaflet-control-clear'; b.title = 'Limpiar todas las capas'; b.innerHTML = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5L2 7.5l10 5 10-5-10-5z" opacity="0.6"/><path d="M2 13l10 5 10-5" opacity="0.6"/><line x1="3" y1="3" x2="21" y2="21" stroke-width="2.5"/></svg>'; b.onclick = function(e) { e.preventDefault(); e.stopPropagation(); desactivarTodas(); }; zc.appendChild(b); } }, 200); });

// ===================== TABLA, LEYENDA, ZOOM =====================
function abrirTabla(id) { cerrarTabla(); var config = geojsonLayersConfig[id]; var data = loadedData[id]; document.getElementById("panel-title").innerText = "Tabla: " + config.nombre; var cont = document.getElementById("table-container"); document.getElementById("attribute-panel").classList.remove("closed"); if (!data || !data.features || !data.features.length) { cont.innerHTML = "<p style='text-align:center;margin-top:50px;color:var(--text-faint);'>Activa primero la capa.</p>"; return; } var h = '<div class="table-count"><span>Registros</span><strong>' + data.features.length + '</strong></div><table><thead><tr>'; var cols = Object.keys(data.features[0].properties); cols.forEach(function(c) { h += "<th>" + c + "</th>"; }); h += "</tr></thead><tbody>"; data.features.forEach(function(f) { h += "<tr>"; cols.forEach(function(c) { h += "<td>" + (f.properties[c] != null ? f.properties[c] : "—") + "</td>"; }); h += "</tr>"; }); h += "</tbody></table>"; cont.innerHTML = h; }
function cerrarTabla() { document.getElementById("attribute-panel").classList.add("closed"); }

function verLeyenda(id) {
    var config = geojsonLayersConfig[id];
    document.querySelectorAll('.dropdown-menu').forEach(function(m) { m.classList.remove('show-menu'); });
    var modal = document.getElementById('legend-modal');
    document.getElementById('legend-title').textContent = 'Leyenda: ' + config.nombre;
    var body = document.getElementById('legend-body-container');
    if (config.legendItems && config.legendItems.length > 0) {
        var html = '';
        config.legendItems.forEach(function(item) {
            if (item.noFill) { html += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;"><div style="width:28px;height:28px;border:2px solid ' + item.color + ';border-radius:4px;background:transparent;"></div><span style="color:var(--text-secondary);font-size:12px;font-weight:500;">' + item.label + '</span></div>'; }
            else if (item.line) { html += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;"><div style="width:28px;height:0;border-top:' + (item.lw || 2) + 'px solid ' + item.color + ';"></div><span style="color:var(--text-secondary);font-size:12px;font-weight:500;">' + item.label + '</span></div>'; }
            else if (item.border) { html += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;"><div style="width:28px;height:28px;border:3px solid ' + item.border + ';background:' + item.color + ';opacity:0.5;border-radius:3px;"></div><span style="color:var(--text-secondary);font-size:12px;font-weight:500;">' + item.label + '</span></div>'; }
            else { html += '<div style="display:flex;align-items:center;gap:10px;padding:6px 0;"><div style="width:28px;height:28px;background:' + item.color + ';opacity:0.65;border:1px solid ' + item.color + ';border-radius:3px;"></div><span style="color:var(--text-secondary);font-size:12px;font-weight:500;">' + item.label + '</span></div>'; }
        });
        body.innerHTML = html;
    } else { body.innerHTML = '<div style="display:flex;align-items:center;gap:10px;padding:10px 0;"><div style="width:28px;height:28px;background:' + config.color + ';opacity:0.65;border:1px solid ' + config.color + ';border-radius:4px;"></div><span style="color:var(--text-secondary);font-size:13px;font-weight:600;">' + config.nombre + '</span></div>'; }
    modal.classList.add('visible');
}
function cerrarLeyenda() { document.getElementById('legend-modal').classList.remove('visible'); }
function zoomACapa(id) { document.querySelectorAll('.dropdown-menu').forEach(function(m) { m.classList.remove('show-menu'); }); var layer = mapLayers[id]; if (layer) { var bounds = layer.getBounds(); if (bounds.isValid()) { map.fitBounds(bounds, { padding: [60, 60], maxZoom: 18 }); mostrarToast('Zoom: ' + geojsonLayersConfig[id].nombre, 'success'); } } else { mostrarToast('Activa primero la capa', 'warning'); } }

// ===================== DIBUJO Y MEDICIÓN =====================
var drawMode = null, drawPoints = [], drawLayers = L.layerGroup().addTo(map), tempPolyline = null;
var measurePanel = document.getElementById('measure-panel');
function activarDibujoPoligono() { cancelarDibujo(); drawMode = 'polygon'; map.doubleClickZoom.disable(); document.getElementById('btn-tool-polygon').classList.add('active'); measurePanel.classList.remove('hidden'); document.getElementById('measure-value').textContent = '0.00 m²'; document.getElementById('measure-label').textContent = 'Haga clic para dibujar'; map.getContainer().style.cursor = 'crosshair'; mostrarToast('Modo Polígono', 'info'); }
function activarMedicionDistancia() { cancelarDibujo(); drawMode = 'distance'; map.doubleClickZoom.disable(); document.getElementById('btn-tool-distance').classList.add('active'); measurePanel.classList.remove('hidden'); document.getElementById('measure-value').textContent = '0.00 m'; document.getElementById('measure-label').textContent = 'Haga clic para trazar'; map.getContainer().style.cursor = 'crosshair'; mostrarToast('Modo Distancia', 'info'); }
function limpiarDibujos() { cancelarDibujo(); drawLayers.clearLayers(); mostrarToast('Limpiado', 'info'); }
function cancelarDibujo() { drawMode = null; drawPoints = []; if (tempPolyline) { map.removeLayer(tempPolyline); tempPolyline = null; } document.querySelectorAll('.tool-btn').forEach(function(b) { b.classList.remove('active'); }); measurePanel.classList.add('hidden'); map.doubleClickZoom.enable(); map.getContainer().style.cursor = ''; }
map.on('click', function(e) { if (!drawMode) return; drawPoints.push(e.latlng); L.circleMarker(e.latlng, { radius: 4, color: '#38bdf8', fillColor: '#fff', fillOpacity: 1, weight: 2 }).addTo(drawLayers); if (tempPolyline) map.removeLayer(tempPolyline); tempPolyline = L.polyline(drawPoints, { color: '#38bdf8', weight: 2, dashArray: '5, 5' }).addTo(map); if (typeof turf !== 'undefined') { if (drawMode === 'distance' && drawPoints.length > 1) { var l = turf.length(turf.lineString(drawPoints.map(function(p) { return [p.lng, p.lat]; })), { units: 'meters' }); document.getElementById('measure-value').textContent = l > 1000 ? (l / 1000).toFixed(3) + ' km' : l.toFixed(2) + ' m'; document.getElementById('measure-label').textContent = 'Distancia total'; } if (drawMode === 'polygon' && drawPoints.length > 2) { var pc = drawPoints.map(function(p) { return [p.lng, p.lat]; }); pc.push(pc[0]); var a = turf.area(turf.polygon([pc])); document.getElementById('measure-value').textContent = a > 10000 ? (a / 10000).toFixed(3) + ' ha' : a.toFixed(2) + ' m²'; document.getElementById('measure-label').textContent = 'Área'; } } });
map.on('dblclick', function(e) { if (!drawMode) return; L.DomEvent.stopPropagation(e); if (tempPolyline) map.removeLayer(tempPolyline); if (drawMode === 'polygon' && drawPoints.length > 2) L.polygon(drawPoints, { color: '#38bdf8', weight: 2, fillColor: '#38bdf8', fillOpacity: 0.2 }).addTo(drawLayers); else if (drawMode === 'distance' && drawPoints.length > 1) L.polyline(drawPoints, { color: '#38bdf8', weight: 3 }).addTo(drawLayers); cancelarDibujo(); });

// ===================== BUSCADOR =====================
var POIS_GUATAPE = [{ name: "Alcaldía de Guatapé", lat: 6.23450, lon: -75.15680, type: "Institucional" }];
var searchInput = document.getElementById("search-input"), searchResults = document.getElementById("search-results"), searchTimeout = null, lastSearchQuery = '';
function buscarInteligente(query) { if (query.length < 3) { searchResults.classList.remove("activo"); searchResults.innerHTML = ""; return; } if (query === lastSearchQuery) return; lastSearchQuery = query; searchResults.innerHTML = '<li class="search-cargando">Buscando...</li>'; searchResults.classList.add("activo"); fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(query + ' Guatapé Antioquia') + '&limit=5&accept-language=es').then(function(r) { return r.json(); }).then(function(data) { if (query !== lastSearchQuery) return; searchResults.innerHTML = ""; if (!data.length) { searchResults.innerHTML = '<li class="search-cargando">Sin resultados</li>'; return; } data.slice(0, 8).forEach(function(d) { var li = document.createElement('li'); li.innerHTML = '<span class="poi-category">Dirección</span>' + d.display_name.split(',').slice(0, 2).join(','); li.onclick = function() { map.setView([parseFloat(d.lat), parseFloat(d.lon)], 18); searchResults.classList.remove("activo"); searchInput.value = ""; }; searchResults.appendChild(li); }); }).catch(function() {}); }
searchInput.addEventListener("keyup", function(e) { clearTimeout(searchTimeout); if (e.key === "Enter") { var p = searchResults.querySelector("li:not(.search-cargando)"); if (p) p.click(); else buscarInteligente(searchInput.value); } else { lastSearchQuery = ''; searchTimeout = setTimeout(function() { buscarInteligente(searchInput.value); }, 500); } });
document.addEventListener('click', function(e) { if (!e.target.closest('#search-container')) searchResults.classList.remove("activo"); });

// ══════════════════════════════════════════════════════════════════════
// DASHBOARD PREDIAL — NPN + CRUCE TERRENO + CONSTRUCCIONES RELACIONADAS
// ══════════════════════════════════════════════════════════════════════

var DASH_CAPA_NPN = "chkUnidadConst";
var DASH_CAPA_TERRENO = "chkTerreno";
var campoNPN = null;
var potHighlightLayer = null;
var terrenoHighlightLayer = null;
var dashBuscando = false;
window._construccionesLista = [];

// ══════ DETECTAR CAMPO NPN ══════
function detectarCampoNPN(data) {
    if (!data || !data.features || !data.features.length) return null;
    var props = data.features[0].properties;
    if (!props) return null;
    for (var k in props) { if (k.toUpperCase() === 'NPN') { console.log('Campo NPN exacto: "' + k + '"'); return k; } }
    for (var k in props) { if (k.toUpperCase().indexOf('NPN') !== -1) { console.log('Campo NPN parcial: "' + k + '"'); return k; } }
    console.warn('Campo NPN no encontrado. Campos:', Object.keys(props));
    return null;
}

// ══════ CARGAR CAPA SILENCIOSAMENTE ══════
function cargarCapaSilenciosa(id, callback) {
    if (loadedData[id]) {
        if (!mapLayers[id]) agregarCapaAlMapa(id);
        callback(loadedData[id]);
        return;
    }
    var config = geojsonLayersConfig[id];
    var checkbox = document.getElementById(id);
    console.log('Cargando capa silenciosa: ' + config.nombre);
    fetch(config.url)
        .then(function(r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.text(); })
        .then(function(texto) {
            var data; try { data = JSON.parse(texto); } catch (e) { throw new Error('JSON inválido'); }
            var geojsonData = normalizarAGeoJSON(data, id);
            if (!geojsonData || !geojsonData.features || geojsonData.features.length === 0) throw new Error('Sin features');
            loadedData[id] = geojsonData;
            if (checkbox) checkbox.checked = true;
            agregarCapaAlMapa(id);
            callback(geojsonData);
        })
        .catch(function(err) {
            console.error('Error capa silenciosa ' + id + ':', err);
            callback(null);
        });
}

function agregarCapaAlMapa(id) {
    if (mapLayers[id]) return;
    var config = geojsonLayersConfig[id];
    var data = loadedData[id];
    if (!data) return;
    try {
        var styleOption = config.styleFn || function(feature) {
            return { color: config.color, weight: config.weight, fillOpacity: config.fillOpacity, fillColor: config.color };
        };
        var layer = L.geoJSON(data, { style: styleOption, onEachFeature: onEachFeature,
            pointToLayer: function(feature, latlng) { return L.circleMarker(latlng, { radius: 8, fillColor: config.color, color: '#fff', weight: 2, opacity: 1, fillOpacity: 0.9 }); }
        }).addTo(map);
        mapLayers[id] = layer;
    } catch (err) { console.error('Error agregando capa:', err); }
}

// ══════ ABRIR / CERRAR DASHBOARD ══════
function abrirDashboard() { document.getElementById('geo-dashboard').classList.remove('closed'); }
function cerrarDashboard() {
    document.getElementById('geo-dashboard').classList.add('closed');
    if (potHighlightLayer) { map.removeLayer(potHighlightLayer); potHighlightLayer = null; }
    if (terrenoHighlightLayer) { map.removeLayer(terrenoHighlightLayer); terrenoHighlightLayer = null; }
    document.getElementById('dash-results').innerHTML = '';
    document.getElementById('dash-results').classList.remove('has-results');
    document.getElementById('dash-detail').innerHTML = '';
    window._construccionesLista = [];
}
function cambiarTabDash(btn) {
    document.querySelectorAll('.dash-tab').forEach(function(t) { t.classList.remove('active'); });
    document.querySelectorAll('.dash-tab-pane').forEach(function(p) { p.classList.remove('active'); });
    btn.classList.add('active');
    document.getElementById('tab-' + btn.dataset.tab).classList.add('active');
    document.getElementById('dash-results').innerHTML = '';
    document.getElementById('dash-results').classList.remove('has-results');
    document.getElementById('dash-detail').innerHTML = '';
    if (potHighlightLayer) { map.removeLayer(potHighlightLayer); potHighlightLayer = null; }
    if (terrenoHighlightLayer) { map.removeLayer(terrenoHighlightLayer); terrenoHighlightLayer = null; }
    window._construccionesLista = [];
}

// ══════ BÚSQUEDA POR DIRECCIÓN ══════
var dashDirInput = document.getElementById('dash-direccion');
var dashSugBox = document.getElementById('dash-suggestions');
dashDirInput.addEventListener('input', function() {
    var q = this.value.trim();
    dashSugBox.innerHTML = ''; dashSugBox.classList.remove('activo');
    if (q.length < 4) return;
    var r = POIS_GUATAPE.filter(function(p) { return p.name.toLowerCase().includes(q.toLowerCase()); });
    if (r.length) {
        r.forEach(function(p) { var d = document.createElement('div'); d.className = 'dash-sug-item'; d.innerHTML = p.name; d.onclick = function() { dashDirInput.value = p.name; dashSugBox.classList.remove('activo'); }; dashSugBox.appendChild(d); });
        dashSugBox.classList.add('activo');
    }
});

function buscarAvanzadaDireccion() {
    var dir = dashDirInput.value.trim();
    if (!dir) { mostrarToast('Ingrese dirección', 'warning'); return; }
    if (dashBuscando) return;
    dashBuscando = true;
    document.getElementById('dash-results').innerHTML = '<div class="pot-empty">Buscando...</div>';
    document.getElementById('dash-results').classList.add('has-results');
    document.getElementById('dash-detail').innerHTML = '';
    var poi = POIS_GUATAPE.find(function(p) { return p.name.toLowerCase() === dir.toLowerCase(); });
    if (poi) { consultarPredioEnPunto(L.latLng(poi.lat, poi.lon)); return; }
    fetch('https://nominatim.openstreetmap.org/search?format=json&q=' + encodeURIComponent(dir + ' Guatapé') + '&limit=1&countrycodes=co')
        .then(function(r) { return r.json(); })
        .then(function(data) { if (!data.length) throw new Error(); return L.latLng(parseFloat(data[0].lat), parseFloat(data[0].lon)); })
        .then(function(ll) { consultarPredioEnPunto(ll); })
        .catch(function() { document.getElementById('dash-results').innerHTML = '<div class="pot-empty">Dirección no encontrada</div>'; dashBuscando = false; });
}

function findFeatureAtPoint(ll, data) {
    if (!data || !data.features || typeof turf === 'undefined') return null;
    var pt = turf.point([ll.lng, ll.lat]);
    for (var i = 0; i < data.features.length; i++) {
        try { if (turf.booleanPointInPolygon(pt, data.features[i])) return data.features[i]; } catch (e) {}
    }
    return null;
}

function consultarPredioEnPunto(ll) {
    map.setView(ll, 18);
    cargarCapaSilenciosa(DASH_CAPA_NPN, function(dataUC) {
        if (!dataUC) { document.getElementById('dash-results').innerHTML = '<div class="pot-empty">No se pudo cargar Unidad Construcción</div>'; dashBuscando = false; return; }
        if (!campoNPN) campoNPN = detectarCampoNPN(dataUC);
        var f = findFeatureAtPoint(ll, dataUC);
        if (f) { mostrarResultadosDash([f]); }
        else { document.getElementById('dash-results').innerHTML = '<div class="pot-empty">Sin predio en ese punto</div>'; }
        dashBuscando = false;
    });
}

// ══════ BÚSQUEDA POR NPN ══════
function buscarAvanzadaPredio() {
    var val = document.getElementById('dash-predio').value.trim();
    if (!val) { mostrarToast('Ingrese un valor de búsqueda', 'warning'); return; }
    if (dashBuscando) return;
    dashBuscando = true;

    document.getElementById('dash-results').innerHTML = '<div class="pot-empty">Buscando...</div>';
    document.getElementById('dash-results').classList.add('has-results');
    document.getElementById('dash-detail').innerHTML = '';
    if (potHighlightLayer) { map.removeLayer(potHighlightLayer); potHighlightLayer = null; }
    if (terrenoHighlightLayer) { map.removeLayer(terrenoHighlightLayer); terrenoHighlightLayer = null; }

    cargarCapaSilenciosa(DASH_CAPA_NPN, function(data) {
        if (!data) { document.getElementById('dash-results').innerHTML = '<div class="pot-empty">No se pudo cargar la capa</div>'; dashBuscando = false; return; }
        if (!campoNPN) campoNPN = detectarCampoNPN(data);
        if (!campoNPN) {
            var campos = Object.keys(data.features[0].properties);
            document.getElementById('dash-results').innerHTML = '<div class="pot-empty">Campo NPN no encontrado.<br><span style="font-size:10px;color:var(--text-dim);">Campos: ' + campos.join(', ') + '</span></div>';
            dashBuscando = false; return;
        }

        var valUpper = val.toUpperCase();
        var resultados = data.features.filter(function(f) {
            return String(f.properties[campoNPN] || '').toUpperCase().indexOf(valUpper) !== -1;
        });
        resultados.sort(function(a, b) {
            var a0 = String(a.properties[campoNPN] || '').toUpperCase().indexOf(valUpper) === 0 ? 0 : 1;
            var b0 = String(b.properties[campoNPN] || '').toUpperCase().indexOf(valUpper) === 0 ? 0 : 1;
            return a0 - b0;
        });

        if (resultados.length > 0) { mostrarResultadosDash(resultados); }
        else { document.getElementById('dash-results').innerHTML = '<div class="pot-empty">Sin resultados para: <strong>' + val + '</strong></div>'; }
        dashBuscando = false;
    });
}

// ══════ AUTOCOMPLETADO ══════
var npnAutoTimeout = null;
document.getElementById('dash-predio').addEventListener('input', function() {
    var val = this.value.trim();
    clearTimeout(npnAutoTimeout);
    if (val.length < 1) { document.getElementById('dash-results').innerHTML = ''; document.getElementById('dash-results').classList.remove('has-results'); return; }
    npnAutoTimeout = setTimeout(function() {
        cargarCapaSilenciosa(DASH_CAPA_NPN, function(data) {
            if (!data || !campoNPN) return;
            var valUpper = val.toUpperCase();
            var coincidencias = data.features.filter(function(f) { return String(f.properties[campoNPN] || '').toUpperCase().indexOf(valUpper) !== -1; }).slice(0, 10);
            if (coincidencias.length === 0) return;
            var rd = document.getElementById('dash-results');
            rd.innerHTML = '<div class="dash-result-header">Coincidencias (' + coincidencias.length + ')</div>';
            coincidencias.forEach(function(f) {
                var npn = f.properties[campoNPN] || '—';
                var sub = obtenerSubtitulo(f.properties);
                var it = document.createElement('div'); it.className = 'dash-result-item';
                it.innerHTML = '<div><div class="dash-result-main"><strong style="color:var(--accent);">' + campoNPN + ': </strong>' + npn + '</div>' + (sub ? '<div class="dash-result-sub">' + sub + '</div>' : '') + '</div><span class="dash-result-arrow">›</span>';
                it.onclick = function() { seleccionarPredioDash(f); };
                rd.appendChild(it);
            });
            rd.classList.add('has-results');
        });
    }, 250);
});

function obtenerSubtitulo(props) {
    var excluir = ['geometry', 'Shape', 'SHAPE', 'OBJECTID', 'FID'];
    if (campoNPN) excluir.push(campoNPN);
    for (var k in props) {
        if (excluir.indexOf(k.toUpperCase()) === -1 && props[k] !== null && props[k] !== undefined && String(props[k]).trim() !== '') return k + ': ' + props[k];
    }
    return '';
}

// ══════ MOSTRAR RESULTADOS ══════
function mostrarResultadosDash(features) {
    var rd = document.getElementById('dash-results');
    rd.innerHTML = '<div class="dash-result-header">' + features.length + ' resultado(s)</div>';
    features.forEach(function(f) {
        var npn = campoNPN ? (f.properties[campoNPN] || '—') : '—';
        var sub = obtenerSubtitulo(f.properties);
        var it = document.createElement('div'); it.className = 'dash-result-item';
        it.innerHTML = '<div><div class="dash-result-main"><strong style="color:var(--accent);">' + (campoNPN || 'NPN') + ': </strong>' + npn + '</div>' + (sub ? '<div class="dash-result-sub">' + sub + '</div>' : '') + '</div><span class="dash-result-arrow">›</span>';
        it.onclick = function() { seleccionarPredioDash(f); };
        rd.appendChild(it);
    });
    rd.classList.add('has-results');
}

// ══════ SELECCIONAR PREDIO — UNIDAD + TERRENO + CONSTRUCCIONES RELACIONADAS ══════
function seleccionarPredioDash(featureUC) {
    if (potHighlightLayer) { map.removeLayer(potHighlightLayer); potHighlightLayer = null; }
    if (terrenoHighlightLayer) { map.removeLayer(terrenoHighlightLayer); terrenoHighlightLayer = null; }

    // Colapsar resultados para que no tapen el detalle
    var rd = document.getElementById('dash-results');
    rd.innerHTML = '';
    rd.classList.remove('has-results');

    // Resaltar unidad seleccionada (azul)
    potHighlightLayer = L.geoJSON(featureUC, {
        style: { color: '#38bdf8', weight: 3, fillColor: '#38bdf8', fillOpacity: 0.25, dashArray: '8 4' }
    }).addTo(map).bringToFront();

    var boundsUC = potHighlightLayer.getBounds();
    if (boundsUC.isValid()) { map.fitBounds(boundsUC, { padding: [80, 80], maxZoom: 19 }); }

    document.getElementById('dash-detail').innerHTML = '<div class="pot-empty" style="padding:16px;">Analizando predio...</div>';

    if (typeof turf === 'undefined') {
        mostrarDetallePredio(featureUC, null, []);
        return;
    }

    try {
        var centroid = turf.centroid(featureUC);
        var centroidCoords = centroid.geometry.coordinates;

        cargarCapaSilenciosa(DASH_CAPA_TERRENO, function(dataTerreno) {
            var featureTerreno = null;

            if (dataTerreno && dataTerreno.features) {
                var pt = turf.point(centroidCoords);
                for (var i = 0; i < dataTerreno.features.length; i++) {
                    try { if (turf.booleanPointInPolygon(pt, dataTerreno.features[i])) { featureTerreno = dataTerreno.features[i]; break; } } catch (e) {}
                }
                if (!featureTerreno) {
                    for (var i = 0; i < dataTerreno.features.length; i++) {
                        try { if (turf.booleanIntersects(featureUC, dataTerreno.features[i])) { featureTerreno = dataTerreno.features[i]; break; } } catch (e) {}
                    }
                }
                if (featureTerreno) {
                    terrenoHighlightLayer = L.geoJSON(featureTerreno, {
                        style: { color: '#22c55e', weight: 2.5, fillColor: '#22c55e', fillOpacity: 0.1, dashArray: '6 4' }
                    }).addTo(map).bringToFront();
                    var boundsT = terrenoHighlightLayer.getBounds();
                    if (boundsT.isValid()) { map.fitBounds(boundsUC.extend(boundsT), { padding: [80, 80], maxZoom: 19 }); }
                }
            }

            // Buscar todas las construcciones dentro de este terreno
            var construccionesEnTerreno = [];
            if (featureTerreno && loadedData[DASH_CAPA_NPN]) {
                var npnActual = campoNPN ? (featureUC.properties[campoNPN] || '') : '';
                loadedData[DASH_CAPA_NPN].features.forEach(function(f) {
                    var npnF = campoNPN ? (f.properties[campoNPN] || '') : '';
                    if (npnActual && npnF === npnActual) return;
                    try {
                        var fc = turf.centroid(f);
                        if (turf.booleanPointInPolygon(fc, featureTerreno)) { construccionesEnTerreno.push(f); }
                        else if (turf.booleanIntersects(f, featureTerreno)) { construccionesEnTerreno.push(f); }
                    } catch (e) {}
                });
            }

            mostrarDetallePredio(featureUC, featureTerreno, construccionesEnTerreno);
        });
    } catch (e) {
        console.error('Error buscando terreno:', e);
        mostrarDetallePredio(featureUC, null, []);
    }
}

// ══════ MOSTRAR DETALLE — UNIDAD + TERRENO + CONSTRUCCIONES ══════
function mostrarDetallePredio(featureUC, featureTerreno, construccionesEnTerreno) {
    construccionesEnTerreno = construccionesEnTerreno || [];
    var detalle = document.getElementById('dash-detail');
    var npn = campoNPN ? (featureUC.properties[campoNPN] || '—') : '—';
    var excluir = ['geometry', 'Shape', 'SHAPE', 'OBJECTID', 'FID', 'Shape_Length', 'Shape_Area', 'SHAPE_Length', 'SHAPE_Area'];

    var html = '';

    // ═══ CABECERA NPN ═══
    html += '<div class="dash-summary">';
    html += '<div style="text-align:center;margin-bottom:4px;"><span style="font-size:10px;color:var(--text-faint);text-transform:uppercase;letter-spacing:1px;font-weight:700;">' + (campoNPN || 'NPN') + '</span></div>';
    html += '<div style="text-align:center;font-size:17px;font-weight:800;color:var(--accent);font-family:\'Courier New\',monospace;letter-spacing:1px;word-break:break-all;">' + npn + '</div>';
    if (construccionesEnTerreno.length > 0) {
        html += '<div style="text-align:center;margin-top:8px;font-size:10px;color:var(--text-faint);">' + (construccionesEnTerreno.length + 1) + ' unidades en este terreno</div>';
    }
    html += '</div>';

    // ═══ CONSTRUCCIONES EN TERRENO (ABIERTA — info clave) ═══
    var todasLasConstrucciones = [featureUC].concat(construccionesEnTerreno);
    if (todasLasConstrucciones.length > 1) {
        html += '<div class="pot-section open">';
        html += '<div class="pot-section-header" onclick="this.parentElement.classList.toggle(\'open\')" style="background:rgba(251,146,60,0.08);">';
        html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fb923c" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>';
        html += '<span style="color:#fb923c;">Construcciones en Terreno (' + todasLasConstrucciones.length + ')</span>';
        html += '<span class="pot-section-arrow" style="color:#fb923c;">▶</span>';
        html += '</div>';
        html += '<div class="pot-section-body"><div class="pot-section-inner">';

        todasLasConstrucciones.forEach(function(uc, idx) {
            var npnUC = campoNPN ? (uc.properties[campoNPN] || '—') : '—';
            var esActual = (idx === 0);
            var ident = uc.properties.IDENTIFICA || uc.properties.Identifica || uc.properties.identifica || '';
            var dest = uc.properties.DESTINO || uc.properties.Destino || uc.properties.destino || '';
            var area = uc.properties.AREA_M2 || uc.properties.Area_m2 || uc.properties.area_m2 || '';

            html += '<div class="pot-construccion-item" onclick="navegarAConstruccion(' + idx + ')" style="padding:10px 18px;border-bottom:1px solid var(--border-light);cursor:pointer;transition:background 0.15s;' + (esActual ? 'background:rgba(56,189,248,0.06);border-left:3px solid #38bdf8;' : 'border-left:3px solid transparent;') + '">';
            html += '<div style="display:flex;justify-content:space-between;align-items:center;">';
            html += '<div>';
            if (esActual) {
                html += '<span style="font-size:9px;font-weight:700;color:#38bdf8;text-transform:uppercase;letter-spacing:0.5px;">● Seleccionada</span><br>';
            }
            html += '<span style="font-size:11px;font-weight:700;color:var(--text-secondary);">' + (campoNPN ? campoNPN + ': ' : '') + npnUC + '</span>';
            if (ident) html += '<span style="font-size:10px;color:var(--text-dim);margin-left:8px;font-weight:600;">' + ident + '</span>';
            html += '</div>';
            html += '<span style="color:var(--text-dim);font-size:12px;">›</span>';
            html += '</div>';
            if (dest || area) {
                html += '<div style="margin-top:4px;font-size:10px;color:var(--text-faint);">';
                if (dest) html += dest;
                if (dest && area) html += ' · ';
                if (area) html += parseFloat(area).toFixed(1) + ' m²';
                html += '</div>';
            }
            html += '</div>';
        });

        html += '</div></div></div>';
    }

    // ═══ UNIDAD SELECCIONADA (CERRADA) ═══
    var attrsUC = [];
    for (var k in featureUC.properties) {
        if (excluir.indexOf(k.toUpperCase()) === -1 && featureUC.properties[k] !== null && featureUC.properties[k] !== undefined) {
            attrsUC.push({ key: k, val: featureUC.properties[k] });
        }
    }
    html += '<div class="pot-section">';
    html += '<div class="pot-section-header" onclick="this.parentElement.classList.toggle(\'open\')" style="background:rgba(56,189,248,0.06);">';
    html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#38bdf8" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>';
    html += '<span style="color:var(--accent);">Unidad Seleccionada (' + attrsUC.length + ')</span>';
    html += '<span class="pot-section-arrow" style="color:var(--accent);">▶</span>';
    html += '</div>';
    html += '<div class="pot-section-body"><div class="pot-section-inner">';
    attrsUC.forEach(function(a) {
        var isHL = campoNPN && a.key === campoNPN;
        html += '<div class="pot-data-row"><span class="pot-data-key">' + a.key + '</span><span class="pot-data-value' + (isHL ? ' highlight' : '') + '">' + String(a.val) + '</span></div>';
    });
    html += '</div></div></div>';

    // ═══ TERRENO ASOCIADO (CERRADO) ═══
    if (featureTerreno) {
        var attrsT = [];
        for (var k in featureTerreno.properties) {
            if (excluir.indexOf(k.toUpperCase()) === -1 && featureTerreno.properties[k] !== null && featureTerreno.properties[k] !== undefined) {
                attrsT.push({ key: k, val: featureTerreno.properties[k] });
            }
        }
        html += '<div class="pot-section">';
        html += '<div class="pot-section-header" onclick="this.parentElement.classList.toggle(\'open\')" style="background:rgba(34,197,94,0.06);">';
        html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#22c55e" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="9" y1="21" x2="9" y2="9"/></svg>';
        html += '<span style="color:#22c55e;">Terreno Asociado (' + attrsT.length + ')</span>';
        html += '<span class="pot-section-arrow" style="color:#22c55e;">▶</span>';
        html += '</div>';
        html += '<div class="pot-section-body"><div class="pot-section-inner">';
        attrsT.forEach(function(a) {
            html += '<div class="pot-data-row"><span class="pot-data-key">' + a.key + '</span><span class="pot-data-value">' + String(a.val) + '</span></div>';
        });
        html += '</div></div></div>';
    } else {
        html += '<div class="pot-section">';
        html += '<div class="pot-section-header" style="background:rgba(234,179,8,0.06);cursor:default;">';
        html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#eab308" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>';
        html += '<span style="color:#eab308;">Sin Terreno Asociado</span>';
        html += '</div>';
        html += '<div class="pot-section-body"><div class="pot-section-inner">';
        html += '<div class="pot-empty" style="padding:12px 0;font-size:11px;">No se encontró terreno para esta unidad.</div>';
        html += '</div></div></div>';
    }

    // ═══ UBICACIÓN (CERRADA) ═══
    if (featureUC.geometry && typeof turf !== 'undefined') {
        try {
            var centroid = turf.centroid(featureUC);
            var coords = centroid.geometry.coordinates;
            html += '<div class="pot-section">';
            html += '<div class="pot-section-header" onclick="this.parentElement.classList.toggle(\'open\')">';
            html += '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/></svg>';
            html += '<span>Ubicación</span>';
            html += '<span class="pot-section-arrow">▶</span>';
            html += '</div>';
            html += '<div class="pot-section-body"><div class="pot-section-inner">';
            html += '<div class="pot-data-row"><span class="pot-data-key">Latitud</span><span class="pot-data-value">' + coords[1].toFixed(6) + '</span></div>';
            html += '<div class="pot-data-row"><span class="pot-data-key">Longitud</span><span class="pot-data-value">' + coords[0].toFixed(6) + '</span></div>';
            html += '</div></div></div>';
        } catch (e) {}
    }

    // Guardar referencia global para navegación
    window._construccionesLista = todasLasConstrucciones;

    detalle.innerHTML = html;
    detalle.scrollTop = 0;
}

// ══════ NAVEGAR A OTRA CONSTRUCCIÓN ══════
function navegarAConstruccion(idx) {
    if (!window._construccionesLista || !window._construccionesLista[idx]) return;
    var f = window._construccionesLista[idx];

    if (potHighlightLayer) { map.removeLayer(potHighlightLayer); potHighlightLayer = null; }

    potHighlightLayer = L.geoJSON(f, {
        style: { color: '#fb923c', weight: 3, fillColor: '#fb923c', fillOpacity: 0.25, dashArray: '8 4' }
    }).addTo(map).bringToFront();

    var bounds = potHighlightLayer.getBounds();
    if (bounds.isValid()) { map.fitBounds(bounds, { padding: [80, 80], maxZoom: 19, animate: true }); }

    document.querySelectorAll('.pot-construccion-item').forEach(function(el, i) {
        if (i === idx) {
            el.style.background = 'rgba(251,146,60,0.08)';
            el.style.borderLeftColor = '#fb923c';
        } else {
            el.style.background = (i === 0) ? 'rgba(56,189,248,0.06)' : 'transparent';
            el.style.borderLeftColor = (i === 0) ? '#38bdf8' : 'transparent';
        }
    });
}

// ===================== UTILIDADES =====================
document.getElementById('dash-direccion').addEventListener('keyup', function(e) { if (e.key === 'Enter') buscarAvanzadaDireccion(); });
document.getElementById('dash-predio').addEventListener('keyup', function(e) { if (e.key === 'Enter') buscarAvanzadaPredio(); });

function zoomGuatape() { map.setView([6.2348, -75.1635], 14); mostrarToast('Vista general de Guatapé', 'info'); }
function zoomZonaEstudio() { map.setView([6.237725, -75.150658], 15); mostrarToast('Zona de estudio', 'info'); }
function abrirGoogleEarth() { var c = map.getCenter(); window.open("https://earth.google.com/web/search/" + c.lat + "," + c.lng, '_blank'); }
L.control.scale({ imperial: false }).addTo(map);
document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { cerrarLeyenda(); cerrarTabla(); cerrarDashboard(); cancelarDibujo(); document.querySelectorAll('.dropdown-menu').forEach(function(m) { m.classList.remove('show-menu'); }); } });

console.log('%c GEOGUATAPÉ v6.8 — NPN + Terreno + Construcciones', 'font-size: 20px; font-weight: bold; color: #38bdf8;');
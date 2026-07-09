/* ═══════════════════════════════════════════════════════════════
   GENERADOR DE DATOS SINTÉTICOS REALISTAS
   Seguridad Vial Chile · CONASET + INE
   Ejecutar: node gen_data.js
   Produce: siniestros_conaset.csv, permisos_circulacion_ine.csv
   ═══════════════════════════════════════════════════════════════ */
const fs = require('fs');
const path = require('path');

/* ──────────────────────────────────────────
   CONFIGURACIÓN GENERAL
   ────────────────────────────────────────── */
const COUNTS_PER_YEAR = { 2023: 5500, 2022: 5100, 2021: 4700 };

/* ──────────────────────────────────────────
   REGIONES DE CHILE (16) CON PESOS,
   COORDENADAS Y SUBDIVISIONES
   ────────────────────────────────────────── */
const REGIONS = [
  {
    name: 'Arica y Parinacota', weight: 0.012, lat: -18.4746, lon: -70.2979, spread: 0.05,
    provinces: { 'Arica': ['Arica','Camarones'], 'Parinacota': ['Putre','General Lagos'] }
  },
  {
    name: 'Tarapacá', weight: 0.018, lat: -20.2133, lon: -70.1503, spread: 0.06,
    provinces: { 'Iquique': ['Iquique','Alto Hospicio'], 'Tamarugal': ['Pozo Almonte','Huara'] }
  },
  {
    name: 'Antofagasta', weight: 0.045, lat: -23.6509, lon: -70.3975, spread: 0.08,
    provinces: { 'Antofagasta': ['Antofagasta','Mejillones','Taltal'], 'El Loa': ['Calama','San Pedro de Atacama'], 'Tocopilla': ['Tocopilla','María Elena'] }
  },
  {
    name: 'Atacama', weight: 0.020, lat: -27.3668, lon: -70.3323, spread: 0.06,
    provinces: { 'Copiapó': ['Copiapó','Caldera','Tierra Amarilla'], 'Huasco': ['Vallenar','Huasco'], 'Chañaral': ['Chañaral','Diego de Almagro'] }
  },
  {
    name: 'Coquimbo', weight: 0.030, lat: -29.9533, lon: -71.3395, spread: 0.07,
    provinces: { 'Elqui': ['La Serena','Coquimbo','Vicuña'], 'Limarí': ['Ovalle','Monte Patria'], 'Choapa': ['Illapel','Salamanca'] }
  },
  {
    name: 'Valparaíso', weight: 0.120, lat: -33.0472, lon: -71.6127, spread: 0.10,
    provinces: { 'Valparaíso': ['Valparaíso','Viña del Mar','Concón','Quilpué','Villa Alemana'], 'San Antonio': ['San Antonio','Cartagena'], 'Quillota': ['Quillota','La Calera','La Cruz'], 'San Felipe de Aconcagua': ['San Felipe','Los Andes'] }
  },
  {
    name: 'Metropolitana', weight: 0.360, lat: -33.4489, lon: -70.6693, spread: 0.12,
    provinces: { 'Santiago': ['Santiago','Providencia','Las Condes','Maipú','Puente Alto','La Florida','San Bernardo','Peñalolén','Ñuñoa','Recoleta','Estación Central','Quilicura','Pudahuel'], 'Cordillera': ['Puente Alto','San José de Maipo','Pirque'], 'Chacabuco': ['Colina','Lampa','Tiltil'], 'Maipo': ['San Bernardo','Buin','Paine','Calera de Tango'], 'Melipilla': ['Melipilla','San Pedro'], 'Talagante': ['Talagante','Peñaflor','El Monte','Isla de Maipo'] }
  },
  {
    name: "O'Higgins", weight: 0.050, lat: -34.1708, lon: -70.7404, spread: 0.08,
    provinces: { 'Cachapoal': ['Rancagua','Machalí','Rengo','San Fernando'], 'Colchagua': ['San Fernando','Santa Cruz','Chimbarongo'], 'Cardenal Caro': ['Pichilemu','Litueche'] }
  },
  {
    name: 'Maule', weight: 0.060, lat: -35.4264, lon: -71.6554, spread: 0.09,
    provinces: { 'Talca': ['Talca','Constitución','San Clemente','Pelarco'], 'Curicó': ['Curicó','Molina','Teno'], 'Linares': ['Linares','Longaví','Parral'], 'Cauquenes': ['Cauquenes','Chanco'] }
  },
  {
    name: 'Ñuble', weight: 0.025, lat: -36.6213, lon: -72.1029, spread: 0.07,
    provinces: { 'Diguillín': ['Chillán','Chillán Viejo','San Carlos','Bulnes'], 'Itata': ['Quirihue','Cobquecura'], 'Punilla': ['San Fabián','Coihueco'] }
  },
  {
    name: 'Biobío', weight: 0.105, lat: -36.8270, lon: -73.0503, spread: 0.10,
    provinces: { 'Concepción': ['Concepción','Talcahuano','Hualpén','San Pedro de la Paz','Chiguayante','Coronel','Lota','Penco'], 'Biobío': ['Los Ángeles','Mulchén','Nacimiento'], 'Arauco': ['Lebu','Arauco','Cañete'] }
  },
  {
    name: 'La Araucanía', weight: 0.078, lat: -38.7359, lon: -72.5904, spread: 0.09,
    provinces: { 'Cautín': ['Temuco','Padre Las Casas','Villarrica','Pucón','Freire','Lautaro','Nueva Imperial'], 'Malleco': ['Angol','Collipulli','Victoria','Traiguén'] }
  },
  {
    name: 'Los Ríos', weight: 0.022, lat: -39.8196, lon: -73.2452, spread: 0.06,
    provinces: { 'Valdivia': ['Valdivia','Corral','Mariquina','Panguipulli'], 'Ranco': ['La Unión','Río Bueno','Lago Ranco'] }
  },
  {
    name: 'Los Lagos', weight: 0.040, lat: -41.4717, lon: -72.9369, spread: 0.09,
    provinces: { 'Llanquihue': ['Puerto Montt','Puerto Varas','Frutillar','Los Muermos'], 'Osorno': ['Osorno','Purranque','Río Negro'], 'Chiloé': ['Castro','Ancud','Quellón'], 'Palena': ['Chaitén','Futaleufú'] }
  },
  {
    name: 'Aysén', weight: 0.005, lat: -45.5712, lon: -72.0685, spread: 0.08,
    provinces: { 'Coyhaique': ['Coyhaique','Lago Verde'], 'Aysén': ['Puerto Aysén','Cisnes'], 'General Carrera': ['Chile Chico','Río Ibáñez'], 'Capitán Prat': ['Cochrane','Tortel'] }
  },
  {
    name: 'Magallanes', weight: 0.010, lat: -53.1548, lon: -70.9227, spread: 0.07,
    provinces: { 'Magallanes': ['Punta Arenas','Río Verde'], 'Última Esperanza': ['Puerto Natales','Torres del Paine'], 'Tierra del Fuego': ['Porvenir','Primavera'], 'Antártica Chilena': ['Cabo de Hornos'] }
  }
];

/* ──────────────────────────────────────────
   DISTRIBUCIONES ESTADÍSTICAS
   ────────────────────────────────────────── */
const TIPOS_ACCIDENTE = [
  { val: 'Colisión', w: 0.42 },
  { val: 'Atropello', w: 0.25 },
  { val: 'Choque', w: 0.20 },
  { val: 'Volcamiento', w: 0.13 }
];

const CAUSAS = [
  { val: 'Velocidad imprudente', w: 0.18 },
  { val: 'No respetar señalización', w: 0.14 },
  { val: 'Conducir bajo influencia alcohol', w: 0.10 },
  { val: 'Imprudencia del conductor', w: 0.12 },
  { val: 'Imprudencia del peatón', w: 0.08 },
  { val: 'No mantener distancia', w: 0.09 },
  { val: 'Conducción desatenta', w: 0.08 },
  { val: 'Viraje intempestivo', w: 0.05 },
  { val: 'No ceder derecho de vía', w: 0.06 },
  { val: 'Adelantamiento indebido', w: 0.04 },
  { val: 'Desobediencia a señales', w: 0.03 },
  { val: 'Otras causas', w: 0.03 }
];

const ZONAS = [
  { val: 'Urbana', w: 0.72 },
  { val: 'Rural', w: 0.28 }
];

const TIPOS_VIA = [
  { val: 'Calle', w: 0.35 },
  { val: 'Avenida', w: 0.30 },
  { val: 'Ruta', w: 0.20 },
  { val: 'Camino', w: 0.10 },
  { val: 'Autopista', w: 0.05 }
];

const TIPOS_VEHICULO = [
  { val: 'Automóvil', w: 0.45 },
  { val: 'Motocicleta', w: 0.15 },
  { val: 'Camioneta', w: 0.14 },
  { val: 'Camión', w: 0.08 },
  { val: 'Bus', w: 0.05 },
  { val: 'Bicicleta', w: 0.05 },
  { val: 'Taxi', w: 0.04 },
  { val: 'Furgón', w: 0.04 }
];

/* Pesos mensuales (invierno más alto) */
const MONTH_WEIGHTS = [0.78, 0.72, 0.85, 0.90, 1.05, 1.12, 1.10, 1.08, 1.02, 0.95, 0.82, 0.86];
const MONTH_TOTAL = MONTH_WEIGHTS.reduce((a,b) => a+b, 0);

/* Pesos horarios (peaks en horas punta) */
const HOUR_WEIGHTS = [
  0.25,0.18,0.15,0.15,0.20,0.30, // 0-5
  0.55,0.80,1.30,1.35,1.10,1.05, // 6-11
  1.15,1.25,1.15,1.05,1.10,1.25, // 12-17
  1.45,1.35,1.10,0.85,0.60,0.40  // 18-23
];
const HOUR_TOTAL = HOUR_WEIGHTS.reduce((a,b) => a+b, 0);

/* ──────────────────────────────────────────
   FUNCIONES AUXILIARES
   ────────────────────────────────────────── */
function weightedRandom(items) {
  let r = Math.random();
  for (const item of items) {
    r -= item.w;
    if (r <= 0) return item.val;
  }
  return items[items.length - 1].val;
}

function weightedIndex(weights, total) {
  let r = Math.random() * total;
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i];
    if (r <= 0) return i;
  }
  return weights.length - 1;
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function daysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

/* ──────────────────────────────────────────
   GENERAR SINIESTROS
   ────────────────────────────────────────── */
function generateSiniestros() {
  const rows = [];

  for (const [yearStr, count] of Object.entries(COUNTS_PER_YEAR)) {
    const year = parseInt(yearStr);

    for (let i = 0; i < count; i++) {
      // Región (ponderada)
      const region = REGIONS[weightedIndex(REGIONS.map(r => r.weight), 1.0)];

      // Mes (ponderado por estacionalidad)
      const mes = weightedIndex(MONTH_WEIGHTS, MONTH_TOTAL) + 1;

      // Día (aleatorio dentro del mes)
      const maxDay = daysInMonth(year, mes);
      const dia = randomInt(1, maxDay);

      // Hora (ponderada por tráfico)
      const hora = weightedIndex(HOUR_WEIGHTS, HOUR_TOTAL);

      // Provincia y comuna
      const provNames = Object.keys(region.provinces);
      const prov = pickRandom(provNames);
      const comuna = pickRandom(region.provinces[prov]);

      // Tipo accidente
      const tipoAcc = weightedRandom(TIPOS_ACCIDENTE);

      // Causa — ajustar según zona y tipo
      let causa = weightedRandom(CAUSAS);
      // En rural, más velocidad y alcohol
      const zona = weightedRandom(ZONAS);
      if (zona === 'Rural' && Math.random() < 0.15) {
        causa = Math.random() < 0.5 ? 'Velocidad imprudente' : 'Conducir bajo influencia alcohol';
      }
      // En atropello, más imprudencia peatón
      if (tipoAcc === 'Atropello' && Math.random() < 0.3) {
        causa = 'Imprudencia del peatón';
      }

      // Tipo vía — rural tiene más ruta/camino
      let tipoVia;
      if (zona === 'Rural') {
        tipoVia = Math.random() < 0.45 ? 'Ruta' : (Math.random() < 0.5 ? 'Camino' : weightedRandom(TIPOS_VIA));
      } else {
        tipoVia = weightedRandom(TIPOS_VIA);
      }

      // Tipo vehículo
      const tipoVeh = weightedRandom(TIPOS_VEHICULO);

      // Víctimas — mayoría sin fallecidos
      let fallecidos = 0;
      const rFall = Math.random();
      if (rFall < 0.02) fallecidos = 2;
      else if (rFall < 0.12) fallecidos = 1;
      // Rural más letal
      if (zona === 'Rural' && fallecidos === 0 && Math.random() < 0.06) fallecidos = 1;
      // Volcamiento más letal
      if (tipoAcc === 'Volcamiento' && fallecidos === 0 && Math.random() < 0.08) fallecidos = 1;
      // Motos en madrugada más letales
      if (tipoVeh === 'Motocicleta' && hora >= 0 && hora <= 5 && Math.random() < 0.15) fallecidos = 1;

      let lesGraves = 0;
      const rGrav = Math.random();
      if (rGrav < 0.05) lesGraves = 3;
      else if (rGrav < 0.15) lesGraves = 2;
      else if (rGrav < 0.40) lesGraves = 1;

      let lesLeves = 0;
      const rLev = Math.random();
      if (rLev < 0.05) lesLeves = 4;
      else if (rLev < 0.15) lesLeves = 3;
      else if (rLev < 0.35) lesLeves = 2;
      else if (rLev < 0.70) lesLeves = 1;

      // Coordenadas (centro regional + ruido)
      const lat = region.lat + (Math.random() - 0.5) * region.spread * 2;
      const lon = region.lon + (Math.random() - 0.5) * region.spread * 2;

      rows.push([
        year, mes, dia, hora,
        region.name, prov, comuna,
        tipoAcc, causa, zona, tipoVia,
        fallecidos, lesGraves, lesLeves,
        tipoVeh,
        lat.toFixed(5), lon.toFixed(5)
      ]);
    }
  }

  return rows;
}

/* ──────────────────────────────────────────
   GENERAR PERMISOS DE CIRCULACIÓN
   ────────────────────────────────────────── */
function generatePermisos() {
  const rows = [];

  /* Parque vehicular total Chile ~5.6M en 2023 */
  const BASE_TOTAL = 5600000;
  const YEAR_FACTORS = { 2023: 1.0, 2022: 0.96, 2021: 0.92 };

  const VEH_TYPES_PERMISOS = [
    { val: 'Automóvil', w: 0.52 },
    { val: 'Camioneta', w: 0.18 },
    { val: 'Motocicleta', w: 0.09 },
    { val: 'Furgón', w: 0.06 },
    { val: 'Camión', w: 0.05 },
    { val: 'Bus', w: 0.03 },
    { val: 'Taxi', w: 0.03 },
    { val: 'Minibús', w: 0.02 },
    { val: 'Otros', w: 0.02 }
  ];

  const TECNOLOGIAS = [
    { val: 'Catalítico', w: 0.72 },
    { val: 'No catalítico', w: 0.17 },
    { val: 'Híbrido', w: 0.07 },
    { val: 'Eléctrico', w: 0.04 }
  ];

  for (const year of [2021, 2022, 2023]) {
    const yearTotal = Math.round(BASE_TOTAL * YEAR_FACTORS[year]);
    for (const region of REGIONS) {
      const regionTotal = Math.round(yearTotal * region.weight);
      for (const vehType of VEH_TYPES_PERMISOS) {
        for (const tech of TECNOLOGIAS) {
          let cantidad = Math.round(regionTotal * vehType.w * tech.w);
          // Agregar algo de ruido (±5%)
          cantidad = Math.round(cantidad * (0.95 + Math.random() * 0.10));
          if (cantidad < 1) cantidad = 1;

          // Eléctricos crecen más rápido con los años
          if (tech.val === 'Eléctrico') {
            if (year === 2023) cantidad = Math.round(cantidad * 1.4);
            else if (year === 2022) cantidad = Math.round(cantidad * 1.1);
          }
          // No catalítico decrece
          if (tech.val === 'No catalítico') {
            if (year === 2023) cantidad = Math.round(cantidad * 0.85);
            else if (year === 2022) cantidad = Math.round(cantidad * 0.92);
          }

          rows.push([year, region.name, vehType.val, tech.val, cantidad]);
        }
      }
    }
  }

  return rows;
}

/* ──────────────────────────────────────────
   ESCRIBIR CSVs
   ────────────────────────────────────────── */
const outDir = __dirname;

// Siniestros
console.log('Generando siniestros...');
const siniestrosHeader = 'ANYO,MES,DIA,HORA,REGION,PROVINCIA,COMUNA,TIPO_ACCIDENTE,CAUSA,ZONA,TIPO_VIA,FALLECIDOS,LESIONADOS_GRAVES,LESIONADOS_LEVES,TIPO_VEHICULO,LATITUD,LONGITUD';
const siniestrosRows = generateSiniestros();
const siniestrosCSV = siniestrosHeader + '\n' + siniestrosRows.map(r => {
  return r.map(v => {
    const s = String(v);
    return s.includes(',') ? `"${s}"` : s;
  }).join(',');
}).join('\n');
fs.writeFileSync(path.join(outDir, 'siniestros_conaset.csv'), siniestrosCSV, 'utf8');
console.log(`  → ${siniestrosRows.length} registros escritos en siniestros_conaset.csv`);

// Permisos
console.log('Generando permisos de circulación...');
const permisosHeader = 'ANYO,REGION,TIPO_VEHICULO,TECNOLOGIA,CANTIDAD_VEHICULOS';
const permisosRows = generatePermisos();
const permisosCSV = permisosHeader + '\n' + permisosRows.map(r => {
  return r.map(v => {
    const s = String(v);
    return s.includes(',') ? `"${s}"` : s;
  }).join(',');
}).join('\n');
fs.writeFileSync(path.join(outDir, 'permisos_circulacion_ine.csv'), permisosCSV, 'utf8');
console.log(`  → ${permisosRows.length} registros escritos en permisos_circulacion_ine.csv`);

console.log('\n✅ Datos generados exitosamente.');

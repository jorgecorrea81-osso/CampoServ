import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const envPath = join(root, 'web', '.env.local');
const env = Object.fromEntries(
	readFileSync(envPath, 'utf8')
		.split(/\r?\n/)
		.filter((l) => l && !l.startsWith('#'))
		.map((l) => {
			const i = l.indexOf('=');
			return [l.slice(0, i), l.slice(i + 1)];
		})
);

const url = env.PUBLIC_SUPABASE_URL.replace(/\/$/, '');
const key = env.SUPABASE_SERVICE_ROLE_KEY;
if (!key) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY');

const headers = {
	apikey: key,
	Authorization: `Bearer ${key}`,
	'Content-Type': 'application/json',
	Prefer: 'return=representation'
};

async function api(path, options = {}) {
	const res = await fetch(`${url}/rest/v1/${path}`, { headers, ...options });
	const text = await res.text();
	let data;
	try {
		data = text ? JSON.parse(text) : null;
	} catch {
		data = text;
	}
	if (!res.ok) throw new Error(`${res.status} ${path}: ${typeof data === 'string' ? data : JSON.stringify(data)}`);
	return data;
}

const perfiles = await api('perfiles?select=id,nombre,correo,rol');
const tecnicos = perfiles.filter((p) => p.rol === 'tecnico');
const miguel = tecnicos.find((t) => /miguel/i.test(t.nombre) || /miguel/i.test(t.correo));
const ana = tecnicos.find((t) => /ana/i.test(t.nombre) || /ana/i.test(t.correo));
if (!miguel || !ana) {
	throw new Error(`No encontré Miguel/Ana. Técnicos: ${JSON.stringify(tecnicos)}`);
}

console.log('Técnicos:', miguel.nombre, ana.nombre);

const plantasNuevas = [
	{
		nombre: 'Foxconn Ciudad Juárez',
		cliente: 'Foxconn Interconnect Technology',
		correo_contacto: 'mantenimiento.juarez@ejemplo.com',
		direccion: 'Av. Jesús Reyes Heroles 10751, Parque Industrial Omega, Ciudad Juárez, Chih.',
		latitud: 31.6365,
		longitud: -106.4245,
		geocerca_metros: 150
	},
	{
		nombre: 'Electrolux Juárez',
		cliente: 'Electrolux Home Products',
		correo_contacto: 'mantenimiento.electrolux@ejemplo.com',
		direccion: 'Blvd. Independencia 1595, Partido Díaz, Ciudad Juárez, Chih.',
		latitud: 31.6902,
		longitud: -106.4240,
		geocerca_metros: 150
	},
	{
		nombre: 'LEAR Corporation Juárez',
		cliente: 'LEAR Corporation',
		correo_contacto: 'mantenimiento.lear@ejemplo.com',
		direccion: 'Calle Fuentes de Agua Caliente, Parque Industrial Río Bravo, Ciudad Juárez, Chih.',
		latitud: 31.6548,
		longitud: -106.3592,
		geocerca_metros: 150
	}
];

const insertadas = await api('plantas', {
	method: 'POST',
	body: JSON.stringify(plantasNuevas)
});
console.log(
	'Plantas insertadas:',
	insertadas.map((p) => p.nombre).join(', ')
);

const todasPlantas = await api('plantas?select=id,nombre,latitud,longitud');
const fechas = ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11'];
const trabajos = [
	'Revisión preventiva de compresor de aire',
	'Mantenimiento a unidad de aire acondicionado industrial',
	'Inspección de subestación eléctrica',
	'Cambio de filtros y limpieza de ductos',
	'Diagnóstico de falla en tablero de control',
	'Calibración de sensores de temperatura',
	'Reapriete y termografía de conexiones',
	'Servicio correctivo a chiller'
];

function pick(arr, i) {
	return arr[i % arr.length];
}

function climaFake(fecha, lat, lon) {
	// Valores demo razonables para Juárez en diciembre; Open-Meteo puede fallar fuera de rango
	const day = Number(fecha.slice(-2));
	return {
		clima_temp_max: 18 + (day % 5),
		clima_temp_min: 4 + (day % 3),
		clima_prob_lluvia: (day * 7) % 40,
		clima_disponible: true
	};
}

const ordenes = [];
for (let i = 0; i < 4; i++) {
	const planta = pick(todasPlantas, i * 2);
	const fecha = pick(fechas, i + 1);
	ordenes.push({
		planta_id: planta.id,
		tecnico_id: miguel.id,
		descripcion: pick(trabajos, i),
		fecha_programada: fecha,
		estado: 'ASIGNADA',
		...climaFake(fecha, planta.latitud, planta.longitud)
	});
}
for (let i = 0; i < 4; i++) {
	const planta = pick(todasPlantas, i * 2 + 1);
	const fecha = pick(fechas, i + 2);
	ordenes.push({
		planta_id: planta.id,
		tecnico_id: ana.id,
		descripcion: pick(trabajos, i + 4),
		fecha_programada: fecha,
		estado: 'ASIGNADA',
		...climaFake(fecha, planta.latitud, planta.longitud)
	});
}

const creadas = await api('ordenes', {
	method: 'POST',
	body: JSON.stringify(ordenes)
});

console.log('Órdenes creadas:');
for (const o of creadas) {
	const tec = o.tecnico_id === miguel.id ? 'Miguel' : 'Ana';
	console.log(`- ${o.folio} | ${tec} | ${o.fecha_programada} | ${o.estado}`);
}

const resumen = await api('ordenes?select=id&order=created_at.desc');
console.log('Total órdenes en BD:', Array.isArray(resumen) ? resumen.length : '?');
console.log('OK');

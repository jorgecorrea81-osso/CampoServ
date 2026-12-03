import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const env = Object.fromEntries(
	readFileSync(join(root, 'web', '.env.local'), 'utf8')
		.split(/\r?\n/)
		.filter((l) => l && !l.startsWith('#'))
		.map((l) => {
			const i = l.indexOf('=');
			return [l.slice(0, i), l.slice(i + 1)];
		})
);

const url = env.PUBLIC_SUPABASE_URL.replace(/\/$/, '');
const key = env.SUPABASE_SERVICE_ROLE_KEY;
const headers = {
	apikey: key,
	Authorization: `Bearer ${key}`,
	'Content-Type': 'application/json',
	Prefer: 'return=representation'
};

async function api(path, options = {}) {
	const res = await fetch(`${url}/rest/v1/${path}`, { headers, ...options });
	const text = await res.text();
	const data = text ? JSON.parse(text) : null;
	if (!res.ok) throw new Error(`${res.status} ${path}: ${JSON.stringify(data)}`);
	return data;
}

const ordenes = await api('ordenes?folio=eq.OS-01001&select=id,folio,planta_id,estado');
if (!ordenes?.length) throw new Error('No existe OS-01001');
const orden = ordenes[0];

const plantas = await api(
	`plantas?id=eq.${orden.planta_id}&select=id,nombre,correo_contacto`
);
const planta = plantas[0];

const [plantaUpd] = await api(`plantas?id=eq.${planta.id}`, {
	method: 'PATCH',
	body: JSON.stringify({ correo_contacto: 'jorgecorrea81@gmail.com' })
});

const [ordenUpd] = await api(`ordenes?id=eq.${orden.id}`, {
	method: 'PATCH',
	body: JSON.stringify({
		estado: 'COMPLETADA',
		llegada_at: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
		cierre_at: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
		llegada_lat: plantaUpd?.latitud ?? null,
		llegada_lng: plantaUpd?.longitud ?? null,
		notas: 'Servicio de prueba completado. Listo para envío de reporte CampoServ.'
	})
});

// Ensure lat/lng on arrival from planta if missing
const plantaFull = await api(`plantas?id=eq.${planta.id}&select=latitud,longitud`);
await api(`ordenes?id=eq.${orden.id}`, {
	method: 'PATCH',
	body: JSON.stringify({
		llegada_lat: plantaFull[0].latitud,
		llegada_lng: plantaFull[0].longitud
	})
});

const finalOrden = await api(
	`ordenes?id=eq.${orden.id}&select=folio,estado,notas,reporte_enviado_at,planta:plantas(nombre,correo_contacto)`
);

console.log(JSON.stringify(finalOrden[0], null, 2));
console.log('OK — abre el detalle de OS-01001 y pulsa Enviar reporte al cliente');

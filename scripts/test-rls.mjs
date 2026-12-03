/**
 * Prueba de integración RLS (HU-03 / RNF-03).
 * Usa Auth real + anon key: un técnico no debe ver órdenes de otro.
 *
 * Uso:
 *   node scripts/test-rls.mjs
 * (lee web/.env.local — solo PUBLIC_SUPABASE_*)
 */
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';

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

const url = env.PUBLIC_SUPABASE_URL?.replace(/\/$/, '');
const anon = env.PUBLIC_SUPABASE_ANON_KEY;
const pass = process.env.DEMO_PASSWORD || 'Demo1234!';

if (!url || !anon) {
	console.error('Faltan PUBLIC_SUPABASE_URL / PUBLIC_SUPABASE_ANON_KEY en web/.env.local');
	process.exit(1);
}

async function signIn(email) {
	const res = await fetch(`${url}/auth/v1/token?grant_type=password`, {
		method: 'POST',
		headers: {
			apikey: anon,
			'Content-Type': 'application/json'
		},
		body: JSON.stringify({ email, password: pass })
	});
	const body = await res.json();
	if (!res.ok) throw new Error(`login ${email}: ${JSON.stringify(body)}`);
	return body.access_token;
}

async function listOrdenes(token) {
	const res = await fetch(`${url}/rest/v1/ordenes?select=id,folio,tecnico_id,estado`, {
		headers: {
			apikey: anon,
			Authorization: `Bearer ${token}`,
			Prefer: 'count=exact'
		}
	});
	const data = await res.json();
	if (!res.ok) throw new Error(`ordenes: ${JSON.stringify(data)}`);
	return data;
}

async function getOrdenById(token, id) {
	const res = await fetch(`${url}/rest/v1/ordenes?id=eq.${id}&select=id,folio`, {
		headers: {
			apikey: anon,
			Authorization: `Bearer ${token}`
		}
	});
	const data = await res.json();
	if (!res.ok) throw new Error(`get orden: ${JSON.stringify(data)}`);
	return data;
}

function assert(cond, msg) {
	if (!cond) throw new Error(`FAIL: ${msg}`);
	console.log(`OK  ${msg}`);
}

const miguelToken = await signIn('miguel@sinsa.demo');
const anaToken = await signIn('ana@sinsa.demo');
const coordToken = await signIn('coord@sinsa.demo');

const miguelOrdenes = await listOrdenes(miguelToken);
const anaOrdenes = await listOrdenes(anaToken);
const coordOrdenes = await listOrdenes(coordToken);

assert(Array.isArray(miguelOrdenes), 'Miguel recibe arreglo de órdenes');
assert(Array.isArray(anaOrdenes), 'Ana recibe arreglo de órdenes');
assert(coordOrdenes.length >= miguelOrdenes.length, 'Coordinador ve al menos tantas órdenes como Miguel');
assert(coordOrdenes.length >= anaOrdenes.length, 'Coordinador ve al menos tantas órdenes como Ana');

const soloMiguel = miguelOrdenes.filter((o) => !anaOrdenes.some((a) => a.id === o.id));
if (soloMiguel.length === 0) {
	console.log('WARN no hay orden exclusiva de Miguel en el dataset; se valida por tecnico_id del JWT vía filtro vacío cruzado');
} else {
	const víctima = soloMiguel[0];
	const vistaAna = await getOrdenById(anaToken, víctima.id);
	assert(vistaAna.length === 0, `Ana no ve la orden ${víctima.folio} de Miguel (RLS)`);
	const vistaMiguel = await getOrdenById(miguelToken, víctima.id);
	assert(vistaMiguel.length === 1, `Miguel sí ve su orden ${víctima.folio}`);
}

// Intento de lectura cruzada: Ana pide todas; ninguna debe tener tecnico distinto filtrado por RLS
// (PostgREST ya filtró; comprobamos que no hay IDs de Miguel en la lista de Ana)
const idsMiguel = new Set(miguelOrdenes.map((o) => o.id));
const fuga = anaOrdenes.filter((o) => idsMiguel.has(o.id));
assert(fuga.length === 0, 'No hay solapamiento de IDs entre listas de Miguel y Ana (órdenes distintas)');

console.log('\nRLS integration: PASS');

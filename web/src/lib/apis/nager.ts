/** HU-17 · Nager.Date — feriados públicos de México (sin API key). */

export type FeriadoMx = {
	date: string;
	localName: string;
	name: string;
};

const cachePorAnio = new Map<number, FeriadoMx[]>();

export async function fetchFeriadosMexico(anio: number): Promise<FeriadoMx[]> {
	const cached = cachePorAnio.get(anio);
	if (cached) return cached;

	const ctrl = new AbortController();
	const t = setTimeout(() => ctrl.abort(), 5000);
	try {
		const res = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${anio}/MX`, {
			signal: ctrl.signal,
			headers: { Accept: 'application/json' }
		});
		if (!res.ok) return [];
		const data = (await res.json()) as FeriadoMx[];
		cachePorAnio.set(anio, data);
		return data;
	} catch {
		return [];
	} finally {
		clearTimeout(t);
	}
}

/** Si la fecha (yyyy-mm-dd) es feriado en MX, devuelve el nombre; si no, null. */
export async function avisoFeriadoMexico(fechaIso: string): Promise<string | null> {
	const anio = Number(fechaIso.slice(0, 4));
	if (!anio) return null;
	const lista = await fetchFeriadosMexico(anio);
	const hit = lista.find((f) => f.date === fechaIso);
	if (!hit) return null;
	return `La fecha cae en día feriado en México: ${hit.localName || hit.name}.`;
}

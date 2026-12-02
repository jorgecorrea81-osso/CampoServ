export interface GeocodeResult {
	lat: number;
	lon: number;
	displayName: string;
}

/** Nominatim: máx. 1 req/s y User-Agent identificable. Guardar coords en BD. */
export async function geocodeAddress(address: string): Promise<GeocodeResult | null> {
	const query = address.includes('Chihuahua') ? address : `${address}, Chihuahua, México`;
	const url = new URL('https://nominatim.openstreetmap.org/search');
	url.searchParams.set('q', query);
	url.searchParams.set('format', 'json');
	url.searchParams.set('limit', '1');

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 5000);

	try {
		const res = await fetch(url, {
			headers: {
				'User-Agent': 'CampoServ/1.0 (SINSA Chihuahua; proyecto-academico-UACH)'
			},
			signal: controller.signal
		});
		if (!res.ok) return null;
		const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
		if (!data.length) return null;
		return {
			lat: Number(data[0].lat),
			lon: Number(data[0].lon),
			displayName: data[0].display_name
		};
	} catch {
		return null;
	} finally {
		clearTimeout(timer);
	}
}

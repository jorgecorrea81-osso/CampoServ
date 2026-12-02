import type { ClimaPronostico } from '$lib/types';

/** Open-Meteo: sin llave. Guardar resultado al crear/reprogramar. */
export async function fetchPronostico(
	lat: number,
	lon: number,
	fecha: string
): Promise<ClimaPronostico> {
	const unavailable = (motivo: string): ClimaPronostico => ({
		tempMax: null,
		tempMin: null,
		probLluvia: null,
		disponible: false,
		motivo
	});

	const latitude = Number(lat);
	const longitude = Number(lon);
	const fechaIso = String(fecha ?? '').trim().slice(0, 10);

	if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
		return unavailable('Coordenadas de la planta inválidas.');
	}
	if (!/^\d{4}-\d{2}-\d{2}$/.test(fechaIso)) {
		return unavailable(`Fecha inválida para Open-Meteo: "${fecha}"`);
	}

	const url = new URL('https://api.open-meteo.com/v1/forecast');
	url.searchParams.set('latitude', String(latitude));
	url.searchParams.set('longitude', String(longitude));
	url.searchParams.set('daily', 'temperature_2m_max,temperature_2m_min,precipitation_probability_max');
	url.searchParams.set('timezone', 'America/Chihuahua');
	url.searchParams.set('start_date', fechaIso);
	url.searchParams.set('end_date', fechaIso);

	const controller = new AbortController();
	const timer = setTimeout(() => controller.abort(), 12000);

	try {
		const res = await fetch(url.toString(), { signal: controller.signal });
		const data = await res.json().catch(() => null);

		if (!res.ok) {
			const reason = typeof data?.reason === 'string' ? data.reason : `HTTP ${res.status}`;
			if (reason.toLowerCase().includes('out of allowed range')) {
				return unavailable(
					'La fecha está fuera del rango de Open-Meteo (~16 días). Elige una fecha más cercana.'
				);
			}
			return unavailable(`Open-Meteo: ${reason}`);
		}

		const daily = data?.daily;
		if (!daily?.time?.length) {
			return unavailable('Open-Meteo no devolvió datos para esa fecha.');
		}

		return {
			tempMax: daily.temperature_2m_max?.[0] ?? null,
			tempMin: daily.temperature_2m_min?.[0] ?? null,
			probLluvia: daily.precipitation_probability_max?.[0] ?? null,
			disponible: true,
			motivo: null
		};
	} catch (err) {
		const name = err instanceof Error ? err.name : 'Error';
		if (name === 'AbortError') {
			return unavailable('Open-Meteo no respondió a tiempo.');
		}
		return unavailable('No se pudo consultar Open-Meteo (red o DNS).');
	} finally {
		clearTimeout(timer);
	}
}

export function alertaClimaExtremo(tempMax: number | null, tempMin: number | null): string | null {
	if (tempMax != null && tempMax > 38) {
		return `Alerta: temperatura máxima prevista ${tempMax} °C (más de 38 °C).`;
	}
	if (tempMin != null && tempMin < 0) {
		return `Alerta: temperatura mínima prevista ${tempMin} °C (helada).`;
	}
	return null;
}

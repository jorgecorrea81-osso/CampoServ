/** Regla HU-08: radio fijo de la geocerca en metros. */
export const GEOCERCA_METROS = 150;

/**
 * Distancia Haversine en metros entre dos puntos WGS84.
 * Equivalente a Geolocator.distanceBetween en la app Flutter.
 */
export function distanciaMetros(
	lat1: number,
	lng1: number,
	lat2: number,
	lng2: number
): number {
	const R = 6371000;
	const toRad = (d: number) => (d * Math.PI) / 180;
	const dLat = toRad(lat2 - lat1);
	const dLng = toRad(lng2 - lng1);
	const a =
		Math.sin(dLat / 2) ** 2 +
		Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
	return 2 * R * Math.asin(Math.sqrt(a));
}

export function dentroDeGeocerca(
	latTecnico: number,
	lngTecnico: number,
	latPlanta: number,
	lngPlanta: number,
	radioMetros = GEOCERCA_METROS
): boolean {
	return distanciaMetros(latTecnico, lngTecnico, latPlanta, lngPlanta) <= radioMetros;
}

import { distanciaMetros, dentroDeGeocerca, GEOCERCA_METROS } from './geocerca';

const planta = { lat: 28.6353, lng: -106.0889 };

function assert(cond: boolean, msg: string) {
	if (!cond) throw new Error(msg);
}

assert(GEOCERCA_METROS === 150, 'radio debe ser 150');

const d0 = distanciaMetros(planta.lat, planta.lng, planta.lat, planta.lng);
assert(d0 < 1, `mismo punto debe ser ~0, fue ${d0}`);
assert(dentroDeGeocerca(planta.lat, planta.lng, planta.lat, planta.lng), 'mismo punto dentro');

// ~11 m al norte (0.0001°) — dentro
const casi = distanciaMetros(planta.lat, planta.lng, planta.lat + 0.0001, planta.lng);
assert(casi < 150, `casi debe ser <150, fue ${casi}`);
assert(dentroDeGeocerca(planta.lat + 0.0001, planta.lng, planta.lat, planta.lng), '11m dentro');

// ~1.1 km al norte (0.01°) — fuera
const lejos = distanciaMetros(planta.lat, planta.lng, planta.lat + 0.01, planta.lng);
assert(lejos > 150, `lejos debe ser >150, fue ${lejos}`);
assert(!dentroDeGeocerca(planta.lat + 0.01, planta.lng, planta.lat, planta.lng), '1km fuera');

// borde: 150 m exactos (aprox. 0.00135° lat)
const bordeLat = planta.lat + 150 / 111_320;
const dBorde = distanciaMetros(planta.lat, planta.lng, bordeLat, planta.lng);
assert(Math.abs(dBorde - 150) < 3, `borde ~150m, fue ${dBorde}`);
assert(dentroDeGeocerca(bordeLat, planta.lng, planta.lat, planta.lng), 'borde inclusive');

console.log('OK geocerca.test.ts');

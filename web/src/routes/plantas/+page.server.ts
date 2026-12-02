import { fail, redirect } from '@sveltejs/kit';
import { geocodeAddress } from '$lib/apis/nominatim';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.session || locals.perfil?.rol !== 'coordinador') {
		throw redirect(303, '/login');
	}

	const { data: plantas } = await locals.supabase
		.from('plantas')
		.select('*')
		.order('nombre');

	return { plantas: plantas ?? [] };
};

export const actions: Actions = {
	crear: async ({ request, locals }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const form = await request.formData();
		const nombre = String(form.get('nombre') ?? '').trim();
		const cliente = String(form.get('cliente') ?? '').trim();
		const correo_contacto = String(form.get('correo_contacto') ?? '').trim();
		const direccion = String(form.get('direccion') ?? '').trim();
		const latRaw = String(form.get('latitud') ?? '').trim();
		const lngRaw = String(form.get('longitud') ?? '').trim();
		let latitud = latRaw === '' ? NaN : Number(latRaw);
		let longitud = lngRaw === '' ? NaN : Number(lngRaw);

		if (!nombre || !cliente || !correo_contacto || !direccion) {
			return fail(400, { message: 'Completa todos los campos obligatorios.' });
		}

		if (Number.isNaN(latitud) || Number.isNaN(longitud)) {
			const geo = await geocodeAddress(direccion);
			if (!geo) {
				return fail(400, {
					message:
						'No se encontró la dirección. Captura latitud y longitud a mano o corrige la dirección.',
					nombre,
					cliente,
					correo_contacto,
					direccion
				});
			}
			latitud = geo.lat;
			longitud = geo.lon;
		}

		const { error } = await locals.supabase.from('plantas').insert({
			nombre,
			cliente,
			correo_contacto,
			direccion,
			latitud,
			longitud,
			geocerca_metros: 150
		});

		if (error) {
			return fail(500, { message: error.message });
		}

		return { success: true };
	}
};

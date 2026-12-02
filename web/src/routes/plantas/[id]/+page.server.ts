import { error, fail, redirect } from '@sveltejs/kit';
import { geocodeAddress } from '$lib/apis/nominatim';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params }) => {
	if (!locals.session || locals.perfil?.rol !== 'coordinador') {
		throw redirect(303, '/login');
	}

	const { data: planta, error: qErr } = await locals.supabase
		.from('plantas')
		.select('*')
		.eq('id', params.id)
		.maybeSingle();

	if (qErr || !planta) {
		throw error(404, 'Planta no encontrada');
	}

	return { planta };
};

export const actions: Actions = {
	guardar: async ({ request, locals, params }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const form = await request.formData();
		const nombre = String(form.get('nombre') ?? '').trim();
		const cliente = String(form.get('cliente') ?? '').trim();
		const correo_contacto = String(form.get('correo_contacto') ?? '').trim();
		const direccion = String(form.get('direccion') ?? '').trim();
		const reubicar = form.get('reubicar') === '1';
		const latRaw = String(form.get('latitud') ?? '').trim();
		const lngRaw = String(form.get('longitud') ?? '').trim();
		let latitud = Number(latRaw);
		let longitud = Number(lngRaw);

		if (!nombre || !cliente || !correo_contacto || !direccion) {
			return fail(400, { message: 'Completa todos los campos obligatorios.' });
		}

		if (reubicar) {
			const geo = await geocodeAddress(direccion);
			if (!geo) {
				return fail(400, {
					message: 'Nominatim no encontró la dirección. Ajusta lat/lng a mano o en el mapa.'
				});
			}
			latitud = geo.lat;
			longitud = geo.lon;
		}

		if (Number.isNaN(latitud) || Number.isNaN(longitud)) {
			return fail(400, { message: 'Latitud y longitud son obligatorias.' });
		}

		const { error: upErr } = await locals.supabase
			.from('plantas')
			.update({
				nombre,
				cliente,
				correo_contacto,
				direccion,
				latitud,
				longitud
			})
			.eq('id', params.id);

		if (upErr) {
			return fail(500, { message: upErr.message });
		}

		return { success: true };
	}
};

import { fail, redirect } from '@sveltejs/kit';
import { avisoFeriadoMexico } from '$lib/apis/nager';
import { alertaClimaExtremo, fetchPronostico } from '$lib/apis/openmeteo';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.session || locals.perfil?.rol !== 'coordinador') {
		throw redirect(303, '/login');
	}

	const [{ data: plantas }, { data: tecnicos }] = await Promise.all([
		locals.supabase.from('plantas').select('id, nombre, latitud, longitud').order('nombre'),
		locals.supabase.from('perfiles').select('id, nombre').eq('rol', 'tecnico').order('nombre')
	]);

	return { plantas: plantas ?? [], tecnicos: tecnicos ?? [] };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const form = await request.formData();
		const planta_id = String(form.get('planta_id') ?? '');
		const tecnico_id = String(form.get('tecnico_id') ?? '');
		const fecha_programada = String(form.get('fecha_programada') ?? '');
		const descripcion = String(form.get('descripcion') ?? '').trim();

		if (!planta_id || !tecnico_id || !fecha_programada || !descripcion) {
			return fail(400, { message: 'Todos los campos son obligatorios.' });
		}

		const { data: planta } = await locals.supabase
			.from('plantas')
			.select('latitud, longitud')
			.eq('id', planta_id)
			.single();

		if (!planta) {
			return fail(400, { message: 'Planta no encontrada.' });
		}

		const [clima, feriado] = await Promise.all([
			fetchPronostico(planta.latitud, planta.longitud, fecha_programada),
			avisoFeriadoMexico(fecha_programada)
		]);
		const alerta =
			feriado ??
			alertaClimaExtremo(clima.tempMax, clima.tempMin) ??
			(!clima.disponible ? clima.motivo : null);

		const { data: orden, error } = await locals.supabase
			.from('ordenes')
			.insert({
				planta_id,
				tecnico_id,
				fecha_programada,
				descripcion,
				estado: 'ASIGNADA',
				clima_temp_max: clima.tempMax,
				clima_temp_min: clima.tempMin,
				clima_prob_lluvia: clima.probLluvia,
				clima_disponible: clima.disponible
			})
			.select('id')
			.single();

		if (error || !orden) {
			return fail(500, { message: error?.message ?? 'No se pudo crear la orden.' });
		}

		throw redirect(303, `/ordenes/${orden.id}${alerta ? `?alerta=${encodeURIComponent(alerta)}` : ''}`);
	}
};

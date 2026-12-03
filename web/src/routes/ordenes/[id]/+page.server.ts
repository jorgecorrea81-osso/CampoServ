import { error, fail, redirect } from '@sveltejs/kit';
import { Resend } from 'resend';
import { env } from '$env/dynamic/private';
import { alertaClimaExtremo, fetchPronostico } from '$lib/apis/openmeteo';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, params, url }) => {
	if (!locals.session || locals.perfil?.rol !== 'coordinador') {
		throw redirect(303, '/login');
	}

	const { data: orden, error: qErr } = await locals.supabase
		.from('ordenes')
		.select(
			`
			*,
			planta:plantas (*),
			tecnico:perfiles!ordenes_tecnico_id_fkey ( id, nombre, correo ),
			evidencias (*)
		`
		)
		.eq('id', params.id)
		.maybeSingle();

	if (qErr || !orden) {
		throw error(404, 'Orden no encontrada');
	}

	const evidenciasConUrl = await Promise.all(
		(orden.evidencias ?? []).map(
			async (ev: {
				storage_path: string;
				id: string;
				etiqueta: string;
				created_at: string;
				orden_id: string;
			}) => {
				const { data } = await locals.supabase.storage
					.from('evidencias')
					.createSignedUrl(ev.storage_path, 3600);
				return { ...ev, url: data?.signedUrl ?? null };
			}
		)
	);

	const [{ data: plantas }, { data: tecnicos }] = await Promise.all([
		locals.supabase.from('plantas').select('id, nombre').order('nombre'),
		locals.supabase.from('perfiles').select('id, nombre').eq('rol', 'tecnico').order('nombre')
	]);

	return {
		orden: { ...orden, evidencias: evidenciasConUrl },
		plantas: plantas ?? [],
		tecnicos: tecnicos ?? [],
		alerta: url.searchParams.get('alerta')
	};
};

export const actions: Actions = {
	actualizar_clima: async ({ locals, params }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const { data: orden } = await locals.supabase
			.from('ordenes')
			.select('fecha_programada, planta:plantas ( latitud, longitud )')
			.eq('id', params.id)
			.single();

		if (!orden?.planta) {
			return fail(400, { message: 'Orden o planta no encontrada.' });
		}

		const planta = orden.planta as { latitud: number; longitud: number };
		const clima = await fetchPronostico(planta.latitud, planta.longitud, orden.fecha_programada);

		const { error: upErr } = await locals.supabase
			.from('ordenes')
			.update({
				clima_temp_max: clima.tempMax,
				clima_temp_min: clima.tempMin,
				clima_prob_lluvia: clima.probLluvia,
				clima_disponible: clima.disponible
			})
			.eq('id', params.id);

		if (upErr) {
			return fail(500, { message: upErr.message });
		}

		if (!clima.disponible) {
			return fail(400, {
				message: clima.motivo ?? 'Pronóstico no disponible'
			});
		}

		const alerta = alertaClimaExtremo(clima.tempMax, clima.tempMin);
		throw redirect(
			303,
			`/ordenes/${params.id}${alerta ? `?alerta=${encodeURIComponent(alerta)}` : ''}`
		);
	},

	editar: async ({ request, locals, params }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const { data: actual } = await locals.supabase
			.from('ordenes')
			.select('estado, planta_id')
			.eq('id', params.id)
			.single();

		if (!actual || actual.estado !== 'ASIGNADA') {
			return fail(400, { message: 'Solo se pueden editar órdenes en estado ASIGNADA.' });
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

		const clima = await fetchPronostico(planta.latitud, planta.longitud, fecha_programada);

		const { error: upErr } = await locals.supabase
			.from('ordenes')
			.update({
				planta_id,
				tecnico_id,
				fecha_programada,
				descripcion,
				clima_temp_max: clima.tempMax,
				clima_temp_min: clima.tempMin,
				clima_prob_lluvia: clima.probLluvia,
				clima_disponible: clima.disponible
			})
			.eq('id', params.id)
			.eq('estado', 'ASIGNADA');

		if (upErr) {
			return fail(500, { message: upErr.message });
		}

		const aviso =
			alertaClimaExtremo(clima.tempMax, clima.tempMin) ??
			(!clima.disponible ? clima.motivo : null);

		throw redirect(
			303,
			`/ordenes/${params.id}${aviso ? `?alerta=${encodeURIComponent(aviso)}` : ''}`
		);
	},

	cancelar: async ({ request, locals, params }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const form = await request.formData();
		const motivo = String(form.get('motivo_cancelacion') ?? '').trim();
		if (!motivo) {
			return fail(400, { message: 'Indica el motivo de cancelación.' });
		}

		const { data: orden } = await locals.supabase
			.from('ordenes')
			.select('estado')
			.eq('id', params.id)
			.single();

		if (!orden || orden.estado !== 'ASIGNADA') {
			return fail(400, { message: 'Solo se pueden cancelar órdenes en estado ASIGNADA.' });
		}

		const { error: upErr } = await locals.supabase
			.from('ordenes')
			.update({ estado: 'CANCELADA', motivo_cancelacion: motivo })
			.eq('id', params.id);

		if (upErr) {
			return fail(500, { message: upErr.message });
		}

		throw redirect(303, `/ordenes/${params.id}`);
	},

	enviar_reporte: async ({ locals, params }) => {
		if (locals.perfil?.rol !== 'coordinador') {
			return fail(403, { message: 'No autorizado.' });
		}

		const apiKey = env.RESEND_API_KEY;
		const from = env.REPORT_FROM_EMAIL ?? 'onboarding@resend.dev';
		if (!apiKey) {
			return fail(500, { message: 'Falta RESEND_API_KEY en el servidor.' });
		}

		const { data: orden } = await locals.supabase
			.from('ordenes')
			.select(
				`
				*,
				planta:plantas (*),
				tecnico:perfiles!ordenes_tecnico_id_fkey ( nombre ),
				evidencias (*)
			`
			)
			.eq('id', params.id)
			.single();

		if (!orden || orden.estado !== 'COMPLETADA') {
			return fail(400, { message: 'Solo se reportan órdenes COMPLETADA.' });
		}

		const links: string[] = [];
		for (const ev of orden.evidencias ?? []) {
			const { data } = await locals.supabase.storage
				.from('evidencias')
				.createSignedUrl(ev.storage_path, 60 * 60 * 24 * 7);
			if (data?.signedUrl) {
				links.push(`<li>${ev.etiqueta}: <a href="${data.signedUrl}">ver foto</a></li>`);
			}
		}

		const llegada = orden.llegada_at
			? new Date(orden.llegada_at).toLocaleString('es-MX', { timeZone: 'America/Chihuahua' })
			: '—';
		const cierre = orden.cierre_at
			? new Date(orden.cierre_at).toLocaleString('es-MX', { timeZone: 'America/Chihuahua' })
			: '—';

		const resend = new Resend(apiKey);
		const { error: mailErr } = await resend.emails.send({
			from,
			to: orden.planta.correo_contacto,
			subject: `Reporte de servicio ${orden.folio} — CampoServ`,
			html: `
				<h2>Reporte de servicio ${orden.folio}</h2>
				<p><strong>Planta:</strong> ${orden.planta.nombre}</p>
				<p><strong>Técnico:</strong> ${orden.tecnico?.nombre ?? '—'}</p>
				<p><strong>Llegada:</strong> ${llegada}</p>
				<p><strong>Cierre:</strong> ${cierre}</p>
				<p><strong>Notas:</strong> ${orden.notas ?? '—'}</p>
				<p><strong>Fotos:</strong></p>
				<ul>${links.join('') || '<li>Sin fotos</li>'}</ul>
			`
		});

		if (mailErr) {
			return fail(500, { message: `Error al enviar: ${mailErr.message}` });
		}

		await locals.supabase
			.from('ordenes')
			.update({ reporte_enviado_at: new Date().toISOString() })
			.eq('id', params.id);

		return { success: true };
	}
};

import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.session || !locals.perfil) {
		throw redirect(303, '/login');
	}
	if (locals.perfil.rol !== 'coordinador') {
		throw redirect(303, '/login?error=rol');
	}

	const { data: ordenes, error } = await locals.supabase
		.from('ordenes')
		.select(
			`
			*,
			planta:plantas ( id, nombre, cliente, direccion ),
			tecnico:perfiles!ordenes_tecnico_id_fkey ( id, nombre, correo )
		`
		)
		.order('created_at', { ascending: false });

	if (error) {
		return { ordenes: [], error: error.message };
	}

	return { ordenes: ordenes ?? [], error: null };
};

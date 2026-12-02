import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.session && locals.perfil?.rol === 'coordinador') {
		throw redirect(303, '/');
	}
	return { error: url.searchParams.get('error') };
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const form = await request.formData();
		const email = String(form.get('email') ?? '').trim();
		const password = String(form.get('password') ?? '');

		if (!email || !password) {
			return fail(400, { message: 'Correo y contraseña son obligatorios.', email });
		}

		const { data: signInData, error } = await locals.supabase.auth.signInWithPassword({
			email,
			password
		});
		if (error) {
			return fail(400, { message: 'No se pudo iniciar sesión. Revisa tus datos.', email });
		}

		const user = signInData.user;
		if (!user) {
			return fail(400, { message: 'Sesión no disponible.', email });
		}

		const { data: perfil, error: perfilError } = await locals.supabase
			.from('perfiles')
			.select('rol, correo')
			.eq('id', user.id)
			.maybeSingle();

		if (perfilError) {
			await locals.supabase.auth.signOut();
			return fail(500, {
				message: `Error al leer perfil: ${perfilError.message}`,
				email
			});
		}

		if (!perfil) {
			await locals.supabase.auth.signOut();
			return fail(403, {
				message: `Auth OK (${user.email}), pero no hay fila en perfiles para el UID ${user.id}. Crea el perfil con ese UUID exacto.`,
				email
			});
		}

		if (perfil.rol !== 'coordinador') {
			await locals.supabase.auth.signOut();
			return fail(403, {
				message: `Tu rol es "${perfil.rol}". Este panel es solo para coordinadores.`,
				email
			});
		}

		throw redirect(303, '/');
	}
};

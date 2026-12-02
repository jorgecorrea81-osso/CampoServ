import { createSupabaseServerClient } from '$lib/supabase/server';
import type { Handle } from '@sveltejs/kit';

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.supabase = createSupabaseServerClient(event.cookies);

	const {
		data: { session }
	} = await event.locals.supabase.auth.getSession();

	event.locals.session = session;

	if (session?.user) {
		const { data: perfil } = await event.locals.supabase
			.from('perfiles')
			.select('id, nombre, correo, rol')
			.eq('id', session.user.id)
			.maybeSingle();
		event.locals.perfil = perfil;
	} else {
		event.locals.perfil = null;
	}

	return resolve(event, {
		filterSerializedResponseHeaders(name) {
			return name === 'content-range' || name === 'x-supabase-api-version';
		}
	});
};

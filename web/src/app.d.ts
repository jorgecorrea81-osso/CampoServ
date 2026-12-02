import type { Session, SupabaseClient } from '@supabase/supabase-js';
import type { Perfil } from '$lib/types';

declare global {
	namespace App {
		interface Locals {
			supabase: SupabaseClient;
			session: Session | null;
			perfil: Perfil | null;
		}
	}
}

export {};

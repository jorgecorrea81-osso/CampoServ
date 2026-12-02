<script lang="ts">
	import '../app.css';
	import { invalidate } from '$app/navigation';
	import { onMount } from 'svelte';
	import { createSupabaseBrowserClient } from '$lib/supabase/client';

	let { data, children } = $props();

	onMount(() => {
		const supabase = createSupabaseBrowserClient();
		const {
			data: { subscription }
		} = supabase.auth.onAuthStateChange(() => {
			invalidate('supabase:auth');
		});
		return () => subscription.unsubscribe();
	});
</script>

{#if data.perfil?.rol === 'coordinador'}
	<header class="border-b border-slate-200/80 bg-white/80 backdrop-blur">
		<div class="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
			<a href="/" class="text-lg font-semibold tracking-tight text-[var(--brand)]">CampoServ</a>
			<nav class="flex flex-wrap items-center gap-3 text-sm">
				<a class="hover:text-[var(--brand-accent)]" href="/">Tablero</a>
				<a class="hover:text-[var(--brand-accent)]" href="/plantas">Plantas</a>
				<a class="hover:text-[var(--brand-accent)]" href="/ordenes/nueva">Nueva orden</a>
				<form method="POST" action="/logout">
					<button class="text-slate-500 hover:text-slate-800" type="submit">Salir</button>
				</form>
			</nav>
		</div>
	</header>
{/if}

<main class="mx-auto max-w-6xl px-4 py-6">
	{@render children()}
</main>

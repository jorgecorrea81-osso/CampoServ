<script lang="ts">
	import { onMount } from 'svelte';
	import { createSupabaseBrowserClient } from '$lib/supabase/client';
	import type { Orden } from '$lib/types';

	let { data } = $props();
	let ordenes = $state<Orden[]>(data.ordenes as Orden[]);

	$effect(() => {
		ordenes = data.ordenes as Orden[];
	});

	onMount(() => {
		const supabase = createSupabaseBrowserClient();
		const channel = supabase
			.channel('tablero-ordenes')
			.on(
				'postgres_changes',
				{ event: '*', schema: 'public', table: 'ordenes' },
				async () => {
					const { data: fresh } = await supabase
						.from('ordenes')
						.select(
							`
							*,
							planta:plantas ( id, nombre, cliente, direccion ),
							tecnico:perfiles!ordenes_tecnico_id_fkey ( id, nombre, correo )
						`
						)
						.order('created_at', { ascending: false });
					if (fresh) ordenes = fresh as Orden[];
				}
			)
			.subscribe();

		return () => {
			supabase.removeChannel(channel);
		};
	});

	function fmtFecha(iso: string) {
		const [y, m, d] = iso.split('-');
		return `${d}/${m}/${y}`;
	}
</script>

<div class="mb-6 flex flex-wrap items-end justify-between gap-3">
	<div>
		<h1 class="text-2xl font-semibold text-[var(--brand)]">Tablero de órdenes</h1>
		<p class="text-sm text-slate-600">Actualización en tiempo real sin recargar.</p>
	</div>
	<a
		href="/ordenes/nueva"
		class="rounded-md bg-[var(--brand)] px-4 py-2 text-sm font-medium text-white hover:bg-[#0c3d49]"
	>
		Nueva orden
	</a>
</div>

{#if data.error}
	<p class="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{data.error}</p>
{/if}

<div class="overflow-x-auto rounded-lg border border-slate-200 bg-white shadow-sm">
	<table class="min-w-full text-left text-sm">
		<thead class="border-b bg-slate-50 text-slate-600">
			<tr>
				<th class="px-3 py-2 font-medium">Folio</th>
				<th class="px-3 py-2 font-medium">Planta</th>
				<th class="px-3 py-2 font-medium">Técnico</th>
				<th class="px-3 py-2 font-medium">Fecha</th>
				<th class="px-3 py-2 font-medium">Estado</th>
			</tr>
		</thead>
		<tbody>
			{#each ordenes as o (o.id)}
				<tr class="border-b last:border-0 hover:bg-slate-50/80">
					<td class="px-3 py-2">
						<a class="font-medium text-[var(--brand)] underline-offset-2 hover:underline" href={`/ordenes/${o.id}`}>
							{o.folio}
						</a>
					</td>
					<td class="px-3 py-2">{o.planta?.nombre ?? '—'}</td>
					<td class="px-3 py-2">{o.tecnico?.nombre ?? '—'}</td>
					<td class="px-3 py-2">{fmtFecha(o.fecha_programada)}</td>
					<td class="px-3 py-2">
						<span class={`inline-flex rounded-full px-2 py-0.5 text-xs font-semibold estado-${o.estado}`}>
							{o.estado}
						</span>
					</td>
				</tr>
			{:else}
				<tr>
					<td colspan="5" class="px-3 py-8 text-center text-slate-500">No hay órdenes todavía.</td>
				</tr>
			{/each}
		</tbody>
	</table>
</div>

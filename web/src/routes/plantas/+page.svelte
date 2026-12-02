<script lang="ts">
	import MapaPlanta from '$lib/components/MapaPlanta.svelte';
	import type { Planta } from '$lib/types';

	let { data, form } = $props();
	let seleccionada = $state<Planta | null>(null);

	$effect(() => {
		const plantas = data.plantas as Planta[];
		if (!seleccionada && plantas.length) seleccionada = plantas[0];
	});
</script>

<div class="mb-6">
	<h1 class="text-2xl font-semibold text-[var(--brand)]">Plantas</h1>
	<p class="text-sm text-slate-600">Geocodificación con Nominatim y geocerca de 150 m.</p>
</div>

<div class="grid gap-6 lg:grid-cols-2">
	<section class="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
		<h2 class="mb-3 font-medium">Alta de planta</h2>
		{#if form?.message}
			<p class="mb-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{form.message}</p>
		{/if}
		{#if form?.success}
			<p class="mb-3 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">Planta guardada.</p>
		{/if}
		<form method="POST" action="?/crear" class="space-y-3 text-sm">
			<label class="block">
				<span class="mb-1 block">Nombre</span>
				<input class="w-full rounded-md border px-3 py-2" name="nombre" value={form?.nombre ?? ''} required />
			</label>
			<label class="block">
				<span class="mb-1 block">Cliente</span>
				<input class="w-full rounded-md border px-3 py-2" name="cliente" value={form?.cliente ?? ''} required />
			</label>
			<label class="block">
				<span class="mb-1 block">Correo del contacto</span>
				<input
					class="w-full rounded-md border px-3 py-2"
					type="email"
					name="correo_contacto"
					value={form?.correo_contacto ?? ''}
					required
				/>
			</label>
			<label class="block">
				<span class="mb-1 block">Dirección</span>
				<input
					class="w-full rounded-md border px-3 py-2"
					name="direccion"
					value={form?.direccion ?? ''}
					required
				/>
			</label>
			<div class="grid grid-cols-2 gap-2">
				<label class="block">
					<span class="mb-1 block">Latitud (opcional)</span>
					<input class="w-full rounded-md border px-3 py-2" name="latitud" type="number" step="any" />
				</label>
				<label class="block">
					<span class="mb-1 block">Longitud (opcional)</span>
					<input class="w-full rounded-md border px-3 py-2" name="longitud" type="number" step="any" />
				</label>
			</div>
			<button class="rounded-md bg-[var(--brand)] px-4 py-2 text-white" type="submit">
				Ubicar y guardar
			</button>
		</form>
	</section>

	<section class="space-y-3">
		<div class="rounded-lg border border-slate-200 bg-white shadow-sm">
			<ul class="divide-y text-sm">
				{#each data.plantas as p (p.id)}
					<li class="flex items-start justify-between gap-2 px-3 py-2 hover:bg-slate-50">
						<button
							type="button"
							class="flex flex-1 flex-col items-start text-left"
							onclick={() => (seleccionada = p)}
						>
							<span class="font-medium">{p.nombre}</span>
							<span class="text-slate-500">{p.cliente} · {p.direccion}</span>
							<span class="text-xs text-slate-400">{p.latitud}, {p.longitud}</span>
						</button>
						<a class="shrink-0 text-[var(--brand)] underline-offset-2 hover:underline" href={`/plantas/${p.id}`}>
							Editar
						</a>
					</li>
				{:else}
					<li class="px-3 py-6 text-center text-slate-500">Sin plantas registradas.</li>
				{/each}
			</ul>
		</div>
		{#if seleccionada}
			<MapaPlanta lat={seleccionada.latitud} lng={seleccionada.longitud} radio={seleccionada.geocerca_metros} />
		{/if}
	</section>
</div>

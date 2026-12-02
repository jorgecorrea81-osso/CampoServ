<script lang="ts">
	import MapaPlanta from '$lib/components/MapaPlanta.svelte';

	let { data, form } = $props();
	const p = $derived(data.planta);

	let latitud = $state(data.planta.latitud);
	let longitud = $state(data.planta.longitud);

	$effect(() => {
		latitud = data.planta.latitud;
		longitud = data.planta.longitud;
	});
</script>

<div class="mb-4">
	<a href="/plantas" class="text-sm text-slate-500 hover:text-[var(--brand)]">← Plantas</a>
	<h1 class="mt-2 text-2xl font-semibold text-[var(--brand)]">Editar planta</h1>
	<p class="text-sm text-slate-600">Corrige dirección o mueve el punto en el mapa.</p>
</div>

{#if form?.message}
	<p class="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{form.message}</p>
{/if}
{#if form?.success}
	<p class="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">Cambios guardados.</p>
{/if}

<div class="grid gap-6 lg:grid-cols-2">
	<form method="POST" action="?/guardar" class="space-y-3 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
		<label class="block">
			<span class="mb-1 block">Nombre</span>
			<input class="w-full rounded-md border px-3 py-2" name="nombre" value={p.nombre} required />
		</label>
		<label class="block">
			<span class="mb-1 block">Cliente</span>
			<input class="w-full rounded-md border px-3 py-2" name="cliente" value={p.cliente} required />
		</label>
		<label class="block">
			<span class="mb-1 block">Correo del contacto</span>
			<input
				class="w-full rounded-md border px-3 py-2"
				type="email"
				name="correo_contacto"
				value={p.correo_contacto}
				required
			/>
		</label>
		<label class="block">
			<span class="mb-1 block">Dirección</span>
			<input class="w-full rounded-md border px-3 py-2" name="direccion" value={p.direccion} required />
		</label>
		<div class="grid grid-cols-2 gap-2">
			<label class="block">
				<span class="mb-1 block">Latitud</span>
				<input
					class="w-full rounded-md border px-3 py-2"
					name="latitud"
					type="number"
					step="any"
					bind:value={latitud}
					required
				/>
			</label>
			<label class="block">
				<span class="mb-1 block">Longitud</span>
				<input
					class="w-full rounded-md border px-3 py-2"
					name="longitud"
					type="number"
					step="any"
					bind:value={longitud}
					required
				/>
			</label>
		</div>
		<div class="flex flex-wrap gap-2 pt-1">
			<button class="rounded-md bg-[var(--brand)] px-4 py-2 text-white" type="submit">
				Guardar ubicación
			</button>
			<button
				class="rounded-md border border-slate-300 px-4 py-2"
				type="submit"
				name="reubicar"
				value="1"
			>
				Reubicar con Nominatim
			</button>
		</div>
	</form>

	<div>
		<MapaPlanta bind:lat={latitud} bind:lng={longitud} radio={p.geocerca_metros} editable={true} height="360px" />
	</div>
</div>

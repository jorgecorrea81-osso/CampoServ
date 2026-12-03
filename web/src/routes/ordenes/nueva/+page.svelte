<script lang="ts">
	let { data, form } = $props();
</script>

<div class="mb-6">
	<h1 class="text-2xl font-semibold text-[var(--brand)]">Nueva orden</h1>
	<p class="text-sm text-slate-600">
		Al guardar se consulta Open-Meteo (clima) y Nager.Date (feriado en México, HU-17). El pronóstico
		solo cubre ~16 días.
	</p>
</div>

<form method="POST" class="max-w-xl space-y-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm text-sm">
	{#if form?.message}
		<p class="rounded-md bg-red-50 px-3 py-2 text-red-700">{form.message}</p>
	{/if}

	<label class="block">
		<span class="mb-1 block">Planta</span>
		<select class="w-full rounded-md border px-3 py-2" name="planta_id" required>
			<option value="">Selecciona…</option>
			{#each data.plantas as p}
				<option value={p.id}>{p.nombre}</option>
			{/each}
		</select>
	</label>

	<label class="block">
		<span class="mb-1 block">Técnico</span>
		<select class="w-full rounded-md border px-3 py-2" name="tecnico_id" required>
			<option value="">Selecciona…</option>
			{#each data.tecnicos as t}
				<option value={t.id}>{t.nombre}</option>
			{/each}
		</select>
	</label>

	<label class="block">
		<span class="mb-1 block">Fecha programada</span>
		<input class="w-full rounded-md border px-3 py-2" type="date" name="fecha_programada" required />
	</label>

	<label class="block">
		<span class="mb-1 block">Descripción del trabajo</span>
		<textarea class="w-full rounded-md border px-3 py-2" name="descripcion" rows="4" required></textarea>
	</label>

	<button class="rounded-md bg-[var(--brand)] px-4 py-2.5 font-medium text-white" type="submit">
		Crear orden
	</button>
</form>

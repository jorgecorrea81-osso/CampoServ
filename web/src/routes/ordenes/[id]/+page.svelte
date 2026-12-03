<script lang="ts">
	let { data, form } = $props();
	const o = $derived(data.orden);

	function fmtDt(iso: string | null) {
		if (!iso) return '—';
		return new Date(iso).toLocaleString('es-MX', { timeZone: 'America/Chihuahua' });
	}
</script>

<div class="mb-4">
	<a href="/" class="text-sm text-slate-500 hover:text-[var(--brand)]">← Tablero</a>
	<h1 class="mt-2 text-2xl font-semibold text-[var(--brand)]">{o.folio}</h1>
	<span class={`mt-1 inline-flex rounded-full px-2 py-0.5 text-xs font-semibold estado-${o.estado}`}>
		{o.estado}
	</span>
</div>

{#if data.alerta}
	<p class="mb-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-900">{data.alerta}</p>
{/if}

{#if form?.message}
	<p class="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{form.message}</p>
{/if}
{#if form?.success}
	<p class="mb-4 rounded-md bg-green-50 px-3 py-2 text-sm text-green-700">Reporte enviado al cliente.</p>
{/if}

<div class="grid gap-4 lg:grid-cols-2">
	<section class="space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
		{#if o.estado === 'ASIGNADA'}
			<h2 class="font-medium">Editar orden</h2>
			<form method="POST" action="?/editar" class="space-y-3">
				<label class="block">
					<span class="mb-1 block text-slate-600">Planta</span>
					<select class="w-full rounded-md border px-3 py-2" name="planta_id" required>
						{#each data.plantas as p}
							<option value={p.id} selected={p.id === o.planta_id}>{p.nombre}</option>
						{/each}
					</select>
				</label>
				<label class="block">
					<span class="mb-1 block text-slate-600">Técnico</span>
					<select class="w-full rounded-md border px-3 py-2" name="tecnico_id" required>
						{#each data.tecnicos as t}
							<option value={t.id} selected={t.id === o.tecnico_id}>{t.nombre}</option>
						{/each}
					</select>
				</label>
				<label class="block">
					<span class="mb-1 block text-slate-600">Fecha programada</span>
					<input
						class="w-full rounded-md border px-3 py-2"
						type="date"
						name="fecha_programada"
						value={o.fecha_programada}
						required
					/>
				</label>
				<label class="block">
					<span class="mb-1 block text-slate-600">Descripción</span>
					<textarea class="w-full rounded-md border px-3 py-2" name="descripcion" rows="3" required
						>{o.descripcion}</textarea
					>
				</label>
				<button class="rounded-md bg-[var(--brand)] px-4 py-2 text-white" type="submit">
					Guardar cambios
				</button>
			</form>

			<form method="POST" action="?/cancelar" class="mt-4 space-y-2 border-t border-slate-100 pt-4">
				<h2 class="font-medium text-slate-800">Cancelar orden (HU-18)</h2>
				<label class="block">
					<span class="mb-1 block text-slate-600">Motivo</span>
					<textarea
						class="w-full rounded-md border px-3 py-2"
						name="motivo_cancelacion"
						rows="2"
						required
						placeholder="Ej. cliente reprogramó la visita"
					></textarea>
				</label>
				<button class="rounded-md border border-slate-300 px-4 py-2 text-slate-700 hover:bg-slate-50" type="submit">
					Cancelar orden
				</button>
			</form>
		{:else}
			<p><span class="text-slate-500">Planta:</span> {o.planta?.nombre}</p>
			<p><span class="text-slate-500">Cliente:</span> {o.planta?.cliente}</p>
			<p><span class="text-slate-500">Técnico:</span> {o.tecnico?.nombre}</p>
			<p><span class="text-slate-500">Fecha:</span> {o.fecha_programada}</p>
			<p><span class="text-slate-500">Descripción:</span> {o.descripcion}</p>
		{/if}
		<p><span class="text-slate-500">Llegada:</span> {fmtDt(o.llegada_at)}</p>
		<p><span class="text-slate-500">Cierre:</span> {fmtDt(o.cierre_at)}</p>
		<p><span class="text-slate-500">Notas:</span> {o.notas ?? '—'}</p>
		{#if o.estado === 'CANCELADA'}
			<p><span class="text-slate-500">Motivo cancelación:</span> {o.motivo_cancelacion ?? '—'}</p>
		{/if}
	</section>

	<section class="space-y-2 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm">
		<h2 class="font-medium">Clima</h2>
		{#if o.clima_disponible}
			<p>Máx: {o.clima_temp_max} °C · Mín: {o.clima_temp_min} °C</p>
			<p>Prob. lluvia: {o.clima_prob_lluvia} %</p>
		{:else}
			<p class="text-slate-500">Pronóstico no disponible</p>
		{/if}
		<form method="POST" action="?/actualizar_clima" class="pt-2">
			<button class="rounded-md border border-slate-300 px-3 py-1.5 text-sm" type="submit">
				Actualizar clima
			</button>
		</form>

		<h2 class="mt-4 font-medium">Reporte al cliente</h2>
		{#if o.reporte_enviado_at}
			<p class="text-green-700">Enviado: {fmtDt(o.reporte_enviado_at)}</p>
		{:else}
			<p class="text-slate-500">Aún no enviado</p>
		{/if}
		{#if o.estado === 'COMPLETADA'}
			<form method="POST" action="?/enviar_reporte">
				<button class="mt-2 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-white" type="submit">
					Enviar reporte al cliente
				</button>
			</form>
		{/if}
	</section>
</div>

<section class="mt-6">
	<h2 class="mb-3 font-medium">Evidencias</h2>
	<div class="grid gap-3 sm:grid-cols-2">
		{#each o.evidencias ?? [] as ev}
			<figure class="rounded-lg border border-slate-200 bg-white p-2 shadow-sm">
				{#if ev.url}
					<img src={ev.url} alt={ev.etiqueta} class="h-48 w-full rounded object-cover" />
				{/if}
				<figcaption class="mt-1 text-sm text-slate-600">{ev.etiqueta}</figcaption>
			</figure>
		{:else}
			<p class="text-sm text-slate-500">Sin fotos todavía.</p>
		{/each}
	</div>
</section>

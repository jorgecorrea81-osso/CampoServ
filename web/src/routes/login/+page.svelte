<script lang="ts">
	let { form, data } = $props();
</script>

<div class="mx-auto mt-16 max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
	<h1 class="text-2xl font-semibold text-[var(--brand)]">CampoServ</h1>
	<p class="mt-1 text-sm text-slate-600">Panel de coordinación — inicia sesión</p>

	{#if data.error === 'rol'}
		<p class="mt-4 rounded-md bg-amber-50 px-3 py-2 text-sm text-amber-800">
			Tu cuenta no es de coordinador. Usa la app Android si eres técnico.
		</p>
	{/if}

	{#if form?.message}
		<p class="mt-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{form.message}</p>
	{/if}

	<form method="POST" class="mt-6 space-y-4">
		<label class="block text-sm">
			<span class="mb-1 block text-slate-700">Correo</span>
			<input
				class="w-full rounded-md border border-slate-300 px-3 py-2"
				type="email"
				name="email"
				value={form?.email ?? ''}
				required
				autocomplete="username"
			/>
		</label>
		<label class="block text-sm">
			<span class="mb-1 block text-slate-700">Contraseña</span>
			<input
				class="w-full rounded-md border border-slate-300 px-3 py-2"
				type="password"
				name="password"
				required
				autocomplete="current-password"
			/>
		</label>
		<button
			class="w-full rounded-md bg-[var(--brand)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[#0c3d49]"
			type="submit"
		>
			Entrar
		</button>
	</form>
</div>

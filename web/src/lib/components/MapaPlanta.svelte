<script lang="ts">
	import { onDestroy, onMount } from 'svelte';

	let {
		lat = $bindable(),
		lng = $bindable(),
		radio = 150,
		height = '280px',
		editable = false
	}: {
		lat: number;
		lng: number;
		radio?: number;
		height?: string;
		editable?: boolean;
	} = $props();

	let mapEl: HTMLDivElement | undefined = $state();
	let map: import('leaflet').Map | undefined;
	let circle: import('leaflet').Circle | undefined;
	let marker: import('leaflet').Marker | undefined;
	let Lref: typeof import('leaflet') | undefined;

	onMount(async () => {
		const L = await import('leaflet');
		Lref = L;
		// @ts-expect-error leaflet icon path quirk
		delete L.Icon.Default.prototype._getIconUrl;
		L.Icon.Default.mergeOptions({
			iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
			iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
			shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png'
		});

		if (!mapEl) return;
		map = L.map(mapEl).setView([lat, lng], 16);
		L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
			attribution: '&copy; OpenStreetMap'
		}).addTo(map);
		marker = L.marker([lat, lng], { draggable: editable }).addTo(map);
		circle = L.circle([lat, lng], {
			radius: radio,
			color: '#0f4c5c',
			fillColor: '#0f4c5c',
			fillOpacity: 0.15
		}).addTo(map);

		if (editable) {
			marker.on('dragend', () => {
				const pos = marker!.getLatLng();
				lat = Number(pos.lat.toFixed(6));
				lng = Number(pos.lng.toFixed(6));
				circle?.setLatLng(pos);
			});
			map.on('click', (e: { latlng: { lat: number; lng: number } }) => {
				lat = Number(e.latlng.lat.toFixed(6));
				lng = Number(e.latlng.lng.toFixed(6));
				marker?.setLatLng([lat, lng]);
				circle?.setLatLng([lat, lng]);
			});
		}
	});

	$effect(() => {
		if (!map || !marker || !circle) return;
		marker.setLatLng([lat, lng]);
		circle.setLatLng([lat, lng]);
		circle.setRadius(radio);
		map.setView([lat, lng], map.getZoom());
	});

	onDestroy(() => {
		map?.remove();
	});
</script>

<div bind:this={mapEl} class="w-full overflow-hidden rounded-lg border border-slate-200" style={`height:${height}`}></div>
<p class="mt-1 text-xs text-slate-500">
	© OpenStreetMap
	{#if editable}
		· Arrastra el marcador o haz clic en el mapa para corregir la ubicación
	{/if}
</p>

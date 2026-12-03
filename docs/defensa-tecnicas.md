# Defensa técnica: RLS, Realtime y geocerca

Explicación escrita para la revisión oral / bitácora. Código de referencia en el monorepo.

---

## 1. Políticas RLS (Row Level Security)

**Qué problema resuelve.**  
Un técnico no debe poder leer ni modificar órdenes de otro aunque manipule la URL o las peticiones al API de Supabase. La regla vive en PostgreSQL, no solo en la UI.

**Dónde está.**  
`supabase/migrations/20261130000001_init.sql`

**Cómo funciona.**

1. Cada usuario autenticado tiene un perfil en `perfiles` con `rol` (`coordinador` | `tecnico`).
2. Funciones `security definer` leen el rol del `auth.uid()` actual:
   - `es_coordinador()`
   - `es_tecnico()`
3. Políticas relevantes sobre `ordenes`:
   - **Coordinador:** `ordenes_coord_all` → SELECT/INSERT/UPDATE/DELETE de todas las órdenes.
   - **Técnico lectura:** `ordenes_tecnico_select` → solo filas con `tecnico_id = auth.uid()`.
   - **Técnico update:** `ordenes_tecnico_update` → mismo filtro en `USING` y `WITH CHECK` (no puede reasignarse la orden a otro).
4. Sobre `plantas`, el técnico solo ve plantas ligadas a sus órdenes.
5. Sobre `evidencias`, el técnico solo inserta si la orden es suya y está en `EN_SITIO`; el storage exige carpeta `{uid}/...`.

**Qué decir en la defensa.**  
“Aunque ocultemos botones en Flutter, PostgREST aplica RLS. Si Miguel pide la orden de Ana, Postgres devuelve cero filas.”

**Cómo probarlo.**  
Script documentado en `supabase/tests/rls_smoke.md` y prueba automatizable con tokens de ambos técnicos.

---

## 2. Tablero en tiempo real (HU-11)

**Qué problema resuelve.**  
La coordinadora no debe recargar el navegador para ver EN_SITIO o COMPLETADA.

**Dónde está.**

- Publicación: al final de la migración  
  `alter publication supabase_realtime add table public.ordenes;`
- Cliente web: `web/src/routes/+page.svelte`  
  canal `tablero-ordenes` con `.on('postgres_changes', { event: '*', schema: 'public', table: 'ordenes' }, ...)`.

**Cómo funciona.**

1. El técnico hace UPDATE de `ordenes` desde la app (check-in o cierre).
2. Supabase Realtime (WebSocket) emite el cambio a suscriptores.
3. El panel actualiza el estado en memoria y pinta el color sin `location.reload()`.

**Qué no es.**  
No es polling cada N segundos. En la app basta pull-to-refresh (HU-07); el realtime obligatorio es del tablero web.

**Qué decir en la defensa.**  
“Usamos postgres_changes sobre `ordenes`. El requisito pide ≤ 5 s; en la práctica es casi inmediato si hay red.”

---

## 3. Geocerca de 150 m (HU-08)

**Qué problema resuelve.**  
Dejar prueba de que el técnico estuvo en la planta: el check-in solo es válido cerca del punto guardado.

**Dónde está.**  
`mobile/lib/main.dart` → `_actualizarDistancia` y `_checkIn`.

**Cómo funciona.**

1. La planta guarda `latitud`, `longitud` y `geocerca_metros` (default 150).
2. La app pide permiso de GPS y calcula distancia con `Geolocator.distanceBetween` (Haversine).
3. Muestra la distancia en metros.
4. El botón “Registrar llegada” solo tiene sentido si `distancia <= 150`.
5. Al confirmar: estado → `EN_SITIO`, se guardan `llegada_at`, `llegada_lat`, `llegada_lng`.

**Prueba unitaria.**  
`mobile/test/geocerca_test.dart` y `web/src/lib/geocerca.ts` (misma regla en metros).

**Qué decir en la defensa.**  
“La geocerca no es un polígono: es un círculo de radio fijo. Si estás a 151 m, el update no se envía. Para la demo se puede mover una planta de prueba al lugar del examen.”

**Límite consciente.**  
La validación fuerte de distancia está en el cliente (GPS del teléfono). El backend confía en las coordenadas que envía el técnico autenticado; el valor de negocio del MVP es la evidencia + RLS (solo su orden).

---

## 4. Relación con el correo (contexto)

El reporte (HU-10) **no** usa RLS del cliente: sale de una acción de servidor SvelteKit con Resend (`enviar_reporte` en `ordenes/[id]/+page.server.ts`), usando la sesión del coordinador y secretos solo en Vercel.

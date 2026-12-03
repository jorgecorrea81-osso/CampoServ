# Matriz de trazabilidad: requisito → implementación → evidencia

Fuente: [`requerimientos.md`](requerimientos.md).  
Repo público: https://github.com/jorgecorrea81-osso/CampoServ  
Panel: https://camposerv-sinsa.vercel.app/

## Obligatorias

| ID | Requisito | Implementación | Evidencia |
|---|---|---|---|
| HU-01 | Deploy automático HTTPS | Vercel ↔ `main` | https://camposerv-sinsa.vercel.app/ |
| HU-02 | APK en Releases → prod | GitHub Release `v1.0.0` | https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0 · APK contiene `sumbrduacqqgipftztqj.supabase.co` |
| HU-03 | Login + roles + RLS | `web/.../login`, `mobile/lib/main.dart`, migración RLS | [01-login-web.png](demo/01-login-web.png) · [rls-test-log.md](demo/rls-test-log.md) · `node scripts/test-rls.mjs` |
| HU-04 | Plantas + Nominatim + geocerca | `routes/plantas/`, `nominatim.ts`, `MapaPlanta.svelte` | [03-planta-mapa.png](demo/03-planta-mapa.png) |
| HU-05 | Orden + Open-Meteo | `ordenes/nueva/`, `openmeteo.ts` | Crear orden en panel; clima en detalle |
| HU-06 | Tablero + detalle | `+page.svelte`, `ordenes/[id]/` | [02-tablero-web.png](demo/02-tablero-web.png) · [06-detalle-completada.png](demo/06-detalle-completada.png) |
| HU-07 | Mis órdenes | `OrdenesPage` | [04-app-ordenes.jpg](demo/04-app-ordenes.jpg) |
| HU-08 | Check-in ≤ 150 m | `_checkIn` + Geolocator | [05-checkin-fuera.jpg](demo/05-checkin-fuera.jpg) · [05-checkin.jpg](demo/05-checkin.jpg) · tests geocerca |
| HU-09 | Fotos + cierre | cámara + Storage | [05b-fotos-cierre.jpg](demo/05b-fotos-cierre.jpg) · [05c-cerrar-orden.jpg](demo/05c-cerrar-orden.jpg) · [06-detalle-completada.png](demo/06-detalle-completada.png) |
| HU-10 | Correo servidor | `enviar_reporte` + Resend | [07-correo.jpg](demo/07-correo.jpg) · [resend-evidencia.md](demo/resend-evidencia.md) |
| HU-11 | Realtime tablero | publication + channel | [defensa-tecnicas.md](defensa-tecnicas.md) · [02-tablero-web.png](demo/02-tablero-web.png) |

## Opcionales implementadas

| ID | Implementación | Evidencia |
|---|---|---|
| HU-17 | `web/src/lib/apis/nager.ts` al crear orden | Alerta en query `?alerta=` si la fecha es feriado MX |
| HU-18 | Acción `cancelar` en detalle web | Formulario motivo; estado `CANCELADA`; sale de la app (filtro ASIGNADA/EN_SITIO) |
| HU-19 | Botón “Cómo llegar” + `url_launcher` | `mobile/lib/main.dart` → Google Maps directions |

## No implementadas / fuera de alcance

| Tema | Nota |
|---|---|
| HU-12, 13, 14, 15, 16 | Opcionales no hechas |
| Offline / iOS / admin UI | Fuera de alcance §3.3 |

## Pruebas

| Prueba | Comando / archivo | Resultado |
|---|---|---|
| Geocerca TS | `cd web && npm run test:geocerca` | OK |
| Geocerca Flutter | `flutter test test/geocerca_test.dart` | (local) |
| RLS integración | `node scripts/test-rls.mjs` | PASS — [log](demo/rls-test-log.md) |
| RLS SQL | `supabase/tests/rls_policies.sql` | Lista políticas |

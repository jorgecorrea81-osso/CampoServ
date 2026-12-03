# Matriz de trazabilidad: requisito → implementación → evidencia

Fuente funcional: [`requerimientos.md`](requerimientos.md).  
Producción: https://web-six-omega-2iwnlnztpr.vercel.app/  
APK: [Release v1.0.0](https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0)

## Alcance MVP (qué sí / qué no)

| Tema | ¿Lo pide el MVP? | Estado en CampoServ |
|---|---|---|
| HU-01 … HU-11 | Sí, obligatorias | Implementadas |
| Modo sin conexión / sync offline | **No** — fuera de alcance (§3.3) | No aplica; con red la app usa pull-to-refresh |
| iOS | No | No |
| Admin de usuarios en UI | No (roles en BD) | Correcto |
| HU-12…19 (mapa app, firma, live GPS, push, feriados, cancelar, etc.) | Opcional / extra | No implementadas |

**Reparto de plataformas (obligatorio):**

| Capa | Historias |
|---|---|
| Infra | HU-01 (web deploy), HU-02 (APK) |
| Web + móvil | HU-03 (login/roles) |
| Solo web (coordinadora) | HU-04, HU-05, HU-06, HU-10, HU-11 |
| Solo móvil (técnico) | HU-07, HU-08, HU-09 |

No faltan funciones móviles ni de coordinadora **obligatorias**. La sincronización pedida es: lista al deslizar (app) + Realtime en tablero (web), no cola offline.

---

## Matriz HU → código → evidencia

| ID | Requisito (resumen) | Implementación | Evidencia |
|---|---|---|---|
| HU-01 | Push a `main` despliega panel HTTPS | Proyecto Vercel conectado al repo; redeploy automático | URL viva + sección “Despliegue real” del README |
| HU-02 | APK en GitHub Releases → prod | Release `v1.0.0` / `app-release_085109.apk` | Strings del APK contienen `https://sumbrduacqqgipftztqj.supabase.co` |
| HU-03 | Login + roles; RLS | `web/.../login`, `mobile/lib/main.dart`, migración RLS | Credenciales demo; `supabase/tests/rls_smoke.md` |
| HU-04 | Plantas + Nominatim + mapa/geocerca | `web/src/routes/plantas/`, `nominatim.ts`, `MapaPlanta.svelte` | Captura tablero/plantas en `docs/demo/` |
| HU-05 | Orden + Open-Meteo | `ordenes/nueva/`, `openmeteo.ts` | Crear orden en prod con clima o “no disponible” |
| HU-06 | Tablero + detalle | `+page.svelte`, `ordenes/[id]/` | Captura tablero |
| HU-07 | Mis órdenes | `OrdenesPage` en `main.dart` | APK + login técnico |
| HU-08 | Check-in ≤ 150 m | `_checkIn` + Geolocator | Tests `geocerca_test.dart` / `geocerca.test.ts` |
| HU-09 | Fotos Antes/Después + cierre | cámara + Storage + update COMPLETADA | Flujo en APK; detalle web con fotos |
| HU-10 | Correo Resend desde servidor | `enviar_reporte` en `+page.server.ts` | `docs/demo/resend-evidencia.md` + bitácora (correo a Outlook) |
| HU-11 | Tablero Realtime | publication `ordenes` + channel en `+page.svelte` | `docs/defensa-tecnicas.md` |

## APIs E1–E3

| ID | Servicio | Archivo | Evidencia |
|---|---|---|---|
| E1 | Nominatim | `web/src/lib/apis/nominatim.ts` | Botón Ubicar en plantas |
| E2 | Open-Meteo | `web/src/lib/apis/openmeteo.ts` | Clima al crear/editar orden |
| E3 | OSM tiles | `MapaPlanta.svelte` | Mapa con atribución OSM |

## Pruebas automatizadas / checklist

| Prueba | Comando / archivo |
|---|---|
| Geocerca (TS) | `cd web && npm run test:geocerca` |
| Geocerca (Flutter) | `cd mobile && flutter test test/geocerca_test.dart` |
| RLS (manual) | `supabase/tests/rls_smoke.md` |
| Tipado web | `cd web && npm run check` |

## Defensa escrita

Ver [`defensa-tecnicas.md`](defensa-tecnicas.md) (RLS, Realtime, geocerca).

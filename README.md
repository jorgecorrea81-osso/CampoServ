# CampoServ v1.0

Sistema de gestión de servicio técnico en campo para **Servicios Industriales del Norte (SINSA)**.  
Panel web (coordinación) + app Android (técnicos) sobre el mismo backend Supabase.

| Documento | Enlace |
|---|---|
| Requerimientos | [`docs/requerimientos.md`](docs/requerimientos.md) |
| Matriz de trazabilidad (requisito → código → evidencia) | [`docs/trazabilidad.md`](docs/trazabilidad.md) |
| Defensa: RLS, Realtime y geocerca | [`docs/defensa-tecnicas.md`](docs/defensa-tecnicas.md) |
| Bitácora de desarrollo con IA | [`docs/bitacora-ia.md`](docs/bitacora-ia.md) |
| Evidencia Resend | [`docs/demo/resend-evidencia.md`](docs/demo/resend-evidencia.md) |
| Capturas | [`docs/demo/`](docs/demo/) |

**Repositorio:** https://github.com/jorgecorrea81-osso/CampoServ  
> Debe estar **público** (o con acceso al profesor) para revisar README, Release y APK.

---

## 1. Despliegue real (producción)

El panel **ya está desplegado** en Vercel (no es un paso pendiente). Cada push a `main` lo redepliega (HU-01).

| Entregable | URL / dato |
|---|---|
| Panel web (HTTPS) | https://web-six-omega-2iwnlnztpr.vercel.app/ |
| Release Android (HU-02) | https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0 |
| APK directo | https://github.com/jorgecorrea81-osso/CampoServ/releases/download/v1.0.0/app-release_085109.apk |
| Backend Supabase | `https://sumbrduacqqgipftztqj.supabase.co` |

### Variables configuradas en Vercel (producción)

| Variable | ¿Configurada? | Uso |
|---|---|---|
| `PUBLIC_SUPABASE_URL` | Sí | Cliente y servidor |
| `PUBLIC_SUPABASE_ANON_KEY` | Sí | Cliente y servidor |
| `RESEND_API_KEY` | Sí | Solo servidor (HU-10) |
| `REPORT_FROM_EMAIL` | Sí → `onboarding@resend.dev` | Remitente capa free (sin dominio propio) |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo scripts locales / opcional | Nunca en el navegador ni en el APK |

### APK apunta a producción

El binario publicado `app-release_085109.apk` contiene la URL  
`https://sumbrduacqqgipftztqj.supabase.co` (verificado en el archivo).  
Se construyó con `--dart-define=SUPABASE_URL=...` y `SUPABASE_ANON_KEY=...` del mismo proyecto.  
En el código, el default de `SUPABASE_URL` en `mobile/lib/main.dart` es esa URL de producción.

---

## 2. Credenciales de demostración

Sirven para probar el sistema **publicado** (Vercel + APK) sin crear un proyecto Supabase nuevo.

| Correo | Rol | Dónde probar | Contraseña |
|---|---|---|---|
| `coord@sinsa.demo` | Coordinador | Panel web | `Demo1234!` |
| `miguel@sinsa.demo` | Técnico | App Android | `Demo1234!` |
| `ana@sinsa.demo` | Técnico | App Android | `Demo1234!` |

---

## 3. App móvil: instalación

No hay Expo ni tiendas. Evidencia = APK en GitHub Releases.

1. Abre el [Release v1.0.0](https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0).
2. Descarga `app-release_085109.apk`.
3. Permite instalación desde orígenes desconocidos e instala.
4. Entra con `miguel@sinsa.demo` / `Demo1234!` (o Ana).
5. Acepta ubicación y cámara.

---

## 4. Alcance frente al documento de requerimientos

### Historias obligatorias — estado coherente

| ID | Historia | Estado | Plataforma |
|---|---|---|---|
| HU-01 | Despliegue web automático | **Hecho** (Vercel en prod) | Infra |
| HU-02 | APK en Releases | **Hecho** (Release v1.0.0) | Infra |
| HU-03 | Login y roles + RLS | **Hecho** | Web + móvil |
| HU-04 | Plantas + Nominatim + geocerca | **Hecho** | Web |
| HU-05 | Orden + Open-Meteo | **Hecho** | Web |
| HU-06 | Tablero y detalle | **Hecho** | Web |
| HU-07 | Mis órdenes | **Hecho** | Móvil |
| HU-08 | Check-in 150 m | **Hecho** | Móvil |
| HU-09 | Fotos y cierre | **Hecho** | Móvil |
| HU-10 | Reporte Resend | **Hecho** (servidor) | Web |
| HU-11 | Tablero Realtime | **Hecho** | Web |
| HU-12…19 | Opcionales | No implementadas | — |

Matriz detallada con archivos y evidencia: [`docs/trazabilidad.md`](docs/trazabilidad.md).

### ¿Faltan sync offline u otras funciones?

| Tema | ¿Lo exige el MVP? | Conclusión |
|---|---|---|
| Modo sin conexión | **No** — §3.3 fuera de alcance | No falta |
| Sync / lista app | Solo pull-to-refresh (HU-07) | Cubierto |
| Tiempo real | Tablero web (HU-11), no la app | Cubierto |
| Funciones coordinadora | HU-04, 05, 06, 10, 11 | Cubiertas |
| Funciones técnico | HU-07, 08, 09 (+ login HU-03) | Cubiertas |

---

## 5. Arquitectura y monorepo

```
[ Coordinadora ] → Panel web (SvelteKit) ─┐
                                          ├→ Supabase (Auth, PostgreSQL+RLS, Storage, Realtime)
[ Técnico ]      → App Android (Flutter) ─┘
                                          ├→ Nominatim / Open-Meteo / OSM
                                          └→ Resend (solo servidor)
```

```
/web                 Panel SvelteKit + acciones servidor (correo)
/mobile              App Flutter Android
/supabase            Migraciones SQL, RLS, tests RLS
/docs                Requerimientos, trazabilidad, defensa, capturas
/scripts             Seeds demo
/.github/workflows   CI web / build APK
```

### Stack

| Capa | Tecnología |
|---|---|
| Web | SvelteKit + Tailwind + Leaflet |
| Backend | Supabase |
| Móvil | Flutter (APK) |
| Correo | Resend |
| Hosting | Vercel (despliegue real) |

---

## 6. Variables de entorno (local)

Plantilla: [`.env.example`](.env.example).

| Variable | Dónde |
|---|---|
| `PUBLIC_SUPABASE_URL` | `web/.env.local` |
| `PUBLIC_SUPABASE_ANON_KEY` | `web/.env.local` |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo scripts / servidor |
| `RESEND_API_KEY` | Servidor / Vercel |
| `REPORT_FROM_EMAIL` | Servidor / Vercel (`onboarding@resend.dev` en free) |

Móvil (al compilar): `--dart-define=SUPABASE_URL=...` y `SUPABASE_ANON_KEY=...`.

---

## 7. Ejecución local

```bash
# Web
cd web && cp ../.env.example .env.local   # completar valores
npm install && npm run dev

# Móvil
cd mobile && flutter pub get
flutter run --dart-define=SUPABASE_URL=https://sumbrduacqqgipftztqj.supabase.co \
  --dart-define=SUPABASE_ANON_KEY=<anon_key>
```

Migración: `supabase/migrations/20261130000001_init.sql`.

---

## 8. Pruebas

| Tipo | Cómo |
|---|---|
| Geocerca (unitaria TS) | `cd web && npm run test:geocerca` |
| Geocerca (Flutter) | `cd mobile && flutter test test/geocerca_test.dart` |
| RLS (checklist) | [`supabase/tests/rls_smoke.md`](supabase/tests/rls_smoke.md) |
| Tipado web | `cd web && npm run check` |
| Resend en prod | Orden COMPLETADA OS-01001 ya tiene `reporte_enviado_at`; ver [`docs/demo/resend-evidencia.md`](docs/demo/resend-evidencia.md) |

---

## 9. Evidencias visuales

| Archivo | Contenido |
|---|---|
| [`docs/demo/01-login-web.png`](docs/demo/01-login-web.png) | Login producción |
| [`docs/demo/02-tablero-web.png`](docs/demo/02-tablero-web.png) | Tablero realtime |
| [`docs/demo/03-planta-mapa.png`](docs/demo/03-planta-mapa.png) | Mapa + geocerca |
| [`docs/demo/06-detalle-completada.png`](docs/demo/06-detalle-completada.png) | Orden COMPLETADA + reporte |

> **Video demo (≤ 5 min):** _(pegar URL de Drive/YouTube aquí)_  
> Guion: escenario 10.2 de `docs/requerimientos.md` (web + celular).

---

## 10. Defensa técnica (resumen)

Texto completo: [`docs/defensa-tecnicas.md`](docs/defensa-tecnicas.md).

- **RLS:** políticas en Postgres; el técnico solo ve `ordenes` con `tecnico_id = auth.uid()`.
- **Realtime:** `ordenes` en la publication de Supabase; el tablero se suscribe a `postgres_changes` sin recargar.
- **Geocerca:** `Geolocator.distanceBetween` ≤ 150 m antes de pasar a `EN_SITIO`.

---

## 11. Seguridad e historial

- Sin `service_role` en cliente/APK.
- Secretos solo en Vercel / `.env.local` (gitignored).
- Commits en `main`: https://github.com/jorgecorrea81-osso/CampoServ/commits/main

# CampoServ v1.0

Sistema de gestión de servicio técnico en campo para **Servicios Industriales del Norte (SINSA)**.  
Panel web (coordinación) + app Android (técnicos) sobre el mismo backend Supabase.

Documento de requerimientos: [`docs/requerimientos.md`](docs/requerimientos.md)

## Producción

| Entregable | URL / ubicación |
|---|---|
| Panel web (Vercel) | https://web-six-omega-2iwnlnztpr.vercel.app/ |
| Release Android (HU-02) | https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0 |
| Descarga directa del APK | https://github.com/jorgecorrea81-osso/CampoServ/releases/download/v1.0.0/app-release_085109.apk |
| Backend | Supabase (mismo proyecto para web y app) |

Cada push a `main` redepliega el panel automáticamente (HU-01). El APK apunta al backend de producción.

## Arquitectura

```
[ Coordinadora ] → Panel web (SvelteKit) ─┐
                                          ├→ Supabase (Auth, PostgreSQL+RLS, Storage, Realtime)
[ Técnico ]      → App Android (Flutter) ─┘
                                          ├→ Nominatim / Open-Meteo / OSM tiles
                                          └→ Resend (reporte por correo, solo servidor)
```

## Stack

| Capa | Tecnología |
|---|---|
| Web | SvelteKit + Tailwind CSS + Leaflet |
| Backend | Supabase (PostgreSQL, Auth, Storage, Realtime) |
| Móvil | Flutter (Android) |
| Correo | Resend (capa gratuita) |
| Hosting web | Vercel (recomendado) — CI en push a `main` |

## Estructura del monorepo

```
/web          Panel SvelteKit
/mobile       App Flutter
/supabase     Migraciones SQL + seed
/docs         Requerimientos
```

## Configuración rápida

### 1. Supabase

1. Crea un proyecto gratuito en [supabase.com](https://supabase.com) (sin tarjeta).
2. En SQL Editor, ejecuta `supabase/migrations/20261130000001_init.sql`.
3. Crea 3 usuarios en Authentication (1 coordinador, 2 técnicos).
4. Inserta sus perfiles:

```sql
insert into public.perfiles (id, nombre, correo, rol) values
  ('UUID_COORD', 'Laura Méndez', 'coord@sinsa.demo', 'coordinador'),
  ('UUID_TEC1', 'Miguel Torres', 'miguel@sinsa.demo', 'tecnico'),
  ('UUID_TEC2', 'Ana Ruiz', 'ana@sinsa.demo', 'tecnico');
```

5. Opcional: adapta y ejecuta `supabase/seed.sql` (plantas de Chihuahua).

### 2. Panel web

```bash
cd web
cp .env.example .env.local
# llena PUBLIC_SUPABASE_URL, PUBLIC_SUPABASE_ANON_KEY, RESEND_API_KEY
npm install
npm run dev
```

Variables en Vercel (producción): las mismas, más `RESEND_API_KEY` y `REPORT_FROM_EMAIL`.

### 3. App Android

```bash
cd mobile
flutter create . --platforms=android   # genera carpeta android si falta
flutter pub get
flutter run --dart-define=SUPABASE_URL=https://xxx.supabase.co --dart-define=SUPABASE_ANON_KEY=eyJ...
```

Permisos necesarios en `AndroidManifest.xml`: `INTERNET`, `ACCESS_FINE_LOCATION`, `CAMERA`.

APK de release:

```bash
flutter build apk --release \
  --dart-define=SUPABASE_URL=https://xxx.supabase.co \
  --dart-define=SUPABASE_ANON_KEY=eyJ...
```

Publicar el APK en GitHub Releases (HU-02).

## Historias MVP implementadas en código base

| ID | Historia | Estado en repo |
|---|---|---|
| HU-03 | Login y roles | Web + móvil |
| HU-04 | Plantas + Nominatim + mapa/geocerca | Web |
| HU-05 | Orden con clima Open-Meteo | Web |
| HU-06 | Tablero y detalle | Web |
| HU-07 | Mis órdenes | Móvil |
| HU-08 | Check-in geocerca 150 m | Móvil |
| HU-09 | Fotos Antes/Después y cierre | Móvil |
| HU-10 | Reporte por correo (Resend) | Web (servidor) |
| HU-11 | Tablero realtime | Web |
| HU-01 / HU-02 | Deploy web / APK | Requiere conectar Vercel + publicar Release |

## Seguridad

- RLS: el técnico solo lee/actualiza sus propias órdenes.
- Sin `service_role` en el cliente ni en el APK.
- Secretos solo en variables de entorno del hosting.

## Bitácora / defensa

El estudiante debe poder explicar: políticas RLS, suscripción Realtime, geocerca, y el envío de correo desde el servidor.

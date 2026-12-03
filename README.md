# CampoServ v1.0

Sistema de gestión de servicio técnico en campo para **Servicios Industriales del Norte (SINSA)**.  
Panel web (coordinación) + app Android (técnicos) · mismo backend Supabase.

| Documento | Enlace |
|---|---|
| Requerimientos | [`docs/requerimientos.md`](docs/requerimientos.md) |
| Trazabilidad requisito → código → evidencia | [`docs/trazabilidad.md`](docs/trazabilidad.md) |
| Defensa RLS / Realtime / geocerca | [`docs/defensa-tecnicas.md`](docs/defensa-tecnicas.md) |
| Bitácora IA | [`docs/bitacora-ia.md`](docs/bitacora-ia.md) |
| Guion video | [`docs/demo/guion-video.md`](docs/demo/guion-video.md) |
| Capturas web / móvil | [`docs/demo/`](docs/demo/) |

**Repositorio (público):** https://github.com/jorgecorrea81-osso/CampoServ

---

## 1. Producción

| Entregable | URL |
|---|---|
| **Panel web (canónico)** | https://camposerv-sinsa.vercel.app/ |
| Panel web (alias anterior) | https://web-six-omega-2iwnlnztpr.vercel.app/ |
| Release + APK (HU-02) | https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0 |
| Descarga APK | https://github.com/jorgecorrea81-osso/CampoServ/releases/download/v1.0.0/app-release_085109.apk |
| Backend | `https://sumbrduacqqgipftztqj.supabase.co` |

Cada push a `main` redepliega el panel (HU-01). El APK incluye esa URL de Supabase (no localhost).

### Dominio estable en Vercel

Dominio de producción: **https://camposerv-sinsa.vercel.app/**  
(Configurado en Vercel → Settings → Domains → Production; el alias con hash sigue activo.)

### Variables ya configuradas en Vercel

| Variable | Estado |
|---|---|
| `PUBLIC_SUPABASE_URL` | Configurada |
| `PUBLIC_SUPABASE_ANON_KEY` | Configurada |
| `RESEND_API_KEY` | Configurada (secreta) |
| `REPORT_FROM_EMAIL` | `onboarding@resend.dev` |

---

## 2. Credenciales de demostración

Prueba el sistema publicado **sin** crear Supabase:

| Correo | Rol | Contraseña |
|---|---|---|
| `coord@sinsa.demo` | Coordinador (web) | `Demo1234!` |
| `miguel@sinsa.demo` | Técnico (app) | `Demo1234!` |
| `ana@sinsa.demo` | Técnico (app) | `Demo1234!` |

---

## 3. Resend (HU-10) — limitación capa free

- Remitente: `onboarding@resend.dev` (sin dominio propio verificado).
- En la capa gratuita **sin dominio**, Resend solo entrega de forma fiable al **correo del dueño de la cuenta** Resend (en este piloto: Outlook del estudiante).
- Es el supuesto 6 del documento de requerimientos; suficiente para la demo académica.
- Evidencia: orden **OS-01001** con `reporte_enviado_at` en producción + [`docs/demo/resend-evidencia.md`](docs/demo/resend-evidencia.md).  
  Para clientes reales haría falta verificar un dominio en Resend.

---

## 4. Historias: estado + evidencia directa

Detalle ampliado: [`docs/trazabilidad.md`](docs/trazabilidad.md).

### Obligatorias (MVP)

| ID | Historia | Estado | Evidencia |
|---|---|---|---|
| HU-01 | Deploy web | Hecho | [Panel Vercel](https://camposerv-sinsa.vercel.app/) |
| HU-02 | APK Releases | Hecho | [Release v1.0.0](https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0) |
| HU-03 | Login + roles + RLS | Hecho | [Login](docs/demo/01-login-web.png) · `node scripts/test-rls.mjs` (PASS) |
| HU-04 | Plantas + mapa | Hecho | [Mapa/geocerca](docs/demo/03-planta-mapa.png) |
| HU-05 | Orden + clima | Hecho | Panel → Nueva orden (Open-Meteo) |
| HU-06 | Tablero / detalle | Hecho | [Tablero](docs/demo/02-tablero-web.png) · [Detalle](docs/demo/06-detalle-completada.png) |
| HU-07 | Mis órdenes | Hecho | [Lista app](docs/demo/04-app-ordenes.jpg) · [Login app](docs/demo/04b-login-app.jpg) |
| HU-08 | Check-in 150 m | Hecho | [Fuera geocerca](docs/demo/05-checkin-fuera.jpg) · [Dentro / llegada](docs/demo/05-checkin.jpg) |
| HU-09 | Fotos y cierre | Hecho | [Fotos EN_SITIO](docs/demo/05b-fotos-cierre.jpg) · [Cerrar orden](docs/demo/05c-cerrar-orden.jpg) · [Detalle web](docs/demo/06-detalle-completada.png) |
| HU-10 | Correo Resend | Hecho | [Correo recibido](docs/demo/07-correo.jpg) · [resend-evidencia.md](docs/demo/resend-evidencia.md) |
| HU-11 | Realtime | Hecho | Tablero sin recargar · [defensa](docs/defensa-tecnicas.md) |

### Opcionales (puntos extra) implementadas

| ID | Historia | Estado | Dónde |
|---|---|---|---|
| HU-17 | Aviso feriado (Nager.Date) | Hecho | `web/src/lib/apis/nager.ts` al crear orden |
| HU-18 | Cancelar órdenes ASIGNADA | Hecho | Detalle web → cancelar con motivo |
| HU-19 | Cómo llegar | Hecho | Botón en detalle app (`url_launcher`) |

No implementadas (resto opcional): HU-12, 13, 14, 15, 16.

### Fuera de alcance (no faltan)

Modo offline, iOS, admin de usuarios en UI — §3.3 del documento.

---

## 5. App móvil — instalación

1. [Release v1.0.0](https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0) → APK  
2. Permitir orígenes desconocidos → instalar  
3. Login técnico + permisos ubicación/cámara  
4. Guía de capturas: [`docs/demo/capturas-movil.md`](docs/demo/capturas-movil.md)

Tras `flutter pub get` (HU-19): rebuild del APK si quieres redistribuir con “Cómo llegar”.

---

## 6. Video demo

> **Video demo (≤ 5 min):** https://drive.google.com/file/d/1KfcuMjCyjaok4y2YLh0Mcod2CdY1k0F-/view?usp=sharing

Guion minuto a minuto: [`docs/demo/guion-video.md`](docs/demo/guion-video.md).

---

## 7. Arquitectura y stack

```
/web        SvelteKit + Tailwind + Leaflet (+ Resend en servidor)
/mobile     Flutter Android
/supabase   SQL + RLS + tests
/docs       Requerimientos, trazabilidad, defensa, capturas
/scripts    Seeds + test-rls.mjs
```

SvelteKit · Supabase · Flutter · Nominatim · Open-Meteo · OSM · Resend · Vercel · Nager.Date (HU-17).

---

## 8. Local y pruebas

```bash
# Web
cd web && npm install && npm run dev

# Geocerca unitaria
cd web && npm run test:geocerca

# RLS integración (Auth real contra prod/demo)
node scripts/test-rls.mjs

# Políticas SQL (checklist)
# supabase/tests/rls_policies.sql  → SQL Editor

# Flutter geocerca
cd mobile && flutter test test/geocerca_test.dart
```

Variables: [`.env.example`](.env.example).

---

## 9. Defensa breve

Texto completo: [`docs/defensa-tecnicas.md`](docs/defensa-tecnicas.md).

- **RLS:** técnico solo `tecnico_id = auth.uid()`; verificado con `scripts/test-rls.mjs`.
- **Realtime:** publication de `ordenes` + canal en el tablero.
- **Geocerca:** distancia Haversine ≤ 150 m antes de `EN_SITIO`.

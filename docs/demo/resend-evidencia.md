# Evidencia Resend (HU-10) en producción

## Configuración real en Vercel

Variables **ya configuradas** en el proyecto de Vercel del panel (no hay que “crear el proyecto” otra vez):

| Variable | Valor en producción | Notas |
|---|---|---|
| `RESEND_API_KEY` | Configurada en Vercel (secreta) | Solo servidor |
| `REPORT_FROM_EMAIL` | `onboarding@resend.dev` | Remitente de la capa gratuita sin dominio propio |
| `PUBLIC_SUPABASE_URL` | `https://sumbrduacqqgipftztqj.supabase.co` | Pública |
| `PUBLIC_SUPABASE_ANON_KEY` | Configurada | Pública |
| `SUPABASE_SERVICE_ROLE_KEY` | Opcional en hosting; usada en scripts locales | Nunca en el APK |

## Limitación explícita (capa free sin dominio)

| Aspecto | Situación CampoServ |
|---|---|
| Remitente | `onboarding@resend.dev` |
| Dominio propio verificado | **No** (costo $0) |
| Quién sí recibe el correo | El **dueño de la cuenta Resend** (Outlook del estudiante) |
| Correos a clientes arbitrarios | Pueden fallar hasta verificar un dominio en Resend |

Alineado con el **supuesto 6** de `docs/requerimientos.md` (demo con correo real recibido).  
Código: `REPORT_FROM_EMAIL ?? 'onboarding@resend.dev'` en `enviar_reporte`.

## Evidencia de envío exitoso

En producción, la orden **OS-01001** (estado COMPLETADA) muestra en el detalle web:

- Botón / sección **Reporte al cliente**
- Marca **Enviado: 2/12/2026, 12:28:25 p.m.** (`reporte_enviado_at` en base de datos)

Eso demuestra que `enviar_reporte` con Resend corrió en Vercel con `RESEND_API_KEY` y `REPORT_FROM_EMAIL=onboarding@resend.dev`.  
El correo de prueba llegó al buzón registrado en Resend (Outlook del estudiante; ver bitácora).

Capturas:

- `docs/demo/06-detalle-completada.png` — orden COMPLETADA en el panel
- `docs/demo/07-correo.jpg` — correo real en Outlook (`Reporte de servicio OS-01005 — CampoServ`, From `onboarding@resend.dev`, To `jorgecorrea81@outlook.com`, con links Antes/Después)

**Cómo reproducir:**

1. Entra como `coord@sinsa.demo` / `Demo1234!`.
2. Abre una orden COMPLETADA.
3. `plantas.correo_contacto` = correo del dueño Resend (Outlook de la cuenta).
4. Pulsa **Enviar reporte al cliente**.
5. Verifica el buzón y `reporte_enviado_at` en el detalle.

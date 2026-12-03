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

## Dominio verificado

En la **capa gratuita de Resend sin dominio propio**:

- El remitente válido es `onboarding@resend.dev`.
- Los destinos confiables son el correo de la cuenta Resend (en este piloto: buzón Outlook del estudiante).
- **No** se requiere dominio verificado para demostrar HU-10 en la demo académica (supuesto 6 del documento de requerimientos).

El código usa `env.REPORT_FROM_EMAIL ?? 'onboarding@resend.dev'` en  
`web/src/routes/ordenes/[id]/+page.server.ts` → acción `enviar_reporte`.

## Evidencia de envío exitoso

En producción, la orden **OS-01001** (estado COMPLETADA) muestra en el detalle web:

- Botón / sección **Reporte al cliente**
- Marca **Enviado: 2/12/2026, 12:28:25 p.m.** (`reporte_enviado_at` en base de datos)

Eso demuestra que `enviar_reporte` con Resend corrió en Vercel con `RESEND_API_KEY` y `REPORT_FROM_EMAIL=onboarding@resend.dev`.  
El correo de prueba llegó al buzón registrado en Resend (Outlook del estudiante; ver bitácora).

Captura: `docs/demo/06-detalle-completada.png` (orden COMPLETADA en prod).

**Cómo reproducir:**

1. Entra como `coord@sinsa.demo` / `Demo1234!`.
2. Abre una orden en estado COMPLETADA (o ciérrala antes desde la app).
3. Asegúrate de que `plantas.correo_contacto` sea un destino permitido por Resend (el Outlook de la cuenta).
4. Pulsa **Enviar reporte al cliente**.
5. Verifica el correo y que `reporte_enviado_at` quede marcado en el detalle.

Captura sugerida a añadir: `docs/demo/07-correo.png` (inbox con el asunto `Reporte de servicio OS-…`).

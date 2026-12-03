# Bitácora de desarrollo con IA — CampoServ v1.0

**Estudiante:** Jorge Correa  
**Materia:** Programación Asistida con IA — FCA UACH  
**Proyecto:** CampoServ (SINSA)  
**Periodo:** 30 nov – 2 dic 2026  
**Asistente principal:** Cursor (Composer / Agent)

Este documento resume herramientas, decisiones y errores relevantes al construir el MVP con asistencia de IA. El estudiante debe poder explicar cualquier parte del código en la defensa.

---

## 1. Herramientas de IA y entorno

| Herramienta | Uso |
|---|---|
| Cursor Agent | Scaffold del monorepo, panel SvelteKit, app Flutter, SQL/RLS, workflows CI, README, seeds |
| Documentación oficial (Flutter, Supabase, Vercel, Resend) | Instalación, deploy, límites de capas gratuitas |
| GitHub Actions | Intento de build del APK en la nube |
| Supabase SQL Editor / Table Editor | Migración, perfiles, ajustes de datos demo |
| Vercel | Hosting del panel web con CI desde `main` |

**Stack resultante:** SvelteKit + Tailwind + Leaflet · Supabase · Flutter Android · Resend · Vercel.

---

## 2. Decisiones clave (y prompts / encargos típicos)

1. **Partir del documento de requerimientos** (`docs/requerimientos.md`) como única fuente funcional; no inventar alcance fuera del MVP.
2. **Monorepo** `/web` + `/mobile` + `/supabase` para un solo repositorio de entrega.
3. **Roles solo en BD** (`perfiles.rol`): sin pantalla de admin (como pide el documento).
4. **RLS en PostgreSQL** para que un técnico no lea órdenes ajenas aunque manipule la API.
5. **APIs externas:** Nominatim, Open-Meteo, tiles OSM; fallos de API no bloquean guardar la orden.
6. **Correo solo desde el servidor** (Resend + action de SvelteKit), nunca desde el cliente ni el APK.
7. **APK por GitHub Releases** (HU-02) tras fallos reiterados de Actions en esta máquina/CI; el binario se compiló en otra PC con más RAM.

Ejemplos de encargos útiles a la IA (resumidos):
- “Crea el esquema Supabase con RLS para coordinador/técnico.”
- “Panel: plantas con Nominatim + mapa Leaflet + órdenes con clima.”
- “App Flutter: mis órdenes, check-in 150 m, fotos Antes/Después, cierre.”
- “Workflow de APK y despliegue Vercel del directorio `web/`.”

---

## 3. Errores difíciles y cómo se resolvieron

### 3.1 `permission denied for table perfiles`
Tras el login web: Auth OK pero no se leía el perfil.  
**Causa:** faltaban `GRANT` a `anon`/`authenticated` en tablas creadas por SQL crudo.  
**Solución:** grants explícitos + políticas RLS; se añadieron también a la migración.

### 3.2 Pronóstico “no disponible”
**Causas:** fechas fuera del rango ~16 días de Open-Meteo; timeout; orden creada antes de corregir la consulta.  
**Solución:** botón “Actualizar clima”, mejor manejo de errores/motivos, usar fechas cercanas o valores demo en seed.

### 3.3 Ubicación de planta incorrecta (Nominatim)
**Solución:** pantalla de edición con mapa arrastrable / clic + lat/lng manual + re-geocodificar.

### 3.4 `AndroidManifest.xml` inválido
Los permisos se pegaron **después** de `</manifest>`.  
**Solución:** mover `INTERNET`, ubicación y `CAMERA` dentro del manifiesto.

### 3.5 Espacio en disco insuficiente / PC con ~3 GB RAM
`flutter run` local fallaba (`Espacio insuficiente`, luego `OutOfMemoryError: Metaspace`, daemon Gradle desaparecido).  
**Solución:** liberar disco; bajar heap de Gradle; quitar `flutter_image_compress`; **compilar el APK en otra computadora** con más memoria.

### 3.6 GitHub Actions del APK (timeouts 45 min+)
Jobs colgados en descarga SDK/NDK/`sdkmanager`.  
**Solución:** simplificar workflow; finalmente entregar HU-02 con **Release manual**  
https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0

### 3.7 Resend: solo email de prueba
Error: solo se puede enviar a `jorgecorrea81@outlook.com` sin dominio verificado.  
**Solución:** poner ese correo en `correo_contacto` de la planta para la demo; documentar que producción real requiere dominio en Resend.

### 3.8 PowerShell: `npm.ps1` bloqueado por ExecutionPolicy
**Solución:** usar `npm.cmd run dev` o `Set-ExecutionPolicy -Scope Process Bypass`.

### 3.9 Git: commit sin identidad / push mal pegado
**Solución:** configurar `user.name` y `user.email`; ejecutar `git push -u origin main` en una sola línea correcta.

---

## 4. Flujo MVP validado (producción)

| Paso | Resultado |
|---|---|
| Panel en Vercel | https://web-six-omega-2iwnlnztpr.vercel.app/ |
| Login coordinador | OK |
| Plantas + mapa/geocerca | OK |
| Órdenes + clima | OK |
| Reporte por correo (Resend) | OK (a Outlook de prueba) |
| APK instalado + Release | OK |
| Técnico: órdenes → check-in → fotos → cierre | OK |
| Tablero web refleja COMPLETADA | OK |

---

## 5. Lecciones aprendidas

1. La IA acelera el scaffold, pero los fallos de **entorno** (disco, RAM, PATH, políticas de PowerShell, capas gratis) los resuelve el estudiante.
2. Conviene pedir a la IA **mensajes de error explícitos** (ej. distinguir “sin perfil” vs “rol incorrecto”).
3. **No subir secretos** (`.env.local`); solo variables en Vercel/GitHub Secrets y llaves públicas en el APK.
4. Capas gratuitas imponen límites reales (Resend sin dominio, Open-Meteo ~16 días, CI flaky).
5. Para defensa: saber explicar RLS, Realtime, geocerca 150 m y por qué el correo sale del servidor.

---

## 6. Defensa técnica (enlace)

La explicación escrita de **RLS**, **Realtime** y **geocerca** está en [`defensa-tecnicas.md`](defensa-tecnicas.md).  
Trazabilidad HU → código → evidencia: [`trazabilidad.md`](trazabilidad.md).

## 7. Pendiente / mejoras

- Video demo ≤ 5 minutos (pegar URL en README; guion en `docs/demo/guion-video.md`).
- Capturas del APK (`04-app-ordenes`, `05-checkin`, `05b-fotos-cierre`).
- Alias de dominio estable en Vercel (Settings → Domains).
- Opcionales restantes HU-12…16; dominio propio en Resend si se quiere correo a cualquier cliente.

---

*Bitácora generada con apoyo de Cursor a partir del trabajo real del proyecto; revisada para la entrega académica.*

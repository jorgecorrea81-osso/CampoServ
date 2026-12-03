# Capturas de la app móvil (obligatorias para la entrega)

Las capturas actuales en `docs/demo/` cubren la **web**. Falta evidencia visual del APK.

## Qué tomar (con el celular)

Instala el APK del [Release v1.0.0](https://github.com/jorgecorrea81-osso/CampoServ/releases/tag/v1.0.0).  
Login: `miguel@sinsa.demo` / `Demo1234!`

| Archivo a guardar | Pantalla |
|---|---|
| `docs/demo/04-app-ordenes.png` | Lista **Mis órdenes** |
| `docs/demo/05-checkin.png` | Detalle con distancia y botón llegada (dentro o fuera de geocerca) |
| `docs/demo/05b-fotos-cierre.png` | EN_SITIO con botones Foto Antes/Después y Cerrar orden |

## Cómo pasarlas al PC (Windows)

1. Conecta el teléfono por USB (transferencia de archivos) **o**
2. Envíate las fotos por WhatsApp/Drive y descárgalas.
3. Cópialas a la carpeta `docs/demo/` con los nombres de arriba.
4. Avisa para hacer commit, o ejecuta:

```powershell
git add docs/demo/04-app-ordenes.png docs/demo/05-checkin.png docs/demo/05b-fotos-cierre.png
git commit -m "Agregar capturas de la app movil para la entrega"
git push
```

## Domino estable Vercel (recomendado)

La URL con hash (`web-six-omega-…vercel.app`) es válida, pero conviene un alias fijo:

1. Abre [Vercel Dashboard](https://vercel.com) → proyecto del panel CampoServ.
2. **Settings → Domains → Add**.
3. Agrega por ejemplo `camposerv.vercel.app` (si está libre) o `camposerv-sinsa.vercel.app`.
4. Cuando esté activo, actualiza la URL en el README.

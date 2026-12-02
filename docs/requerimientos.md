# CampoServ — Sistema de Gestión de Servicio Técnico en Campo

Documento de Requerimientos de Software · Proyecto Final · 26 nov 2026

Servicios Industriales del Norte (SINSA) necesita un sistema web y móvil para coordinar a sus técnicos de campo, operando en capas gratuitas (costo de infraestructura: $0). Este documento es el único insumo del equipo de desarrollo: no incluye prompts ni instrucciones de implementación.

## Datos del proyecto

| Campo | Valor |
|---|---|
| Nombre del sistema | CampoServ v1.0 |
| Cliente | Servicios Industriales del Norte, S.A. de C.V. (SINSA), Chihuahua, Chih. |
| Giro del cliente | Mantenimiento de equipos industriales (aire acondicionado, compresores, subestaciones) para maquiladoras |
| Tipo de proyecto | Sistema de gestión de servicio técnico en campo (Field Service Management) |
| Plataformas | Panel web (coordinación) + app Android (técnicos), con un backend y una base de datos compartidos |
| Stack de referencia | SvelteKit · Tailwind CSS · Supabase (PostgreSQL, Auth, Storage, Realtime) · Flutter |
| Costo de infraestructura | $0 MXN — solo capas gratuitas que no exijan tarjeta de crédito |
| Materia | Programación Asistida con IA — FCA UACH — Proyecto Final |
| Fecha de emisión | jueves 26 de noviembre de 2026 |
| Fecha de entrega | viernes 4 de diciembre de 2026 |
| Modalidad | Desarrollo asistido por IA (vibecoding); el estudiante debe poder explicar cualquier parte del código |
| Versión del documento | 1.0 |

---

## 1. Visión del producto y problema

### 1.1 El problema real
SINSA atiende a 40 maquiladoras en Chihuahua con 12 técnicos de campo. Hoy las órdenes de servicio se asignan por WhatsApp, la evidencia (fotos y firmas) llega en papel o en chats sueltos, y nadie sabe dónde está cada técnico sin llamarle.

Consecuencias medibles reportadas por el cliente:
- Los clientes reclaman visitas que sí se hicieron, pero no hay prueba de llegada ni firma de conformidad.
- La coordinadora pierde entre 1 y 2 horas diarias llamando a técnicos para saber el avance.
- Se programan visitas en días feriados o con clima extremo (más de 38 °C en verano, heladas en invierno) y se pierden viajes.
- El reporte de servicio al cliente se envía días después, cuando se envía.

### 1.2 La solución propuesta
CampoServ tiene dos caras sobre un mismo backend:
- **Panel web para coordinación:** plantas con ubicación y geocerca, creación de órdenes con pronóstico del clima, un tablero de órdenes en tiempo real y envío del reporte de servicio al cliente por correo.
- **App Android para técnicos:** órdenes asignadas, check-in validado por geocerca al llegar a la planta, fotos de evidencia y cierre de la orden.

### 1.3 Métricas de éxito del MVP

| # | Métrica |
|---|---|
| M1 | La coordinadora crea y asigna una orden en menos de 2 minutos. |
| M2 | La orden asignada aparece en la app del técnico al actualizar la lista. |
| M3 | El check-in solo es posible a 150 m o menos de la planta, y queda registrada la ubicación y la hora. |
| M4 | El tablero web refleja cada cambio de estado en 5 segundos o menos, sin recargar. |
| M5 | Cada orden cerrada tiene fotos Antes y Después, notas, hora de llegada y hora de cierre. |
| M6 | El reporte llega al correo del cliente en menos de 2 minutos después de enviarlo. |

### 1.4 Propuesta de valor
Las plataformas comerciales de servicio en campo cobran por técnico al mes y están pensadas para empresas grandes. CampoServ resuelve el flujo exacto de SINSA (asignar, llegar, evidenciar, cerrar, reportar) con costo de infraestructura cero durante el piloto.

---

## 2. Usuarios del sistema
Hay dos roles con acceso (Coordinador y Técnico) y un usuario externo sin cuenta (el cliente). Un mismo usuario no puede tener los dos roles.

| Persona | Rol en el sistema | Plataforma | Objetivo principal | Frustración actual |
|---|---|---|---|---|
| Laura Méndez, coordinadora de servicio | Coordinador | Web, en laptop todo el día | Asignar órdenes rápido y saber en todo momento en qué paso va cada una | Pasa horas llamando a técnicos y copiando datos de WhatsApp a Excel |
| Miguel Torres, técnico de campo | Técnico | App Android, en celular de gama media | Saber a dónde ir, documentar el trabajo y cerrar la orden sin papeleo | Llena formatos en papel que se pierden; le reclaman visitas que sí hizo |
| Ing. Patricia Salas, gerente de mantenimiento en una maquiladora | Cliente externo, sin login | Correo, en celular | Recibir el reporte del servicio el mismo día | Recibe reportes tarde, incompletos o nunca |

Notas de contexto para el diseño:
- El técnico trabaja con guantes y a veces bajo el sol: botones grandes, alto contraste y pocos pasos por pantalla.
- Dentro de algunas plantas la señal celular es débil; la app debe avisar claramente cuando una acción no se pudo enviar.
- El cliente externo abre el correo en su celular; el reporte debe verse bien en pantallas pequeñas.

---

## 3. Alcance del MVP
El MVP se considera entregado cuando las **11 historias obligatorias (HU-01 a HU-11, sección 6)** funcionan en producción. Las historias opcionales dan puntos extra.

> Nota: el PDF original dice "9 historias obligatorias" en esta sección, pero la sección 6 y la rúbrica listan 11. Se toman como obligatorias las 11.

### 3.1 Incluido en el MVP
- Inicio de sesión único para web y app, con dos roles.
- Plantas con geocodificación de direcciones y geocerca de 150 m.
- Creación de órdenes con pronóstico del clima.
- Tablero web de órdenes en tiempo real, con detalle.
- Envío del reporte de servicio por correo desde el panel web.
- App Android con órdenes asignadas, check-in por geocerca, fotos de evidencia y cierre.
- Web desplegada con CI/CD y APK instalable publicado.

### 3.2 Opcional (puntos extra)
- Mapa en la app, firma, ubicación en vivo, dashboard, notificaciones push, aviso de feriados, cancelación de órdenes y botón de navegación.

### 3.3 Fuera de alcance
- App para iOS y modo sin conexión.
- Pantalla de administración de usuarios (los roles se asignan directo en la base de datos).
- Catálogo de clientes, inventario, cotizaciones, facturación y portal del cliente.
- Generación de PDF.

---

## 4. Supuestos, restricciones y costo cero
La restricción principal es económica: ningún servicio puede generar un cargo ni pedir tarjeta de crédito. El stack de referencia puede cambiarse durante el desarrollo, siempre que se respete esta sección y se justifique el cambio en el README.

### 4.1 Restricciones obligatorias

| Tema | Restricción |
|---|---|
| Costo | Solo capas gratuitas sin tarjeta de crédito. Servicios que exigen cuenta de facturación (por ejemplo, Google Maps Platform) no se permiten. |
| Plataformas | Panel web responsive y app nativa Android instalable como APK. Ambas usan la misma base de datos y la misma autenticación. |
| Identidad | Un solo proveedor de autenticación para web y app. Un usuario se registra una vez y entra en ambas según su rol. |
| Autorización | La seguridad se aplica en el backend o la base de datos, no solo ocultando botones. Un técnico no puede leer órdenes de otro aunque manipule las peticiones. |
| Secretos | Ninguna llave privada o de servicio puede estar en el código de la app, en el repositorio ni en el navegador. El APK solo puede contener llaves públicas. |
| Idioma y formato | Interfaz en español de México. Fechas dd/mm/aaaa, zona horaria America/Chihuahua, unidades métricas y grados Celsius. |
| Despliegue web | Despliegue automático desde la rama main de GitHub en un hosting con capa gratuita (Vercel, Netlify o Render, por ejemplo). |
| Distribución móvil | APK firmado y descargable desde GitHub Releases. No se requiere publicar en Google Play. |

### 4.2 Supuestos
1. Cada técnico tiene un celular Android 10 o superior con GPS, cámara y datos móviles.
2. La ubicación del técnico se usa para validar el check-in; solo si se implementa la ubicación en vivo (HU-14) se comparte de forma continua, y únicamente durante una jornada activa.
3. Las direcciones de las plantas son de la ciudad de Chihuahua y su zona industrial, y pueden geocodificarse con OpenStreetMap; si una dirección no se encuentra, el coordinador puede marcar el punto manualmente en el mapa.
4. El piloto opera con un máximo de 15 usuarios y 300 órdenes al mes, volumen que cabe en las capas gratuitas.
5. Los proyectos gratuitos de algunos proveedores se pausan tras días sin uso; el equipo es responsable de que el sistema esté activo el día de la revisión.
6. Sin dominio propio, algunos proveedores de correo solo entregan a la cuenta registrada. Se acepta para la demo, siempre que se muestre un correo real recibido.

### 4.3 Stack de referencia (no obligatorio)

| Capa | Referencia |
|---|---|
| Web | SvelteKit + Tailwind CSS |
| Backend y datos | Supabase: PostgreSQL, Auth, Storage, Realtime y Edge Functions o rutas de servidor de SvelteKit |
| Móvil | Flutter (Android) |
| Mapas | Leaflet en web y flutter_map en móvil, con mosaicos de OpenStreetMap |
| Correo | Resend o Brevo (capa gratuita) |

---

## 5. Integraciones con servicios y APIs externas
El sistema debe consumir al menos tres APIs externas de datos (filas E1 a E3), además de los servicios de infraestructura. Las filas E4 y E5 son opcionales y suman puntos.

| ID | Servicio | Uso en CampoServ | Obligatoria | Consideraciones de la capa gratuita |
|---|---|---|---|---|
| E1 | Nominatim (OpenStreetMap) | Convertir la dirección de una planta en latitud y longitud al darla de alta | Sí | Máximo 1 petición por segundo y un User-Agent identificable. Guardar las coordenadas en la base de datos; no geocodificar en cada consulta. |
| E2 | Open-Meteo | Pronóstico de temperatura, lluvia y viento para la planta en la fecha programada de la orden | Sí | Sin llave. Consultar al crear o reprogramar la orden y guardar el resultado. |
| E3 | Mosaicos de mapa de OpenStreetMap | Mapa de plantas con su geocerca en el panel web (en la app es opcional) | Sí | Mostrar la atribución © OpenStreetMap en todos los mapas. |
| E4 | Nager.Date | Advertir si la fecha programada cae en día feriado en México | No | Sin llave. Puede consultarse una vez por año y guardarse. |
| E5 | Firebase Cloud Messaging | Notificación push al técnico cuando se le asigna una orden | No | Capa gratuita de Firebase (plan Spark). |

Servicios de infraestructura (necesarios, pero no cuentan como APIs externas de datos):

| Servicio | Uso |
|---|---|
| Base de datos y almacenamiento de archivos | Datos del sistema, fotos de evidencia e imágenes de firma |
| Autenticación | Inicio de sesión compartido entre web y app |
| Tiempo real | Propagar cambios de órdenes y ubicaciones sin recargar (Supabase Realtime, WebSockets o Socket.IO) |
| Correo transaccional | Reporte de servicio al cliente |
| Hosting web | Panel web en producción |

Si una API externa falla o no responde en 5 segundos, la operación principal no debe bloquearse: la orden se guarda igual y el sistema muestra "Pronóstico no disponible" o el aviso correspondiente.

---

## 6. Requerimientos funcionales — historias de usuario
Son **11 historias obligatorias (MVP)** y 8 opcionales que dan puntos extra. El MVP está dimensionado para una persona sin experiencia previa como desarrollador, trabajando sola con asistencia de IA, en unas 15 a 20 horas. Esfuerzo estimado: S 1–2 h · M 2–4 h.

### 6.1 Resumen del backlog

| ID | Historia | Plataforma | Prioridad | Esfuerzo |
|---|---|---|---|---|
| HU-01 | Despliegue web automático | Web | Obligatoria | S |
| HU-02 | APK instalable publicado | Móvil | Obligatoria | S |
| HU-03 | Inicio de sesión y roles | Web + Móvil | Obligatoria | S |
| HU-04 | Plantas con geocodificación y geocerca | Web | Obligatoria | M |
| HU-05 | Crear orden con pronóstico del clima | Web | Obligatoria | M |
| HU-06 | Tablero de órdenes y detalle | Web | Obligatoria | S |
| HU-07 | Mis órdenes en la app | Móvil | Obligatoria | S |
| HU-08 | Check-in por geocerca | Móvil | Obligatoria | M |
| HU-09 | Fotos de evidencia y cierre | Móvil | Obligatoria | S |
| HU-10 | Enviar reporte por correo | Web | Obligatoria | S |
| HU-11 | Tablero en tiempo real | Web | Obligatoria | S |
| HU-12 a HU-19 | Historias opcionales (sección 6.6) | Varias | Extra | — |

### 6.2 Plataforma y acceso

#### HU-01 · Despliegue web automático · Obligatoria · S
Como equipo de desarrollo, quiero que cada push a main despliegue el panel web en producción, para que SINSA siempre vea la última versión.
- El panel web tiene una URL pública con HTTPS y se vuelve a desplegar con cada push a main.
- Las variables de entorno están en el panel del hosting, no en el repositorio.

#### HU-02 · APK instalable publicado · Obligatoria · S
Como técnico, quiero descargar e instalar la app desde un enlace, para que pueda usarla sin una tienda de aplicaciones.
- Existe un APK publicado en GitHub Releases que instala y abre en Android 10 o superior.
- El APK apunta al backend de producción, no a localhost.

#### HU-03 · Inicio de sesión y roles · Obligatoria · S
Como usuario de SINSA, quiero entrar con una sola cuenta a la web o a la app según mi rol, para que cada quien vea solo lo que le corresponde.
- Dos roles: Coordinador (panel web) y Técnico (app). El rol se asigna directamente en la base de datos; no se requiere pantalla de administración.
- Las pantallas privadas piden iniciar sesión si no hay sesión.
- Un Técnico solo puede leer sus propias órdenes (regla aplicada en la base de datos, no solo en la interfaz).

### 6.3 Panel web

#### HU-04 · Plantas con geocodificación y geocerca · Obligatoria · M
Como coordinadora, quiero registrar cada planta con su ubicación exacta, para que el sistema sepa cuándo llegó el técnico.
- Planta: nombre, cliente, correo del contacto, dirección, latitud y longitud. La geocerca es un radio fijo de 150 m alrededor del punto.
- Un botón "Ubicar" consulta Nominatim (E1) con la dirección, guarda las coordenadas y muestra la planta en un mapa (E3) con el círculo de la geocerca.
- Si Nominatim no encuentra la dirección, se pueden capturar latitud y longitud a mano.
- Listado de plantas; se pueden editar.

#### HU-05 · Crear orden con pronóstico del clima · Obligatoria · M
Como coordinadora, quiero crear una orden asignada a un técnico y ver el clima de ese día, para que el técnico la reciba y vaya prevenido.
- Campos obligatorios: planta, fecha programada, descripción del trabajo y técnico asignado. Cada orden tiene un folio o número único.
- La orden nace en estado ASIGNADA (ver sección 7).
- Al guardar se consulta Open-Meteo (E2) con las coordenadas de la planta y la fecha, y se guardan temperatura máxima, mínima y probabilidad de lluvia.
- Se muestra una alerta si la máxima es mayor a 38 °C o la mínima menor a 0 °C.
- Si la API falla o la fecha está fuera de su rango, la orden se guarda igual con "Pronóstico no disponible".

#### HU-06 · Tablero de órdenes y detalle · Obligatoria · S
Como coordinadora, quiero ver todas las órdenes con su estado actual, para que no tenga que llamar a nadie para saber cómo van.
- Tabla con folio, planta, técnico, fecha y estado con color (ASIGNADA azul, EN_SITIO naranja, COMPLETADA verde).
- El tablero refleja los cambios de estado sin que la coordinadora recargue la página (ver HU-11).
- Al abrir una orden se ve su detalle: datos, clima, hora de llegada, hora de cierre, notas y fotos.

### 6.4 App del técnico (Android)

#### HU-07 · Mis órdenes en la app · Obligatoria · S
Como técnico, quiero ver las órdenes que tengo asignadas, para que sepa a dónde ir.
- La pantalla principal lista solo las órdenes abiertas del técnico en sesión (ASIGNADA y EN_SITIO), ordenadas por fecha.
- El detalle muestra planta, dirección, descripción y clima.
- La lista se actualiza al deslizar hacia abajo.

#### HU-08 · Check-in por geocerca · Obligatoria · M
Como técnico, quiero registrar mi llegada a la planta, para que quede prueba de que estuve ahí.
- La app pide permiso de ubicación y muestra la distancia actual a la planta en metros.
- El botón "Registrar llegada" solo se habilita dentro de los 150 m de la geocerca.
- Al hacer check-in, la orden pasa a EN_SITIO y se guardan coordenadas y hora de llegada.

#### HU-09 · Fotos de evidencia y cierre · Obligatoria · S
Como técnico, quiero tomar fotos del trabajo y cerrar la orden, para que SINSA vea lo que se hizo.
- Solo en EN_SITIO. Se toman con la cámara al menos dos fotos, una etiquetada Antes y otra Después, y se suben al almacenamiento.
- El cierre pide notas del trabajo realizado.
- Al confirmar, la orden pasa a COMPLETADA y se registra la hora de cierre. Una orden COMPLETADA ya no se puede editar.

### 6.5 Reporte y tiempo real

#### HU-10 · Enviar reporte por correo · Obligatoria · S
Como coordinadora, quiero enviar al cliente el reporte de una orden terminada con un clic, para que tenga evidencia del servicio el mismo día.
- En el detalle web de una orden COMPLETADA hay un botón "Enviar reporte al cliente".
- El correo se envía desde el servidor (nunca desde el navegador ni desde la app) al correo del contacto de la planta.
- Contenido: folio, planta, técnico, horas de llegada y cierre, notas y enlaces a las fotos o las fotos incrustadas.
- El detalle muestra si el reporte ya se envió y cuándo. Si el envío falla, se muestra el error y se puede reintentar.

#### HU-11 · Tablero en tiempo real · Obligatoria · S
Como coordinadora, quiero ver al instante cuando un técnico llega o cierra una orden, para que no tenga que estar recargando.
- Cuando el técnico cambia el estado desde la app, el tablero web se actualiza en 5 segundos o menos sin recargar la página.
- Se usa una suscripción en tiempo real (Supabase Realtime, WebSockets o Socket.IO), no recargas periódicas.
- En la app basta con actualizar la lista al deslizar hacia abajo.

### 6.6 Historias opcionales (puntos extra)
Los puntos están en la sección 11.3.
- **HU-12 · Mapa en la app.** El detalle de la orden en la app muestra un mapa con la planta, la geocerca y la posición del técnico.
- **HU-13 · Firma en pantalla.** Antes de cerrar, quien recibe firma con el dedo; la firma se guarda como imagen y aparece en el detalle web y en el reporte.
- **HU-14 · Ubicación en vivo y mapa de técnicos.** Con una jornada activa iniciada en la app, se envía la ubicación cada 30 segundos y el panel web muestra los técnicos en un mapa.
- **HU-15 · Dashboard de indicadores.** Órdenes completadas, abiertas y tiempo promedio en sitio, con al menos una gráfica calculada con datos reales.
- **HU-16 · Notificación push.** El técnico recibe una notificación cuando se le asigna una orden, aunque la app esté cerrada.
- **HU-17 · Aviso de día feriado.** Al elegir la fecha se consulta Nager.Date (E4) y se avisa si es feriado en México.
- **HU-18 · Cancelar órdenes.** En estado ASIGNADA, la coordinadora puede cancelar con un motivo escrito; la orden desaparece de la app.
- **HU-19 · Cómo llegar.** Botón en la app que abre la navegación del teléfono hacia la planta.

---

## 7. Ciclo de vida de una orden de servicio
Una orden tiene tres estados y solo avanza en este orden: **ASIGNADA → EN_SITIO → COMPLETADA**. COMPLETADA es un estado final.

| Desde | Hacia | Quién | Plataforma | Condición | Efecto |
|---|---|---|---|---|---|
| (nueva) | ASIGNADA | Coordinador | Web | Campos obligatorios completos | Clima consultado; aparece en la app del técnico |
| ASIGNADA | EN_SITIO | Técnico asignado | App | A 150 m o menos de la planta | Se guardan coordenadas y hora de llegada |
| EN_SITIO | COMPLETADA | Técnico asignado | App | Fotos Antes y Después y notas | Se guarda la hora de cierre |

Si se implementa HU-18, existe además ASIGNADA → CANCELADA desde la web.

---

## 8. Modelo de datos conceptual
Estas son las entidades mínimas y la información que cada una debe guardar. Los nombres de tablas, tipos de datos, llaves e índices los define el equipo; el diseño físico es parte de la evaluación.

| Entidad | Información que guarda | Relaciones |
|---|---|---|
| Usuario / perfil | Nombre, correo y rol (Coordinador o Técnico) | Un técnico tiene muchas órdenes |
| Planta | Nombre, cliente, correo del contacto, dirección, latitud y longitud | Tiene muchas órdenes |
| Orden de servicio | Folio, descripción, fecha programada, estado, pronóstico guardado, hora y coordenadas de llegada, hora de cierre, notas y fecha de envío del reporte | Pertenece a una planta; asignada a un técnico |
| Evidencia | Archivo de imagen, etiqueta (Antes o Después) y fecha y hora | Pertenece a una orden |

Las historias opcionales pueden agregar campos o entidades (firma, ubicaciones, motivo de cancelación).

Reglas de acceso a datos:
- El Técnico solo puede leer sus órdenes y las plantas de esas órdenes, y actualizar sus propias órdenes y evidencias.
- El Coordinador puede leer y escribir plantas y órdenes.

---

## 9. Requerimientos no funcionales

| ID | Categoría | Requerimiento |
|---|---|---|
| RNF-01 | Rendimiento | Cualquier pantalla del panel web carga en menos de 3 segundos con 300 órdenes en la base de datos (sin contar el arranque en frío del hosting gratuito). |
| RNF-02 | Tiempo real | Los cambios de estado se ven en el tablero web en 5 segundos o menos, sin recargar. |
| RNF-03 | Seguridad | Toda regla de acceso de la sección 8 se valida en el backend o con políticas en la base de datos (por ejemplo, Row Level Security). |
| RNF-04 | Seguridad | Ninguna llave secreta está en el repositorio, el APK o el código que corre en el navegador. Se revisará el historial de Git. |
| RNF-05 | Privacidad | La ubicación solo se lee para el check-in; si se implementa HU-14, solo se envía con jornada activa y la app lo indica en pantalla. |
| RNF-06 | Usabilidad móvil | Botones principales de al menos 48 dp de alto, texto legible al sol (alto contraste) y máximo 3 toques para registrar llegada desde la lista de órdenes. |
| RNF-07 | Usabilidad web | El panel es usable en laptop y en celular (responsive); el tablero no requiere scroll horizontal en 1366 px de ancho. |
| RNF-08 | Robustez | Toda acción que falle por red muestra un mensaje claro y permite reintentar; nunca se pierde la orden por un error de una API externa. |
| RNF-09 | Consumo | Las fotos se comprimen antes de subir y las respuestas de APIs externas se guardan para no repetir consultas innecesarias. |
| RNF-10 | Compatibilidad | App en Android 10 o superior. Panel web en las dos últimas versiones de Chrome, Edge y Firefox. |
| RNF-11 | Mantenibilidad | Código en un repositorio de GitHub con historial de commits real (no un solo commit final) y README completo. |

---

## 10. Entregables y criterios de aceptación del proyecto
La entrega es el viernes 4 de diciembre de 2026 y se califica con la rúbrica de la sección 11. El sistema se acepta si el escenario de la sección 10.2 corre completo en producción, con la web desplegada y el APK instalado en un celular físico.

### 10.1 Entregables

| # | Entregable | Detalle |
|---|---|---|
| 1 | Repositorio en GitHub | Web y móvil en un monorepo (carpetas /web y /mobile) o en dos repositorios enlazados desde el README |
| 2 | URL pública del panel web | Funcionando el día de la revisión |
| 3 | APK de release | Publicado en GitHub Releases |
| 4 | README | Descripción, arquitectura (diagrama de componentes), stack usado y justificación de cambios respecto al stack de referencia, variables de entorno sin valores, pasos para correr en local y lista de historias implementadas |
| 5 | Usuarios de prueba | Una cuenta Coordinador y dos Técnico, con credenciales entregadas por separado (no en el repositorio) |
| 6 | Datos semilla | Al menos 5 plantas reales de la ciudad de Chihuahua y 8 órdenes en distintos estados |
| 7 | Video demo | Máximo 5 minutos, mostrando el escenario 10.2 con la web y el celular a la vista |
| 8 | Bitácora de desarrollo con IA | Documento breve con las herramientas de IA usadas, los prompts o decisiones clave, los errores más difíciles y cómo se resolvieron |

### 10.2 Escenario de aceptación de punta a punta
1. La coordinadora entra al panel web y el técnico entra a la app con sus propias cuentas.
2. La coordinadora da de alta una planta; la dirección se geocodifica y se ve la geocerca en el mapa.
3. La coordinadora crea una orden para esa planta, asignada al técnico, y ve el pronóstico del clima.
4. La orden aparece en la app del técnico.
5. Lejos de la planta, el botón de llegada está deshabilitado y muestra la distancia. Dentro de la geocerca, el técnico registra su llegada y el tablero web cambia a EN_SITIO al instante, sin recargar.
6. El técnico toma las fotos Antes y Después, captura notas y cierra la orden; el tablero cambia a COMPLETADA.
7. El detalle web muestra las fotos, las notas y las horas de llegada y cierre.
8. La coordinadora envía el reporte y el correo llega al buzón del contacto.

Para el paso 6 se permite configurar una planta de prueba con geocerca en el lugar de la demo.

### 10.3 Defensa del código
En la revisión, el profesor puede pedir que el estudiante explique cualquier archivo, consulta o política de seguridad del proyecto, o que haga un cambio pequeño en vivo. El código que no se pueda explicar no cuenta como implementado.

---

## 11. Rúbrica de evaluación
El proyecto vale 100 puntos, con hasta 10 puntos extra por historias opcionales. Todo se evalúa sobre el sistema en producción (web desplegada y APK instalado), no en local.

### 11.1 Criterios

| # | Criterio | Qué se evalúa | Puntos |
|---|---|---|---|
| 1 | Plataforma y acceso | HU-01, HU-02 y HU-03: despliegue automático, APK instalable que apunta a producción, inicio de sesión compartido y roles | 10 |
| 2 | Plantas y geocerca | HU-04: geocodificación, mapa y geocerca visible | 8 |
| 3 | Órdenes en el panel web | HU-05, HU-06 y HU-11: creación con clima, tablero en tiempo real y detalle | 15 |
| 4 | App del técnico | HU-07, HU-08 y HU-09: órdenes asignadas, check-in por geocerca, fotos y cierre | 20 |
| 5 | Reporte por correo | HU-10: envío desde el servidor, contenido completo y estado del envío | 5 |
| 6 | Integraciones externas | E1, E2 y E3 funcionando y la orden no se bloquea si una API falla | 10 |
| 7 | Seguridad | El técnico solo ve sus órdenes (regla en la base de datos) y cero secretos en repositorio, APK o navegador | 10 |
| 8 | Entregables | README, historial de commits real, datos semilla, usuarios de prueba y video demo | 10 |
| 9 | Defensa del código y bitácora de IA | Explicación de partes del código al azar, cambio pequeño en vivo y bitácora de desarrollo con IA | 12 |
| | **Total** | | **100** |

### 11.2 Niveles de desempeño por criterio

| Nivel | Porcentaje del criterio | Descripción |
|---|---|---|
| Completo | 100 % | Cumple todos los criterios de aceptación de las historias o del rubro, en producción |
| Funcional con fallas | 70 % | El flujo principal funciona, pero falta algún criterio de aceptación o hay errores menores |
| Parcial | 40 % | Existe la funcionalidad, pero no completa el flujo o solo funciona en local |
| No implementado | 0 % | No existe, no funciona o el estudiante no puede explicarlo |

### 11.3 Puntos extra (máximo 10)

| Historia | Puntos |
|---|---|
| HU-14 · Ubicación en vivo y mapa de técnicos | 4 |
| HU-15 · Dashboard de indicadores | 3 |
| HU-16 · Notificación push | 3 |
| HU-13 · Firma en pantalla | 2 |
| HU-12 · Mapa en la app | 2 |
| HU-17 · Aviso de día feriado | 1 |
| HU-18 · Cancelar órdenes | 1 |
| HU-19 · Cómo llegar | 1 |

### 11.4 Reglas que limitan la calificación
- Si el panel web no está en producción o el APK no instala en un celular físico, la calificación máxima es 60.
- Si el escenario de aceptación 10.2 no se completa de punta a punta, la calificación máxima es 80.
- Si se encuentra una llave secreta en el repositorio (incluido el historial de Git), el APK o el código del navegador, se restan 10 puntos además de perder el criterio 7.
- Si se usa un servicio que generó cargo o pidió tarjeta de crédito, se restan 5 puntos.
- La entrega fuera de fecha no se recibe, salvo acuerdo previo con el profesor.

---

## 12. Glosario

| Término | Significado en este documento |
|---|---|
| Orden de servicio | Trabajo programado que un técnico debe realizar en una planta, identificado por un folio |
| Planta | Instalación física de un cliente donde se realiza el servicio |
| Geocerca | Círculo virtual alrededor de una planta, definido por su centro y un radio en metros |
| Check-in | Registro de llegada del técnico, válido solo dentro de la geocerca |
| Jornada activa | Periodo en que el técnico comparte su ubicación desde la app |
| Bitácora | Historial inmutable de eventos de una orden |
| Evidencia | Fotografías del trabajo tomadas desde la app |
| Geocodificación | Conversión de una dirección escrita en coordenadas de latitud y longitud |
| Tiempo en sitio | Minutos entre el check-in y el cierre de una orden |
| Capa gratuita | Plan sin costo de un proveedor, usable sin registrar tarjeta de crédito |
| APK | Archivo instalable de una app Android |

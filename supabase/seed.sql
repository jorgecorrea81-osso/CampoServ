-- Datos semilla (ejecutar DESPUÉS de crear usuarios en Auth y sus filas en perfiles)
-- Sustituye los UUID de técnico por los reales de tus usuarios de prueba.

-- Plantas reales / representativas de Chihuahua
insert into public.plantas (nombre, cliente, correo_contacto, direccion, latitud, longitud)
values
  ('Planta Electrolux Sur', 'Electrolux de México', 'mantenimiento@ejemplo.com', 'Complejo Industrial Chihuahua Sur, Chihuahua, Chih.', 28.6329, -106.0691),
  ('Foxconn Campus', 'Foxconn', 'mantenimiento@ejemplo.com', 'Parque Industrial Las Américas, Chihuahua, Chih.', 28.7015, -106.1280),
  ('Honeywell Aerospace', 'Honeywell', 'mantenimiento@ejemplo.com', 'Ave. Tecnológico, Chihuahua, Chih.', 28.6680, -106.0850),
  ('LEAR Seating', 'LEAR Corporation', 'mantenimiento@ejemplo.com', 'Parque Industrial El Saucito, Chihuahua, Chih.', 28.6550, -106.1500),
  ('Demo geocerca local', 'SINSA Demo', 'demo@ejemplo.com', 'Centro de Chihuahua, Chih.', 28.6353, -106.0889)
on conflict do nothing;

# Prueba RLS

**Automatizada (preferida):**

```bash
node scripts/test-rls.mjs
```

Log de una corrida exitosa: [`docs/demo/rls-test-log.md`](../../docs/demo/rls-test-log.md).  
SQL de apoyo: [`rls_policies.sql`](rls_policies.sql).

---

## Checklist manual (alternativa)

Objetivo: demostrar que un técnico **no** lee órdenes ajenas (RNF-03 / HU-03).

## Preparación

1. Ten dos técnicos: `miguel@sinsa.demo` y `ana@sinsa.demo`.
2. Crea (como coordinador) una orden asignada solo a Miguel.
3. Anota el `id` o `folio` de esa orden.

## Pasos

### A. Como Miguel (dueño)

1. Entra a la app o usa el cliente Supabase con el JWT de Miguel.
2. `select * from ordenes` (o lista en la app) → **debe aparecer** su orden.

### B. Como Ana (otro técnico)

1. Cierra sesión e inicia con Ana.
2. Lista de órdenes → **no** debe aparecer la orden de Miguel.
3. Si conoces el UUID y haces `GET /rest/v1/ordenes?id=eq.<uuid>` con el token de Ana → respuesta vacía (RLS), no 200 con datos.

### C. Como coordinador

1. Login `coord@sinsa.demo` en el panel.
2. Tablero → ve **todas** las órdenes (Miguel y Ana).

## Políticas involucradas

| Política | Tabla | Efecto |
|---|---|---|
| `ordenes_tecnico_select` | ordenes | Solo `tecnico_id = auth.uid()` |
| `ordenes_coord_all` | ordenes | Coordinador ve/edita todo |
| `plantas_tecnico_select` | plantas | Solo plantas de sus órdenes |
| `evidencias_tecnico_insert` | evidencias | Solo en órdenes propias EN_SITIO |

Código: `supabase/migrations/20261130000001_init.sql`.

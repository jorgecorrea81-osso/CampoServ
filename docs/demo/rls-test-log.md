# Log — prueba automatizada RLS

Comando: `node scripts/test-rls.mjs`  
Fecha: 2026-12-02 · contra proyecto Supabase de producción/demo

```
OK  Miguel recibe arreglo de órdenes
OK  Ana recibe arreglo de órdenes
OK  Coordinador ve al menos tantas órdenes como Miguel
OK  Coordinador ve al menos tantas órdenes como Ana
OK  Ana no ve la orden OS-01000 de Miguel (RLS)
OK  Miguel sí ve su orden OS-01000
OK  No hay solapamiento de IDs entre listas de Miguel y Ana (órdenes distintas)

RLS integration: PASS
```

Demuestra HU-03 / RNF-03: el aislamiento no depende solo de la UI.

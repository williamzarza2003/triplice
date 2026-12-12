# Consumo de CPU en Vercel

Vercel suspendió la cuenta por exceder el uso de Fluid Active CPU, y Tríplice causó el 100 % de ese consumo. Este documento resume qué se confirmó, qué se cambió y qué falta.

## Causa confirmada

- **Producción corre con PGlite.** El despliegue no tiene variables de Supabase, así que usa la base embebida (Postgres en WebAssembly). Cada instancia nueva de la función la abre de cero.
- **Costo medido en la PC de William:** unos 7 s de CPU y unos 876 MB de memoria por arranque. De esos, unos 5 s son abrir el volcado de 98 MB y unos 0,9 s cargar `demo_al_dia`.
- **Páginas que se regeneran cada minuto.** `contexto()` lee `cotizaciones()`, que tenía `cacheLife('minutes')`. Por eso el manifiesto de prerender mostraba 2.736 páginas con revalidación cada 60 s y 4 sin revalidación. Cada visita pasado el minuto regeneraba la página y, con la instancia fría, arrancaba PGlite otra vez.
- **Robots y filtros.** La búsqueda es `noindex, follow`: los crawlers seguían recorriendo URLs de filtros infinitas, y cada una es un render dinámico en el servidor.

## Qué se cambió

1. `cotizaciones()` pasa a `cacheLife('hours')`. Cambiar la cotización en el admin sigue siendo inmediato donde hay etiqueta (`updateTag`); las fichas armadas a pedido toman la nueva cuando vence su caché: pasada la hora, la primera visita todavía recibe la versión anterior y dispara el rearmado en segundo plano.
2. `instrumentation.ts` no precalienta PGlite en Vercel ni en Netlify (en local sí, porque las pruebas e2e dependen de eso).
3. `robots.txt` cierra `/*/buscar` y las URLs con parámetros (`/*?*`) y publica el sitemap.
4. Nuevo `sitemap.xml` estático con inicio, categorías, fichas y tiendas en es, pt y en, para que los robots descubran lo importante sin recorrer filtros.
5. La búsqueda pasa a `noindex, nofollow`.

## Efecto esperado

Mucho menos regenerado de páginas por el reloj (de 60 s a 1 h) y menos tráfico de robots hacia renders dinámicos. Es una estimación: no hay una medición posterior en producción.

## Qué queda
- **Límite de PGlite (ya existía antes de este cambio; lo señaló la revisión de Codex):** la base embebida vive en la memoria de cada instancia. Una cotización guardada desde el admin queda solo en la instancia que recibió el pedido; otra instancia, o un arranque en frío desde el volcado, sigue con la anterior aunque `updateTag` invalide la caché. Se resuelve con Supabase como fuente de datos en producción.
- La prueba e2e del admin ahora comprueba que el primer precio en pesos de la búsqueda cambie después de guardar. No verifica el monto exacto ni la ficha del producto.
- Las búsquedas, las categorías con filtros, las tiendas y `/api/sugerir` siguen siendo dinámicas: cada combinación nueva de filtros que no está en caché ejecuta la consulta (con PGlite, también su arranque si la instancia está fría).

- **Lo más importante: usar Supabase en producción.** Así las funciones no arrancan Postgres en WebAssembly y el costo por instancia fría baja de segundos a milisegundos.
- Las categorías con filtros siguen siendo dinámicas (cada combinación es un render en el servidor).
- Medir después del despliegue y comparar con el uso anterior.

## Confirmado e hipótesis

- **Confirmado:** PGlite en producción, el costo de arranque medido en local y el manifiesto con 2.736 páginas a 60 s.
- **Hipótesis:** que el aumento desde el 04/12 se deba a robots o a más visitas. No se puede atribuir sin registros: el plan Hobby guarda 1 h de logs y las métricas por ruta requieren Observability Plus.

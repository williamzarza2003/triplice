# Tríplice

[English below](#english)

Una tienda online con varios vendedores, como Mercado Libre pero chica: los locales son de Ciudad del Este, Foz do Iguaçu y Puerto Iguazú. Elegís desde qué país comprás y ves cada precio en tu moneda, con el impuesto de tu país. En la ficha de un producto también ves cuánto sale del otro lado del puente.

**En vivo:** [triplice-beta.vercel.app](https://triplice-beta.vercel.app)

> Proyecto de portafolio de William Zarza. Los productos, las tiendas, las opiniones y los pagos son de prueba.

**Estado: fase 5.** En `main` está todo junto: catálogo, compra, cuentas, panel del vendedor, panel de administración y comparador. Cada fase anterior quedó en su rama: `fase-0` (marca, diseño y arquitectura), `fase-1` (catálogo, búsqueda y ficha), `fase-1-ajustes` (catálogo de Ciudad del Este y rendimiento), `fase-2` (carrito, impuestos y pago) y `fase-3` (cuentas, pedidos, devoluciones y opiniones).

| Panel del vendedor: ventas y reputación | Celular: el mismo resumen |
| --- | --- |
| ![Resumen del panel: ventas de 30 días con su gráfico, lo que hay que hacer hoy, lo más vendido y la reputación explicada](docs/capturas/vender-resumen-1440.webp) | ![Resumen del panel en el celular](docs/capturas/vender-resumen-390.webp) |

## Fase 5: administración

| Resumen de la administración | Cotizaciones |
| --- | --- |
| ![Resumen: tiendas por aprobar, denuncias, lo último del registro y la cotización del día](docs/capturas/admin-resumen-1440.webp) | ![Cotizaciones: carga a mano o desde Cambio CDE, con el historial](docs/capturas/admin-cotizaciones-1440.webp) |

- **Tiendas**: aprobar las nuevas, suspender con un motivo que la tienda ve en su panel y darle dueño a una tienda.
- **Moderación**: opiniones, preguntas y respuestas denunciadas. Lo que se oculta sale de la ficha y del promedio.
- **Categorías y datos técnicos**: nombre en tres idiomas, orden del menú y los filtros de cada rubro. Lo que está en uso no se borra.
- **Impuestos**: la tasa de cada país y categoría, con una vista previa del precio final antes de guardar.
- **Cotizaciones**: se cargan a mano o se traen de [Cambio CDE](https://github.com/williamzarza2003/cambio-cde), otro proyecto mío. Si un valor cambia más de 5 %, pide confirmar.
- **Registro**: quién cambió qué y por qué. Lo escribe la base y nadie lo puede editar ni borrar.

## Fase 5: comparador, listas y alertas

| Comparador: lo que cambia, resaltado | Celular: primera columna fija |
| --- | --- |
| ![Comparador de tres celulares: lo igual en una sola celda apagada, lo que cambia con una raya lapacho y barras proporcionales](docs/capturas/descubrimiento-comparar-1440.webp) | ![El comparador en el celular, con la columna de los datos fija y desplazamiento horizontal](docs/capturas/descubrimiento-comparar-390.webp) |

- **Comparador** (`/comparar?p=…`, se puede compartir): hasta 4 productos de la misma categoría, lado a lado, con el precio final en tu moneda. Lo que es igual en todos se junta en una celda; lo que cambia queda resaltado. Hay un botón «Solo lo que cambia».
- **Vistos hace poco**, en el inicio y al pie de la ficha. Sin cuenta se guardan en una cookie; con cuenta, en la base.
- **«Quienes compraron esto también compraron»**: sale de los productos que aparecen juntos en al menos 3 pedidos. Un botón agrega los dos al carrito.
- **Favoritos y listas** con nombre. Una lista se puede compartir con un enlace de solo lectura, y ese enlace se puede anular.
- **Alertas de precio simuladas**: «Avisame si baja de X». El aviso aparece en la cuenta y en el encabezado. No se mandan correos, y la página lo dice.
- Todo tiene RLS y límites en la base, con pruebas en Vitest contra Postgres y en Playwright (escritorio y celular). Más detalle en [`docs/arquitectura.md`](docs/arquitectura.md) y [`docs/seguridad.md`](docs/seguridad.md).

## Fase 4: panel del vendedor

- **Resumen** (`/vender`): ventas de los últimos 30 días comparadas con los 30 anteriores, un gráfico de ventas por día dibujado en SVG, lo más vendido, pedidos por preparar con su plazo, preguntas sin responder y poco stock. Los números salen de la base, no del navegador.
- **Reputación calculada**: ya no se carga a mano. Sale de cinco datos de los últimos 12 meses (opiniones, entregas a tiempo, devoluciones, preguntas respondidas y tiempo de respuesta). El panel muestra cuánto suma cada uno.
- **Productos**: buscar, filtrar, cambiar el stock desde la lista y pausar la venta. Alta y edición con variantes (color, memoria, talle…). El precio se carga en dólares sin impuestos y el formulario muestra el precio final en cada país. Las fotos las achica el servidor, les saca la ubicación y las pasa a WebP.
- **Pedidos**: cada tienda marca su parte como «preparando» y «enviado» (o «listo para retirar»), y el comprador lo ve en su pedido.
- **Preguntas**: primero las que no tienen respuesta. La respuesta sale en la ficha con el sello de vendedor.
- **RLS**: una tienda no ve ni toca lo de otra, y un comprador no entra al panel. Sin Supabase hay un vendedor de prueba (Casa Nubla) en `/entrar`.

| Mis pedidos | Pedido con devolución | Opinar con fotos |
| --- | --- | --- |
| ![Mis pedidos, cada uno con su trayecto de cuatro paradas](docs/capturas/f3-pedidos-1440.webp) | ![Pedido entregado: recorrido con fechas, opinar y pedir devolución](docs/capturas/f3-devolucion-1440.webp) | ![Formulario de opinión con estrellas y fotos](docs/capturas/f3-opinar-1440.webp) |

| Celular: mis pedidos | Celular: opinar | Comprobante en PDF |
| --- | --- | --- |
| ![Lista de pedidos en el celular](docs/capturas/f3-pedidos-390.webp) | ![Opinar en el celular](docs/capturas/f3-opinar-390.webp) | ![Comprobante simulado en PDF con las fuentes de la marca](docs/capturas/f3-comprobante.webp) |

## Fase 3: cuentas

- **Entrar con Google o con un enlace por correo**, sin contraseña (Supabase Auth). Sin Supabase, la vista previa tiene una cuenta de prueba con pedidos en distintos estados. El SQL y el RLS son los mismos en los dos casos.
- **Perfil y preferencias**: nombre (en las opiniones firmás «Lorena B.»), teléfono, y la región, moneda e idioma con que se abre la tienda.
- **Direcciones guardadas** con los campos de cada país: barrio en Paraguay, CEP en Brasil, código postal en Argentina. Si pagás con la sesión abierta, los datos ya están cargados.
- **Mis pedidos** con su recorrido (confirmado, preparando, en camino o listo para retirar, entregado) y la fecha de cada paso.
- **Devoluciones** hasta 7 días después de recibir el producto. Elegís el motivo y si querés la plata o un cambio.
- **Comprobante simulado en PDF**, también para quien compró sin cuenta.
- **Opiniones solo con compra verificada**, con hasta 4 fotos, el botón «Me fue útil», y preguntas y respuestas.

## Fase 2: carrito y pago

- **Precios con el impuesto de cada país** (simulación aproximada, en la tabla `reglas_impuesto`): IVA de 10 % y 5 % en Paraguay, de 21 % y 10,5 % en Argentina, y en Brasil un impuesto estimado más alto para electrónica importada. En «Internacional» van sin impuestos locales. El número es el mismo en la tarjeta, la ficha, el carrito y el pago.
- **Etiqueta de frontera** en la ficha: el mismo producto en los otros dos países, con su impuesto y su moneda, y cuánto es en la tuya.
- **Carrito sin cuenta** (en una cookie), separado por tienda, con «Guardar para después», cupones y aviso de poco stock. Los cupones explican por qué no se pueden usar. El carrito de la cuenta ya está en la base (`fusionar_carrito`), pero todavía no se usa: con sesión, el carrito sigue en la cookie.
- **Entrega**: retiro en el local, con un mapa y el horario de cada tienda, o envío a domicilio según la zona y el peso.
- **Pago con Stripe en modo de prueba**, en la moneda de tu región. El servidor calcula el total. Si algo cambió desde que abriste la página, avisa en vez de cobrar otro monto. Sin claves de Stripe hay un simulador de pago.
- **Comprobante** con el recorrido del pedido.

## Fase 1: catálogo

- **323 productos** en 18 rubros, con lo que más se busca en Ciudad del Este adelante (celulares, notebooks, auriculares, perfumes, relojes, TV y consolas). Hay 15 tiendas, 5.531 opiniones y 451 preguntas, en español, portugués e inglés.
- **Búsqueda que entiende errores**: «pava electirca» encuentra la pava eléctrica, «cosina» se corrige a «cocina» y «chaleira» busca en portugués. Todo en PostgreSQL (`tsvector`, el vocabulario del catálogo y `pg_trgm`).
- **Filtros con contadores**: categoría, precio en tu moneda, marca, datos de cada rubro (material, potencia…), opiniones, envío gratis y condición. Son enlaces, así que andan sin JavaScript y la URL se puede compartir.
- **Ficha del producto**: fotos con lupa, variantes, especificaciones, qué trae la caja, comparación de vendedores, opiniones y preguntas.
- **Página de cada tienda** con su reputación, datos y productos.
- **Tres idiomas y cuatro monedas**: la región (Paraguay, Brasil, Argentina o Internacional) define la moneda y el impuesto, y la podés cambiar cuando quieras.

## Decisiones técnicas

- **Next.js 16 con Cache Components.** Las fichas se arman antes y el catálogo queda en caché. La región y la moneda van en una cookie y en un tramo interno de la URL (`/es/py-pyg/…`, lo agrega `proxy.ts`). Así el precio llega ya convertido desde el servidor y la página no parpadea.
- **Cuentas sin romper la caché.** El encabezado y la ficha son iguales para todos. El saludo sale de una cookie sin datos privados, y lo personal de la ficha se pide después de cargar. La sesión real la revisa el servidor en cada página de la cuenta.
- **Una base, dos motores.** Las migraciones de Supabase también corren en PGlite (Postgres en WebAssembly). Sin claves de Supabase, la web usa esa base embebida, y las pruebas corren contra Postgres real sin Docker. El RLS decide qué se ve en los dos casos.
- **Búsqueda en PostgreSQL.** Con una vista materializada, cada búsqueda pasó de unos 350 ms a unos 6 ms.
- **La plata en enteros y calculada en el servidor.** En la base se guardan centavos de dólar. Impuestos, conversión, redondeo, cupones y envío están en módulos con pruebas (`lib/precios.ts`, `lib/compra/`). El navegador nunca calcula un monto: al cobrar, el servidor vuelve a calcular todo.
- **Pedidos congelados.** `registrar_pedido` guarda títulos, precios, tasas y cotización del momento. `confirmar_pago` descuenta el stock y se puede llamar dos veces sin duplicar nada, porque Stripe a veces manda el mismo aviso dos veces.
- **Stripe solo en modo de prueba.** Una clave `sk_live_…` se rechaza, y el webhook revisa la firma.
- **Fotos hechas en Blender, sin bancos de imágenes.** 38 modelos propios (`herramientas/fotos/modelar.py`) y unos 190 modelos CC0 de Poly Haven, todos fotografiados en el mismo estudio.
- **Accesibilidad.** El buscador se usa con teclado, los filtros andan sin JavaScript, el foco se ve, el contraste es AA y se respeta `prefers-reduced-motion`.

Más detalle en [`docs/arquitectura.md`](docs/arquitectura.md). Consumo de CPU en producción: [`docs/consumo.md`](docs/consumo.md).

## Cómo correrlo

Necesitás Node 22 o más nuevo.

```
npm install
npm run dev        # http://localhost:3000 (sin Supabase usa la base embebida)
npm test           # Vitest: base, búsqueda, RLS, precios, impuestos, cupones, envío, carrito, cuentas y PDF
npm run build && npm run test:e2e   # Playwright con el Chrome instalado
```

Para pagar con Stripe en modo de prueba, en `.env.local`: `STRIPE_SECRET_KEY=sk_test_…` y, para el webhook, `STRIPE_WEBHOOK_SECRET=whsec_…` (con `stripe listen --forward-to localhost:3000/api/stripe/webhook`). Tarjeta aprobada: `4242 4242 4242 4242`. Rechazada: `4000 0000 0000 0002`. Sin claves, el pago pasa por un simulador.

Sin Supabase, en `/es/entrar` están la cuenta de prueba, el vendedor de prueba y la admin de prueba. Para conectarlo a Supabase (con entrada por correo y Google), seguí [`docs/supabase.md`](docs/supabase.md). Para volver a generar los datos o las fotos:

```
npm run db:seed                       # supabase/seed.sql desde supabase/seed/*.ts
py herramientas/fotos/descargar.py    # modelos de Poly Haven
blender -b --factory-startup --python herramientas/fotos/modelar.py      # modelos propios
blender -b --factory-startup --python herramientas/fotos/fotografiar.py -- --muestras 32
npm run fotos:web                     # WebP en 240, 480 y 800 px
```

**Lighthouse (build de producción, local):** en escritorio, 100 en las cuatro categorías. En el celular, 100 en Accesibilidad, Buenas prácticas y SEO, y entre 93 y 96 en Rendimiento según la página (la búsqueda, entre 90 y 94). La búsqueda y el carrito tienen `noindex` a propósito. Detalle en [`docs/critica.md`](docs/critica.md).

## Créditos

- Modelos 3D: propios (en el repo) y de [Poly Haven](https://polyhaven.com) (CC0). El autor de cada uno está en [`docs/creditos.md`](docs/creditos.md).
- Tipografías: Schibsted Grotesk y Atkinson Hyperlegible Next (SIL Open Font License), servidas desde el repo.

---

## English

**Tríplice** is an online store with many sellers, like a small Mercado Libre. The stores are in Ciudad del Este, Foz do Iguaçu and Puerto Iguazú. You choose the country you buy from, and you see every price in your currency, with your country's tax. On a product page you can also see the price on the other side of the bridge.

**Live:** [triplice-beta.vercel.app](https://triplice-beta.vercel.app)

*Portfolio project by William Zarza. Products, stores, reviews and payments are not real.*

**Status: phase 5.** The `main` branch has everything: catalog, checkout, accounts, seller dashboard, admin panel and product comparison. Each earlier phase is on its own branch (`fase-0`, `fase-1`, `fase-1-ajustes`, `fase-2`, `fase-3`).

![Seller dashboard: 30-day sales with a chart, today's tasks, best sellers and the reputation breakdown](docs/capturas/vender-resumen-1440.webp)

### What it does

- **Catalog:** 323 products in 18 departments, 15 stores, 5,531 reviews and 451 questions, in Spanish, Portuguese and English.
- **Search:** it works with typos ("cosina" finds "cocina"). It runs in PostgreSQL. A materialized view made each search go from about 350 ms to about 6 ms.
- **Filters:** category, price, brand, department data, rating, free shipping and condition. Filters are normal links, so they work without JavaScript.
- **Prices:** four currencies and each country's tax (a rough simulation). The price is the same on the card, the product page, the cart and the checkout.
- **Cart and checkout:** the cart works without an account. Payment uses Stripe in test mode only. Without Stripe keys, there is a payment simulator. The server calculates every amount.
- **Accounts:** sign in with Google or with an email link. You can see your orders, ask for a return (up to 7 days), download a PDF receipt and write a review. Only people who bought a product can review it.
- **Seller dashboard:** sales of the last 30 days, orders to prepare, questions, stock, and a reputation score that shows where each point comes from.
- **Admin panel:** approve or suspend stores, moderate reported reviews, edit categories, taxes and exchange rates. Exchange rates can come from [Cambio CDE](https://github.com/williamzarza2003/cambio-cde), another project of mine. There is an audit log that nobody can edit.
- **Comparison, lists and alerts:** compare up to 4 products side by side, save products in lists, share a list with a read-only link, and get a simulated price alert in your account (no emails).

![Product comparison with the differences highlighted](docs/capturas/descubrimiento-comparar-1440.webp)

### Technical notes

- **Next.js 16 with Cache Components.** Region and currency go in a cookie and in a hidden part of the URL (`/es/py-pyg/…`, added by `proxy.ts`). The server sends the price already converted, so the page does not flicker.
- **One database, two engines.** The Supabase migrations also run on PGlite (Postgres in WebAssembly). Without Supabase keys, the site uses this embedded database. Tests run against real Postgres without Docker. RLS decides what each user can see.
- **Money as whole numbers.** The database stores US dollar cents. Taxes, currency, rounding, coupons and shipping are in small tested modules. The browser never calculates an amount.
- **Stripe test mode only.** A `sk_live_…` key is rejected. The webhook checks the signature.
- **No stock photos.** 38 models made by me and about 190 CC0 models from Poly Haven, all photographed in Blender.
- **Server cost.** Why production burned CPU and what changed: [`docs/consumo.md`](docs/consumo.md) (Spanish).
- **Lighthouse (local production build):** 100 in all four categories on desktop. On mobile, 100 in Accessibility, Best Practices and SEO, and 93 to 96 in Performance (search: 90 to 94).

### How to run it

```
npm install
npm run dev        # http://localhost:3000, test accounts at /en/entrar
npm test           # Vitest
npm run build && npm run test:e2e   # Playwright
```

For Stripe test mode, set `STRIPE_SECRET_KEY=sk_test_…` (and `STRIPE_WEBHOOK_SECRET`) in `.env.local`. Test card: `4242 4242 4242 4242`. Supabase setup: [`docs/supabase.md`](docs/supabase.md).

### Credits

- 3D models: my own (in this repo) and [Poly Haven](https://polyhaven.com) (CC0). Details in [`docs/creditos.md`](docs/creditos.md).
- Fonts: Schibsted Grotesk and Atkinson Hyperlegible Next (SIL Open Font License).

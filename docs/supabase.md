# Conectar Tríplice a Supabase

La web funciona sin configurar nada: si no encuentra las variables de Supabase, levanta la **misma base PostgreSQL**
embebida en el servidor (PGlite) con las migraciones y el seed de este repo. Así la vista previa de Vercel anda desde
el primer deploy. Con Supabase configurado, los datos salen de tu proyecto y el RLS lo aplica Supabase.

El código no cambia entre los dos modos: las páginas llaman a las mismas funciones SQL (`buscar`, `ficha`, `inicio`…),
con `supabase.rpc` o con PGlite, siempre como rol `anon`.

## 1. Crear el proyecto (lo hace William)

1. Entrá a [supabase.com/dashboard](https://supabase.com/dashboard) → **New project**.
   - Nombre: `triplice`. Región: **South America (São Paulo)**, la más cercana a la triple frontera.
   - Plan gratuito: permite dos proyectos activos (uno ya es `cambio-cde`).
   - Guardá la contraseña de la base en tu gestor de contraseñas: no la pegues en el chat ni en el repo.
2. Esperá a que termine de crearse (1 o 2 minutos).

## 2. Cargar el esquema y los datos

En el proyecto nuevo → **SQL Editor** → **New query**, pegá y ejecutá, **en este orden**, el contenido completo de:

1. `supabase/migrations/20261125000100_catalogo.sql` (tablas, índices, búsqueda y RLS)
2. `supabase/migrations/20261125000200_funciones.sql` (las funciones que usa la web)
3. `supabase/migrations/20261126000100_compra.sql` (fase 2: impuestos, envío, retiro, cupones, carrito y pedidos)
4. `supabase/migrations/20261126000200_precios_con_impuestos.sql` (fase 2: precios con el impuesto de la región)
5. `supabase/migrations/20261127000100_cuentas.sql` (fase 3: perfiles, direcciones, devoluciones, opiniones con fotos, votos, preguntas y el bucket `resenas` de Storage)
6. `supabase/migrations/20261128000100_vendedor.sql` (fase 4: panel del vendedor, reputación calculada, RLS de escritura para las tiendas y el bucket `productos` de Storage)
7. `supabase/migrations/20261130000100_admin.sql` (fase 5: administración, moderación con denuncias, registro de auditoría)
8. `supabase/migrations/20261130000200_descubrimiento.sql` (fase 5: comparador, vistos, comprados juntos, listas, favoritos y alertas de precio)
9. `supabase/seed.sql` (323 productos, 15 tiendas, 5.500 reseñas, reglas de impuesto, zonas, cupones y un historial de
   unos 6.000 pedidos de los últimos 12 meses con 45 compradores ficticios, de donde salen las métricas y la reputación;
   pesa 2,8 MB: si el editor se queja del tamaño, usá la opción B)

Si ya habías cargado las fases 1 a 3 con el seed anterior, alcanza con correr la migración 6: la reputación pasa a
calcularse con los datos que haya (opiniones y preguntas; sin el historial de pedidos del seed nuevo, las entregas a
tiempo y las devoluciones no cuentan hasta que haya pedidos). Para tener todo, lo más simple es cargar todo en orden en
un proyecto vacío.

Opción B, desde tu PC (sin pegar archivos grandes): en el proyecto → **Connect** → copiá la *connection string* de
tipo **Session pooler** y corré, desde la carpeta del repo:

```powershell
$env:SUPABASE_DB_URL = "postgresql://postgres.xxxx:TU_CONTRASEÑA@aws-0-sa-east-1.pooler.supabase.com:5432/postgres"
```
```powershell
npx -y supabase db push --db-url $env:SUPABASE_DB_URL --include-seed
```

Para comprobar que quedó bien, en el SQL Editor:

```sql
select count(*) from public.productos;              -- 323
select public.buscar('{"q":"pava electirca"}') ->> 'corregido';  -- pava electrica
```

## 3. Variables de entorno en Vercel (las cargás vos)

Proyecto → **Connect** (o *Project Settings → API*): copiá la **Project URL** y la clave **anon public**
y la **service_role** (secreta: solo la usa el servidor para registrar y confirmar pedidos; el resto se lee como anónimo
y el RLS decide qué se ve).

En vercel.com → proyecto **triplice** → *Settings → Environment Variables*, para **Production** y **Preview**:

| Nombre | Valor |
| --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | la Project URL (`https://xxxx.supabase.co`) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | la clave anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | la clave service_role (**sin** `NEXT_PUBLIC_`: nunca llega al navegador) |
| `NEXT_PUBLIC_SITIO` | `https://triplice-beta.vercel.app` (imágenes para redes, robots.txt y la vuelta de Stripe; si falta, se usa esa misma) |
| `STRIPE_SECRET_KEY` | la clave secreta **de prueba** de Stripe (`sk_test_…`) |
| `STRIPE_WEBHOOK_SECRET` | el secreto del webhook de prueba (`whsec_…`), ver PENDIENTES |
| `TRIPLICE_SECRETO` | 32 caracteres al azar: firma el comprobante que se guarda en el navegador |

Después, **Redeploy** del último deploy de producción (https://triplice-beta.vercel.app). En el pie de página dice de dónde salen los datos:
"Datos servidos por Supabase" o "por PostgreSQL (PGlite)".

## Para desarrollar en local con Supabase

Copiá `.env.example` a `.env.local` y completá las dos variables. Sin `.env.local`, `npm run dev` usa PGlite.

## 4. Cuentas (fase 3): Auth por email y Google

Sin esto, la vista previa usa la cuenta de prueba (solo existe en la base embebida). Con Supabase conectado:

1. **URL de vuelta.** *Authentication → URL Configuration*:
   - **Site URL:** `https://triplice-beta.vercel.app`
   - **Redirect URLs:** `https://triplice-beta.vercel.app/api/auth/callback`, `https://triplice-*-williamzarza.vercel.app/**` (vistas previas de cada rama) y `http://localhost:3000/api/auth/callback`.
2. **Email.** *Authentication → Sign In / Providers → Email*: dejalo prendido (viene así). Entra con un enlace; no hace falta contraseña. El plan gratuito manda pocos correos por hora: para más, configurá un SMTP propio en *Authentication → Emails*.
3. **Google.** En [console.cloud.google.com](https://console.cloud.google.com) → *APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth* (tipo *Aplicación web*). En *URI de redireccionamiento autorizados* poné la que muestra Supabase en *Sign In / Providers → Google* (termina en `/auth/v1/callback`). Copiá el *ID de cliente* y el *secreto* en ese mismo panel de Supabase y prendé Google.
4. Las fotos de las opiniones usan el bucket `resenas`, que crea la migración de la fase 3 (público, 1 MB por foto, solo WebP: el servidor ya las convierte).

## 5. Panel del vendedor (fase 4)

Sin Supabase, la vista previa ofrece un **vendedor de prueba** (Rubén Ayala, dueño de Casa Nubla) en `/entrar`. Con
Supabase, un vendedor es una cuenta común (entra con email o Google) a la que vos le das la tienda. En el SQL Editor,
con el email de la persona:

```sql
update public.perfiles set rol = 'vendedor' where id = (select id from auth.users where email = 'vendedor@ejemplo.com');
update public.tiendas set duenio_id = (select id from auth.users where email = 'vendedor@ejemplo.com') where slug = 'casa-nubla';
```

Desde ese momento ve **solo** lo de esa tienda en `/vender` (el RLS no le deja leer ni tocar productos, ofertas,
pedidos ni preguntas de otra). Las fotos de los productos van al bucket `productos`, que crea la migración de la
fase 4 (público, 2 MB por foto, solo WebP; cada tienda sube solo a su carpeta). La reputación se recalcula sola cuando
la tienda avanza un pedido o responde una pregunta; para que también se ponga al día con el paso del tiempo (la ventana
es de 12 meses), programá en *Integrations → Cron* (pg_cron) cada hora: `select public.refrescar_catalogo();`.

## 6. Administración (fase 5)

Sin Supabase, la vista previa ofrece una **admin de prueba** (Mirta Giménez) en `/entrar`. Con Supabase, la primera
admin se nombra a mano en el SQL Editor (después, todo se hace desde `/admin`):

```sql
update public.perfiles set rol = 'admin' where id = (select id from auth.users where email = 'tu-correo@ejemplo.com');
```

Desde `/admin/tiendas` → **Dar de alta a un vendedor** se hace lo que antes eran los dos `update` del punto 5: se
escribe el correo de la cuenta (la persona tiene que haber entrado una vez) y se elige una tienda sin dueño o se crea una.
Una admin no se puede sacar el rol a sí misma ni dejar el sitio sin admins (lo frena la base).

### Traer la cotización de Cambio CDE

En `/admin/cotizaciones`, el botón **Traer de Cambio CDE** lee la vista pública `cotizaciones_actuales` del proyecto
de Supabase de Cambio CDE (guaraníes por 1 unidad de cada moneda, con compra y venta) y la convierte a lo que guarda
Tríplice (unidades por 1 dólar) con el promedio entre compra y venta. Muestra la vista previa (valor de hoy, valor
nuevo, variación y la hora de la cotización de Cambio CDE) y guarda solo si confirmás.

Necesita dos variables **solo del servidor** (sin `NEXT_PUBLIC_`). Las dos se copian del proyecto de Cambio CDE en
Supabase → *Project Settings → API* (no del `.env.local` de ese repo: cada proyecto tiene las suyas):

| Nombre | Valor |
| --- | --- |
| `CAMBIO_CDE_SUPABASE_URL` | la Project URL de Cambio CDE (`https://xxxx.supabase.co`) |
| `CAMBIO_CDE_ANON_KEY` | la clave **anon public** de Cambio CDE (la vista es pública; nunca la `service_role`) |

Se cargan en Vercel → proyecto **triplice** → *Settings → Environment Variables* (Production y Preview) y después
**Redeploy**. Para desarrollar, en `.env.local`. Sin ellas, el botón explica cuáles faltan y la cotización se carga
a mano. Al guardar una cotización se invalida la caché de precios: el sitio entero pasa a usar la nueva.

## 7. Descubrimiento (fase 5)

La migración `20261130000200_descubrimiento.sql` no necesita nada a mano, salvo las tareas programadas. En
*Integrations → Cron* (pg_cron), además de `select public.refrescar_catalogo();` cada hora (ahora también rehace
"comprados juntos"), programá cada 30 minutos `select public.revisar_alertas_todas();`: revisa las alertas de precio
de todos contra el precio y la cotización del momento. Si pg_cron ya estaba activado cuando corriste la migración, esa
tarea se creó sola (`revisar-alertas`). Sin pg_cron, las alertas de cada persona se revisan igual cuando entra y cuando
abre su cuenta (como en la vista previa).

El seed suma 640 pedidos de dos productos ("canastas": el celular y su cargador, el termo y la vajilla…) para que
"comprados juntos" tenga datos desde el primer día.

## 8. Respaldo y vuelta atrás

**Vuelta atrás.** Si algo sale mal con Supabase, borrá `NEXT_PUBLIC_SUPABASE_URL` y `NEXT_PUBLIC_SUPABASE_ANON_KEY`
del hosting y volvé a desplegar: la web vuelve a la base embebida, con los datos de demostración. No se pierde nada del
proyecto de Supabase. Lo que se haya cargado mientras estuvo conectado (pedidos, opiniones, cuentas) queda allá y no se
ve en la base embebida.

**Respaldo.** El plan gratuito no guarda copias para restaurar. Antes de correr una migración nueva sobre un proyecto
con datos que importen, sacá una copia desde tu PC (esquema y datos, en dos archivos fuera del repo):

```powershell
npx -y supabase db dump --db-url $env:SUPABASE_DB_URL -f ..\respaldo-triplice-esquema.sql
```
```powershell
npx -y supabase db dump --db-url $env:SUPABASE_DB_URL --data-only -f ..\respaldo-triplice-datos.sql
```

El comando `db dump` usa Docker. Sin Docker, `pg_dump` con la misma cadena de conexión hace lo mismo. La copia tiene
datos de usuarios: no la subas a git.

**Plan gratuito.** Un proyecto sin uso se pausa a la semana; se reactiva a mano desde el panel.

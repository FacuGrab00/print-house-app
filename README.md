# PrintHouse

Sitio público y panel de administración para un taller de impresiones,
sublimación, grabado láser y diseño. Hecho con Nuxt 4, Tailwind 4, MySQL y Drizzle.

- **Sitio público** (`/`): catálogo y configurador que arma el pedido por WhatsApp.
- **Panel** (`/admin`): pedidos, clientes, productos, categorías, galería de trabajos, calendario de entregas y configuración del negocio.

Ambos leen de la misma base: lo que se edita en el panel se ve en el sitio.
No hay contenido escrito en el código — categorías, textos de la portada, pasos
del “cómo pedir”, descuentos y datos de contacto salen todos de la base.

## Puesta en marcha

Hace falta Node 22+ y un MySQL 8.

```bash
yarn install
cp .env.example .env    # completar NUXT_DATABASE_URL y NUXT_SESSION_PASSWORD
yarn db:migrate         # crea las tablas
yarn db:sembrar         # configuración, catálogo y datos de ejemplo
yarn usuario:crear --email hola@printhouse.com --nombre "Tu Nombre" --rol admin
yarn dev
```

El panel queda en `http://localhost:3000/admin`.

### Variables de entorno

| Variable | Para qué |
|---|---|
| `NUXT_DATABASE_URL` | Conexión a MySQL (`mysql://usuario:clave@host:puerto/base`) |
| `NUXT_SESSION_PASSWORD` | Clave para firmar la cookie de sesión, mínimo 32 caracteres |
| `NUXT_OAUTH_GOOGLE_CLIENT_ID` | Opcional: login con Google |
| `NUXT_OAUTH_GOOGLE_CLIENT_SECRET` | Opcional: login con Google |

Sin las de Google el login con email y contraseña funciona igual.

## Datos de prueba

`yarn db:sembrar` deja la base lista para recorrer el panel: configuración del
negocio, categorías, catálogo, galería de trabajos, 9 clientes y 14 pedidos
repartidos en todos los estados, con pagos, historial y fechas de entrega
relativas a hoy, así siempre hay pedidos atrasados, entregas del día y trabajos
futuros.

Se puede repetir sin miedo: la configuración solo se crea si falta, los productos
se actualizan por slug y los clientes y pedidos no se duplican.

```bash
yarn db:sembrar                  # siembra lo que falte
yarn db:reset                    # borra clientes y pedidos, y los vuelve a crear
yarn db:sembrar --sin-pedidos    # configuración, catálogo y clientes
yarn db:productos                # solo configuración y catálogo, sin datos de ejemplo
```

Los datos de ejemplo están en `scripts/lib/datos-demo.ts`, el catálogo semilla en
`app/data/catalog.ts` y los valores iniciales de configuración y categorías en
`shared/utils/`. Todo eso es solo el arranque: después se edita desde el panel,
que es la fuente de verdad.

## Usuarios

```bash
yarn usuario:crear --email hola@printhouse.com --nombre "Nombre" --rol admin
yarn usuario:crear --email equipo@printhouse.com --nombre "Nombre" --rol equipo
yarn usuario:crear --email hola@printhouse.com --nombre "Nombre" --solo-google
```

Si el email ya existe se le actualiza el nombre, el rol y la contraseña.

Hay dos roles: **equipo** usa el panel día a día, y **admin** además puede borrar
pedidos, clientes, productos y pagos, administrar categorías y editar la
configuración del negocio.

## Comandos

| Comando | Qué hace |
|---|---|
| `yarn dev` | Servidor de desarrollo |
| `yarn build` / `yarn preview` | Compilar y previsualizar producción |
| `yarn lint` / `yarn lint:fix` | ESLint |
| `yarn db:generate` | Genera una migración a partir del esquema |
| `yarn db:migrate` | Aplica las migraciones pendientes |
| `yarn db:studio` | Explorador de la base de Drizzle |

## Cómo está organizado

```
app/            Sitio público y panel (páginas, componentes, composables)
  data/         Catálogo semilla y metadatos de presentación del panel
  types/        Tipos derivados de la API
server/
  api/          Endpoints: /api/admin/* pide sesión, el resto es público
  database/     Esquema de Drizzle y migraciones
  utils/        Lógica de pedidos, validaciones y acceso a la base
shared/         Código que usan el servidor, la app y los scripts
scripts/        Seeders y alta de usuarios
```

Los tipos del cliente se derivan de lo que devuelve cada endpoint
(`app/types/panel.ts`), así que no hay interfaces duplicadas que se
desincronicen con el servidor.

### Qué se edita desde el panel

| Pantalla | Qué controla en el sitio |
|---|---|
| Productos | Catálogo, precios, variantes y qué se ve |
| Categorías | Secciones del catálogo, su orden, color e ícono |
| Trabajos | Galería de la portada |
| Configuración | Contacto, textos de la portada, pasos del “cómo pedir”, descuentos por cantidad, seña sugerida y alias de pago |

Lo único que sigue en el código es `site` en `nuxt.config.ts` (dominio, nombre y
descripción para el sitemap y las metaetiquetas): se resuelve al compilar, así
que no puede salir de la base.

# 🛋️ E-commerce Mueblería Hermanos Jota

Sitio web de e-commerce para una mueblería, desarrollado como proyecto grupal del curso Full Stack Developer (ITBA). Permite navegar un catálogo de muebles, ver el detalle de cada producto, agregarlos a un carrito, registrarse e iniciar sesión, finalizar una compra asociada al usuario, contactar a la tienda y administrar el catálogo: crear, editar y eliminar productos.

El frontend es una aplicación React con React Router que consume una API REST propia hecha con Express. Los productos, usuarios y pedidos viven en **MongoDB Atlas**, a la que la API accede con **Mongoose**. La autenticación usa **bcrypt** y **JWT**.

Arquitectura **MERN** (MongoDB, Express, React, Node). Recorrido típico de una compra: el usuario hace login → la API responde con un JWT → el front lo guarda en `localStorage` y lo manda en `Authorization: Bearer` → al finalizar la compra, `POST /api/pedidos` crea el pedido, descuenta stock y el carrito se vacía.

---

## 🌐 Sitio online

**👉 [hermanosjota-ecommerce-zeta.vercel.app](https://hermanosjota-ecommerce-zeta.vercel.app/)**

| Parte | URL |
| :--- | :--- |
| Frontend | https://hermanosjota-ecommerce-zeta.vercel.app/ |
| API | https://hermanosjota-api.onrender.com |
| Productos (ejemplo) | https://hermanosjota-api.onrender.com/api/productos |

El frontend está en **Vercel** (sitio estático de Vite) y la API en **Render** (Web Service de Node). El frontend sabe dónde está la API por `VITE_API_URL`, y la API acepta pedidos del frontend porque su dominio está en `CORS_ORIGIN`. Los detalles están en [Deploy](#-deploy).

> En el plan free de Render el servicio puede dormirse si no hay tráfico; la primera petición después puede tardar ~30–50 s.

---

## 📋 Descripción del proyecto

El proyecto está dividido en dos partes:

- **`backend/`** — API REST con Express y Mongoose. Expone el CRUD de productos, autenticación (registro, login y perfil), pedidos asociados al usuario, sirve las imágenes del catálogo como archivos estáticos y centraliza el manejo de errores.
- **`client/`** — aplicación React (Vite) de una sola página, con React Router. Muestra el catálogo, el detalle, el carrito, login/registro, perfil, mis pedidos, el formulario de contacto y las pantallas de admin para crear y editar productos. El estado de sesión y del carrito vive en Context API (`AuthContext` y `CarritoContext`).

El frontend no tiene productos propios: los pide a la API con `fetch`, centralizado en `services/api.js`, y los muestra con hooks que manejan los estados de carga, error y vacío.

---

## 🧭 Decisiones tomadas

- **API propia con Express y MongoDB Atlas.** En el Sprint 4 los productos estaban en un array de JavaScript; en el Sprint 6 pasaron a una base de datos real, con un esquema de Mongoose que valida los datos antes de guardarlos.
- **Contrato del producto acordado entre los cuatro.** Cada producto tiene `_id`, `nombre`, `descripcion`, `precio`, `stock` e `imagenUrl`. Se pasó del `id` numérico al `_id` de Mongo (un string) y de `imagen` a `imagenUrl`, y se cambió en todo el front a la vez: carrito, detalle, links y keys.
- **Vite en lugar de Create React App.** La consigna menciona CRA, pero CRA levanta el frontend en el 3000, igual que el backend, y eso genera un conflicto de puertos. Vite usa el 5173 y ambos conviven. El listado de mejoras del curso también lo propone.
- **Puerto 3000 para la API**, por decisión del grupo siguiendo la recomendación de la profesora. También se evaluaron el 8080 y el 3001.
- **CORS con lista de orígenes permitidos** en lugar de `cors()` abierto: el frontend puede consultar la API, pero otras páginas que el usuario tenga abiertas en el navegador no.
- **Imágenes servidas por el backend** desde `public/catalogo`, y no desde el frontend, para que todo el catálogo viva en un solo lado. En la base se guarda la ruta relativa (`catalogo/sofa-patagonia.webp`) y el front le agrega la URL de la API; si la ruta empieza con `http`, se usa tal cual, así un producto nuevo puede tener una imagen externa.
- **Imágenes en WebP.** Las originales eran PNG de 1024×1024 y sumaban casi 6 MB. Se pasaron a WebP de 800×800, que pesan unos 50 KB cada una (589 KB en total), así el catálogo carga rápido también en el celular.
- **React Router con un `Layout` común.** Navbar, Footer y el aviso del carrito están en `Layout`, y cada página se renderiza en su `<Outlet>`. Cada vista tiene su URL (`/productos/:id`, `/contacto`), así los links se pueden compartir y el botón "atrás" funciona. Al volver atrás se recupera la posición de scroll.
- **Auth y carrito en Context API.** `AuthProvider` envuelve la app en `main.jsx`; `CarritoProvider` vive en el `Layout`. Las páginas y la Navbar leen sesión y carrito del contexto. El token se guarda en `localStorage` y al recargar se valida con `GET /api/auth/perfil`.
- **Pedidos reales asociados al usuario.** "Finalizar compra" exige sesión: sin login redirige a `/login` y después vuelve. Con sesión hace `POST /api/pedidos` (precios y stock se leen en el servidor) y vacía el carrito si sale bien. El carrito sigue en `localStorage` hasta confirmar la compra, con tope de stock.
- **Rutas protegidas en el front.** `<ProtectedRoute>` envuelve perfil, mis pedidos y admin; sin sesión manda a `/login` y mientras valida el token muestra loading.
- **API en Render, front en Vercel.** Desde el Sprint 8 la API dejó de estar en Vercel y pasó a un Web Service en Render (`rootDir: backend`, `npm start`), con autodeploy desde `main`. El front sigue en Vercel.
- **Mensajes de error pensados para el usuario.** `services/api.js` conserva el código de estado y el detalle por campo que devuelve la API, y el front lo traduce: "Revisá el precio y el stock e intentá de nuevo." en un 400 o "El producto ya no existe o fue eliminado." en un 404.
- **Edición de productos en `/admin/editar-producto/:id`.** La consigna no la pide, pero sin ella el `PUT` de la API no se usaría desde la interfaz. El alta y la edición comparten el mismo formulario. Crear producto aparece en el menú solo con sesión.
- **Seed para la carga inicial.** Los 11 productos del catálogo original se cargan en la base con un script (`npm run seed`). Se borró `data/productos.js`, como pide la consigna, y los datos iniciales quedaron dentro del propio script, así el seed se puede volver a correr si hace falta restaurar el catálogo.
- **Carrito en el centro del header y con la palabra "Carrito" al lado del ícono.** Fue una decisión del grupo a partir de las correcciones de la primera entrega: el ícono quedaba aislado en el extremo derecho y se leía como un detalle menor. Centrado en la barra y con texto al lado, el carrito pasa a ser una sección más de la tienda.
- **Imagen en el home.** El home arrancaba solo con texto. Se agregó un banner con una imagen y un botón de "Ver catálogo", con el objetivo de darle mayor impacto al usuario en la primera impresión. La imagen se importa como módulo desde React y se le pasa al CSS como variable, para que el degradado que garantiza el contraste del texto quede en la hoja de estilos.
- **`JWT_SECRET` distinto en producción.** Nunca va en el repo; en Render se configura una clave nueva, separada de la de desarrollo.

---

## 👥 Integrantes

| Nombre | Sprint 4 | Sprint 6 | Sprint 8 |
| :--- | :--- | :--- | :--- |
| Gastón Guber | API en Express (endpoints, rutas modulares y middlewares), CORS, imágenes servidas desde el backend y `README` | Conexión a MongoDB Atlas y variables de entorno, esquema `Product`, seed del catálogo y rediseño de Contacto | Deploy de la API en Render (Web Service), `render.yaml` y `README` final |
| Martin Fradejas Soria | Catálogo de productos: `ProductCard`, `ProductList`, hook `useProductos` y el detalle | React Router (`Layout`, páginas y rutas), `services/api.js`, rewrite de Vercel, mensajes de error y tope de stock en el carrito | Modelo `Order`, endpoints de pedidos, colección Postman (Auth y Pedidos) y tests con Jest (back y front) |
| Cristian Benjamin Cerioni Lanzilotta | Base del frontend con Vite, estilos y variables del manual de marca, `Navbar`, `Footer` y `ContactForm` | Formulario de alta, URL de las imágenes, botón Eliminar, stock en la interfaz, página 404 e integración con la API | Auth en el front (`AuthContext`, login/registro, `ProtectedRoute`, perfil y mis pedidos), `CarritoContext` y admin con token |
| Diego Garcia | — | CRUD de la API con Mongoose (`GET` por id, `POST`, `PUT` y `DELETE`), errores de Mongoose en el `errorHandler` y colección de Postman | Modelo `User`, middleware `verificarToken`, registro/login/perfil con bcrypt y JWT, y `JWT_SECRET` en `.env.example` |

---

## ✨ Funcionalidades

**Frontend**

- **Navbar condicional:** sin sesión muestra Ingresar y Registrarse; con sesión, el nombre, Mis pedidos, Perfil, Crear producto y Salir. Logo, Inicio, Catálogo, Contacto y el carrito en el centro de la barra (ícono, palabra "Carrito" y contador). Queda fijo arriba al scrollear. En tablet y celular se acomoda en dos filas.
- **Inicio:** banner de bienvenida con imagen, título y botón "Ver catálogo", y el catálogo debajo.
- **Catálogo de productos (`/productos`):** grilla de tarjetas con imagen, nombre, precio en formato ARS y stock (dos columnas en el celular). Tiene buscador por nombre (sin importar mayúsculas ni tildes: "cordoba" encuentra "Sillas Córdoba"), orden por precio o por nombre y contador de resultados. Incluye estados de carga (spinner), de error con botón "Reintentar", de lista vacía y de búsqueda sin resultados.
- **Detalle de producto (`/productos/:id`):** miga de pan, imagen grande, nombre, descripción, precio, stock y selector de cantidad, con los botones "Agregar al carrito", "Volver al catálogo", "Editar" y "Eliminar" (admin con sesión). Aparece al instante con los datos que ya trajo el catálogo y se actualiza con `GET /api/productos/:id`. Si el producto no existe muestra "Producto no encontrado", y si la dirección tiene un id mal formado, "Producto no válido".
- **Registro y login (`/registro`, `/login`):** formularios controlados con validación en el cliente y errores del back (409 email repetido, 401 credenciales). Al terminar vuelven a la página de donde venía el usuario.
- **Perfil y mis pedidos (`/perfil`, `/mis-pedidos`):** rutas protegidas. Perfil muestra los datos del usuario; Mis pedidos lista fecha, productos y total, con loading, error y estado vacío.
- **Alta y edición de productos (`/admin/crear-producto` y `/admin/editar-producto/:id`):** rutas protegidas. Formulario controlado con validación en el cliente. Mientras se guarda, el botón se deshabilita; si la API responde con error, lo muestra arriba del botón. Las mutaciones mandan el token; si la API responde `401`, llevan a `/login`.
- **Eliminar producto:** pide confirmación, lo borra con `DELETE`, lo saca del carrito y vuelve al catálogo. Si falla, muestra el error en la página.
- **Carrito de compras (`CarritoContext`):** contador en el navbar y panel desplegable con cada producto, su cantidad (con botones + y −), el botón "Quitar", el total y "Finalizar compra". Se cierra con Escape o al hacer clic afuera. Se guarda en `localStorage`. Al agregar aparece un aviso flotante. Respeta el tope de stock. Sin sesión, finalizar compra manda a login; con sesión crea el pedido en la API y vacía el carrito si sale bien.
- **Contacto (`/contacto`):** formulario controlado con validación propia: campos obligatorios (no acepta solo espacios) y formato de email, con el error debajo de cada campo. Al fallar la validación, el foco va al primer campo a corregir. Al enviar muestra un mensaje de éxito que se borra solo al minuto, al volver a escribir o al cambiar de pestaña. Al lado tiene un panel con los datos del showroom, WhatsApp y email.
- **Página 404:** cualquier dirección que no existe muestra "Página no encontrada" con un link al inicio.
- **Footer:** datos de contacto y redes con íconos SVG. Todos son links: la dirección abre Google Maps, el WhatsApp abre el chat y el email abre el correo.
- **Vista previa al compartir:** `meta description` y etiquetas Open Graph, así el link muestra título, descripción e imagen en WhatsApp y redes.

**Backend**

- **API REST** de productos, autenticación y pedidos sobre MongoDB Atlas.
- **Autenticación:** registro y login con bcrypt (salt 10) y JWT (`expiresIn: 7d`). El perfil y las rutas que crean, editan o borran productos exigen token. El usuario en las respuestas es `{ _id, nombre, email }` (nunca la contraseña).
- **Pedidos:** `POST /api/pedidos` y `GET /api/pedidos/mios` protegidos. El usuario sale de `req.usuario`, no del body. Precios y stock se leen de la base; se descuenta stock al crear el pedido.
- **Validación con Mongoose:** nombre y precio obligatorios, precio y stock no negativos y stock entero. `nombre`, `descripcion` e `imagenUrl` se guardan sin espacios al principio ni al final (`trim`), así que un nombre de solo espacios da `400`. Todos los mensajes de error están en español, incluido cuando el precio o el stock no son números. El `PUT` también valida (`runValidators`).
- **Solo se guardan los campos del modelo:** lo que llegue en el body fuera de `nombre`, `descripcion`, `precio`, `stock` e `imagenUrl` (por ejemplo `_id` o `createdAt`) se ignora.
- **CORS** configurado con una lista de orígenes permitidos, para que el frontend pueda consultar la API desde otro dominio.
- **Archivos estáticos:** las imágenes del catálogo se sirven desde `/catalogo`.
- **Logging global** de cada petición (método y URL), en un middleware propio.
- **Middlewares separados** de la configuración, en `middlewares/`: logger, conexión a la base, `verificarToken`, 404, errores y 405.
- **Conexión a MongoDB:** `server.js` se conecta antes de escuchar; el middleware de `/api` asegura la conexión antes de atender cada pedido a la API.
- **Manejo de errores centralizado:** `400` con el detalle de cada campo cuando los datos no son válidos, `400` para ids mal formados y JSON roto, `401` sin token válido, `404` para recursos y rutas inexistentes, `405` para métodos no soportados, `409` si el email ya existe y `500` para errores internos, siempre en JSON.

---

## 🛠️ Tecnologías utilizadas

**Backend**

- Node.js
- Express 5
- MongoDB Atlas + Mongoose 9
- `bcrypt` — hash de contraseñas
- `jsonwebtoken` — JWT de sesión
- `dotenv` — variables de entorno
- `cors` — habilitado para el origen del frontend
- `jest` — pruebas unitarias
- `nodemon` — reinicio automático en desarrollo
- ES Modules (`import` / `export`)

**Frontend**

- React 19
- React Router 7
- Vite 8 — bundler y servidor de desarrollo
- Context API — `AuthContext` y `CarritoContext`
- Jest + Testing Library — pruebas unitarias
- `oxlint` — linter
- CSS3 — custom properties en `:root`, Flexbox y Grid, diseño responsivo
- Google Fonts (Inter + Playfair Display)

---

## 📁 Estructura del proyecto

```
HermanosJota-E-commerce/
├── backend/
│   ├── app.js                     # Configura y exporta la app de Express
│   ├── server.js                  # Punto de entrada: conecta a MongoDB y después hace listen()
│   ├── .env                       # Variables de entorno (no se sube al repo)
│   ├── .env.example               # Plantilla del .env, sin datos reales
│   ├── config/
│   │   └── db.js                  # Conexión a MongoDB Atlas con Mongoose
│   ├── models/
│   │   ├── Product.js             # Esquema del producto
│   │   ├── User.js                # Esquema del usuario (toJSON sin password)
│   │   └── Order.js               # Esquema del pedido
│   ├── controllers/
│   │   ├── productosController.js # CRUD de productos
│   │   ├── authController.js      # Registro, login y perfil
│   │   └── pedidosController.js   # Crear pedido y listar los del usuario
│   ├── routes/
│   │   ├── productos.js
│   │   ├── auth.js
│   │   └── pedidos.js
│   ├── middlewares/
│   │   ├── logger.js
│   │   ├── conectarDB.js
│   │   ├── verificarToken.js      # Authorization: Bearer <JWT>
│   │   ├── notFound.js
│   │   ├── errorHandler.js
│   │   └── methodNotAllowed.js
│   ├── tests/
│   │   ├── verificarToken.test.js
│   │   └── errorHandler.test.js
│   ├── scripts/
│   │   ├── seed.js                # Carga inicial del catálogo (npm run seed)
│   │   └── limpiar-pruebas.js
│   ├── postman/
│   │   └── jota-api.postman_collection.json
│   ├── public/
│   │   └── catalogo/              # Imágenes (WebP) servidas como archivos estáticos
│   └── package.json
│
├── client/
│   ├── index.html
│   ├── vite.config.js
│   ├── jest.config.cjs            # Jest con jsdom y los mocks de jest/
│   ├── babel.config.cjs           # Para que Jest entienda JSX e import/export
│   ├── vercel.json                # Rewrite de SPA: toda ruta sirve index.html
│   ├── .env                       # URL de la API (no se sube al repo)
│   ├── .env.example               # Plantilla con VITE_API_URL local
│   ├── public/
│   │   └── og-image.jpg
│   ├── jest/                      # Setup de Jest y mocks de config/api.js y de las imágenes
│   ├── src/
│   │   ├── main.jsx               # BrowserRouter + AuthProvider
│   │   ├── App.jsx                # Rutas públicas y protegidas
│   │   ├── assets/
│   │   ├── pages/
│   │   │   ├── InicioPage.jsx
│   │   │   ├── CatalogoPage.jsx
│   │   │   ├── DetallePage.jsx
│   │   │   ├── ContactoPage.jsx
│   │   │   ├── LoginPage.jsx
│   │   │   ├── RegistroPage.jsx
│   │   │   ├── PerfilPage.jsx
│   │   │   ├── MisPedidosPage.jsx
│   │   │   ├── CrearProductoPage.jsx
│   │   │   ├── EditarProductoPage.jsx
│   │   │   └── NoEncontradoPage.jsx
│   │   ├── components/
│   │   │   ├── Layout.jsx         # Navbar + Outlet + Footer + CarritoProvider
│   │   │   ├── Navbar.jsx
│   │   │   ├── ProtectedRoute.jsx
│   │   │   ├── ProtectedRoute.test.jsx
│   │   │   ├── CarritoPanel.jsx
│   │   │   ├── Hero.jsx
│   │   │   ├── Footer.jsx
│   │   │   ├── ContactForm.jsx
│   │   │   ├── ProductList.jsx
│   │   │   ├── ProductCard.jsx
│   │   │   ├── ProductCard.test.jsx
│   │   │   ├── ProductDetail.jsx
│   │   │   ├── ProductForm.jsx
│   │   │   ├── AvisoCarrito.jsx
│   │   │   └── ScrollAlNavegar.jsx
│   │   ├── context/
│   │   │   ├── AuthContext.jsx
│   │   │   ├── CarritoContext.jsx
│   │   │   └── CarritoContext.test.jsx
│   │   ├── config/
│   │   │   └── api.js             # URL base de la API
│   │   ├── services/
│   │   │   └── api.js             # fetch a productos, auth y pedidos
│   │   ├── hooks/
│   │   │   ├── useProductos.js
│   │   │   └── useProducto.js
│   │   ├── utils/
│   │   │   ├── formatPrice.js
│   │   │   ├── mensajeError.js
│   │   │   └── textoStock.js
│   │   └── styles/
│   │       ├── style.css
│   │       ├── catalogo.css
│   │       ├── producto-detalle.css
│   │       ├── admin.css
│   │       └── cuenta.css
│   └── package.json
│
├── render.yaml                    # Blueprint del Web Service en Render
└── README.md
```

---

## 🔌 Endpoints de la API

Base local: `http://localhost:3000` · En producción: `https://hermanosjota-api.onrender.com`

🔒 = requiere header `Authorization: Bearer <token>`. Sin token → `401 { "error": "No autorizado, token no proporcionado" }`; con un token inválido o vencido → `401 { "error": "No autorizado, token inválido o expirado" }`.

| Método | Ruta | Auth | Descripción | Respuesta |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | — | Health check | `200` — mensaje de la API |
| `GET` | `/api/productos` | — | Lista todos los productos | `200` — array de productos |
| `GET` | `/api/productos/:id` | — | Detalle de un producto | `200` — producto · `400` — id inválido · `404` — no existe |
| `POST` | `/api/productos` | 🔒 | Crea un producto | `201` — producto creado · `400` — datos inválidos |
| `PUT` | `/api/productos/:id` | 🔒 | Actualiza los campos enviados | `200` — producto actualizado · `400` · `404` |
| `DELETE` | `/api/productos/:id` | 🔒 | Elimina un producto | `200` — producto eliminado · `400` · `404` |
| `POST` | `/api/auth/registro` | — | Registra un usuario | `201` — `{ token, usuario }` · `400` · `409` si el email ya existe |
| `POST` | `/api/auth/login` | — | Inicia sesión | `200` — `{ token, usuario }` · `401` si no coinciden |
| `GET` | `/api/auth/perfil` | 🔒 | Usuario de la sesión | `200` — `{ usuario }` |
| `POST` | `/api/pedidos` | 🔒 | Crea un pedido y descuenta stock | `201` — `{ pedido }` · `400` si falta stock o el carrito está vacío |
| `GET` | `/api/pedidos/mios` | 🔒 | Pedidos del usuario (más nuevos primero) | `200` — array de pedidos |
| `GET` | `/catalogo/:imagen` | — | Imagen del catálogo (archivo estático) | `200` — `image/webp` |

**El producto:**

```json
{
  "_id": "6ae7cabd386def6702e2fa39",
  "nombre": "Aparador Uspallata",
  "descripcion": "Aparador de líneas limpias inspirado en los valles de Uspallata...",
  "precio": 245000,
  "stock": 10,
  "imagenUrl": "catalogo/aparador-uspallata.webp",
  "createdAt": "2026-11-01T23:37:33.000Z",
  "updatedAt": "2026-11-01T23:37:33.000Z"
}
```

`nombre` y `precio` son obligatorios; `precio` y `stock` no pueden ser negativos, y `stock` tiene que ser entero y vale `0` si no se manda. `nombre`, `descripcion` e `imagenUrl` se guardan sin espacios al principio ni al final, así que un `nombre` de solo espacios cuenta como vacío y da `400`.

**El usuario** (nunca incluye `password`):

```json
{
  "_id": "65f0a1b2c3d4e5f678901234",
  "nombre": "Ana Pérez",
  "email": "ana@ejemplo.com"
}
```

**Errores:** siempre en JSON y en español. Cuando los datos no son válidos (también si `precio` o `stock` no son números), la respuesta trae el detalle de cada campo:

```json
{ "error": "Datos inválidos", "detalles": { "precio": "El precio no puede ser negativo" } }
```

```bash
curl http://localhost:3000/api/productos
curl -X POST http://localhost:3000/api/auth/registro -H "Content-Type: application/json" -d "{\"nombre\":\"Ana\",\"email\":\"ana@ejemplo.com\",\"password\":\"secreto1\"}"
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d "{\"email\":\"ana@ejemplo.com\",\"password\":\"secreto1\"}"
curl -i http://localhost:3000/api/productos/000000000000000000000000      # 404
```

**Postman:** la colección está en `backend/postman/jota-api.postman_collection.json`. Al importarla, la variable `baseUrl` apunta a `http://localhost:3000`. Tiene cuatro carpetas: Auth, Productos, Errores y Pedidos. Conviene correrla en orden: Auth va primero porque el registro crea un usuario nuevo y guarda `{{token}}`, que las otras carpetas usan para crear, editar y borrar. Productos también prueba que sin token esas rutas dan `401`. Para `POST` y `PUT` de productos también hay casos con nombre de solo espacios, stock decimal y precio no numérico, que esperan `400`. Los usuarios de prueba que deja (`prueba-<número>@example.com`) y sus pedidos se borran con `npm run limpiar-pruebas` desde `backend`.

---

## 🔐 Variables de entorno

**Backend** — `backend/.env`. No se sube al repo porque tiene la contraseña de la base y el secreto JWT: cada integrante lo crea copiando `backend/.env.example` y completa los valores reales por un canal privado.

| Variable | Obligatoria | Valor por defecto | Para qué sirve |
| :--- | :--- | :--- | :--- |
| `MONGODB_URI` | Sí | — | Connection string de MongoDB Atlas |
| `JWT_SECRET` | Sí (auth) | — | Clave para firmar y verificar los JWT. En producción tiene que ser distinta a la de desarrollo |
| `PORT` | No | `3000` | Puerto de la API |
| `CORS_ORIGIN` | No | `http://localhost:5173,http://localhost:5174,http://localhost:4173` | Orígenes que pueden consultar la API, separados por coma |

```bash
MONGODB_URI=mongodb+srv://usuario:password@cluster.mongodb.net/
JWT_SECRET=secreto_de_desarrollo_ejemplo_123
CORS_ORIGIN=http://localhost:5173
```

**Frontend** — `client/.env`. Tampoco se sube al repo: se crea copiando `client/.env.example`, que ya trae la URL de la API local.

| Variable | Valor local | Para qué sirve |
| :--- | :--- | :--- |
| `VITE_API_URL` | `http://localhost:3000` | URL base de la API |

> ⚠️ **Para el equipo:** antes el `client/.env` venía en el repo. Al hacer pull de ese cambio, git lo borra de tu carpeta, así que hay que volver a crearlo desde el `.env.example` (ver [Frontend](#2-frontend)).

---

## 💻 Cómo correrlo localmente

**Requisito previo:** Node.js 18 o superior (probado en Node 24).

Cloná el repositorio:

```bash
git clone https://github.com/TinchoARS/HermanosJota-E-commerce.git
cd HermanosJota-E-commerce
```

### 1. Backend

Creá `backend/.env` copiando el `.env.example` y completá `MONGODB_URI` y `JWT_SECRET` (ver [Variables de entorno](#-variables-de-entorno)):

```bash
cp backend/.env.example backend/.env           # macOS, Linux o Git Bash
Copy-Item backend/.env.example backend/.env    # Windows (PowerShell)
```

Y después:

```bash
cd backend
npm install
npm run dev        # o: npm start
```

Primero se conecta a MongoDB y, recién cuando la conexión está lista, queda escuchando en `http://localhost:3000`. Si no puede conectarse, muestra el error y se cierra.

### 2. Frontend

En **otra terminal**, desde la raíz del repo, creá `client/.env` copiando el `.env.example`, que ya trae `VITE_API_URL=http://localhost:3000`:

```bash
cp client/.env.example client/.env           # macOS, Linux o Git Bash
Copy-Item client/.env.example client/.env    # Windows (PowerShell)
```

Y después:

```bash
cd client
npm install
npm run dev
```

Queda disponible en `http://localhost:5173`.

> Necesitás las dos terminales corriendo a la vez: el frontend no tiene los productos adentro, los pide a la API en cada carga.

Otros scripts del frontend, también desde `client`:

```bash
npm run lint       # revisa el código con oxlint
npm run build      # build de producción en client/dist, el mismo que genera Vercel
npm run preview    # sirve ese build en http://localhost:4173
```

El build toma `VITE_API_URL` del `client/.env`. Si querés probar el preview contra la API local, sumá `http://localhost:4173` a `CORS_ORIGIN` en tu `backend/.env`, porque el `.env.example` trae solo el 5173.

### 3. Seed (carga inicial del catálogo)

La base compartida ya tiene cargados los 11 productos del catálogo, así que **no hace falta correrlo** para trabajar.

Si hace falta restaurarlo, el script borra todos los productos de la base y carga los 11 del catálogo inicial con stock 10:

```bash
cd backend
npm run seed
```

> ⚠️ El seed reemplaza todo el catálogo: se pierden los productos creados desde la app y los `_id` cambian, así que los carritos guardados quedan vacíos.

### Sobre los puertos

El backend escucha en el **3000** y el frontend en el **5173**, así que no se pisan. Ese desacople viene de usar **Vite**, que por defecto levanta el dev server en el 5173; antes, con Create React App, el frontend también iba al 3000 y ahí sí había conflicto.

El **3000 se mantiene por decisión conjunta del grupo, siguiendo la recomendación de la profesora**. También se evaluaron el 8080 y el 3001, pero se eligió el 3000 por ser la convención de Node/Express y el indicado en el curso.

Si en tu máquina el 3000 está ocupado, corré el backend en otro puerto (o cambiá `PORT` en tu `backend/.env`) y poné `VITE_API_URL=http://localhost:4000` en tu `client/.env`:

```bash
PORT=4000 npm run dev            # macOS, Linux o Git Bash
$env:PORT=4000; npm run dev      # Windows (PowerShell)
```

---

## 🧪 Pruebas

**Backend** (ESM; el script usa `node --experimental-vm-modules`):

```bash
cd backend
npm test
```

Cubre `verificarToken` (sin token, inválido y válido) y el `errorHandler` (`ValidationError` → 400 con detalles, email duplicado `11000` → 409).

**Frontend:**

```bash
cd client
npm test
```

Cubre `ProductCard`, `ProtectedRoute` (sin sesión redirige) y `CarritoContext` (suma y respeta el stock). Jest mockea `config/api.js` porque no entiende `import.meta.env`, y usa `identity-obj-proxy` para el CSS.

---

## 🚀 Deploy

| Proyecto | Plataforma | Root directory | Branch | Variables de entorno |
| :--- | :--- | :--- | :--- | :--- |
| API | Render (Web Service) | `backend` | `main` | `MONGODB_URI`, `CORS_ORIGIN=https://hermanosjota-ecommerce-zeta.vercel.app`, `JWT_SECRET` (uno nuevo, no el de desarrollo) |
| Frontend | Vercel | `client` | `main` | `VITE_API_URL=https://hermanosjota-api.onrender.com` |

- Build / start de la API en Render: `npm install` / `npm start`. Autodeploy desde `main`. La config también está en `render.yaml`.
- En MongoDB Atlas, **Network Access** tiene que permitir `0.0.0.0/0`, porque Render (y antes Vercel) no tienen IPs fijas.
- El frontend necesita el rewrite de `client/vercel.json`: sin él, recargar la página en `/productos/abc` daría 404, porque esa ruta la resuelve React Router y no existe como archivo.
- Vercel solo construye `main`. El proyecto tiene un *Ignored Build Step* que cancela los deploys del resto de las ramas, así que no hay previews.
- Si cambia la URL del front, o si algún día se activan los previews (cada uno tiene su propia URL), hay que sumar la URL nueva a `CORS_ORIGIN` en Render.
- Antes del Sprint 8 la API estaba en Vercel, en el proyecto `hermanosjota-api`. Ese proyecto quedó pausado y desconectado del repo, así que ya no se despliega con cada push a `main` y su URL responde 503. Sigue creado, por si hubiera que reactivarlo.

---

## 🔀 Flujo de trabajo

El equipo trabaja con ramas propias a partir de `develop`, siguiendo el formato `nombre/TituloCambios`. Los cambios se integran mediante Pull Requests hacia `develop`, donde `main` recibe las versiones estables.

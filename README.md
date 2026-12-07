# Transfer-Black — Validador de Cupones (PWA Comercios)

Aplicación web progresiva (PWA) *mobile-first* diseñada para que los comercios adheridos de **Transfer-Black** validen y canjeen cupones de descuento en mostrador mediante escaneo de código QR o ingreso manual del código alfanumérico.

---

## Stack tecnológico

- **Framework:** React 19 + TypeScript + Vite 8
- **Estilos:** Tailwind CSS 3 + Lucide React
- **Estado y datos:** Zustand (persistencia de sesión en `localStorage`) + TanStack Query + Axios
- **Escaneo QR:** `html5-qrcode`
- **Enrutamiento:** React Router DOM 7

---

## Requisitos previos

- Node.js 20 o superior
- Backend de Transfer-Black ejecutándose (local o remoto)
- Una **API Key de comercio** emitida desde el panel administrador (`admin-web`)

---

## Variables de entorno

Copia `.env.example` a `.env` en la raíz del proyecto:

```bash
cp .env.example .env
```

| Variable | Descripción | Valor por defecto |
| --- | --- | --- |
| `VITE_API_URL` | URL base del backend con prefijo de versión incluido (ej. `https://transfer-black-api.onrender.com/api/v1`) | `http://localhost:3000/api/v1` |

---

## Cómo obtener la API Key para iniciar sesión

El acceso al validador es exclusivo por comercio adherido y no utiliza usuario/contraseña, sino una **API Key** provista por el administrador:

1. Ingresa al panel administrador (`admin-web`) y ve a la sección **Comercios** (`/comercios`).
2. En la columna **Acciones** del comercio correspondiente, selecciona el ícono de **llave** (*Generar / rotar API Key de canje*).
3. Si la bóveda de seguridad del administrador está bloqueada, el panel solicitará desbloquearla (`X-Admin-Elevation-Token`).
4. Confirma la acción y copia la clave desde el modal que se muestra en pantalla.
5. Pega esa clave en la pantalla de inicio de sesión del validador (`/login`).

> **Importante:** Por seguridad, el backend almacena únicamente el hash SHA-256 de la clave y la muestra en texto plano **una sola vez**. Si se pierde o compromete, debe generarse una nueva desde el panel admin, lo cual invalida automáticamente la anterior.

---

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (http://localhost:5174)
npm run dev

# Compilar verificación de tipos y bundle de producción
npm run build

# Previsualizar el build de producción (http://localhost:4174)
npm run preview
```

### Pruebas con cámara en dispositivos móviles

Los navegadores móviles requieren un contexto seguro (**HTTPS** o `localhost`) para habilitar el acceso a la cámara.

Para probar en un teléfono en desarrollo local, expone el puerto `5174` con un túnel HTTPS (por ejemplo, `ngrok`). `vite.config.ts` ya tiene habilitados los hosts `.ngrok-free.dev` y `.ngrok-free.app`:

```bash
ngrok http 5174
```

---

## Flujo funcional y endpoints consumidos

Todas las solicitudes autenticadas envían la cabecera `X-Merchant-Api-Key` de forma automática a través de `src/core/api/merchantApi.ts`. Si el servidor responde `401`, la sesión local se limpia automáticamente.

| Endpoint | Uso en la PWA |
| --- | --- |
| `GET /merchants/me` | Verifica la API Key al iniciar sesión y refresca el perfil del comercio al abrir la app (renovando URLs firmadas del logo y detectando claves rotadas o comercios inactivos). |
| `POST /vouchers/preview` | Consulta y valida el cupón sin canjearlo, mostrando el detalle del beneficio en el modal de preconfirmación. |
| `POST /vouchers/redeem` | Confirma y quema el cupón de forma definitiva, registrando auditoría en el backend. |

### Formatos de cupón soportados

`buildVoucherLookupPayload` (`src/core/vouchers/actions/voucherValidator.actions.ts`) interpreta automáticamente:

- Token JWT firmado escaneado desde QR (`{ qrToken }`).
- JSON embebido en QR con formato `{ "qrToken": "..." }` o `{ "code": "..." }`.
- Código alfanumérico ingresado manualmente (`{ code }`, normalizado a mayúsculas).

---

## Estructura del proyecto

Sigue la misma arquitectura por capas que `admin-web`:

```text
public/
  manifest.webmanifest          # Manifiesto PWA e íconos
  sw.js                         # Service Worker
src/
  core/
    api/
      merchantApi.ts            # Cliente Axios e interceptores de API Key / 401
    auth/
      actions/                  # Verificación de API Key (/merchants/me)
      interfaces/               # Tipos de sesión y perfil del comercio
    vouchers/
      actions/                  # Preview, redeem y parseo de errores de negocio
      interfaces/               # Tipos de payload, respuesta y errores
  presentation/
    providers/                  # TanStack Query provider
    store/                      # Store Zustand persistido (tb-validator-merchant-session)
    utils/                      # Helpers de clases CSS, fechas y descuentos
    validator/
      LoginScreen.tsx           # Acceso con API Key del comercio
      ValidatorScreen.tsx       # Pantalla principal de escaneo y canje
      components/               # Escáner QR, formulario manual, modal de preview y resultado
      hooks/                    # Hook de orquestación de preview/redeem
```

---

## Despliegue

El proyecto está preparado para desplegarse como SPA en **Vercel** mediante `vercel.json` (reescritura de todas las rutas a `/index.html`).

1. Conecta el repositorio en Vercel.
2. Configura la variable de entorno `VITE_API_URL` apuntando a la API de producción (con `/api/v1`).
3. Comando de build: `npm run build` — Directorio de salida: `dist`.

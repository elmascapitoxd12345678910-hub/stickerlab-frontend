# Tienda Frontend (E-Commerce Web App)

Aplicación frontend moderna de comercio electrónico construida con **React 18+**, **Vite**, **TailwindCSS**, **React Router DOM** y **Context API**. Desarrollada cumpliendo de forma acumulativa y estricta los requerimientos de las **Clases 1 a 10**, normativas legales argentinas (Ley 25.326, Ley 24.240 y Disposición 954/2025) y contratos de API REST.

---

## 🛠️ Tecnologías y Arquitectura

- **Framework**: React 18+ con Vite
- **Enrutamiento**: React Router DOM v7 (BrowserRouter, Routes, Route, useNavigate, useParams, useLocation)
- **Estilos**: TailwindCSS v3 con tipografía moderna (*Plus Jakarta Sans*), microinteracciones y diseño responsivo
- **Iconos**: Lucide React
- **Gestión de Estado Global**: Context API (`AuthContext` y `CarritoContext`)
- **Almacenamiento Local**: `localStorage` con parseo resiliente (bloques `try/catch`)

---

## 📁 Estructura del Proyecto

```plaintext
tienda-frontend/
├── src/
│   ├── components/
│   │   ├── Header.jsx          # Navegación responsive, contador de carrito y estado de sesión
│   │   ├── Footer.jsx          # Pie de página legal con enlace obligatorio al Botón de Arrepentimiento
│   │   ├── ProductCard.jsx     # Tarjeta de producto con aspect-square, cuotas y garantía
│   │   └── RutaProtegida.jsx   # Envoltorio de rutas privadas con redirección a /login
│   ├── pages/
│   │   ├── Catalogo.jsx        # Catálogo con buscador, paginación dinámica y manejo de estados
│   │   ├── DetalleProducto.jsx # Ficha de producto, cantidad y panel de subida de imágenes (FASE 10)
│   │   ├── Carrito.jsx         # Carrito global, cálculo de totales y confirmación segura
│   │   ├── Login.jsx           # Inicio de sesión con application/x-www-form-urlencoded
│   │   ├── Registro.jsx        # Registro con consentimiento obligatorio de la Ley 25.326
│   │   ├── MisPedidos.jsx      # Historial de pedidos con revocación legal (10 días) y role="status"
│   │   ├── Arrepentimiento.jsx # Página pública informativa de revocación (Disp. 954/2025 y Ley 24.240)
│   │   └── MisDatos.jsx        # Gestión de datos personales, exportación JSON y baja con "ELIMINAR"
│   ├── context/
│   │   ├── AuthContext.jsx     # Proveedor de autenticación (usuario, token, authHeaders, login, logout)
│   │   └── CarritoContext.jsx  # Proveedor del carrito (items persistidos, agregar, quitar, vaciar, total)
│   ├── services/
│   │   └── api.js              # Cliente API centralizado consumiendo VITE_API_URL
│   ├── utils/
│   │   └── imagenes.js         # Helper urlImagen(producto) para resolución de imágenes
│   ├── App.jsx                 # Configuración de rutas, proveedores globales y layout
│   ├── index.css               # Directivas base de TailwindCSS
│   └── main.jsx                # Punto de entrada de la aplicación
├── .env                        # VITE_API_URL=http://localhost:8000
├── .env.example
├── .gitignore
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js              # Configuración de proxy para desarrollo (/api -> http://127.0.0.1:8000)
└── package.json
```

---

## ⚖️ Cumplimiento Legal y Normativo

1. **Ley 25.326 (Protección de Datos Personales)**:
   - Registro con casilla obligatoria de verificación de consentimiento. El botón de registro permanece inhabilitado si la casilla no está marcada.
   - Panel de **Mis Datos** con visualización de datos de perfil, fecha de consentimiento e historial.
   - Exportación de datos personales en formato JSON (`/usuarios/me/exportar`).
   - Derecho al olvido / supresión de cuenta (`DELETE /usuarios/me`) exigiendo escribir la palabra exacta `"ELIMINAR"` para habilitar la confirmación.
2. **Disposición 954/2025 y Ley 24.240 (Botón de Arrepentimiento)**:
   - Enlace permanente en el `Footer` con el texto exacto **"Botón de arrepentimiento"** accesible públicamente desde todas las vistas.
   - Vista informativa pública `/arrepentimiento` detallando el plazo de 10 días corridos, gratuidad y gastos de envío a cargo del comercio.
   - Revocación desde `MisPedidos.jsx` controlada mediante `puedeRevocar(pedido)` (máximo 10 días desde la compra).
   - Visualización prominente del **código de solicitud** resultante en pantalla con el atributo accesible `role="status"`.

---

## 🔒 Reglas Técnicas y Contratos de API

1. **Checkout (POST /pedidos/)**:
   - Solo se envía el contrato estricto: `{ "items": [ { "producto_id": X, "cantidad": Y } ] }`. No se transmiten precios, nombres ni totales.
   - Protección contra doble clic (`if (enviando) return;`).
   - Manejo de códigos 201 (éxito y redirección a mis pedidos), 401 (sesión expirada) y 409 (conflicto de stock reportado por backend).
2. **Subida de Archivos FormData (POST /productos/:id/imagen)**:
   - **NUNCA** se define manualmente el encabezado `'Content-Type': 'multipart/form-data'`. El navegador genera automáticamente el boundary.
   - Solo se envía `Authorization: Bearer <token>`.
   - Campo de archivo obligatorio: `"archivo"`.
   - Validación cliente: tipo (`image/*`), tamaño máximo 2 MB.
   - Vista previa con `URL.createObjectURL(file)` y liberación de memoria con `URL.revokeObjectURL(preview)`.
   - `input[type="file"]` sin atributo `value`, manipulado mediante `ref`.

---

## 🚀 Puesta en Marcha

### Instalación de dependencias:
```bash
cd tienda-frontend
npm install
```

### Ejecutar servidor de desarrollo:
```bash
npm run dev
```

El servidor iniciará en `http://localhost:5173`. Las llamadas a la API se dirigirán a `http://localhost:8000` (o al proxy `/api`).

### Compilar para producción:
```bash
npm run build
```

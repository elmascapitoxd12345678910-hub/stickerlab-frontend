// Centralized API Service for Tienda Frontend
const BASE_URL = import.meta.env.VITE_API_URL || 'https://stickerlab-backend-vk3n.onrender.com';

/**
 * Helper to obtain authentication headers with Bearer token
 */
export function getAuthHeaders() {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
}

/**
 * Standard HTTP response handler with detailed error extraction
 */
async function handleResponse(res, customErrors = {}) {
  if (!res.ok) {
    if (customErrors[res.status]) {
      throw new Error(customErrors[res.status]);
    }

    let errorMessage = `Error ${res.status}: ${res.statusText}`;
    try {
      const data = await res.json();
      if (data?.detail) {
        if (typeof data.detail === 'string') {
          errorMessage = data.detail;
        } else if (Array.isArray(data.detail)) {
          errorMessage = data.detail.map((e) => e.msg || JSON.stringify(e)).join(', ');
        } else {
          errorMessage = JSON.stringify(data.detail);
        }
      } else if (data?.message) {
        errorMessage = data.message;
      }
    } catch {
      try {
        const text = await res.text();
        if (text) errorMessage = text;
      } catch {
        // Fallback to initial errorMessage
      }
    }

    const error = new Error(errorMessage);
    error.status = res.status;
    throw error;
  }

  // Handle 204 No Content
  if (res.status === 204) {
    return null;
  }

  return res.json();
}

/**
 * FASE 2 & FASE 5: Obtener productos con paginación y buscador
 */
export async function getProductos({ page = 0, limit = 12, nombre = '' } = {}) {
  const params = new URLSearchParams();
  params.append('page', page);
  params.append('limit', limit);
  if (nombre.trim()) {
    params.append('nombre', nombre.trim());
  }

  try {
    const res = await fetch(`${BASE_URL}/productos/?${params.toString()}`);
    return handleResponse(res);
  } catch (err) {
    // TypeError: Failed to fetch → el backend no está disponible o hay un problema de red/CORS
    if (err instanceof TypeError) {
      throw new Error(
        `No se pudo conectar con el servidor en ${BASE_URL}. ` +
        'Verificá que el backend de FastAPI esté corriendo en el puerto 8000.'
      );
    }
    throw err;
  }
}

/**
 * FASE 4: Obtener detalle de un producto por ID
 */
export async function getProducto(id) {
  const res = await fetch(`${BASE_URL}/productos/${id}`);
  return handleResponse(res);
}

/**
 * FASE 10+: Crear un nuevo producto (POST /productos/)
 * Exclusivo administradores. Envía el Bearer Token del admin.
 */
export async function crearProducto(datos) {
  const payload = {
    nombre: datos.nombre.trim(),
    descripcion: datos.descripcion ? datos.descripcion.trim() : '',
    precio: Number(datos.precio),
    precio_final: Number(datos.precio),
    stock: Math.floor(Number(datos.stock)),
    cuotas_cantidad: datos.cuotas_cantidad ? Number(datos.cuotas_cantidad) : 1,
    cuotas_valor: datos.cuotas_valor ? Number(datos.cuotas_valor) : 0,
    garantia_meses:
      datos.garantia_meses !== undefined && datos.garantia_meses !== ''
        ? Number(datos.garantia_meses)
        : 3,
  };

  if (datos.imagen_url && datos.imagen_url.trim()) {
    payload.imagen_url = datos.imagen_url.trim();
    payload.imagen = datos.imagen_url.trim();
  }

  const customErrors = {
    400: 'Los datos del producto no son válidos.',
    401: 'Sesión no autorizada o expirada. Inicia sesión como administrador.',
    403: 'No tienes permisos de administrador para crear productos.',
  };

  const res = await fetch(`${BASE_URL}/productos/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  return handleResponse(res, customErrors);
}

export const createProducto = crearProducto;

/**
 * Actualizar producto existente (PUT /productos/{id})
 */
export async function actualizarProducto(id, datos) {
  const payload = {};
  if (datos.nombre !== undefined) payload.nombre = datos.nombre;
  if (datos.descripcion !== undefined) payload.descripcion = datos.descripcion;
  if (datos.precio !== undefined) {
    payload.precio = Number(datos.precio);
    payload.precio_final = Number(datos.precio);
  }
  if (datos.precio_final !== undefined) {
    payload.precio_final = Number(datos.precio_final);
  }
  if (datos.stock !== undefined) {
    payload.stock = Number(datos.stock);
  }
  if (datos.imagen_url !== undefined) {
    payload.imagen_url = datos.imagen_url;
    payload.imagen = datos.imagen_url;
  }

  const res = await fetch(`${BASE_URL}/productos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  return handleResponse(res);
}

export const updateProducto = actualizarProducto;

/**
 * Eliminar producto existente (DELETE /productos/{id})
 * Exclusivo administradores. Envía el Bearer Token del admin.
 */
export async function eliminarProducto(id) {
  const customErrors = {
    401: 'Sesión no autorizada o expirada. Inicia sesión como administrador.',
    403: 'No tienes permisos de administrador para eliminar productos.',
    404: 'El producto no fue encontrado en el catálogo.',
  };

  const res = await fetch(`${BASE_URL}/productos/${id}`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders(),
    },
  });

  return handleResponse(res, customErrors);
}

export const deleteProducto = eliminarProducto;

/**
 * FASE 7: Registro de usuario con consentimiento Ley 25.326 y opción admin_secret
 */
export async function registrarUsuario({ nombre, email, password, acepto_tratamiento, admin_secret }) {
  const payload = {
    nombre,
    email,
    password,
    acepto_tratamiento,
  };

  if (admin_secret && admin_secret.trim()) {
    payload.admin_secret = admin_secret.trim();
  }

  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
  });

  return handleResponse(res);
}

/**
 * FASE 7: Login de usuario (OAuth2 Password Request Form: x-www-form-urlencoded)
 */
export async function loginUsuario({ email, password }) {
  const formData = new URLSearchParams();
  formData.append('username', email);
  formData.append('password', password);

  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: formData.toString(),
  });

  const data = await handleResponse(res);
  if (data?.access_token) {
    localStorage.setItem('token', data.access_token);
  }
  return data;
}

/**
 * FASE 7: Obtener perfil del usuario autenticado
 */
export async function getPerfil() {
  const res = await fetch(`${BASE_URL}/auth/me`, {
    method: 'GET',
    headers: {
      ...getAuthHeaders(),
    },
  });

  return handleResponse(res);
}

/**
 * FASE 8: Crear pedido (Checkout)
 * REGLA INVIOLABLE: Al endpoint de checkout (POST /pedidos/) SOLO se le envía:
 * { "items": [ { "producto_id": X, "cantidad": Y } ] }
 * No enviar precio, ni nombre, ni total.
 */
export async function crearPedido(items) {
  const rawItems = Array.isArray(items) ? items : items?.items || [];
  const payload = {
    items: rawItems.map((item) => ({
      producto_id: Number(item.producto_id ?? item.id),
      cantidad: Number(item.cantidad),
    })),
  };

  const res = await fetch(`${BASE_URL}/pedidos/`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify(payload),
  });

  if (res.status === 401) {
    const error = new Error('Tu sesión venció, por favor inicia sesión nuevamente');
    error.status = 401;
    throw error;
  }

  return handleResponse(res);
}

// Alias para confirmarCompra
export const confirmarCompra = crearPedido;

/**
 * FASE 8: Obtener historial de pedidos del usuario
 * Petición GET a https://stickerlab-backend-vk3n.onrender.com/pedidos/ con Authorization: Bearer <token>
 */
export async function getMisPedidos() {
  const res = await fetch(`${BASE_URL}/pedidos/`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
  });

  return handleResponse(res);
}

// Alias para getPedidos
export const getPedidos = getMisPedidos;

/**
 * FASE 9: Solicitar revocación / arrepentimiento de compra
 * Endpoint formal: POST /pedidos/{id}/revocacion con Bearer Token
 */
export async function solicitarRevocacion(pedidoId, motivo = 'Revocación en plazo legal (Disp. 954/2025)') {
  const customErrors = {
    400: 'El pedido no puede ser revocado o ha superado el plazo legal de 10 días corridos.',
    401: 'Sesión no autorizada o expirada.',
    404: 'El pedido no fue encontrado.',
    409: 'El pedido ya fue cancelado o posee una revocación registrada.',
  };

  let res = await fetch(`${BASE_URL}/pedidos/${pedidoId}/revocacion`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ motivo }),
  });

  // Si da 422 (por no esperar cuerpo), reintentar sin body
  if (res.status === 422) {
    res = await fetch(`${BASE_URL}/pedidos/${pedidoId}/revocacion`, {
      method: 'POST',
      headers: {
        ...getAuthHeaders(),
      },
    });
  }

  // Fallback a /arrepentimiento o /revocar si fuera necesario
  if (res.status === 404) {
    res = await fetch(`${BASE_URL}/pedidos/${pedidoId}/arrepentimiento`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders(),
      },
      body: JSON.stringify({ motivo }),
    });
  }

  return handleResponse(res, customErrors);
}

/**
 * Actualizar estado de un pedido (PUT /pedidos/{id}/estado)
 * Exclusivo administradores. Envía el Bearer Token del admin.
 */
export async function actualizarEstadoPedido(pedidoId, nuevoEstado) {
  const customErrors = {
    400: 'El estado seleccionado no es válido.',
    401: 'Sesión no autorizada o expirada. Inicia sesión como administrador.',
    403: 'No tienes permisos de administrador para cambiar el estado del pedido.',
    404: 'El pedido no fue encontrado.',
  };

  const res = await fetch(`${BASE_URL}/pedidos/${pedidoId}/estado`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...getAuthHeaders(),
    },
    body: JSON.stringify({ nuevo_estado: nuevoEstado }),
  });

  return handleResponse(res, customErrors);
}

/**
 * FASE 9: Panel Mis Datos - Obtener datos personales, consentimiento, pedidos y solicitudes
 */
export async function getMisDatos() {
  const res = await fetch(`${BASE_URL}/usuarios/me`, {
    method: 'GET',
    headers: {
      ...getAuthHeaders(),
    },
  });

  return handleResponse(res);
}

/**
 * FASE 9: Exportar mis datos personales (descarga JSON/Blob)
 */
export async function exportarMisDatos() {
  const res = await fetch(`${BASE_URL}/usuarios/me/exportar`, {
    method: 'GET',
    headers: {
      ...getAuthHeaders(),
    },
  });

  if (!res.ok) {
    throw new Error('No se pudo exportar los datos personales');
  }

  return res.blob();
}

/**
 * FASE 9: Eliminar mi cuenta (Derecho al olvido / Supresión Ley 25.326)
 */
export async function eliminarMiCuenta() {
  const res = await fetch(`${BASE_URL}/usuarios/me`, {
    method: 'DELETE',
    headers: {
      ...getAuthHeaders(),
    },
  });

  return handleResponse(res);
}

/**
 * FASE 10: Subir imagen de producto
 * REGLA INVIOLABLE: NUNCA agregues manualmente el encabezado 'Content-Type': 'multipart/form-data'.
 * El navegador debe construir automáticamente el encabezado con el boundary.
 * Solo debes enviar el encabezado Authorization: Bearer <token>.
 */
export async function subirImagen(productoId, archivo) {
  const fd = new FormData();
  fd.append('archivo', archivo); // El campo DEBE llamarse "archivo"

  const customErrors = {
    413: 'La imagen supera el límite de tamaño permitido (2 MB).',
    415: 'El archivo seleccionado no es un formato de imagen válido.',
    404: 'El producto no existe.',
    403: 'No tienes permisos de administrador para realizar esta acción.',
  };

  const res = await fetch(`${BASE_URL}/productos/${productoId}/imagen`, {
    method: 'POST',
    headers: {
      ...getAuthHeaders(), // SOLO Authorization: Bearer <token>. NUNCA agregar Content-Type manual
    },
    body: fd,
  });

  return handleResponse(res, customErrors);
}

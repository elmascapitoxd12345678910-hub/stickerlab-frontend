export function urlImagen(producto) {
  if (!producto || !producto.imagen_url) return null;
  if (producto.imagen_url.startsWith('http://') || producto.imagen_url.startsWith('https://')) {
    return producto.imagen_url;
  }
  return `${import.meta.env.VITE_API_URL}${producto.imagen_url}`;
}

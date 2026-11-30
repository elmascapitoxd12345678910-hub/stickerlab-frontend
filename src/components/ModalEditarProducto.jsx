import React, { useState, useEffect } from 'react';
import { actualizarProducto } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { urlImagen } from '../utils/imagenes';
import {
  X,
  Edit3,
  Save,
  AlertCircle,
  CheckCircle2,
  Image as ImageIcon,
  DollarSign,
  Layers,
  FileText,
  Tag,
} from 'lucide-react';

export default function ModalEditarProducto({ producto, isOpen, onClose, onGuardar }) {
  const { token, esAdmin } = useAuth();
  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '',
    imagen_url: '',
  });
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);
  const [previewError, setPreviewError] = useState(false);

  useEffect(() => {
    if (producto && isOpen) {
      setFormData({
        nombre: producto.nombre || '',
        descripcion: producto.descripcion || '',
        precio:
          producto.precio_final !== undefined && producto.precio_final !== null
            ? producto.precio_final
            : producto.precio !== undefined && producto.precio !== null
            ? producto.precio
            : '',
        stock: producto.stock !== undefined && producto.stock !== null ? producto.stock : 0,
        imagen_url: producto.imagen_url || '',
      });
      setError(null);
      setPreviewError(false);
    }
  }, [producto, isOpen]);

  // Manejar tecla ESC para cerrar modal
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen && !guardando) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, guardando, onClose]);

  if (!isOpen || !producto) return null;

  const productoId = producto.id ?? producto.producto_id;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (name === 'imagen_url') {
      setPreviewError(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;

    setError(null);

    // Validaciones del cliente
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      setError('El nombre del producto debe contener al menos 2 caracteres.');
      return;
    }

    const precioNum = Number(formData.precio);
    if (isNaN(precioNum) || precioNum <= 0) {
      setError('El precio debe ser un número mayor a 0.');
      return;
    }

    const stockNum = Number(formData.stock);
    if (isNaN(stockNum) || stockNum < 0) {
      setError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }

    setGuardando(true);

    // Verificar token antes de llamar al API
    if (!token) {
      setError('No hay sesión activa. Por favor inicia sesión como administrador.');
      setGuardando(false);
      return;
    }

    try {
      const payload = {
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim(),
        precio: precioNum,
        precio_final: precioNum,
        stock: Math.floor(stockNum),
        imagen_url: formData.imagen_url.trim() || null,
      };

      const respuesta = await actualizarProducto(productoId, payload);

      // Si el backend retorna el objeto actualizado, usarlo; de lo contrario combinar
      const productoActualizado = {
        ...producto,
        ...payload,
        ...(respuesta && typeof respuesta === 'object' ? respuesta : {}),
      };

      if (onGuardar) {
        onGuardar(productoActualizado);
      }

      onClose();
    } catch (err) {
      console.error('Error al actualizar producto:', err);
      if (err.status === 401) {
        setError('Tu sesión no tiene permisos de administrador o expiró. Inicia sesión como administrador.');
      } else if (err.status === 403) {
        setError('No tienes permisos de administrador para modificar este producto.');
      } else {
        setError(err.message || 'No se pudo guardar la modificación del producto.');
      }
    } finally {
      setGuardando(false);
    }
  };

  const previewSrc = formData.imagen_url.trim()
    ? urlImagen({ imagen_url: formData.imagen_url.trim() })
    : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-editar-titulo"
    >
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[90vh] overflow-y-auto">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-700 flex items-center justify-center shadow-xs">
              <Edit3 className="w-5 h-5 theme-text-primary" />
            </div>
            <div>
              <h2 id="modal-editar-titulo" className="text-lg font-bold text-slate-900">
                Editar Producto
              </h2>
              <p className="text-xs text-slate-500">
                Modificando producto #{productoId} • PUT /productos/{productoId}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={guardando}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mensaje de Error */}
        {error && (
          <div className="p-3.5 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2.5 text-xs text-red-700">
            <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <div className="flex-1 font-medium">{error}</div>
          </div>
        )}

        {/* Formulario */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nombre */}
          <div>
            <label
              htmlFor="edit-nombre"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Nombre del producto *
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="edit-nombre"
                name="nombre"
                type="text"
                required
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej. Auriculares Bluetooth Pro"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900"
              />
            </div>
          </div>

          {/* Precio y Stock en 2 columnas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Precio */}
            <div>
              <label
                htmlFor="edit-precio"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Precio ($ ARS) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="edit-precio"
                  name="precio"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.precio}
                  onChange={handleChange}
                  placeholder="0.00"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-900"
                />
              </div>
            </div>

            {/* Stock */}
            <div>
              <label
                htmlFor="edit-stock"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Stock disponible *
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="edit-stock"
                  name="stock"
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="10"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label
              htmlFor="edit-descripcion"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Descripción
            </label>
            <div className="relative">
              <textarea
                id="edit-descripcion"
                name="descripcion"
                rows={3}
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Descripción detallada de especificaciones y características..."
                className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 resize-none"
              />
            </div>
          </div>

          {/* URL de la Imagen */}
          <div>
            <label
              htmlFor="edit-imagen"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              URL de la Imagen
            </label>
            <div className="relative">
              <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="edit-imagen"
                name="imagen_url"
                type="text"
                value={formData.imagen_url}
                onChange={handleChange}
                placeholder="https://ejemplo.com/imagen.jpg o /static/imagen.jpg"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
              />
            </div>

            {/* Vista Previa de Imagen */}
            {formData.imagen_url.trim() && (
              <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                <div className="w-14 h-14 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center border border-slate-300">
                  {previewSrc && !previewError ? (
                    <img
                      src={previewSrc}
                      alt="Vista previa"
                      className="w-full h-full object-cover"
                      onError={() => setPreviewError(true)}
                    />
                  ) : (
                    <ImageIcon className="w-6 h-6 text-slate-400" />
                  )}
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-slate-700">Vista previa de imagen</p>
                  <p className="text-slate-400 text-[11px] truncate max-w-xs">
                    {previewError ? 'No se pudo cargar la imagen desde la URL' : formData.imagen_url}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Acciones del Modal */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={guardando}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="theme-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 disabled:opacity-50 shadow-sm"
              id="boton-guardar-edicion-producto"
            >
              {guardando ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Guardando…</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Guardar cambios</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

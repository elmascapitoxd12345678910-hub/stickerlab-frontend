import React, { useState, useEffect, useRef, useCallback } from 'react';
import { crearProducto, subirImagen, actualizarProducto } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { urlImagen } from '../utils/imagenes';
import {
  X,
  Plus,
  Upload,
  Link as LinkIcon,
  Image as ImageIcon,
  DollarSign,
  Layers,
  Tag,
  Shield,
  CreditCard,
  AlertCircle,
  Trash2,
} from 'lucide-react';

export default function ModalCrearProducto({ isOpen, onClose, onProductoCreado }) {
  const { token } = useAuth();

  const [formData, setFormData] = useState({
    nombre: '',
    descripcion: '',
    precio: '',
    stock: '10',
    garantia_meses: '3',
    cuotas_cantidad: '1',
    cuotas_valor: '',
    imagen_url: '',
  });

  // Modo de selección de imagen: 'archivo' o 'url'
  const [metodoImagen, setMetodoImagen] = useState('archivo');
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [previewLocal, setPreviewLocal] = useState(null);
  const [previewUrlError, setPreviewUrlError] = useState(false);

  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  // Liberar URL de objeto para evitar fugas de memoria (Clase 10)
  useEffect(() => {
    return () => {
      if (previewLocal) {
        URL.revokeObjectURL(previewLocal);
      }
    };
  }, [previewLocal]);

  // Limpiar formulario y previews
  const limpiarFormulario = useCallback(() => {
    setFormData({
      nombre: '',
      descripcion: '',
      precio: '',
      stock: '10',
      garantia_meses: '3',
      cuotas_cantidad: '1',
      cuotas_valor: '',
      imagen_url: '',
    });
    if (previewLocal) {
      URL.revokeObjectURL(previewLocal);
      setPreviewLocal(null);
    }
    setArchivoSeleccionado(null);
    setPreviewUrlError(false);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [previewLocal]);

  const handleCerrar = useCallback(() => {
    if (guardando) return;
    limpiarFormulario();
    onClose();
  }, [guardando, limpiarFormulario, onClose]);

  // Manejar tecla ESC para cerrar modal
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen && !guardando) {
        handleCerrar();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, guardando, handleCerrar]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const nuevo = { ...prev, [name]: value };

      // Calcular automáticamente valor de cuota si cambia el precio o cuotas
      if (name === 'precio' || name === 'cuotas_cantidad') {
        const precioNum = Number(name === 'precio' ? value : prev.precio);
        const cuotasNum = Number(name === 'cuotas_cantidad' ? value : prev.cuotas_cantidad);
        if (precioNum > 0 && cuotasNum > 1) {
          nuevo.cuotas_valor = (precioNum / cuotasNum).toFixed(2);
        } else if (cuotasNum <= 1) {
          nuevo.cuotas_valor = '0';
        }
      }

      return nuevo;
    });

    if (name === 'imagen_url') {
      setPreviewUrlError(false);
    }
  };

  // Manejo de archivo según Clase 10: validación de tipo, tamaño y preview
  const handleSeleccionarArchivo = (e) => {
    setError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // Validación 1: Formato de imagen
    if (!file.type.startsWith('image/')) {
      setError('El archivo seleccionado no es una imagen válida (formatos permitidos: JPG, PNG, WebP).');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Validación 2: Límite de tamaño 2 MB
    const DOS_MB = 2 * 1024 * 1024;
    if (file.size > DOS_MB) {
      setError('La imagen supera el límite máximo permitido de 2 MB.');
      if (fileInputRef.current) fileInputRef.current.value = '';
      return;
    }

    // Liberar preview anterior si existía
    if (previewLocal) {
      URL.revokeObjectURL(previewLocal);
    }

    const objectUrl = URL.createObjectURL(file);
    setPreviewLocal(objectUrl);
    setArchivoSeleccionado(file);
  };

  const handleQuitarArchivo = () => {
    if (previewLocal) {
      URL.revokeObjectURL(previewLocal);
      setPreviewLocal(null);
    }
    setArchivoSeleccionado(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (guardando) return;

    setError(null);

    // Validaciones de cliente
    if (!formData.nombre.trim() || formData.nombre.trim().length < 2) {
      setError('El nombre del producto debe contener al menos 2 caracteres.');
      return;
    }

    const precioNum = Number(formData.precio);
    if (isNaN(precioNum) || precioNum <= 0) {
      setError('El precio debe ser un número válido mayor a 0.');
      return;
    }

    const stockNum = Number(formData.stock);
    if (isNaN(stockNum) || stockNum < 0) {
      setError('El stock debe ser un número entero mayor o igual a 0.');
      return;
    }

    if (!token) {
      setError('No hay sesión de administrador activa. Por favor inicia sesión nuevamente.');
      return;
    }

    setGuardando(true);

    try {
      // 1. Crear producto con POST /productos/
      const datosCreacion = {
        nombre: formData.nombre.trim(),
        descripcion: formData.descripcion.trim(),
        precio: precioNum,
        stock: Math.floor(stockNum),
        garantia_meses:
          formData.garantia_meses !== '' ? Math.max(0, Number(formData.garantia_meses)) : 3,
        cuotas_cantidad:
          formData.cuotas_cantidad !== '' ? Math.max(1, Number(formData.cuotas_cantidad)) : 1,
        cuotas_valor:
          formData.cuotas_valor !== '' ? Math.max(0, Number(formData.cuotas_valor)) : 0,
      };

      // Si se configuró URL web de imagen y no hay archivo local
      if (metodoImagen === 'url' && formData.imagen_url.trim()) {
        datosCreacion.imagen_url = formData.imagen_url.trim();
      }

      const productoCreado = await crearProducto(datosCreacion);
      const nuevoId = productoCreado.id ?? productoCreado.producto_id;

      let productoFinal = { ...productoCreado };

      // 2. Si se seleccionó archivo local, subirlo con FormData a /productos/{id}/imagen
      if (metodoImagen === 'archivo' && archivoSeleccionado && nuevoId) {
        try {
          const resImagen = await subirImagen(nuevoId, archivoSeleccionado);
          if (resImagen) {
            productoFinal = { ...productoFinal, ...resImagen };
          }
        } catch (errImg) {
          console.warn('El producto se creó pero la imagen falló al subirse:', errImg);
          // Si falló solo la subida de imagen, informamos pero no bloqueamos la creación
        }
      } else if (metodoImagen === 'url' && formData.imagen_url.trim() && nuevoId) {
        // En caso de que el backend no haya persistido imagen_url en el POST, asegurar con PUT
        try {
          const resUpdate = await actualizarProducto(nuevoId, {
            imagen_url: formData.imagen_url.trim(),
          });
          if (resUpdate) {
            productoFinal = { ...productoFinal, ...resUpdate };
          }
        } catch {
          // Ignorar si el backend ya guardó la imagen o no soporta PUT
        }
      }

      // 3. Notificar al padre y limpiar
      limpiarFormulario();
      if (onProductoCreado) {
        onProductoCreado(productoFinal);
      }
      onClose();
    } catch (err) {
      console.error('Error al crear producto:', err);
      if (err.status === 401) {
        setError('Tu sesión no tiene permisos de administrador o expiró. Inicia sesión como administrador.');
      } else if (err.status === 403) {
        setError('Acceso denegado: solo los administradores pueden añadir productos.');
      } else {
        setError(err.message || 'No se pudo crear el producto. Inténtalo de nuevo.');
      }
    } finally {
      setGuardando(false);
    }
  };

  const previewUrlSrc =
    formData.imagen_url.trim() && metodoImagen === 'url'
      ? urlImagen({ imagen_url: formData.imagen_url.trim() })
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-crear-titulo"
    >
      <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6 max-h-[92vh] overflow-y-auto">
        {/* Cabecera del Modal */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
              <Plus className="w-5 h-5 theme-text-primary" />
            </div>
            <div>
              <h2 id="modal-crear-titulo" className="text-lg font-bold text-slate-900">
                Añadir Nuevo Producto
              </h2>
              <p className="text-xs text-slate-500">
                Registrá un nuevo sticker o artículo para el catálogo comercial
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleCerrar}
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

        {/* Formulario de Creación */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Nombre */}
          <div>
            <label
              htmlFor="crear-nombre"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Nombre del producto *
            </label>
            <div className="relative">
              <Tag className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="crear-nombre"
                name="nombre"
                type="text"
                required
                value={formData.nombre}
                onChange={handleChange}
                placeholder="Ej. Sticker Holográfico React"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-medium text-slate-900"
              />
            </div>
          </div>

          {/* Precio y Stock en 2 columnas */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Precio */}
            <div>
              <label
                htmlFor="crear-precio"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Precio ($ ARS) *
              </label>
              <div className="relative">
                <DollarSign className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="crear-precio"
                  name="precio"
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={formData.precio}
                  onChange={handleChange}
                  placeholder="1500.00"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-900"
                />
              </div>
            </div>

            {/* Stock */}
            <div>
              <label
                htmlFor="crear-stock"
                className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
              >
                Stock disponible *
              </label>
              <div className="relative">
                <Layers className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="crear-stock"
                  name="stock"
                  type="number"
                  step="1"
                  min="0"
                  required
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="25"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all font-semibold text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Descripción */}
          <div>
            <label
              htmlFor="crear-descripcion"
              className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5"
            >
              Descripción del producto
            </label>
            <div className="relative">
              <textarea
                id="crear-descripcion"
                name="descripcion"
                rows={3}
                value={formData.descripcion}
                onChange={handleChange}
                placeholder="Vinilo resistente al agua con acabado brillante, tamaño 7x7 cm..."
                className="w-full p-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900 resize-none"
              />
            </div>
          </div>

          {/* Garantía y Cuotas (Opcionales) */}
          <div className="p-4 bg-slate-50/70 border border-slate-200/80 rounded-2xl space-y-3">
            <span className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Garantía y Financiación (Opcionales)
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Garantía */}
              <div>
                <label
                  htmlFor="crear-garantia"
                  className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1"
                >
                  <Shield className="w-3.5 h-3.5 text-emerald-600" />
                  Garantía (meses)
                </label>
                <input
                  id="crear-garantia"
                  name="garantia_meses"
                  type="number"
                  min="0"
                  value={formData.garantia_meses}
                  onChange={handleChange}
                  placeholder="3"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 text-slate-900"
                />
              </div>

              {/* Cuotas */}
              <div>
                <label
                  htmlFor="crear-cuotas"
                  className="block text-[11px] font-semibold text-slate-600 mb-1 flex items-center gap-1"
                >
                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                  Cuotas ofrecidas
                </label>
                <input
                  id="crear-cuotas"
                  name="cuotas_cantidad"
                  type="number"
                  min="1"
                  max="60"
                  value={formData.cuotas_cantidad}
                  onChange={handleChange}
                  placeholder="1"
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:border-blue-500 text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Selección de Imagen (Clase 10: Archivo local con vista previa o URL) */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Imagen del producto
              </label>
              {/* Selector de modo: Archivo Local vs URL Web */}
              <div className="inline-flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
                <button
                  type="button"
                  onClick={() => setMetodoImagen('archivo')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1 ${
                    metodoImagen === 'archivo'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <Upload className="w-3 h-3" />
                  Subir archivo
                </button>
                <button
                  type="button"
                  onClick={() => setMetodoImagen('url')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all flex items-center gap-1 ${
                    metodoImagen === 'url'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <LinkIcon className="w-3 h-3" />
                  URL Externa
                </button>
              </div>
            </div>

            {/* OPCIÓN 1: Subir Archivo Local (Clase 10) */}
            {metodoImagen === 'archivo' && (
              <div className="space-y-3">
                <input
                  ref={fileInputRef}
                  id="crear-imagen-archivo"
                  type="file"
                  accept="image/*"
                  onChange={handleSeleccionarArchivo}
                  className="hidden"
                />

                {!previewLocal ? (
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer border-2 border-dashed border-slate-300 hover:border-blue-500 rounded-2xl p-5 text-center bg-slate-50/50 hover:bg-blue-50/30 transition-all group"
                  >
                    <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-blue-100 text-slate-500 group-hover:text-blue-600 flex items-center justify-center mx-auto mb-2 transition-colors">
                      <Upload className="w-5 h-5" />
                    </div>
                    <p className="text-xs font-bold text-slate-800">
                      Hacé clic para seleccionar una imagen
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      Formatos JPG, PNG, WebP (Máx. 2 MB) • Clase 10
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={previewLocal}
                        alt="Vista previa local"
                        className="w-14 h-14 object-cover rounded-xl border border-slate-300 shadow-xs shrink-0"
                      />
                      <div className="min-w-0 text-xs">
                        <p className="font-semibold text-slate-800 truncate">
                          {archivoSeleccionado?.name || 'Imagen seleccionada'}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          {archivoSeleccionado
                            ? `${(archivoSeleccionado.size / 1024).toFixed(1)} KB`
                            : ''}{' '}
                          • Vista previa lista
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="px-2.5 py-1.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors"
                      >
                        Cambiar
                      </button>
                      <button
                        type="button"
                        onClick={handleQuitarArchivo}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        title="Quitar archivo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* OPCIÓN 2: URL de Imagen */}
            {metodoImagen === 'url' && (
              <div className="space-y-3">
                <div className="relative">
                  <ImageIcon className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="crear-imagen-url"
                    name="imagen_url"
                    type="url"
                    value={formData.imagen_url}
                    onChange={handleChange}
                    placeholder="https://ejemplo.com/stickers/react.png"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
                  />
                </div>

                {formData.imagen_url.trim() && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center gap-3">
                    <div className="w-14 h-14 rounded-lg bg-slate-200 overflow-hidden shrink-0 flex items-center justify-center border border-slate-300">
                      {previewUrlSrc && !previewUrlError ? (
                        <img
                          src={previewUrlSrc}
                          alt="Vista previa URL"
                          className="w-full h-full object-cover"
                          onError={() => setPreviewUrlError(true)}
                        />
                      ) : (
                        <ImageIcon className="w-6 h-6 text-slate-400" />
                      )}
                    </div>
                    <div className="text-xs">
                      <p className="font-semibold text-slate-700">Vista previa desde URL</p>
                      <p className="text-slate-400 text-[11px] truncate max-w-xs">
                        {previewUrlError
                          ? 'No se pudo cargar la imagen desde la URL ingresada'
                          : formData.imagen_url}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Acciones del Modal */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleCerrar}
              disabled={guardando}
              className="px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors disabled:opacity-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={guardando}
              className="theme-btn-primary px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold flex items-center gap-2 disabled:opacity-50 shadow-sm"
              id="boton-confirmar-crear-producto"
            >
              {guardando ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>
                    {metodoImagen === 'archivo' && archivoSeleccionado
                      ? 'Creando y subiendo imagen…'
                      : 'Creando producto…'}
                  </span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Crear Producto</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

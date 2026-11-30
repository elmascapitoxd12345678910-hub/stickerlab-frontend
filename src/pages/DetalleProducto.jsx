import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getProducto, subirImagen } from '../services/api';
import { urlImagen } from '../utils/imagenes';
import { useCarrito } from '../context/CarritoContext';
import { useAuth } from '../context/AuthContext';
import {
  Shield,
  CreditCard,
  ShoppingBag,
  ArrowLeft,
  Upload,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  Check,
  Edit3,
} from 'lucide-react';
import ModalEditarProducto from '../components/ModalEditarProducto';

export default function DetalleProducto() {
  const { id } = useParams();
  const { agregar } = useCarrito();
  const { estaAutenticado } = useAuth();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [agregadoFeedback, setAgregadoFeedback] = useState(false);
  const [modalEditarAbierto, setModalEditarAbierto] = useState(false);

  // Estados para FASE 10: Subida de imágenes
  const [preview, setPreview] = useState(null);
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null);
  const [subiendo, setSubiendo] = useState(false);
  const [errorSubida, setErrorSubida] = useState(null);
  const [exitoSubida, setExitoSubida] = useState(null);
  const fileInputRef = useRef(null);

  // Revoke de URL.createObjectURL para evitar fugas de memoria
  useEffect(() => {
    return () => {
      if (preview) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  // Cargar datos del producto
  const cargar = async () => {
    try {
      setCargando(true);
      setError(null);
      const data = await getProducto(id);
      setProducto(data);
    } catch (err) {
      console.error('Error al cargar producto:', err);
      setError(err.message || 'No se pudo cargar el producto');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, [id]);

  // Manejo de selección y validación de imagen (FASE 10)
  const handleSeleccionarArchivo = (e) => {
    setErrorSubida(null);
    setExitoSubida(null);

    const file = e.target.files?.[0];
    if (!file) return;

    // Validación de tipo: debe ser imagen
    if (!file.type.startsWith('image/')) {
      setErrorSubida('El archivo seleccionado no es un formato de imagen válido (JPG, PNG, WebP, etc.).');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setPreview(null);
      setArchivoSeleccionado(null);
      return;
    }

    // Validación de tamaño: <= 2 MB
    const DOS_MB = 2 * 1024 * 1024;
    if (file.size > DOS_MB) {
      setErrorSubida('La imagen supera el límite de tamaño permitido (máximo 2 MB).');
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      setPreview(null);
      setArchivoSeleccionado(null);
      return;
    }

    // Éxito en validación: generar preview
    if (preview) {
      URL.revokeObjectURL(preview);
    }
    const objectUrl = URL.createObjectURL(file);
    setPreview(objectUrl);
    setArchivoSeleccionado(file);
  };

  // Subida HTTP con FormData
  const handleSubirImagen = async (e) => {
    e.preventDefault();
    if (!archivoSeleccionado || subiendo) return;

    setSubiendo(true);
    setErrorSubida(null);
    setExitoSubida(null);

    try {
      await subirImagen(id, archivoSeleccionado);
      setExitoSubida('¡Imagen actualizada con éxito!');
      // Limpiar input y estado de preview
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      if (preview) {
        URL.revokeObjectURL(preview);
        setPreview(null);
      }
      setArchivoSeleccionado(null);
      // Refrescar los datos del producto
      await cargar();
    } catch (err) {
      console.error('Error al subir imagen:', err);
      setErrorSubida(err.message || 'Error al procesar la imagen.');
    } finally {
      setSubiendo(false);
    }
  };

  const handleAgregarAlCarrito = () => {
    if (!producto) return;
    agregar(producto, cantidad);
    setAgregadoFeedback(true);
    setTimeout(() => setAgregadoFeedback(false), 2000);
  };

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 2,
    }).format(valor || 0);
  };

  if (cargando) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-medium text-slate-500">Cargando detalle del producto...</p>
      </div>
    );
  }

  if (error || !producto) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-red-50 border border-red-200 rounded-2xl p-8">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-red-900 mb-2">Producto no encontrado</h2>
          <p className="text-sm text-red-700 mb-6">{error || 'El producto solicitado no existe.'}</p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Volver al catálogo
          </Link>
        </div>
      </div>
    );
  }

  const imgSrc = urlImagen(producto);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Botón Volver */}
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-blue-600 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver al catálogo
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-start">
        {/* Columna Izquierda: Imagen del Producto (aspect-square) */}
        <div className="space-y-4">
          <div className="aspect-square w-full rounded-3xl overflow-hidden bg-white border border-slate-200 shadow-sm relative flex items-center justify-center">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={producto.nombre}
                loading="lazy"
                className="object-cover w-full h-full"
              />
            ) : (
              <div className="aspect-square w-full h-full flex flex-col items-center justify-center bg-slate-100 text-slate-400 p-8">
                <ImageIcon className="w-20 h-20 stroke-[1.2] mb-3 opacity-40" />
                <span className="text-sm font-medium text-slate-500">
                  Sin imagen disponible
                </span>
              </div>
            )}

            {producto.garantia_meses > 0 && (
              <div className="absolute top-4 left-4 bg-white/95 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-semibold text-emerald-800 border border-emerald-200/80 shadow-xs flex items-center gap-1.5">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span>Garantía oficial de {producto.garantia_meses} meses</span>
              </div>
            )}
          </div>

          {/* FASE 10: Panel de Subida de Imagen */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Upload className="w-4 h-4 text-blue-600" />
                  Actualizar imagen del producto
                </h4>
                <p className="text-xs text-slate-500 mt-0.5">
                  Formatos permitidos: JPG, PNG, WEBP. Tamaño máx: 2 MB.
                </p>
              </div>
            </div>

            {/* Mensajes de validación / error / éxito */}
            {errorSubida && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2 text-xs text-red-700">
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                <span>{errorSubida}</span>
              </div>
            )}

            {exitoSubida && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center gap-2 text-xs text-emerald-700">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{exitoSubida}</span>
              </div>
            )}

            <form onSubmit={handleSubirImagen} className="space-y-3">
              <div className="flex items-center gap-4">
                {/* Input de archivo sin atributo value */}
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleSeleccionarArchivo}
                  disabled={subiendo}
                  className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
                />

                {/* Previsualización local si hay archivo validado */}
                {preview && (
                  <div className="relative shrink-0">
                    <img
                      src={preview}
                      alt="Vista previa"
                      className="w-24 h-24 object-cover rounded-xl border border-slate-300 shadow-xs"
                    />
                    <span className="absolute -top-1.5 -right-1.5 bg-blue-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold">
                      Nueva
                    </span>
                  </div>
                )}
              </div>

              {archivoSeleccionado && (
                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    disabled={subiendo}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 transition-all shadow-xs"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    {subiendo ? 'Subiendo…' : 'Confirmar y subir imagen'}
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* Columna Derecha: Información del Producto y Compra */}
        <div className="space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-xs font-bold tracking-wider uppercase theme-text-primary theme-bg-light px-2.5 py-1 rounded-md">
                Código #{producto.id ?? producto.producto_id}
              </span>
              <h1 className="mt-2 text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight">
                {producto.nombre}
              </h1>
            </div>

            <button
              type="button"
              onClick={() => setModalEditarAbierto(true)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-colors shrink-0"
              title="Editar información del producto"
              id="boton-editar-producto-detalle"
            >
              <Edit3 className="w-3.5 h-3.5 theme-text-primary" />
              <span>Editar</span>
            </button>
          </div>

          {/* Precio y Financiación */}
          <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs space-y-3">
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-black text-slate-900">
                {formatoMoneda(producto.precio_final ?? producto.precio)}
              </span>
              <span className="text-xs font-medium text-slate-500">IVA incluido</span>
              {producto.stock !== undefined && (
                <span className="text-xs text-slate-400 font-medium ml-auto">
                  Stock: <strong>{producto.stock}</strong> u.
                </span>
              )}
            </div>

            {producto.cuotas_cantidad > 1 && (
              <div className="p-3 bg-emerald-50/70 border border-emerald-200/60 rounded-xl flex items-center gap-3">
                <div className="p-2 bg-emerald-100 text-emerald-700 rounded-lg">
                  <CreditCard className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-emerald-900">
                    {producto.cuotas_cantidad} cuotas fijas
                    {producto.cuotas_valor
                      ? ` de ${formatoMoneda(producto.cuotas_valor)}`
                      : ''}
                  </p>
                  <p className="text-xs text-emerald-700">Con todas las tarjetas bancarias</p>
                </div>
              </div>
            )}
          </div>

          {/* Descripción */}
          {producto.descripcion && (
            <div className="space-y-2">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
                Descripción del producto
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-100">
                {producto.descripcion}
              </p>
            </div>
          )}

          {/* Selector de Cantidad y Botón Comprar */}
          <div className="pt-4 border-t border-slate-200 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-sm font-semibold text-slate-700">Cantidad:</span>
              <div className="flex items-center border border-slate-200 rounded-xl bg-white overflow-hidden shadow-xs">
                <button
                  type="button"
                  onClick={() => setCantidad((c) => Math.max(1, c - 1))}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 font-bold transition-colors"
                  aria-label="Disminuir cantidad"
                >
                  -
                </button>
                <span className="px-4 py-2 text-sm font-bold text-slate-800 min-w-10 text-center">
                  {cantidad}
                </span>
                <button
                  type="button"
                  onClick={() => setCantidad((c) => c + 1)}
                  className="px-3.5 py-2 text-slate-600 hover:bg-slate-100 font-bold transition-colors"
                  aria-label="Aumentar cantidad"
                >
                  +
                </button>
              </div>
            </div>

            <button
              onClick={handleAgregarAlCarrito}
              className={`w-full py-4 px-6 rounded-2xl font-bold text-base flex items-center justify-center gap-2 shadow-lg transition-all duration-200 ${
                agregadoFeedback
                  ? 'bg-emerald-600 text-white shadow-emerald-500/25 scale-[0.99]'
                  : 'theme-btn-primary hover:opacity-95 text-white active:scale-[0.98]'
              }`}
            >
              {agregadoFeedback ? (
                <>
                  <Check className="w-5 h-5" />
                  <span>¡Agregado al carrito!</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-5 h-5" />
                  <span>Agregar al carrito</span>
                </>
              )}
            </button>
          </div>

          {/* Garantías y Beneficios Legales */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl text-center">
              <Shield className="w-5 h-5 text-emerald-600 mx-auto mb-1" />
              <p className="text-xs font-bold text-slate-800">Garantía Asegurada</p>
              <p className="text-[11px] text-slate-500">
                {producto.garantia_meses || 6} meses oficiales
              </p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-200/70 rounded-xl text-center">
              <CheckCircle2 className="w-5 h-5 text-blue-600 mx-auto mb-1" />
              <p className="text-xs font-bold text-slate-800">Derecho a Revocación</p>
              <p className="text-[11px] text-slate-500">10 días sin costo</p>
            </div>
          </div>
        </div>
      </div>

      {/* Modal de Edición de Producto */}
      <ModalEditarProducto
        producto={producto}
        isOpen={modalEditarAbierto}
        onClose={() => setModalEditarAbierto(false)}
        onGuardar={(prodActualizado) => setProducto((prev) => ({ ...prev, ...prodActualizado }))}
      />
    </div>
  );
}

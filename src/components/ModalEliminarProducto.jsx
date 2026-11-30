import React, { useEffect } from 'react';
import { Trash2, AlertTriangle, X } from 'lucide-react';
import { urlImagen } from '../utils/imagenes';

export default function ModalEliminarProducto({
  producto,
  isOpen,
  onClose,
  onConfirmar,
  eliminando,
  error,
}) {
  // Manejar tecla ESC para cancelar
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape' && isOpen && !eliminando) {
        onClose();
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, eliminando, onClose]);

  if (!isOpen || !producto) return null;

  const productoId = producto.id ?? producto.producto_id;
  const imgSrc = urlImagen(producto);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-in fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-eliminar-titulo"
    >
      <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-6">
        {/* Cabecera del Modal */}
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shadow-xs shrink-0">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h2 id="modal-eliminar-titulo" className="text-lg font-bold text-slate-900">
                Eliminar Sticker
              </h2>
              <p className="text-xs text-slate-500">
                Acción permanente exclusiva de administrador
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={eliminando}
            className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
            aria-label="Cerrar modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tarjeta de Resumen del Producto */}
        <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center gap-3.5">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={producto.nombre}
              className="w-14 h-14 rounded-xl object-cover border border-slate-300 shadow-xs shrink-0"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-slate-200 flex items-center justify-center text-slate-400 shrink-0 text-xl">
              🏷️
            </div>
          )}
          <div className="min-w-0 flex-1 text-xs">
            <span className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">
              ID #{productoId}
            </span>
            <p className="font-bold text-slate-900 truncate text-sm mt-0.5">
              {producto.nombre}
            </p>
            <p className="text-slate-500 font-medium">
              ${producto.precio_final ?? producto.precio} ARS • Stock: {producto.stock ?? 0} u.
            </p>
          </div>
        </div>

        {/* Mensaje de Confirmación */}
        <div className="space-y-2 text-sm text-slate-600">
          <p className="font-semibold text-slate-800">
            ¿Estás seguro de eliminar este sticker del catálogo?
          </p>
          <div className="flex items-start gap-2 p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-800">
            <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              Esta acción dará de baja el producto de la base de datos de forma irreversible.
            </span>
          </div>
        </div>

        {/* Error si falla */}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
            {error}
          </div>
        )}

        {/* Acciones */}
        <div className="pt-2 flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={eliminando}
            className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onConfirmar(productoId)}
            disabled={eliminando}
            className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2"
            id="boton-confirmar-eliminar-producto"
          >
            {eliminando ? (
              <>
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Eliminando…</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Sí, eliminar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

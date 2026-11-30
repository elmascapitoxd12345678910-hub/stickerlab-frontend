import React from 'react';
import { Link } from 'react-router-dom';
import { urlImagen } from '../utils/imagenes';
import { useCarrito } from '../context/CarritoContext';
import {
  Shield,
  CreditCard,
  ShoppingBag,
  Image as ImageIcon,
  Edit3,
  Pencil,
  Trash2,
  Sparkles,
  CameraOff,
} from 'lucide-react';

export default function ProductCard({ producto, onEditar, onEliminar }) {
  const { agregar } = useCarrito();
  const imgSrc = urlImagen(producto);

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 2,
    }).format(valor || 0);
  };

  const handleAgregar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    agregar(producto, 1);
  };

  const handleEditar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEditar) {
      onEditar(producto);
    }
  };

  const handleEliminar = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onEliminar) {
      onEliminar(producto);
    }
  };

  // Criterios para badge de oferta
  const precioNumero = Number(producto.precio_final ?? producto.precio ?? 0);
  const esOferta = Boolean(
    producto.en_oferta ||
      producto.oferta ||
      producto.cuotas_cantidad > 1 ||
      (precioNumero > 0 && precioNumero <= 1200)
  );

  return (
    <div className="group relative flex flex-col bg-white rounded-2xl border border-slate-200/80 shadow-xs hover:-translate-y-2 hover:rotate-1 hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out overflow-hidden">
      {/* Botones de Administración Flotantes (Admin: Editar y Eliminar) */}
      {(onEditar || onEliminar) && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5">
          {onEditar && (
            <button
              type="button"
              onClick={handleEditar}
              className="p-2 rounded-full bg-white/90 hover:bg-white text-slate-600 hover:text-slate-900 border border-slate-200/80 shadow-xs hover:shadow-md transition-all flex items-center gap-1 backdrop-blur-xs group/btn"
              title="Editar Producto"
              aria-label={`Editar ${producto.nombre}`}
              id={`boton-editar-producto-${producto.id ?? producto.producto_id}`}
            >
              <Pencil className="w-3.5 h-3.5 theme-text-primary" />
              <span className="hidden group-hover/btn:inline text-[11px] font-bold text-slate-700 pr-1">
                Editar
              </span>
            </button>
          )}

          {onEliminar && (
            <button
              type="button"
              onClick={handleEliminar}
              className="p-2 rounded-full bg-white/90 hover:bg-red-50 text-slate-500 hover:text-red-600 border border-slate-200/80 shadow-xs hover:shadow-md hover:border-red-200 transition-all flex items-center gap-1 backdrop-blur-xs group/del"
              title="Eliminar sticker del catálogo"
              aria-label={`Eliminar ${producto.nombre}`}
              id={`boton-eliminar-producto-${producto.id ?? producto.producto_id}`}
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden group-del:inline text-[11px] font-bold text-red-600 pr-1">
                Eliminar
              </span>
            </button>
          )}
        </div>
      )}

      {/* Contenedor de Imagen de Producto */}
      <Link
        to={`/producto/${producto.id ?? producto.producto_id}`}
        className="block relative overflow-hidden bg-slate-100"
      >
        <div className="aspect-square w-full flex items-center justify-center overflow-hidden bg-slate-50">
          {imgSrc ? (
            <img
              src={imgSrc}
              alt={producto.nombre}
              loading="lazy"
              className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500 ease-out"
              onError={(e) => {
                e.target.style.display = 'none';
                e.target.nextElementSibling?.classList.remove('hidden');
              }}
            />
          ) : null}

          {/* Placeholder cuando no hay imagen o si falla */}
          <div
            className={`aspect-square w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200 text-slate-400 p-4 ${
              imgSrc ? 'hidden' : 'flex'
            }`}
          >
            <ImageIcon className="w-12 h-12 stroke-[1.5] mb-2 opacity-50" />
            <span className="text-xs font-medium text-slate-400 text-center">
              Sin imagen disponible
            </span>
          </div>
        </div>

        {/* Badges Flotantes en la Imagen */}
        <div className="absolute top-3 left-3 flex flex-col items-start gap-1.5 z-10">
          {/* Badge de Garantía */}
          {producto.garantia_meses > 0 && (
            <div className="bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[11px] font-semibold text-emerald-700 border border-emerald-200/60 shadow-xs flex items-center gap-1">
              <Shield className="w-3 h-3 text-emerald-600" />
              <span>{producto.garantia_meses}m gtía.</span>
            </div>
          )}

          {/* Badge para productos sin imagen */}
          {!imgSrc && (
            <div className="bg-amber-500/95 backdrop-blur-md px-2 py-0.5 rounded-full text-[10px] font-bold text-white shadow-xs flex items-center gap-1 border border-amber-400">
              <CameraOff className="w-3 h-3" />
              <span>Sin foto</span>
            </div>
          )}
        </div>

        {/* Badge Flotante de Oferta en la parte inferior de la imagen */}
        {esOferta && (
          <div className="absolute bottom-3 left-3 z-10 bg-rose-600/95 backdrop-blur-md px-2.5 py-1 rounded-full text-[10px] font-black text-white shadow-md flex items-center gap-1 tracking-wider uppercase border border-rose-400">
            <Sparkles className="w-3 h-3 text-amber-300 animate-pulse" />
            <span>En Oferta</span>
          </div>
        )}
      </Link>

      {/* Información del Producto */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between">
        <div>
          {/* Título */}
          <Link
            to={`/producto/${producto.id ?? producto.producto_id}`}
            className="block"
          >
            <h3 className="text-sm sm:text-base font-semibold text-slate-900 group-hover:underline transition-colors line-clamp-2 leading-snug">
              {producto.nombre}
            </h3>
          </Link>

          {/* Precio Final */}
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              {formatoMoneda(producto.precio_final ?? producto.precio)}
            </span>
            {producto.stock !== undefined && (
              <span className="text-xs text-slate-400 font-medium">
                ({producto.stock} disponibles)
              </span>
            )}
          </div>

          {/* Información de Financiación y Cuotas */}
          {producto.cuotas_cantidad > 1 ? (
            <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-1 rounded-md">
              <CreditCard className="w-3.5 h-3.5 shrink-0" />
              <span>
                Hasta <strong>{producto.cuotas_cantidad} cuotas</strong>
                {producto.cuotas_valor ? ` de ${formatoMoneda(producto.cuotas_valor)}` : ''}
              </span>
            </div>
          ) : (
            <div className="mt-2 text-xs text-slate-400">
              <span>Pago al contado o en 1 pago</span>
            </div>
          )}
        </div>

        {/* Acciones: Botón Agregar al Carrito, Ver Detalle, Editar y Eliminar */}
        <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2">
          <Link
            to={`/producto/${producto.id ?? producto.producto_id}`}
            className="flex-1 text-center py-2 px-2.5 text-xs sm:text-sm font-semibold rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200 transition-colors"
          >
            Detalle
          </Link>

          {onEditar && (
            <button
              type="button"
              onClick={handleEditar}
              className="py-2 px-2.5 text-xs sm:text-sm font-semibold rounded-xl text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 border border-slate-200/80 transition-colors flex items-center justify-center gap-1"
              title="Editar Producto"
            >
              <Edit3 className="w-3.5 h-3.5 text-slate-500" />
              <span className="hidden xl:inline text-xs">Editar</span>
            </button>
          )}

          {onEliminar && (
            <button
              type="button"
              onClick={handleEliminar}
              className="py-2 px-2.5 text-xs sm:text-sm font-semibold rounded-xl text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 border border-red-200/80 transition-colors flex items-center justify-center gap-1"
              title="Eliminar sticker del catálogo"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-500" />
              <span className="hidden xl:inline text-xs">Eliminar</span>
            </button>
          )}

          <button
            onClick={handleAgregar}
            className="theme-btn-primary p-2 sm:px-3 sm:py-2 text-xs sm:text-sm font-semibold rounded-xl active:scale-95 transition-all flex items-center justify-center gap-1.5"
            title="Añadir al carrito"
            aria-label={`Añadir ${producto.nombre} al carrito`}
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Comprar</span>
          </button>
        </div>
      </div>
    </div>
  );
}

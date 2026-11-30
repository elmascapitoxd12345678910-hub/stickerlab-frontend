import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCarrito } from '../context/CarritoContext';
import { useAuth } from '../context/AuthContext';
import { crearPedido } from '../services/api';
import { urlImagen } from '../utils/imagenes';
import {
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  ShieldCheck,
  CreditCard,
  Image as ImageIcon,
} from 'lucide-react';

export default function Carrito() {
  const { items, total, quitar, actualizarCantidad, vaciar } = useCarrito();
  const { estaAutenticado } = useAuth();
  const navigate = useNavigate();

  const [enviando, setEnviando] = useState(false);
  const [errorMensaje, setErrorMensaje] = useState(null);

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 2,
    }).format(valor || 0);
  };

  const handleConfirmarCompra = async () => {
    // REGLA FASE 8: Inicia con if (enviando) return; para evitar compras duplicadas por múltiples clics
    if (enviando) return;

    setErrorMensaje(null);

    if (!estaAutenticado) {
      setErrorMensaje('Debes iniciar sesión para confirmar tu compra.');
      navigate('/login', { state: { from: '/carrito' } });
      return;
    }

    if (items.length === 0) {
      setErrorMensaje('El carrito está vacío.');
      return;
    }

    setEnviando(true);

    try {
      // REGLA: crearPedido(items) extrae y mapea únicamente producto_id y cantidad
      await crearPedido(items);

      // Status 201 / Éxito: Vacía el carrito y redirige automáticamente a /mis-pedidos
      vaciar();
      navigate('/mis-pedidos');
    } catch (err) {
      console.error('Error al confirmar compra:', err);

      // Manejo de errores específicos FASE 8:
      if (err.status === 401) {
        setErrorMensaje('Tu sesión venció, por favor inicia sesión nuevamente');
      } else if (err.status === 409) {
        // Conflicto de stock detallado por el backend
        setErrorMensaje(err.message || 'Error de stock: algunos productos ya no están disponibles.');
      } else {
        setErrorMensaje(err.message || 'Ocurrió un error al procesar la compra.');
      }
    } finally {
      setEnviando(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-8 sm:p-12 shadow-xs max-w-lg mx-auto">
          <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-5">
            <ShoppingBag className="w-10 h-10 stroke-[1.5]" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Tu carrito está vacío</h2>
          <p className="text-sm text-slate-500 mb-8 leading-relaxed">
            Parece que aún no agregaste ningún producto a tu bolsa de compras.
            Explorá nuestro catálogo y encontrá las mejores ofertas.
          </p>
          <Link
            to="/"
            className="theme-btn-primary inline-flex items-center justify-center gap-2 w-full sm:w-auto px-6 py-3.5 rounded-xl font-semibold text-sm shadow-md transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            Explorar catálogo
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      <div className="flex items-center justify-between pb-6 border-b border-slate-200">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Carrito de Compras
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Revisá los artículos y confirmá tu pedido con total seguridad.
          </p>
        </div>

        <button
          onClick={vaciar}
          className="text-xs font-semibold text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-lg transition-colors"
        >
          Vaciar carrito
        </button>
      </div>

      {/* Alerta de Error */}
      {errorMensaje && (
        <div className="mt-6 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-sm text-red-800 animate-in fade-in">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="font-semibold">{errorMensaje}</p>
            {errorMensaje.includes('inicia sesión') && (
              <Link
                to="/login"
                className="mt-2 inline-block font-bold text-xs text-blue-700 underline"
              >
                Hacé clic acá para ingresar a tu cuenta
              </Link>
            )}
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Lista de Productos en el Carrito */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const prodId = item.producto_id ?? item.id;
            const imgSrc = urlImagen(item);
            const precioUnitario = Number(item.precio_final ?? item.precio ?? 0);
            const subtotalItem = precioUnitario * item.cantidad;

            return (
              <div
                key={prodId}
                className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-4 sm:gap-6 shadow-xs hover:border-slate-300 transition-all"
              >
                {/* Imagen del Producto */}
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 shrink-0 border border-slate-200 flex items-center justify-center">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={item.nombre}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-slate-400 opacity-60" />
                  )}
                </div>

                {/* Detalle y Nombre */}
                <div className="flex-1 text-center sm:text-left">
                  <Link
                    to={`/producto/${prodId}`}
                    className="text-base font-semibold text-slate-900 hover:text-blue-600 transition-colors line-clamp-1"
                  >
                    {item.nombre}
                  </Link>
                  <p className="text-xs text-slate-500 mt-1">
                    Precio unitario: {formatoMoneda(precioUnitario)}
                  </p>
                  {item.garantia_meses > 0 && (
                    <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                      Garantía: {item.garantia_meses} meses
                    </p>
                  )}
                </div>

                {/* Controles de Cantidad */}
                <div className="flex items-center border border-slate-200 rounded-xl bg-slate-50 overflow-hidden">
                  <button
                    onClick={() => actualizarCantidad(prodId, item.cantidad - 1)}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 font-bold transition-colors"
                    aria-label="Disminuir cantidad"
                  >
                    -
                  </button>
                  <span className="px-3 py-1.5 text-xs font-bold text-slate-800 min-w-8 text-center">
                    {item.cantidad}
                  </span>
                  <button
                    onClick={() => actualizarCantidad(prodId, item.cantidad + 1)}
                    className="px-3 py-1.5 text-slate-600 hover:bg-slate-200 font-bold transition-colors"
                    aria-label="Aumentar cantidad"
                  >
                    +
                  </button>
                </div>

                {/* Subtotal y Botón Eliminar */}
                <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                  <span className="text-base font-extrabold text-slate-900">
                    {formatoMoneda(subtotalItem)}
                  </span>
                  <button
                    onClick={() => quitar(prodId)}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Eliminar artículo"
                    aria-label={`Eliminar ${item.nombre}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Resumen del Pedido */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 pb-4 border-b border-slate-100">
            Resumen de compra
          </h2>

          <div className="space-y-3 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">{formatoMoneda(total)}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Envío</span>
              <span className="font-semibold text-emerald-600">Gratis</span>
            </div>
            <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline">
              <span className="text-base font-bold text-slate-900">Total a pagar</span>
              <span className="text-2xl font-black text-slate-900">
                {formatoMoneda(total)}
              </span>
            </div>
          </div>

          {/* Botón de Confirmación FASE 8 */}
          <button
            onClick={handleConfirmarCompra}
            disabled={enviando}
            className="theme-btn-primary w-full py-4 px-6 rounded-2xl disabled:opacity-50 text-white font-bold text-base shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
            id="boton-confirmar-compra"
          >
            {enviando ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Confirmando…</span>
              </>
            ) : (
              <>
                <span>Confirmar compra</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </button>

          {/* Garantías de Seguridad */}
          <div className="pt-4 border-t border-slate-100 space-y-2 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>Transacción cifrada y protegida por la Ley 24.240</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-blue-600 shrink-0" />
              <span>Aceptamos todos los medios de pago bancarios</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

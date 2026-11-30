import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getMisPedidos, solicitarRevocacion, actualizarEstadoPedido } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { urlImagen } from '../utils/imagenes';
import {
  Package,
  Calendar,
  AlertCircle,
  Undo2,
  Clock,
  RefreshCw,
  ShoppingBag,
  Mail,
  CheckCircle2,
  Shield,
} from 'lucide-react';

const ESTADOS_DISPONIBLES = [
  'Pendiente',
  'Aceptado',
  'Enviado',
  'Entregado',
  'Rechazado',
  'Cancelado',
];

export default function MisPedidos() {
  const { usuario, esAdmin } = useAuth();
  const isAdmin = Boolean(usuario?.is_admin === true || usuario?.es_admin === true || usuario?.rol === 'admin' || esAdmin);

  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Estados para revocación / arrepentimiento (FASE 9)
  const [pedidoARevocar, setPedidoARevocar] = useState(null);
  const [procesandoRevocacion, setProcesandoRevocacion] = useState(false);
  const [codigoSolicitud, setCodigoSolicitud] = useState(null);
  const [errorRevocacion, setErrorRevocacion] = useState(null);

  // Estados para gestión admin de estados
  const [cambiandoEstadoId, setCambiandoEstadoId] = useState(null);
  const [toastMensaje, setToastMensaje] = useState(null);

  const mostrarNotificacion = (msg) => {
    setToastMensaje(msg);
    setTimeout(() => {
      setToastMensaje(null);
    }, 3000);
  };

  // Helper: puedeRevocar(pedido)
  // Menos de 10 días y estado distinto de "cancelado"
  const puedeRevocar = (pedido) => {
    if (!pedido) return false;
    const estado = (pedido.estado || '').toLowerCase().trim();
    if (estado === 'cancelado') {
      return false;
    }

    const fechaStr =
      pedido.creado_en ||
      pedido.fecha_creacion ||
      pedido.fecha ||
      pedido.created_at;

    if (!fechaStr) return true;

    const fechaCreacion = new Date(fechaStr);
    const diasTranscurridos = (Date.now() - fechaCreacion.getTime()) / 86400000;

    return diasTranscurridos < 10;
  };

  const cargarPedidos = async () => {
    setCargando(true);
    setError(null);
    try {
      const data = await getMisPedidos();
      const lista = Array.isArray(data)
        ? data
        : data?.items || data?.pedidos || [];
      setPedidos(lista);
    } catch (err) {
      console.error('Error al cargar pedidos:', err);
      setError(err.message || 'No pudimos cargar los pedidos.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarPedidos();
  }, [isAdmin]);

  // Manejar cambio de estado en modo Admin
  const handleCambiarEstado = async (pedidoId, nuevoValor) => {
    setCambiandoEstadoId(pedidoId);
    try {
      // Dispara la petición PUT https://stickerlab-backend-vk3n.onrender.com/pedidos/{id}/estado con { "nuevo_estado": valorSeleccionado }
      await actualizarEstadoPedido(pedidoId, nuevoValor);

      // Actualizar estado en la lista localmente
      setPedidos((prev) =>
        prev.map((p) =>
          p.id === pedidoId
            ? { ...p, estado: nuevoValor.toLowerCase() }
            : p
        )
      );

      mostrarNotificacion('Estado actualizado');
    } catch (err) {
      console.error('Error al cambiar estado del pedido:', err);
      mostrarNotificacion(err.message || 'Error al actualizar el estado');
    } finally {
      setCambiandoEstadoId(null);
    }
  };

  // Confirmar revocación (POST /pedidos/{id}/revocacion)
  const handleConfirmarRevocacion = async () => {
    if (!pedidoARevocar || procesandoRevocacion) return;

    setProcesandoRevocacion(true);
    setErrorRevocacion(null);

    try {
      const res = await solicitarRevocacion(pedidoARevocar.id);
      const codigo =
        res?.codigo_solicitud ||
        res?.codigo ||
        res?.solicitud_id ||
        res?.id ||
        `REV-${pedidoARevocar.id}`;

      // Mostrar de forma destacada el código devuelto
      setCodigoSolicitud(codigo);

      // Actualizar el estado visual del pedido a "Cancelado" en la lista sin necesidad de recargar la página
      setPedidos((prevPedidos) =>
        prevPedidos.map((p) =>
          p.id === pedidoARevocar.id
            ? { ...p, estado: 'cancelado' }
            : p
        )
      );

      setPedidoARevocar(null);
    } catch (err) {
      console.error('Error al revocar compra:', err);
      setErrorRevocacion(
        err.message || 'No se pudo registrar la solicitud de arrepentimiento.'
      );
    } finally {
      setProcesandoRevocacion(false);
    }
  };

  const formatoMoneda = (valor) => {
    return new Intl.NumberFormat('es-AR', {
      style: 'currency',
      currency: 'ARS',
      maximumFractionDigits: 2,
    }).format(valor || 0);
  };

  const formatoFecha = (fechaStr) => {
    if (!fechaStr) return 'Fecha no disponible';
    try {
      const d = new Date(fechaStr);
      return d.toLocaleDateString('es-AR', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return fechaStr;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Toast de notificación rápida */}
      {toastMensaje && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 px-4 py-3 bg-emerald-600 text-white font-bold text-sm rounded-2xl shadow-xl shadow-emerald-900/20 flex items-center gap-2 animate-in slide-in-from-bottom duration-200"
          id="notificacion-toast"
        >
          <CheckCircle2 className="w-5 h-5 text-emerald-200 shrink-0" />
          <span>{toastMensaje}</span>
        </div>
      )}

      {/* Cabecera Principal */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {isAdmin ? 'Gestión Global de Pedidos (Admin)' : 'Mis Pedidos'}
            </h1>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
                <Shield className="w-3 h-3" />
                Modo Admin
              </span>
            )}
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {isAdmin
              ? 'Supervisá y gestioná el estado de los pedidos de todos los clientes de la tienda.'
              : 'Revisá el estado de tus compras y ejercé tus derechos de consumidor.'}
          </p>
        </div>

        <button
          onClick={cargarPedidos}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 shadow-xs transition-colors self-start sm:self-auto cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Actualizar
        </button>
      </div>

      {/* CÓDIGO DE SOLICITUD DE REVOCACIÓN CON role="status" */}
      {codigoSolicitud && (
        <div
          role="status"
          aria-live="polite"
          className="mt-6 p-6 bg-amber-50 border-2 border-amber-300 rounded-2xl shadow-sm animate-in fade-in"
          id="caja-codigo-revocacion"
        >
          <div className="flex items-start gap-4">
            <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Undo2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h2 className="text-base font-bold text-amber-900">
                ¡Solicitud de arrepentimiento registrada con éxito!
              </h2>
              <p className="text-xs sm:text-sm text-amber-800 mt-1">
                Conforme a la Ley 24.240 y Disposición 954/2025, hemos registrado tu solicitud de
                revocación y actualizado el pedido a Cancelado. Guardá el siguiente código oficial:
              </p>
              <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-amber-300 shadow-xs">
                <span className="text-xs uppercase tracking-wider text-slate-500 font-semibold">
                  Código de trámite:
                </span>
                <span className="font-mono text-base font-black text-amber-900 tracking-wider select-all" id="codigo-solicitud-valor">
                  {codigoSolicitud}
                </span>
              </div>
              <p className="text-xs text-amber-700 mt-2">
                Un asesor coordinará el reintegro y retiro del producto sin ningún costo a tu cargo.
              </p>
              <button
                onClick={() => setCodigoSolicitud(null)}
                className="mt-3 text-xs font-bold text-amber-900 hover:underline cursor-pointer"
              >
                Entendido / Cerrar aviso
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ESTADO 1: CARGANDO */}
      {cargando && (
        <div className="py-20 flex flex-col items-center justify-center">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4 text-sm font-medium text-slate-500">
            {isAdmin ? 'Cargando todos los pedidos...' : 'Cargando tu historial de compras...'}
          </p>
        </div>
      )}

      {/* ESTADO 2: ERROR */}
      {!cargando && error && (
        <div className="my-10 p-8 bg-red-50 border border-red-200 rounded-3xl max-w-lg mx-auto text-center">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-red-900 mb-1">
            No se pudo obtener la lista de pedidos
          </h2>
          <p className="text-sm text-red-700 mb-6">{error}</p>
          <button
            onClick={cargarPedidos}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm shadow-sm transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            Reintentar
          </button>
        </div>
      )}

      {/* ESTADO 3: LISTA VACÍA */}
      {!cargando && !error && pedidos.length === 0 && (
        <div className="my-12 p-8 sm:p-12 bg-white rounded-3xl border border-dashed border-slate-300 max-w-md mx-auto text-center shadow-xs">
          <div className="w-16 h-16 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <Package className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-slate-900 mb-1">
            {isAdmin ? 'No hay pedidos registrados en la tienda' : 'Aún no realizaste ningún pedido'}
          </h2>
          <p className="text-sm text-slate-500 mb-6 leading-relaxed">
            {isAdmin
              ? 'Cuando los usuarios compren artículos en la tienda, aparecerán listados aquí para su gestión.'
              : 'Cuando realices una compra, podrás seguir el estado del envío y gestionar tus solicitudes aquí.'}
          </p>
          {!isAdmin && (
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 text-white font-semibold text-sm hover:bg-blue-700 shadow-sm transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              Ir a comprar
            </Link>
          )}
        </div>
      )}

      {/* LISTA DE PEDIDOS */}
      {!cargando && !error && pedidos.length > 0 && (
        <div className="mt-8 space-y-6">
          {pedidos.map((pedido) => {
            const fechaStr =
              pedido.creado_en ||
              pedido.fecha_creacion ||
              pedido.fecha ||
              pedido.created_at;
            const items = pedido.items || pedido.detalles || [];
            const revocable = puedeRevocar(pedido);

            // Obtener email del comprador para modo admin
            const emailComprador =
              pedido.usuario?.email ||
              pedido.usuario_email ||
              pedido.cliente_email ||
              pedido.email ||
              pedido.comprador_email ||
              pedido.user?.email ||
              (pedido.usuario_id ? `Usuario #${pedido.usuario_id}` : 'Cliente');

            const estadoNormalizado = (pedido.estado || 'pendiente').toLowerCase();

            return (
              <div
                key={pedido.id}
                className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden hover:border-slate-300 transition-all"
              >
                {/* Cabecera del Pedido */}
                <div className="p-5 sm:p-6 bg-slate-50/80 border-b border-slate-200/70 flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-600 bg-white px-2.5 py-1 rounded-lg border border-slate-200 shadow-2xs">
                      Pedido #{pedido.id}
                    </span>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{formatoFecha(fechaStr)}</span>
                    </div>

                    {/* Etiqueta visible con Email del comprador para Admin */}
                    {isAdmin && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 shadow-2xs" id={`email-comprador-${pedido.id}`}>
                        <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                        <span>Email: <strong className="font-bold">{emailComprador}</strong></span>
                      </span>
                    )}
                  </div>

                  {/* Estado y Total */}
                  <div className="flex flex-wrap items-center gap-4">
                    {/* Selector desplegable de estado para Admin vs Estado lectura para Cliente */}
                    {isAdmin ? (
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`select-estado-${pedido.id}`}
                          className="text-xs font-bold text-slate-500 uppercase tracking-wider hidden sm:inline"
                        >
                          Estado:
                        </label>
                        <div className="relative">
                          <select
                            id={`select-estado-${pedido.id}`}
                            disabled={cambiandoEstadoId === pedido.id}
                            value={
                              ESTADOS_DISPONIBLES.find(
                                (op) => op.toLowerCase() === estadoNormalizado
                              ) || 'Pendiente'
                            }
                            onChange={(e) => handleCambiarEstado(pedido.id, e.target.value)}
                            className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-800 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 shadow-xs cursor-pointer disabled:opacity-50"
                          >
                            {ESTADOS_DISPONIBLES.map((opcion) => (
                              <option key={opcion} value={opcion}>
                                {opcion}
                              </option>
                            ))}
                          </select>
                        </div>
                        {cambiandoEstadoId === pedido.id && (
                          <div className="w-3.5 h-3.5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        )}
                      </div>
                    ) : (
                      <span
                        className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                          estadoNormalizado === 'entregado' || estadoNormalizado === 'aceptado'
                            ? 'bg-emerald-100 text-emerald-800'
                            : estadoNormalizado === 'cancelado' || estadoNormalizado === 'rechazado'
                              ? 'bg-red-100 text-red-800'
                              : estadoNormalizado === 'enviado'
                                ? 'bg-sky-100 text-sky-800'
                                : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {pedido.estado || 'Procesando'}
                      </span>
                    )}

                    <span className="text-base sm:text-lg font-black text-slate-900">
                      {formatoMoneda(pedido.total)}
                    </span>
                  </div>
                </div>

                {/* Ítems del Pedido */}
                <div className="p-5 sm:p-6 divide-y divide-slate-100">
                  {items.map((it) => {
                    const prodKey = it.producto_id ?? it.id;
                    const prodNombre = it.producto_nombre || it.nombre || `Producto #${prodKey}`;
                    const imgSrc = urlImagen(it);

                    return (
                      <div
                        key={prodKey}
                        className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3">
                          {imgSrc ? (
                            <img
                              src={imgSrc}
                              alt={prodNombre}
                              className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                              <Package className="w-5 h-5" />
                            </div>
                          )}
                          <div>
                            <Link
                              to={`/producto/${prodKey}`}
                              className="text-sm font-semibold text-slate-900 hover:text-blue-600 transition-colors"
                            >
                              {prodNombre}
                            </Link>
                            <p className="text-xs text-slate-500">
                              Cantidad: {it.cantidad} {it.precio_unitario ? `× ${formatoMoneda(it.precio_unitario)}` : ''}
                            </p>
                          </div>
                        </div>

                        <div className="text-right">
                          <span className="text-sm font-bold text-slate-800">
                            {formatoMoneda(
                              (it.precio_unitario || it.precio || 0) * it.cantidad ||
                              it.subtotal ||
                              0
                            )}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Acciones y Botón de Arrepentimiento */}
                <div className="p-4 sm:p-5 bg-slate-50/50 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
                  <div className="text-xs text-slate-500 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    <span>Plazo de revocación legal: 10 días corridos desde la compra</span>
                  </div>

                  {revocable ? (
                    <button
                      onClick={() => {
                        setPedidoARevocar(pedido);
                        setErrorRevocacion(null);
                      }}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-300 transition-all shadow-xs cursor-pointer"
                      id={`boton-arrepentirme-${pedido.id}`}
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      <span>Arrepentirme de esta compra</span>
                    </button>
                  ) : (
                    <span className="text-xs text-slate-400 italic">
                      {estadoNormalizado === 'cancelado'
                        ? 'Compra cancelada / revocada'
                        : 'Plazo legal de 10 días finalizado'}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL DE CONFIRMACIÓN DE REVOCACIÓN CON PROTECCIÓN CONTRA DOBLE CLIC */}
      {pedidoARevocar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4 animate-in fade-in">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-200">
            <div className="w-12 h-12 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center mx-auto">
              <Undo2 className="w-6 h-6" />
            </div>

            <div className="text-center">
              <h3 className="text-lg font-bold text-slate-900">
                Confirmar Arrepentimiento de Compra
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 mt-2 leading-relaxed">
                ¿Estás seguro de que deseas solicitar la revocación del{' '}
                <strong>Pedido #{pedidoARevocar.id}</strong>?
              </p>
              <p className="text-xs text-slate-500 mt-2 bg-slate-50 p-3 rounded-xl border border-slate-100 text-left">
                • Plazo de 10 días corridos (Ley 24.240, Disp. 954/2025).
                <br />• Devolución gratuita sin justificación.
                <br />• Se emitirá un código oficial de solicitud y el pedido pasará a Cancelado.
              </p>
            </div>

            {errorRevocacion && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700">
                {errorRevocacion}
              </div>
            )}

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setPedidoARevocar(null)}
                disabled={procesandoRevocacion}
                className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors disabled:opacity-50 cursor-pointer"
              >
                Cancelar
              </button>

              <button
                type="button"
                onClick={handleConfirmarRevocacion}
                disabled={procesandoRevocacion}
                className="flex-1 py-2.5 px-4 text-xs sm:text-sm font-bold text-white bg-amber-600 hover:bg-amber-700 rounded-xl shadow-sm transition-all disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                id="confirmar-arrepentimiento-btn"
              >
                {procesandoRevocacion ? (
                  <>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Procesando…</span>
                  </>
                ) : (
                  <span>Sí, arrepentirme</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

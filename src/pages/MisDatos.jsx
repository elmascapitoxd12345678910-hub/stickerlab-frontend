import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCarrito } from '../context/CarritoContext';
import { getMisDatos, exportarMisDatos, eliminarMiCuenta } from '../services/api';
import {
  ShieldCheck,
  Download,
  Trash2,
  User,
  Package,
  Undo2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function MisDatos() {
  const { usuario, logout } = useAuth();
  const { vaciar } = useCarrito();
  const navigate = useNavigate();

  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  // Estados para exportación
  const [exportando, setExportando] = useState(false);
  const [exitoExportar, setExitoExportar] = useState(false);

  // Estados para eliminación de cuenta
  const [palabraConfirmacion, setPalabraConfirmacion] = useState('');
  const [eliminando, setEliminando] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);

  const cargarDatos = useCallback(async () => {
    setCargando(true);
    setError(null);
    try {
      const res = await getMisDatos();
      setDatos(res);
    } catch (err) {
      console.error('Error al obtener mis datos:', err);
      if (usuario) {
        setDatos({
          nombre: usuario.nombre,
          email: usuario.email,
          consentimiento_fecha: usuario.creado_en || usuario.fecha_creacion || new Date().toISOString(),
          pedidos: [],
          solicitudes: [],
        });
      } else {
        setError(err.message || 'No se pudieron cargar tus datos personales.');
      }
    } finally {
      setCargando(false);
    }
  }, [usuario]);

  useEffect(() => {
    cargarDatos();
  }, [cargarDatos]);

  // FASE 9: Descargar mis datos (Blob + a[download="mis-datos.json"])
  const handleDescargarDatos = async () => {
    setExportando(true);
    setExitoExportar(false);
    try {
      let blob;
      try {
        blob = await exportarMisDatos();
      } catch {
        const dataJson = JSON.stringify(datos || usuario, null, 2);
        blob = new Blob([dataJson], { type: 'application/json' });
      }

      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = 'mis-datos.json';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);

      setExitoExportar(true);
      setTimeout(() => setExitoExportar(false), 4000);
    } catch (err) {
      console.error('Error al exportar datos:', err);
      alert('Hubo un error al preparar la descarga de tus datos.');
    } finally {
      setExportando(false);
    }
  };

  // FASE 9: Eliminar mi cuenta (Palabra exacta "ELIMINAR")
  const handleEliminarCuenta = async () => {
    if (palabraConfirmacion.trim() !== 'ELIMINAR' || eliminando) {
      return;
    }

    setEliminando(true);
    setErrorEliminar(null);

    try {
      await eliminarMiCuenta();

      vaciar();
      logout();
      navigate('/', {
        state: {
          mensaje: 'Tu cuenta ha sido eliminada exitosamente conforme a la Ley 25.326.',
        },
      });
    } catch (err) {
      console.error('Error al eliminar cuenta:', err);
      setErrorEliminar(
        err.message || 'No se pudo eliminar la cuenta. Por favor, reintenta más tarde.'
      );
    } finally {
      setEliminando(false);
    }
  };

  const formatoFecha = (fechaStr) => {
    if (!fechaStr) return 'No registrada';
    try {
      return new Date(fechaStr).toLocaleDateString('es-AR', {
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

  if (cargando) {
    return (
      <div className="py-20 flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm font-medium text-slate-500">Cargando información personal...</p>
      </div>
    );
  }

  const pedidos = datos?.pedidos || [];
  const solicitudes = datos?.solicitudes || datos?.solicitudes_arrepentimiento || [];
  const consentimientoFecha =
    datos?.consentimiento_fecha ||
    datos?.fecha_consentimiento ||
    datos?.creado_en ||
    usuario?.creado_en;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-10">
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-600" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Gestión de Datos Personales
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Transparencia, derecho de acceso y supresión garantizados por la Ley 25.326.
          </p>
        </div>

        {/* Botón Descargar Mis Datos */}
        <button
          onClick={handleDescargarDatos}
          disabled={exportando}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-md shadow-blue-500/20 transition-all disabled:opacity-50 self-start sm:self-auto cursor-pointer"
          id="boton-descargar-datos"
        >
          {exportando ? (
            <>
              <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Generando archivo…</span>
            </>
          ) : (
            <>
              <Download className="w-4 h-4" />
              <span>Descargar mis datos (.json)</span>
            </>
          )}
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-sm text-red-800">
          <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {exitoExportar && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-3 text-sm text-emerald-800 animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>¡Archivo <strong>mis-datos.json</strong> descargado con éxito!</span>
        </div>
      )}

      {/* Bloque 1: Datos Personales y Consentimiento */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-6">
        <h2 className="text-lg font-bold text-slate-900 pb-3 border-b border-slate-100 flex items-center gap-2">
          <User className="w-5 h-5 text-blue-600" />
          Información de Perfil y Consentimiento
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Nombre Registrado
            </span>
            <p className="text-base font-bold text-slate-800 mt-1">
              {datos?.nombre || usuario?.nombre || 'No especificado'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Correo Electrónico
            </span>
            <p className="text-base font-bold text-slate-800 mt-1">
              {datos?.email || usuario?.email || 'No especificado'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Consentimiento Ley 25.326
            </span>
            <p className="text-xs font-bold text-emerald-700 mt-1 flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              Otorgado el {formatoFecha(consentimientoFecha)}
            </p>
          </div>
        </div>
      </div>

      {/* Bloque 2: Resumen de Pedidos y Solicitudes de Revocación */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Historial de Pedidos */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Package className="w-5 h-5 text-blue-600" />
            Historial de Compras ({pedidos.length})
          </h2>

          {pedidos.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">No registras compras asociadas a este perfil.</p>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {pedidos.map((p) => (
                <div
                  key={p.id}
                  className="p-3 bg-slate-50 rounded-xl text-xs flex items-center justify-between border border-slate-100"
                >
                  <div>
                    <p className="font-bold text-slate-800">Pedido #{p.id}</p>
                    <p className="text-slate-500">{formatoFecha(p.creado_en || p.fecha)}</p>
                  </div>
                  <span className="font-bold text-slate-700">${p.total}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Solicitudes de Revocación */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Undo2 className="w-5 h-5 text-amber-600" />
            Solicitudes de Revocación ({solicitudes.length})
          </h2>

          {solicitudes.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-4">
              No registras solicitudes de arrepentimiento iniciadas.
            </p>
          ) : (
            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {solicitudes.map((s, idx) => (
                <div
                  key={s.id || idx}
                  className="p-3 bg-amber-50/60 rounded-xl text-xs flex items-center justify-between border border-amber-200/60"
                >
                  <div>
                    <p className="font-bold text-amber-900">
                      Código: {s.codigo || s.codigo_solicitud || s.id}
                    </p>
                    <p className="text-amber-700">Pedido #{s.pedido_id}</p>
                  </div>
                  <span className="text-[11px] font-semibold text-amber-800">
                    {s.estado || 'En proceso'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Bloque 3: SECCIÓN ELIMINAR MI CUENTA (DIFERENCIADO Y DETALLADO) */}
      <div className="bg-red-50/60 border-2 border-red-200 rounded-3xl p-6 sm:p-8 space-y-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
            <Trash2 className="w-6 h-6" />
          </div>
          <div className="space-y-2">
            <h2 className="text-xl font-bold text-red-950">
              Eliminar Definitivamente mi Cuenta (Derecho al Olvido)
            </h2>
            <p className="text-xs sm:text-sm text-red-800 leading-relaxed">
              En ejercicio de tus derechos bajo la Ley Nacional de Protección de Datos Personales N° 25.326, podés solicitar la supresión completa de tu cuenta.
            </p>
          </div>
        </div>

        {/* Explicación Detallada Obligatoria FASE 9 */}
        <div className="bg-white p-5 rounded-2xl border border-red-200/80 space-y-3 text-xs sm:text-sm text-slate-700">
          <p className="font-bold text-red-900">¿Qué sucederá con tus datos al confirmar la eliminación?</p>
          <ul className="space-y-2 list-disc list-inside text-xs leading-relaxed text-slate-600">
            <li>
              <strong className="text-red-700">Datos que se BORRAN inmediatamente:</strong> tu nombre completo, dirección de correo electrónico, clave de acceso y preferencias.
            </li>
            <li>
              <strong className="text-slate-800">Datos que se CONSERVAN ANONIMIZADOS:</strong> los registros de ventas y pedidos fiscales se mantendrán disociados de tu identidad para dar cumplimiento a las obligaciones tributarias y contables legales vigentes.
            </li>
          </ul>
        </div>

        {/* Input de confirmación con la palabra "ELIMINAR" */}
        <div className="pt-2 space-y-4 max-w-lg">
          <div>
            <label className="block text-xs font-bold text-red-900 uppercase tracking-wider mb-2">
              Para continuar, escribí la palabra exacta <span className="underline font-mono">ELIMINAR</span>:
            </label>
            <input
              type="text"
              value={palabraConfirmacion}
              onChange={(e) => setPalabraConfirmacion(e.target.value)}
              placeholder="ELIMINAR"
              className="w-full px-4 py-2.5 text-sm bg-white border border-red-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-red-500/20 focus:border-red-500 font-mono text-red-900 placeholder-red-300"
              id="input-confirmar-eliminar"
            />
          </div>

          {errorEliminar && (
            <p className="text-xs text-red-600 font-semibold">{errorEliminar}</p>
          )}

          <button
            onClick={handleEliminarCuenta}
            disabled={palabraConfirmacion.trim() !== 'ELIMINAR' || eliminando}
            className="w-full sm:w-auto px-6 py-3 rounded-xl bg-red-600 hover:bg-red-700 disabled:bg-red-300 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="boton-eliminar-cuenta"
          >
            {eliminando ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Eliminando cuenta…</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Confirmar y eliminar mi cuenta</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

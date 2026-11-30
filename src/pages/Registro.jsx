import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registrarUsuario } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  UserPlus,
  User,
  Mail,
  Lock,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  CheckCircle2,
  Key,
  ShieldAlert,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

export default function Registro() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [aceptoTratamiento, setAceptoTratamiento] = useState(false);

  // Clave opcional de administrador
  const [mostrarAdminKey, setMostrarAdminKey] = useState(false);
  const [adminSecret, setAdminSecret] = useState('');

  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [exito, setExito] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!aceptoTratamiento) return;

    setError(null);
    setCargando(true);

    try {
      // REGLA FASE 7 & LEY 25.326: Debe enviar acepto_tratamiento y opcionalmente admin_secret
      await registrarUsuario({
        nombre,
        email,
        password,
        acepto_tratamiento: aceptoTratamiento,
        admin_secret: mostrarAdminKey && adminSecret.trim() ? adminSecret.trim() : undefined,
      });

      setExito(true);

      // Iniciar sesión automáticamente tras el registro
      try {
        await login({ email, password });
        setTimeout(() => navigate('/'), 1500);
      } catch {
        setTimeout(() => navigate('/login'), 1500);
      }
    } catch (err) {
      console.error('Error al registrar usuario:', err);
      setError(
        err.message || 'No se pudo completar el registro. Inténtalo nuevamente.'
      );
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-xl shadow-slate-200/40">
        {/* Encabezado */}
        <div className="text-center">
          <div className="w-12 h-12 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
            <UserPlus className="w-6 h-6" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Crear Cuenta
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Completá tus datos para disfrutar de compras rápidas y seguras.
          </p>
        </div>

        {/* Mensaje de Error */}
        {error && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-start gap-3 text-sm text-red-700 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {/* Mensaje de Éxito */}
        {exito && (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-start gap-3 text-sm text-emerald-800 animate-in fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">¡Cuenta registrada con éxito!</p>
              <p className="text-xs text-emerald-700 mt-0.5">Iniciando sesión y redirigiendo...</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">
          {/* Nombre */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Nombre Completo
            </label>
            <div className="relative">
              <input
                type="text"
                required
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Juan Pérez"
                className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
              />
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Correo Electrónico
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="juan@ejemplo.com"
                className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
              />
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Contraseña
            </label>
            <div className="relative">
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo 6 caracteres"
                className="w-full pl-10 pr-4 py-3 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all text-slate-900"
              />
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            </div>
          </div>

          {/* OPCIÓN DE CLAVE DE ADMINISTRADOR */}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => setMostrarAdminKey(!mostrarAdminKey)}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-slate-100 border border-slate-200/80 text-xs font-semibold text-slate-700 transition-colors cursor-pointer"
              id="boton-desplegable-admin"
              aria-expanded={mostrarAdminKey}
            >
              <div className="flex items-center gap-2">
                <Key className="w-4 h-4 text-blue-600" />
                <span>¿Tienes una clave de Administrador?</span>
              </div>
              <div className="flex items-center gap-1.5 text-slate-400">
                <span className="text-[10px] uppercase tracking-wider font-bold">
                  {mostrarAdminKey ? 'Ocultar' : 'Opcional'}
                </span>
                {mostrarAdminKey ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </div>
            </button>

            {mostrarAdminKey && (
              <div className="mt-3 p-4 bg-blue-50/60 rounded-2xl border border-blue-200/80 space-y-2 animate-in fade-in duration-200">
                <label
                  htmlFor="admin-secret-input"
                  className="block text-xs font-bold text-blue-900 uppercase tracking-wider"
                >
                  Clave Secreta de Admin
                </label>
                <div className="relative">
                  <input
                    id="admin-secret-input"
                    type="password"
                    value={adminSecret}
                    onChange={(e) => setAdminSecret(e.target.value)}
                    placeholder="Ingresa la Clave Secreta de Admin"
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-blue-300 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500 transition-all text-slate-900"
                  />
                  <ShieldAlert className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-500 pointer-events-none" />
                </div>
                <p className="text-[11px] text-blue-700">
                  Si tu clave coincide con la clave secreta de administración, se te otorgarán permisos de administrador.
                </p>
              </div>
            )}
          </div>

          {/* CASILLA OBLIGATORIA LEY 25.326 */}
          <div className="pt-2">
            <label className="flex items-start gap-3 cursor-pointer group">
              <input
                type="checkbox"
                required
                id="checkbox-ley-25326"
                checked={aceptoTratamiento}
                onChange={(e) => setAceptoTratamiento(e.target.checked)}
                className="mt-1 w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500"
              />
              <span className="text-xs text-slate-600 leading-snug group-hover:text-slate-900 transition-colors">
                Acepto el tratamiento de mis datos personales según Ley 25.326
              </span>
            </label>
            <p className="mt-1 ml-7 text-[11px] text-slate-400">
              Tus datos serán tratados de forma confidencial y podrás ejercer tus derechos de acceso,
              rectificación y supresión en cualquier momento desde tu panel.
            </p>
          </div>

          {/* Botón Submit - Deshabilitado si la casilla no está marcada */}
          <button
            type="submit"
            disabled={!aceptoTratamiento || cargando}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-sm text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:cursor-not-allowed shadow-md shadow-blue-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer"
            id="boton-registro"
          >
            {cargando ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Creando cuenta…</span>
              </>
            ) : (
              <>
                <span>Registrarme</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Footer del Formulario */}
        <div className="pt-6 border-t border-slate-100 text-center text-xs text-slate-500">
          ¿Ya tenés una cuenta?{' '}
          <Link
            to="/login"
            className="font-bold text-blue-600 hover:text-blue-700 underline"
          >
            Iniciá sesión acá
          </Link>
        </div>
      </div>
    </div>
  );
}

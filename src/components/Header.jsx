import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCarrito } from '../context/CarritoContext';
import SelectorTema from './SelectorTema';
import { ShoppingBag, Package, ShieldCheck, LogOut, Menu, X, LogIn, UserPlus, ShieldAlert } from 'lucide-react';

export default function Header() {
  const { usuario, estaAutenticado, logout, esAdmin } = useAuth();
  const { cantidadTotal } = useCarrito();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const navigate = useNavigate();

  const handleCerrarSesion = () => {
    logout();
    navigate('/');
    setMenuAbierto(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo y Nombre de la Tienda */}
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl theme-bg-primary flex items-center justify-center text-white shadow-md shadow-black/10 group-hover:scale-105 group-hover:rotate-3 transition-transform duration-200 text-lg">
              🏷️
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black tracking-tight bg-gradient-to-r from-slate-900 via-slate-800 to-slate-700 bg-clip-text text-transparent">
                  StickerLab
                </span>
                <span className="hidden sm:inline-block text-[10px] font-bold px-1.5 py-0.5 rounded-full theme-bg-light theme-text-primary theme-border-light border">
                  Lab Premium
                </span>
              </div>
              <p className="hidden md:block text-[10px] text-slate-400 font-medium leading-none mt-0.5">
                Estampas y Vinilos de Alta Calidad
              </p>
            </div>
          </Link>

          {/* Navegación de Escritorio */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'theme-text-primary theme-bg-light font-semibold'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                }`
              }
            >
              Catálogo
            </NavLink>

            {estaAutenticado && (
              <>
                <NavLink
                  to="/mis-pedidos"
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'theme-text-primary theme-bg-light font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`
                  }
                >
                  <Package className="w-4 h-4" />
                  <span>Mis Pedidos</span>
                </NavLink>

                <NavLink
                  to="/mis-datos"
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                      isActive
                        ? 'theme-text-primary theme-bg-light font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/70'
                    }`
                  }
                >
                  <ShieldCheck className="w-4 h-4" />
                  <span>Mis Datos</span>
                </NavLink>
              </>
            )}
          </nav>

          {/* Acciones de la Derecha: Selector de Tema, Carrito y Autenticación */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Selector de Tema en Barra Superior */}
            <div className="hidden sm:block">
              <SelectorTema />
            </div>

            {/* Botón Carrito */}
            <Link
              to="/carrito"
              className="relative p-2 text-slate-700 hover:text-slate-900 hover:bg-slate-100/80 rounded-xl transition-all duration-200 flex items-center justify-center"
              aria-label="Ver carrito"
              id="boton-carrito"
            >
              <ShoppingBag className="w-5 h-5" />
              {cantidadTotal > 0 && (
                <span className="absolute -top-1 -right-1 flex items-center justify-center min-w-5 h-5 px-1 text-xs font-bold text-white theme-bg-primary rounded-full shadow-sm animate-pulse">
                  {cantidadTotal}
                </span>
              )}
            </Link>

            {/* Estado de Autenticación en Escritorio */}
            <div className="hidden md:flex items-center space-x-2 border-l border-slate-200 pl-3">
              {estaAutenticado ? (
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-900 leading-tight">
                      {usuario?.nombre || 'Usuario'}
                    </p>
                    <p className="text-[11px] text-slate-500 leading-none">
                      {usuario?.email || ''}
                    </p>
                  </div>
                  {/* Badge Modo Admin */}
                  {esAdmin && (
                    <span
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-700 border border-amber-300 shadow-xs animate-pulse"
                      title="Sesión de Administrador activa"
                      id="badge-modo-admin"
                    >
                      <ShieldAlert className="w-3 h-3 shrink-0" />
                      Admin
                    </span>
                  )}
                  <button
                    onClick={handleCerrarSesion}
                    className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Cerrar sesión"
                    aria-label="Cerrar sesión"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center space-x-1.5">
                  <Link
                    to="/login"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Ingresar</span>
                  </Link>
                  <Link
                    to="/registro"
                    className="theme-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-sm font-medium rounded-lg shadow-sm transition-all"
                  >
                    <UserPlus className="w-4 h-4" />
                    <span>Registrarse</span>
                  </Link>
                </div>
              )}
            </div>

            {/* Botón Menú Mobile */}
            <button
              onClick={() => setMenuAbierto(!menuAbierto)}
              className="md:hidden p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100"
              aria-label="Abrir menú"
            >
              {menuAbierto ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menú Móvil Desplegable */}
      {menuAbierto && (
        <div className="md:hidden border-b border-slate-200 bg-white px-4 pt-2 pb-4 space-y-3 shadow-lg animate-in slide-in-from-top-2">
          {/* Selector de Tema en móvil */}
          <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
            <SelectorTema variant="inline" />
          </div>

          <Link
            to="/"
            onClick={() => setMenuAbierto(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-slate-100"
          >
            Catálogo de Productos
          </Link>

          {estaAutenticado ? (
            <>
              <Link
                to="/mis-pedidos"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-slate-100"
              >
                <Package className="w-4 h-4 theme-text-primary" />
                Mis Pedidos
              </Link>
              <Link
                to="/mis-datos"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center gap-2 px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-slate-100"
              >
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Mis Datos y Baja
              </Link>
              <div className="pt-2 border-t border-slate-100">
                {esAdmin && (
                  <div className="mb-2 mx-3 flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-xl">
                    <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-amber-700">Modo Administrador</p>
                      <p className="text-[10px] text-amber-600 leading-none">Edición de productos habilitada</p>
                    </div>
                  </div>
                )}
                <p className="px-3 py-1 text-xs text-slate-500 font-medium">
                  Sesión activa: {usuario?.email}
                </p>
                <button
                  onClick={handleCerrarSesion}
                  className="w-full mt-1 flex items-center gap-2 px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 rounded-lg text-left"
                >
                  <LogOut className="w-4 h-4" />
                  Cerrar sesión
                </button>
              </div>
            </>
          ) : (
            <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
              <Link
                to="/login"
                onClick={() => setMenuAbierto(false)}
                className="flex items-center justify-center gap-2 w-full py-2.5 px-4 text-sm font-semibold rounded-xl text-slate-700 bg-slate-100 hover:bg-slate-200"
              >
                <LogIn className="w-4 h-4" />
                Iniciar sesión
              </Link>
              <Link
                to="/registro"
                onClick={() => setMenuAbierto(false)}
                className="theme-btn-primary flex items-center justify-center gap-2 w-full py-2.5 px-4 text-sm font-semibold rounded-xl shadow-sm"
              >
                <UserPlus className="w-4 h-4" />
                Crear cuenta
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

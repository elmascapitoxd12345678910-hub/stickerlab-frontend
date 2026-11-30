import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RutaProtegida({ children }) {
  const { estaAutenticado, cargandoAuth } = useAuth();
  const location = useLocation();

  if (cargandoAuth) {
    return (
      <div className="min-h-[50vh] flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-sm text-slate-500 font-medium">Verificando sesión...</p>
      </div>
    );
  }

  if (!estaAutenticado) {
    // Redirige al login guardando la ubicación de origen
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
}

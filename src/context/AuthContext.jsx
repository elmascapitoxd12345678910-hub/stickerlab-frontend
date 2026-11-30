import React, { createContext, useContext, useState, useEffect } from 'react';
import { getPerfil, getMisDatos, loginUsuario as apiLogin } from '../services/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [usuario, setUsuario] = useState(null);
  const [cargandoAuth, setCargandoAuth] = useState(true);

  // Helper para cabeceras con token Bearer
  const authHeaders = () => {
    return token ? { Authorization: `Bearer ${token}` } : {};
  };

  // Cargar perfil al inicializar si existe token
  useEffect(() => {
    let isMounted = true;

    async function cargarUsuario() {
      if (!token) {
        setUsuario(null);
        setCargandoAuth(false);
        return;
      }

      try {
        let perfil = await getPerfil();
        // Si /auth/me no incluye is_admin, intentar enriquecer con /usuarios/me
        if (perfil && !perfil.is_admin && !perfil.es_admin && !perfil.rol) {
          try {
            const datosMisDatos = await getMisDatos();
            if (datosMisDatos) {
              perfil = { ...perfil, ...datosMisDatos };
            }
          } catch {
            // /usuarios/me puede fallar si no está disponible, ignorar
          }
        }
        if (isMounted) {
          setUsuario(perfil);
        }
      } catch (err) {
        console.error('Error al recuperar sesión:', err);
        // Token expirado o inválido
        if (isMounted) {
          logout();
        }
      } finally {
        if (isMounted) {
          setCargandoAuth(false);
        }
      }
    }

    cargarUsuario();

    return () => {
      isMounted = false;
    };
  }, [token]);

  const login = async (credenciales) => {
    const res = await apiLogin(credenciales);
    if (res?.access_token) {
      setToken(res.access_token);
      localStorage.setItem('token', res.access_token);
      // Cargar perfil inmediatamente
      try {
        let perfil = await getPerfil();
        // Enriquecer con /usuarios/me para obtener is_admin si no viene en /auth/me
        if (perfil && !perfil.is_admin && !perfil.es_admin && !perfil.rol) {
          try {
            const datosMisDatos = await getMisDatos();
            if (datosMisDatos) {
              perfil = { ...perfil, ...datosMisDatos };
            }
          } catch {
            // ignorar fallo de /usuarios/me
          }
        }
        setUsuario(perfil);
      } catch {
        // En caso de retardo
      }
    }
    return res;
  };

  const logout = () => {
    setToken(null);
    setUsuario(null);
    localStorage.removeItem('token');
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        usuario,
        cargandoAuth,
        login,
        logout,
        authHeaders,
        estaAutenticado: Boolean(token),
        esAdmin: !!(usuario?.rol === 'admin' || usuario?.is_admin === true || usuario?.es_admin === true),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe ser utilizado dentro de un AuthProvider');
  }
  return context;
}

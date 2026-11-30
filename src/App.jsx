import React from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CarritoProvider } from './context/CarritoContext';
import { ThemeProvider } from './context/ThemeContext';

// Componentes Estructurales
import Header from './components/Header';
import Footer from './components/Footer';
import RutaProtegida from './components/RutaProtegida';

// Páginas
import Catalogo from './pages/Catalogo';
import DetalleProducto from './pages/DetalleProducto';
import Carrito from './pages/Carrito';
import Login from './pages/Login';
import Registro from './pages/Registro';
import MisPedidos from './pages/MisPedidos';
import Arrepentimiento from './pages/Arrepentimiento';
import MisDatos from './pages/MisDatos';

function NotificationBanner() {
  const location = useLocation();
  const mensaje = location.state?.mensaje;

  if (!mensaje) return null;

  return (
    <div className="bg-emerald-600 text-white px-4 py-3 text-center text-sm font-semibold shadow-inner animate-in slide-in-from-top duration-300">
      <div className="max-w-7xl mx-auto flex items-center justify-center gap-2">
        <span>{mensaje}</span>
      </div>
    </div>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CarritoProvider>
          <BrowserRouter>
            <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 font-sans antialiased selection:bg-blue-600 selection:text-white">
              {/* Encabezado Principal */}
              <Header />

              {/* Banner de Notificaciones de Redirección */}
              <NotificationBanner />

              {/* Contenido Principal con Rutas Definidas (FASE 4) */}
              <main className="flex-1">
                <Routes>
                  {/* Catálogo Principal */}
                  <Route path="/" element={<Catalogo />} />

                  {/* Ficha de Detalle de Producto */}
                  <Route path="/producto/:id" element={<DetalleProducto />} />

                  {/* Carrito de Compras */}
                  <Route path="/carrito" element={<Carrito />} />

                  {/* Autenticación */}
                  <Route path="/login" element={<Login />} />
                  <Route path="/registro" element={<Registro />} />

                  {/* Historial de Compras (Ruta Protegida) */}
                  <Route
                    path="/mis-pedidos"
                    element={
                      <RutaProtegida>
                        <MisPedidos />
                      </RutaProtegida>
                    }
                  />

                  {/* Información Legal de Revocación (Pública) */}
                  <Route path="/arrepentimiento" element={<Arrepentimiento />} />

                  {/* Panel de Datos Personales y Baja (Ruta Protegida) */}
                  <Route
                    path="/mis-datos"
                    element={
                      <RutaProtegida>
                        <MisDatos />
                      </RutaProtegida>
                    }
                  />

                  {/* Ruta 404 / Fallback */}
                  <Route
                    path="*"
                    element={
                      <div className="max-w-md mx-auto py-24 text-center px-4">
                        <h1 className="text-4xl font-extrabold text-slate-900">404</h1>
                        <p className="mt-2 text-sm text-slate-500">
                          La página solicitada no existe.
                        </p>
                      </div>
                    }
                  />
                </Routes>
              </main>

              {/* Pie de Página con Enlace de Arrepentimiento Público */}
              <Footer />
            </div>
          </BrowserRouter>
        </CarritoProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;

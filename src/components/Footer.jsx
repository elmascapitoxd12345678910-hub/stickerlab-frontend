import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Undo2, Scale } from 'lucide-react';
import SelectorTema from './SelectorTema';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          {/* Columna 1: Marca y Propósito */}
          <div className="space-y-4 md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl theme-bg-primary flex items-center justify-center text-white text-base shadow-sm">
                🏷️
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">StickerLab 🏷️</span>
                <p className="text-[11px] text-slate-400 font-semibold">Estampas y Vinilos de Alta Calidad</p>
              </div>
            </div>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              El laboratorio líder en calcomanías, estampas y stickers de vinilo premium a prueba de agua y rayos UV.
              Diseños únicos, fabricación artesanal y cumplimiento estricto de la normativa de defensa del consumidor.
            </p>
            <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                Vinilos 100% Resistentes
              </span>
              <span className="flex items-center gap-1.5">
                <Scale className="w-4 h-4 text-blue-400" />
                Defensa del Consumidor
              </span>
            </div>
          </div>

          {/* Columna 2: Navegación Rápida */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-200 mb-3">
              Navegación
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/" className="text-slate-400 hover:text-white transition-colors">
                  Catálogo Principal
                </Link>
              </li>
              <li>
                <Link to="/carrito" className="text-slate-400 hover:text-white transition-colors">
                  Mi Carrito
                </Link>
              </li>
              <li>
                <Link to="/mis-pedidos" className="text-slate-400 hover:text-white transition-colors">
                  Historial de Pedidos
                </Link>
              </li>
              <li>
                <Link to="/mis-datos" className="text-slate-400 hover:text-white transition-colors">
                  Gestión de Datos (Ley 25.326)
                </Link>
              </li>
            </ul>
          </div>

          {/* Columna 3: Derechos del Consumidor y Botón de Arrepentimiento */}
          <div className="bg-slate-800/60 p-4 rounded-2xl border border-slate-700/60">
            <div className="flex items-center gap-2 text-amber-400 mb-2">
              <Undo2 className="w-4 h-4" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">
                Defensa del Consumidor
              </h3>
            </div>
            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              Conforme a la Ley 24.240 y Disposición 954/2025, tenés derecho a revocar la aceptación del producto dentro de los 10 días corridos contados a partir de la fecha en que se entregue el bien o se celebre el contrato.
            </p>
            {/* ENLACE EXACTO OBLIGATORIO Y ACCESIBLE PÚBLICAMENTE */}
            <Link
              to="/arrepentimiento"
              className="inline-flex items-center justify-center gap-2 w-full px-3.5 py-2.5 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 hover:text-amber-300 font-semibold text-xs border border-amber-500/30 transition-all text-center shadow-xs"
              id="enlace-arrepentimiento"
            >
              <Undo2 className="w-3.5 h-3.5" />
              <span>Botón de arrepentimiento</span>
            </Link>
          </div>
        </div>

        {/* Barra Inferior y Selector de Tema */}
        <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-col sm:flex-row items-center gap-4">
            <p>© {new Date().getFullYear()} StickerLab. Todos los derechos reservados.</p>
            <SelectorTema variant="inline" />
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <Link to="/arrepentimiento" className="hover:text-slate-300 transition-colors">
              Botón de arrepentimiento
            </Link>
            <Link to="/mis-datos" className="hover:text-slate-300 transition-colors">
              Protección de Datos Personales (Ley 25.326)
            </Link>
            <span>Disp. 954/2025</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

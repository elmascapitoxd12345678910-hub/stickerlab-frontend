import React, { useState, useRef, useEffect } from 'react';
import { useTheme } from '../context/ThemeContext';
import { Palette, Check, Sparkles } from 'lucide-react';

export default function SelectorTema({ variant = 'dropdown', className = '' }) {
  const { tema, cambiarTema, configTema, TEMAS } = useTheme();
  const [abierto, setAbierto] = useState(false);
  const dropdownRef = useRef(null);

  // Cerrar al hacer clic fuera
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setAbierto(false);
      }
    }
    if (abierto) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [abierto]);

  const listaTemas = Object.values(TEMAS);

  if (variant === 'inline') {
    return (
      <div className={`flex flex-wrap items-center gap-2 ${className}`}>
        <span className="text-xs font-medium text-slate-400 flex items-center gap-1.5 mr-1">
          <Palette className="w-3.5 h-3.5" />
          <span>Tema:</span>
        </span>
        {listaTemas.map((t) => {
          const activo = t.id === tema;
          return (
            <button
              key={t.id}
              onClick={() => cambiarTema(t.id)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 border ${
                activo
                  ? 'bg-white/10 text-white border-white/40 shadow-xs scale-105'
                  : 'bg-transparent text-slate-400 hover:text-slate-200 border-slate-700/60 hover:border-slate-600'
              }`}
              title={`Activar tema ${t.nombre}`}
              aria-label={`Tema ${t.nombre}`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shadow-xs"
                style={{ backgroundColor: t.colorHex }}
              />
              <span>{t.nombre.split(' ')[0]}</span>
              {activo && <Check className="w-3 h-3 text-white" />}
            </button>
          );
        })}
      </div>
    );
  }

  // Variant "dropdown"
  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setAbierto(!abierto)}
        className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200/80 border border-slate-200 shadow-2xs transition-all active:scale-95"
        title="Personalizar color del tema"
        aria-haspopup="true"
        aria-expanded={abierto}
        id="boton-personalizar-tema"
      >
        <Palette className="w-3.5 h-3.5 theme-text-primary" />
        <span className="hidden sm:inline text-slate-600">Tema:</span>
        <span className="flex items-center gap-1.5">
          <span
            className="w-2.5 h-2.5 rounded-full ring-2 ring-white shadow-xs inline-block"
            style={{ backgroundColor: configTema.colorHex }}
          />
          <span className="font-bold text-slate-800">
            {configTema.nombre.split(' ')[0]}
          </span>
        </span>
      </button>

      {abierto && (
        <div className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl bg-white p-3 shadow-xl border border-slate-200/80 ring-1 ring-black/5 z-50 animate-in fade-in zoom-in-95 duration-150">
          <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 px-1">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 theme-text-primary" />
              <span className="text-xs font-bold text-slate-900">Personalizar Tema</span>
            </div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Paleta
            </span>
          </div>

          <div className="space-y-1">
            {listaTemas.map((t) => {
              const activo = t.id === tema;
              return (
                <button
                  key={t.id}
                  onClick={() => {
                    cambiarTema(t.id);
                    setAbierto(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold transition-all ${
                    activo
                      ? 'bg-slate-100 text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-4 h-4 rounded-full shadow-xs ring-2 ring-white"
                      style={{ backgroundColor: t.colorHex }}
                    />
                    <div className="text-left">
                      <p className="leading-tight text-slate-800">{t.nombre}</p>
                      <p className="text-[10px] text-slate-400 font-normal">{t.colorHex}</p>
                    </div>
                  </div>
                  {activo && (
                    <span className="flex items-center justify-center w-5 h-5 rounded-full theme-bg-primary text-white shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

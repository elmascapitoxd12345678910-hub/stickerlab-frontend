import React, { createContext, useContext, useState, useEffect } from 'react';

export const TEMAS = {
  azul: {
    id: 'azul',
    nombre: 'Azul Océano',
    colorHex: '#2563eb',
    hoverHex: '#1d4ed8',
    lightHex: '#eff6ff',
    borderHex: '#bfdbfe',
    shadowRgba: 'rgba(37, 99, 235, 0.25)',
    bgClass: 'bg-blue-600',
    bgHoverClass: 'hover:bg-blue-700',
    textClass: 'text-blue-600',
    borderClass: 'border-blue-500',
    lightBgClass: 'bg-blue-50',
    lightTextClass: 'text-blue-700',
    ringClass: 'focus:ring-blue-500/20 focus:border-blue-500',
  },
  violeta: {
    id: 'violeta',
    nombre: 'Violeta Amatista',
    colorHex: '#7c3aed',
    hoverHex: '#6d28d9',
    lightHex: '#f5f3ff',
    borderHex: '#ddd6fe',
    shadowRgba: 'rgba(124, 58, 237, 0.25)',
    bgClass: 'bg-violet-600',
    bgHoverClass: 'hover:bg-violet-700',
    textClass: 'text-violet-600',
    borderClass: 'border-violet-500',
    lightBgClass: 'bg-violet-50',
    lightTextClass: 'text-violet-700',
    ringClass: 'focus:ring-violet-500/20 focus:border-violet-500',
  },
  esmeralda: {
    id: 'esmeralda',
    nombre: 'Esmeralda',
    colorHex: '#059669',
    hoverHex: '#047857',
    lightHex: '#ecfdf5',
    borderHex: '#a7f3d0',
    shadowRgba: 'rgba(5, 150, 105, 0.25)',
    bgClass: 'bg-emerald-600',
    bgHoverClass: 'hover:bg-emerald-700',
    textClass: 'text-emerald-600',
    borderClass: 'border-emerald-500',
    lightBgClass: 'bg-emerald-50',
    lightTextClass: 'text-emerald-700',
    ringClass: 'focus:ring-emerald-500/20 focus:border-emerald-500',
  },
  rojo: {
    id: 'rojo',
    nombre: 'Rojo Carmesí',
    colorHex: '#e11d48',
    hoverHex: '#be123c',
    lightHex: '#fff1f2',
    borderHex: '#fecdd3',
    shadowRgba: 'rgba(225, 29, 72, 0.25)',
    bgClass: 'bg-rose-600',
    bgHoverClass: 'hover:bg-rose-700',
    textClass: 'text-rose-600',
    borderClass: 'border-rose-500',
    lightBgClass: 'bg-rose-50',
    lightTextClass: 'text-rose-700',
    ringClass: 'focus:ring-rose-500/20 focus:border-rose-500',
  },
};

const ThemeContext = createContext();

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState(() => {
    try {
      const guardado = localStorage.getItem('tienda_tema');
      return guardado && TEMAS[guardado] ? guardado : 'azul';
    } catch {
      return 'azul';
    }
  });

  const aplicarTema = (themeId) => {
    const config = TEMAS[themeId] || TEMAS.azul;
    const root = document.documentElement;

    root.setAttribute('data-theme', config.id);
    root.style.setProperty('--color-primary', config.colorHex);
    root.style.setProperty('--color-primary-hover', config.hoverHex);
    root.style.setProperty('--color-primary-light', config.lightHex);
    root.style.setProperty('--color-primary-border', config.borderHex);
    root.style.setProperty('--color-primary-shadow', config.shadowRgba);
  };

  useEffect(() => {
    aplicarTema(tema);
    try {
      localStorage.setItem('tienda_tema', tema);
    } catch (e) {
      console.warn('No se pudo guardar la preferencia de tema en localStorage', e);
    }
  }, [tema]);

  const cambiarTema = (nuevoTema) => {
    if (TEMAS[nuevoTema]) {
      setTema(nuevoTema);
    }
  };

  return (
    <ThemeContext.Provider
      value={{
        tema,
        cambiarTema,
        configTema: TEMAS[tema] || TEMAS.azul,
        TEMAS,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme debe ser utilizado dentro de un ThemeProvider');
  }
  return context;
}

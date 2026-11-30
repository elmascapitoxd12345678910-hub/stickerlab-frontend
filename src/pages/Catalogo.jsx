import React, { useState, useEffect, useCallback } from 'react';
import { getProductos, eliminarProducto } from '../services/api';
import ProductCard from '../components/ProductCard';
import ModalEditarProducto from '../components/ModalEditarProducto';
import ModalCrearProducto from '../components/ModalCrearProducto';
import ModalEliminarProducto from '../components/ModalEliminarProducto';
import { useAuth } from '../context/AuthContext';
import {
  Search,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Plus,
  CheckCircle2,
  X,
} from 'lucide-react';

const CATEGORIAS = [
  { id: 'todos', label: 'Todos', icono: '✨' },
  { id: 'anime', label: 'Anime', icono: '⚡' },
  { id: 'musica', label: 'Música', icono: '🎵' },
  { id: 'argentina', label: 'Argentina', icono: '🇦🇷' },
  { id: 'gaming', label: 'Gaming', icono: '🎮' },
];

export default function Catalogo() {
  const { esAdmin, usuario } = useAuth();
  const esUsuarioAdmin =
    esAdmin || usuario?.is_admin === true || usuario?.es_admin === true || usuario?.rol === 'admin';

  const [productos, setProductos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [busqueda, setBusqueda] = useState('');
  const [categoriaActiva, setCategoriaActiva] = useState('todos');
  const [totalItems, setTotalItems] = useState(null);

  // Modales
  const [productoAEditar, setProductoAEditar] = useState(null);
  const [modalCrearAbierto, setModalCrearAbierto] = useState(false);
  const [productoAEliminar, setProductoAEliminar] = useState(null);
  const [eliminandoProducto, setEliminandoProducto] = useState(false);
  const [errorEliminar, setErrorEliminar] = useState(null);

  // Notificación de éxito
  const [mensajeExito, setMensajeExito] = useState(null);
  const LIMIT = 12;

  const cargarProductos = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const res = await getProductos({
        page,
        limit: LIMIT,
        nombre: busqueda,
      });

      if (Array.isArray(res)) {
        setProductos(res);
        setTotalItems(null);
      } else if (res && typeof res === 'object') {
        const items = res.items || res.productos || res.data || [];
        setProductos(items);
        if (typeof res.total === 'number') {
          setTotalItems(res.total);
        } else {
          setTotalItems(null);
        }
      } else {
        setProductos([]);
      }
    } catch (err) {
      console.error('Error al cargar catálogo:', err);
      setError(
        err.message ||
        'No pudimos conectar con el servidor. Por favor, verifica que el backend esté en ejecución e inténtalo nuevamente.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [page, busqueda]);

  useEffect(() => {
    cargarProductos();
  }, [cargarProductos]);

  // Auto-desvanecer mensaje de éxito luego de 5 segundos
  useEffect(() => {
    if (mensajeExito) {
      const timer = setTimeout(() => {
        setMensajeExito(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [mensajeExito]);

  const handleBuscar = (e) => {
    setPage(0);
    setBusqueda(e.target.value);
  };

  const handleGuardarEdicion = (productoActualizado) => {
    const targetId = productoActualizado.id ?? productoActualizado.producto_id;
    setProductos((prev) =>
      prev.map((p) => {
        const pId = p.id ?? p.producto_id;
        if (pId === targetId) {
          return {
            ...p,
            ...productoActualizado,
          };
        }
        return p;
      })
    );
  };

  const handleProductoCreado = async (nuevoProducto) => {
    setMensajeExito('Producto creado correctamente en StickerLab');

    if (nuevoProducto) {
      const nuevoId = nuevoProducto.id ?? nuevoProducto.producto_id;
      setProductos((prev) => [
        nuevoProducto,
        ...prev.filter((p) => (p.id ?? p.producto_id) !== nuevoId),
      ]);
    }

    try {
      const res = await getProductos({
        page: 0,
        limit: LIMIT,
        nombre: '',
      });
      if (Array.isArray(res)) {
        setProductos(res);
        setTotalItems(null);
      } else if (res && typeof res === 'object') {
        const items = res.items || res.productos || res.data || [];
        setProductos(items);
        if (typeof res.total === 'number') {
          setTotalItems(res.total);
        }
      }
      setPage(0);
      setBusqueda('');
    } catch (err) {
      console.error('Error al sincronizar catálogo con backend:', err);
    }
  };

  // Función para confirmar la eliminación de un sticker
  const handleConfirmarEliminar = async (id) => {
    setEliminandoProducto(true);
    setErrorEliminar(null);
    try {
      await eliminarProducto(id);
      // Actualizar estado en React inmediatamente
      setProductos((prev) => prev.filter((p) => (p.id ?? p.producto_id) !== id));
      setProductoAEliminar(null);
      setMensajeExito('Sticker eliminado correctamente del catálogo');
    } catch (err) {
      console.error('Error al eliminar producto:', err);
      setErrorEliminar(err.message || 'No se pudo eliminar el sticker del catálogo.');
    } finally {
      setEliminandoProducto(false);
    }
  };

  // Lógica de coincidencia por categoría
  const coincideCategoria = (producto, catId) => {
    if (catId === 'todos') return true;
    const catProd = (producto.categoria || '').toLowerCase();
    const nombre = (producto.nombre || '').toLowerCase();
    const desc = (producto.descripcion || '').toLowerCase();
    const texto = `${catProd} ${nombre} ${desc}`;

    switch (catId) {
      case 'anime':
        return [
          'anime', 'manga', 'otaku', 'goku', 'dragon ball', 'naruto', 'one piece',
          'pokemon', 'demon slayer', 'shingeki', 'titan', 'jujutsu', 'sakura', 'kawaii'
        ].some((palabra) => texto.includes(palabra));

      case 'musica':
        return [
          'música', 'musica', 'milo j', 'duki', 'bzrp', 'bizarrap', 'rock', 'banda',
          'cancion', 'álbum', 'album', 'cantante', 'trap', 'charly', 'spinetta', 'beatles',
          'guitarra', 'sound', 'audio', 'portada 111'
        ].some((palabra) => texto.includes(palabra));

      case 'argentina':
        return [
          'argentina', 'selección', 'seleccion', 'campeón', 'campeon', '3 estrellas',
          'tres estrellas', 'messi', 'maradona', 'scaloneta', 'mate', 'asado', 'patria',
          'sol de mayo', 'celeste'
        ].some((palabra) => texto.includes(palabra));

      case 'gaming':
        return [
          'gaming', 'gamer', 'juego', 'game', 'playstation', 'ps5', 'xbox', 'nintendo',
          'mario', 'zelda', 'minecraft', 'fortnite', 'pc', 'steam', 'rgb', 'mouse', 'teclado'
        ].some((palabra) => texto.includes(palabra));

      default:
        return true;
    }
  };

  const productosFiltrados = productos.filter((p) => coincideCategoria(p, categoriaActiva));

  const contarPorCategoria = (catId) => {
    return productos.filter((p) => coincideCategoria(p, catId)).length;
  };

  const puedeAvanzar =
    totalItems !== null
      ? (page + 1) * LIMIT < totalItems
      : productos.length === LIMIT;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Banner de Notificación de Éxito */}
      {mensajeExito && (
        <div
          className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-between text-emerald-800 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300"
          role="status"
          aria-live="polite"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-sm text-emerald-900">{mensajeExito}</p>
              <p className="text-xs text-emerald-700">
                El catálogo de StickerLab se ha actualizado en pantalla.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setMensajeExito(null)}
            className="p-1.5 text-emerald-600 hover:text-emerald-800 hover:bg-emerald-100 rounded-lg transition-colors"
            aria-label="Cerrar notificación"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Encabezado Principal y Acciones */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">🏷️</span>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Catálogo <span className="theme-text-primary">StickerLab</span>
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-500 font-medium">
            Estampas y vinilos de alta calidad. Resistentes al agua, sol y rayaduras.
          </p>
        </div>

        {/* Acciones: Buscador Dinámico y Botón Añadir Producto (Admin) */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Buscador Dinámico */}
          <div className="relative w-full sm:w-72 md:w-80">
            <input
              type="text"
              value={busqueda}
              onChange={handleBuscar}
              placeholder="Buscar stickers por nombre..."
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-white border border-slate-200 rounded-xl shadow-2xs theme-focus-ring focus:outline-hidden text-slate-900 placeholder-slate-400 transition-all"
              aria-label="Buscar productos por nombre"
            />
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
            {busqueda && (
              <button
                onClick={() => {
                  setBusqueda('');
                  setPage(0);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 font-medium"
              >
                Limpiar
              </button>
            )}
          </div>

          {/* Botón "➕ Añadir Producto" (Exclusivo Administradores) */}
          {esUsuarioAdmin && (
            <button
              type="button"
              onClick={() => setModalCrearAbierto(true)}
              className="theme-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm hover:shadow-md active:scale-95 transition-all shrink-0 cursor-pointer"
              id="boton-anadir-producto"
            >
              <Plus className="w-4 h-4" />
              <span>➕ Nuevo Sticker</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Barra de Filtro por Categorías Populares (Píldoras) */}
      <div className="mt-6">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1 hidden sm:inline-block">
            Categorías:
          </span>
          {CATEGORIAS.map((cat) => {
            const activa = categoriaActiva === cat.id;
            const conteo = contarPorCategoria(cat.id);

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategoriaActiva(cat.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap transition-all duration-200 cursor-pointer shadow-2xs ${activa
                    ? 'theme-btn-primary shadow-sm scale-102 ring-2 ring-blue-500/20'
                    : 'bg-white hover:bg-slate-100 text-slate-700 border border-slate-200/90 hover:border-slate-300'
                  }`}
                id={`filtro-categoria-${cat.id}`}
              >
                <span>{cat.icono}</span>
                <span>{cat.label}</span>
                {cat.id !== 'todos' && conteo > 0 && (
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ml-0.5 ${activa ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
                      }`}
                  >
                    {conteo}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Contenido Principal con Manejo de Estados */}
      <div className="mt-8">
        {/* Estado de Carga (Spinner / Skeleton Grid) */}
        {isLoading && (
          <div className="space-y-6">
            <div className="flex items-center justify-center py-16">
              <div className="flex flex-col items-center gap-3">
                <div
                  className="w-10 h-10 border-4 border-t-transparent rounded-full animate-spin"
                  style={{ borderColor: 'var(--color-primary)', borderTopColor: 'transparent' }}
                />
                <p className="text-sm font-medium text-slate-500">
                  Cargando catálogo de StickerLab...
                </p>
              </div>
            </div>
            {/* Skeleton Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-2xl border border-slate-200 p-4 animate-pulse space-y-4"
                >
                  <div className="aspect-square bg-slate-200 rounded-xl"></div>
                  <div className="h-4 bg-slate-200 rounded w-3/4"></div>
                  <div className="h-6 bg-slate-200 rounded w-1/2"></div>
                  <div className="h-10 bg-slate-200 rounded"></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Estado de Error */}
        {!isLoading && error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-6 sm:p-8 text-center max-w-xl mx-auto my-12">
            <div className="w-12 h-12 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <AlertCircle className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-red-900 mb-2">
              Hubo un problema al cargar los stickers
            </h2>
            <p className="text-sm text-red-700 mb-6">{error}</p>
            <button
              onClick={() => {
                setPage(0);
                cargarProductos();
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-sm shadow-sm transition-all"
            >
              <RefreshCw className="w-4 h-4" />
              Reintentar conexión
            </button>
          </div>
        )}

        {/* Estado Vacío */}
        {!isLoading && !error && productosFiltrados.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-300 max-w-md mx-auto my-10 p-8 shadow-xs">
            <div className="w-16 h-16 bg-slate-100 text-slate-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              🏷️
            </div>
            <h2 className="text-lg font-bold text-slate-800 mb-1">
              No se encontraron stickers
            </h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">
              {categoriaActiva !== 'todos'
                ? `No hay stickers que coincidan con la categoría "${CATEGORIAS.find((c) => c.id === categoriaActiva)?.label}".`
                : busqueda
                  ? `No hay coincidencias para la búsqueda "${busqueda}". Probá con otro término.`
                  : 'Aún no hay productos registrados en el catálogo.'}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2">
              {categoriaActiva !== 'todos' && (
                <button
                  onClick={() => setCategoriaActiva('todos')}
                  className="px-4 py-2 text-xs sm:text-sm font-bold theme-btn-primary rounded-xl transition-all"
                >
                  Ver todos los stickers
                </button>
              )}
              {busqueda && (
                <button
                  onClick={() => {
                    setBusqueda('');
                    setPage(0);
                  }}
                  className="px-4 py-2 text-xs sm:text-sm font-semibold theme-text-primary theme-bg-light rounded-xl transition-colors"
                >
                  Limpiar búsqueda
                </button>
              )}
            </div>
          </div>
        )}

        {/* Grilla de Stickers / Productos */}
        {!isLoading && !error && productosFiltrados.length > 0 && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {productosFiltrados.map((producto) => (
                <ProductCard
                  key={producto.id ?? producto.producto_id}
                  producto={producto}
                  onEditar={esUsuarioAdmin ? (prod) => setProductoAEditar(prod) : undefined}
                  onEliminar={
                    esUsuarioAdmin
                      ? (prod) => {
                        setProductoAEliminar(prod);
                        setErrorEliminar(null);
                      }
                      : undefined
                  }
                />
              ))}
            </div>

            {/* Paginación */}
            <div className="mt-12 flex items-center justify-between border-t border-slate-200 pt-6">
              <div className="text-sm text-slate-500">
                Página <span className="font-semibold text-slate-800">{page + 1}</span>
                {totalItems !== null && (
                  <span>
                    {' '}
                    de{' '}
                    <span className="font-semibold text-slate-800">
                      {Math.ceil(totalItems / LIMIT) || 1}
                    </span>{' '}
                    ({totalItems} productos en total)
                  </span>
                )}
                {categoriaActiva !== 'todos' && (
                  <span className="ml-2 px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-xs font-semibold">
                    Filtrado por: {CATEGORIAS.find((c) => c.id === categoriaActiva)?.label} (
                    {productosFiltrados.length})
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  disabled={page === 0}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-all"
                  aria-label="Página anterior"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Anterior
                </button>

                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!puedeAvanzar}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-xl border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed shadow-2xs transition-all"
                  aria-label="Página siguiente"
                >
                  Siguiente
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Modal de Edición de Producto (Admin / Edición) */}
      <ModalEditarProducto
        producto={productoAEditar}
        isOpen={Boolean(productoAEditar)}
        onClose={() => setProductoAEditar(null)}
        onGuardar={handleGuardarEdicion}
      />

      {/* Modal de Creación de Producto (Exclusivo Administradores) */}
      <ModalCrearProducto
        isOpen={modalCrearAbierto}
        onClose={() => setModalCrearAbierto(false)}
        onProductoCreado={handleProductoCreado}
      />

      {/* Modal de Eliminación de Producto (Exclusivo Administradores) */}
      <ModalEliminarProducto
        producto={productoAEliminar}
        isOpen={Boolean(productoAEliminar)}
        onClose={() => {
          if (!eliminandoProducto) {
            setProductoAEliminar(null);
            setErrorEliminar(null);
          }
        }}
        onConfirmar={handleConfirmarEliminar}
        eliminando={eliminandoProducto}
        error={errorEliminar}
      />
    </div>
  );
}

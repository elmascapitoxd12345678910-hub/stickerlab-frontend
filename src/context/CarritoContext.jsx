import React, { createContext, useContext, useState, useEffect } from 'react';

const CarritoContext = createContext();

export function CarritoProvider({ children }) {
  // Inicialización segura con try/catch para evitar fallos si el JSON está corrupto
  const [items, setItems] = useState(() => {
    try {
      const guardado = localStorage.getItem('carrito');
      if (guardado) {
        const parsed = JSON.parse(guardado);
        return Array.isArray(parsed) ? parsed : [];
      }
    } catch (e) {
      console.error('Error al parsear carrito de localStorage:', e);
      localStorage.removeItem('carrito');
    }
    return [];
  });

  // Sincronizar con localStorage
  useEffect(() => {
    try {
      localStorage.setItem('carrito', JSON.stringify(items));
    } catch (e) {
      console.error('Error al guardar carrito en localStorage:', e);
    }
  }, [items]);

  // Agregar producto (suma cantidad si ya existe)
  const agregar = (producto, cantidad = 1) => {
    const cant = Math.max(1, Number(cantidad) || 1);
    setItems((prevItems) => {
      const prodId = producto.id ?? producto.producto_id;
      const index = prevItems.findIndex(
        (i) => (i.id ?? i.producto_id) === prodId
      );

      if (index !== -1) {
        const nuevo = [...prevItems];
        nuevo[index] = {
          ...nuevo[index],
          cantidad: nuevo[index].cantidad + cant,
        };
        return nuevo;
      }

      return [
        ...prevItems,
        {
          producto_id: prodId,
          id: prodId,
          nombre: producto.nombre,
          precio_final: producto.precio_final ?? producto.precio,
          imagen_url: producto.imagen_url,
          cantidad: cant,
          garantia_meses: producto.garantia_meses,
          cuotas_cantidad: producto.cuotas_cantidad,
          cuotas_valor: producto.cuotas_valor,
        },
      ];
    });
  };

  // Quitar producto por ID
  const quitar = (producto_id) => {
    setItems((prev) =>
      prev.filter((i) => (i.producto_id ?? i.id) !== producto_id)
    );
  };

  // Actualizar cantidad específica
  const actualizarCantidad = (producto_id, cantidad) => {
    const cant = Number(cantidad);
    if (cant <= 0) {
      quitar(producto_id);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        (i.producto_id ?? i.id) === producto_id
          ? { ...i, cantidad: cant }
          : i
      )
    );
  };

  // Vaciar carrito
  const vaciar = () => {
    setItems([]);
    try {
      localStorage.removeItem('carrito');
    } catch {
      // Ignorar errores
    }
  };

  // Total acumulado mediante reduce
  const total = items.reduce((acc, item) => {
    const precio = Number(item.precio_final ?? item.precio ?? 0);
    return acc + precio * item.cantidad;
  }, 0);

  // Cantidad total de artículos
  const cantidadTotal = items.reduce((acc, item) => acc + item.cantidad, 0);

  return (
    <CarritoContext.Provider
      value={{
        items,
        total,
        cantidadTotal,
        agregar,
        quitar,
        actualizarCantidad,
        vaciar,
      }}
    >
      {children}
    </CarritoContext.Provider>
  );
}

export function useCarrito() {
  const context = useContext(CarritoContext);
  if (!context) {
    throw new Error('useCarrito debe ser utilizado dentro de un CarritoProvider');
  }
  return context;
}

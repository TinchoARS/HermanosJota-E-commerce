import { act, renderHook } from '@testing-library/react';
import { CarritoProvider, useCarrito } from './CarritoContext';

const mesa = { _id: 'm1', nombre: 'Mesa Pampa', precio: 1000, stock: 2 };
const silla = { _id: 's1', nombre: 'Silla Córdoba', precio: 250, stock: 5 };
const productos = [mesa, silla];

const conProvider = ({ children }) => <CarritoProvider productos={productos}>{children}</CarritoProvider>;

const renderizar = () => renderHook(() => useCarrito(), { wrapper: conProvider });

describe('CarritoContext', () => {
  test('agregar suma unidades, la cantidad y el total', () => {
    const { result } = renderizar();

    act(() => result.current.agregarAlCarrito(mesa));
    act(() => result.current.agregarAlCarrito(silla, 2));

    expect(result.current.cantidadEnCarrito('m1')).toBe(1);
    expect(result.current.cantidadEnCarrito('s1')).toBe(2);
    expect(result.current.cantidad).toBe(3);
    expect(result.current.total).toBe(1500);
  });

  test('no deja agregar más que el stock', () => {
    const { result } = renderizar();

    act(() => result.current.agregarAlCarrito(mesa));
    act(() => result.current.agregarAlCarrito(mesa));
    act(() => result.current.agregarAlCarrito(mesa));
    act(() => result.current.agregarAlCarrito(mesa, 10));

    expect(result.current.cantidadEnCarrito('m1')).toBe(2);
  });

  test('cambiar la cantidad respeta el stock y en 0 quita el producto', () => {
    const { result } = renderizar();

    act(() => result.current.agregarAlCarrito(mesa));
    act(() => result.current.cambiarCantidad('m1', 5));
    expect(result.current.cantidadEnCarrito('m1')).toBe(2);

    act(() => result.current.cambiarCantidad('m1', -2));
    expect(result.current.cantidadEnCarrito('m1')).toBe(0);
    expect(result.current.items).toHaveLength(0);
  });

  test('quitar y vaciar dejan el carrito sin ese producto', () => {
    const { result } = renderizar();

    act(() => result.current.agregarAlCarrito(mesa));
    act(() => result.current.agregarAlCarrito(silla));
    act(() => result.current.quitarDelCarrito('m1'));
    expect(result.current.items.map((item) => item._id)).toEqual(['s1']);

    act(() => result.current.vaciarCarrito());
    expect(result.current.cantidad).toBe(0);
  });

  test('se guarda en localStorage y sobrevive a una recarga', () => {
    const { result, unmount } = renderizar();
    act(() => result.current.agregarAlCarrito(silla, 3));
    unmount();

    const { result: recargado } = renderizar();

    expect(recargado.current.cantidadEnCarrito('s1')).toBe(3);
  });

  test('useCarrito fuera del CarritoProvider tira un error', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useCarrito())).toThrow('useCarrito debe utilizarse dentro de un CarritoProvider');

    console.error.mockRestore();
  });
});

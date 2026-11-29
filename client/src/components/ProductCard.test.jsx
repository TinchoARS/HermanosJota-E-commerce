import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ProductCard from './ProductCard';

const producto = { _id: 'p1', nombre: 'Silla Córdoba', precio: 85000, stock: 3, imagenUrl: 'sillas.webp' };

const renderizar = (props = {}) =>
  render(
    <MemoryRouter>
      <ProductCard producto={producto} onAgregar={jest.fn()} {...props} />
    </MemoryRouter>
  );

describe('ProductCard', () => {
  test('muestra el nombre, el precio y el stock', () => {
    renderizar();

    expect(screen.getByRole('heading', { name: 'Silla Córdoba' })).toBeInTheDocument();
    expect(screen.getByText(/85\.000/)).toBeInTheDocument();
    expect(screen.getByText('Stock disponible: 3')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Silla Córdoba' })).toBeInTheDocument();
  });

  test('"Agregar" llama a onAgregar con el producto', async () => {
    const onAgregar = jest.fn();
    renderizar({ onAgregar });

    await userEvent.click(screen.getByRole('button', { name: 'Agregar' }));

    expect(onAgregar).toHaveBeenCalledWith(producto);
  });

  test('deshabilita "Agregar" cuando el carrito ya tiene todo el stock', () => {
    renderizar({ enCarrito: 3 });

    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled();
    expect(screen.getByText('Ya tenés todo el stock en el carrito')).toBeInTheDocument();
  });

  test('deshabilita "Agregar" si no hay stock', () => {
    renderizar({ producto: { ...producto, stock: 0 } });

    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled();
    expect(screen.getByText('Sin stock')).toBeInTheDocument();
  });
});

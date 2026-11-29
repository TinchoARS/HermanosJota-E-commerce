import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import { perfilRequest } from '../services/api';
import ProtectedRoute from './ProtectedRoute';

jest.mock('../services/api', () => ({
  perfilRequest: jest.fn(),
  loginRequest: jest.fn(),
  registroRequest: jest.fn(),
}));

const renderizar = () =>
  render(
    <MemoryRouter initialEntries={['/mis-pedidos']}>
      <AuthProvider>
        <Routes>
          <Route element={<ProtectedRoute />}>
            <Route path="/mis-pedidos" element={<p>Mis pedidos</p>} />
          </Route>
          <Route path="/login" element={<p>Página de login</p>} />
        </Routes>
      </AuthProvider>
    </MemoryRouter>
  );

describe('ProtectedRoute', () => {
  beforeEach(() => {
    perfilRequest.mockReset();
  });

  test('sin sesión redirige a /login', () => {
    renderizar();

    expect(screen.getByText('Página de login')).toBeInTheDocument();
    expect(screen.queryByText('Mis pedidos')).not.toBeInTheDocument();
    expect(perfilRequest).not.toHaveBeenCalled();
  });

  test('con un token válido muestra la página', async () => {
    localStorage.setItem('token', 'token-valido');
    perfilRequest.mockResolvedValue({ usuario: { _id: 'u1', nombre: 'Ana', email: 'ana@example.com' } });

    renderizar();

    expect(screen.getByText('Verificando sesión...')).toBeInTheDocument();
    expect(await screen.findByText('Mis pedidos')).toBeInTheDocument();
  });

  test('con un token vencido borra la sesión y redirige a /login', async () => {
    localStorage.setItem('token', 'token-vencido');
    perfilRequest.mockRejectedValue(Object.assign(new Error('No autorizado'), { status: 401 }));

    renderizar();

    expect(await screen.findByText('Página de login')).toBeInTheDocument();
    expect(localStorage.getItem('token')).toBeNull();
  });
});

import { jest } from '@jest/globals';
import errorHandler from '../middlewares/errorHandler.js';
import Product from '../models/Product.js';

const respuestaFalsa = () => {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

const manejar = (error) => {
  const res = respuestaFalsa();
  errorHandler(error, {}, res, jest.fn());
  return { status: res.status.mock.calls[0][0], cuerpo: res.json.mock.calls[0][0] };
};

beforeAll(() => {
  jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterAll(() => {
  console.error.mockRestore();
});

describe('errorHandler', () => {
  test('ValidationError responde 400 con un detalle por campo', async () => {
    const error = await new Product({ precio: -5, stock: 1.5 }).validate().catch((e) => e);

    const { status, cuerpo } = manejar(error);

    expect(status).toBe(400);
    expect(cuerpo.error).toBe('Datos inválidos');
    expect(cuerpo.detalles).toEqual({
      nombre: 'El nombre es obligatorio',
      precio: 'El precio no puede ser negativo',
      stock: 'El stock tiene que ser un número entero',
    });
  });

  test('email duplicado (código 11000) responde 409', () => {
    const error = Object.assign(new Error('E11000 duplicate key error'), { code: 11000 });

    const { status, cuerpo } = manejar(error);

    expect(status).toBe(409);
    expect(cuerpo.detalles).toHaveProperty('email');
  });

  test('JSON mal formado responde 400', () => {
    const error = Object.assign(new SyntaxError('Unexpected token'), { type: 'entity.parse.failed', status: 400 });

    const { status, cuerpo } = manejar(error);

    expect(status).toBe(400);
    expect(cuerpo.error).toBe('JSON inválido');
  });

  test('un error inesperado responde 500 sin mostrar el mensaje interno', () => {
    const { status, cuerpo } = manejar(new Error('se cayó la base'));

    expect(status).toBe(500);
    expect(cuerpo).toEqual({ error: 'Error interno del servidor' });
  });
});

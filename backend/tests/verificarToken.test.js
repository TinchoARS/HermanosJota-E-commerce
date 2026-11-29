import { jest } from '@jest/globals';
import jwt from 'jsonwebtoken';
import verificarToken from '../middlewares/verificarToken.js';

const SECRETO = 'secreto-de-test';

const respuestaFalsa = () => {
  const res = {};
  res.status = jest.fn(() => res);
  res.json = jest.fn(() => res);
  return res;
};

const pedido = (authorization) => ({ headers: authorization ? { authorization } : {} });

beforeAll(() => {
  process.env.JWT_SECRET = SECRETO;
});

describe('verificarToken', () => {
  test('sin token responde 401', () => {
    const res = respuestaFalsa();
    const next = jest.fn();

    verificarToken(pedido(), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('sin el prefijo Bearer responde 401', () => {
    const res = respuestaFalsa();
    const next = jest.fn();

    verificarToken(pedido(jwt.sign({ id: 'abc' }, SECRETO)), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('con token inválido responde 401', () => {
    const res = respuestaFalsa();
    const next = jest.fn();

    verificarToken(pedido('Bearer token-invalido'), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('con token firmado con otro secreto responde 401', () => {
    const res = respuestaFalsa();
    const next = jest.fn();

    verificarToken(pedido(`Bearer ${jwt.sign({ id: 'abc' }, 'otro-secreto')}`), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('con token vencido responde 401', () => {
    const res = respuestaFalsa();
    const next = jest.fn();
    const vencido = jwt.sign({ id: 'abc', exp: Math.floor(Date.now() / 1000) - 60 }, SECRETO);

    verificarToken(pedido(`Bearer ${vencido}`), res, next);

    expect(res.status).toHaveBeenCalledWith(401);
    expect(next).not.toHaveBeenCalled();
  });

  test('con token válido guarda el id en req.usuario y sigue', () => {
    const req = pedido(`Bearer ${jwt.sign({ id: 'abc123' }, SECRETO)}`);
    const res = respuestaFalsa();
    const next = jest.fn();

    verificarToken(req, res, next);

    expect(next).toHaveBeenCalled();
    expect(req.usuario).toEqual({ id: 'abc123' });
    expect(res.status).not.toHaveBeenCalled();
  });
});

import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import AvisoCarrito from './AvisoCarrito';
import ScrollAlNavegar from './ScrollAlNavegar';
import useProductos from '../hooks/useProductos';
import { CarritoProvider, useCarrito } from '../context/CarritoContext';

const FILTROS_INICIALES = { busqueda: '', orden: 'destacados' };

const LayoutContenido = ({ catalogo }) => {
  const { aviso, ...accionesCarrito } = useCarrito();
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);

  return (
    <>
      <ScrollAlNavegar />

      <Navbar onRecargarCatalogo={catalogo.recargar} />

      <main>
        <Outlet context={{ ...catalogo, ...accionesCarrito, filtros, setFiltros }} />
      </main>

      <Footer />

      <AvisoCarrito aviso={aviso} />
    </>
  );
};

const Layout = () => {
  const catalogo = useProductos();

  return (
    <CarritoProvider productos={catalogo.productos}>
      <LayoutContenido catalogo={catalogo} />
    </CarritoProvider>
  );
};

export default Layout;
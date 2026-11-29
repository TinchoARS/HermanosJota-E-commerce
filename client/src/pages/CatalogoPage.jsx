import { useOutletContext } from 'react-router-dom';
import ProductList from '../components/ProductList';
import { useCarrito } from '../context/CarritoContext';

const CatalogoPage = () => {
  const { productos, loading, error, recargar, filtros, setFiltros } = useOutletContext();
  const { agregarAlCarrito, cantidadEnCarrito } = useCarrito();

  return (
    <ProductList
      productos={productos}
      loading={loading}
      error={error}
      onReintentar={recargar}
      onAgregar={agregarAlCarrito}
      cantidadEnCarrito={cantidadEnCarrito}
      filtros={filtros}
      onCambiarFiltros={setFiltros}
    />
  );
};

export default CatalogoPage;
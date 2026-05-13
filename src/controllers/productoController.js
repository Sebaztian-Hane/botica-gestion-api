import {
  listarProductos,
  buscarProductoPorId,
  insertarProducto,
  actualizarProductoPorId,
  eliminarProductoPorId
} from '../services/productoService.js';

/* ───────────────────────── OBTENER TODOS ───────────────────────── */
export const obtenerProductos = async (req, res) => {
  try {
    const productos = await listarProductos();
    res.json(productos);
  } catch (error) {
    console.error('Error al obtener productos:', error.message);
    res.status(500).json({ error: error.message });
  }
};

/* ───────────────────────── OBTENER UNO ───────────────────────── */
export const obtenerProducto = async (req, res) => {
  try {
    const producto = await buscarProductoPorId(req.params.id);
    res.json(producto);
  } catch (error) {
    res.status(404).json({
      error: 'Producto no encontrado'
    });
  }
};

/* ───────────────────────── CREAR ───────────────────────── */
export const crearProducto = async (req, res) => {
  try {
    const {
      codigo_barras,
      nombre_comercial,
      principio_activo,
      concentracion,
      laboratorio_id,
      categoria_id,
      presentacion_id,
      precio_compra,
      precio_venta,
      stock_minimo,
      stock_maximo
    } = req.body;

    const nuevoProducto = await insertarProducto({
      codigo_barras,
      nombre_comercial,
      principio_activo,
      concentracion,
      laboratorio_id,
      categoria_id,
      presentacion_id,
      precio_compra,
      precio_venta,
      stock_minimo,
      stock_maximo
    });

    res.status(201).json(nuevoProducto);

  } catch (error) {
    console.error('Error al crear producto:', error.message);
    res.status(500).json({ error: error.message });
  }
};

/* ───────────────────────── ACTUALIZAR ───────────────────────── */
export const actualizarProducto = async (req, res) => {
  try {
    const {
      codigo_barras,
      nombre_comercial,
      principio_activo,
      concentracion,
      laboratorio_id,
      categoria_id,
      presentacion_id,
      precio_compra,
      precio_venta,
      stock_minimo,
      stock_maximo,
      activo
    } = req.body;

    const productoActualizado = await actualizarProductoPorId(
      req.params.id,
      {
        codigo_barras,
        nombre_comercial,
        principio_activo,
        concentracion,
        laboratorio_id,
        categoria_id,
        presentacion_id,
        precio_compra,
        precio_venta,
        stock_minimo,
        stock_maximo,
        activo
      }
    );

    res.json(productoActualizado);

  } catch (error) {
    console.error('Error al actualizar producto:', error.message);
    res.status(500).json({ error: error.message });
  }
};

/* ───────────────────────── ELIMINAR ───────────────────────── */
export const eliminarProducto = async (req, res) => {
  try {
    await eliminarProductoPorId(req.params.id);

    res.json({
      mensaje: 'Producto eliminado correctamente'
    });

  } catch (error) {
    console.error('Error al eliminar producto:', error.message);
    res.status(500).json({ error: error.message });
  }
};
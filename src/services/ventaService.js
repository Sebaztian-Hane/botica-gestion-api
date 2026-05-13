import { supabase } from '../config/supabase.js';

export const obtenerSeriePorTipoComprobante = (tipoComprobante) => {
  const tipo = tipoComprobante;
  switch (tipo) {
    case 'FACTURA':
      return 'F001';

    case 'BOLETA':
      return 'B001';

    default:
      throw new Error('Tipo de comprobante aún no soportado');
  }
};

/* ───────────────────────── LISTAR VENTAS ───────────────────────── */
export const listarVentas = async () => {
  const { data, error } = await supabase
    .from('ventas')
    .select(`
      id,
      numero_ticket,
      tipo_comprobante,
      serie,
      correlativo,
      subtotal,
      igv,
      total,
      metodo_pago,
      created_at,
      clientes (
        id,
        nombres,
        apellidos,
        numero_documento
      ),
      detalle_venta (
        cantidad,
        precio_unitario,
        subtotal,
        productos (
          nombre_comercial
        )
      )
    `)
    .order('created_at', { ascending: false });

  if (error) throw error;

  return data;
};

/* ───────────────────────── GENERAR CORRELATIVO ───────────────────────── */
export const obtenerSiguienteCorrelativo = async (serie) => {
  const { data, error } = await supabase
    .from('ventas')
    .select('correlativo')
    .eq('serie', serie)
    .order('correlativo', { ascending: false })
    .limit(1);

  if (error) throw error;

  if (!data || data.length === 0) return 1;

  return data[0].correlativo + 1;
};

/* ───────────────────────── BUSCAR LOTES FEFO ───────────────────────── */
export const obtenerLotesDisponibles = async (productoId) => {
  const { data, error } = await supabase
    .from('lotes')
    .select('*')
    .eq('producto_id', productoId)
    .gt('stock_actual', 0)
    .eq('activo', true)
    .order('fecha_vencimiento', { ascending: true });

  if (error) throw error;

  return data;
};

/* ───────────────────────── REGISTRAR VENTA ───────────────────────── */
export const registrarVenta = async ({
  cliente_id,
  tipo_comprobante,
  metodo_pago,
  carrito
}) => {
  const serie = obtenerSeriePorTipoComprobante(tipo_comprobante);

  if (!serie) {
    throw new Error('Tipo de comprobante no válido');
  }
  const correlativo = await obtenerSiguienteCorrelativo(serie);

  const numero_ticket = `${serie}-${String(correlativo).padStart(8, '0')}`;

  let subtotal = 0;
  const detalleTemporal = [];

  for (const item of carrito) {
    const lotes = await obtenerLotesDisponibles(item.producto_id);

    let cantidadPendiente = item.cantidad;

    if (!lotes || lotes.length === 0) {
      throw new Error(`No hay stock para producto ${item.producto_id}`);
    }

    for (const lote of lotes) {
      if (cantidadPendiente <= 0) break;

      const cantidadTomada = Math.min(lote.stock_actual, cantidadPendiente);

      detalleTemporal.push({
        producto_id: item.producto_id,
        lote_id: lote.id,
        cantidad: cantidadTomada,
        precio_unitario: item.precio_unitario,
        subtotal: cantidadTomada * item.precio_unitario
      });

      cantidadPendiente -= cantidadTomada;
      subtotal += cantidadTomada * item.precio_unitario;
    }

    if (cantidadPendiente > 0) {
      throw new Error(`Stock insuficiente para producto ${item.producto_id}`);
    }
  }

  const igv = Number((subtotal * 0.18).toFixed(2));
  const total = Number((subtotal + igv).toFixed(2));

  /* ───────── CABECERA ───────── */
  const { data: ventaData, error: ventaError } = await supabase
    .from('ventas')
    .insert([{
      numero_ticket,
      tipo_comprobante,
      serie,
      correlativo,
      cliente_id,
      subtotal,
      igv,
      total,
      metodo_pago
    }])
    .select()
    .single();

  if (ventaError) throw ventaError;

  /* ───────── DETALLE + DESCUENTO DE STOCK ───────── */
  for (const detalle of detalleTemporal) {
    const { error: detalleError } = await supabase
      .from('detalle_venta')
      .insert([{
        venta_id: ventaData.id,
        producto_id: detalle.producto_id,
        lote_id: detalle.lote_id,
        cantidad: detalle.cantidad,
        precio_unitario: detalle.precio_unitario,
        subtotal: detalle.subtotal
      }]);

    if (detalleError) throw detalleError;

    const { data: loteActual } = await supabase
      .from('lotes')
      .select('stock_actual')
      .eq('id', detalle.lote_id)
      .single();

    const nuevoStock = loteActual.stock_actual - detalle.cantidad;

    const { error: updateError } = await supabase
      .from('lotes')
      .update({
        stock_actual: nuevoStock
      })
      .eq('id', detalle.lote_id);

    if (updateError) throw updateError;
  }

  return ventaData;
};

export const obtenerVentaParaComprobante = async (ventaId) => {

  const { data, error } = await supabase
    .from('ventas')
    .select(`
      *,
      clientes (
        id,
        nombres,
        apellidos,
        numero_documento,
        tipo_documento
      ),
      detalle_venta (
        cantidad,
        precio_unitario,
        subtotal,
        productos (
          id,
          nombre_comercial
        )
      )
    `)
    .eq('id', ventaId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('Venta no encontrada');

  return data;
};

export const obtenerEmpresaEmisora = async () => {
  const { data, error } = await supabase
    .from('empresas')
    .select('*')
    .eq('activa', true)
    .single();

  if (error) throw error;

  return data;
};
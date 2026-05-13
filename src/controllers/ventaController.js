import {
  listarVentas,
  registrarVenta,
  obtenerVentaParaComprobante,
  obtenerEmpresaEmisora
} from '../services/ventaService.js';
import { generarComprobanteJson } from '../utils/generarComprobanteJson.js';
import { enviarComprobanteApisunat } from '../services/apisunatService.js';
/* ───────────────────────── OBTENER VENTAS ───────────────────────── */
export const obtenerVentas = async (req, res) => {
  try {
    const ventas = await listarVentas();
    res.json(ventas);
  } catch (error) {
    console.error('Error al obtener ventas:', error.message);
    res.status(500).json({ error: error.message });
  }
};

/* ───────────────────────── PROCESAR VENTA ───────────────────────── */
export const procesarVenta = async (req, res) => {
  try {
    const {
      cliente_id,
      tipo_comprobante,
      metodo_pago,
      carrito
    } = req.body;

    /* 1. REGISTRAR VENTA */
    const venta = await registrarVenta({
      cliente_id,
      tipo_comprobante,
      metodo_pago,
      carrito
    });

    /* 2. OBTENER DATOS COMPLETOS */
    const ventaCompleta = await obtenerVentaParaComprobante(venta.id);
    const empresa = await obtenerEmpresaEmisora();

    /* 3. GENERAR JSON */
    const payload = generarComprobanteJson({
      empresa,
      venta: ventaCompleta
    });

    console.log("PAYLOAD APISUNAT:", JSON.stringify(payload, null, 2));

    /* 4. ENVIAR A APISUNAT */
    let respuestaApisunat = null;

    try {
      console.log("ENVIANDO A APISUNAT...");

      respuestaApisunat = await enviarComprobanteApisunat(payload);

      console.log("RESPUESTA APISUNAT:", respuestaApisunat);

    } catch (apiError) {
      console.error("ERROR APISUNAT:", apiError.message);
    }

    /* 5. RESPUESTA */
    res.status(201).json({
      mensaje: 'Venta registrada correctamente',
      venta,
      respuesta_apisunat: respuestaApisunat
    });

  } catch (error) {
    console.error('Error al procesar venta:', error.message);
    res.status(500).json({
      error: error.message
    });
  }
};
export const generarJsonComprobante = async (req, res) => {
  try {
    const ventaId = req.params.id;

    const venta = await obtenerVentaParaComprobante(ventaId);
    const empresa = await obtenerEmpresaEmisora();

    const payload = generarComprobanteJson({
      empresa,
      venta
    });

    res.json(payload);

  } catch (error) {
    console.error('Error al generar JSON:', error.message);
    res.status(500).json({
      error: error.message
    });
  }
};
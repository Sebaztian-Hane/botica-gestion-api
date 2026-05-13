import {
  consultarDni,
  consultarRuc
} from '../services/apiperuService.js';
import { buscarOCrearClientePorDocumento } from '../services/clienteService.js';

// Endpoint para SOLO consultar a API Perú (sin guardar)
export const consultarDocumentoCliente = async (req, res) => {
  try {
    const { tipo_documento, numero_documento } = req.body;

    let data;

    if (tipo_documento === 'DNI') {
      data = await consultarDni(numero_documento);
      return res.json({
        tipo_documento: 'DNI',
        numero_documento,
        nombres: data.nombres,
        apellido_paterno: data.apellido_paterno,
        apellido_materno: data.apellido_materno,
        nombre_completo: data.nombre_completo
      });
    }

    if (tipo_documento === 'RUC') {
      data = await consultarRuc(numero_documento);
      return res.json({
        tipo_documento: 'RUC',
        numero_documento,
        razon_social: data.nombre_o_razon_social,
        direccion: data.direccion_completa
      });
    }

    return res.status(400).json({
      error: 'Tipo de documento no válido'
    });

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};

// Nuevo endpoint para BUSCAR O CREAR cliente en BD
export const consultarClientePorDocumento = async (req, res) => {
  try {
    const { tipo_documento, numero_documento } = req.body;

    const cliente = await buscarOCrearClientePorDocumento({
      tipo_documento,
      numero_documento
    });

    return res.json(cliente);

  } catch (error) {
    return res.status(500).json({
      error: error.message
    });
  }
};
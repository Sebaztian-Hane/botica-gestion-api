import { supabaseAdmin } from '../config/supabase.js';
import {
  consultarDni,
  consultarRuc
} from './apiperuService.js';

export const buscarOCrearClientePorDocumento = async ({
  tipo_documento,
  numero_documento
}) => {
  const numero = String(numero_documento).trim();

  const { data: clienteExistente } = await supabaseAdmin
    .from('clientes')
    .select('*')
    .eq('tipo_documento', tipo_documento)
    .eq('numero_documento', numero)
    .maybeSingle();

  if (clienteExistente) {
    return clienteExistente;
  }

  if (tipo_documento === 'DNI') {
    const data = await consultarDni(numero);

    const payload = {
      tipo_documento: 'DNI',
      numero_documento: numero,
      nombres: data.nombres,
      apellidos: `${data.apellido_paterno} ${data.apellido_materno}`
    };

    const { data: nuevoCliente, error } = await supabaseAdmin
      .from('clientes')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;

    return nuevoCliente;
  }

  if (tipo_documento === 'RUC') {
    const data = await consultarRuc(numero);

    const payload = {
      tipo_documento: 'RUC',
      numero_documento: numero,
      razon_social: data.nombre_o_razon_social,
      direccion: data.direccion_completa,
      nombres: null,
      apellidos: null
    };

    const { data: nuevoCliente, error } = await supabaseAdmin
      .from('clientes')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;

    return nuevoCliente;
  }

  throw new Error('Tipo de documento no soportado');
};
import { supabase } from '../config/supabase.js';

export const guardarComprobantePendiente = async ({
  ventaId,
  fileName,
  payload
}) => {
  const { data, error } = await supabase
    .from('comprobantes_electronicos')
    .insert([{
      venta_id: ventaId,
      file_name: fileName,
      payload_json: payload,
      estado: 'PENDIENTE'
    }])
    .select()
    .single();

  if (error) throw error;

  return data;
};

export const actualizarComprobanteRespuesta = async ({
  ventaId,
  apiResponse,
  estado
}) => {
  const { error } = await supabase
    .from('comprobantes_electronicos')
    .update({
      api_response: apiResponse,
      estado,
      fecha_envio: new Date().toISOString()
    })
    .eq('venta_id', ventaId);

  if (error) throw error;
};
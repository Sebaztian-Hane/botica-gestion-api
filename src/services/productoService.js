import { supabase } from '../config/supabase.js';

/* ───────────────────────── LISTAR ───────────────────────── */
export const listarProductos = async () => {
  const { data, error } = await supabase
    .from('productos')
    .select(`
      id,
      codigo_barras,
      nombre_comercial,
      principio_activo,
      concentracion,
      precio_venta,
      activo,
      categorias ( nombre ),
      laboratorios ( nombre ),
      presentaciones ( nombre )
    `)
    .order('nombre_comercial', { ascending: true });

  if (error) throw error;

  return data;
};

/* ───────────────────────── OBTENER UNO ───────────────────────── */
export const buscarProductoPorId = async (id) => {
  const { data, error } = await supabase
    .from('productos')
    .select(`
      *,
      categorias ( nombre ),
      laboratorios ( nombre ),
      presentaciones ( nombre )
    `)
    .eq('id', id)
    .single();

  if (error) throw error;

  return data;
};

/* ───────────────────────── CREAR ───────────────────────── */
export const insertarProducto = async (producto) => {
  const { data, error } = await supabase
    .from('productos')
    .insert([producto])
    .select()
    .single();

  if (error) throw error;

  return data;
};

/* ───────────────────────── ACTUALIZAR ───────────────────────── */
export const actualizarProductoPorId = async (id, producto) => {
  const { data, error } = await supabase
    .from('productos')
    .update(producto)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  return data;
};

/* ───────────────────────── ELIMINAR ───────────────────────── */
export const eliminarProductoPorId = async (id) => {
  const { error } = await supabase
    .from('productos')
    .delete()
    .eq('id', id);

  if (error) throw error;
};
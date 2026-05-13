import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Validación más específica
if (!supabaseUrl) {
  console.error("Falta SUPABASE_URL en el archivo .env");
}

if (!supabaseAnonKey) {
  console.error("Falta SUPABASE_ANON_KEY en el archivo .env");
}

if (!supabaseServiceRoleKey) {
  console.error("Falta SUPABASE_SERVICE_ROLE_KEY en el archivo .env");
}

if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
  console.error("Faltan las credenciales de Supabase en el archivo .env");
  process.exit(1); // Detiene la aplicación si faltan credenciales
}

// Cliente normal con anon key (para operaciones de usuarios)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Cliente admin con service role key (para operaciones del servidor)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRoleKey);
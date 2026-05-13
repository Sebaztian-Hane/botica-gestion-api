const APIPERU_URL = process.env.APIPERU_URL || 'https://apiperu.dev';
const APIPERU_TOKEN = process.env.APIPERU_TOKEN;

const headers = {
  Accept: 'application/json',
  'Content-Type': 'application/json',
  Authorization: `Bearer ${APIPERU_TOKEN}`
};

export const consultarDni = async (dni) => {
  const response = await fetch(`${APIPERU_URL}/api/dni`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      dni: String(dni)
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result?.message || 'No se pudo consultar el DNI'
    );
  }

  return result.data;
};

export const consultarRuc = async (ruc) => {
  const response = await fetch(`${APIPERU_URL}/api/ruc`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      ruc: String(ruc)
    })
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result?.message || 'No se pudo consultar el RUC'
    );
  }

  return result.data;
};
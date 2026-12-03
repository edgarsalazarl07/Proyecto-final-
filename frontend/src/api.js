// React no almacena las tareas: todas las operaciones pasan por Java.
const ruta = '/api/tareas';

async function pedir(path = '', method = 'GET', data, signal) {
  const respuesta = await fetch(ruta + path, {
    method, signal,
    ...(data ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) } : {})
  });
  if (!respuesta.ok) {
    const problema = await respuesta.json().catch(() => null);
    const texto = problema?.detail || (respuesta.status >= 500
      ? 'No se pudo conectar con la API Java. Comprueba que esté encendida.'
      : 'No se pudo completar la operación.');
    throw new Error(texto);
  }
  return respuesta.status === 204 ? null : respuesta.json();
}
export const api = {
  listar: (signal) => pedir('', 'GET', undefined, signal),
  leer: (id) => pedir('/' + id),
  crear: (datos) => pedir('', 'POST', datos),
  actualizar: (id, datos) => pedir('/' + id, 'PUT', datos),
  eliminar: (id) => pedir('/' + id, 'DELETE')
};

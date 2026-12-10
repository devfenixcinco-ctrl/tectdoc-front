// Backend propio (tecdoc-back)
//
// Cliente mínimo sobre fetch con la misma forma que se usaba de axios (PERF-01: axios
// sumaba unos 35 KB al JavaScript inicial y el sitio solo hace get y post con JSON):
//   - api.get(url) y api.post(url, datos) devuelven { data, status }
//   - una respuesta fuera de 2xx o un fallo de red rechazan con un Error que trae
//     error.response = { status, data } (sin response si no hubo respuesta)
//   - envía y pide JSON con las mismas cabeceras que axios, y las mismas cookies (mismo
//     origen)

const base = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '')

// Igual que axios: si el cuerpo no es JSON se devuelve como texto
async function leerCuerpo(respuesta) {
  const texto = await respuesta.text()
  if (!texto) return ''

  try {
    return JSON.parse(texto)
  } catch {
    return texto
  }
}

async function pedir(metodo, url, datos) {
  const opciones = {
    method: metodo,
    headers: { Accept: 'application/json, text/plain, */*' }
  }

  if (datos !== undefined) {
    opciones.headers['Content-Type'] = 'application/json'
    opciones.body = JSON.stringify(datos)
  }

  const respuesta = await fetch(base + '/' + url.replace(/^\/+/, ''), opciones)
  const data = await leerCuerpo(respuesta)

  if (!respuesta.ok) {
    const error = new Error(`La petición falló con el estado ${respuesta.status}`)
    error.response = { status: respuesta.status, data }
    throw error
  }

  return { data, status: respuesta.status }
}

export const api = {
  get: (url) => pedir('GET', url),
  post: (url, datos) => pedir('POST', url, datos)
}

import { paisActual } from './config'
import { tecdoc } from './tecdoc'
import ImagenDefault from '../assets/images/default.jpg'

// Convierte un artículo de TecDoc en los datos de una tarjeta de producto
export function aTarjeta(item) {
    const imagen = item.images?.[0]
    return {
        ref: item.articleNumber,
        marca: item.mfrName,
        titulo: item.genericArticles?.[0]?.genericArticleDescription || item.articleNumber,
        img: imagen?.imageURL400 || imagen?.imageURL200 || imagen?.imageURL800 || ImagenDefault,
        conImagen: Boolean(imagen)
    }
}

// Busca un artículo por su número de referencia y devuelve su tarjeta (null si no existe).
// Pide solo nombre e imágenes para que la respuesta pese poco.
export async function buscarTarjetaPorReferencia(referencia) {
    const response = await tecdoc({
        "getArticles": {
            "articleCountry": paisActual(),
            "searchQuery": referencia,
            "perPage": 5,
            "page": 1,
            "includeGenericArticles": true,
            "includeImages": true
        }
    })

    const articulos = response.data.articles || []
    const exacto = articulos.find(item => item.articleNumber === referencia) || articulos[0]
    return exacto ? aTarjeta(exacto) : null
}

// Busca varias referencias a la vez; las que no existen o fallan se omiten
export async function buscarTarjetasPorReferencias(referencias = []) {
    const resultados = await Promise.allSettled(referencias.map(buscarTarjetaPorReferencia))
    return resultados
        .filter(resultado => resultado.status === 'fulfilled' && resultado.value)
        .map(resultado => resultado.value)
}

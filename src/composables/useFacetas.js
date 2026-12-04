import { computed } from 'vue'

/**
 * Opciones de la barra lateral de filtros de los listados (marca y grupo) con la
 * cantidad de productos de cada una. Cada lista se calcula con los demás filtros
 * ya aplicados, pero sin el suyo, para poder cambiar de marca o de grupo sin tener
 * que limpiar antes la selección.
 *
 * - articulos: ref con todos los artículos del listado
 * - marca: ref con el nombre del fabricante elegido (o null)
 * - grupo: ref con el grupo elegido ({ group, idGroup }, un texto o null)
 * - soloFoto: ref booleano
 * - gruposDisponibles: ref con los grupos { group, idGroup } del listado
 * - base: filtro previo que no depende de la barra (por ejemplo la marca del vehículo)
 */
export function useFacetas({ articulos, marca, grupo, soloFoto, gruposDisponibles, base = () => true }) {
    // El grupo elegido puede venir como objeto o como texto (nombre)
    const nombreDeGrupo = (g) => (typeof g === 'string' ? g : g?.group || '')
    const idDeGrupo = (g) => (typeof g === 'object' && g ? g.idGroup : null)

    function coincideGrupo(articulo, g) {
        if (!g) return true
        const id = idDeGrupo(g)
        if (id && articulo.idGroup) {
            return articulo.idGroup.split(', ').includes(String(id))
        }
        const nombre = nombreDeGrupo(g)
        return nombre ? (articulo.group || '').includes(nombre) : true
    }

    function cumple(articulo, { conMarca, conGrupo }) {
        if (!base(articulo)) return false
        if (soloFoto.value && !articulo.conFoto) return false
        if (conMarca && marca.value && articulo.fabriName !== marca.value) return false
        if (conGrupo && !coincideGrupo(articulo, grupo.value)) return false
        return true
    }

    const marcas = computed(() => {
        const cuenta = new Map()
        articulos.value.forEach(articulo => {
            if (!articulo.fabriName || !cumple(articulo, { conGrupo: true })) return
            cuenta.set(articulo.fabriName, (cuenta.get(articulo.fabriName) || 0) + 1)
        })

        // La marca elegida siempre se muestra para poder quitarla
        if (marca.value && !cuenta.has(marca.value)) cuenta.set(marca.value, 0)

        return [...cuenta.entries()]
            .map(([nombre, cantidad]) => ({ id: nombre, nombre, cantidad }))
            .sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre))
    })

    const grupos = computed(() => {
        const elegido = grupo.value
        const lista = (gruposDisponibles.value || [])
            .filter(item => item.group)
            .map(item => ({
                id: item.idGroup,
                nombre: item.group,
                cantidad: articulos.value.filter(articulo =>
                    cumple(articulo, { conMarca: true }) && coincideGrupo(articulo, item)
                ).length
            }))
            .filter(item => item.cantidad > 0
                || (elegido && (item.id === idDeGrupo(elegido) || item.nombre === nombreDeGrupo(elegido))))

        return lista.sort((a, b) => b.cantidad - a.cantidad || a.nombre.localeCompare(b.nombre))
    })

    return { marcas, grupos }
}

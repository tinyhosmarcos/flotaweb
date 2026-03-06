import headerIncidencias from './headerIncidencias.js'
import headerLevIncidencias from './headerLevIncidencias.js'
const HEADERS = {
    incidencias: headerIncidencias,
    levincidencias: headerLevIncidencias,
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

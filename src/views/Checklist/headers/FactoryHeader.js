import headerCheckListTable from './headerCheckListTable.js'
import headerNoConformidades from './headerNoConformidades.js'
import headerNoConformidadesWithDay from "./headerNoConformidadesWithDay";
import headerHistoryLevantamiento from "./headerHistoryLevantamiento";
const HEADERS = {
    checklist: headerCheckListTable,
    noConformidades: headerNoConformidades,
    noConformidadesExtended: headerNoConformidadesWithDay,
    noConformidadesHistory: headerHistoryLevantamiento
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

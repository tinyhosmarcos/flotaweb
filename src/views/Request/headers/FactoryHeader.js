import headerListGeneral from './headerListGeneral.js'
import headerListGeneralPreConfirm from "./headerListGeneralPreConfirm";
import headerListGeneralConfirm from "./headerListGeneralConfirm";
const HEADERS = {
    headerListGeneral: headerListGeneral,
    headerListGeneralComplete: headerListGeneralPreConfirm,
    headerListGeneralConfirm: headerListGeneralConfirm,
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

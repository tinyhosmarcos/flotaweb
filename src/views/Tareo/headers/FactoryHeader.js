import headerIncidents from './headerIncidents.js'
import headerOperations from '../../Documentary/headers/headerOperations.js'
import headerTareo from './headerTareo.js'
import headerWorksheet from "./headerWorksheet";
import headerAvailableTareo from "./headerAvailableTareo";
import headerLicenceTareo from "./headerLicenceTareo";
import headerProgramTareo from "./headerProgramTareo";
import headerSupervisorOperation from "../../Documentary/headers/headerSupervisorOperation";
import headerOperatorOperation from "../../Documentary/headers/headerOperatorOperation";
import headerDriverOperation from "../../Documentary/headers/headerDriverOperation";
import headerUnitOperation from "../../Documentary/headers/headerUnitOperation";
import headerInspectorOperation from "../../Documentary/headers/headerInspectorOperation";
import headerProductVariation from "../../Documentary/headers/headerProductVariation";
import headerRuteOperation from "../../Documentary/headers/headerRuteOperation";
const HEADERS = {
    listareo: headerTareo,
    listOperation: headerOperations, //
    listIncidents: headerIncidents,
    listWorkSheet: headerWorksheet,
    listAvailable: headerAvailableTareo,
    listLicence: headerLicenceTareo,
    listProgram: headerProgramTareo,
    listRuteOperation: headerRuteOperation, //
    listSupervisorOperation: headerSupervisorOperation, //
    listOperatorOperation: headerOperatorOperation, //
    listDriverOperation: headerDriverOperation, //
    listUnitOperation: headerUnitOperation, //
    listInspectorOperation: headerInspectorOperation, //
    productVariation: headerProductVariation, //
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

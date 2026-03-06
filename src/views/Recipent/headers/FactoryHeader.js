import headerBoletasDescarga from './headerBoletasDescarga.js'
import headerCisterna from './headerCisterna.js'
import headerDrivers from './headerDrivers.js'
import headerGuiaRemision from './headerGuiaRemision.js'
import headerTractos from './headerTractos.js'
import headerUnidades from './headerUnidades.js'
import headerVariations from './headerVariations.js'
import headerCompartiment from "./headerCompartiment";
import headerDriverOperation from "./headerDriverOperation";
import headerUnitOperation from "./headerUnitOperation";
import headerRegisterOr from "./headerRegisterOr";
import headerRecordDocs from "./headerRecordDocs";
import headerEnsureDocs from "./headerEnsureDocs";
import headerScheduleModule from "./headerScheduleModule";
import headerAsign from "./headerAsign";
import headerDraftGuide from "./headerDraftGuide";
import headerProgram from "./headerProgram";
import headerProgramGuide from "./headerProgramGuide";
import headerConfirmedGuide from "./headerConfirmedGuide";
import headerProgramGuideWeight from "./headerProgramGuideWeight";
import headerProgramGuideWeightPetro from "./headerProgramGuideWeightPetro";
const HEADERS = {
    guiaremision: headerGuiaRemision,
    boletasdescarga: headerBoletasDescarga,
    variaciones: headerVariations,
    unidades: headerUnidades,
    drivers: headerDrivers,
    tractos: headerTractos,
    cisternas: headerCisterna,
    compartiment: headerCompartiment,
    driverOperation: headerDriverOperation,
    unitOperation: headerUnitOperation,
    documentsUnits: headerRegisterOr,
    docsTransportUnit: headerRecordDocs,
    docsEnsuranceUnit: headerEnsureDocs,
    scheduleModule: headerScheduleModule,
    asign: headerAsign,
    guideDraft: headerDraftGuide,
    guideConfirmed: headerConfirmedGuide,
    program: headerProgram,
    guideProgram: headerProgramGuide,
    guideProgramWeight: headerProgramGuideWeight,
    guideProgramWeightPetro: headerProgramGuideWeightPetro
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

import headerProduct from "./headerProduct"
import headerRegimen from "./headerRegimen";
import headerEnsurance from "./headerEnsurance";
import headerRuteOperation from "./headerRuteOperation";
import headerSupervisorOperation from "./headerSupervisorOperation";
import headerOperatorOperation from "./headerOperatorOperation";
import headerDriverOperation from "./headerDriverOperation";
import headerUnitOperation from "./headerUnitOperation";
import headerInspectorOperation from "./headerInspectorOperation";
import headerProductVariation from "./headerProductVariation";
import headerOperations from "./headerOperations";
import headerProductOperation from "./headerProductOperation";
import headerMethodOperation from "./headerMethodOperation";
import headerPointRecipeOperation from "./headerPointRecipeOperation";

const HEADERS = {
    products: headerProduct,
    regimen: headerRegimen,
    ensurance: headerEnsurance,
    listRuteOperation: headerRuteOperation, //
    listSupervisorOperation: headerSupervisorOperation, //
    listOperatorOperation: headerOperatorOperation, //
    listDriverOperation: headerDriverOperation, //
    listUnitOperation: headerUnitOperation, //
    listInspectorOperation: headerInspectorOperation, //
    productVariation: headerProductVariation, //
    listOperation: headerOperations, //
    listProductOperation: headerProductOperation,
    listMethodologyOperation: headerMethodOperation,
    listPointRecipeOperation: headerPointRecipeOperation
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

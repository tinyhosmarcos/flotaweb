import headerPlan from "./headerPlan";
import headerPlanDraft from "./headerPlanDraft";
import headerPlanDraffRegister from "./headerPlanDraffRegister";

const HEADERS = {
    plan: headerPlan,
    planDraft: headerPlanDraft,
    planDraftRegister: headerPlanDraffRegister
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

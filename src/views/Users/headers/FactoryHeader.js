import headerCompany from "./headerCompany"
import headerRoles from "./headerRoles"
import headerUser from "./headerUser"
import headerOperationCompany from "./headerOperationCompany";
import headerProductFreight from "./headerProductFreight";
import headerCompanyUnit from "./headerCompanyUnit";
import headerOperationCompanyService from "./headerOperationCompanyService";

const HEADERS = {
    users: headerUser,
    company: headerCompany,
    roles: headerRoles,
    operationCompany: headerOperationCompany,
    operationCompanyService: headerOperationCompanyService,
    productFreight: headerProductFreight,
    companyUnit: headerCompanyUnit
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

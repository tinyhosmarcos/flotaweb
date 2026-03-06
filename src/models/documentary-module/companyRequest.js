/* eslint-disable */
export default class CompanyRequestModel {
    pk
    party = {
        name: "",
        picture: null,
        picture_path: "",
    }
    company_identifier = {
        identifier_number:  "",
        code:  "",
        identifier_id: "",
        identifier: "",
        is_default: true,
        is_active: true
    }
    business_name 
    business_sector 
    carrier
    customer
    service_provider
    is_petro
    operation = []
    type
    change_picture = true
    construct () {}
}
/* eslint-disable */
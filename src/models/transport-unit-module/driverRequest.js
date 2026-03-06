/* eslint-disable */
export default class DriverRequestModel {
    id
    pk
    name
    party = {
        // user: null,
        name: "",
        is_active: true
    }
    user_identifier = {
        identifier_id: "",
        identifier_number: "",
        identifier_due_date: "",
        identifier_expedition_date: ""
    }
    identifierObject
    identifier_number
    identifier_due_date
    identifier_expedition_date
    company
    companyObject
    birth_date
    // party_driver
    // operation: 1, # SE RECOMIENDA DEJAR EN NULL. (CARGAR DRIVER A OPERACION USANDO EP. operations/operation_driver/)
    /* driver_image
    birth_country
    birth_department
    birth_province
    birth_district
    */
    construct () {}
}
/* eslint-disable */
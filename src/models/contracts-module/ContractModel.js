/* eslint-disable */
export default class ContractModel {
    pk
    state
    number
    description
    name
    operation = []
    operation_id = []
    company_id
    company
    amount
    record_conformity_signed
    record_conformity_signed_path
    finalization_reason
    expedition_date
    expiration_date
    is_active = true
    closed_amount = false//
    closed_date = false
    file // 
    file_path
    order_request // 
    order_request_path //
    tdr //
    tdr_path //
    report //
    report_path //
    type
    type_contract
    route
    flete
    contractual_volume
    commercial_section
    construct () {}
}
/* eslint-disable */
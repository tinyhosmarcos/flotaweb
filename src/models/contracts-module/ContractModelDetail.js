/* eslint-disable */
export default class ContractModelDetail {
    pk
    state
    number
    operation = []
    operation_id = []
    company_id
    company = {
        pk: "",
        party: "",
    }
    amount
    description
    name 
    record_conformity_signed
    record_conformity_signed_path
    expedition_date
    expiration_date
    summary = {
        accumulated_amount: 0,
        accumulated_volume: 0,
        contract_advance: 0,
        subcontract_percentage: 0,
        accumulated_obs: 0,
        accumulated_60: 0,
        total_guides: 0,
        transport_units: 0
    }
    is_active = true
    amount_acum_calcule_format_summary = 0
    amount_contract_calcule_format_summary = 0
    construct () {}
}
/* eslint-disable */
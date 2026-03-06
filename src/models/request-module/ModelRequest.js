/* eslint-disable */
export default class ModelRequest {
    pk
    id
    nro
    need
    worker
    worker_dependency
    date_created
    date_delivery
    date_required
    date_start_service
    observation
    files = []
    files_form = []
    nro_ficha
    date_time_created_and_send
    customer_company = {
        name: "",
        identifier: "",
        razon_social: "",
        sector: [],
    }
    filled_freights
    sector
    time_service
    money_to_facture
    state = "draft"
    necessity
    employee
    required_date
    stimated_date
    generation_date
    closure_type
    closure_comment
    finalization_date
    closing_date
    customer
    service_delivery
    service_term
    money
    comment
    chief_unit
    generation_date_format
    revision_comment = null
    receiver_employee = null
    in_charge_employee = null
    carrier_employee = null
    sender_comment = null
    attention_comment =  null
    rejection_comment =  null
    has_commercial_doc
    commercial_conditions_text
    construct () {}
}
/* eslint-disable */
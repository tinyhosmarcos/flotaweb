/* eslint-disable */
import ShipmentDocumentProductModel from './shipmentDocumentProduct'
import TransportUnitDraffModel from '../transport-unit-module/transportUnitDraff.js'
export default class BoletUpdatedModel {
    approval_comment
    comptometer_image_datetime
    comptometer_image_datetime
    created
    created_by
    updated
    updated_by
    creation_comment
    destination
    driver
    driver_signature
    get_guide_image
    get_number_guide
    get_scop
    location_tap
    number
    operation
    origin
    pk
    reason_reopening
    receipt_ballot_date
    receipt_ballot_responsible_signature
    review_comment
    shipment_company
    subcarrier
    shipment_document_product = new ShipmentDocumentProductModel()
    state
    transport_unit = {
        cisterns: [''],
        id: '',
        tractos: [''],
    }
    transport_unit_image
    transport_unit_image_datetime
    methodology
    tare_weight
    net_weight
    gross_weight
    construct () {}
}
/* eslint-disable */
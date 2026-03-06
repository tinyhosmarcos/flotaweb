/* eslint-disable */
import ShipmentDocumentProductModel from './shipmentDocumentProduct'
import TransportUnitDraffModel from '../transport-unit-module/transportUnitDraff.js'
export default class BoletDraffModel {
    get_driver
    get_scop
    get_vol_charged
    operation
    pk
    prog_cistern
    shipment_company
    shipment_document_product = new ShipmentDocumentProductModel()
    transport_unit = new TransportUnitDraffModel()
    construct () {}
}
/* eslint-disable */
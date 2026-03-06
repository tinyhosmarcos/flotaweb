/* eslint-disable */
import CisternShipmentCompartmentModel from '../checklist-module/cistenerShiptmentCompartiment.js'
import ProductModel from '../documentary-module/product.js'
export default class ShipmentDocumentProductModel {
    pk
    product = new ProductModel()
    shipment_document_product_shipment_document_product_compartiment = [CisternShipmentCompartmentModel]
    vol_charged
    construct () {}
}
/* eslint-disable */
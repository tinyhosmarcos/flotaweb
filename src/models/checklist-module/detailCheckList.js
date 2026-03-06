/* eslint-disable */
import DriverModel from "../transport-unit-module/driver.js"
import LiteDataModel from "../lite.js"
import TransportUnitModel from "../transport-unit-module/transportUnit.js"
export default class CheckListDetailModel {
    id
    tracto_image
    cistern_image
    number
    datetime
    driver = new DriverModel()
    transport_unit = new TransportUnitModel()
    mileage
    location
    inspector
    supervisor
    subcarrier
    operation
    company_shipment = new LiteDataModel()
    created_by
    created
    validated_by
    validated
    updated_by
    updated
    construct () {}
}
/* eslint-disable */
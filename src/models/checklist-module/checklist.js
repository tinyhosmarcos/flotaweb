/* eslint-disable */
import DriverModel from "../transport-unit-module/driver.js"
import LiteDataModel from "../lite.js"
import LocationModel from "../documentary-module/location.js"
import TransportUnitModel from "../transport-unit-module/transportUnit.js"
export default class CheckListModel {
    id
    number
    type_check
    datetime
    driver = new DriverModel()
    transport_unit = new TransportUnitModel()
    mileage
    location = new LocationModel()
    inspector
    supervisor = new LiteDataModel()
    operation = new LiteDataModel()
    company_shipment = new LiteDataModel()
    latitude
    longitude
    subcarrier
    state
    created_by
    created
    validation_comment
    validated_by
    unit_configuration
    validated
    updated_by
    updated
    route
    is_creator_staff
    // extra -data
    nombreConductor
    unidadTransporte
    location_origin = {
        coordinates : [0.0,0.0]
    }
    construct () {}
}
/* eslint-disable */
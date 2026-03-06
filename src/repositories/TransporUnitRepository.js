import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'transport-units/'

export default {
    units (limit, offset) {
        let url = `${resource}transport-units/?limit=${limit}&offset=${offset}`
        return Client().get(url)
    },
    unitsAll (limit, offset, operation, company, search) {
        let url = `${resource}transport-units/all/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            url = url + `&search=${search}`
        }
        if (!isNullBlankUndefined(operation)) {
            url = url + `&transport_unit_operation_transport_unit__operation=${operation.pk}`
        }
        if (!isNullBlankUndefined(company)) {
            url = url + `&company=${company.carrier}`
        }
        return Client().get(url)
    },
    drivers (limit, offset) {
        let url = `${resource}drivers-list/?limit=${limit}&offset=${offset}`
        return Client().get(url)
    },
    driversSearch (limit, offset, operation, company, search) {
        let url = `${resource}drivers/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            url = url + `&search=${search}`
        }
        if (!isNullBlankUndefined(company)) {
            url = url + `&company=${company.carrier}`
        }
        if (!isNullBlankUndefined(operation)) {
            url = url + `&operationdriver__operation=${operation.pk}`
        }
        return Client().get(url)
    },
    tractosLite () {
        return Client().get(`${resource}tractos/`)
    },
    tractos (limit, offset, search, company) {
        let url = `${resource}tractos/all/?limit=${limit}&offset=${offset}`;
        if (!isNullBlankUndefined(search)) {
            url = url + `&search=${search}`
        }
        if (!isNullBlankUndefined(company)) {
            url = url + `&company=${company.pk}`
        }
        return Client().get(url)
    },
    addTracts(data){
        return Client().post(`${resource}tractos/`, data)
    },
    updateTractos(id, data){
        return Client().patch(`${resource}tractos/all/${id}/`, data)
    },
    cisternsLite (company) {
        let url = `${resource}cisterns/?nope=nope`;
        /*if (!isNullBlankUndefined(availability)) {
            url = url + `&availability=${availability}`
        }*/
        if (!isNullBlankUndefined(company)) {
            url = url + `&company=${company}`
        }
        return Client().get(url)
    },
    cisterns (limit, offset, search, company) {
        let url = `${resource}cisterns/all/?limit=${limit}&offset=${offset}`;
        if (!isNullBlankUndefined(search)) {
            url = url + `&search=${search}`
        }
        if (!isNullBlankUndefined(company)) {
            url = url + `&company=${company.pk}`
        }
        return Client().get(url)
    },
    addCisterns(data){
        return Client().post(`${resource}cisterns/`, data)
    },
    updateCisterns(id, data){
        return Client().patch(`${resource}cisterns/all/${id}/`, data)
    },
    getTransportUnitByCompany (id) {
        let url = `${resource}transport-units/all/?company__in=${id}`
        // let url = `${resource}transport-units-by-company/${id}/`
        return Client().get(url)
    },
    addUnitTransport(data){
        return Client().post(`${resource}transport-units/`, data)
    },
    updateUnitTransport(id, data){
        return Client().patch(`${resource}transport-units/${id}/`, data)
    },
    addTract2UnitTransport(data){
        return Client().post(`${resource}transport-unit-tracto/`, data)
    },
    addCistern2UnitTransport(data){
        return Client().post(`${resource}transport-unit-cistern/`, data)
    },
    updateTract2UnitTransport(data, id){
        return Client().patch(`${resource}transport-unit-tracto/${id}/`, data)
    },
    updateCistern2UnitTransport(data, id){
        return Client().patch(`${resource}transport-unit-cistern/${id}/`, data)
    },
    getTract2UnitTransport(transport_unit){
        let _url = `${resource}transport-unit-tracto/`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `?transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    getCistern2UnitTransport(transport_unit){
        let _url = `${resource}transport-unit-cistern/`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `?transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    importDrivers(data) {
        return Client().post(`${resource}drivers/import/`, data)
    },
    importUnitTranport(data) {
        return Client().post(`${resource}transport-units/import/`, data)
    },
    checkPlate(plate, type){
        return Client().get(`${resource}${type}-plate-check/?plate=${plate}`)
    },
    getCompartiments(cistern, is_active){
        let _url = `${resource}cistern-compartment/?nope=nope`
        if (!isNullBlankUndefined(cistern)){
            _url = _url + `&cistern=${cistern}`
        }
        if (!isNullBlankUndefined(is_active)){
            _url = _url + `&is_active=${is_active}`
        }
        return Client().get(_url)
    },
    postCompartimients(data) {
        return Client().post(`${resource}cistern-compartment/`, data)
    },
    updateCompartimients(data, id) {
        return Client().patch(`${resource}cistern-compartment/${id}/`, data)
    },
    postDrivers(data) {
        return Client().post(`${resource}drivers/`, data)
    },
    updateDrivers(data, id) {
        return Client().patch(`${resource}drivers/${id}/`, data)
    },
    getLiteDrivers () {
        return Client().get(`${resource}drivers/lite/`)
    },
    getRegisterOsinergmin(transport_unit){
        let _url = `${resource}osinergmin-record/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterOsinergmin(data){
        let _url = `${resource}osinergmin-record/`
        return Client().post(_url, data)
    },
    updateRegisterOsinergmin(data, id){
        let _url = `${resource}osinergmin-record/${id}/`
        return Client().patch(_url, data)
    },
    deleteRegisterOsinergmin(id){
        let _url = `${resource}osinergmin-record/${id}/`
        return Client().delete(_url)
    },
    getRegisterTightness(transport_unit){
        let _url = `${resource}tightness-test/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterTightness(data){
        let _url = `${resource}tightness-test/`
        return Client().post(_url, data)
    },
    updateRegisterTightness(data, id){
        let _url = `${resource}tightness-test/${id}/`
        return Client().patch(_url, data)
    },
    deleteRegisterTightness(id){
        let _url = `${resource}tightness-test/${id}/`
        return Client().delete(_url)
    },
    getRegisterInternalCleaning(transport_unit){
        let _url = `${resource}internal-cleaning/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterInternalCleaning(data){
        let _url = `${resource}internal-cleaning/`
        return Client().post(_url, data)
    },
    updateRegisterInternalCleaning(data, id){
        let _url = `${resource}internal-cleaning/${id}/`
        return Client().patch(_url, data)
    },
    deleteRegisterInternalCleaning(id){
        let _url = `${resource}internal-cleaning/${id}/`
        return Client().delete(_url)
    },
    getRegisterInternalInspection(transport_unit){
        let _url = `${resource}internal-inspection/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterInternalInspection(data){
        let _url = `${resource}internal-inspection/`
        return Client().post(_url, data)
    },
    updateRegisterInternalInspection(data, id){
        let _url = `${resource}internal-inspection/${id}/`
        return Client().patch(_url, data)
    },
    deleteRegisterInternalInspection(id){
        let _url = `${resource}internal-inspection/${id}/`
        return Client().delete(_url)
    },
    getRegisterSOAT(transport_unit){
        let _url = `${resource}soat/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterSOAT(data){
        let _url = `${resource}soat/`
        return Client().post(_url, data)
    },
    updateSOAT(data, id){
        let _url = `${resource}soat/${id}/`
        return Client().patch(_url, data)
    },
    deleteSOAT(id){
        let _url = `${resource}soat/${id}/`
        return Client().delete(_url)
    },
    getRegisterVehicleEnsurance(transport_unit){
        let _url = `${resource}vehicle-ensurance/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterVehicleEnsurance(data){
        let _url = `${resource}vehicle-ensurance/`
        return Client().post(_url, data)
    },
    updateVehicleEnsurance(data, id){
        let _url = `${resource}vehicle-ensurance/${id}/`
        return Client().patch(_url, data)
    },
    deleteVehicleEnsurance(id){
        let _url = `${resource}vehicle-ensurance/${id}/`
        return Client().delete(_url)
    },
    getRegisterCivilLiability(transport_unit){
        let _url = `${resource}civil-liability/?nope=nope`
        if (!isNullBlankUndefined(transport_unit)){
            _url = _url + `&transport_unit=${transport_unit}`
        }
        return Client().get(_url)
    },
    addRegisterCivilLiability(data){
        let _url = `${resource}civil-liability/`
        return Client().post(_url, data)
    },
    updateCivilLiability(data, id){
        let _url = `${resource}civil-liability/${id}/`
        return Client().patch(_url, data)
    },
    deleteCivilLiability(id){
        let _url = `${resource}civil-liability/${id}/`
        return Client().delete(_url)
    },
    getAforo(cistern_compartment__cistern){
        let _url = `${resource}cistern-compartment-capacity/?nope=nope`
        if (!isNullBlankUndefined(cistern_compartment__cistern)){
            _url = _url + `&cistern_compartment=${cistern_compartment__cistern}`
        }
        return Client().get(_url)
    },
    getDetailAforo(pk){
        let _url = `${resource}cistern-compartment-capacity/${pk}`
        return Client().get(_url)
    },
    postAforo(data){
        let _url = `${resource}cistern-compartment-capacity/`
        return Client().post(_url, data)
    },
    updateAforo(data, id){
        let _url = `${resource}cistern-compartment-capacity/${id}/`
        return Client().patch(_url, data)
    },
    deleteAforo(id){
        let _url = `${resource}cistern-compartment-capacity/${id}/`
        return Client().delete(_url)
    },
    getCube(cistern_compartment__cistern){
        let _url = `${resource}cistern-compartment-cubage/?nope=nope`
        if (!isNullBlankUndefined(cistern_compartment__cistern)){
            _url = _url + `&cistern_compartment=${cistern_compartment__cistern}`
        }
        return Client().get(_url)
    },
    postCube(data){
        let _url = `${resource}cistern-compartment-cubage/`
        return Client().post(_url, data)
    },
    updateCube(data, id){
        let _url = `${resource}cistern-compartment-cubage/${id}/`
        return Client().patch(_url, data)
    },
    deleteCube(id){
        let _url = `${resource}cistern-compartment-cubage/${id}/`
        return Client().delete(_url)
    },
    getSctrDriver(driver){
        let _url = `${resource}sctr-health/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postSctrDriver(data){
        let _url = `${resource}sctr-health/`
        return Client().post(_url, data)
    },
    updateSctrDriver(data, id){
        let _url = `${resource}sctr-health/${id}/`
        return Client().patch(_url, data)
    },
    deleteSctrDriver(id){
        let _url = `${resource}sctr-health/${id}/`
        return Client().delete(_url)
    },
    getSctrPensionDriver(driver){
        let _url = `${resource}sctr-pension/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postSctrPensionDriver(data){
        let _url = `${resource}sctr-pension/`
        return Client().post(_url, data)
    },
    updateSctrPensionDriver(data, id){
        let _url = `${resource}sctr-pension/${id}/`
        return Client().patch(_url, data)
    },
    deleteSctrPensionDriver(id){
        let _url = `${resource}sctr-pension/${id}/`
        return Client().delete(_url)
    },
    getAtcPenalDriver(driver){
        let _url = `${resource}criminal-records/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postAtcPenalDriver(data){
        let _url = `${resource}criminal-records/`
        return Client().post(_url, data)
    },
    updateAtcPenalDriver(data, id){
        let _url = `${resource}criminal-records/${id}/`
        return Client().patch(_url, data)
    },
    deleteAtcPenalDriver(id){
        let _url = `${resource}criminal-records/${id}/`
        return Client().delete(_url)
    },
    getAtcPoliDriver(driver){
        let _url = `${resource}police-records/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postAtcPoliDriver(data){
        let _url = `${resource}police-records/`
        return Client().post(_url, data)
    },
    updateAtcPoliDriver(data, id){
        let _url = `${resource}police-records/${id}/`
        return Client().patch(_url, data)
    },
    deleteAtcPoliDriver(id){
        let _url = `${resource}police-records/${id}/`
        return Client().delete(_url)
    },
    getHazmatDriver(driver){
        let _url = `${resource}hazmat-records/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postHazmatDriver(data){
        let _url = `${resource}hazmat-records/`
        return Client().post(_url, data)
    },
    updateHazmatDriver(data, id){
        let _url = `${resource}hazmat-records/${id}/`
        return Client().patch(_url, data)
    },
    deleteHazmatDriver(id){
        let _url = `${resource}hazmat-records/${id}/`
        return Client().delete(_url)
    },
    getMTCDriver(driver){
        let _url = `${resource}license-cards/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postMTCDriver(data){
        let _url = `${resource}license-cards/`
        return Client().post(_url, data)
    },
    updateMTCDriver(data, id){
        let _url = `${resource}license-cards/${id}/`
        return Client().patch(_url, data)
    },
    deleteMTCDriver(id){
        let _url = `${resource}license-cards/${id}/`
        return Client().delete(_url)
    },
    getInspectionVeh(tracto, cistern){
        let _url = `${resource}vehicle-inspection/?nope=nope`
        if (!isNullBlankUndefined(tracto)){
            _url = _url + `&tracto=${tracto}`
        }
        if (!isNullBlankUndefined(cistern)){
            _url = _url + `&cistern=${cistern}`
        }
        return Client().get(_url)
    },
    postInspectionVeh(data){
        let _url = `${resource}vehicle-inspection/`
        return Client().post(_url, data)
    },
    updateInspectionVeh(data, id){
        let _url = `${resource}vehicle-inspection/${id}/`
        return Client().patch(_url, data)
    },
    deleteInspectionVeh(id){
        let _url = `${resource}vehicle-inspection/${id}/`
        return Client().delete(_url)
    },
    getRecordDriver(driver){
        let _url = `${resource}driver-record/?nope=nope`
        if (!isNullBlankUndefined(driver)){
            _url = _url + `&driver=${driver}`
        }
        return Client().get(_url)
    },
    postRecordDriver(data){
        let _url = `${resource}driver-record/`
        return Client().post(_url, data)
    },
    updateRecordDriver(data, id){
        let _url = `${resource}driver-record/${id}/`
        return Client().patch(_url, data)
    },
    deleteRecordDriver(id){
        let _url = `${resource}driver-record/${id}/`
        return Client().delete(_url)
    },
    getPropertyVeh(tracto, cistern){
        let _url = `${resource}property-card/?nope=nope`
        if (!isNullBlankUndefined(tracto)){
            _url = _url + `&tracto=${tracto}`
        }
        if (!isNullBlankUndefined(cistern)){
            _url = _url + `&cistern=${cistern}`
        }
        return Client().get(_url)
    },
    postPropertyVeh(data){
        let _url = `${resource}property-card/`
        return Client().post(_url, data)
    },
    updatePropertyVeh(data, id){
        let _url = `${resource}property-card/${id}/`
        return Client().patch(_url, data)
    },
    deletePropertyVeh(id){
        let _url = `${resource}property-card/${id}/`
        return Client().delete(_url)
    },
    postFileAforo (formData) {
        return Client().post(`${resource}cistern-compartment-capacity/import/`, formData)
    },
}

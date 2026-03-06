import { isNullBlankUndefined } from '../util/reviewData.js'
import { currentBaseURL, Client } from './clients/petro-peru.js'
const resource = currentBaseURL() + 'parties/'
const base_resource = currentBaseURL()
const resourceLocations = currentBaseURL() + 'locations/'

export default {
    importEmployees(data) {
        return Client().post(`${resource}employees/import/`, data)
    },
    listIdentifiers() {
        let _url = `${resource}identifiers/`
        return Client().get(`${_url}`)
    },
    post(data) {
        return Client().post(`${resource}companies/`, data)
    },
    patchParty(data, id) {
        return Client().patch(`${resource}parties/${id}/`, data)
    },
    getUserPartiesList (limit, offset,search, party_employee__company__party__name) {
        let _url = `${resource}user-parties/?limit=${limit}&offset=${offset}`
        if(!isNullBlankUndefined(search)){
            _url = _url + `&search=${search}`
        }
        if(!isNullBlankUndefined(party_employee__company__party__name)){
            _url = _url + `&party_employee__company__party__name=${party_employee__company__party__name.name}`
        }
        return Client().get(`${_url}`)
    },
    postUserParties(data) {
        return Client().post(`${resource}user-parties/`, data)
    },
    patchUserParties(id, data) {
        return Client().patch(`${resource}user-parties/${id}/`, data)
    },
    getSupervisorLite(){
        return Client().get(`${base_resource}companies/supervisors/lite/`)
    },
    getDriverLite(){
        return Client().get(`${base_resource}transport-units/drivers/lite/`)
    },
    getOperatorLite(){
        return Client().get(`${base_resource}receipts/operator/lite/`)
    },
    getInspectorLite(){
        return Client().get(`${base_resource}operations/inspectors/lite/`)
    },
    getUnitsLite(){
        return Client().get(`${base_resource}transport-units/transport-units/lite/`)
    },
    getZones(){
        return Client().get(`${resourceLocations}regions/`)
    },
    getDepartments(region){
        let _url = `${resourceLocations}departments/?nope=nope`
        if(!isNullBlankUndefined(region)){
            _url = _url + `&region=${region}`
        }
        return Client().get(_url)
    },
    getProvince(department){
        let _url = `${resourceLocations}provinces/?nope=nope`
        if(!isNullBlankUndefined(department)){
            _url = _url + `&department=${department}`
        }
        return Client().get(_url)
    },
    getDistrict(province, department){
        let _url = `${resourceLocations}districts/?nope=nope`
        if(!isNullBlankUndefined(department)){
            _url = _url + `&department=${department}`
        }
        if(!isNullBlankUndefined(province)){
            _url = _url + `&province=${province}`
        }
        return Client().get(_url)
    },
    getOriginPlant(){
        let _url = `${resourceLocations}charge-plants/`
        return Client().get(_url)
    },
    getUserParties () {
        let _url = `${resource}transport-parties/?nope=nope`
        return Client().get(`${_url}`)
    },
    getUserPartiesCarrier () {
        let _url = `${resource}carrier-employees/?nope=nope`
        return Client().get(`${_url}`)
    },
}

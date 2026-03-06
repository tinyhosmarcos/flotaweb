import { isNullBlankUndefined } from '../util/reviewData.js'
import { currentBaseURL, Client } from './clients/petro-peru.js'
const resource = currentBaseURL() + 'companies/'

export default {
    importEmployees(data) {
        return Client().post(`${resource}employees/import/`, data)
    },
    listCompanies(limit, offset, company_operation__name, type, search) {
        let _url = `${resource}companies-list/?nope=nope`
        if (!isNullBlankUndefined(limit)) {
            _url = _url + "&limit="+limit
        }
        if (!isNullBlankUndefined(offset)) {
            _url = _url + "&offset="+offset
        }
        if (!isNullBlankUndefined(search)) {
            _url = _url + "&search="+search
        }
        if (!isNullBlankUndefined(company_operation__name)) {
            _url = _url + "&company_operation__name="+company_operation__name
        }
        if (!isNullBlankUndefined(type)) {
            _url = _url + "&type="+type
        }
        return Client().get(_url)
    },
    listCompaniesAuthUser() {
        let _url = `${resource}customers-list/?nope=nope`
        return Client().get(`${_url}`)
    },
    listCompanyUnits(company) {
        let url = `${resource}company-units/?nope=nope`
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`;
        }
        return Client().get(url)
    },
    post(data) {
        return Client().post(`${resource}companies/`, data)
    },
    patch(data, id) {
        return Client().patch(`${resource}companies/${id}/`, data)
    },
    postCompanyUnit(data) {
        return Client().post(`${resource}company-units/`, data)
    },
    patchCompanyUnit(data, id) {
        return Client().patch(`${resource}company-units/${id}/`, data)
    },
    deleteCompanyUnit(id) {
        return Client().delete(`${resource}company-units/${id}/`)
    },
    getInsurance(limit, offset, search){
        let _url = `${resource}insurance-companies/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            _url = _url + "&search="+search
        }
        return Client().get(_url)
    },
    postInsurance(data){
        let _url = `${resource}insurance-companies/`
        return Client().post(_url,data)
    },
    updateInsurance(data, id) {
        let _url = `${resource}insurance-companies/${id}/`
        return Client().patch(_url, data)
    },
    deleteInsurance(id){
        let _url = `${resource}insurance-companies/${id}/`
        return Client().delete(_url)
    },
    listSubCarriers(operation, company) {
        let _url = `${resource}subcarrier-list/?nope=nope`
        if (!isNullBlankUndefined(operation)) {
            _url = _url + "&operation="+operation
        }
        if (!isNullBlankUndefined(company)) {
            _url = _url + "&company="+company
        }
        return Client().get(`${_url}`)
    },
}

import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'checklist/non_compliance/'
const resource1 = currentBaseURL() + 'checklist/'
var axiosSourceNonCompliance

export default {
    getListDataGeneral (limit, offset, type, customer, operation, route, transport_company,
        transport_unit, check_list, severity, check_list_date, due_date,
        section,state, search) {
        let url = ''
        if (type === 'xlsx' || type === 'pdf') {
            url = `${resource}${type}/?nope=nope`
        } else {
            if (!isNullBlankUndefined(type)){
                url = `${resource}?limit=${limit}&offset=${offset}&op=${type}`
            } else {
                url = `${resource}?limit=${limit}&offset=${offset}`
            }
        }
        if (!isNullBlankUndefined(search)){
            url = url + '&search=' + search;
        }
        if (!isNullBlankUndefined(customer)){ // Filtro - Empresa Cliente
            let customerPk = [];  // Crea un array vacio para almacenar las llaves que se envían como array
            for (let i = 0; i < customer.length; i++) {
                customerPk.push(customer[i].pk)
            }
            url = url + '&item__check_list__operation__company__in=' + customerPk.join();
        }
        if (!isNullBlankUndefined(route)){ // Filtro - Ruta
            let routePk = []; // Crea un array vacio para almacenar las llaves que se envían como array
            for (let i = 0; i < route.length; i++) {
                routePk.push(route[i].pk)
            }
            url = url + '&item__check_list__route__in=' + routePk.join();
        }
        if (!isNullBlankUndefined(check_list)){ // Filter - CheckList
            let CheckListPk = []; // Crea un array vacio para almacenar las llaves que se envían como array
            for (let i = 0; i < check_list.length; i++) {
                CheckListPk.push(check_list[i].pk)
            }
            url = url + '&item__check_list__number__in=' + CheckListPk.join();
        }
        if (!isNullBlankUndefined(check_list)){ // Filter CheckList
            let CheckListPk = []; // Crea un array vacio para almacenar las llaves que se envían como array
            for (let i = 0; i < check_list.length; i++) {
                CheckListPk.push(check_list[i].pk)
            }
            url = url + '&item__check_list__number__in=' + CheckListPk.join();
        }
        if (!isNullBlankUndefined(check_list_date) && check_list_date !== ['', ''] && check_list_date.length !== 0) {
            if (check_list_date.length === 1) {
                url = url + `&item__check_list__datetime__gte=${check_list_date[0]}+00:00&item__check_list__datetime__lte=${check_list_date[0]}+23:59`
            } else {
                if (check_list_date[0] <= check_list_date[1]) {
                    url = url + `&item__check_list__datetime__gte=${check_list_date[0]}+00:00&item__check_list__datetime__lte=${check_list_date[1]}+23:59`
                } else {
                    url = url + `&item__check_list__datetime__gte=${check_list_date[1]}+00:00&item__check_list__datetime__lte=${check_list_date[0]}+23:59`
                }
            }
        }
        if (!isNullBlankUndefined(transport_company)) { // Filtro - Empresa Transporte
            let transportCompanyName = [];
            for (let i = 0; i < transport_company.length; i++) {
                transportCompanyName.push(transport_company[i].name)
            }
            url = url + "&item__check_list__company_shipment__carrier__name__in=" + transportCompanyName.join()
        }
        if (!isNullBlankUndefined(transport_unit)) { // Filtro - Placa
            let transportUnitName = [];
            for (let i = 0; i < transport_unit.length; i++) {
                transportUnitName.push(transport_unit[i].name)
            }
            url = url + "&item__check_list__transport_unit__transport_unit__tractos__name__in=" + transportUnitName.join()
        }
        if (!isNullBlankUndefined(section)) { // Filtro - Sección
            let sectionName = [];
            for (let i = 0; i < section.length; i++) {
                sectionName.push(section[i].name)
            }
            url = url + "&item__check_list_item__check_list_section__name__in=" + sectionName.join()
        }
        if (!isNullBlankUndefined(severity)) {
            let severityPk = [];
            for (let i = 0; i < severity.length; i++) {
                severityPk.push(severity[i].pk)
            }
            url = url + "&item__check_list_item__severity__in=" + severityPk.join()
        }
        if (!isNullBlankUndefined(state)) { // Filtro - Estado
            let statePk = [];  // Crea un array vacio para almacenar las llaves que se envían como array
            for (let i = 0; i < state.length; i++) {
                statePk.push(state[i].pk)
            }
            url = url + "&state__in=" + statePk.join()
        }
        if (!isNullBlankUndefined(due_date)) {
            url = url + `&item__due_date=${due_date}`
        }
        if (!isNullBlankUndefined(operation)) { // Filtro - Operación
            let operationName = []; 
            for (let i = 0; i < operation.length; i++) {
                operationName.push(operation[i].name)
            }
            url = url + "&item__check_list__operation__name__in="+ operationName.join()
        }
        axiosSourceNonCompliance = Client().CancelToken.source()
        if (type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'}, {
                cancelToken: axiosSourceNonCompliance.token,
            })
        }
        return Client().get(url, {
            cancelToken: axiosSourceNonCompliance.token,
        })
    },
    cancelNonComplianceRequest () {
        if (!isNullBlankUndefined(axiosSourceNonCompliance)) {
            axiosSourceNonCompliance.cancel()
        }
    },
    getEvidence (non_compliance_lifting__non_compliance, non_compliance_lifting__state) {
        let url = `${resource1}non-compliance-lifting-image/?nope=nope`
        if (!isNullBlankUndefined(non_compliance_lifting__non_compliance)){
            url = url + `&non_compliance_lifting__non_compliance=${non_compliance_lifting__non_compliance}`
        }
        if (!isNullBlankUndefined(non_compliance_lifting__state)){
            url = url + `&non_compliance_lifting__state=${non_compliance_lifting__state}`
        }
        return Client().get(url)
    },
    postEvidence (data) {
        let formData = new FormData();
        formData.append("label","IMAGEN DE LEVANTAMIENTO")
        formData.append("non_compliance_lifting",data.non_compliance_lifting)
        formData.append("image",data.image)
        formData.append("comment","")
        return Client().post(`${resource1}non-compliance-lifting-image/`, formData)
    },
    patchNoCompliance (id, op, data) {
        let url = `${resource1}non_compliance_detail/${id}/`
        if (!isNullBlankUndefined(op)){
            url = url + `?op=${op}`
        }
        return Client().patch(url, data)
    },
    getNoComplianceDetailByOption (id, op) {
        let url = `${resource1}non_compliance_detail/${id}/`
        if (!isNullBlankUndefined(op)){
            url = url + `?op=${op}`
        }
        return Client().get(url)
    },
}

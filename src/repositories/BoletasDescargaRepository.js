import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'receipts/'
const resource1 = currentBaseURL() + 'checklist/'

export default {
    getListDataGeneral (limit, offset, type,
                        client, operation, route, transport_company,
                        transport_unit, product, state, charge_date, search) {
        let url = ''
        if (type === 'xlsx' || type === 'pdf') {
            url = `${resource}ballot-export/${type}/?nope=nope`
        } else {
            url = `${resource}ballot_receipt/?limit=${limit}&offset=${offset}`
        }
        if (!isNullBlankUndefined(search)){
            url = url + '&search=' + search;
        }
        if (!isNullBlankUndefined(client)){
            const cleintToString=client.map(obj => obj.pk).join();
            url = url + '&operation__company__in=' + cleintToString;
        }
        if (!isNullBlankUndefined(route)){
            const routeToString=route.map(obj => obj.pk).join();
            url = url + '&route__in=' + routeToString;
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString=operation.map(obj => obj.name).join();
            url = url + '&operation__name__in=' + operationToString;
        }
        if (!isNullBlankUndefined(charge_date) && charge_date !== ['', ''] && charge_date.length !== 0) {
            if (charge_date.length === 1) {
                url = url + `&receipt_ballot_date__gte=${charge_date[0]}&receipt_ballot_date__lte=${charge_date[0]}`
            } else {
                if (charge_date[0] <= charge_date[1]) {
                    url = url + `&receipt_ballot_date__gte=${charge_date[0]}&receipt_ballot_date__lte=${charge_date[1]}`
                } else {
                    url = url + `&receipt_ballot_date__gte=${charge_date[1]}&receipt_ballot_date__lte=${charge_date[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(transport_company)) {
            const transportCompanyToString=transport_company.map(obj => obj.name).join();
            url = url + "&shipment_company__party__name__in=" + transportCompanyToString
        }
        if (!isNullBlankUndefined(transport_unit)) {
            const transportUnitToString=transport_unit.map(obj => obj.name).join();
            url = url + "&transport_unit__tractos__name__in=" + transportUnitToString
        }
        if (!isNullBlankUndefined(product)) {
            const productUnitToString=product.map(obj => obj.name).join();
            url = url + "&shipment_document_product__product__name__in=" + productUnitToString
        }
        if (!isNullBlankUndefined(state)) {
            const stateToString=state.map(obj => obj.pk).join();
            url = url + "&state__in=" + stateToString
        }
        if (type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        return Client().get(url)
    },
    getNoComplianceDetailByOption (id, op) {
        let url = `${resource1}non_compliance_detail/${id}/`
        if (!isNullBlankUndefined(op)){
            url = url + `?op=${op}`
        }
        return Client().get(url)
    },
    getEvidence (id) {
        let url = `${resource}ballot_receipt_image/`
        if (!isNullBlankUndefined(id)){
            url = url + `?receipt_ballot=${id}`
        }
        return Client().get(url)
    },
    patch (id, data) {
        return Client().patch(`${resource}ballot_receipt/${id}/`, data)
    },
    reportUni (id) {
        return Client().get(`${resource}single_ballot_pdf/${id}/`)
    },
    getDraff (id) {
        return Client().get(`${resource}ballot_receipt_draft/${id}/`)
    },
    getComVerify(data) {
        return Client().post(`${resource}receipt-ballot-checker/`, data)
    },
    postPointRecipeOperation(data){
        return Client().post(`${resource}taps/`,data)
    },
    updatePointRecipeOperation(data, id){
        return Client().patch(`${resource}taps/${id}/`,data)
    },
    deletePointRecipeOperation(id){
        return Client().delete(`${resource}taps/${id}/`)
    },
    getPointRecipeByOperation (operation) {
        let url = `${resource}taps/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation_id=${operation}`
        }
        return Client().get(url)
    },
}

import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'shipments/'
const resourceOperation = currentBaseURL() + 'operations/'

export default {
    getListDataGeneral (
        limit, offset, type, client, operation, route, transport_company, transport_unit, product, state, charge_date, search
    ) {
        let url = ''
        if (type === 'xlsx' || type === 'pdf') {
            url = `${resource}shipment_export/${type}/?nope=nope`
        } else {
            url = `${resource}shipment_documents/?limit=${limit}&offset=${offset}`
        }
        if (!isNullBlankUndefined(operation)) {
            const operationToString=operation.map(obj=>obj.name).join(',')
            url = url + "&operation__name__in="+operationToString
        }
        if (!isNullBlankUndefined(client)){
            const clientToString=client.map(obj=>obj.pk).join(',')
            url = url + '&operation__company__in=' + clientToString
        }
        if (!isNullBlankUndefined(route)){
            const routeToString=route.map(obj=>obj.pk).join(',')
            url = url + '&route__in=' + routeToString
        }
        if (!isNullBlankUndefined(charge_date) && charge_date !== ['', ''] && charge_date.length !== 0) {
            if (charge_date.length === 1) {
                url = url + `&charge_date__gte=${charge_date[0]}&charge_date__lte=${charge_date[0]}`
            } else {
                if (charge_date[0] <= charge_date[1]) {
                    url = url + `&charge_date__gte=${charge_date[0]}&charge_date__lte=${charge_date[1]}`
                } else {
                    url = url + `&charge_date__gte=${charge_date[1]}&charge_date__lte=${charge_date[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(transport_company)) {
            const transportCompanyToString=transport_company.map(obj=>obj.name).join(',')
            url = url + "&shipment_company__party__name__in=" + transportCompanyToString
        }
        if (!isNullBlankUndefined(transport_unit)) {
            const transportUnitToString=transport_unit.map(obj=>obj.name).join(',')
            url = url + "&transport_unit__tractos__name__in=" + transportUnitToString
        }
        if (!isNullBlankUndefined(product)) {
            const productToString=product.map(obj=>obj.name).join(',')
            url = url + "&products__name__in=" + productToString
        }
        if (!isNullBlankUndefined(state)) {
            const stateToString=state.map(obj=>obj.pk).join(',')
            url = url + "&state__in=" + stateToString
        }
        if (!isNullBlankUndefined(search)){
            url = url + '&search=' + search;
        }
        if (type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        return Client().get(url)
    },
    getDetailShipmentDocument (id, op) {
        let url = `${resource}shipment_documents/${id}/`
        if (!isNullBlankUndefined(op)){
            url = url + `?op=${op}`
        }
        return Client().get(url)
    },
    postFileProgram (formData, methodology) {
        return Client().post(`${resource}import/?methodology=${methodology}`, formData)
    },
    postFileProgramContract (formData, contract, methodology) {
        return Client().post(`${resource}shipment-documents-for-contract/?contract=${contract}&methodology=${methodology}`, formData)
    },
    put (id, guia) {
        let url = `${resource}shipment_documents/${id}/`
        return Client().put(url, guia)
    },    
    getListLiteGuia (operation) {
        let url = `${resource}shipment_documents/number_guides_list/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation=${operation}`
        }
        return Client().get(url)
    },
    patch (id, guia) {
        let url = `${resource}shipment_documents/${id}/`
        return Client().patch(url, guia)
    },
    getEvidence (id) {
        let url = `${resource}shipment_documents_image/`
        if (!isNullBlankUndefined(id)){
            url = url + `?shipment_document=${id}`
        }
        return Client().get(url)
    },
    delete (id) {
        let url = `${resource}shipment_documents/${id}/`
        return Client().delete(url)
    },
    postShipment(data){
        return Client().post(`${resource}shipment_documents/`,data)
    },
    postShipmentProduct(data){
        return Client().post(`${resource}shipment_documents_products_compartments/`,data)
    },
    deleteShipmentProduct(pk){
        return Client().delete(`${resource}shipment_documents_products/${pk}/`)
    },
    patchShipmentProduct(data, pk){
        return Client().patch(`${resource}shipment_documents_products_compartments/${pk}/`,data)
    },
    getUnitWoGuide(operation,shipment_company){
        let url = `${resourceOperation}transport-units-wo-guides/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`
        }
        if (!isNullBlankUndefined(shipment_company)){
            url = url + `&company=${shipment_company}`
        }
        return Client().get(url)
    },
    getDriverWoGuide(operation, date_charge, shipment_company){
        let url = `${resourceOperation}drivers-wo-guides/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`
        }
        if (!isNullBlankUndefined(date_charge)){
            url = url + `&date_charge=${date_charge}`
        }
        if (!isNullBlankUndefined(shipment_company)){
            url = url + `&company=${shipment_company}`
        }
        return Client().get(url)
    },
    getShipmentsDocument (program) {
        let url = `${resource}shipment_documents/`
        if (!isNullBlankUndefined(program)){
            url = url + `?program=${program}`
        }
        return Client().get(url)
    },
    verifySCOP(data){
        return Client().post(`${resource}guides/scop_checker/`,data)
    },
    verifyOrderNumber(data){
        return Client().post(`${resource}guides/order_checker/`,data)
    },
    verifyNumber(data){
        return Client().post(`${resource}guides/number_checker/`,data)
    },
    reportLiquidation (date_range, carrier, operation, route, ordering) {
        let url = `${resource}liquidation-report/?nope=nope`
        if (!isNullBlankUndefined(date_range) && date_range !== ['', ''] && date_range.length !== 0) {
            if (date_range.length === 1) {
                url = url + `&date_start=${date_range[0]}&date_end=${date_range[0]}`
            } else {
                if (date_range[0] <= date_range[1]) {
                    url = url + `&date_start=${date_range[0]}&date_end=${date_range[1]}`
                } else {
                    url = url + `&date_start=${date_range[1]}&date_end=${date_range[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(carrier)){
            url = url + '&carrier=' + carrier.pk;
        }
        if (!isNullBlankUndefined(route)){
            url = url + '&route=' + route.pk;
        }
        if (!isNullBlankUndefined(operation)){
            url = url + '&operations=' + operation;
        }
        if (!isNullBlankUndefined(ordering)){
            ordering = ordering.replace('*document_date*', 'shipment_document_product__shipment_document__shipment_document_date')
            ordering = ordering.replace('*amount_format*', 'amount')
            ordering = ordering.replace('*operation*', 'shipment_document_product__shipment_document__operation__name')
            ordering = ordering.replace('*route*', 'shipment_document_product__shipment_document__route__name')
            ordering = ordering.replace('*origin*', 'shipment_document_product__shipment_document__origin')
            ordering = ordering.replace('*shipment_document_number_in_contract*', 'shipment_document_product__shipment_document__number')
            ordering = ordering.replace('*product*', 'shipment_document_product__product__name')
            url = url + `&ordering=${ordering}`;
        }
        return Client().get(url, {responseType: 'blob'})
    },
}

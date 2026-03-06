import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'differentiations/'
const resource1 = currentBaseURL() + 'receipts/locations/'

export default {
    getDiferenciacion (
        limit, offset, type,
        client, operation, route, transport_company,transport_unit, product,
         shipment_date_charge,methodology, search, with_variation_permissible
    ) {
        let url = ''
        if (type === 'xlsx' || type === 'pdf') {
            url = `${resource}report/${type}/?nope=nope`
        } else {
            url = `${resource}differentiations/?limit=${limit}&offset=${offset}`
        }        
        if (!isNullBlankUndefined(operation)) {
            const operationToString = operation.map(obj => obj.name).join();
            url = url + "&shipment_document_product__shipment_document__operation__name__in=" + operationToString
        }
        if (!isNullBlankUndefined(shipment_date_charge) && shipment_date_charge !== ['', ''] && shipment_date_charge.length !== 0) {
            if (shipment_date_charge.length === 1) {
                url = url + `&shipment_document_product__shipment_document__charge_date__gte=${shipment_date_charge[0]}&shipment_document_product__shipment_document__charge_date__lte=${shipment_date_charge[0]}`
            } else {
                if (shipment_date_charge[0] <= shipment_date_charge[1]) {
                    url = url + `&shipment_document_product__shipment_document__charge_date__gte=${shipment_date_charge[0]}&shipment_document_product__shipment_document__charge_date__lte=${shipment_date_charge[1]}`
                } else {
                    url = url + `&shipment_document_product__shipment_document__charge_date__gte=${shipment_date_charge[1]}&shipment_document_product__shipment_document__charge_date__lte=${shipment_date_charge[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(client)) {
            const clientToString = client.map(obj => obj.pk).join();
            url = url + "&shipment_document_product__shipment_document__operation__company__in=" + clientToString
        }
        if (!isNullBlankUndefined(route)) {
            const routeToString = route.map(obj => obj.pk).join();
            url = url + "&shipment_document_product__shipment_document__rouandate__in=" + routeToString
        }
        if (!isNullBlankUndefined(transport_company)) {
            const transportCompanyToString = transport_company.map(obj => obj.name).join()
            url = url + "&shipment_document_product__shipment_document__shipment_company__party__name=" + transportCompanyToString
        }
        if (!isNullBlankUndefined(transport_unit)) {
            const transportUnitToString = transport_unit.map(obj => obj.name).join()
            url = url + "&shipment_document_product__shipment_document__transport_unit__tractos__name__in=" + transportUnitToString
        }
        if (!isNullBlankUndefined(product)) {
            const productToString = product.map(obj => obj.name).join()
            url = url + "&shipment_document_product__product__name__in=" + productToString
        }
        if (!isNullBlankUndefined(search)){
            url = url + '&search=' + search;
        }
        if (!isNullBlankUndefined(with_variation_permissible) && with_variation_permissible){
            url = url + '&with_variation_permissible_excede=' + with_variation_permissible;
        }
        if (!isNullBlankUndefined(methodology)){
            const methodologyToString = methodology.map(obj => obj.pk).join()
            url = url + '&shipment_document_product__shipment_document__methodology__in=' + methodologyToString;
        }
        if (type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        return Client().get(url)
    },
    getPuntoR (operation) {
        let url = `${resource1}?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + '&operation=' + operation.pk;
        }
        return Client().get(url)
    },
    specialReportByCompanyList (data) {
        return Client().post(`${resource}report_by_company_list/`, data)
    },
    reportControl (operation, data) {
        return Client().post(`${resource}report_by_company/?operation=${operation}`, data, {responseType: 'blob'})
    },
}

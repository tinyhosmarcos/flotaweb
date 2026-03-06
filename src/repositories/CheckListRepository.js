import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'checklist/'
var axiosSourceCheckList

export default {
    getListDataGeneral (limit, offset, client, operation, route, carrier, date_range, state, search, type) {
        let url = ''
        if (type === 'xlsx' || type === 'pdf') {
            url = `${resource}checklist_export/${type}/?nope=nope`
        } else {
            url = `${resource}checklist/?limit=${limit}&offset=${offset}`
        }
        if (!isNullBlankUndefined(search)){
            url = url + '&search=' + search;
        }
        if (!isNullBlankUndefined(date_range) && date_range !== ['', ''] && date_range.length !== 0) {
            if (date_range.length === 1) {
                url = url + `&datetime__gte=${date_range[0]}+00:00&datetime__lte=${date_range[0]}+23:59`
            } else {
                if (date_range[0] <= date_range[1]) {
                    url = url + `&datetime__gte=${date_range[0]}+00:00&datetime__lte=${date_range[1]}+23:59`
                } else {
                    url = url + `&datetime__gte=${date_range[1]}+00:00&datetime__lte=${date_range[0]}+23:59`
                }
            }
        }
        if (!isNullBlankUndefined(client)){
            let operationCompanyPk = []
            for (let i = 0; i < client.length; i++) {
                operationCompanyPk.push(client[i].pk)
            }
            url = url + '&operation__company__in=' + operationCompanyPk.join()
        }
        if (!isNullBlankUndefined(operation)){
            let operationPk = []
            for (let i = 0; i < operation.length; i++) {
                operationPk.push(operation[i].pk)
            }
            url = url + '&operation__in=' + operationPk.join() ;
        }
        if (!isNullBlankUndefined(carrier)){
            let carrierPk = []
            for (let i = 0; i < carrier.length; i++) {
                carrierPk.push(carrier[i].pk)
            }
            url = url + '&company_shipment__carrier__name__in=' + carrierPk.join();
        }
        if (!isNullBlankUndefined(route)){
            let routePk = []
            for (let i = 0; i < route.length; i++) {
                routePk.push(route[i].pk)
            }
            url = url + '&route__in=' + routePk.join();
        }
        if (!isNullBlankUndefined(state)){
            url = url + '&state=' + state.pk;
        }
        if (type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        axiosSourceCheckList = Client().CancelToken.source()
        return Client().get(url, {
            cancelToken: axiosSourceCheckList.token,
        })
    },
    cancelChecklistRequest () {
        if (!isNullBlankUndefined(axiosSourceCheckList)) {
            axiosSourceCheckList.cancel()
        }
    },
    getEvidence (checklist_section_item, label) {
        let url = `${resource}checklist-section-item-image/?nope=nope`
        if (!isNullBlankUndefined(checklist_section_item)){
            url = url + `&checklist_section_item=${checklist_section_item}`
        }
        if (!isNullBlankUndefined(label)){
            url = url + `&label=${label}`
        }
        return Client().get(url)
    },
    getListLite () {
        return Client().get(`${resource}lite/`)
    },
    getOperations () {
        return Client().get(`${resource}companies/operation/`)
    },
    getLocations (op) {
        return Client().get(`${resource}locations/${op}`)
    },
    getCheckListSectionItemns (id) {
        return Client().get(`${resource}checklist_section_items/?id=${id}`)
    },
    getDetailItemSection (id) {
        return Client().get(`${resource}checklist_section_items/${id}`)
    },
    postChecklistLifting (data) {
        return Client().post(`${resource}non-compliance-lifting/`, data)
    },
    patchChecklistLifting (id, data) {
        return Client().patch(`${resource}non-compliance-lifting/${id}/`, data)
    },
    getChecklistLifting () {
        return Client().get(`${resource}non-compliance-lifting/`)
    },
    getCheckListDetailByOption (id, op) {
        let url = `${resource}checklist-by-option/${id}/`
        if (!isNullBlankUndefined(op)){
            url = url + `?op=${op}`
        }
        return Client().get(url)
    },
    getCheckListDetail (id) {
        let url = `${resource}checklist/${id}/`
        return Client().get(url)
    },
    getDetailPdf (id) {
        return Client().get(`${resource}checklist_pdf/${id}`)
    },
    getSectionsLite () {
        return Client().get(`${resource}checklist-sections/`)
    },
    getCheckListLite (operation) {
        let url = `${resource}checklist-number/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation__in=${operation}`
        }
        return Client().get(url)
    },
    patch (data, id) {
        return Client().patch(`${resource}checklist/${id}/`, data)
    },
    patchItemSection (data, id) {
        return Client().patch(`${resource}checklist_section_items/${id}/`, data)
    },
    postImageChecklist (data) {
        let formData = new FormData();
        formData.append("label",data.label)
        formData.append("checklist_section_item",data.checklist_section_item)
        formData.append("image",data.image)
        formData.append("comment","")
        return Client().post(`${resource}checklist-section-item-image/`, formData)
    },
    deleteImageChecklist (id) {
        return Client().delete(`${resource}checklist-section-item-image/${id}/`)
    },
    client () {
        return Client()
    },
    getAPKMobile () {
        return Client().get(`${resource}apk-version/`)
    }
}

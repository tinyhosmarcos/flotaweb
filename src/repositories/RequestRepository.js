import { currentBaseURL, Client } from './clients/petro-peru.js'
import {isNullBlankUndefined} from "../util/reviewData";
const resource = currentBaseURL() + 'quotations/'

export default {
    getData(limit, offset, state, generation_date, stimated_date, search){
        let _url = `${resource}requests/${state.pk}/?nope=nope`
        if (!isNullBlankUndefined(limit)) {
            _url = _url + "&limit="+limit
        }
        if (!isNullBlankUndefined(offset)) {
            _url = _url + "&offset="+offset
        }
        if (!isNullBlankUndefined(search)) {
            _url = _url + "&search="+search
        }
        if(state.pk=="test"){
            _url=`${resource}/requests/?nope=nope&state__in=draft,under_review`
        }
        /*if (!isNullBlankUndefined(state)) {
            _url = _url + "&state="+state.pk
        }*/
        if (!isNullBlankUndefined(generation_date) && generation_date !== ['', ''] && generation_date.length !== 0) {
            if (generation_date.length === 1) {
                _url = _url + `&generation_date__gte=${generation_date[0]}&generation_date__lte=${generation_date[0]}`
            } else {
                if (generation_date[0] <= generation_date[1]) {
                    _url = _url + `&generation_date__gte=${generation_date[0]}&generation_date__lte=${generation_date[1]}`
                } else {
                    _url = _url + `&generation_date__gte=${generation_date[1]}&generation_date__lte=${generation_date[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(stimated_date) && stimated_date !== ['', ''] && stimated_date.length !== 0) {
            if (stimated_date.length === 1) {
                _url = _url + `&stimated_date__gte=${stimated_date[0]}&stimated_date__lte=${stimated_date[0]}`
            } else {
                if (stimated_date[0] <= stimated_date[1]) {
                    _url = _url + `&stimated_date__gte=${stimated_date[0]}&stimated_date__lte=${stimated_date[1]}`
                } else {
                    _url = _url + `&stimated_date__gte=${stimated_date[1]}&stimated_date__lte=${stimated_date[0]}`
                }
            }
        }
        return Client().get(_url)
    },
    getDataDetail(pk){
        let _url = `${resource}requests/${pk}/?nope=nope`
        return Client().get(_url)
    },
    post(data) {
        return Client().post(`${resource}requests/`, data)
    },
    patch(id, data) {
        return Client().patch(`${resource}requests/${id}/`, data)
    },
    postDischargePoint(data){
        return Client().post(`${resource}discharge-plants/`, data)
    },
    patchDischargePoint(id, data){
        return Client().patch(`${resource}discharge-plants/${id}/`, data)
    },
    deleteDischargePoint(id){
        return Client().delete(`${resource}discharge-plants/${id}/`)
    },
    postRequestFiles(data){
        return Client().post(`${resource}request-files/`, data)
    },
    deleteRequestFiles(id) {
        return Client().delete(`${resource}request-files/${id}/`)
    },
    postFileRequirementTec(data){
        return Client().post(`${resource}technical-file/`, data)
    },
    deleteFileRequirementTec(id) {
        return Client().delete(`${resource}technical-file/${id}/`)
    },
	getCommercialTermDocument(request) {
		return Client().get(`${resource}commercial-term/?request=${request}`);
	},
	postCommercialTermDocument(data) {
		return Client().post(`${resource}commercial-term/`, data);
	},
    deleteCommercialTermDocument(pk) {
		return Client().delete(`${resource}commercial-term/${pk}/`);
	},

    postProductRequirement(data){
        return Client().post(`${resource}requirements/`, data)
    },
    patchProductRequirement(data,id){
        return Client().patch(`${resource}requirements/${id}/`, data)
    },
    deleteProductRequirement(id){
        return Client().delete(`${resource}requirements/${id}/`)
    },
    getDetailPdf(id) {
        return Client().get(`${resource}requests/pdf/${id}/`)
    },
    postChargePlant(data) {
        return Client().post(`${resource}plant-requirements/`, data)
    },
    patchChargePlant(data,id){
        return Client().patch(`${resource}plant-requirements/${id}/`, data)
    },
    deleteChargePlant(id){
        return Client().delete(`${resource}plant-requirements/${id}/`)
    },
    getFreightHistory(pk){
        let _url = `${resource}requests-history/${pk}/?nope=nope`
        return Client().get(_url)
    },
}

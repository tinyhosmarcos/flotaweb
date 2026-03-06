import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'differentiations/'
const resource2 = currentBaseURL() + 'shipments/'
const resource3 = currentBaseURL() + 'receipts/'
const resource4 = currentBaseURL() + 'operations/'

export default {
    getVariationTransitTap(operation,locations, date_start, date_end, filter_company,type) {
        let url
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}variation-on-tap-by-date-range/export-pdf/?nope=nope`
        } else {
            url = `${resource}variation-on-tap-by-date-range/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`
        }
        if (!isNullBlankUndefined(locations)){
            url = url + `&locations=${locations}`
        }
        if (!isNullBlankUndefined(filter_company)&&filter_company){
            url = url + `&filter_company=true`
        }
        if (!isNullBlankUndefined(date_start)){
            url = url + `&date_start=${date_start}`
        }
        if (!isNullBlankUndefined(date_end)){
            url = url + `&date_end=${date_end}`
        }
        return Client().get(url)
    },
    getReportVariationTransitTap(operation,locations, date_start, date_end) {
        let url = `${resource}variation-on-tap-by-date-range-pdf/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`
        }
        if (!isNullBlankUndefined(locations)){
            url = url + `&locations=${locations}`
        }
        if (!isNullBlankUndefined(date_start)){
            url = url + `&date_start=${date_start}`
        }
        if (!isNullBlankUndefined(date_end)){
            url = url + `&date_end=${date_end}`
        }
        return Client().get( url, {responseType: "blob"})
    },
    getTopDriverVariation(operation, company, start_date, end_date,type) {
        let url = `${resource}top-ten-driver-by-variation/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}top-ten-driver-by-variation/export-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&date_start=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&date_end=${end_date}`
        }
        return Client().get(url)
    },
    getReportChargeUnChargeLocation (locations, month, year, year_global, month_global) {
        let url = `${resource}gallonage_total_by_location_pdf/?
        months_local=${month}&year_local=${year}&year_global=${year_global}&months_global=${month_global}&location=${locations}`
        return Client().get( url, {responseType: "blob"})
    },
    getVolumeUnCharge(operation, start_date, end_date, type) {
        let url = `${resource}discharged-gallonage-on-tap/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}discharged-gallonage-on-tap/export-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&date_start=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&date_end=${end_date}`
        }
        return Client().get(url)
    },
    getVariationTotalByLocationTap(operation, location, start_date, end_date, type) {
        let url = `${resource}variation-total-on-tap-by-location/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}variation-total-on-tap-by-location/export-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`
        }
        if (!isNullBlankUndefined(location)){
            url = url + `&locations=${location}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&date_start=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&date_end=${end_date}`
        }
        return Client().get(url)
    },
    getChargeUnChargeTotalByLocationTap(operation, location, start_date, end_date) {
        let url = `${resource}volumes-total-by-location-tap/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(location)){
            url = url + `&locations=${location}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&date_start=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&date_end=${end_date}`
        }
        return Client().get(url)
    },
    getVolumeChargeUnChargeByCompany(operation,company, start_date, end_date, type) {
        let url= `${resource}volumes-total-by-company/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}volumes-total-by-company-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            if (!isNullBlankUndefined(type)&&type==='pdf'){
                url = url + `&start_date=${start_date}`
            } else {
                url = url + `&date_start=${start_date}`
            }
        }
        if (!isNullBlankUndefined(end_date)){
            if (!isNullBlankUndefined(type)&&type==='pdf'){
                url = url + `&end_date=${end_date}`
            } else {
                url = url + `&date_end=${end_date}`
            }
        }
        return Client().get(url)
    },
    getVariationNet(operation, product, location, start_date, end_date, filter_company, type) {
        let url = `${resource}net_variation/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}net_variation_pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(filter_company)&&filter_company){
            url = url + `&filter_company=true`
        }
        if (!isNullBlankUndefined(product)){
            url = url + `&product=${product}`
        }
        if (!isNullBlankUndefined(location)){
            url = url + `&location=${location}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getPercentageNet(operation, product, start_date, end_date) {
        let url = `${resource4}operation-product-variation-monthly/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(product)){
            url = url + `&product=${product}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getCountResumeBallot(operation, company, start_date, end_date){
        let url = `${resource3}receipts/counter/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation__name=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&shipment_company__in=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&receipt_ballot_date__gte=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&receipt_ballot_date__lte=${end_date}`
        }
        return Client().get(url)
    },
    getCountResumeGuides(operation, company, start_date, end_date){
        let url = `${resource2}guides/counter/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation__name =${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&shipment_company__in=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&charge_date__gte=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&charge_date__lte=${end_date}`
        }
        return Client().get(url)
    },
}

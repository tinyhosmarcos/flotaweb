import { currentBaseURL, Client } from './clients/petro-peru.js'
import {isNullBlankUndefined} from "../util/reviewData";
const resource = currentBaseURL() + 'checklist/'

export default {
    MostFrequentNoCompliance (operation, company, start_date, end_date, type) {
        let url
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}most_frequent_non_compliance_pdf/?nope=nope`
        } else {
            url = `${resource}most_frequent_non_compliance/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    NoComplianceTop (operation, company, start_date, end_date, type) {
        let url
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}top-ten-non-compliances/export-pdf/?nope=nope`
        } else {
            url = `${resource}top-ten-non-compliances/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    NoComplianceDrivers(operation, company, start_date, end_date, type) {
        let url
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}non_compliance_by_drivers_pdf/?nope=nope`
        } else {
            url = `${resource}non_compliance_by_drivers/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getCheckListUnitCounter (operation, company, start_date, end_date, type) {
        let url
        if (!isNullBlankUndefined(type)&&type==='pdf'){
            url = `${resource}checklist-by-transport-units-pdf/?nope=nope`
        } else {
            url = `${resource}checklist-by-transport-units/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getCountChecklist(operation, company, start_date, end_date){
        let url = `${resource}checklist-counter/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getReportCountChecklist (operation, company, start_date, end_date){
        let url = `${resource}checklist-counter-pdf/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get( url, {responseType: "blob"})
    },
    getCountResumeChecklist(operation, company, start_date, end_date){
        let url = `${resource}checklist-total/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getCountNoCompliance(operation, company, start_date, end_date){
        let url = `${resource}non-compliance-counter/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
    getReportCountNoCompliance (operation, company, start_date, end_date){
        let url = `${resource}non-compliance-counter-pdf/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get( url, {responseType: "blob"})
    },
    getCountResumeNoCompliance(operation, company, start_date, end_date){
        let url = `${resource}non-compliance-total/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.name}`
        }
        if (!isNullBlankUndefined(company)){
            url = url + `&company=${company}`
        }
        if (!isNullBlankUndefined(start_date)){
            url = url + `&start_date=${start_date}`
        }
        if (!isNullBlankUndefined(end_date)){
            url = url + `&end_date=${end_date}`
        }
        return Client().get(url)
    },
}

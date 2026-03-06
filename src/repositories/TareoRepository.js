import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'operations/'

export default {
    export (operation, company, working_date) {
        let url = `${resource}schedule/export/?nope=nope`
        if (!isNullBlankUndefined(operation)) {
            url = url + "&operation="+operation.pk
        }
        if (!isNullBlankUndefined(company)) {
            url = url + "&company="+company.carrier
        }
        if (!isNullBlankUndefined(working_date) && working_date !== ['', ''] && working_date.length !== 0) {
            if (working_date.length === 1) {
                url = url + `&working_date__gte=${working_date[0]}&working_date__lte=${working_date[0]}`
            } else {
                if (working_date[0] <= working_date[1]) {
                    url = url + `&working_date__gte=${working_date[0]}&working_date__lte=${working_date[1]}`
                } else {
                    url = url + `&working_date__gte=${working_date[1]}&working_date__lte=${working_date[0]}`
                }
            }
        }
        return Client().get(url, {responseType: 'blob'})
    },
    getAvailableWorkers (limit, offset, name, operation, date_today, company) {
        let _url = `${resource}available-employees/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(name)) {
            _url = _url + "&name="+name
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join()
            _url = _url + "&operation=" + operationToString;
        }
        if (!isNullBlankUndefined(date_today)){
            _url = _url + `&date_today=${date_today}`;
        }
        if (!isNullBlankUndefined(company)){
            const companyToString = company.map(obj => obj.carrier).join()
            _url = _url + "&company=" + companyToString;
        }
        return Client().get(`${_url}`)
    },
    getRestingWorkers (limit, offset, search, operation, date_today, company) {
        let _url = `${resource}schedule/resting-period/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            _url = _url + "&search="+search
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join()
            _url = _url + "&operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(date_today)){
            _url = _url + `&date_today=${date_today}`;
        }
        if (!isNullBlankUndefined(company)){
            const companyToString = company.map(obj => obj.carrier).join()
            _url = _url + "&company=" + companyToString;
        }
        return Client().get(`${_url}`)
    },
    getWorkingWorkers (limit, offset, search, operation, date_today, company) {
        let _url = `${resource}schedule/working-period/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            _url = _url + "&search="+search
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join()
            _url = _url + "&operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(date_today)){
            _url = _url + `&date_today=${date_today}`;
        }
        if (!isNullBlankUndefined(company)){
            const companyToString = company.map(obj => obj.carrier).join()
            _url = _url + "&company=" + companyToString;
        }
        return Client().get(`${_url}`)
    },
    postWorkSheet(data){
        return Client().post(`${resource}worksheet/`,data)
    },
    updateWorkSheet(data, id){
        return Client().patch(`${resource}worksheet/${id}/`,data)
    },
    getWorkingCounters(operation, company, start_date, end_date, driver, type){
        let _url = `${resource}worksheet-counter/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf') {
            _url = `${resource}worksheet-counter/export-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)) {
            _url = _url + "&operation="+operation.name
        }
        if (!isNullBlankUndefined(company)) {
            _url = _url + "&company="+company
        }
        if (!isNullBlankUndefined(start_date)) {
            _url = _url + "&start_date="+start_date
        }
        if (!isNullBlankUndefined(end_date)) {
            _url = _url + "&end_date="+end_date
        }
        if (!isNullBlankUndefined(driver)) {
            _url = _url + "&driver="+driver.pk
        }
        return Client().get(`${_url}`)
    },
    getScheduleChecking (operation, company, driver, start_date, end_date, type) {
        let _url = `${resource}schedule-checking/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf') {
            _url = `${resource}schedule-checking-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)) {
            _url = _url + "&operation="+operation.name
        }
        if (!isNullBlankUndefined(company)) {
            _url = _url + "&company="+company
        }
        if (!isNullBlankUndefined(driver)) {
            _url = _url + "&driver="+driver
        }
        if (!isNullBlankUndefined(start_date)) {
            _url = _url + "&start_date="+start_date
        }
        if (!isNullBlankUndefined(end_date)) {
            _url = _url + "&end_date="+end_date
        }
        return Client().get(`${_url}`)
    },
    getScheduleByDriver (operation, company, start_date, end_date, type) {
        let _url = `${resource}schedule-by-driver/?nope=nope`
        if (!isNullBlankUndefined(type)&&type==='pdf') {
            _url = `${resource}schedule-by-driver/export-pdf/?nope=nope`
        }
        if (!isNullBlankUndefined(operation)) {
            _url = _url + "&operation="+operation.name
        }
        if (!isNullBlankUndefined(company)) {
            _url = _url + "&company="+company
        }
        if (!isNullBlankUndefined(start_date)) {
            _url = _url + "&start_date="+start_date
        }
        if (!isNullBlankUndefined(end_date)) {
            _url = _url + "&end_date="+end_date
        }
        return Client().get(`${_url}`)
    },
    getReportScheduleByDriver (operation, company, start_date, end_date) {
        let _url = `${resource}schedule-by-driver/?nope=nope`
        if (!isNullBlankUndefined(operation)) {
            _url = _url + "&operation="+operation.name
        }
        if (!isNullBlankUndefined(company)) {
            _url = _url + "&company="+company
        }
        if (!isNullBlankUndefined(start_date)) {
            _url = _url + "&start_date="+start_date
        }
        if (!isNullBlankUndefined(end_date)) {
            _url = _url + "&end_date="+end_date
        }
        return Client().get(_url, {responseType: 'blob'})
    }
}

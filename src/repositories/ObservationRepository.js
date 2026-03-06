import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'observation/'

export default {
    getListDataGeneral (limit, offset, search, date_range, operation, company, type) {
        let url = `${resource}observation/?limit=${limit}&offset=${offset}`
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
        if (!isNullBlankUndefined(operation)){
            url = url + '&operation=' + operation.pk;
        }
        if (!isNullBlankUndefined(company)){
            url = url + '&company_shipment=' + company.pk;
        }
        if (type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        return Client().get(url)
    },
}

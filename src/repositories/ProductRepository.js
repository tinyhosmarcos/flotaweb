import { currentBaseURL, Client } from './clients/petro-peru.js'
import {isNullBlankUndefined} from "../util/reviewData";
const resource = currentBaseURL() + 'products/'

export default {
    getProducts () {
        let url = `${resource}products/`
        return Client().get(url)
    },
    getProductsAll (limit, offset, search) {
        let url = `${resource}products/all/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            url = url + "&search="+search
        }
        return Client().get(url)
    },
    postProduct (data) {
        let url = `${resource}products/`
        return Client().post(url, data)
    },
    updateProduct (data, id) {
        let url = `${resource}products/${id}/`
        return Client().patch(url, data)
    }
}

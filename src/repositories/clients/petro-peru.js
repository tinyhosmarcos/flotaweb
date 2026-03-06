import axios from 'axios'
import { getLocalUserHelper, setAuthorization } from '../../util/helpers.js'
const baseDomain = process.env.VUE_APP_DOM
const baseURL = `${baseDomain}/`

export function currentBaseURL () {
    if (baseDomain === undefined) {
        return '/'
    }
    return baseURL
}

export function Client () {
    if (getLocalUserHelper() !== null && getLocalUserHelper() !== undefined && getLocalUserHelper().token !== undefined) {
        setAuthorization(getLocalUserHelper().token)
    }
    return axios
}

export function ClientFree () {
    return axios
}

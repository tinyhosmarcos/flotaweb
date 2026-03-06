import { currentBaseURL, Client, ClientFree } from './clients/petro-peru.js'
const resource = currentBaseURL() + 'authentication/'

export default {
    login (credentials) {
        return ClientFree().post(`${resource}login/`, credentials)
    },
    loginOut2FirstStage (credentials) {
        return ClientFree().post(`${resource}authenticate/first-stage/`, credentials)
    },
    QRCODE (user_id) {
        return Client().get(`${resource}authenticate/get-qrcode/${user_id}/`)
    },
    loginOut2SecondStage (pin, user_id) {
        return Client().post(`${resource}authenticate/second-stage/${user_id}/`, pin)
    },
    setTFactor (pin) {
        return Client().post(`${resource}set-tfa/`, pin)
    },
    getLocalCharts () {
        const userStr = localStorage.getItem('charts-list')
        if (!userStr) return null
        return JSON.parse(userStr)
    },
    getLocalTFactor () {
        const userStr = localStorage.getItem('set-tfa')
        if (!userStr) return null
        return JSON.parse(userStr)
    },
    getLocalUser () {
        const userStr = localStorage.getItem('user')
        if (!userStr) return null
        return JSON.parse(userStr)
    },
    getLocalPreference () {
        const userStr = localStorage.getItem('user-preferences')
        if (!userStr) return null
        return JSON.parse(JSON.stringify(userStr))
    },
    getExtraDataLocalUser () {
        const userStr = localStorage.getItem('user-extra')
        if (!userStr) return null
        return JSON.parse(userStr)
    },
    getUserPermission () {
        return Client().get(`${resource}user-permissions/`)
    },
    getCurrentUserProfile () {
        return Client().get(`${resource}current-user/`)
    },
    logout () {
        Client().get(currentBaseURL(), {
            transformRequest: (data, headers) => {
                delete headers.common.Authorization
            },
        })
    },
    userCache () {
        location.reload()
    },
}

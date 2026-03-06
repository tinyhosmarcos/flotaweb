import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'authentication/'

export default {
    getPermissionsbyGroup (group, group__name) {
        let _url = `${resource}group-permissions/?nope=nope`
        if (!isNullBlankUndefined(group)) {
            _url = _url + "&group="+group
        }
        if (!isNullBlankUndefined(group__name)) {
            _url = _url + "&group__name="+group__name
        }
        return Client().get(`${_url}`)
    },
    getIndividualPermission (id) {
        return Client().get(`${resource}individual-user-permissions/${id}/`)
    },
    getGroups (limit, offset) {
        let _url = `${resource}groups-list/?nope=nope`
        if(!isNullBlankUndefined(limit)){
            _url = _url + `&limit=${limit}`
        }
        if(!isNullBlankUndefined(offset)){
            _url = _url + `&offset=${offset}`
        }
        return Client().get(`${_url}`)
    },
    getAllPermissions () {
        let _url = `${resource}permissions-list/?nope=nope`
        return Client().get(`${_url}`)
    },
    updatePermissionUser(id, data) {
        return Client().patch(`${resource}user-permissions/${id}/`, { user_permissions: data})
    },
}

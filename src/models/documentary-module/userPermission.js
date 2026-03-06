/* eslint-disable */
export default class UserPermissionModel {
    user_permissions = []
    user_group = []
    user = {
        company: {
            id: '',
            name: '',
            type: ''
        },
        email: '',
        employee_name: '',
        first_name: '',
        id: '',
        is_staff: '',
        is_superuser: '',
        is_tfa_active: '',
        last_name: '',
        username: ''
    }
    token
    operator = {
        company_id: '',
        company_name: '',
        id: '',
        is_staff: ''
    }
    construct () {}
}
/* eslint-disable */
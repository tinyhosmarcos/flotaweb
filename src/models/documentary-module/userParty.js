/* eslint-disable */
import UserModel from './user.js'
export default class UserParty {
    name
    id
    user = new UserModel()
    party_identifiers = [
        {
            code: '',
            identifier: "",
            identifier_number: '',
            identifier_due_date: null,
            identifier_expedition_date: null
        }
    ]
    identifierObject
    employee = {
        company: '',
        companyObject: '',
        companyUnit: '',
        is_staff: false,
        supervisor: false,
        inspector: false,
        driver: false,
        operator: false,
        unit_chief: false,
        record_number: ''
    }
    operations = {        
        supervisor: [],
        driver: [],
        operator: [],
        inspector: [],
        is_staff: []
    }
    construct () {}
}
/* eslint-disable */
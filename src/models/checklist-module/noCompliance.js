/* eslint-disable */
import NoComplianceItemModel from "./noComplianceItem.js"
export default class NoComplianceModel {
    pk
    item = new NoComplianceItemModel()
    state
    // extra data
    non_compliance_image = ''
    compliance_image = ''
    observation_lifting_image = ''
    updated_by
    updated
    created
    liftings = []
    liftingsPictures = []
    showPictures = false
    created_by
    observation_lifting
    extensions_made
    reason_extension
    construct () {}
}
/* eslint-disable */
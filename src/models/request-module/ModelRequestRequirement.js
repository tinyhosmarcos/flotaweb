/* eslint-disable */
export default class ModelRequestRequirement {
    pk
    id
    discharge_plant
    product
    monthly_quantity = ""
    monthly_quantity_format = ""
    variation_limit
    methodology
    discharging_mode
    total = ""
    total_format = ""
    service_term
    plants_requirement = []
    plant
    plant_main
    freight_comment
    freight = null
    suggested_freight = null
    main_plant
    radioGroup
    vol_obs = false
    vol_60 = false
    construct () {}
}
/* eslint-disable */
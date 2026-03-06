/* eslint-disable */
export default class ModelRequestDischargePlant {
    id
    request
    reference
    latitude
    longitude
    address
    zone
    district
    province
    department
    register_hydrocarbon
    vol_type
    variation_limit
    vol_obs
    vol_60
    methodology
    requirements = []
    technical_requirements
    discharging_mode
    additional_specification
    cistern_max_age
    capacity
    capacity_range
    number_compartments
    number_compartments_detail = []
    compartment
    epoxed
    comment
    age
    technical_requirements_tracto = []
    technical_requirements_tracto_select = 'NO'
    technical_requirements_tracto_form = []
    technical_requirements_driver = []
    technical_requirements_driver_select= 'NO'
    technical_requirements_driver_form = []
    technical_requirements_truck = []
    technical_requirements_truck_select= 'NO'
    technical_requirements_truck_form = []
    technical_requirements_cistern = []
    technical_requirements_cistern_select= 'NO'
    technical_requirements_cistern_form = []
    technical_requirements_supervisor = []
    technical_requirements_supervisor_select= 'NO'
    technical_requirements_supervisor_form = []
    location = {
        coordinates : []
    }
    construct () {}
}
/* eslint-disable */
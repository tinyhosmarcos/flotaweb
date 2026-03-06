/* eslint-disable */
import BasicModel from "../BasicModel";

export default class SubPlanModel {
    pk
    name
    company = new BasicModel()
    carrier = new BasicModel()
    operation = new BasicModel()
    origin = new BasicModel()
    destination = new BasicModel()
    number_vehicles
    created_by
    updated_by
    planning
    planning_id
    charge_date
    planned_date
    construct () {}
}
/* eslint-disable */
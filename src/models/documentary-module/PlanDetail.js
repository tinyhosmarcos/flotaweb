/* eslint-disable */
import RouteModel from "./route";
import BasicModel from "../BasicModel";

export default class PlanDetailModel {
    pk
    name
    state
    operation = new BasicModel()
    route = new RouteModel()
    customer = new BasicModel()
    charge_date
    planned_date
    volume
    number_vehicles
    subplannings = []
    draft_group
    construct () {}
}
/* eslint-disable */
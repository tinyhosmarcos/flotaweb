/* eslint-disable */
import PositionModel from "./PositionModel";

export default class RouteModel {
    pk
    name
    origin = new PositionModel()
    destination = new PositionModel()
    construct () {}
}
/* eslint-disable */
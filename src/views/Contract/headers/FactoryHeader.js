import headerContract from "./headerContract";
import headerControl from "./headerControl";
import headerControlRequest from "./headerControlRequest";

const HEADERS = {
    contract: headerContract,
    control: headerControl,
    controlRequest: headerControlRequest
}
export default {
    get (value) {
        return HEADERS[value]
    },
}

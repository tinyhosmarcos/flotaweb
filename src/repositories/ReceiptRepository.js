import { currentBaseURL, Client } from './clients/petro-peru.js'
import {isNullBlankUndefined} from "../util/reviewData";
const resource = currentBaseURL() + 'receipts/'

export default {
    getReport (inicio, fin, operation) {
        return Client().get(`${resource}ballots_by_date/${inicio}/${fin}/?operation=${operation}`)
    },
    crearBol (idBoleta, boleta) {
        return Client().put(`${resource}ballot_receipt/${idBoleta}/`,boleta)
    },
    createBoletaWeight(idBoleta, boleta) {
        return Client().patch(`${resource}ballot_receipt/${idBoleta}/`,boleta)
    },
    getBol (idBoleta) {
        return Client().get(`${resource}ballot_receipt/${idBoleta}/`)
    },
    getFileBol(idBoleta) {
        return Client().get(`${resource}receipt-ballot/load-pdf/${idBoleta}/`)
    },
    postFileBol(idBoleta,data) {
        let formData = new FormData
        formData.append("file",data);
        return Client().post(`${resource}receipt-ballot/load-pdf/${idBoleta}/`,formData)
    },
    getCompartments (idBoleta) {
        return Client().get(`${resource}compartment/detail/${idBoleta}/`)
    },
    crearComp (compart) {
        return Client().post(`${resource}update_compartment/`,compart)
    },
    editVol (compart) {
        return Client().put(`${resource}update_compartment/`,compart)
    },
    getPuntoR (operation) {
        let url = `${resource}locations/?nope=nope&is_active=true`
        if (!isNullBlankUndefined(operation)){
            url = url + '&operation_id=' + operation.pk;
        }
        return Client().get(url)
    },
    eliminarCompartimento(idComp){
        return Client().delete(`${resource}delete_compartment/${idComp}/`)
    }
}

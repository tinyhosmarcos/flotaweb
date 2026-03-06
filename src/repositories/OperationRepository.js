import { currentBaseURL, Client } from './clients/petro-peru.js'
import { isNullBlankUndefined } from '../util/reviewData.js'
const resource = currentBaseURL() + 'operations/'

export default {
    getRegimens () {
        return Client().get(`${resource}regimes/`)
    },
    getRegimensAll (limit, offset, search) {
        let url = `${resource}regimes/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)) {
            url = url + "&search="+search
        }
        return Client().get(url)
    },
    postRegimens (data) {
        return Client().post(`${resource}regimes/`,data)
    },
    updateRegimens (data, id) {
        return Client().patch(`${resource}regimes/${id}/`,data)
    },
    getList (limit, offset) {
        let url = `${resource}checklist/?limit=${limit}&offset=${offset}`
        return Client().get(url)
    },
    getDataOperations (limit, offset, search, company__party__name) {
        let url = `${resource}operations/list/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)){
            url = url + `&search=${search}`;
        }
        if (!isNullBlankUndefined(company__party__name)){
            url = url + `&company__party__name=${company__party__name.name}`;
        }
        return Client().get(url)
    },
    postScheduled (data) {
        return Client().post(`${resource}schedule/`, data)
    },
    patchScheduled (id, data) {
        return Client().patch(`${resource}schedule/${id}/`, data)
    },
    postTicket(data) {
        return Client().post(`${resource}ticket/`, data)
    },
    getScheduledHistory(today, operation) {
        let url = `${resource}schedule/?date_end__lte=${today}`;
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation.pk}`;
        }
        return Client().get(url)
    },
    getScheduled(limit, offset,search,date_start, date_end,
                 date_rest_start, is_active, operation, company, today) {
        let url = `${resource}schedule/?limit=${limit}&offset=${offset}
        &date_start__lte=${today}&date_end__gt=${today}`;
        if (!isNullBlankUndefined(search)){
            url = url + `&search=${search}`;
        }
        if (!isNullBlankUndefined(company)){
            const companyToString = company.map(obj => obj.carrier).join()
            url = url + "&operation_driver__driver__company__in=" + companyToString;
        }
        if (!isNullBlankUndefined(is_active)){
            url = url + `&is_active=${is_active}`;
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join()
            url = url + "&operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(date_start) && date_start !== ['', ''] && date_start.length !== 0) {
            if (date_start.length === 1) {
                url = url + `&date_start__gte=${date_start[0]}&date_start__lte=${date_start[0]}`
            } else {
                if (date_start[0] <= date_start[1]) {
                    url = url + `&date_start__gte=${date_start[0]}&date_start__lte=${date_start[1]}`
                } else {
                    url = url + `&date_start__gte=${date_start[1]}&date_start__lte=${date_start[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(date_end) && date_end !== ['', ''] && date_end.length !== 0) {
            if (date_end.length === 1) {
                url = url + `&date_end__gte=${date_end[0]}&date_end__lte=${date_end[0]}`
            } else {
                if (date_end[0] <= date_end[1]) {
                    url = url + `&date_end__gte=${date_end[0]}&date_end__lte=${date_end[1]}`
                } else {
                    url = url + `&date_end__gte=${date_end[1]}&date_end__lte=${date_end[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(date_rest_start) && date_rest_start !== ['', '']) {
            if (date_rest_start.length === 1) {
                url = url + `&date_rest_start__gte=${date_rest_start[0]}`
            } else {
                if (date_rest_start[0] <= date_rest_start[1]) {
                    url = url + `&date_rest_start__gte=${date_rest_start[0]}&date_rest_start__lte=${date_rest_start[1]}`
                }
            }
        }
        return Client().get(url)
    },
    getWorkSheet(operation_driver__driver,
                 operation_operator__operator,
                 operation_supervisor__supervisor){
        let url = `${resource}worksheet/`
        if (!isNullBlankUndefined(operation_driver__driver)){
            url = url + `?operation_driver__driver=${operation_driver__driver}`;
        }
        if (!isNullBlankUndefined(operation_operator__operator)){
            url = url + `?operation_operator__operator=${operation_operator__operator}`;
        }
        if (!isNullBlankUndefined(operation_supervisor__supervisor)){
            url = url + `?operation_supervisor__supervisor=${operation_supervisor__supervisor}`;
        }
        return Client().get(url)
    },
    getRelievesAvailable(operation, driver__company, date_relieve){
        let url = `${resource}available-drivers-relievers/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(driver__company)){
            url = url + `&driver__company=${driver__company}`;
        }
        if (!isNullBlankUndefined(date_relieve)){
            url = url + `&date_relieve=${date_relieve}`;
        }
        return Client().get(url)
    },
    postRelieves(data){
        return Client().post(`${resource}relieves/`,data)
    },
    getOperations (pk) {
        return Client().get(`${resource}operations_list/${pk}/`)
    },
    getOperationsOperations () {
        return Client().get(`${resource}operations_list/`)
    },
    getOperationsList (company__party__name) {
        let url = `${resource}operations/list/?nope=nope`
        if (!isNullBlankUndefined(company__party__name)){
            url = url + `&company__party__name__in=${company__party__name}`;
        }
        return Client().get(url)
    },
    getOperationsCarrierActive (operation) {
        let url = `${resource}operation-carrier/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation=${operation}`;
        }
        return Client().get(url)
    },
    getOperationsCarrier (carrier, operation) {
        let url = `${resource}operation-carrier/all/`
        if (!isNullBlankUndefined(carrier)){
            url = url + `?carrier=${carrier}`;
        }
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation=${operation}`;
        }
        return Client().get(url)
    },
    postOperationsCarrier (data) {
        return Client().post(`${resource}operation-carrier/`, data)
    },
    postOperationsService (data) {
        return Client().post(`${resource}operation-service-provider/`, data)
    },
    updateOperationsCarrier (data, id) {
        return Client().patch(`${resource}operation-carrier/${id}/`, data)
    },
    updateOperationsService (data, id) {
        return Client().patch(`${resource}operation-service-provider/${id}/`, data)
    },
    getOperatorsByOperation (operation) {
        let url = `${resource}operators_by_operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + operation;
        }
        return Client().get(url)
    },
    getOperationsDriver (driver) {
        let url = `${resource}operation_driver/`
        if (!isNullBlankUndefined(driver)){
            url = url + driver +'/';
        }
        return Client().get(url)
    },
    getSupervisoresByOperation (operation) {
        let url = `${resource}supervisors_by_operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + operation;
        }
        return Client().get(url)
    },
    getOperationsSupervisor (supervisor) {
        let url = `${resource}operation_supervisor/`
        if (!isNullBlankUndefined(supervisor)){
            url = url + supervisor +'/';
        }
        return Client().get(url)
    },
    getListOperationsSupervisor (operation) {
        let url = `${resource}operation_supervisor/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation=${operation}`;
        }
        return Client().get(url)
    },
    getListOperationsOperator (operation) {
        let url = `${resource}operation_operator/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation=${operation}`;
        }
        return Client().get(url)
    },
    getListOperationsInspector (operation) {
        let url = `${resource}operation_inspector/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation=${operation}`;
        }
        return Client().get(url)
    },
    getListOperationsDriver (operation, driver) {
        let url = `${resource}operation_driver/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(driver)){
            url = url + `&driver=${driver}`;
        }
        return Client().get(url)
    },
    getListOperationsProductMuliple (operation, listOperation) {
        let url = `${resource}operation-product/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(listOperation)){
            url = url + `&operations_list=${listOperation}`;
        }
        return Client().get(url)
    },
    getListOperationsProduct (operation, product) {
        let url = `${resource}operation-product/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(product)){
            url = url + `&product=${product}`;
        }
        return Client().get(url)
    },
    postProductOperation(data){
        return Client().post(`${resource}operation-product/`,data)
    },
    updateProductOperation(data, id){
        return Client().patch(`${resource}operation-product/${id}/`,data)
    },
    deleteProductOperation(id){
        return Client().delete(`${resource}operation-product/${id}/`)
    },
    getListOperationsUnit (operation, transport_unit) {
        let url = `${resource}operation_transport_unit/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(transport_unit)){
            url = url + `&transport_unit=${transport_unit}`;
        }
        return Client().get(url)
    },
    getInspectorsByOperation (operation) {
        let url = `${resource}inspector_by_operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + operation;
        }
        return Client().get(url)
    },
    getCompaniesCarrierbyOperation(operation){ // Filtro: Empresa de transporte
        let url = `${resource}operation-carrier/all/`
        // let url = `${resource}carrier_by_operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operations=${operation}`;
        }
        return Client().get(url)
    },
    getCompaniesServicebyOperation(operation){
        let url = `${resource}service-provider-by-operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + operation;
        }
        return Client().get(url)
    },
    getCompaniesServicebyMultipleOperation(operation){
        let url = `${resource}service-provider-by-operation/`
        if (!isNullBlankUndefined(operation)){
                url = url + "?operation__in" + operation
        }
        return Client().get(url)
    },
    getCompaniesOperationByCarrier(carrier){
        let url = `${resource}operation-by-carrier/`
        if (!isNullBlankUndefined(carrier)){
            url = url + `?carrier_id=${carrier}`;
        }
        return Client().get(url)
    },
    getCompaniesOperationByServiceCompany(carrier){
        let url = `${resource}operation-service-provider/`
        if (!isNullBlankUndefined(carrier)){
            url = url + `?service_provider=${carrier}`;
        }
        return Client().get(url)
    },
    getAllCompaniesOperationByServiceCompany(carrier){
        let url = `${resource}operation-service-provider/all/`
        if (!isNullBlankUndefined(carrier)){
            url = url + `?service_provider=${carrier}`;
        }
        return Client().get(url)
    },
    getDriverByOperation(operation){
        let url = `${resource}drivers_by_operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + operation;
        }
        return Client().get(url)
    },
    getTransportUnityByOperation(operation){
        let url = `${resource}transport_unit_by_operation/`
        if (!isNullBlankUndefined(operation)){
            url = url + operation;
        }
        return Client().get(url)
    },
    getTransportUnityByOperationLite(operation){ // Filtro: Placa
        let url = `${resource}operation-transport-unit/lite/`
        if (!isNullBlankUndefined(operation)){
            url = url + `?operation__in=${operation}`;
        }
        return Client().get(url)
    },
    getOperationsOperator (operator) {
        let url = `${resource}operation_operator/`
        if (!isNullBlankUndefined(operator)){
            url = url + operator +'/';
        }
        return Client().get(url)
    },
    getOperationsTicket (limit, offset, search, date_today, operation, company) {
        let url = `${resource}ticket/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)){
            url = url + '&search=' + search;
        }
        if (!isNullBlankUndefined(date_today)){
            url = url + '&date_today=' + date_today;
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join()
            url = url + "&operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(company)){
            const companyToString = company.map(obj => obj.carrier).join()
            url = url + "&operation_driver__driver__company__in=" + companyToString;
        }
        return Client().get(url)
    },
    getOperationsTicketHistory (date_end__gte) {
        let url = `${resource}ticket/`
        if (!isNullBlankUndefined(date_end__gte)){
            url = url + '?date_end__lt=' + date_end__gte;
        }
        return Client().get(url)
    },
    getSettings(operation){
        return Client().get(`${resource}operations/settings/?operation=${operation}`)
    },
    patchSettings(data, id){
        return Client().patch(`${resource}operations/settings/${id}/`,data);
    },
    postOperation(data){
        return Client().post(`${resource}operations/`,data)
    },
    updateOperation(data,id){
        return Client().patch(`${resource}operations/${id}/`,data)
    },
    postUnitTransportOperation(data){
        return Client().post(`${resource}operation_transport_unit/`,data)
    },
    updatedUnitTransportOperation(data, id){
        return Client().patch(`${resource}operation_transport_unit/${id}/`,data)
    },
    postInspectorOperation(data){
        return Client().post(`${resource}operation_inspector/`,data)
    },
    updateInspectorOperation(data,id){
        return Client().patch(`${resource}operation_inspector/${id}/`,data)
    },
    postOperatorOperation(data){
        return Client().post(`${resource}operation_operator/`,data)
    },
    updateOperatorOperation(data,id){
        return Client().patch(`${resource}operation_operator/${id}/`,data)
    },
    postSupervisorOperation(data){
        return Client().post(`${resource}operation_supervisor/`,data)
    },
    updateSupervisorOperation(data,id){
        return Client().patch(`${resource}operation_supervisor/${id}/`,data)
    },
    postDriverOperation(data){
        return Client().post(`${resource}operation_driver/`,data)
    },
    updateDriverOperation(data,id){
        return Client().patch(`${resource}operation_driver/${id}/`,data)
    },
    importOperations(data){
        return Client().post(`${resource}operations/import/`,data)
    },
    getProductFreight(operation, carrier, product){
        let url = `${resource}operation-product-freight/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(product)){
            url = url + `&product=${product}`;
        }
        if (!isNullBlankUndefined(carrier)){
            url = url + `&carrier=${carrier}`;
        }
        return Client().get(url)
    },
    postProductFreight(data){
        return Client().post(`${resource}operation-product-freight/`,data)
    },
    updateProductFreight(data, id){
        return Client().patch(`${resource}operation-product-freight/${id}/`,data)
    },
    getProductVariation(operation, product){
        let url = `${resource}operation-product-variation/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        if (!isNullBlankUndefined(product)){
            url = url + `&product=${product}`;
        }
        return Client().get(url)
    },
    getProductVariationActive(operation, product, dateDocument){
        let url = `${resource}operation-product-variation/?date_start__lte=${dateDocument}&date_end__gt=${dateDocument}&operation=${operation}&product=${product}`
        return Client().get(url)
    },
    postProductVariation(data){
        return Client().post(`${resource}operation-product-variation/`,data)
    },
    updateProductVariation(data, id){
        return Client().patch(`${resource}operation-product-variation/${id}/`,data)
    },
    getRuteOperation(operation){
        let url = `${resource}operations/routes/all/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation__in=${operation}`;
        }
        return Client().get(url)
    },
    getRute(operation, operation__company ){ //Filtro: Ruta
        let url = `${resource}operations/routes/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + "&operation__in=" + operation;
        }
        if (!isNullBlankUndefined(operation__company )){
            url = url + `&operation__company__in=${operation__company}`;
        }
        return Client().get(url)
    },
    postRuteOperation(data){
        return Client().post(`${resource}operations/routes/`,data)
    },
    updateRuteOperation(data, id){
        return Client().patch(`${resource}operations/routes/${id}/`,data)
    },
    getDraftPlanning(limit, offset,search){
        let url = `${resource}plannings/draft/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)){
            url = url + `&search=${search}`;
        }
        return Client().get(url)
    },
    getPlanning(limit, offset,search, client, operation, charge_date, planned_date, type){
        let url = `${resource}plannings/?limit=${limit}&offset=${offset}&state=posted`
        if(type === 'xlsx') {
            url = `${resource}plannings/export/?nope=nope`
        }
        if (!isNullBlankUndefined(search)){
            url = url + `&search=${search}`;
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join(',');
            url = url + "&route__operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(client)){
            const clientToString = client.map(obj => obj.pk).join(',');
            url = url + "&route__operation__company__in=" + clientToString;
        }
        if (!isNullBlankUndefined(charge_date) && charge_date !== ['', ''] && charge_date.length !== 0) {
            if (charge_date.length === 1) {
                url = url + `&charge_date__gte=${charge_date[0]}&charge_date__lte=${charge_date[0]}`
            } else {
                if (charge_date[0] <= charge_date[1]) {
                    url = url + `&charge_date__gte=${charge_date[0]}&charge_date__lte=${charge_date[1]}`
                } else {
                    url = url + `&charge_date__gte=${charge_date[1]}&charge_date__lte=${charge_date[0]}`
                }
            }
        }
        if (!isNullBlankUndefined(planned_date) && planned_date !== ['', ''] && planned_date.length !== 0) {
            if (planned_date.length === 1) {
                url = url + `&planned_date__gte=${planned_date[0]}&planned_date__lte=${planned_date[0]}`
            } else {
                if (planned_date[0] <= planned_date[1]) {
                    url = url + `&planned_date__gte=${planned_date[0]}&planned_date__lte=${planned_date[1]}`
                } else {
                    url = url + `&planned_date__gte=${planned_date[1]}&planned_date__lte=${planned_date[0]}`
                }
            }
        }
        if(type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        return Client().get(url)
    },
    getPlanningDetail(pk) {
        return Client().get(`${resource}plannings/${pk}`)
    },
    getPlanningDraftGroupDetail(draft_group){
        let url_ = `${resource}plannings/draft/${draft_group}/`
        return Client().get(url_)
    },
    postPlanning(data){
        return Client().post(`${resource}plannings/`,data)
    },
    deletePlanning(id){
        return Client().delete(`${resource}plannings/${id}/`)
    },
    getSubPlanning(limit, offset, client, operation, route, transport, date_range, search){
        let url = `${resource}subplannings-wo-program/?limit=${limit}&offset=${offset}`
        if (!isNullBlankUndefined(search)){
            url = url + `&search=${search}`;
        }
        if (!isNullBlankUndefined(client)){
            const clientToString = client.map(obj => obj.pk).join();
            url = url + "&planning__route__operation__company__in=" + clientToString;
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join();
            url = url + "&planning__route__operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(route)){
            const routeToString = route.map(obj => obj.pk).join();
            url = url + "&planning__route__in=" + routeToString;
        }
        if (!isNullBlankUndefined(transport)){
            const transportToString = transport.map(obj => obj.carrier).join();
            url = url + "&company__in=" + transportToString;
        }
        if (!isNullBlankUndefined(date_range) && date_range !== ['', ''] && date_range.length !== 0) {
            if (date_range.length === 1) {
                url = url + `&planning__charge_date__gte=${date_range[0]}&planning__charge_date__lte=${date_range[0]}`
            } else {
                if (date_range[0] <= date_range[1]) {
                    url = url + `&planning__charge_date__gte=${date_range[0]}&planning__charge_date__lte=${date_range[1]}`
                } else {
                    url = url + `&planning__charge_date__gte=${date_range[1]}&planning__charge_date__lte=${date_range[0]}`
                }
            }
        }
        return Client().get(url)
    },
    postSubPlanning(data){
        return Client().post(`${resource}subplannings/`,data)
    },
    updateSubPlanning(data, id){
        return Client().patch(`${resource}subplannings/${id}/`,data)
    },
    updatePlanning(data, id){
        return Client().patch(`${resource}plannings/${id}/`,data)
    },
    getNumberUnitsPlannig(operation, volume){
        let url = `${resource}plannings/number-vehicles/?operation=${operation}&volume=${volume}`;
        return Client().get(url)
    },
    postDraft(data){
        return Client().post(`${resource}plannings/draft/`,data)
    },
    updateDraft(data, id){
        return Client().patch(`${resource}plannings/draft/${id}/`,data)
    },
    deleteDraft(id){
        return Client().delete(`${resource}plannings/draft/${id}/`)
    },
    getProgram(limit, offset, state, state__in,client, operation, route, transport, date_range, search,type){
        let url = `${resource}programs/?limit=${limit}&offset=${offset}`
        if(type === 'xlsx') {
            url = `${resource}programs/export/?nope=nope`
        }
        if (!isNullBlankUndefined(state)){
            url = url + `&state=${state}`;
        }
        if (!isNullBlankUndefined(state__in)){
            url = url + `&ready_states=${state__in}`;
        }
        if (!isNullBlankUndefined(search)){
            url = url + `&search=${search}`;
        }
        if (!isNullBlankUndefined(client)){
            const clientToString = client.map(obj => obj.pk).join(',');
            url = url + "&subplanning__planning__route__operation__company__in=" + clientToString;
        }
        if (!isNullBlankUndefined(operation)){
            const operationToString = operation.map(obj => obj.pk).join(',');
            url = url + "&subplanning__planning__route__operation__in=" + operationToString;
        }
        if (!isNullBlankUndefined(route)){
            const routeToString = route.map(obj => obj.pk).join();
            url = url + "&subplanning__planning__route__in=" + routeToString;
        }
        if (!isNullBlankUndefined(transport)){
            const transportToString = transport.map(obj => obj.carrier).join();
            url = url + "&subplanning__company__in=" + transportToString;
        }
        if (!isNullBlankUndefined(date_range) && date_range !== ['', ''] && date_range.length !== 0) {
            if (date_range.length === 1) {
                url = url + `&subplanning__planning__charge_date__gte=${date_range[0]}&subplanning__planning__charge_date__lte=${date_range[0]}`
            } else {
                if (date_range[0] <= date_range[1]) {
                    url = url + `&subplanning__planning__charge_date__gte=${date_range[0]}&subplanning__planning__charge_date__lte=${date_range[1]}`
                } else {
                    url = url + `&subplanning__planning__charge_date__gte=${date_range[1]}&subplanning__planning__charge_date__lte=${date_range[0]}`
                }
            }
        }
        if(type === 'xlsx') {
            return Client().get(url, {responseType: 'blob'})
        }
        return Client().get(url)
    },
    getProgramDetail(pk){
        return Client().get(`${resource}programs/${pk}/`)
    },
    postProgram(data){
        return Client().post(`${resource}programs/`,data)
    },
    updateProgram(data, id){
        return Client().patch(`${resource}programs/${id}/`,data)
    },
    deleteProgram(id){
        return Client().delete(`${resource}programs/${id}/`)
    },
    checkerPlanning(data) {
        return Client().post(`${resource}plannings-checker/`,data)
    },
    getListOperationsMethodology (operation) {
        let url = `${resource}operations/methodologies/?nope=nope`
        if (!isNullBlankUndefined(operation)){
            url = url + `&operation=${operation}`;
        }
        return Client().get(url)
    },
    postMethodologyOperation(data){
        return Client().post(`${resource}operations/methodologies/`,data)
    },
    updateMethodologyOperation(data, id){
        return Client().patch(`${resource}operations/methodologies/${id}/`,data)
    },
    deleteMethodologyOperation(id){
        return Client().delete(`${resource}operations/methodologies/${id}/`)
    },
    getAPKMobile () {
        return Client().get(`${resource}apk-version/`)
    }
}

import { currentBaseURL, Client } from "./clients/petro-peru.js";
import { isNullBlankUndefined } from "../util/reviewData";
const resource = currentBaseURL() + "operations/";

export default {
	getContracts(
		limit,
		offset,
		search,
		client,
		operation,
		carrier,
		state,
		contract_type,
		expedition_date,
		expiration_date,
		carrier_id,
		type,
		typeFormat,
	) {
		let url = `${resource}contracts/?nope=nope`;
		if (typeFormat === "pdf") {
			url = `${resource}contracts/export-pdf/?nope=nope`;
		} else if (typeFormat === "xlsx") {
			url = `${resource}contracts/export-xlsx/?nope=nope`;
		}else if (state.pk === "done"){
			url = `${resource}contracts/completed/?nope=nope`;
		}else if (contract_type.pk === "direct"){
			url = `${resource}contracts/direct-contracts/?nope=nope`;
		} else if (contract_type.pk === "contingency"){
			url = `${resource}contracts/contigency-contracts/?nope=nope`;
		} 
		if (!isNullBlankUndefined(limit)) {
			url = url + `&limit=${limit}`;
		}
		if (!isNullBlankUndefined(offset)) {
			url = url + `&offset=${offset}`;
		}
		if (!isNullBlankUndefined(search)) {
			url = url + `&search=${search}`;
		}
		if (!isNullBlankUndefined(type)) {
			url = url + `&type=${type}`;
		}
		if (!isNullBlankUndefined(client)) {
			const clientToString = client.map(obj => obj.pk).join(',');
			url = url + "&operations__company__in=" + clientToString;
		}
		if (!isNullBlankUndefined(operation)) {
			const operationToString = operation.map(obj => obj.name).join(',');
			url = url + "&operations__name__in=" + operationToString;
		}
		if (!isNullBlankUndefined(carrier)) {
			const carrierToString = carrier.map(obj => obj.name).join(',');
			console.log(carrierToString)
			url = url + "&carrier__party__name__in=" + carrierToString;
		}
		if (!isNullBlankUndefined(carrier_id)) {
			url = url + `&carrier=${carrier_id}`;
		}
		// if (!isNullBlankUndefined(state)){
		// 	url = url + '&state=' + state.pk;
		// }
		// if (!isNullBlankUndefined(contract_type)) {
		// 	url = url + `&type_contract=${contract_type.pk}`;
		// }
		if (!isNullBlankUndefined(expedition_date)) {
			url = url + `&expedition_date__lt=${expedition_date}`;
		}
		if (!isNullBlankUndefined(expiration_date)) {
			url = url + `&expiration_date__gt=${expiration_date}`;
		}
		if (typeFormat === "xlsx") {
			return Client().get(url, { responseType: "blob" });
		}
		return Client().get(url);
	},
	getDetailContracts(pk, range_date, range_by_month) {
		let url = `${resource}contracts/${pk}/?nope=nope`;
		if (!isNullBlankUndefined(range_date) && range_date !== ["", ""] && range_date.length !== 0) {
			if (range_date.length === 1) {
				url = url + `&date_start__gte=${range_date[0]}&date_end__lte=${range_date[0]}`;
			} else {
				if (range_date[0] <= range_date[1]) {
					url = url + `&date_start__gte=${range_date[0]}&date_end__lte=${range_date[1]}`;
				} else {
					url = url + `&date_start__gte=${range_date[1]}&date_end__lte=${range_date[0]}`;
				}
			}
		} else {
			if (!isNullBlankUndefined(range_by_month) && range_by_month !== ["", ""] && range_by_month.length !== 0) {
				let obtain_first_date;
				let obtain_second_date;
				
				if (range_by_month.length === 1) {
					obtain_first_date = range_by_month[0].split("-"); //crea nuevo array con año y fecha
					let days_of_month =  new Date(obtain_first_date[0], obtain_first_date[1], 0).getDate() //método para obtener número de días en el mes obtenido
	
					url = url + `&date_start__gte=${range_by_month[0]}-01&date_end__lte=${range_by_month[0]}-${days_of_month}`;
				} else {
					obtain_first_date = range_by_month[0].split("-"); //crea nuevo array con año y fecha
					obtain_second_date = range_by_month[1].split("-"); //crea nuevo array con año y fecha 2
					let days_first_month =  new Date(obtain_first_date[0], obtain_first_date[1], 0).getDate() //método para obtener número de días en el mes obtenido
					let days_second_month = new Date(obtain_second_date[0], obtain_second_date[1], 0).getDate() //método para obtener número de días en el mes obtenido
	
					if (range_by_month[0] <= range_by_month[1]) {
						url = url + `&date_start__gte=${range_by_month[0]}-01&date_end__lte=${range_by_month[1]}-${days_second_month}`;
					} else {
						url = url + `&date_start__gte=${range_by_month[1]}-01&date_end__lte=${range_by_month[0]}-${days_first_month}`;
					}
				}
			}
		}
		return Client().get(url);
	},

	getContractDetail(pk) {
		let url = `${resource}document-contract/?contract=${pk}`;
		return Client().get(url);
	},
	// getOrderRequestDetail(pk) {
	// 	let url = `${resource}order-request-contract/?contract=${pk}`;
	// 	return Client().get(url);
	// },
	getTdrDetail(pk) {
		let url = `${resource}tdr-contract/?contract=${pk}`;
		return Client().get(url);
	},
	getReportPathDetail(pk) {
		let url = `${resource}report-contract/?contract=${pk}`;
		return Client().get(url);
	},
	getAnotherFileDetail(pk) {
		let url = `${resource}file-contract/?contract=${pk}`;
		return Client().get(url);
	},

	// ##### Upload multiple files at once

	postContractFile(data) {
		return Client().post(`${resource}document-contract/`, data);
	},
	// postOrderRequestFile(data) {
	// 	return Client().post(`${resource}order-request-contract/`, data);
	// },
	postTdrtFile(data) {
		return Client().post(`${resource}tdr-contract/`, data);
	},
	postReportFile(data) {
		return Client().post(`${resource}report-contract/`, data);
	},
	postAnotherFile(data) {
		return Client().post(`${resource}file-contract/`, data);
	},

	// ##### End Upload multiple files

	// ***** Delete Contract Files
	deleteContractFile(pk) {
		return Client().delete(`${resource}document-contract/${pk}/`);
	},
	// deleteOrderReqFile(pk) {
	// 	return Client().delete(`${resource}order-request-contract/${pk}/`);
	// },
	deleteTdrFile(pk) {
		return Client().delete(`${resource}tdr-contract/${pk}/`);
	},
	deleteReportFile(pk) {
		return Client().delete(`${resource}report-contract/${pk}/`);
	},
	deleteAnotherFile(pk) {
		return Client().delete(`${resource}file-contract/${pk}/`);
	},
	postContracts(data) {
		return Client().post(`${resource}contracts/`, data);
	},
	updateContracts(data, id) {
		return Client().patch(`${resource}contracts/${id}/`, data);
	},
	deleteContracts(id) {
		return Client().delete(`${resource}contracts/${id}/`);
	},
	getControlContract(limit, offset, operation_number, range_date, range_by_month, type, ordering) {
		let url = `${resource}contracts-execution/?limit=${limit}&offset=${offset}`;
		if (type === "pdf") {
			url = `${resource}contracts-execution/export-pdf/?nope=nope`;
		} else if (type === "xlsx") {
			url = `${resource}contracts-execution/export-xlsx/?nope=nope`;
		}
		if (!isNullBlankUndefined(operation_number)) {
			url = url + `&contract__number=${operation_number}`;
		}
		if (!isNullBlankUndefined(range_date) && range_date !== ["", ""] && range_date.length !== 0) {
			if (range_date.length === 1) {
				url = url + `&date_start__gte=${range_date[0]}&date_end__lte=${range_date[0]}`;
			} else {
				if (range_date[0] <= range_date[1]) {
					url = url + `&date_start__gte=${range_date[0]}&date_end__lte=${range_date[1]}`;
				} else {
					url = url + `&date_start__gte=${range_date[1]}&date_end__lte=${range_date[0]}`;
				}
			}
		}
		// Range by Month
		if (!isNullBlankUndefined(range_by_month) && range_by_month !== ["", ""] && range_by_month.length !== 0) {
			let obtain_first_date;
			let obtain_second_date;
			
			if (range_by_month.length === 1) {
				obtain_first_date = range_by_month[0].split("-"); //crea nuevo array con año y fecha
				let days_of_month =  new Date(obtain_first_date[0], obtain_first_date[1], 0).getDate() //método para obtener número de días en el mes obtenido

				url = url + `&date_start__gte=${range_by_month[0]}-01&date_end__lte=${range_by_month[0]}-${days_of_month}`;
			} else {
				obtain_first_date = range_by_month[0].split("-"); //crea nuevo array con año y fecha
				obtain_second_date = range_by_month[1].split("-"); //crea nuevo array con año y fecha 2
				let days_first_month =  new Date(obtain_first_date[0], obtain_first_date[1], 0).getDate() //método para obtener número de días en el mes obtenido
				let days_second_month = new Date(obtain_second_date[0], obtain_second_date[1], 0).getDate() //método para obtener número de días en el mes obtenido

				if (range_by_month[0] <= range_by_month[1]) {
					url = url + `&date_start__gte=${range_by_month[0]}-01&date_end__lte=${range_by_month[1]}-${days_second_month}`;
				} else {
					url = url + `&date_start__gte=${range_by_month[1]}-01&date_end__lte=${range_by_month[0]}-${days_first_month}`;
				}
			}
		}
		if (!isNullBlankUndefined(ordering)) {
			ordering = ordering.replace(
				"*document_date*",
				"shipment_document_product__shipment_document__shipment_document_date",
			);
			ordering = ordering.replace("*amount_format*", "amount");
			ordering = ordering.replace("*operation*", "shipment_document_product__shipment_document__operation__name");
			ordering = ordering.replace("*route*", "shipment_document_product__shipment_document__route__name");
			ordering = ordering.replace("*origin*", "shipment_document_product__shipment_document__origin");
			ordering = ordering.replace(
				"*shipment_document_number_in_contract*",
				"shipment_document_product__shipment_document__number",
			);
			ordering = ordering.replace("*product*", "shipment_document_product__product__name");
			url = url + `&ordering=${ordering}`;
		}
		if (type === "xlsx") {
			return Client().get(url, { responseType: "blob" });
		}
		return Client().get(url);
	},
	getControlContractProgress(limit, offset, operation_number, type, range_date, ordering) {
		let url = `${resource}contracts-progress/?limit=${limit}&offset=${offset}`;
		if (type === "pdf") {
			url = `${resource}contracts-progress/export-pdf/?nope=nope`;
		} else if (type === "xlsx") {
			url = `${resource}contracts-progress/export-xlsx/?nope=nope`;
		}
		if (!isNullBlankUndefined(operation_number)) {
			url = url + `&contract__number=${operation_number}`;
		}
		if (!isNullBlankUndefined(range_date) && range_date !== ["", ""] && range_date.length !== 0) {
			if (range_date.length === 1) {
				url = url + `&date_start__gte=${range_date[0]}&date_end__lte=${range_date[0]}`;
			} else {
				if (range_date[0] <= range_date[1]) {
					url = url + `&date_start__gte=${range_date[0]}&date_end__lte=${range_date[1]}`;
				} else {
					url = url + `&date_start__gte=${range_date[1]}&date_end__lte=${range_date[0]}`;
				}
			}
		}
		if (!isNullBlankUndefined(ordering)) {
			ordering = ordering.replace("*amount_format*", "amount");
			ordering = ordering.replace("*register_date*", "register_date");
			ordering = ordering.replace("*number*", "number");
			url = url + `&ordering=${ordering}`;
		}
		if (type === "xlsx") {
			return Client().get(url, { responseType: "blob" });
		}
		return Client().get(url);
	},
	deleteControlContracts(id) {
		return Client().delete(`${resource}contracts-progress/${id}/`);
	},
	postControlContracts(data) {
		return Client().post(`${resource}contracts-progress/`, data);
	},
	getRecordConformity(contract) {
		return Client().get(`${resource}record-conformity/${contract}/`);
	},
	updateRecordConformity(contract, data) {
		return Client().patch(`${resource}record-conformity/${contract}/`, data);
	},
	getRecordConformityPdf(contract) {
		return Client().get(`${resource}record-conformity/pdf/${contract}/`);
	},
	postRecordConformity(data) {
		return Client().post(`${resource}record-conformity/`, data);
	},
	updateControlcontract(data, id) {
		return Client().patch(`${resource}contracts-execution/${id}/`, data);
	},
	/* 
	getDataContractByCarrier - getDataContractByService
	Estas URLs se usan para el modulo de FullLogin.vue
	Devuleve el numero de contratos terrestre y servicios
	*/ 
	getDataContractByCarrier (id){
		let url = `${resource}contracts/?company=${id}&type=carrier_service`;
		return Client().get(url);
	},
	getDataContractByService(id) {
		let url = `${resource}contracts/?company=${id}&type=service_provider`;
		return Client().get(url);
	},
	getTotalContractByCarrier () {
		const userStr = localStorage.getItem('contractCarrier')
		if (!userStr) return null
		return JSON.parse(userStr)
	},
	getTotalContractByServices () {
		const userStr = localStorage.getItem('contractServices')
		if (!userStr) return null
		return JSON.parse(userStr)
	},
};
/* eslint-disable */
import LiteDataModel from "../lite.js"
export default class ShipMentDocumentModel {
    pk
    capacity_by_compartiment_total
    charge_date
    destination
    driver = {
        party: {
            party_identifiers : [
                {
                    identifier: {
                        code: '',
                    },
                    identifier_number: '',
                }
            ],
            name: '',
        },
        driver_license_cards : [
            {
                name: '',
            }
        ]
    }
    get_state
    get_vol_charged_total
    number
    operation = new LiteDataModel()
    origin
    scop
    shipment_company
    subcarrier
    transport_unit = {
        name: '',
        pk: '',
        cisterns: [
            {
                name: '',
            }
        ],
    }
    customer_company
    razon_reject
    shipment_document_shipment_document_products = [
        {
            product: {
                name: ''
            }
        }
    ]
    updated
    methodology = 'comptometer'
    updated_by
    charged_volume_60
    charged_volume
    get_vol_charged_total_60
    get_vol_charged_total_60_format
    api_weight
    tare_weight
    gross_weight
    net_weight
    net_weight_format
    diff_net_weight
    created
    created_by
    program
    volume_format_total_general
    construct () {}
}
/* eslint-disable */
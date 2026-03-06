export default [
    {
        text: "EMPRESA DE TRANSPORTE",
        value: "transport_unit_company_name",
        sortable: true,
        align: "left",
        show: true,
    },
    {
        text: "PLACA TRACTO",
        value: "transport_unit.tractos[0].name",
        sortable: true,
        align: "left",
        show: true,
    },
    {
        text: "PLACA PRIMERA CISTERNA",
        value: "transport_unit.cisterns[0].name",
        sortable: true,
        align: "left",
        show: true,
    },
    {
        text: "GALONAGE PRIMERA CISTERNA",
        value: "transport_unit.cisterns[0].get_gallonage",
        sortable: true,
        align: "right",
        show: true,
    },
    {
        text: "ESTADO",
        value: "is_active",
        sortable: true,
        align: "right",
        show: true,
    },
    {
        text: "ACCIONES",
        value: "actions",
        sortable: false,
        align: "right",
        show: true,
    },
]
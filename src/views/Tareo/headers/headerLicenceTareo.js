export default [
    {
        text: "NOMBRE - PUESTO",
        value: "scheduler",
        sortable: false,
        align: "left",
        show: true,
    },
    {
        text: "OPERACIÓN",
        value: "operation.name",
        sortable: false,
        align: "left",
        show: true,
    },
    {
        text: "INICIO INCIDENCIA",
        sortable: false,
        value: "ticket_expired[0].date_start",
        align: "right",
        show: true,
    },
    {
        text: "REINCORPORACIÓN",
        sortable: false,
        value: "ticket_expired[0].date_end",
        align: "right",
        show: true,
    },
]
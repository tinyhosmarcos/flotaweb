export default [
    {
        text: "NOMBRE",
        value: "name",
        sortable: false,
        align: "left",
        show: true,
    },
    /*{
        text: "APELLIDOS",
        value: "user.last_name",
        sortable: false,
        align: "center",
        show: true,
    },*/
    {
        text: "USUARIO",
        value: "user.username",
        sortable: false,
        align: "left",
        show: true,
    },
    {
        text: "CORREO",
        value: "user.email",
        sortable: false,
        align: "left",
        show: true,
    },
    {
        text: "EMPRESA",
        value: "employee.company.name",
        sortable: false,
        align: "left",
        show: true,
    },
    {
        text: "DOCUMENTO DE IDENTIFICACIÓN",
        value: "party_identifiers[0]",
        sortable: false,
        align: "right",
        show: true,
    },
    {
        text: "STAFF",
        value: "user.is_staff",
        sortable: false,
        align: "right",
        show: true,
    },
    {
        text: "SUPERUSUARIO",
        value: "user.is_superuser",
        sortable: false,
        align: "right",
        show: true,
    },
]
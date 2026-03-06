import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";


const AuthorizationRepository = RepositoryFactory.get("authentication");
// const ContractRepository = RepositoryFactory.get("contract");


// const numberOfContractsCarrier = ContractRepository.getTotalContractByCarrier()
// const numberOfContractServices = ContractRepository.getTotalContractByServices()

export default [
    { 
        header: "TABLERO",
        show: AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.dashboard-view_dashboard'),
    },
    {
        group: "",
        model: false,
        icon: "mdi-view-dashboard",
        title: "TABLERO",
        show: AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.dashboard-view_dashboard'),
        children: [
            {
                icon: "mdi-view-grid",
                title: "TABLERO",
                to: "dash/dash-general",
                show: true,
            },
        ]
    },
    {
        header: "MÓDULOS",
        show: true,
    },
    {
        group: "",
        model: false,
        icon: "mdi-clipboard-flow",
        title: "PLANIFICACIÓN",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-view_planning_web'),
        children: [
            {
                icon: "mdi-view-day",
                title: "REGISTRO DE PLANIFICACIÓN",
                to: "admin/admin-planning",
                show: true,
            },
        ]
    },
    {
        group: "",
        model: false,
        icon: "mdi-stove",
        title: "PROGRAMACIONES",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-view_program_web'),
        children: [
            {
                icon: "mdi-view-day",
                title: "REGISTRO DE PROGRAMACIONES",
                to: "guias/programaciones",
                show: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-view_program_web'),
            },
            {
                icon: "mdi-view-day",
                title: "GUÍAS DE REMISIÓN",
                to: "guias/guias-remision",
                show: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.guides-view_guide_web'),
            },
        ]
    },
    {
        group: "",
        model: false,
        icon: "mdi-truck",
        title: "DESCARGAS",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.guides-view_guide_web')
                ||AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.receipts-view_receipt_web')),
        children: [
            {
                icon: "mdi-alert",
                title: "BOLETAS",
                to: "boletas/boletas-descarga",
                show:  AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.receipts-view_receipt_web'),
            },
        ]
    },
    {
        group: "",
        model: false,
        icon: "mdi-clipboard-text",
        title: "REPORTES",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.receipts-view_volumetric_load_web'),
        children: [
            {
                icon: "mdi-file-outline",
                title: "CARGAS VOLUMÉTRICAS",
                to: "boletas/reports/variacion-transito",
                show:  AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.receipts-view_volumetric_load_web'),
            },
        ]
    },
    {
        group: "",
        model: false,
        icon: "mdi-book-open",
        title: "CONTRATOS",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_contract_web'),
        children: [
            {
                icon: "mdi-view-day",
                title: "TRANSPORTE TERRESTRE DE COMBUSTIBLES",
                to: "admin/admin-contract",
                // ** Para show, Valida que el usuario sea solo tipo carrier y customer ***
                show: AuthorizationRepository.getLocalUser()!==null && (AuthorizationRepository.getLocalUser().user.company.service_provider === false || AuthorizationRepository.getLocalUser().user.is_superuser === true)
                // || (AuthorizationRepository.getLocalUser().user.company.type === "carrier" && numberOfContractsCarrier > 0)
            },
            {
                icon: "mdi-view-day",
                title: "SERVICIOS COMPLEMENTARIOS DE TRANSPORTE TERRESTRE",
                to: "admin/admin-contract-request",
                // *** Valida que sea solo usuario tipo customer o service_provider true
                show: AuthorizationRepository.getLocalUser()!==null && (AuthorizationRepository.getLocalUser().user.company.service_provider === true || AuthorizationRepository.getLocalUser().user.is_superuser === true )
                // || (AuthorizationRepository.getLocalUser().user.company.type === "carrier" && numberOfContractServices > 0)
            },
        ]
    },
    /*{
        group: "",
        model: false,
        icon: "mdi-alert",
        title: "Incidencias",
        show: true,
        children: [
            {
                icon: "mdi-view-day",
                title: "Listado Incidencias",
                to: "incidentes/listado-incidentes",
            },
            {
                icon: "mdi-alert",
                title: "Levantamientos",
                to: "incidentes/lev-incidentes",
            },
        ]
    },*/
    {
        group: "",
        model: false,
        icon: "mdi-checkbox-marked-outline",
        title: "CHECKLIST",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.checklist-view_checklist_web'),
        children: [
            {
                icon: "mdi-view-day",
                title: "LISTADO CHECKLIST",
                to: "checklist/listado-checklist",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.checklist-view_checklist_web'),
            },
            {
                icon: "mdi-alert",
                title: "NO CONFORMIDADES",
                to: "checklist/no-conformidades",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.checklist-view_noncompliance_web'),
            },
        ]
    },
    {
        group: "",
        model: false,
        icon: "mdi-book",
        title: "TAREO",
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.schedule-view_schedule_web'),
        children: [
            {
                icon: "mdi-view-day",
                title: "PANEL",
                to: "tareo/listado-tareo",
                show:  AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.schedule-view_schedule_web'),
            },
            {
                icon: "mdi-account-card-details",
                title: "INCIDENCIAS",
                to: "tareo/listado-incidents",
                show:  false,
            },
        ]
    },
    {
        group: "",
        model: false,
        title: "SOLICITUDES",
        icon: 'mdi-library',
        show:  AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.quotation-view_quotation_web'),
        children: [
            {
                icon: "mdi-view-day",
                title: "PANEL",
                to: "request/listado-request",
                show:  true,
            },
        ]
    },
    {
        header: "MANTENIMIENTO",
        show: AuthorizationRepository.getLocalUser()!==null &&
            (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')
                ||AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web')),
    },
    {
        group: "",
        model: false,
        icon: "mdi-account",
        title: "USUARIOS y EMPRESAS",
        show: AuthorizationRepository.getLocalUser()!==null &&
            (AuthorizationRepository.getLocalUser().user.is_superuser||
                AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')),
        children: [
            {
                icon: "mdi-account",
                title: "USUARIOS",
                to: "admin/users",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    (AuthorizationRepository.getLocalUser().user.is_superuser||
                        AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')),
            },
            {
                icon: "mdi-account-multiple-outline",
                title: "ROLES",
                to: "admin/roles",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    (AuthorizationRepository.getLocalUser().user.is_superuser||
                        AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')),
            },
            {
                icon: "mdi-domain",
                title: "EMPRESAS",
                to: "admin/companies",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    (AuthorizationRepository.getLocalUser().user.is_superuser||
                        AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')),
            },
        ]
    },
    {
        group: "",
        model: false,
        icon: "mdi-equal-box",
        title: "GESTIÓN DOCUMENTARIA",
        show: AuthorizationRepository.getLocalUser()!==null &&
            AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
        children: [
            {
                icon: "mdi-engine",
                title: "OPERACIONES",
                to: "documents/list-operation",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-car",
                title: "UNIDADES",
                to: "documents/list-unit",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-account-multiple",
                title: "CONDUCTORES",
                to: "documents/list-driver",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-truck",
                title: "TRACTOS",
                to: "documents/list-tracto",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-truck-trailer",
                title: "CISTERNAS",
                to: "documents/list-cisterna",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-barrel",
                title: "PRODUCTOS",
                to: "documents/list-products",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-account-network",
                title: "REGÍMENES",
                to: "documents/list-regimen",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-domain",
                title: "ASEGURADORAS",
                to: "documents/list-aseguradoras",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
            {
                icon: "mdi-database",
                title: "CARGA DE DATOS",
                to: "documents/data-load",
                show: AuthorizationRepository.getLocalUser()!==null &&
                    AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web'),
            },
        ]
    },
]
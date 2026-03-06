import Vue from "vue";
import Router from "vue-router";
import goTo from "vuetify/es5/services/goto";
Vue.use(Router);
const router = new Router({
  mode: "history",
  base: process.env.BASE_URL,
  scrollBehavior: (to, from, savedPosition) => {
    let scrollTo = 0;
    if (to.hash) {
      scrollTo = to.hash;
    } else if (savedPosition) {
      scrollTo = savedPosition.y;
    }
    return goTo(scrollTo);
  },
  routes: [
    { path: '*', name: 'NotFound', component: () => import('@/views/Extra/Error404.vue') },
    { path: '/401', name: 'NotAuthorized', component: () => import('@/views/Extra/Error401.vue') },
    {
      path: "/checklist",
      redirect: "checklist/listado-checklist",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "Checklist",
          path: "listado-checklist",
          component: () => import("@/views/Checklist/ListCheckList.vue"),
        },
        {
          name: "NoCompliance",
          path: "no-conformidades",
          component: () => import("@/views/Checklist/NoConformidades.vue"),
        },
      ],
    },
    {
      path: "/dash",
      redirect: "dash/dash-general",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "Charts",
          path: "dash-general",
          component: () => import("@/views/DashBoard/Analytical.vue"),
        },
      ],
    },
    {
      path: "/admin",
      redirect: "admin/users",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "Users",
          path: "users",
          component: () => import("@/views/Users/User.vue"),
        },
        {
          name: "Roles",
          path: "roles",
          component: () => import("@/views/Users/Roles.vue"),
        },
        {
          name: "Companies",
          path: "companies",
          component: () => import("@/views/Users/Company.vue"),
        },
      ],
    },
    {
      path: "/boletas",
      redirect: "boletas/boletas-descarga",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "BoletasDescarga",
          path: "boletas-descarga",
          component: () => import("@/views/Recipent/BoletasDescarga.vue"),
        },
        {
          name: "ReportVariaciones",
          path: "reports/variacion-transito",
          component: () => import("@/views/Recipent/Reports/ReportVariaciones.vue"),
        },
        {
          name: "ReportBoletas",
          path: "reports/boletas",
          component: () => import("@/views/Recipent/Reports/ReportBoletas.vue"),
        },
        {
          name: "ReportControl",
          path: "reports/control-variacion",
          component: () => import("@/views/Recipent/Reports/ReportControl.vue"),
        },
      ],
    },
    {
      path: "/guias",
      redirect: "guias/guias-remision",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "GuiasRemision",
          path: "guias-remision",
          component: () => import("@/views/Recipent/GuiaRemision.vue"),
        },
        {
          name: "Programas",
          path: "programaciones",
          component: () => import("@/views/Recipent/ScheduledCore.vue"),
        },
      ],
    },
    {
      path: "/admin",
      redirect: "admin/admin-contract",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "Contratos",
          path: "admin-contract",
          component: () => import("@/views/Contract/AdminContract.vue"),
        },
        {
          name: "ContratosRequest",
          path: "admin-contract-request",
          component: () => import("@/views/Contract/AdminContractRequests.vue"),
        },
      ],
    },
    {
      path: "/admin",
      redirect: "admin/admin-planning",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "Plan",
          path: "admin-planning",
          component: () => import("@/views/Plan/PlanningClient.vue"),
        },
      ],
    },
    {
      path: "/documents",
      redirect: "documents/list-unit",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "DocumentosUnidades",
          path: "list-unit",
          component: () => import("@/views/Documentary/Unidades.vue"),
        },
        {
          name: "DocumentosDrivers",
          path: "list-driver",
          component: () => import("@/views/Documentary/Conductores.vue"),
        },
        {
          name: "DocumentosTractos",
          path: "list-tracto",
          component: () => import("@/views/Documentary/Tractos.vue"),
        },
        {
          name: "DocumentosCisternas",
          path: "list-cisterna",
          component: () => import("@/views/Documentary/Cisterna.vue"),
        },
        {
          name: "DocumentosCargaDatos",
          path: "data-load",
          component: () => import("@/views/Documentary/CargaDatos.vue"),
        },
        {
          name: "DocumentosProducts",
          path: "list-products",
          component: () => import("@/views/Documentary/Products.vue"),
        },
        {
          name: "DocumentosRegimen",
          path: "list-regimen",
          component: () => import("@/views/Documentary/Regimen.vue"),
        },
        {
          name: "DocumentosInsurance",
          path: "list-aseguradoras",
          component: () => import("@/views/Documentary/Ensurance.vue"),
        },
        {
          name: "ListOperation",
          path: "list-operation",
          component: () => import("@/views/Documentary/ListOperaciones.vue"),
        },
      ],
    },
    {
      path: "/request",
      redirect: "request/listado-request",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "ListRequest",
          path: "listado-request",
          component: () => import("@/views/Request/Request.vue"),
        },
      ],
    },
    /*{
      path: "/incidentes",
      redirect: "incidentes/listado-incidentes",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "ListIncidencias",
          path: "listado-incidentes",
          component: () => import("@/views/Incidencias/ListIncidencias.vue"),
        },
        {
          name: "LevIncidencias",
          path: "lev-incidentes",
          component: () => import("@/views/Incidencias/LevIncidencias.vue"),
        },
      ],
    },*/
    {
      path: "/tareo",
      redirect: "tareo/listado-tareo",
      component: () => import("@/layouts/full-layout/Layout.vue"),
      children: [
        {
          name: "ListTareo",
          path: "listado-tareo",
          component: () => import("@/views/Tareo/ListTareo.vue"),
        },
        {
          name: "ListIncidents",
          path: "listado-incidents",
          component: () => import("@/views/Tareo/ListIncidents.vue"),
        },
      ],
    },
    {
      path: '/',
      redirect: 'login',
      component: () => import('@/layouts/blank-layout/Blanklayout.vue'),
      children: [
        {
          name: 'FullLogin',
          path: 'login',
          component: () => import('@/views/authentication/FullLogin.vue'),
        },
      ],
    },
    {
      path: "/web",
      redirect:'manual-web',
      component: () => import("@/layouts/blank-layout/Blanklayout"),
      children: [
        {
          name: "IndexManual",
          path: "manual-web",
          component: () => import("@/views/manual/IndexManual"),
        },
      ],
    },
  ],
});

import NProgress from "nprogress";

router.beforeResolve((to, from, next) => {
  // If this isn't an initial page load.
  if (to.name) {
    // Start the route progress bar.
    NProgress.start(800);
  }
  next();
});

router.afterEach(() => {
  // Complete the animation of the route progress bar.
  NProgress.done();
});

export default router;

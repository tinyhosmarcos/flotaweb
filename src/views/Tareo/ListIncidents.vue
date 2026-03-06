<template>
  <div>
    <table-view-layout
      :data-table="dataTable"
      :limit-data="limitDataTable"
      :total-data="totalDataTable"
      :headers-table="headersTable"
      :fields-filter="fieldsFilter"
      :show-btn-refresh="true"
      :show-btn-filter="true"
      :show-btn-expand="true"
      :show-btn-config="true"
      :show-select="true"
      :show-expand-row="false"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-pagination="showPagination"
      :title-page="'INCIDENCIAS'"
      :item-key-table="'id'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
const OperationRepository = RepositoryFactory.get("operation");
const AuthorizationRepository = RepositoryFactory.get("authentication");
export default {
  beforeRouteEnter(to, from, next) {
    if (AuthorizationRepository.getLocalUser() === null ||
        AuthorizationRepository.getLocalUser().user_permissions === undefined) {
      sessionStorage.clear();
      localStorage.removeItem("user");
      localStorage.removeItem("user-extra");
      localStorage.removeItem("user-permission");
      localStorage.removeItem("set-tfa");
      next('/');
    }
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.schedule-view_schedule_web')) {
      next();
    } else {
      next('401');
    }
  },
  name: "Incidents-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  data: () => ({
    page: {
      title: "Incidents",
    },
    selected: [],
    headersTable: FactoryHeader.get("listIncidents"),
    dataTable: [],
    limitDataTable: 8,
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    fieldsFilter: [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
      {
        type: "datepicker",
        label: "FILTRAR POR FECHA",
        value: null,
        range: false,
        menu: false,
      },
    ],
    btnsRight: [],
    showPagination: false,
    loadingData: false,
    dialogValidation: false,
    textFieldValidation: {
      show: true,
      label: "INGRESE OBSERVACIÓN",
      value: "",
    },
    showActionsDialogValidate: true,
    fieldModalEditView: [],
    dialogEditView: false,
    valid: false,
    loadingBtn: false,
    modoEdit: false,
    tabsFilterList: [],
    listSelected: [],
  }),
  created() {
    this.getData();
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          console.log(params)
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
    ]
  },
  methods: {
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await OperationRepository.getOperationsTicket(
          this.limitDataTable,
          this.offsetDataTable,
          ""
        );
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (
          let i = 0;
          i < Math.ceil(this.totalDataTable / this.limitDataTable);
          i++
        ) {
          this.itemsPage.push(i + 1);
        }
      } catch (e) {
        console.log(e);
      } finally {
        this.loadingData = false;
        this.showPagination = true;
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
  },
};
</script>
<style>
.style-1 {
  background-color: rgb(235, 202, 202);
}
.style-2 {
  background-color: rgb(200, 238, 183);
}
.showImageOverlay {
  margin-bottom: 1rem;
  margin-left: 5rem;
  margin-right: 5rem;
}
</style>
<template>
  <div>
    <table-view-layout
      :data-table="dataTable"
      :limit-data="$store.state.limitDataTable"
      :total-data="totalDataTable"
      :headers-table="headersTable"
      :fields-filter="fieldsFilter"
      :show-btn-refresh="true"
      :show-btn-filter="false"
      :show-btn-expand="true"
      :show-btn-config="false"
      :show-select="true"
      :show-expand-row="false"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-pagination="showPagination"
      :title-page="'ROLES'"
      :item-key-table="'id'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="diaglogShowDetail" max-width="600">      
      <v-card
        class="mx-auto"
        tile
      >
        <v-list rounded>
          <v-subheader>PERMISOS DEL ROL</v-subheader>
          <v-list-item-group
            color="primary"
          >
            <v-list-item
              v-for="(item, i) in listPermissions"
              :key="i"
            >
              <v-list-item-content>
                <v-list-item-title v-text="item.name"></v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list-item-group>
        </v-list>
      </v-card>
    </v-dialog>
    <v-dialog v-model="diaglogShowDetailUsers" max-width="600">      
      <v-card
        class="mx-auto"
        tile
      >
        <v-list rounded>
          <v-subheader>USUARIOS DEL ROL</v-subheader>
          <v-list-item-group
            color="primary"
          >
            <v-list-item
              v-for="(item, i) in listUsers"
              :key="i"
            >
              <v-list-item-content>
                <v-list-item-title v-text="item"></v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list-item-group>
        </v-list>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import {mapState} from "vuex";
const UserRepository = RepositoryFactory.get("user");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')) {
      next();
    } else {
      next('401');
    }
  },
  computed: {
    ...mapState(["limitDataTable"]),
  },
  name: "Roles-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    page: {
      title: "Incidents",
    },
    selected: [],
    headersTable: FactoryHeader.get("roles"),
    dataTable: [],
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    listPermissions: [],
    listUsers: [],
    diaglogShowDetail: false,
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
    diaglogShowDetailUsers: false,
    modoEdit: false,
    tabsFilterList: [],
    listSelected: [],
  }),
  created() {
    this.getData();
    this.btnsRight = [
      {
        icon: "mdi-account-key",
        description: "PERMISOS DEL GRUPO",
        action: (params) => {
          this.listPermissions = params[0].permissions
          this.diaglogShowDetail = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-account-circle",
        description: "USUARIOS DEL GRUPO",
        action: (params) => {
          this.listUsers = params[0].users
          this.diaglogShowDetailUsers = true;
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
        const response = await UserRepository.getGroups(this.$store.state.limitDataTable,
            this.offsetDataTable);
        this.dataTable = response.data.results;
        this.totalDataTable = this.dataTable.length;
        this.itemsPage = [];
        for (
          let i = 0;
          i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable);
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
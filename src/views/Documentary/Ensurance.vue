<template>
  <div>
    <table-view-layout
        ref="tableCompanyEnsurance"
        :data-table="dataTable"
        :limit-data="$store.state.limitDataTable"
        :total-data="totalDataTable"
        :headers-table="headersTable"
        :fields-filter="fieldsFilter"
        :show-btn-refresh="true"
        :show-btn-filter="true"
        :show-btn-expand="true"
        :show-btn-config="true"
        :show-select="true"
        :items-page="itemsPage"
        :method-filter="getData"
        :loading-data="loadingData"
        :show-pagination="showPagination"
        :title-page="'LISTADO DE ASEGURADORAS'"
        :item-key-table="'pk'"
        :tabs-filter-list="null"
        :btns-right="btnsRight"
        @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="dialogAddEdit" max-width="600">
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="close">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formView" v-model="valid" lazy-validation @submit.prevent class="mt-3">
            <v-text-field
                v-model="dataItem.party.name"
                required="true"
                :rules="rule"
                dense
                label="NOMBRE"
                class="mx-3 mt-3"
                outlined
            />
            <!--v-row class="d-flex flex-row-reverse">
              <v-checkbox
                  v-model="dataItem.is_active"
                  class="mx-3"
                  label="ESTADO"
                  color="primary"
                  hide-details
              />
            </v-row-->
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="save">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialogDelete"
        max-width="500px"
    >
      <v-card>
        <v-card-title>
          ELIMINAR REGISTRO
        </v-card-title>
        <v-card-text>
          ¿ESTA SEGURO DE QUE QUIERE ELIMINAR ESTE REGISTRO?
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="close"
              :disabled="loadingBtn"
          >
            CANCELAR
          </v-btn>
          <v-btn
              color="primary"
              text
              @click="deleteDoc()"
              :loading="loadingBtn"
          >
            ELIMINAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>


<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import {mapState} from "vuex";
const CompanyRepository = RepositoryFactory.get("company");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web')) {
      next();
    } else {
      next('401');
    }
  },
  name: "Products",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed:{
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modeEdit === false
          ? "AGREGAR ASEGURADORA"
          : "EDITAR ASEGURADORA - (" + this.dataItem.party.name+")";
    },
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    rule: [(v) => !!v || "Este campo es requerido"],
    ruleNumber: [
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 && value >= 0 || "El número no es válido",
    ],
    headersTable: FactoryHeader.get("ensurance"),
    dataTable: [],
    totalDataTable: 0,
    modeEdit: false,
    fieldsFilter: [],
    dialogDelete: false,
    dataItem: {
      party: {
        name: ''
      },
      pk: ''
    },
    dataItemDefault: {
      party: {
        name: ''
      },
      pk: ''
    },
    dialogAddEdit: false,
    offsetDataTable: 0,
    itemsPage: [],
    valid: false,
    showPagination: false,
    loadingData: false,
    listSelected: [],
    companies: [],
    loadingBtn: false,
  }),
  created() {
    this.fieldsFilter = [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
    ];
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          this.modeEdit = true;
          this.dialogAddEdit = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus",
        description: "Agregar",
        action: () => {
          this.modeEdit = false;
          this.dataItem.is_active = true;
          this.dialogAddEdit = true;
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-delete",
        description: "Eliminar",
        action: (params) => {
          this.dialogDelete = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
    ]
    this.fieldsFilter = [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
    ];
    this.getData();
  },
  methods: {
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await CompanyRepository.getInsurance(this.$store.state.limitDataTable, this.offsetDataTable, this.fieldsFilter[0].value);
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (let i = 0; i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable); i++) {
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
    save: async function () {
      if (this.$refs.formView.validate()) {
        this.loadingData = true;
        try {
          if (!this.modeEdit) {
            await CompanyRepository.postInsurance(this.dataItem);
          } else {
            await CompanyRepository.updateInsurance(this.dataItem,this.dataItem.pk)
          }
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableCompanyEnsurance.cleanSelected();
          this.getData();
        }catch (error) {
          try {
            if (error.response.data.code === 1) {
              this.$emit('NotificationError', error.response.data.message)
            } else {
              this.$emit('NotificationError', '')
            }
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formView.validate(true);
      }
    },
    close(){
      this.dialogAddEdit = false;
      this.dialogDelete = false;
      this.$nextTick(() => {
        this.modoEdit = false
        this.dataItem = Object.assign({}, this.dataItemDefault)
        if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
      })
    },
    deleteDoc: async function () {
      this.loadingBtn = true;
      await CompanyRepository.deleteInsurance(this.dataItem.pk);
      this.loadingBtn = false;
      this.close();
      this.getData();
    }
  },
}
</script>

<style scoped>

</style>
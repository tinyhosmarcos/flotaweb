<template>
  <div>
    <table-view-layout
        ref="tableProducts"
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
        :title-page="'LISTADO DE PRODUCTOS'"
        :item-key-table="'id'"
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
                v-model="dataItem.name"
                required="true"
                :rules="rule"
                dense
                label="NOMBRE"
                class="mx-3 mt-3"
                outlined
            />
            <v-text-field
                v-model="dataItem.list_price"
                required="true"
                :rules="ruleNumber"
                dense
                label="PRECIO PÚBLICO"
                class="mx-3 mt-3"
                outlined
            />
            <v-text-field
                v-model="dataItem.sale_price"
                required="true"
                :rules="ruleNumber"
                dense
                label="PRECIO DE VENTA"
                class="mx-3 mt-3"
                outlined
            />
            <v-row class="d-flex flex-row-reverse">
              <v-checkbox
                  v-model="dataItem.is_active"
                  class="mx-3"
                  label="ESTADO"
                  color="primary"
                  hide-details
              />
            </v-row>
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
  </div>
</template>


<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import ProductModel from "../../models/documentary-module/product";
import {mapState} from "vuex";
const ProductRepository = RepositoryFactory.get("product");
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
          ? "AGREGAR PRODUCTO"
          : "EDITAR PRODUCTO - (" + this.dataItem.name+")";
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
    headersTable: FactoryHeader.get("products"),
    dataTable: [],
    totalDataTable: 0,
    modeEdit: false,
    fieldsFilter: [],
    dataItem: new ProductModel(),
    dataItemDefault: new ProductModel(),
    dialogAddEdit: false,
    offsetDataTable: 0,
    itemsPage: [],
    valid: false,
    showPagination: false,
    loadingData: false,
    listSelected: [],
    companies: [],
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
          this.modoEdit = true;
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
          this.modoEdit = false;
          this.dataItem.is_active = true;
          this.dialogAddEdit = true;
        },
        show: true,
        ruleActivate: () => true,
      },
    ]
    this.getData();
  },
  methods: {
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await ProductRepository.getProductsAll(this.$store.state.limitDataTable, this.offsetDataTable, this.fieldsFilter[0].value);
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
          if (!this.modoEdit) {
            await ProductRepository.postProduct(this.dataItem);
          } else {
            await ProductRepository.updateProduct(this.dataItem,this.dataItem.id)
          }
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableProducts.cleanSelected();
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
      this.dialogAddEdit = false
      this.$nextTick(() => {
        this.modoEdit = false
        this.dataItem = Object.assign({}, this.dataItemDefault)
        if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
      })
    }
  },
}
</script>

<style scoped>

</style>
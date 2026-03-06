<template>
  <div>
    <table-view-layout
      ref="tableTracts"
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
      :title-page="'LISTADO DE TRACTOS'"
      :item-key-table="'pk'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <!--v-dialog v-model="dialogAddEdit" max-width="600">
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="close">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formView" v-model="valid" lazy-validation @submit.prevent>
            <v-text-field
                v-model="dataItem.name"
                required="true"
                :rules="rule"
                dense
                label="PLACA"
                class="mx-3 mt-3"
                outlined
            />
            <v-combobox
                v-model="dataItem.company"
                :items="companies"
                label="EMPRESA"
                return-object
                item-text="party"
                required="true"
                :rules="rule"
                item-value="pk"
                class="mx-3"
                dense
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
    </v-dialog-->
    <!--v-dialog v-model="dialogRegisterOsirnergim" max-width="700">
      <v-card>
        <v-toolbar dark color="primary">
          <v-spacer/>
          <v-btn icon dark @click="dialogRegisterOsirnergim = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-data-table
              :items="listRegisterOsinergmin"
              :headers="headerRegisterOsinergmin"
              :loading="loadingRegisterOsinergmin"
          >
            <template v-slot:top>
              <v-toolbar flat>
                <v-toolbar-title>REGISTRO OSINERGMIN</v-toolbar-title>
                <v-divider
                    class="mx-4"
                    inset
                    vertical
                />
                <v-spacer/>
                <v-dialog
                    v-model="dialogAddEditRegisterOr"
                    max-width="600px"
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                        color="primary"
                        dark
                        class="mb-2"
                        v-bind="attrs"
                        v-on="on"
                        @click="modeEditOperationUnit=false"
                    >
                      NUEVO REGISTRO
                    </v-btn>
                  </template>
                  <v-card>
                    <v-card-title>
                      <span class="text-h5">{{ formTitleAddEditRegisterOr }}</span>
                    </v-card-title>
                    <v-card-text>
                      <v-container>
                        <v-form ref="formAddUnitRegisterOr" v-model="valid2" lazy-validation @submit.prevent>


                        </v-form>
                      </v-container>
                    </v-card-text>
                    <v-card-actions>
                      <v-spacer />
                      <v-btn
                          text
                          @click="closeAddRegisterOr()"
                      >
                        CANCELAR
                      </v-btn>
                      <v-btn
                          color="primary"
                          text
                          @click="addRegisterOr()"
                      >
                        GUARDAR
                      </v-btn>
                    </v-card-actions>
                  </v-card>
                </v-dialog>
              </v-toolbar>
            </template>
            <template v-slot:item.actions="{ item }">
              <v-icon
                  small
                  class="mr-2"
                  @click="editItemRegisterOr(item)"
              >
                mdi-pencil
              </v-icon>
            </template>
          </v-data-table>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="save">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog-->
    <v-dialog v-model="dialogInspection" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogInspection = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <inspection-transport-unit
          :save="saveInspection"
          :delete-a-p-i="deleteInspection"
          :loading-register="loadingInspection"
          :list-register="listInspection"
          :id-parent="dataItem.pk"
          :title-table="'INSPECCIÓN VEHICULAR'"
          :is-cistern="false"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogProperty" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogProperty = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <property-card-transport-unit
          :save="saveProperty"
          :delete-a-p-i="deleteProperty"
          :loading-register="loadingProperty"
          :list-register="listProperty"
          :id-parent="dataItem.pk"
          :title-table="'TARJETA DE PROPIEDAD'"
          :is-cistern="false"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "../Recipent/headers/FactoryHeader.js";
import InspectionTransportUnit from "./dialogs/InspectionTransportUnit";
import PropertyCardTransportUnit from "./dialogs/PropertyCardTransportUnit";
import {mapState} from "vuex";
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const CompanyRepository = RepositoryFactory.get("company");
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
  name: "CheckList-List",
  components: {
    PropertyCardTransportUnit,
    InspectionTransportUnit,
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed:{
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modoEdit === false
          ? "AGREGAR TRACTO"
          : "EDITAR TRACTO - (" + this.dataItem.name+")";
    },
    formTitleAddEditRegisterOr() {
      return this.modeEditOperationUnit === false
          ? "AGREGAR REGISTRO"
          : "EDITAR REGISTRO";
    },
  },
  data: () => ({
    page: {
      title: "Tractos-GD",
    },
    rule: [(v) => !!v || "Este campo es requerido"],
    rulePlaque: [
      value => {
        const pattern = /[a-zA-Z]{2}[0-9]{1}-[a-zA-Z0-9]{3}/
        return pattern.test(value) || 'No es una placa válida'
      },
      (value) => !!value || "Este campo es requerido",
    ],
    headersTable: FactoryHeader.get("tractos"),
    headerRegisterOsinergmin: FactoryHeader.get("documentsUnits"),
    loadingRegisterOsinergmin: false,
    dataTable: [],
    modeEditOperationUnit: false,
    dialogAddEditRegisterOr: false,
    listRegisterOsinergmin: [],
    dialogRegisterOsirnergim: false,
    totalDataTable: 0,
    modoEdit: false,
    dataItem: {
      name: "",
      company_id:"",
      company: "",
      is_active: true,
    },
    dataItemDefault: {
      name: "",
      company_id:"",
      company: "",
      is_active: true,
    },
    dialogAddEdit: false,
    offsetDataTable: 0,
    itemsPage: [],
    valid: false,
    valid2: false,
    fieldsFilter: [],
    showPagination: false,
    loadingData: false,
    listSelected: [],
    companies: [],
    loadingInspection: false,
    listInspection: [],
    dialogInspection: false,
    dialogProperty: false,
    loadingProperty: false,
    listProperty: [],
  }),
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  created() {
    this.btnsRight = [
      /*{
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          this.modoEdit = true;
          this.dialogAddEdit = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        show: false,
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
        show: false,
        ruleActivate: () => true,
      },*/
      {
        icon: "mdi-comment-check",
        description: "INSPECCIÓN VEHICULAR",
        action: (params) => {
          this.dialogInspection = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getInpectionVeh(this.dataItem.pk)
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-credit-card",
        description: "TARJETA DE PROPIEDAD",
        action: (params) => {
          this.dialogProperty = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getPropertyVeh(this.dataItem.pk)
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
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
      },
    ];
    this.getData();
    this.getExtraDataCompany();
  },
  methods: {
    notifyShow(message){
      this.$emit("NotificationWarning", message)
    },
    getExtraDataCompany: async function () {
      const response = await CompanyRepository.listCompanies();
      this.companies = [];
      this.fieldsFilter[1].items = [];
      let arrayCompany = response.data.filter(
          (item)=>{ return item.carrier === true; }
      )
      for (let i = 0; i< arrayCompany.length;i++){
        this.companies.push({
          pk: arrayCompany[i].pk,
          party: arrayCompany[i].party.name
        })
        this.fieldsFilter[1].items.push({
          pk: arrayCompany[i].pk,
          name: arrayCompany[i].party.name
        })
      }
    },
    getInpectionVeh: async function (pk) {
      this.loadingInspection = true;
      const response = await TransportUnitRepository.getInspectionVeh(pk,null)
      this.listInspection = response.data;
      this.loadingInspection = false;
    },
    getPropertyVeh: async function (pk) {
      this.loadingProperty = true;
      const response = await TransportUnitRepository.getPropertyVeh(pk,null)
      this.listProperty = response.data;
      this.loadingProperty = false;
    },
    deleteInspection: async function (id) {
      try {
        await TransportUnitRepository.deleteInspectionVeh(id);
        this.getInpectionVeh(this.dataItem.pk);
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveInspection: async function (data, mode, id) {
      try {
        if (!mode) {
          await TransportUnitRepository.postInspectionVeh(data);
        } else {
          await TransportUnitRepository.updateInspectionVeh(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getInpectionVeh(this.dataItem.pk);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteProperty: async function (id) {
      try {
        await TransportUnitRepository.deletePropertyVeh(id);
        this.getPropertyVeh(this.dataItem.pk);
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveProperty: async function (data, mode, id) {
      try {
        if (!mode) {
          await TransportUnitRepository.postPropertyVeh(data);
        } else {
          await TransportUnitRepository.updatePropertyVeh(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getPropertyVeh(this.dataItem.pk);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await TransportUnitRepository.tractos(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value
        );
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
          this.dataItem.company_id = this.dataItem.company.pk;
          if (!this.modoEdit) {
            await TransportUnitRepository.addTracts(this.dataItem);
          } else {
            await TransportUnitRepository.updateTractos(this.dataItem.pk, this.dataItem)
          }
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableTracts.cleanSelected();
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
    },
    closeAddRegisterOr(){

    },
    addRegisterOr(){

    },
    editItemRegisterOr(){

    },
    getRegister: async function () {
      this.loadingRegisterOsinergmin = true;
      try {
        console.log(this.dataItem)
        const response = await TransportUnitRepository.getRegisterOsinergmin(
            this.dataItem.pk
        );
        this.listRegisterOsinergmin = response.data
      } catch (error) {
        console.log(error)
      } finally {
        this.loadingRegisterOsinergmin = false
      }
    }
  },
};
</script>
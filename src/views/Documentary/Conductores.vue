<template>
  <div>
    <table-view-layout
      ref="tableDrivers"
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
      :title-page="'LISTADO DE CONDUCTORES'"
      :item-key-table="'id'"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="dialogAddEdit" max-width="1000" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="close()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-subtitle class="mt-5 mx-12">Datos del conductor</v-card-subtitle>
        <v-form ref="formDriver" v-model="valid" lazy-validation @submit.prevent>
          <v-row class="mx-12">
            <v-text-field
                v-model="dataItem.name"
                required="true"
                :rules="rule"
                dense
                maxlength="100"
                label="NOMBRE"
                class="mx-3"
                outlined
            />
            <v-combobox
                v-model="dataItem.companyObject"
                :items="companies"
                label="EMPRESA"
                return-object
                item-text="party"
                required="true"
                :rules="rule"
                item-value="name"
                class="mx-3"
                dense
                outlined
            />
          </v-row>
          <v-row class="mx-12">
            <v-menu
                v-model="menuBirthDate"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItem.birth_date"
                    label="FECHA DE NACIMIENTO"
                    readonly
                    style="max-width: 415px"
                    dense
                    class="mx-3"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  v-model="dataItem.birth_date"
                  no-title
                  :max="today"
                  color="primary"
              >
                <v-spacer />
                <v-btn
                    text
                    color="primary"
                    @click="menuBirthDate = false"
                >
                  OK
                </v-btn>
              </v-date-picker>
            </v-menu>
            <v-text-field
                :value="getAge(dataItem.birth_date)"
                label="EDAD (AÑOS)"
                readonly
                dense
                class="mx-3"
                outlined
            />
          </v-row>
          <v-row class="mx-12">
            <v-select
                v-model="dataItem.identifierObject"
                :items="identifierList"
                label="DOCUMENTO DE IDENTIFICACIÓN"
                class="mx-3"
                item-text="code"
                style="max-width: 415px"
                item-value="id"
                return-object
                required="true"
                dense
                :rules="rule"
                outlined
                @change="debugManual()"
            />
            <v-text-field
                v-model="dataItem.identifier_number"
                label="NÚMERO DE DOCUMENTO"
                :rules="ruleManual"
                required="true"
                class="mx-3"
                dense
                counter
                outlined
            />
          </v-row>
          <v-row class="mx-12">
            <v-menu
                v-model="menuRegisterExpirationDate"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItem.identifier_due_date"
                    label="FECHA DE VENCIMIENTO (DOCUMENTO)"
                    readonly
                    dense
                    style="max-width: 415px"
                    class="mx-3"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  v-model="dataItem.identifier_due_date"
                  no-title
                  color="primary"
              >
                <v-spacer />
                <v-btn
                    text
                    color="primary"
                    @click="menuRegisterExpirationDate = false"
                >
                  OK
                </v-btn>
              </v-date-picker>
            </v-menu>
          </v-row>
        </v-form>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="save();" :loading="loadingData">
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogDriverOperation" max-width="900">
      <v-card>
        <v-data-table
            :items="listDriverOperation"
            :headers="headerDriverOperation"
            :loading="loadingDriverOperation"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>OPERACIONES DEL CONDUCTOR</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-dialog
                  v-model="dialogLinkOperation"
                  max-width="600px"
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                      color="primary"
                      dark
                      class="mb-2"
                      v-bind="attrs"
                      v-on="on"
                      @click="modeEditOperationDriver=false"
                  >
                    Nuevas Operaciones al conductor
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleOperationDriver }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-container>
                      <v-form ref="formAddUnitOperation" v-model="valid2" lazy-validation @submit.prevent>
                        <v-combobox
                            v-if="!modeEditOperationDriver"
                            v-model="operationAddUnit"
                            :items="operationsEdit"
                            label="OPERACIÓN"
                            return-object
                            item-text="name"
                            multiple
                            required="true"
                            :rules="rule"
                            item-value="pk"
                            class="mt-3 mx-3"
                            dense
                            outlined
                        />
                        <v-text-field
                            v-else
                            v-model="operationAddUnit"
                            class="mt-3 mx-3"
                            disabled
                            dense
                            outlined
                        >
                        </v-text-field>
                        <v-combobox
                            v-model="regimenAddUnit"
                            :items="regimes"
                            label="REGIMEN"
                            return-object
                            item-text="name"
                            item-value="pk"
                            class="mt-3 mx-3"
                            dense
                            outlined
                        />
                        <v-row v-if="modeEditOperationDriver" class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="activeOperationSupervisor"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeAddUnitOperation()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="addUnit2Operation()"
                    >
                      Guardar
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
                @click="editItem(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-btn text @click="dialogDriverOperation = false">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogSctr" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogSctr = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
        :save="saveSctr"
        :delete-a-p-i="deleteSctr"
        :items-insurance="itemsInsurance"
        :loading-register="loadingSctr"
        :list-register="listSctr"
        :id-parent="dataItem.id"
        :title-table="'SCTR SALUD'"
        @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogSctrPension" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogSctrPension = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
          :save="saveSctrPension"
          :delete-a-p-i="deleteSctrPension"
          :items-insurance="itemsInsurance"
          :loading-register="loadingSctrPension"
          :list-register="listSctrPension"
          :id-parent="dataItem.id"
          :title-table="'SCTR PENSIÓN'"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogAtcPenal" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogAtcPenal = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
          :save="saveAtcPenal"
          :delete-a-p-i="deleteAtcPenal"
          :active-insurance="false"
          :loading-register="loadingAtcPenal"
          :list-register="listAtcPenal"
          :id-parent="dataItem.id"
          :title-table="'ANTECEDENTES PENALES'"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogAtcPoli" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogAtcPoli = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
          :save="saveAtcPoli"
          :delete-a-p-i="deleteAtcPoli"
          :active-insurance="false"
          :loading-register="loadingAtcPoli"
          :list-register="listAtcPoli"
          :id-parent="dataItem.id"
          :title-table="'ANTECEDENTES POLICIALES'"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogHazmat" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogHazmat = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
          :save="saveHazmat"
          :delete-a-p-i="deleteHazmat"
          :active-insurance="false"
          :loading-register="loadingHazmat"
          :list-register="listHazmat"
          :id-parent="dataItem.id"
          :title-table="'HAZMAT 1'"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogMTC" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogMTC = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
          :save="saveMTC"
          :delete-a-p-i="deleteMTC"
          :active-insurance="false"
          :loading-register="loadingMTC"
          :list-register="listMTC"
          :extra-fields="extraMTC"
          :id-parent="dataItem.id"
          :name-or-number="true"
          :title-table="'LICENCIA MTC'"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogRecordDriver" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogRecordDriver = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <ensurance-docs-driver
          :save="saveRecordDriver"
          :delete-a-p-i="deleteRecordDriver"
          :active-insurance="false"
          :loading-register="loadingRecordDriver"
          :list-register="listRecordDriver"
          :id-parent="dataItem.id"
          :title-table="'REGISTRO DEL CONDUCTOR'"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "../Recipent/headers/FactoryHeader.js";
import DriverRequestModel from "../../models/transport-unit-module/driverRequest";
import {isNullBlankUndefined} from "../../util/reviewData";
import EnsuranceDocsDriver from "../../layouts/data/EnsuranceDocsDriver";
import moment from "moment";
import {mapState} from "vuex";
// import {isObject} from "../../../util/reviewData";
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const CompanyRepository = RepositoryFactory.get("company");
const PartyRepository = RepositoryFactory.get("party");
const OperationRepository = RepositoryFactory.get("operation");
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
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modeEdit === false
          ? "AGREGAR CONDUCTOR"
          : "EDITAR CONDUCTOR";
    },
    formTitleOperationDriver() {
      return this.modeEditOperationDriver === false
          ? "AGREGAR OPERACIONES AL CONDUCTOR"
          : "EDITAR ENLACE A OPERACION";
    },
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  name: "DRIVERS-List",
  components: {
    EnsuranceDocsDriver,
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  data: () => ({
    page: {
      title: "Conductores-GD",
    },
    headersTable: FactoryHeader.get("drivers"),
    dataTable: [],
    valid: false,
    dataItem: new DriverRequestModel(),
    dataItemDefault: new DriverRequestModel(),
    dialogDriverOperation: false,
    today: moment().format("YYYY-MM-DD"),
    menuRegisterExpirationDate: false,
    listDriverOperation: [],
    headerDriverOperation: FactoryHeader.get("driverOperation"),
    loadingDriverOperation: false,
    dialogAddDriverOperation: false,
    validDriverOperation: false,
    totalDataTable: 0,
    modeEditOperationDriver: false,
    menuRegisterExpeditionDate: false,
    offsetDataTable: 0,
    itemsPage: [],
    dialogDelete: false,
    activeOperationSupervisor: false,
    ruleManual: [(v) => !!v || "Este campo es requerido"],
    ruleDni: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value!==null && value && value.length === 8) || "Este campo debe ser de 8 digitos",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
    ],
    ruleRuc: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value!==null && value && value.length === 11) || "Este campo debe ser de 11 digitos",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => ((value >= 10000000000 && value <= 10999999999) || (value >= 20000000000 && value <= 20999999999)) || "Este campo debe empezar por 10 o 20",
    ],
    rule: [(v) => !!v || "Este campo es requerido"],
    fieldsFilter: [],
    showPagination: false,
    loadingData: false,
    dialogAddEdit: false,
    identifierList:[],
    listSelected: [],
    companies: [],
    operations: [],
    operationsEdit: [],
    operationAddUnit: '',
    dialogLinkOperation: false,
    modeEdit: false,
    regimes: [],
    regimenAddUnit: '',
    valid2: false,
    idEditRegime: '',
    dialogSctr: false,
    dialogSctrPension: false,
    dialogAtcPenal: false,
    dialogAtcPoli: false,
    dialogHazmat: false,
    dialogMTC: false,
    dialogRecordDriver: false,
    itemsInsurance:[],
    loadingSctr: false,
    loadingSctrPension: false,
    loadingAtcPenal: false,
    loadingAtcPoli: false,
    listSctr: [],
    listAtcPenal: [],
    listSctrPension: [],
    listRecordDriver: [],
    listAtcPoli: [],
    listHazmat: [],
    listMTC: [],
    loadingHazmat: false,
    loadingRecordDriver: false,
    menuBirthDate: false,
    loadingMTC: false,
    flagOnlyOneOperation: false,
    extraMTC:[
      {
        template: "text-field",
        label: "CATEGORIA",
        type:"text",
        value: "",
        key: 'category',
        rule: [(v) => !!v || "Este campo es requerido"],
        required: true,
      },
    ],
  }),
  created() {
    this.fieldsFilter = [
      {
        type: "combobox",
        label: "OPERACIÓN",
        value: "",
        items: [],
        show: true,
        change: (params) => {
          if (params !== null && params !== undefined) {
            this.getExtraDataByOperationCarrier(params.pk);
          } else {
            this.getExtraDataByOperationCarrier("");
          }
          this.fieldsFilter[1].value = "";
        },
      },
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
      },
      {
        type: "text-field",
        label: "BUSCAR (NOMBRE/EMPRESA/DNI)",
        value: "",
      },
    ]
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          this.modeEdit = true;
          this.dialogAddEdit = true;
          if (params[0].party.party_identifiers.length === 0) {
            params[0].party.party_identifiers = [
              {
                code: '',
                identifier: {
                  code: '',
                  country: "",
                  id: "",
                  is_active: true,
                  name: "",
                  validator: "",
                },
                identifier_number: '',
                identifier_due_date: null,
                // identifier_expedition_date: null
              },
            ];
          }
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dataItem.companyObject = this.dataItem.company
          this.dataItem.name = this.dataItem.party.name;
          this.dataItem.identifierObject = this.dataItem.party.party_identifiers[0].identifier
          this.dataItem.identifier_number = this.dataItem.party.party_identifiers[0].identifier_number
          this.dataItem.identifier_due_date = this.dataItem.party.party_identifiers[0].identifier_due_date
          // this.dataItem.identifier_expedition_date = this.dataItem.party.party_identifiers[0].identifier_expedition_date
          this.dataItem.user_identifier  = {
            identifier_number: "",
            identifier_id: "",
            identifier_due_date: "",
            // identifier_expedition_date: ""
          }
          this.debugManual()
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus",
        description: "Agregar",
        action: () => {
          this.modeEdit = false;
          this.dataItem.birth_date = null
          this.dataItem.party.is_active = true;
          this.dialogAddEdit = true;
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-engine",
        description: "Enlazar a Operación",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogDriverOperation = true;
          this.getDataOperationDriver();
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-hospital-building",
        description: "SCTR SALUD",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogSctr = true;
          this.getDataSctrDriver(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-human",
        description: "SCTR PENSIÓN",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogSctrPension = true;
          this.getDataSctrDriverPension(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-home-modern",
        description: "ANTECEDENTES PENALES",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogAtcPenal = true;
          this.getDataAtcDriverPenal(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-library",
        description: "ANTECEDENTES POLICIALES",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogAtcPoli = true;
          this.getDataAtcDriverPoli(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-note",
        description: "HAZMAT 1",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogHazmat = true;
          this.getDataHazmatDriver(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-car",
        description: "LICENCIA MTC",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogMTC = true;
          this.getDataMTCDriver(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-account-network",
        description: "REGISTRO CONDUCTOR",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogRecordDriver = true;
          this.getDataRecordDriver(this.dataItem.id);
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
    ]
    this.getData();
    this.getExtraDataCompany();
    this.getExtraData();
    this.getExtraDataCompanyInsurance();
  },
  methods: {
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.operations = responseOperation.data;
      this.fieldsFilter[0].items = responseOperation.data;
      if (this.fieldsFilter[0].items.length === 1) {
        this.flagOnlyOneOperation = true
        this.fieldsFilter[0].show = false
        this.getExtraDataByOperationCarrier(this.fieldsFilter[0].items[0].pk)
      } else {
        this.getExtraDataByOperationCarrier('')
      }
      this.operationsEdit = responseOperation.data;
      const responseRegimens = await OperationRepository.getRegimens();
      this.regimes = responseRegimens.data;
    },
    getExtraDataByOperationCarrier: async function (operation) {
      this.fieldsFilter[1].loading = true;
      const responseCompaniCarrier =
          await OperationRepository.getCompaniesCarrierbyOperation(operation);
      this.fieldsFilter[1].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[1].items.push({
          pk: responseCompaniCarrier.data[i].carrier.name,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[1].loading = false;
      this.fieldsFilter[1].show = !(this.fieldsFilter[1].items.length === 1 && this.flagOnlyOneOperation);
    },
    getExtraDataCompany: async function () {
      const responseIdentifier =  await PartyRepository.listIdentifiers();
      this.identifierList = responseIdentifier.data;
      this.identifierList = this.identifierList.filter((item)=>item.code === 'DNI');
      const response = await CompanyRepository.listCompanies(
          "","","","carrier",""
      );
      this.companies = [];
      let arrayCompany = response.data;
      for (let i = 0; i< arrayCompany.length;i++){
        this.companies.push({
          pk: arrayCompany[i].pk,
          party: arrayCompany[i].party.name
        })
      }
    },
    close () {
      this.dialogAddEdit = false
      this.$nextTick(() => {
        this.modeEdit = false
        if (this.$refs.formDriver !== null && this.$refs.formDriver !== undefined) this.$refs.formDriver.reset()
        this.dataItem = Object.assign({}, this.dataItemDefault)
        // this.indexItemTable = -1
      })
    },
    closeAddUnitOperation () {
      this.dialogLinkOperation = false
      this.$nextTick(() => {
        if (this.$refs.formAddUnitOperation !== null && this.$refs.formAddUnitOperation !== undefined) this.$refs.formAddUnitOperation.reset()
        this.regimenAddUnit = '';
        this.operationAddUnit = '';
      })
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await TransportUnitRepository.driversSearch(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value,
          this.fieldsFilter[2].value
        );
        this.dataTable = [];
        let e;
        for (let i = 0 ; i < response.data.results.length; i++ ){
          e = {
            age: this.getAge(response.data.results[i].birth_date)
          }
          response.data.results[i] = Object.assign(response.data.results[i],e);
        }
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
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
    getDataOperationDriver: async function () {
      this.loadingDriverOperation = true;
      const response = await OperationRepository.getListOperationsDriver('', this.dataItem.id)
      this.listDriverOperation = response.data
      this.loadingDriverOperation = false;
      this.operationsEdit = this.operations.filter((item)=>{
        let in_array = false;
        for (let i = 0; i<this.listDriverOperation.length; i++){
          if (item.name === this.listDriverOperation[i].operation.name){
            in_array = true;
            break;
          }
        }
        return !in_array;
      })
    },
    getExtraDataCompanyInsurance: async function (){
      const response = await CompanyRepository.getInsurance();
      this.itemsInsurance = []
      for (let i = 0; i< response.data.length; i++) {
        this.itemsInsurance.push({pk: response.data[i].pk, party: response.data[i].party.name})
      }
    },
    getDataSctrDriver: async function (pk) {
      this.loadingSctr = true;
      const response =  await TransportUnitRepository.getSctrDriver(pk)
      this.listSctr = response.data
      this.loadingSctr = false;
    },
    getDataSctrDriverPension: async function (pk) {
      this.loadingSctrPension = true;
      const response =  await TransportUnitRepository.getSctrPensionDriver(pk)
      this.listSctrPension = response.data
      this.loadingSctrPension = false;
    },
    getDataAtcDriverPenal: async function (pk) {
      this.loadingAtcPenal = true;
      const response =  await TransportUnitRepository.getAtcPenalDriver(pk)
      this.listAtcPenal = response.data
      this.loadingAtcPenal = false;
    },
    getDataAtcDriverPoli: async function (pk) {
      this.loadingAtcPoli = true;
      const response =  await TransportUnitRepository.getAtcPoliDriver(pk)
      this.listAtcPoli = response.data
      this.loadingAtcPoli = false;
    },
    getDataHazmatDriver: async function (pk) {
      this.loadingHazmat = true;
      const response =  await TransportUnitRepository.getHazmatDriver(pk)
      this.listHazmat = response.data
      this.loadingHazmat = false;
    },
    getDataRecordDriver: async function (pk) {
      this.loadingRecordDriver = true;
      const response =  await TransportUnitRepository.getRecordDriver(pk)
      this.listRecordDriver = response.data
      this.loadingRecordDriver = false;
    },
    getDataMTCDriver: async function (pk) {
      this.loadingMTC = true;
      const response =  await TransportUnitRepository.getMTCDriver(pk)
      this.listMTC = response.data
      this.loadingMTC = false;
    },
    notifyShow(message){
      this.$emit("NotificationWarning", message)
    },
    editItem(item){
      this.idEditRegime = item.pk
      this.modeEditOperationDriver = true;
      this.dialogLinkOperation = true;
      this.operationAddUnit = item.operation.name
      this.regimenAddUnit = item.regime
      this.activeOperationSupervisor = item.is_active
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    debugManual(){
      if (this.dataItem.identifierObject === null || this.dataItem.identifierObject === undefined) {
        this.ruleManual = this.rule
      }
      if (this.dataItem.identifierObject.code === undefined) {
        this.ruleManual =  this.rule
      }
      if (this.dataItem.identifierObject.code === 'DNI') {
        this.ruleManual =  this.ruleDni
      } else if (this.dataItem.identifierObject.code === 'RUC') {
        this.ruleManual =  this.ruleRuc
      } else {
        this.ruleManual =  this.rule
      }
    },
    addUnit2Operation: async function () {
      if (this.$refs.formAddUnitOperation.validate()) {
        this.loadingData = true;
        try {
          if (!this.modeEditOperationDriver){
            let dataRequest = [];
            for (let i = 0; i < this.operationAddUnit.length; i++) {
              dataRequest.push(
                  {
                    "operation": this.operationAddUnit[i].pk,
                    "driver": this.dataItem.id,
                    "regime": isNullBlankUndefined(this.regimenAddUnit)?null:this.regimenAddUnit.pk
                  }
              )
            }
            await OperationRepository.postDriverOperation(dataRequest)
          } else {
            await OperationRepository.updateDriverOperation(
                {
                        regime: isNullBlankUndefined(this.regimenAddUnit)?null:this.regimenAddUnit.pk,
                        is_active: this.activeOperationSupervisor
                  },
                this.idEditRegime)
          }
          this.$emit('NotificationSuccess', '')
          this.getData();
          this.getDataOperationDriver()
          this.closeAddUnitOperation();
          this.$refs.tableDrivers.cleanSelected();
        } catch {
          this.$emit('NotificationError', '')
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formAddUnitOperation.validate(true);
      }
    },
    save: async function () {
      if (this.$refs.formDriver.validate()) {
        this.loadingData = true;
        try {
          this.dataItem.company = this.dataItem.companyObject.pk
          this.dataItem.user_identifier.identifier_number = this.dataItem.identifier_number
          this.dataItem.user_identifier.identifier_id = this.dataItem.identifierObject.id
          this.dataItem.user_identifier.identifier_due_date = this.dataItem.identifier_due_date
          if (this.dataItem.user_identifier.identifier_due_date === null){
            delete this.dataItem.user_identifier.identifier_due_date
          }
          delete this.dataItem.user_identifier.identifier_expedition_date
          this.dataItem.party.name = this.dataItem.name.toUpperCase()
          let dataRequest = this.dataItem
          if (!this.modeEdit) {
            await TransportUnitRepository.postDrivers(dataRequest);
          } else {
            if (this.dataItem.operation !== undefined){
              delete this.dataItem.operation;
            }
            await TransportUnitRepository.updateDrivers(dataRequest,this.dataItem.id)
          }
          this.dialogAddEdit = false;
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableDrivers.cleanSelected();
          this.getData();
        } catch (error) {
          try {
            if (!isNullBlankUndefined(error.response.data)&&!isNullBlankUndefined(error.response.data.message)){
              this.$emit('NotificationError', error.response.data.message)
            } else if (error.response.data.code === 1) {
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
        this.$refs.formDriver.validate(true);
      }
    },
    saveSctr: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postSctrDriver(data);
        } else {
          await TransportUnitRepository.updateSctrDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataSctrDriver(this.dataItem.id);
        this.getExtraDataCompanyInsurance();
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteSctr: async function (id) {
      try {
        await TransportUnitRepository.deleteSctrDriver(id);
        this.getDataSctrDriver(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveSctrPension: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postSctrPensionDriver(data);
        } else {
          await TransportUnitRepository.updateSctrPensionDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataSctrDriverPension(this.dataItem.id);
        this.getExtraDataCompanyInsurance();
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteSctrPension: async function (id) {
      try {
        await TransportUnitRepository.deleteSctrPensionDriver(id);
        this.getDataSctrDriverPension(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveAtcPenal: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postAtcPenalDriver(data);
        } else {
          await TransportUnitRepository.updateAtcPenalDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataAtcDriverPenal(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAtcPenal: async function (id) {
      try {
        await TransportUnitRepository.deleteAtcPenalDriver(id);
        this.getDataAtcDriverPenal(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveAtcPoli: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postAtcPoliDriver(data);
        } else {
          await TransportUnitRepository.updateAtcPoliDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataAtcDriverPoli(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAtcPoli: async function (id) {
      try {
        await TransportUnitRepository.deleteAtcPoliDriver(id);
        this.getDataAtcDriverPoli(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveHazmat: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postHazmatDriver(data);
        } else {
          await TransportUnitRepository.updateHazmatDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataHazmatDriver(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteHazmat: async function (id) {
      try {
        await TransportUnitRepository.deleteHazmatDriver(id);
        this.getDataHazmatDriver(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveMTC: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postMTCDriver(data);
        } else {
          await TransportUnitRepository.updateMTCDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataMTCDriver(this.dataItem.id);
        this.getData()
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteMTC: async function (id) {
      try {
        await TransportUnitRepository.deleteMTCDriver(id);
        this.getDataMTCDriver(this.dataItem.id)
        this.getData()
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    deleteRecordDriver: async function (id) {
      try {
        await TransportUnitRepository.deleteRecordDriver(id);
        this.getDataRecordDriver(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveRecordDriver: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.postRecordDriver(data);
        } else {
          await TransportUnitRepository.updateRecordDriver(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getDataRecordDriver(this.dataItem.id);
        this.getData()
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    getAge(dateString) {
      if(isNullBlankUndefined(dateString)) {
        return '-'
      }
      let hoy = new Date()
      let dateBirthDay = new Date(dateString)
      let age = hoy.getFullYear() - dateBirthDay.getFullYear()
      let diferenceMonths = hoy.getMonth() - dateBirthDay.getMonth()
      if (
          diferenceMonths < 0 ||
          (diferenceMonths === 0 && hoy.getDate() < dateBirthDay.getDate())
      ) {
        age--
      }
      return age
    }
  },
};
</script>
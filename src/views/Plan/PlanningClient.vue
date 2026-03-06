<template>
  <div>
    <table-view-layout
        ref="tableCompanyPlanning"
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
        :show-expand-row="expandRow"
        :show-pagination="showPagination"
        :title-page="'REGISTRO DE PLANIFICACIÓN'"
        :item-key-table="'pk'"
        :tabs-filter-list="tabsFilterList"
        :btns-right="btnsRight"
        @pageSizeChange="methodPageSize"
        @editItem="updateItem"
    />
    <v-dialog v-model="dialogPreConfigure" max-width="700" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>AGREGAR PLANIFICACIONES</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closePreConfig" :disabled="loadingBtnPreConfigure">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formViewPreConfigureDraft" v-model="valid6" lazy-validation @submit.prevent class="mt-3">
            <v-combobox
                v-model="dataItemDraft.operation"
                required="true"
                :rules="rule"
                :items="operacionesE"
                item-text="name"
                item-value="pk"
                dense
                return-object
                label="OPERACIÓN"
                class="mx-3"
                outlined
                @change="getOperationRoute(dataItemDraft.operation)"
            />
            <v-select
                v-model="dataItemDraft.route"
                required="true"
                :rules="rule"
                :disabled="dataItemDraft.operation === null
                || dataItemDraft.operation === undefined
                 || dataItemDraft.operation === ''||loadingRoute"
                :items="routesE"
                item-text="name"
                :loading="loadingRoute"
                item-value="pk"
                return-object
                dense
                multiple
                label="RUTAS"
                class="mx-3"
                outlined
            />
            <v-menu
                v-model="menuRegisterRangeDateDrafts"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItemDraft.range_dates"
                    label="RANGO DE FECHAS"
                    prepend-icon="mdi-calendar"
                    readonly
                    dense
                    :rules="rule"
                    class="mx-3"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  required="true"
                  v-model="dataItemDraft.range_dates"
                  no-title
                  range
                  color="primary"
              >
                <v-spacer />
                <v-btn
                    text
                    color="primary"
                    @click="menuRegisterRangeDateDrafts = false"
                >
                  OK
                </v-btn>
              </v-date-picker>
            </v-menu>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn
              color="primary"
              @click="savePreConfigure"
              :disabled="loadingBtnPreConfigure"
              :loading="loadingBtnPreConfigure">
            CONTINUAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAddEdit" max-width="900" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="close(); closeNotification()" :disabled="loadingData">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
                <v-data-table
                  v-model="selectedDraftItems"
                  @input="enterSelect()"
                  :loading="loadingDataDraft"
                  :headers="headersDraffTable"
                  :items="dataTableDraff"
                  :items-per-page="10"
                  group-by="route.destination.name"
                  :item-key="'pk'"
                  class="elevation-0 mx-3 mt-2">
                  <template v-slot:[`item.volume_format`]="{ item }">
                      <v-edit-dialog
                          v-model="miniDialog"
                          :return-value.sync="item.volume"
                          @save="saveVolume(item)"
                          @close="miniDialog=false"
                          :save-text="'GUARDAR'"
                          :cancel-text="'CANCELAR'"
                          large
                      >
                        <span class="primary--text">{{item.volume_format}}</span>
                          <template v-slot:input>
                            <v-text-field
                                v-model="item.volume"
                                placeholder="Volumen"
                                label="Editar"
                                type="number"
                                single-line
                            />
                          </template>
                        </v-edit-dialog>
                  </template>
                </v-data-table>
              <!--/v-col-->
            <!--/v-row-->
        <!--/v-card-text-->
        <v-card-actions>
          <v-spacer/>
          <v-btn
              color="primary"
              @click="saveAllDrafts"
              :disabled="loadingDataDraft"
              :loading="loadingDataDraft">
            REGISTRAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAddSubplanning" max-width="600" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>AGREGAR SUB-PLAN</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closeSubPlan" :disabled="loadingData">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formViewSub" v-model="valid" lazy-validation @submit.prevent class="mt-3">
            <v-combobox
                v-model="dataItemSub.company"
                required="true"
                :rules="rule"
                :items="carrierEListFilter"
                item-text="name"
                :loading="loadingCarriers"
                :disabled="loadingCarriers||modeEditSubPlan"
                item-value="pk"
                dense
                return-object
                label="EMPRESA DE TRANSPORTE"
                class="mx-3"
                outlined
            />
            <v-text-field
                v-model="dataItemSub.number_vehicles"
                required="true"
                :rules="rule"
                type="number"
                dense
                label="NÚMERO DE UNIDADES"
                class="mx-3"
                outlined
            />
            <v-row class="d-flex flex-row-reverse">
              <v-switch
                  v-model="dataItemSub.homologated"
                  label="HOMOLOGADAS"
                  class="mx-5"
                  dense
                  @change="dataItemSub.company = ''"
              />
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="saveSubPlan" :disabled="loadingData" :loading="loadingData">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogEditDraft" max-width="600" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>EDITAR BORRADOR</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="dialogEditDraft = false" :disabled="loadingData">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formViewGroupDraft" v-model="valid4" lazy-validation @submit.prevent class="mt-3">
            <v-text-field
                v-model="dataItemDraft.name"
                required="true"
                :rules="rule"
                dense
                label="NOMBRE"
                class="mx-3"
                outlined
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="editDraftGroup" :disabled="loadingData" :loading="loadingData">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialogDeleteDraft"
        max-width="500px"
        persistent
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
              @click="closeDraft"
              :disabled="loadingData"
          >
            CANCELAR
          </v-btn>
          <v-btn
              color="primary"
              text
              @click="deleteDraft()"
              :loading="loadingData"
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
import {isNullBlankUndefined} from "../../util/reviewData";
import {mapState} from "vuex";
import moment from "moment";
import {createURL} from "../../util/helpers";
const OperationRepository = RepositoryFactory.get("operation");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-view_planning_web')) {
      next();
    } else {
      next('401');
    }
  },
  name: "AdminPlan",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed:{
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modeEdit === false
          ? "AGREGAR REGISTRO"
          : "EDITAR REGISTRO";
    },
    btnNameDraft() {
      return this.editItemDraft === false
          ? "AGREGAR"
          : "EDITAR";
    },
    advance(){
      if(isNullBlankUndefined(this.dataItemDetail.summary))
        return 0
      if(isNullBlankUndefined(this.dataItemDetail.summary.contract_advance))
        return 0
      return this.dataItemDetail.summary.contract_advance
    },
    balance(){
      if (isNullBlankUndefined(this.dataItemDetail))
        return 0
      return this.dataItemDetail.amount - this.dataItemDetail.summary.accumulated_amount
    },
    carrierEListFilter(){
      return this.carriersE.filter(item => {
        return item.homologated === this.dataItemSub.homologated;
      });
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
    headersTable: FactoryHeader.get("plan"),
    headersDraffTable: FactoryHeader.get("planDraftRegister"),
    dataTable: [],
    dataTableDraff: [],
    dialogControl: false,
    totalDataTable: 0,
    totalDataTableControl: 0,
    tabsFilterList: [],
    modeEdit: false,
    modeEditSubPlan: false,
    showDetail: true,
    fieldsFilter: [],
    dialogDelete: false,
    dialogPreConfigure: false,
    valid6: false,
    menuRegisterRangeDateDrafts: false,
    loadingBtnPreConfigure: false,
    dataItem: {
      pk: "",
      name: "",
      operation: "",
      customer:"",
      route:"",
      route_id:"",
      state: "draft",
      volume: null,
      charge_date: "",
      planned_date: "",
      number_vehicles: null,
      subplannings: [],
      draft_group: null
    },
    dataItemDefault: {
      pk: "",
      name: "",
      operation: "",
      customer:"",
      route:"",
      state: "draft",
      route_id:"",
      volume: null,
      charge_date: "",
      planned_date: "",
      number_vehicles: null,
      subplannings: [],
      draft_group: null
    },
    dataItemSub: {
      pk: "",
      name: "",
      planning: "",
      charge_date:"",
      planned_date:"",
      number_vehicles:"",
      planning_id:"",
      company_id:"",
      company: "",
      homologated: true,
    },
    dataItemSubDefault: {
      pk: "",
      name: "",
      planning: "",
      charge_date:"",
      planned_date:"",
      number_vehicles:"",
      planning_id:"",
      company_id:"",
      company: "",
      homologated: true,
    },
    dataItemDraft: {
      pk: "",
      name: "",
      created: "",
      updated: "",
      number_plannings: "",
      range_dates: [],
      operation: "",
      route:""
    },
    dataItemDraftDefault: {
      pk: "",
      name: "",
      created: "",
      updated: "",
      number_plannings: "",
      range_dates: [],
      operation: "",
      route:""
    },
    dialogAddSubplanning: false,
    loadingCarriers: false,
    dialogAddEdit: false,
    offsetDataTable: 0,
    offsetDataTableControl: 0,
    itemsPage: [],
    valid: false,
    showPagination: false,
    showPaginationControl: false,
    loadingData: false,
    listSelected: [],
    companies: [],
    loadingBtn: false,
    menuRegisterExpirationDate: false,
    menuRegisterExpeditionDate: false,
    operacionesE: [],
    routesE: [],
    itemsControl: [],
    carriersE: [],
    contractE: [],
    loadingRoute: false,
    loadingContract: false,
    loadingNumberUnit: false,
    btnsRightContract: [],
    flagExcese: false,
    typeTable: 'planning',
    valid4: false,
    id_group_draft: -1,
    loadingDataDraft: false,
    dialogEditDraft: false,
    selectedDraftItems: [],
    editItemDraft: false,
    dialogDeleteDraft: false,
    miniDialog: false,
    expandRow: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_sub_planning'),
  }),
  created() {
    this.tabsFilterList = [
      {
        name: "REGISTROS",
        action: () => {
          if (this.typeTable !== 'planning'){
            this.expandRow = AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_sub_planning')
            this.typeTable = 'planning';
            this.configActiveButtons([0,2,5]);
            this.fieldsFilter = [
              {
                type: "text-field",
                label: "BUSCAR",
                value: "",
              },
              {
                type: "combobox",
                label: "EMPRESA CLIENTE",
                value: "",
                items: [],
                loading: false,
                show: true,
                change: params => {
                  if (params !== null && params!==undefined){
                    this.getExtraDataOperationByClient(params.name)
                  } else {
                    this.getExtraDataOperationByClient('')
                  }
                  this.fieldsFilter[2].value = ''
                },
              },
              {
                type: "combobox",
                label: "OPERACIÓN",
                value: "",
                items: [],
                show: true,
              },
              {
                type: "datepicker",
                label: "FECHA DE CARGA",
                value: null,
                range: true,
                menu: false,
              },
              {
                type: "datepicker",
                label: "FECHA PLANIFICADA",
                value: null,
                range: true,
                menu: false,
              },
            ];
            this.getData();
            this.$refs.tableCompanyPlanning.cleanSelected();
          }
        },
      }
    ];
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_planning')) {
      this.tabsFilterList.push(
          {
            name: "BORRADORES",
            action: () => {
              if (this.typeTable !== 'draft'){
                this.expandRow = false
                this.typeTable = 'draft';
                this.configActiveButtons([0,1,3,4]);
                this.fieldsFilter = [
                  {
                    type: "text-field",
                    label: "BUSCAR",
                    value: "",
                  }
                ];
                this.getData();
                this.$refs.tableCompanyPlanning.cleanSelected();
              }
            },
          })
    }
    this.fieldsFilter = [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
      {
        type: "combobox",
        label: "EMPRESA CLIENTE",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple: true,
        change: params => {
          if (params !== null && params!==undefined){
            this.getExtraDataOperationByClient(params)
          } else {
            this.getExtraDataOperationByClient('')
          }
          this.fieldsFilter[2].value = ''
        },
      },
      {
        type: "combobox",
        label: "OPERACIÓN",
        value: "",
        items: [],
        show: true,
        multiple: true,
      },
      {
        type: "datepicker",
        label: "FECHA DE CARGA",
        value: null,
        range: true,
        menu: false,
      },
      {
        type: "datepicker",
        label: "FECHA PLANIFICADA",
        value: null,
        range: true,
        menu: false,
      },
    ];
    this.btnsRight = [
      {
        icon: "mdi-plus",
        description: "Agregar",
        action: () => {
          this.dialogPreConfigure = true;
        },
        show: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_planning'),
        ruleActivate: () => true,
      },
      {
        icon: "mdi-undo-variant",
        description: "Reanudar",
        action: (params) => {
          this.modeEdit = true;
          this.dialogAddEdit = true;
          this.dataItemDraft = JSON.parse(JSON.stringify(params[0]));
          this.id_group_draft = this.dataItemDraft.pk;
          this.getDataDraft();
        },
        show: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_planning'),
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-source-fork",
        description: "ASIGNAR",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogAddSubplanning = true;
          this.modeEditSubPlan = false;
          this.getExtraDataByOperationCarrier(this.dataItem.operation.pk);
          this.dataItemSub.homologated = true;
        },
        show: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_sub_planning'),
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-pencil",
        description: "Editar borrador",
        action: (params) => {
          this.dialogEditDraft = true;
          this.dataItemDraft = JSON.parse(JSON.stringify(params[0]));
        },
        show: true,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_planning'),
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-delete",
        description: "Eliminar borrador",
        action: (params) => {
          this.dialogDeleteDraft = true;
          this.dataItemDraft = JSON.parse(JSON.stringify(params[0]));
          this.id_group_draft = this.dataItemDraft.pk;
        },
        show: true,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.planning-create_planning'),
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          //this.btnsRight[5].loading = true;
          OperationRepository.getPlanning(
              "",
              "",
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              "xlsx"
          ).then(({ data }) => {
            createURL(`Reporte_de_Planificacion`,data,'xlsx');
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationError', 'No se encontrarón resultados')
          }).finally(()=>{
            console.log("Finally")
            //this.btnsRight[5].loading = false;
          });
        },
        show: true,
        permission: true,
        loading: false,
        ruleActivate: () => true,
      },
    ]
    this.getData();
    this.getExtraData();
    this.getExtraDataCompanies();
    this.configActiveButtons([0,2,5]);
  },
  methods: {
    enterSelect() {
      this.editItemDraft = this.selectedDraftItems.length === 1;
        if(this.selectedDraftItems.length === 1){
          this.dataItem = JSON.parse(JSON.stringify(this.selectedDraftItems[0]));
          this.getExtraDataByOperationRoute(this.dataItem.operation,false)
        } else {
          this.dataItem = Object.assign({}, this.dataItemDefault)
          if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
        }
    },
    getExtraDataCompanies: async function () {
      const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
      this.fieldsFilter[1].items = responseCompanies.data;
      if (responseCompanies.data.length === 1) {
        this.fieldsFilter[1].show = false;
      }
    },
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){ //.name
      this.fieldsFilter[2].loading = true;
      let clientOperationArray=[];
      for(let i=0; i<client.length; i++)
      {
        clientOperationArray.push(client[i].name);
      }
      const responseOperation = await OperationRepository.getOperationsList(clientOperationArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    getNumberUnits: async function(operation,volume){
      if(isNullBlankUndefined(operation)|| isNullBlankUndefined(volume)){
        this.$emit("NotificationWarning","La operacion y volumen" +
            " deben figurar en el registro")
        return 0;
      }
      //this.loadingNumberUnit = true;
      let number = 0;
      try {
        const response = await OperationRepository.getNumberUnitsPlannig(
            operation.pk,
            volume)
        //this.dataItem.number_vehicles = response.data.number_vehicles
        number = response.data.number_vehicles
      } catch (error) {
        this.$emit("NotificationError",error.response.data.message)
      }/* finally {
        this.loadingNumberUnit = false;
      }*/
      return number
    },
    getDataDraft: async function () {
      this.loadingDataDraft = true;
      try {
        const response = await OperationRepository.getPlanningDraftGroupDetail(this.id_group_draft)
        this.dataTableDraff = [];
        for (let i = 0; i < response.data.planning.length; i++ ){
          var e
          if (response.data.planning[i].volume === null) {
            e = {
              volume_format : 'Click para editar',
              unit_format: '-',
            }
          } else {
            e = {
              volume_format : response.data.planning[i].volume.toLocaleString(),
              unit_format: response.data.planning[i].number_vehicles,
            }
          }
          response.data.planning[i] = Object.assign(response.data.planning[i],e);
          this.dataTableDraff.push(response.data.planning[i])
        }
        //console.log(this.dataTableDraff)
      } catch (e) {
        console.log(e);
      } finally {
        this.loadingDataDraft = false;
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        var response
        if (this.typeTable === 'planning') {
          response = await OperationRepository.getPlanning(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              "json"
          );
          this.dataTable = [];
          for (let i = 0; i < response.data.results.length; i++ ){
            let number_vehicles_asigned_count = 0;
            for (let j = 0; j<response.data.results[i].subplannings.length; j++){
              number_vehicles_asigned_count += response.data.results[i].subplannings[j].number_vehicles
            }
            let e = {
              number_vehicles_asigned: number_vehicles_asigned_count,
              volume_format : response.data.results[i].volume.toLocaleString(),
            }
            response.data.results[i] = Object.assign(response.data.results[i],e);
            this.dataTable.push(response.data.results[i])
          }
        } else if (this.typeTable === 'draft') {
          response = await OperationRepository.getDraftPlanning(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value
          );
          this.dataTable = response.data.results;
        }
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (let i = 0; i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable); i++) {
          this.itemsPage.push(i + 1);
        }
      } catch (e) {
        console.log(e);
      } finally {
        if (this.typeTable === 'planning') {
          this.headersTable = FactoryHeader.get('plan')
        } else if (this.typeTable === 'draft') {
          this.headersTable = FactoryHeader.get('planDraft')
        }
        this.loadingData = false;
        this.showPagination = true;
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    getExtraDataByOperationCarrier: async function (operation) {
      this.loadingCarriers = true;
      this.carriersE = [];
      const responseCompaniCarrier =
          await OperationRepository.getOperationsCarrierActive(operation);
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.carriersE.push({
          pk: responseCompaniCarrier.data[i].carrier.pk,
          name: responseCompaniCarrier.data[i].carrier.name,
          homologated: responseCompaniCarrier.data[i].homologated,
        });
      }
      this.loadingCarriers = false;
    },
    updateItem(data){
      this.modeEditSubPlan = true;
      this.dialogAddSubplanning = true;
      this.dataItemSub = Object.assign({},data.subItem)
      this.dataItemSub.homologated = true;
      this.dataItem = JSON.parse(JSON.stringify(data.item));
      this.getExtraDataByOperationCarrier(data.item.operation.pk);
    },
    saveSubPlan: async function () {
      if (this.$refs.formViewSub.validate()) {
        this.loadingData = true;
        try {
          var su = 0;
          for(let i = 0; i<this.dataItem.subplannings.length; i++){
            if(this.dataItemSub.pk !== this.dataItem.subplannings[i].pk){
              su = su + this.dataItem.subplannings[i].number_vehicles
            }
          }
          if(!this.modeEditSubPlan){
            let dataRequest = JSON.parse(JSON.stringify(this.dataItemSub));
            dataRequest.company_id = dataRequest.company.pk
            dataRequest.planning_id = this.dataItem.pk;
            await OperationRepository.postSubPlanning(dataRequest);
          } else {
            await OperationRepository.updateSubPlanning({
              company_id: this.dataItemSub.company.pk,
              number_vehicles:   this.dataItemSub.number_vehicles
            }, this.dataItemSub.pk);
          }
          if((Number.parseInt(this.dataItemSub.number_vehicles) + su) > Number.parseInt((this.dataItem.number_vehicles))){
            this.$emit('NotificationSuccess', 'GUARDADO CORRECTAMENTE, SE HA SOBREPASADO LA CANTIDAD PLANIFICADA')
          } else if((Number.parseInt(this.dataItemSub.number_vehicles) + su) === Number.parseInt((this.dataItem.number_vehicles))){
            this.$emit("NotificationSuccess","GUARDADO CORRECTAMENTE, SE HA CUMPLIDO CON LA CANTIDAD PLANIFICADA")
          } else {
            this.$emit('NotificationSuccess','');
          }
          this.closeSubPlan();
          this.$refs.tableCompanyPlanning.cleanSelected();
          this.getData();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formViewSub.validate(true);
      }
    },
    saveAllDrafts: async function () {
      try {
        for (let i = 0; i < this.dataTableDraff.length; i++) {
          if(isNullBlankUndefined(this.dataTableDraff[i].volume)||isNullBlankUndefined(this.dataTableDraff[i].number_vehicles)){
            this.$emit('NotificationError', 'FALTAN LLENAR DATOS DE VOLUMEN O UNIDADES')
            return
          }
        }
        this.loadingDataDraft = true;
        for (let i = 0; i < this.dataTableDraff.length; i++) {
          await OperationRepository.updatePlanning(
              {state: 'posted'},
              this.dataTableDraff[i].pk
          )
        }
        await OperationRepository.deleteDraft(this.id_group_draft);
        this.close();
        this.getData();
        this.$emit('NotificationSuccess', '')
      } catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      } finally {
        this.loadingDataDraft = false;
      }
    },
    saveVolume: async function (item) {
        if(item.volume < 0){
          this.$emit('NotificationError', 'NO ES UN NÚMERO VÁLIDO')
          return;
        }
        this.loadingDataDraft = true;
        try {
          let number = await this.getNumberUnits(item.operation, item.volume)
          if (number < 0) {
            this.$emit('NotificationError', 'NO PUDO CALCULARSE UN NÚMERO DE UNIDADES')
            return;
          }
          await OperationRepository.updatePlanning(
              {
                volume: item.volume,
                number_vehicles: number,
              }
              ,item.pk)
          this.$emit('NotificationSuccess', '')
          this.getDataDraft();
          this.miniDialog = false;
          this.getData();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingDataDraft = false;
        }

    },
    save: async function () {
      if (this.$refs.formView.validate()) {
        this.loadingDataDraft = true;
        try {
          if (this.id_group_draft === -1) {
            const response_draft = await OperationRepository.postDraft({ name: "Sin Nombre"});
            this.id_group_draft = response_draft.data.pk
          }
          this.dataItem.draft_group = this.id_group_draft;
          let dataRequest = JSON.parse(JSON.stringify(this.dataItem));
          dataRequest.name = dataRequest.charge_date + '-' + dataRequest.planned_date + '-';
          dataRequest.route_id = dataRequest.route.pk
          if (!this.editItemDraft) {
            await OperationRepository.postPlanning(dataRequest);
            this.dataItem = Object.assign({}, this.dataItemDefault)
            if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
          } else {
            await OperationRepository.updatePlanning(dataRequest,dataRequest.pk)
          }
          this.$emit('NotificationSuccess', '')
          // this.close();
          this.getDataDraft();
          this.getData();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingDataDraft = false;
        }
      } else {
        this.$refs.formView.validate(true);
      }
    },
    close(){
      this.selectedDraftItems = [];
      this.dialogAddEdit = false;
      this.$nextTick(() => {
        this.modoEdit = false
        this.dataItem = Object.assign({}, this.dataItemDefault)
        if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
      })
    },
    closeNotification(){
      if(this.typeTable === 'draft') {
        this.$emit('NotificationInfo', 'BORRADOR GUARDADO')
      }
    },
    closeDraft(){
      this.dialogEditDraft = false;
      this.dialogDeleteDraft = false;
      this.$nextTick(() => {
        this.dataItemDraft = Object.assign({}, this.dataItemDraftDefault)
        if (this.$refs.formViewGroupDraft !== null && this.$refs.formViewGroupDraft !== undefined) this.$refs.formViewGroupDraft.reset()
      })
    },
    savePreConfigure: async function (){
      if(isNullBlankUndefined(this.dataItemDraft.range_dates)) {
        this.$emit('NotificationError', 'FALTA INGRESAR FECHAS')
        return;
      }
      if(this.dataItemDraft.range_dates.length !== 2) {
        this.$emit('NotificationError', 'NO HA SELECCIONADO UN RANGO DE FECHAS')
        return
      }
      if (this.$refs.formViewPreConfigureDraft.validate()) {
        this.loadingBtnPreConfigure = true;
        if (this.dataItemDraft.range_dates[0] >= this.dataItemDraft.range_dates[1]){
          let temp = this.dataItemDraft.range_dates[0];
          this.dataItemDraft.range_dates[0] = this.dataItemDraft.range_dates[1]
          this.dataItemDraft.range_dates[1] = temp
        }
        try {
          let name = this.dataItemDraft.operation.name + ' (';
          for (let i = 0; i < this.dataItemDraft.route.length; i++){
            name = name + " " + this.dataItemDraft.route[i].name
            await OperationRepository.checkerPlanning(
                {
                  route: this.dataItemDraft.route[i].pk,
                  start_date:this.dataItemDraft.range_dates[0],
                  end_date:this.dataItemDraft.range_dates[1]
                }
            );
          }
          name = name + " )";
          const response_draft = await OperationRepository.postDraft({ name: name});
          this.id_group_draft = response_draft.data.pk
          var desde = moment(this.dataItemDraft.range_dates[0]);
          var hasta = moment(this.dataItemDraft.range_dates[1]);
          var dia_actual = desde;
          this.dataItem.draft_group = this.id_group_draft;
          while (dia_actual.isSameOrBefore(hasta)) {
            for (let i = 0; i < this.dataItemDraft.route.length; i++){
              this.dataItem.route_id =  this.dataItemDraft.route[i].pk;
              this.dataItem.state = "draft";
              this.dataItem.volume = null;
              this.dataItem.number_vehicles = null;
              this.dataItem.charge_date = dia_actual.format("YYYY-MM-DD");
              this.changedPlannedDate(this.dataItemDraft.route[i])
              let dataRequest = JSON.parse(JSON.stringify(this.dataItem));
              dataRequest.name = dataRequest.charge_date + '-' + dataRequest.planned_date + '-';
              try {
                await OperationRepository.postPlanning(dataRequest);
              } catch {
                console.log("Ignored")
              }
            }
            dia_actual.add(1, 'days');
          }
          this.$emit('NotificationSuccess', 'OPERACIÓN EXITOSA, BORRADOR CREADO');
          this.modeEdit = true;
          await this.getDataDraft();
          this.dialogAddEdit = true;
          this.getData();
          this.closePreConfig();
          this.$refs.tableCompanyPlanning.cleanSelected();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingBtnPreConfigure = false;
        }
      } else {
        this.$refs.formViewPreConfigureDraft.validate(true);
      }
    },
    editDraftGroup: async function (){
      if (this.$refs.formViewGroupDraft.validate()) {
        this.loadingData = true;
        try {
          let dataRequest = JSON.parse(JSON.stringify(this.dataItemDraft));
          await OperationRepository.updateDraft({ name: dataRequest.name },dataRequest.pk)
          this.$emit('NotificationSuccess', '')
          this.closeDraft();
          this.getData();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formViewGroupDraft.validate(true);
      }
    },
    deleteDraft: async function () {
      this.loadingData = true;
      try {
        const response = await OperationRepository.getPlanningDraftGroupDetail(this.id_group_draft)
        for (let i = 0; i < response.data.planning.length; i++ ){
          await OperationRepository.deletePlanning(response.data.planning[i].pk);
        }
        await OperationRepository.deleteDraft(this.dataItemDraft.pk);
        this.closeDraft();
        this.getData();
      } catch (e) {
        console.log(e);
      } finally {
        this.loadingData = false;
      }
    },
    deletePlanning: async function () {
      this.loadingDataDraft = true;
      var flag_discart_draft = false;
      if (this.dataTableDraff.length === 1) {
        flag_discart_draft = true;
      }
      await OperationRepository.deletePlanning(this.dataItem.pk);
      this.dataItem = Object.assign({}, this.dataItemDefault)
      if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
      this.editItemDraft = false;
      this.getDataDraft();
      this.getData();
      if(flag_discart_draft){
        this.$emit("NotificationInfo","BORRADOR DESCARTADO")
        this.close();
      }
      this.loadingDataDraft = false;
    },
    closePreConfig(){
      this.dialogPreConfigure = false;
      this.$nextTick(() => {
        this.dataItemDraft = Object.assign({}, this.dataItemDraftDefault)
        if (this.$refs.formViewPreConfigureDraft !== null && this.$refs.formViewPreConfigureDraft !== undefined) this.$refs.formViewPreConfigureDraft.reset()
      })
    },
    closeSubPlan(){
      this.modeEditSubPlan = false;
      this.dialogAddSubplanning = false;
      this.$nextTick(() => {
        this.dataItemSub = Object.assign({}, this.dataItemSubDefault)
        if (this.$refs.formViewSub !== null && this.$refs.formViewSub !== undefined) this.$refs.formViewSub.reset()
      })
    },
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.fieldsFilter[2].items = responseOperation.data;
      this.operacionesE = responseOperation.data;
      if (this.fieldsFilter[2].items.length === 1) {
        this.flagOnlyOneOperation = true
        this.fieldsFilter[2].show = false
        //this.getExtraDataByOperationRoute(this.fieldsFilter[2].items[0].pk,true)
      } else {
        //this.getExtraDataByOperationRoute('',true)
      }
    },
    getOperationRoute: async function (operation) {
      if(isNullBlankUndefined(operation)){
        return;
      }
      this.dataItemDraft.route = ""
      this.loadingRoute = true;
      const response =
          await OperationRepository.getRute(operation.pk);
      this.routesE = [];
      for (let i = 0; i < response.data.length; i++) {
        this.routesE.push({
          pk: response.data[i].pk,
          name: response.data[i].name,
          days: response.data[i].days
        })
      }
      this.loadingRoute = false;
    },
    getExtraDataByOperationRoute: async function (operation, reload) {
      if(isNullBlankUndefined(operation)){
        return;
      }
      this.loadingRoute = true;
      if(reload) {
        this.dataItem.route = ''
      }
      const responseCompaniCarrier =
          await OperationRepository.getRute(operation.pk);
      this.routesE = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.routesE.push({
          pk: responseCompaniCarrier.data[i].pk,
          name: responseCompaniCarrier.data[i].destination.name,
          days: responseCompaniCarrier.data[i].days
        })
      }
      if(this.routesE.length === 1) {
        if(reload) {
          this.dataItem.route = this.routesE[0]
        }
        this.changedPlannedDate(this.routesE[0])
      }
      this.loadingRoute = false;
    },
    changedPlannedDate(route){
      if(isNullBlankUndefined(route)||isNullBlankUndefined(this.dataItem.charge_date)){
        return;
      }
      if (isNullBlankUndefined(route.days)){
        this.dataItem.planned_date = moment(this.dataItem.charge_date).add(0,'days').format('YYYY-MM-DD');
        return
      }
      this.dataItem.planned_date = moment(this.dataItem.charge_date).add(route.days,'days').format('YYYY-MM-DD');
    },
    configActiveButtons(listActive){
      for (let i = 0; i< this.btnsRight.length; i++) {
        this.btnsRight[i].show = !!listActive.includes(i) && this.btnsRight[i].permission;
      }
    },
  },
}
</script>

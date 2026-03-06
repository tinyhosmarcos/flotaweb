<template>
  <div>
    <table-view-layout
      :data-table="dataTable"
      :limit-data="$store.state.limitDataTable"
      :total-data="totalDataTable"
      :headers-table="headersTable"
      :fields-filter="fieldsFilter"
      :show-btn-refresh="true"
      :show-btn-filter="true"
      :show-btn-expand="true"
      :show-btn-config="true"
      :show-select="false"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-expand-row="true"
      :show-pagination="showPagination"
      :title-page="'REPORTE DE CARGAS VOLUMÉTRICAS'"
      :item-key-table="'pk'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
  </div>
</template>

<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "../headers/FactoryHeader.js";
import {createURL} from "../../../util/helpers";
import {mapState} from "vuex";
var numeral = require("numeral");
const DifferentiationRepository = RepositoryFactory.get("differentiation");
const OperationRepository = RepositoryFactory.get("operation");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const ProductRepository = RepositoryFactory.get("product");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.receipts-view_volumetric_load_web')
      || AuthorizationRepository.getLocalUser().user.is_superuser) {
      next();
    } else {
      next('401');
    }
  },
  computed: {
    ...mapState(["limitDataTable"]),
  },
  name: "ReporteCargasVolumetricas",
  components: {
    TableViewLayout: () => import("../../../layouts/data/TableViewLayout.vue"),
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    headersTable: FactoryHeader.get("variaciones"),
    rule: [(v) => !!v || "El campo es requerido"],
    dataTable: [],
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    fieldsFilter: [],
    tab: null,
    btnsRight: [],
    showPagination: false,
    dialogExportReport: false,
    loadingData: false,
    loadingForm: false,
    listSelected: [],
    flagOnlyOneOperation: false,
    validExportReport: false,
    operationForm: [],
    operationFormValue: '',
    carrierForm: [],
    carrierFormValue: '',
    routeForm: [],
    routeFormValue: '',
    menuReport: false,
    rangeExport:[],
    carrierFormShow: true,
    routeFormShow: true,
    carrierFormloading: false,
    routeFormloading: false,
  }),
  created() {
    this.fieldsFilter = [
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
            this.getExtraDataByOperationRuteClient(params)
          } else {
            this.getExtraDataOperationByClient('')
            this.getExtraDataByOperationRuteClient('')
          }
          this.fieldsFilter[1].value = ''
          this.fieldsFilter[2].value = ''
          this.fieldsFilter[3].value = ''
          this.fieldsFilter[4].value = ''
        },
      },
      {
        type: "combobox",
        label: "OPERACIÓN",
        value: "",
        items: [],
        show: true,
        multiple: true,
        change: (params) => {
          if (params !== null && params !== undefined) {
            this.getExtraDataByOperationCarrier(params);
            this.getExtraDataByOperationUnitTransport(params);
            this.getExtraDataByOperationRute(params)
          } else {
            this.getExtraDataByOperationCarrier("");
            this.getExtraDataByOperationUnitTransport("");
            this.getExtraDataByOperationRute("")
          }
          this.fieldsFilter[3].value = "";
          this.fieldsFilter[5].value = "";
        },
      },
      {
        type: "combobox",
        label: "RUTA",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple: true
      },
      {
        type: "combobox",
        label: "EMPRESA TRANSPORTE",
        value: "",
        items: [],
        show: true,
        multiple: true,
        change: (params) => {
          if (params !== null && params !== undefined) {
            this.getExtraDataByCompanyUnitTransport(params);
          } else {
            this.getExtraDataByCompanyUnitTransport("");
          }
          //this.fieldsFilter[3].value = '';
        },
      },
      {
        type: "combobox",
        label: "PLACAS",
        value: "",
        items: [],
        show: true,
        multiple: true, 
      },
      {
        type: "combobox",
        label: "PRODUCTO",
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
        type: "combobox",
        label: "METODOLOGIA",
        value: "",
        items: [
          { pk:"comptometer", name: "CONTOMETRO" },
          { pk:"weight", name: "PESOS" },
          { pk:"measuring_tape", name: "WINCHA" },
          { pk:"grounded_tank", name: "TANQUE A TIERRA" }
        ],
        show: true,
        multiple: true,
      },
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
      {
        type: "switch",
        label: "CON VARIACIÓN PERMISIBLE EXCEDIDA",
        value: false,
      },
    ]
    this.btnsRight = [
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "Generar Excel",
        action: () => {
          this.btnsRight[0].loading = true;
          DifferentiationRepository.getDiferenciacion(
            "",
            "",
            "xlsx",
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value,
            this.fieldsFilter[2].value,
            this.fieldsFilter[3].value,
            this.fieldsFilter[4].value,
            this.fieldsFilter[5].value,
            this.fieldsFilter[6].value,
            this.fieldsFilter[7].value,
            this.fieldsFilter[8].value,
              this.fieldsFilter[9].value
          )
            .then(({ data }) => {
              createURL("REPORTE_DE_CARGAS_VOLUMETRICAS",data,'xlsx')
              this.$emit("NotificationSuccess", "");
            })
            .catch(() => {
              this.$emit("NotificationError", "No se encontraron resultados");
            })
            .finally(() => {
              this.btnsRight[0].loading = false;
            });
        },
        show: true,
        ruleActivate: () => true,
        loading: false,
      },
      {
        icon: "mdi-file-pdf-box",
        color: "red",
        description: "Generar PDF",
        action: () => {
          this.btnsRight[1].loading = true;
          DifferentiationRepository.getDiferenciacion(
            "",
            "",
            "pdf",
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value,
            this.fieldsFilter[2].value,
            this.fieldsFilter[3].value,
            this.fieldsFilter[4].value,
            this.fieldsFilter[5].value,
            this.fieldsFilter[6].value,
            this.fieldsFilter[7].value,
            this.fieldsFilter[8].value,
              this.fieldsFilter[9].value
          )
            .then(({ data }) => {
              createURL("REPORTE_DE_CARGAS_VOLUMETRICAS",data,'pdf')
              this.$emit("NotificationSuccess", "");
            })
            .catch((error) => {
              this.showErrorsAysncHttp(error);
            })
            .finally(() => {
              this.btnsRight[1].loading = false;
            });
        },
        show: true,
        ruleActivate: () => true,
        loading: false,
      },
    ];
    this.getData();
    this.getExtraData();
    this.getExtraDataProducts();
    this.getExtraDataCompanies();
  },
  methods: {
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await DifferentiationRepository.getDiferenciacion(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          "table",
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value,
          this.fieldsFilter[2].value,
          this.fieldsFilter[3].value,
          this.fieldsFilter[4].value,
          this.fieldsFilter[5].value,
          this.fieldsFilter[6].value,
          this.fieldsFilter[7].value,
          this.fieldsFilter[8].value,
          this.fieldsFilter[9].value
        );
        this.dataTable = response.data.results.map((item)=>{
          let dataItem = item
          item.freight_price = 'S/.' + numeral(item.freight_price).format('0,0.00');
          item.vol_charged_total = numeral(item.vol_charged_total).format('0,0.00') + ' ('+ ((item.methodology==='weight')?' 60°)':' OBS)');
          item.uncharged_volume = numeral(item.uncharged_volume).format('0,0.00') + ' ('+ ((item.methodology==='weight')?' 60°)':' OBS)');
          item.volume_to_discharge = numeral(item.volume_to_discharge).format('0,0.00') + ' ('+ ((item.methodology==='weight')?' 60°)':' OBS)');
          item.subtotal = numeral(item.subtotal).format('0,0.00') + ' ('+ ((item.methodology==='weight')?' 60°)':' OBS)');
          item.permissible_variation = numeral(item.permissible_variation).format('0,0.00');
          item.excess_variation = numeral(item.excess_variation).format('0,0.00');
          return dataItem
        })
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
    getExtraDataCompanies: async function () {
      const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
      this.fieldsFilter[0].items = responseCompanies.data;
      if (responseCompanies.data.length === 1) {
        this.fieldsFilter[0].show = false;
      }
    },
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){
      this.fieldsFilter[1].loading = true;
      let operationByClientArray=[];
      for(let i=0; i<client.length; i++){
        operationByClientArray.push(client[i].name);
      }
      const responseOperation = await OperationRepository.getOperationsList(operationByClientArray.join());
      this.fieldsFilter[1].items = responseOperation.data;
      this.fieldsFilter[1].loading = false;
    },
    getExtraDataByOperationRuteClient: async function (client){
      this.fieldsFilter[2].loading = true;
      let operationRuteClientArray=[];
      for(let i=0; i<client.length; i++){
        operationRuteClientArray.push(client[i].pk)
      }
      const responseOperation = await OperationRepository.getRute('',operationRuteClientArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    // List route of the operation
    getExtraDataByOperationRute: async function (operation){
      this.fieldsFilter[2].loading = true;
      let operationRuteArray=[];
      for(let i=0; i<operation.length; i++){
        operationRuteArray.push(operation[i].pk);
      }
      const responseOperation = await OperationRepository.getRute(operationRuteArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
      if (this.fieldsFilter[2].items.length === 1 && this.flagOnlyOneOperation) {
        this.fieldsFilter[2].value = this.fieldsFilter[2].items[0];
        this.fieldsFilter[2].show = false;
      } else {
        this.fieldsFilter[2].show = true;
      }
    },
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.fieldsFilter[1].items = responseOperation.data;
      if (responseOperation.data.length === 1) {
        this.fieldsFilter[1].show = false;
        this.flagOnlyOneOperation = true
        this.getExtraDataByOperationCarrier(this.fieldsFilter[1].items[0].pk)
        this.getExtraDataByOperationRute(this.fieldsFilter[1].items[0].pk)
      }else {
        this.getExtraDataByOperationCarrier('')
        this.getExtraDataByOperationRute('')
      }
    },
    getExtraDataByOperationCarrier: async function (operation) {
      let operationCarrierArray=[];
      for(let i=0; i<operation.length; i++){
        operationCarrierArray.push(operation[i].pk);
      }
      const responseCompaniCarrier =
        await OperationRepository.getCompaniesCarrierbyOperation(operationCarrierArray.join());
      this.fieldsFilter[3].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[3].items.push({
          pk: responseCompaniCarrier.data[i].pk,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[3].loading = false
      if (this.fieldsFilter[3].items.length === 1 && this.flagOnlyOneOperation) {
        this.fieldsFilter[3].show = false
        this.getExtraDataByCompanyUnitTransport(this.fieldsFilter[3].items[0].carrier)
      } else {
        if (this.flagOnlyOneOperation) {
          this.getExtraDataByOperationUnitTransport(this.fieldsFilter[1].items[0].pk)
        } else {
          this.getExtraDataByOperationUnitTransport('')
        }
        this.fieldsFilter[3].show = true
      }
    },
    getExtraDataByOperationUnitTransport: async function (operation) {
      let operationUnitTransportArray=[];
      for(let i=0; i<operation.length; i++){
        operationUnitTransportArray.push(operation[i].pk);
      }
      const responseUnitTransport =
        await OperationRepository.getTransportUnityByOperationLite(operationUnitTransportArray.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].transport_unit,
          name: responseUnitTransport.data[i].name,
        });
      }
    },
    getExtraDataByCompanyUnitTransport: async function (company) {
      if (company === "") return;
      let unitTransportArray=[];
      for(let i=0; i<company.length; i++)
      {
        unitTransportArray.push(company[i].carrier);
      }
      const responseUnitTransport =
        await TransportUnitRepository.getTransportUnitByCompany(unitTransportArray.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].id,
          name: responseUnitTransport.data[i].tractos[0].name,
        });
      }
    },
    getExtraDataProducts: async function () {
      const response = await ProductRepository.getProducts();
      this.fieldsFilter[5].items  = response.data;
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
  },
};
</script>
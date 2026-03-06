<template>
    <v-container fluid class="down-top-padding">
        <BaseBreadcrumb v-if="noShow" :title="page.title" :icon="page.icon" :breadcrumbs="breadcrumbs"></BaseBreadcrumb>
      <v-btn v-if="noShow"  bottom color="primary" dark fab fixed right @click="showConfigDialog=true">
        <v-icon>mdi-cog</v-icon>
      </v-btn>
      <v-dialog v-model="showConfigDialog" max-width="600">
        <v-card>
          <div class="d-md-flex align-items-center pt-5 px-5">
            <div>
              <h3 class="title font-weight-bold">CONFIGURACIÓN</h3>
            </div>
            <v-spacer />
            <div class="ml-auto">
              <custom-filter-form :fields-filter="filterForm" @submitFilter="getResumeData()" />
            </div>
          </div>
          <v-list>
            <v-list-item>
              <v-list-item-title>GRAFICOS DE TABLERO (SE RECOMIENDA DE 7 - 9)</v-list-item-title>
            </v-list-item>
            <v-divider></v-divider>
            <v-list-item-group
                v-model="columnValue"
                class="overflow-y-auto"
                multiple
                max-height="300"
                style="height: 300px"
            >
              <template v-for="(item, i) in listChart">
                <v-divider v-if="!item" :key="`divider-${i}`" />
                <v-list-item v-else :key="`itemcolumns-${i}`" :value="item">
                  <template v-slot:default="{ active }">
                    <v-list-item-content>
                      <v-list-item-title v-text="item.name" />
                    </v-list-item-content>
                    <v-list-item-action>
                      <v-checkbox
                          v-model="item.show"
                          :input-value="active"
                          color="primary accent-4"
                      />
                    </v-list-item-action>
                  </template>
                </v-list-item>
              </template>
            </v-list-item-group>
          </v-list>
          <v-card-actions>
            <v-spacer />
            <v-btn @click="showConfigDialog=false" text >
              CERRAR
            </v-btn>
            <v-btn @click="saveConfig()" text color="primary">
              GUARDAR
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-dialog>
        <v-row>
            <template v-if="noShow"></template>
            <v-col v-show="listChart[0].show" cols="12" sm="12" lg="12">
              <CardsResumeData
                  :event-trigger="listChart[0].reload"
                  :operation="filterForm[0].value"
              />
            </v-col>
            <v-col v-show="listChart[1].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
              <CheckListNumberChartStack
                  v-if="showOperations&&showCompanies"
                  :operations="operations"
                  :operation="filterForm[0].value"
                  :companies="companies"
                  :event-trigger="listChart[1].reload"
                  @focus="showChartFocus"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
            <v-col v-show="listChart[2].show" cols="12" sm="12" :md="sizeColumn"  :lg="sizeColumn">
              <NoComplianceChartColumns
                  v-if="showOperations&&showCompanies"
                  :operations="operations"
                  :operation="filterForm[0].value"
                  :companies="companies"
                  :event-trigger="listChart[2].reload"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
                  @focus="showChartFocus"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
            <v-col v-show="listChart[3].show" cols="12" sm="12" lg="12">
              <ResumeTableList
                  v-if="showOperations&&showCompanies"
                  :operations="operations"
                  :companies="companies"
                  :operation="filterForm[0].value"
                  :event-trigger="listChart[3].reload"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading"
                  style="height: 300px"
              />
            </v-col>
            <v-col v-show="listChart[4].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
              <VolumeUnchargeChartStack
                  v-if="showOperations"
                  :operations="operations"
                  :operation="filterForm[0].value"
                  :event-trigger="listChart[4].reload"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
                  @focus="showChartFocus"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
            <v-col v-show="listChart[5].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
              <VariationLocationChart
                  v-if="showLocations&showOperations"
                  :operations="operations"
                  :locations="locations"
                  :operation="filterForm[0].value"
                  :event-trigger="listChart[5].reload"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
                  @focus="showChartFocus"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
            <v-col v-show="listChart[6].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
              <Top10DriversBarCharts
                  v-if="showCompanies&showOperations"
                  :companies="companies"
                  :operation="filterForm[0].value"
                  :operations="operations"
                  :event-trigger="listChart[6].reload"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
                  @focus="showChartFocus"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
          <v-col v-show="listChart[7].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
            <VariationTransitLocation
                v-if="showLocations&showOperations"
                :locations="locations"
                :operations="operations"
                :operation="filterForm[0].value"
                :event-trigger="listChart[7].reload"
                @NotificationSuccess="showSnackbarSuccess"
                @NotificationError="showSnackbarError"
                @focus="showChartFocus"
            />
            <v-skeleton-loader
                v-else
                type="table-heading, image"
                style="height: 300px"
            />
          </v-col>
            <v-col v-show="listChart[8].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
              <VolChargeUnChargeCompany
                  v-if="showOperations&showCompanies"
                  :operations="operations"
                  :operation="filterForm[0].value"
                  :companies="companies"
                  :event-trigger="listChart[8].reload"
                  @focus="showChartFocus"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
              <v-col v-show="listChart[9].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
                <VariationNetaLocation
                    v-if="showOperations&showProducts"
                    :operations="operations"
                    :operation="filterForm[0].value"
                    :products="products"
                    :event-trigger="listChart[9].reload"
                    @NotificationSuccess="showSnackbarSuccess"
                    @NotificationError="showSnackbarError"
                    @focus="showChartFocus"
                />
                <v-skeleton-loader
                    v-else
                    type="table-heading, image"
                    style="height: 300px"
                />
              </v-col>
              <v-col v-show="listChart[10].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
                <RegisterWorkTareo
                    v-if="showCompanies&showOperations&showDrivers"
                    :companies="companies"
                    :drivers="drivers"
                    :operations="operations"
                    :operation="filterForm[0].value"
                    :event-trigger="listChart[10].reload"
                    @NotificationSuccess="showSnackbarSuccess"
                    @NotificationError="showSnackbarError"
                    @focus="showChartFocus"
                />
                <v-skeleton-loader
                    v-else
                    type="table-heading, image"
                    style="height: 300px"
                />
              </v-col>
            <v-col v-show="listChart[11].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
              <EfectiveWork
                  v-if="showCompanies&showOperations&showDrivers"
                  :companies="companies"
                  :drivers="drivers"
                  :operations="operations"
                  :event-trigger="listChart[11].reload"
                  :operation="filterForm[0].value"
                  @NotificationSuccess="showSnackbarSuccess"
                  @NotificationError="showSnackbarError"
                  @focus="showChartFocus"
              />
              <v-skeleton-loader
                  v-else
                  type="table-heading, image"
                  style="height: 300px"
              />
            </v-col>
          <v-col v-show="listChart[12].show" cols="12" sm="12" :md="sizeColumn" :lg="sizeColumn">
            <Top10DriversTareo
                v-if="showCompanies&showOperations"
                :companies="companies"
                :operations="operations"
                :operation="filterForm[0].value"
                :event-trigger="listChart[12].reload"
                @NotificationSuccess="showSnackbarSuccess"
                @NotificationError="showSnackbarError"
                @focus="showChartFocus"
            />
            <v-skeleton-loader
                v-else
                type="table-heading, image"
                style="height: 300px"
            />
          </v-col>
        </v-row>
    </v-container>
</template>

<script>

import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
const OperationRepository = RepositoryFactory.get("operation");
const DifferentiationsRepository = RepositoryFactory.get("differentiation");
const TransportUnitRepository = RepositoryFactory.get("transportUnit")
const AuthorizationRepository = RepositoryFactory.get("authentication")
const ProductRepository = RepositoryFactory.get("product")
import BaseBreadcrumb from "../../components/commonComponents/BaseBreadcrumb";
import {getWebSocketCheckList} from "../../repositories/clients/websocket";
import {isNullBlankUndefined} from "../../util/reviewData";

export default {
  name: "Analytical",
  data: () => ({
    page: {
      title: "TABLERO DE CONTROL"
    },
    breadcrumbs: [
      {
        text: "GRÁFICOS Y TABLAS RESUMEN",
        disabled: false,
        to: '#'
      }
    ],
    operations: [],
    companies : [],
    locations: [],
    drivers: [],
    products: [],
    showOperations : false,
    showCompanies: false,
    showLocations: false,
    showDrivers: false,
    showProducts: false,
    connection: null,
    filterForm: [
      {
        type: 'v-select',
        multiple: false,
        value: null,
        items: [],
        label: 'OPERACIÓN',
        change: (params) => {
          console.log(params)
        }
      }
    ],
    listChart: [
      {
        index: 0,
        name: "CARTILLAS RESUMEN",
        show: true,
        reload: false,
      },
      {
        index: 1,
        name: "N° CHECKLIST X EMPRESA DE TRANSPORTE",
        show: true,
        reload: false,
      },
      {
        index: 2,
        name: "N° NO CONFORMIDADES X EMPRESA DE TRANSPORTE",
        show: true,
        reload: false,
      },
      {
        index: 3,
        name: "TOP 10 RESUMEN",
        show: true,
        reload: false,
      },
      {
        index: 4,
        name: "VOLUMEN DESCARGADO",
        show: true,
        reload: false,
      },
      {
        index: 5,
        name: "VARIACIÓN TOTAL POR GRIFO",
        show: true,
        reload: false,
      },
      {
        index: 6,
        name: "TOP 10 CONDUCTORES POR VARIACIÓN NETA",
        show: true,
        reload: false,
      },
      {
        index: 7,
        name: "VARIACIÓN BRUTA EN TRÁSITO",
        show: true,
        reload: false,
      },
      {
        index: 8,
        name: "VOL. DE DESCARGA Y CARGA POR EMPRESA",
        show: true,
        reload: false,
      },
      {
        index: 9,
        name: "VARIACIÓN NETA POR GRIFOS",
        show: true,
        reload: false,
      },
      {
        index: 10,
        name: "TOTAL DE CHECKING DIARIO",
        show: true,
        reload: false,
      },
      {
        index: 11,
        name: "PORCENTAJE DE (TRABAJO Y DESCANSO) EFECTIVO",
        show: true,
        reload: false,
      },
      {
        index: 12,
        name: "(TOP 10) CONDUCTORES PROGRAMADOS",
        show: true,
        reload: false,
      },
    ],
    noShow: true,
    sizeColumn: 6,
    showConfigDialog: false,
    columnValue: '',
    keyReload: -1,
  }),
  components: {
      BaseBreadcrumb,
      CheckListNumberChartStack: () => import('@/views/DashBoard/dashboardComponents/CheckListNumberChartStack'),
      VolumeUnchargeChartStack: () => import('@/views/DashBoard/dashboardComponents/VolumeUnchargeChartStack'),
      NoComplianceChartColumns: () => import('@/views/DashBoard/dashboardComponents/NoComplianceChartColumns'),
      CardsResumeData: () => import('@/views/DashBoard/dashboardComponents/CardsResumeData'),
      VolChargeUnChargeCompany: () => import('@/views/DashBoard/dashboardComponents/VolChargeUnChargeCompany'),
      RegisterWorkTareo: () => import('@/views/DashBoard/dashboardComponents/RegisterWorkTareo'),
      VariationNetaLocation: () => import('@/views/DashBoard/dashboardComponents/VariationNetaLocation'),
      Top10DriversBarCharts: () => import('@/views/DashBoard/dashboardComponents/Top10DriversBarCharts'),
      Top10DriversTareo: () => import('@/views/DashBoard/dashboardComponents/Top10DriversTareo'),
      EfectiveWork: () => import('@/views/DashBoard/dashboardComponents/EfectiveWork'),
      VariationTransitLocation: ()=> import('@/views/DashBoard/dashboardComponents/VariationTransitLocation'),
      ResumeTableList: () => import('@/views/DashBoard/dashboardComponents/ResumeTableList'),
      VariationLocationChart: () => import('@/views/DashBoard/dashboardComponents/VariationLocationChart'),
      CustomFilterForm: () => import("../../layouts/data/CustomFilterForm.vue")
      // ChargeUnChargeChart: () => import('@/views/DashBoard/dashboardComponents/product-sales/ChargeUnChargeChart'),
  },
  created() {
    if (!isNullBlankUndefined(AuthorizationRepository.getLocalCharts())){
      this.listChart = AuthorizationRepository.getLocalCharts()
    }
    this.getDataOperations();
    this.getDataCompany();
    this.getDataLocations();
    this.getDataDrivers();
    this.getDataProducts();
    this.socketConnect();
  },
  watch: {
    '$store.state.expandViewTable': function() {
      setTimeout(function () {
        if (!this.$store.state.expandViewTable) {
          this.listChart[this.keyReload].reload = !this.listChart[this.keyReload].reload
        }
      }.bind(this), 1000)
    }
  },
  methods:{
    getResumeData() {
      for(let i = 0; i<this.listChart.length;i++){
        if(this.listChart[i].show){
          this.listChart[i].reload = !this.listChart[i].reload
        }
      }
    },
    getDataOperations: async function () {
      const response = await OperationRepository.getOperationsList();
      this.operations = []
      for (let i = 0; i< response.data.length; i++) {
        this.operations.push({
          pk: response.data[i].name,
          name: response.data[i].name,
          operation: response.data[i].pk
        })
      }
      this.filterForm[0].items = this.operations
      this.showOperations = true;
    },
    getDataDrivers: async function () {
      const response = await TransportUnitRepository.getLiteDrivers()
      this.drivers = response.data;
      this.showDrivers = true;
    },
    getDataLocations:async function () {
      const response = await DifferentiationsRepository.getPuntoR()
      this.locations = response.data;
      this.showLocations = true;
    },
    getDataProducts: async function () {
      const response = await ProductRepository.getProducts();
      this.products = [];
      for (let i = 0; i < response.data.length; i++) {
        this.products.push({
          pk: response.data[i].id,
          name: response.data[i].name,
        });
      }
      this.showProducts = true;
    },
    getDataCompany: async function () {
      this.companies = []
      const response = await OperationRepository.getCompaniesCarrierbyOperation(null)
      for (let i = 0; i < response.data.length; i++) {
        this.companies.push({
          pk: response.data[i].carrier.pk,
          name: response.data[i].carrier.name,
          carrier: response.data[i].carrier.pk,
          operation: response.data[i].operation.pk
        });
      }
      this.showCompanies = true;
    },
    socketConnect () {
      this.connection = getWebSocketCheckList()
      this.connection.onopen = function () {
      }
      this.connection.onmessage = (event) => {
        try {
          let message = JSON.parse(event.data)
          if (message.type === 'checklist_created') {
            this.listChart[1].reload = !this.listChart[1].reload;
            setTimeout(this.listChart[2].reload = !this.listChart[2].reload, 10000)
          }
        } catch (e) {
          console.log(e)
        }
      }
      this.connection.onclose = function () {
        setTimeout(this.socketConnect, 5000)
      }
    },
    showChartFocus (data) {
        this.keyReload = data.chart
        if (data.focus) {
            for(let i = 0;i<this.listChart.length;i++){
              this.listChart[i].show = i === data.chart;
            }
            this.noShow = false;
            this.sizeColumn = 12;
        } else {
            for(let i = 0;i<this.listChart.length;i++){
              this.listChart[i].show = true;
            }
            this.noShow = true;
            this.sizeColumn = 6;
        }
    },
    showSnackbarSuccess(_message){
      this.$emit("NotificationSuccess", _message);
    },
    showSnackbarError(_message){
      this.$emit("NotificationError", _message);
    },
    showSnackbarWarning(_message){
      this.$emit("NotificationWarning", _message);
    },
    showSnackbarInfo(_message){
      this.$emit("NotificationInfo", _message);
    },
    saveConfig(){
      this.showConfigDialog=false
      localStorage.setItem('charts-list', JSON.stringify(this.listChart))
      for(let i = 0; i<this.listChart.length;i++){
        if(this.listChart[i].show){
          this.listChart[i].reload = !this.listChart[i].reload
        }
      }
      this.$emit("NotificationSuccess", '');
    }
  }
};

</script>
<style>
.v-data-table > .v-data-table__wrapper > table > tbody > tr > td,
.v-data-table > .v-data-table__wrapper > table > thead > tr > td,
.v-data-table > .v-data-table__wrapper > table > tfoot > tr > td {
  font-weight: 70 !important;
  font-size: small !important;
}
::-webkit-scrollbar {
  width: 9px;
  height: 9px;
}
::-webkit-scrollbar-thumb {
  background: #ccc;
  border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
  background: #b3b3b3;
  box-shadow: 0 0 2px 1px rgba(0, 0, 0, 0.2);
}
::-webkit-scrollbar-thumb:active {
  background-color: #999999;
}
::-webkit-scrollbar-track {
  background: #e1e1e1;
  border-radius: 4px;
}
::-webkit-scrollbar-track:hover,
::-webkit-scrollbar-track:active {
  background: #d4d4d4;
}
</style>
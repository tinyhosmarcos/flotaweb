<template>
  <v-card flat class="mb-7">
    <v-card-text class="pa-0">
      <v-toolbar flat>
        <v-toolbar-title>RESUMEN TOP 10</v-toolbar-title>
        <v-spacer />
        <custom-filter-form :fields-filter="filterForm" @submitFilter="getData()" />
        <v-tooltip bottom>
          <template #activator="tooltip">
            <v-btn :loading="loadingReport"  color="red" icon v-on="{ ...tooltip.on }" @click="getReport()">
              <v-icon>mdi-file-pdf-box</v-icon>
            </v-btn>
          </template>
          <span>DESCARGAR</span>
        </v-tooltip>
        <template v-slot:extension>
          <v-tabs v-model="tab" color="primary" show-arrows>
            <v-tab :key="expired">
              <span>(TOP 10) NO CONFORMIDADES</span>
            </v-tab>
            <v-tab :key="driverNoCompliance">
              <span>(TOP 10) CONDUCTORES CON MÁS NO CONFORMIDADES</span>
            </v-tab>
            <v-tab :key="companyNoCompliance">
              <span>(TOP 10) NO CONFORMIDADES MAS FRECUENTES POR EMPRESAS</span>
            </v-tab>
            <v-tab :key="unitChecklist">
              <span>(TOP 10) N° CHECKLIST POR UNIDADES</span>
            </v-tab>
          </v-tabs>
        </template>
      </v-toolbar>
      <v-tabs-items v-model="tab">
        <v-tab-item :key="expired">
          <v-card>
            <v-data-table
                dense
                :items="itemsExpired"
                hide-default-footer
                :loading="loadingDataExpired"
                :headers="headersExpired"
                class="elevation-0"
                :sort-by="['counter']"
                :sort-desc="[true]"
            />
          </v-card>
        </v-tab-item>
        <v-tab-item :key="driverNoCompliance">
          <v-card>
            <v-data-table
                dense
                :items="itemsDriverNoCompliance"
                hide-default-footer
                :headers="headersDriverNoCompliance"
                class="elevation-0"
                :sort-by="['counter']"
                :loading="loadingDataDriverNoCompliance"
                :sort-desc="[true]"
            />
          </v-card>
        </v-tab-item>
        <v-tab-item :key="companyNoCompliance">
          <v-card>
            <v-data-table
                hide-default-footer
                dense
                :loading="loadingDataCompanyNoCompliance"
                :items="itemsCompanyNoCompliance"
                :headers="headerCompanyNoCompliance"
                :sort-by="['counter']"
                class="elevation-0"
                :sort-desc="[true]"
            >
              <template  v-slot:[`item.operation_name`]="{ item }">
                <span v-for="(op,indx) in item.operation_name" :key="indx +'opn'">
                  {{op}}
                </span>
              </template>
            </v-data-table>
          </v-card>
        </v-tab-item>
        <v-tab-item :key="unitChecklist">
          <v-card>
            <v-data-table
                hide-default-footer
                dense
                :items="itemsUnitChecklist"
                :loading="loadingDataUnitChecklist"
                :headers="headerUnitChecklist"
                :sort-by="['counter_checklist']"
                class="elevation-0"
                :sort-desc="[true]"
            />
          </v-card>
        </v-tab-item>
      </v-tabs-items>
    </v-card-text>
  </v-card>
</template>

<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import moment from "moment";
import {createURL} from "../../../util/helpers";
import {isNullBlankUndefined} from "../../../util/reviewData";
const ChekListDashRepository = RepositoryFactory.get("dashboardCheklist");
export default {
  name: "ResumeTableList",
  props: {
    operations: {
      type: Array,
      default: null,
    },
    companies: {
      type: Array,
      default: null,
    },
    operation: {
      type: Object,
      default: null,
    },
    eventTrigger: {},
  },
  watch: {
    eventTrigger: function() {
      this.getData()
    }
  },
  data: () => ({
    loadingDataExpired: false,
    loadingDataDriverNoCompliance: false,
    loadingDataCompanyNoCompliance: false,
    loadingDataUnitChecklist: false,
    tab: null,
    expired: null,
    driverNoCompliance: null,
    companyNoCompliance: null,
    unitChecklist: null,
    showFilter: false,
    carrier: null,
    carriers: [],
    itemsExpired: [],
    itemsDriverNoCompliance: [],
    itemsCompanyNoCompliance: [],
    itemsUnitChecklist: [],
    filterForm: [],
    headersExpired: [
      {
        value: "item",
        text: "NO CONFORMIDAD",
        align: "left", sortable: false
      },
      { value: "count", text: "CANTIDAD", align: "right" , sortable: true },
    ],
    headersDriverNoCompliance: [
      { value: "driver", text: "CONDUCTOR", align: "left", sortable: false },
      {
        value: "company",
        text: "EMPRESA DE TRANSPORTE", align: "left",
        sortable: false
      },
      {
        value: "counter",
        text: "N° DE NO CONFORMIDADES", align: "right", sortable: true
      },
    ],
    headerCompanyNoCompliance: [
      {
        value: "company",
        text: "EMPRESA DE TRANSPORTE", align: 'left'
      },
      {
        value: "non_compliance",
        text: "NO CONFOMIDAD", align: 'left'
      },
      { value: "counter", text: "FRECUENCIA", align: 'right' },
    ],
    headerUnitChecklist: [
      {
        value: "tracto",
        text: "UNIDAD", align: 'left'
      },
      {
        value: "operation_name",
        text: "OPERACIÓN", align: 'left'
      },
      {
        value: "company",
        text: "EMPRESA DE TRANSPORTE", align: 'left'
      },
      { value: "counter_checklist", text: "N° CHECKLIST", align: 'right' },
      { value: "counter_no_compliance", text: "N° NO CONFORMIDADES EN SUS CHECKLIST", align: 'right' },
    ],
    menuStartDate: false,
    menuEndDate: false,
    dateStartDate: null,
    dateEndDate: null,
    loadingReport: false,
  }),
  components: {
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
  },
  created() {
    this.filterForm = [
      {
        type: 'v-select',
        multiple: false,
        value: null,
        items: this.operations,
        label: 'OPERACIÓN',
        disabled: false,
        change: (params) => {
          this.filterForm[1].items = this.companies;
          if(!isNullBlankUndefined(params)){
            this.filterForm[1].items = this.filterForm[1].items.filter((item)=>{
              return item.operation === params.operation;
            })
          }
        }
      },
      {
        type: 'v-select',
        multiple: true,
        value: null,
        items: this.companies,
        label: 'EMPRESA'
      },
      {
        type: 'datepicker',
        menu: false,
        value: moment().subtract(4,'months').startOf('month').format("YYYY-MM-DD"),
        range: false,
        label: 'VER DESDE:',
        max: moment().format("YYYY-MM-DD")
      },
      {
        type: 'datepicker',
        menu: false,
        value: moment().format("YYYY-MM-DD"),
        range: false,
        label: 'VER HASTA:',
        max: moment().format("YYYY-MM-DD")
      }
    ];
    this.getData();
  },
  methods: {
    getReport: async function () {
      try{
        this.loadingReport = true;
        let response = null
        if (this.tab === 0) {
          response = await ChekListDashRepository.NoComplianceTop(
              this.filterForm[0].value,
              this.filterForm[1].value,
              this.filterForm[2].value,
              this.filterForm[3].value,
              'pdf'
          );
          createURL("TOP 10 NO CONFORMIDADES",response.data, 'pdf');
          this.$emit("NotificationSuccess", "");
        } else if (this.tab === 1) {
          response = await ChekListDashRepository.NoComplianceDrivers(
              this.filterForm[0].value,
              this.filterForm[1].value,
              this.filterForm[2].value,
              this.filterForm[3].value,
              'pdf'
          );
          createURL("CONDUCTORES CON MÁS NO CONFORMIDADES",response.data, 'pdf');
          this.$emit("NotificationSuccess", "");
        } else if (this.tab === 2) {
          response = await ChekListDashRepository.MostFrequentNoCompliance(
              this.filterForm[0].value,
              this.filterForm[1].value,
              this.filterForm[2].value,
              this.filterForm[3].value,
              'pdf'
          );
          createURL("EMPRESAS CON MAS NO CONFORMIDADES",response.data, 'pdf');
          this.$emit("NotificationSuccess", "");
        } else if (this.tab === 3) {
          response = await ChekListDashRepository.getCheckListUnitCounter(
              this.filterForm[0].value,
              this.filterForm[1].value,
              this.filterForm[2].value,
              this.filterForm[3].value,
              'pdf'
          );
          createURL("CHECKLIST POR UNIDADES DE TRANSPORTE",response.data, 'pdf');
          this.$emit("NotificationSuccess", "");
        } else {
          this.loadingReport = false;
        }
      } catch (e) {
        this.$emit("NotificationError", "Lo sentimos, no se pudo descargar el PDF");
      } finally {
        this.loadingReport = false;
      }

    },
    getDataNoComplianceTop: async function () {
      this.loadingDataExpired = true;
      const response = await ChekListDashRepository.NoComplianceTop(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      );
      this.itemsExpired = response.data;
      this.loadingDataExpired = false;
    },
    getDataDriverNoCompliance: async function () {
      this.loadingDataDriverNoCompliance = true;
      const response = await ChekListDashRepository.NoComplianceDrivers(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      );
      this.itemsDriverNoCompliance = response.data.data;
      this.loadingDataDriverNoCompliance = false;
    },
    getDataCompanyNoCompliance: async function () {
      this.loadingDataCompanyNoCompliance = true;
      const response = await ChekListDashRepository.MostFrequentNoCompliance(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      );
      this.itemsCompanyNoCompliance = response.data.data;
      this.loadingDataCompanyNoCompliance = false;
    },
    getDataUnitChecklist: async function () {
      this.loadingDataUnitChecklist = true;
      const response = await ChekListDashRepository.getCheckListUnitCounter(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      );
      this.itemsUnitChecklist = response.data.data;
      this.loadingDataUnitChecklist = false;
    },
    getData() {
      if(!isNullBlankUndefined(this.operation)){
        this.filterForm[0].value = this.operation
        this.filterForm[0].disabled = true
        this.filterForm[1].items = this.companies;
        this.filterForm[1].items = this.filterForm[1].items.filter((item)=>{
          return item.operation === this.filterForm[0].value.operation;
        })
      } else {
        this.filterForm[0].disabled = false
      }
      this.getDataNoComplianceTop();
      this.getDataDriverNoCompliance();
      this.getDataCompanyNoCompliance();
      this.getDataUnitChecklist();
    }
  }
};
</script>
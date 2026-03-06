<template>
    <v-card class="mb-7">
      <v-progress-linear indeterminate v-if="loading" />
      <v-card-text class="pa-5">
        <div class="d-sm-flex align-center">
          <div>
            <h3 class="title font-weight-regular">REGISTROS EFECTIVOS DE TRABAJO</h3>
          </div>
          <v-spacer />
          <div class="ml-auto">
            <custom-filter-form :fields-filter="filterForm" @submitFilter="getData()" />
            <v-tooltip bottom>
              <template #activator="tooltip">
                <v-btn :loading="loadingReport"  color="red" icon v-on="{ ...tooltip.on }" @click="getReport()">
                  <v-icon>mdi-file-pdf-box</v-icon>
                </v-btn>
              </template>
              <span>DESCARGAR</span>
            </v-tooltip>
            <v-tooltip bottom>
              <template #activator="tooltip">
                <v-btn icon v-on="{ ...tooltip.on }" @click="focusApply()">
                  <v-icon v-if="focus">mdi-arrow-expand</v-icon>
                  <v-icon v-else>mdi-arrow-collapse</v-icon>
                </v-btn>
              </template>
              <span>FOCO</span>
            </v-tooltip>
          </div>
        </div>
      <div class="pb-6 mt-5">
          <v-row>
            <v-col cols="12" md="6" lg="6" sm="12">
              <vue-apex-charts
                  :key="keyRestart"
                  type="pie"
                  :height="height"
                  :options="chartOptions"
                  :series="series"
              />
            </v-col>
            <v-col cols="12" md="6" lg="6" sm="12">
              <vue-apex-charts
                  :key="keyRestart"
                  type="pie"
                  :height="height"
                  :options="chartOptions2"
                  :series="series2"
              />
            </v-col>
          </v-row>
        </div>
      </v-card-text>
    </v-card>
</template>

<script>
import VueApexCharts from "vue-apexcharts";
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
const TareoRepository = RepositoryFactory.get("tareo");
import {mapMutations, mapState} from "vuex";
import {createURL, getThemeColors} from "../../../util/helpers";
import moment from "moment";
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "ApexPieCharts",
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
    drivers: {
      type: Array,
      default: null,
    },
    eventTrigger: {},
  },
  data: () => ({
    filterForm: [],
    keyRestart: false,
    loading: false,
    height: 350,
    trigger: 0,
    loadingReport: false,
    focus: false,
    piechart: false,
    series: [0, 0],
    series2: [0, 0],
    chartOptions: {
      labels: ['TRABAJO POR VALIDAR', 'TRABAJO EFECTIVO'],
      colors: getThemeColors(),
      legend: {
        position: 'bottom'
      },
      chart: {
        toolbar: {
          show: true
        }
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
            toolbar: {
              show: true
            }
          },
          legend: {
            position: 'bottom'
          }
        }
      }]
    },
    chartOptions2: {
      labels: ['DESCANSO POR VALIDAR', 'DESCANSO EFECTIVO'],
      colors: getThemeColors(),
      legend: {
        position: 'bottom'
      },
      chart: {
        toolbar: {
          show: true
        }
      },
      responsive: [{
        breakpoint: 480,
        options: {
          chart: {
            width: 200,
          },
          legend: {
            position: 'bottom'
          }
        }
      }]
    }
  }),
  watch: {
    eventTrigger: function() {
      this.getData()
    }
  },
  computed: {
    ...mapState(["expandViewTable"]),
  },
  mounted() {
    this.onResize();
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
        multiple: false,
        value: null,
        items: this.companies,
        label: 'EMPRESA',
      },
      {
        type: 'v-select',
        multiple: false,
        value: null,
        items: this.drivers,
        label: 'CONDUCTOR'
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
    ]
    this.getData()
  },
  components: {
    VueApexCharts,
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
  },
  methods: {
    onResize() {
      this.windowSize = { x: window.innerWidth, y: window.innerHeight };
    },
    ...mapMutations({
      setViewExpandTable: "SET_VIEW_EXPAND_TABLE",
    }),
    getData: async function(){
      this.loading = true;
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
      const response = await TareoRepository.getScheduleChecking(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.filterForm[4].value,
      )
      let worked = response.data.worked, rested = response.data.rested;
      this.series = [worked.total - worked.efective, worked.efective]
      this.series2 = [rested.total - rested.efective, rested.efective]
      this.keyRestart = !this.keyRestart;
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await TareoRepository.getScheduleChecking(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.filterForm[4].value,
          'pdf'
      )
      createURL("REPORTE DE TRABAJO-DESCANSO EFECTIVO ",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 11
      })
      if (this.focus) {
        this.height = this.windowSize.y - 250;
      } else {
        this.height = 350;
      }
    },
  }
};
</script>



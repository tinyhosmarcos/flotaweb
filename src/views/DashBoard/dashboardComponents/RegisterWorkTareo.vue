<template>
    <v-card class="mb-7">
      <v-progress-linear indeterminate v-if="loading" />
      <v-card-text class="pa-5">
        <div class="d-sm-flex align-center">
          <div>
            <h3 class="title font-weight-regular">TOTAL DE CHECKING DIARIO </h3>
            <h6 class="subtitle-2 font-weight-light">
              TRABAJO, DESCANSO E INCIDENCIAS
            </h6>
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
        <div class="mt-4 pa-4">
            <vue-apex-charts
                type="radialBar"
                :height="height"
                :options="chartOptions"
                :series="series"
            />
        </div>
      </v-card-text>
    </v-card>
</template>

<script>
import VueApexCharts from "vue-apexcharts";
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
const TareoRepository = RepositoryFactory.get("tareo");
import {mapMutations, mapState} from "vuex";
import moment from "moment";
import {createURL} from "../../../util/helpers";
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "ApexRadialBarCharts",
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
    loading: false,
    loadingReport: false,
    height: 300,
    trigger: 0,
    focus: false,
    radialchart: false,
    series: [0, 0, 0, 0,0 ,0,0],
    chartOptions: {
      chart: {
        toolbar: {
          show: true
        }
      },
      plotOptions: {
        radialBar: {
          dataLabels: {
            name: {
              fontSize: '22px',
            },
            value: {
              fontSize: '16px',
              formatter: function(value) {
                return value;
              }
            },
            total: {
              show: true,
              label: 'Total',
              formatter: function(w) {
                return w.globals.seriesTotals.reduce((a, b) => {return a + b}, 0).toLocaleString();
              }
            }
          }
        }
      },
      labels: ['TRABAJO', 'DESCANSO', 'LICENCIA', 'VACACIONES', 'ENTRENAMIENTO', 'DENCANSO MEDICO', 'RETIRADO'],
      tooltip: {
        theme: "dark"
      }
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
      },
      {
        type: 'combobox',
        multiple: false,
        value: null,
        show: true,
        items: this.drivers,
        label: 'CONDUCTOR',
      },
    ]
    this.getData()
  },
  methods:{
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
      const response  = await TareoRepository.getWorkingCounters(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.filterForm[4].value
      )
      let create = this.createOptions(this.filterForm[2].value, this.filterForm[3].value)
      this.chartOptions = { ...this.chartOptions,...{ xaxis: { categories: create }} }
      this.chartOptionsLine2 = { ...this.chartOptionsLine2,...{ xaxis: { categories: create }} }
      if (create.length>9) {
        this.chartOptions = { ...this.chartOptions,...{ legend: { show: false }} }
      }
      delete response.data.total
      this.series = Object.values(response.data);
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await TareoRepository.getWorkingCounters(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.filterForm[4].value,
          'pdf'
      )
      createURL("REPORTE DE CHECKIN DIARIO",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    createOptions (star_date, end_date) {
      let dif = moment(end_date).diff(star_date,'month')
      let aux = []
      for (let i = dif; i >= 0; i--) {
        aux.push(moment(end_date).subtract(i,'months').format("MMM").toUpperCase())
      }
      return aux;
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 10
      })
      if (this.focus) {
        this.height = this.windowSize.y - 250;
      } else {
        this.height = 300;
      }
    },
  },
  components: {
    VueApexCharts,
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
  }
};
</script>



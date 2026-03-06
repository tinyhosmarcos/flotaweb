<template>
    <v-card class="mb-7">
      <v-progress-linear indeterminate v-if="loading" />
      <v-card-text class="pa-5">
        <div class="d-sm-flex align-center">
          <div>
            <h3 class="title font-weight-regular">VOL. (DESCARGA Y CARGA) X EMPRESA</h3>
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
          CARGA
            <vue-apex-charts
                :key="keyReload+'add'"
                :height="height"
                :options="chartOptions"
                :series="series"
            />
          DESCARGA
          <vue-apex-charts
              :key="keyReload2+'up'"
              :height="height"
              :options="chartOptions2"
              :series="seriesLine2"
          />
        </div>
      </v-card-text>
    </v-card>
</template>

<script>
import VueApexCharts from "vue-apexcharts";
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
const BallotsDashRepository = RepositoryFactory.get("dashboardBoletas");
import {createURL, getThemeColors} from "../../../util/helpers";
import moment from "moment";
import {mapMutations, mapState} from "vuex";
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "VolChargeUnChargeCompany",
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
  data: () => ({
    filterForm: [],
    loading: false,
    height: 300,
    trigger: 0,
    focus: false,
    chartOptions: {
      grid: {
        show: true,
        borderColor: "rgba(0, 0, 0, .3)",
        strokeDashArray: 3,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        },
      },
      dataLabels: {
        enabled: false
      },
      chart: {
        id: 'fb',
        // group: 'social',
        stacked: false,
        type: 'area',
        height: 300,
        toolbar: {
          show: true,
        }
      },
      stroke: {
        curve: 'smooth',
        width: 2
      },
      fill: {
        type: "gradient",
        opacity: ["0.1", "0.1"]
      },
      xaxis: {
        categories: ["-", "-", "-", "-", "-"],
        labels: {
          style: {
            cssClass: 'grey--text lighten-2--text fill-color',
          }
        },
      },
      yaxis: {
        labels: {
          formatter: function (value) {
            if (value!==undefined){
              return value.toLocaleString();
            } else {
              return value
            }
          },
          style: {
            cssClass: 'grey--text lighten-2--text fill-color',
          }
        },
      },
      markers: {
        size: 3,
      },
      tooltip: {
        theme: 'dark',
      },
      legend: {
        show: true
      },
      colors: getThemeColors()
    },
    chartOptions2: {
      grid: {
        show: true,
        borderColor: "rgba(0, 0, 0, .3)",
        strokeDashArray: 3,
        xaxis: {
          lines: {
            show: true
          }
        },
        yaxis: {
          lines: {
            show: true
          }
        },
      },
      dataLabels: {
        enabled: false
      },
      chart: {
        id: 'tw',
        // group: 'social',
        stacked: false,
        type: 'area',
        height: 300,
        toolbar: {
          show: true,
        }
      },
      stroke: {
        curve: 'smooth',
        width: 2
      },
      fill: {
        type: "gradient",
        opacity: ["0.1", "0.1"]
      },
      xaxis: {
        categories: ["-", "-", "-", "-", "-"],
        labels: {
          style: {
            cssClass: 'grey--text lighten-2--text fill-color',
          }
        },
      },
      yaxis: {
        labels: {
          formatter: function (value) {
            if (value!==undefined){
              return value.toLocaleString();
            } else {
              return value
            }
          },
          style: {
            cssClass: 'grey--text lighten-2--text fill-color',
          }
        },
      },
      markers: {
        size: 3,
      },
      tooltip: {
        theme: 'dark',
      },
      legend: {
        show: true
      },
      colors: getThemeColors()
    },
    series: [],
    seriesLine2: [],
    loadingReport: false,
    keyReload: false,
    keyReload2: false,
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
        value: this.operations[0],
        items: this.operations,
        disabled: false,
        label: 'OPERACIÓN',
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
      }
    ]
    this.initialFilter()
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
      const response = await BallotsDashRepository.getVolumeChargeUnChargeByCompany(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      )
      let create = this.createOptions(this.filterForm[2].value, this.filterForm[3].value)
      this.chartOptions = { ...this.chartOptions,...{ xaxis: { categories: create }} }
      this.chartOptions2 = { ...this.chartOptions2,...{ xaxis: { categories: create }} }
      this.series = response.data.charge;
      this.seriesLine2 = response.data.uncharge;
      this.keyReload = !this.keyReload;
      this.keyReload2 = !this.keyReload2;
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await BallotsDashRepository.getVolumeChargeUnChargeByCompany(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          'pdf'
      )
      createURL("VOLUMEN CARGADO Y DESCARGADO POR EMPRESA",response.data, 'pdf');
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
    initialFilter (){
      let aux = this.operations.filter((item)=>{
        return item.name === 'CERRO VERDE'
      });
      let activate_filter = false;
      if(aux.length>0){
        this.filterForm[0].value = aux[0]
        activate_filter = true;
      } else {
        if (this.operations.length>0) {
          this.filterForm[0].value = this.operations[0]
          activate_filter = true;
        }
      }
      if(activate_filter) {
        this.filterForm[1].items = this.filterForm[1].items.filter((item)=>{
          return item.operation === this.filterForm[0].value.operation;
        })
      }
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 8
      })
      if (this.focus) {
        this.height = (this.windowSize.y - 300)/2;
      } else {
        this.height = 308;
      }
    },
  },
  components: {
    VueApexCharts,
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
  }
};
</script>



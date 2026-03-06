<template>
    <v-card class="mb-7">
      <v-progress-linear indeterminate v-if="loading" />
      <v-card-text class="pa-5">
        <div class="d-sm-flex align-center">
          <div>
            <h3 class="title font-weight-regular">VARIACIÓN NETA</h3>
            <v-switch
                dense
                v-model="switch1"
                :label="labelSwitch"
                :loading="loading"
                :disabled="loading"
                @change="getData"
            />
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
          PORCENTAJE
          <vue-apex-charts
            :height="height"
            :options="chartOptions"
            :series="series"
          />
          VARIACIÓN
          <vue-apex-charts
            :height="height"
            :options="chartOptionsLine2"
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
  name: "VariationNetaLocation",
  props: {
    operations: {
      type: Array,
      default: null,
    },
    products: {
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
    height: 270,
    loadingReport: false,
    switch1: true,
    trigger: 0,
    focus: false,
    chartOptions: {
      chart: {
        id: 'fb',
        // group: 'social',
        stacked: false,
        type: 'line',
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
      stroke: {
        curve: 'smooth',
      },
      xaxis: {
        type: "datetime",
        labels: {
          style: {
            cssClass: "grey--text lighten-2--text fill-color"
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
      colors: getThemeColors()
    },
    series: [
      {data:[0,0,0,0,0], name: '--'},
    ],
    seriesLine2: [
      {data:[0,0,0,0,0], name: '-'},
    ],
    chartOptionsLine2: {
      chart: {
        id: 'tw',
        // group: 'social',
        type: 'line',
        stacked: false,
        toolbar: {
          show: true
        }
      },
      stroke: {
        curve: 'smooth',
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
      xaxis: {
        type: "datetime",
        labels: {
          style: {
            cssClass: "grey--text lighten-2--text fill-color"
          },
          // format: 'MMM',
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
      colors: getThemeColors()
    },
  }),
  watch: {
    eventTrigger: function() {
      this.getData()
    }
  },
  computed: {
    ...mapState(["expandViewTable"]),
    labelSwitch(){
      if (this.switch1){
        return "VER POR EMPRESAS"
      } else {
        return "VER POR GRIFOS"
      }
    }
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
          console.log(params)
        }
      },
      {
        type: 'v-select',
        multiple: false,
        value: null,
        items: this.products,
        label: 'PRODUCTO',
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
    getData(){
      if(!isNullBlankUndefined(this.operation)){
        this.filterForm[0].value = this.operation
        this.filterForm[0].disabled = true
      } else {
        this.filterForm[0].disabled = false
      }
      // this.getDataPercentage();
      this.getDataVariation();
    },
    getDataPercentage: async function(){
      this.loading = true;
      const response  = await BallotsDashRepository.getPercentageNet(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      )
      let series_product = []
      this.series = []
      for (let i = 0; i < response.data.data.length; i++){
        if(!series_product.includes(response.data.data[i].product)){
          series_product.push(response.data.data[i].product)
        }
      }
      for (let i = 0; i < series_product.length; i++){
        let array = response.data.data.filter((item)=>{
          return item.product === series_product[i];
        })
        let array_2 = []
        for (let i = 0; i < array.length; i++){
          array_2.push({x: new Date(array[i].date), y: array[i].percentage})
        }
        this.series.push({name: series_product[i], data: array_2});
      }
      this.loading = false;
    },
    getDataVariation: async function(){
      this.loading = true;
      const response  = await BallotsDashRepository.getVariationNet(
          this.filterForm[0].value,
          this.filterForm[1].value,
          null,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.switch1
      )
      let series_location = []
      this.seriesLine2 = [];
      this.series = []
      for (let i = 0; i < response.data.data.length; i++){
        if(!series_location.includes(response.data.data[i].name+' - '+response.data.data[i].product)){
          series_location.push(response.data.data[i].name+' - '+response.data.data[i].product)
        }
      }
      for (let i = 0; i < series_location.length; i++){
        let array = response.data.data.filter((item)=>{
          return item.name+' - '+item.product === series_location[i];
        })
        let array_2 = [];
        let array_3 = [];
        for (let i = 0; i < array.length; i++){
          if (array[i].date < this.filterForm[2].value){
            array_2.push({x: new Date(this.filterForm[2].value), y: array[i].variation*-1})
            array_3.push({x: new Date(this.filterForm[2].value), y: array[i].percentage})
          } else {
            array_2.push({x: new Date(array[i].date), y: array[i].variation*-1})
            array_3.push({x: new Date(array[i].date), y: array[i].percentage})
          }
        }
        this.seriesLine2.push({name: series_location[i], data: array_2});
        this.series.push({name: series_location[i], data: array_3});
      }
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await BallotsDashRepository.getVariationNet(
          this.filterForm[0].value,
          this.filterForm[1].value,
          null,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.switch1,
          'pdf'
      )
      createURL("REPORTE DE VARIACIÓN NETA",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    initialFilter (){
      let aux = this.operations.filter((item)=>{
        return item.name === 'CERRO VERDE'
      });
      if(aux.length>0){
        this.filterForm[0].value = aux[0]
      } else {
        if (this.operations.length>0) {
          this.filterForm[0].value = this.operations[0]
        }
      }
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
        chart: 9
      })
      if (this.focus) {
        this.height = (this.windowSize.y - 300)/2;
      } else {
        this.height = 270;
      }
    },
  },
  components: {
    VueApexCharts,
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
  }
};
</script>



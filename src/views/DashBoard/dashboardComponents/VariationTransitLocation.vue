<template>
  <v-card flat class="mb-7">
    <v-progress-linear indeterminate v-if="loading" />
    <v-card-text class="pa-5">
      <div class="d-md-flex align-center">
        <div>
          <h3 class="title font-weight-regular">VARIACIÓN BRUTA</h3>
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
      <div
        class="mt-5 mt-md-0"
      >
        <vue-apex-charts
          type="area"
          :height="height"
          :options="options"
          :series="series"
        />
      </div>
    </v-card-text>
  </v-card>
</template>

<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
const BoletasDashRepository = RepositoryFactory.get("dashboardBoletas");
import VueApexCharts from "vue-apexcharts";
import moment from "moment";
import {mapMutations, mapState} from "vuex";
import {createURL} from "../../../util/helpers";
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "VariationTransitLocation",
  props: {
    locations: {
      type: Array,
      default: null,
    },
    operations: {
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
    options: {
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
        toolbar: {
          show: true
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
        categories: ['-', '-', '-', '-', '-', '-', '-', '-'],
        labels: {
          style: {
            cssClass: 'grey--text lighten-2--text fill-color',
          }
        },
      },
      yaxis: {
        labels: {
          style: {
            cssClass: 'grey--text lighten-2--text fill-color',
          },
          formatter: function (value) {
            if (value!==undefined)
              return value.toLocaleString();
            else
              return value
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
        show: false
      }
    },
    series: [{
      name: '-',
      data: [0, 0, 0, 0, 0, 0, 0, 0,0,0]
    }],
    filterForm: [],
    height: 308,
    windowSize: {
      x: 0,
      y: 0,
    },
    loading: false,
    trigger: 0,
    focus: false,
    switch1: true,
    loadingReport: false
  }),
  created() {
    this.filterForm = [
      {
        type: 'v-select',
        multiple: false,
        value: null,
        items: this.operations,
        label: 'OPERACIÓN',
        disable: false,
      },
      {
        type: 'v-selects',
        multiple: true,
        value: null,
        items: this.locations,
        label: 'PUNTO RECEPTOR',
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
    this.getData();
  },
  components: {
    VueApexCharts,
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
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
  methods:{
    onResize() {
      this.windowSize = { x: window.innerWidth, y: window.innerHeight };
    },
    ...mapMutations({
      setViewExpandTable: "SET_VIEW_EXPAND_TABLE",
    }),
    getData: async function () {
      this.loading = true;
      if(!isNullBlankUndefined(this.operation)){
        this.filterForm[0].value = this.operation.name
        this.filterForm[0].disabled = true
      } else {
        this.filterForm[0].disabled = false
      }
      const response = await BoletasDashRepository.getVariationTransitTap(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.switch1
      )
      let create = this.createOptions(this.filterForm[2].value, this.filterForm[3].value)
      this.options = { ...this.options,...{ xaxis: { categories: create }} }
      this.series = response.data;
      if (this.series.length>9) {
        this.options = { ...this.options,...{ legend: { show: false }} }
      }
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await BoletasDashRepository.getVariationTransitTap(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          this.switch1,
          'pdf'
      )
      createURL("REPORTE DE VARIACIÓN MENSUAL",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 7
      })
      if (this.focus) {
        this.height = this.windowSize.y - 210;
      } else {
        this.height = 308;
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
  }
};
</script>
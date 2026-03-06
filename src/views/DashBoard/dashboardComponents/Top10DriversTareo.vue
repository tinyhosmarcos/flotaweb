<template>
    <v-card class="mb-7">
      <v-progress-linear indeterminate v-if="loading" />
      <v-card-text class="pa-5">
        <div class="d-sm-flex align-center">
          <div>
            <h3 class="title font-weight-regular">TOP 10 CONDUCTORES PROGRAMADOS</h3>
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
        <div>
          <vue-apex-charts
            type="bar"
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
import {createURL, getThemeColors} from "../../../util/helpers";
import {mapMutations, mapState} from "vuex";
import {isNullBlankUndefined} from "../../../util/reviewData";
import moment from "moment";

export default {
  name: "Top10DriversTareo",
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
  computed: {
    ...mapState(["expandViewTable"]),
  },
  data: () => ({
    barchart: false,
    loadingReport: false,
    filterForm: [],
    series: [{
      data: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    }],
    chartOptions: {
      chart: {
        width: '100%',
        height: 300
      },
      colors: getThemeColors(),
      plotOptions: {
        bar: {
          horizontal: true,
        },
      },
      dataLabels: {
        enabled: false
      },
      xaxis: {
        categories: ['-', '-', '-', '-', '-', '-', '-',
          '-', '-', '-'
        ],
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
          }
        },
      },
      grid: {
        borderColor: 'rgba(0,0,0,0.1)'
      },
      tooltip: {
        theme: "dark"
      }
    },
    loading: false,
    trigger: 0,
    focus: false,
    height: 300,
    windowSize: {
      x: 0,
      y: 0,
    },
  }),
  mounted() {
    this.onResize();
  },
  components: {
    VueApexCharts,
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
        label: 'EMPRESAS'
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
      const response  = await TareoRepository.getScheduleByDriver(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value
      )
      let categories = [], series_counter = []
      for (let i = 0; i<response.data.length; i++ ) {
        categories.push(response.data[i].driver + "," + response.data[i].company)
        series_counter.push(response.data[i].number_schedules)
      }
      this.chartOptions = { ...this.chartOptions,...{ xaxis: { categories: categories }} }
      this.series = [{
        name: "TAREO",
        data: series_counter
      }]
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await TareoRepository.getScheduleByDriver(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          'pdf'
      )
      createURL("TOP 10 CONDUCTORES PROGRAMADOS",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 12
      })
      if (this.focus) {
        this.height = this.windowSize.y - 250;
      } else {
        this.height = 308;
      }
    },
  }
};
</script>



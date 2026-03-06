<template>
  <v-card flat class="mb-7">
    <v-progress-linear indeterminate v-if="loading" />
    <v-card-text class="pa-5">
      <div class="d-sm-flex align-center">
        <div>
          <h3 class="title font-weight-regular">CHECKLIST</h3>
          <h6 class="subtitle-2 font-weight-light">
            N° CHECKLIST X EMPRESA DE TRANSPORTE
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
      <div>
        <vue-apex-charts
          type="bar"
          :height="height"
          :options="options"
          :series="series"
        />
      </div>
      <!--v-row class="text-center justify-center">
        <v-col cols="12" sm="12" class="text-truncate">
          <h1 class="mb-0 font-weight-light display-1">{{ numberChecklistFound }}</h1>
          <small class>CHECKLIST ENCONTRADOS</small>
        </v-col>
      </v-row-->
    </v-card-text>
  </v-card>
</template>

<script>
import VueApexCharts from "vue-apexcharts";
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
const ChekListDashRepository = RepositoryFactory.get("dashboardCheklist");
import moment from "moment"
import {mapMutations, mapState} from "vuex";
import {createURL, getThemeColors} from "../../../util/helpers";
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "CheckListNumberChartStack",
  props: {
    operations: {
      type: Array,
      default: null,
    },
    operation: {
      type: Object,
      default: null,
    },
    companies: {
      type: Array,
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
    elementVisible: true,
    filterForm: [],
    options: {
      grid: {
        show: true,
        borderColor: "rgba(0,0,0,.1)",
        strokeDashArray: 2,
        padding: {
          left: 0,
          right: 0,
          bottom: 0
        },
        row: {
          opacity: 0.5
        },
      },
      plotOptions: {
        bar: {
          horizontal: false,
          columnWidth: "25%",
          endingShape: "flat",
          radius: '30'
        }
      },
      colors: getThemeColors(),
      fill: {
        type: "solid",
        opacity: 1
      },
      chart: {
        stacked: true,
        toolbar: {
          show: true,
          offsetX: 0,
          offsetY: 0,
          tools: {
            download: true,
            selection: true,
            zoom: true,
            zoomin: true,
            zoomout: true,
            pan: true,
            customIcons: []
          },
          autoSelected: 'zoom'
        },
        sparkline: {
          enabled: false
        },
      },
      dataLabels: {
        enabled: false,
      },
      markers: {
        size: 0
      },
      legend: {
        show: true
      },
      xaxis: {
        type: "category",
        categories: ["-", "-", "-", "-", "-"],
        labels: {
          style: {
            cssClass: "grey--text lighten-2--text fill-color"
          }
        }
      },
      yaxis: {
        show: true,
        labels: {
          style: {
            cssClass: "grey--text lighten-2--text fill-color"
          }
        }
      },
      stroke: {
        curve: "straight",
        width: 2,
        colors: ['transparent']
      },
      tooltip: {
        theme: "dark"
      },
    },
    series: [],
    loading: false,
    numberChecklistFound: 0,
    trigger: 0,
    focus: false,
    height: 308,
    windowSize: {
      x: 0,
      y: 0,
    },
    loadingReport: false,
  }),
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
  components: {
    VueApexCharts,
    CustomFilterForm: () => import("../../../layouts/data/CustomFilterForm.vue")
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
      const response  = await ChekListDashRepository.getCountChecklist(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      )
      let create = this.createOptions(this.filterForm[2].value, this.filterForm[3].value)
      this.options = { ...this.options,...{ xaxis: { categories: create }} }
      if (create.length>9) {
        this.options = { ...this.options,...{ legend: { show: false }} }
      }
      this.series = response.data;
      let su = 0;
      for (let i = 0; i< this.series.length; i++) {
        for (let j = 0; j < this.series[i].data.length; j++ ){
          su = su + this.series[i].data[j];
        }
      }
      this.numberChecklistFound = su;
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await ChekListDashRepository.getReportCountChecklist(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
      )
      createURL("NÚMERO DE CHECKLIST POR EMPRESA DE TRANSPORTE",response.data, 'pdf');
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
        chart: 1
      })
      if (this.focus) {
        this.height = this.windowSize.y - 220;
      } else {
        this.height = 308;
      }
    },
  }
};
</script>
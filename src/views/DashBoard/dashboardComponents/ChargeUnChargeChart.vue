<template>
  <v-card flat class="mb-7">
    <v-progress-linear indeterminate v-if="loading" />
    <v-card-text class="pa-5">
      <div class="d-md-flex align-items-center">
        <div>
          <h3 class="title font-weight-regular">TOTAL DE CARGA Y DESCARGA POR GRIFO</h3>
        </div>
        <v-spacer />
        <div class="ml-auto">
          <custom-filter-form :fields-filter="filterForm" @submitFilter="getData()" />
          <!--v-tooltip bottom>
            <template #activator="tooltip">
              <v-btn :loading="loadingReport"  color="red" icon v-on="{ ...tooltip.on }" @click="getReport()">
                <v-icon>mdi-file-pdf-box</v-icon>
              </v-btn>
            </template>
            <span>DESCARGAR</span>
          </v-tooltip-->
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
                :key="keyRefresh"
                type="donut"
                :height="height"
                :options="optionsCharge"
                :series="seriesCharge"
            />
          </v-col>
          <v-col cols="12" md="6" lg="6" sm="12">
            <vue-apex-charts
                :key="keyRefresh"
                type="donut"
                :height="height"
                :options="optionsUnCharge"
                :series="seriesUnCharge"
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
const BallotsDashRepository = RepositoryFactory.get("dashboardBoletas");
import moment from "moment"
import {mapMutations, mapState} from "vuex";
import {createURL, getThemeColors} from "../../../util/helpers";

export default {
  name: "ChargeUnChargeChart",
  props: {
    locations: {
      type: Array,
      default: null,
    },
    eventTrigger: {},
  },
  data: () => ({
    keyRefresh: false,
    loadingReport: false,
    filterForm: [],
    height: 300,
    windowSize: {
      x: 0,
      y: 0,
    },
    loading: false,
    trigger: 0,
    focus: false,
    seriesCharge: [0,0,0,0],
    optionsCharge: {
      labels: ["-","-","-","-"],
      dataLabels: {
        enabled: false
      },
      grid: {
        padding: {
          left: 0,
          right: 0
        },
        borderColor: "rgba(0,0,0,0.1)"
      },
      plotOptions: {
        pie: {
          donut: {
            size: "86px",
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: "18px",
                color: undefined,
                offsetY: -10
              },
              value: {
                show: true,
                color: "#99abb4",
                formatter: function (value) {
                  return "+" + parseFloat(value).toLocaleString('en-US',{minimumFractionDigits: 2});
                }
              },
              total: {
                show: true,
                label: "Total Carga",
                color: "#99abb4",
                formatter: (w) => {
                  return "+" + w.globals.seriesTotals.reduce((a, b) => {return a + b}, 0).toLocaleString('en-US',{minimumFractionDigits: 2});
                }
              }
            }
          }
        }
      },
      stroke: {
        width: 0
      },
      legend: {
        show: true,
        position: 'bottom'
      },
      colors: getThemeColors(),
      tooltip: {
        fillSeriesColor: false
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              height: 290
            }
          }
        }
      ]
    },
    seriesUnCharge: [0,0,0,0],
    optionsUnCharge: {
      labels: ["-","-","-","-"],
      dataLabels: {
        enabled: false
      },
      grid: {
        padding: {
          left: 0,
          right: 0
        },
        borderColor: "rgba(0,0,0,0.1)"
      },
      plotOptions: {
        pie: {
          donut: {
            size: "86px",
            labels: {
              show: true,
              name: {
                show: true,
                fontSize: "18px",
                color: undefined,
                offsetY: -10
              },
              value: {
                show: true,
                color: "#99abb4",
                formatter: function (value) {
                  return "+" + parseFloat(value).toLocaleString('en-US',{minimumFractionDigits: 2});
                }
              },
              total: {
                show: true,
                label: "Total Descarga",
                color: "#99abb4",
                formatter: function (w) {
                  return "+" + w.globals.seriesTotals.reduce((a, b) => {return a + b}, 0).toLocaleString('en-US',{minimumFractionDigits: 2});
                }
              }
            }
          }
        }
      },
      stroke: {
        width: 0
      },
      legend: {
        show: true,
        position: 'bottom'
      },
      colors: getThemeColors(),
      tooltip: {
        fillSeriesColor: false
      },
      responsive: [
        {
          breakpoint: 480,
          options: {
            chart: {
              height: 290
            }
          }
        }
      ]
    },
  }),
  watch: {
    eventTrigger: function() {
      this.getData()
    }
  },
  mounted() {
    this.onResize();
  },
  created() {
    this.filterForm = [
      {
        type: 'v-select',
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
  },
  methods:{
    onResize() {
      this.windowSize = { x: window.innerWidth, y: window.innerHeight };
    },
    ...mapMutations({
      setViewExpandTable: "SET_VIEW_EXPAND_TABLE",
    }),
    formatNumber (n) {
      return n.toFixed(2).replace(/(\d)(?=(\d{3})+\.)/g, '$1,');
    },
    getData: async function(){
      this.loading = true;
      const response  = await BallotsDashRepository.getChargeUnChargeTotalByLocationTap(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
      )
      this.optionsCharge = { ...this.optionsCharge,...{ labels:  response.data.value_charge_name } }
      this.seriesCharge = response.data.value_charge_data;
      this.optionsUnCharge = { ...this.optionsUnCharge,...{ labels:  response.data.value_un_charge_name } }
      this.seriesUnCharge = response.data.value_un_charge_data;
      this.keyRefresh = !this.keyRefresh
      this.loading = false;
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await BallotsDashRepository.getReportChargeUnChargeLocation(
          this.filterForm[0].value,
          '',
          '',
          '2021',
          ''
      )
      createURL("REPORTE DE CARGA Y DESCARGA",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 6
      })
      if (this.focus) {
        this.height = this.windowSize.y - 210;
      } else {
        this.height = 308;
      }
    },
  }
};
</script>
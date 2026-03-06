<template>
  <v-card flat class="mb-7">
    <v-progress-linear indeterminate v-if="loading" />
    <v-card-text class="pa-5">
      <div class="d-md-flex align-items-center">
        <div>
          <h3 class="title font-weight-regular">VARIACIÓN TOTAL POR GRIFO</h3>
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
                :key="keyRefresh"
                type="donut"
                :height="height"
                :options="optionsPositiveVariation"
                :series="seriesPositiveVariation"
            />
          </v-col>
          <v-col cols="12" md="6" lg="6" sm="12">
            <vue-apex-charts
                :key="keyRefresh"
                type="donut"
                :height="height"
                :options="optionsNegativeVariation"
                :series="seriesNegativeVariation"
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
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "VariationLocationChart",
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
  data: () => ({
    filterForm: [],
    height: 308,
    windowSize: {
      x: 0,
      y: 0,
    },
    loading: false,
    trigger: 0,
    focus: false,
    keyRefresh: false,
    seriesPositiveVariation: [0,0,0,0],
    optionsPositiveVariation: {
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
                  return "+" + parseFloat(value).toLocaleString();
                }
              },
              total: {
                show: true,
                label: "Valores Positivos",
                color: "#99abb4",
                formatter: function (w) {
                  return "+" + w.globals.seriesTotals.reduce((a, b) => {return a + b}, 0).toLocaleString();
                }
              }
            }
          }
        }
      },
      chart: {
        toolbar: {
          show: true,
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
    seriesNegativeVariation: [0,0,0,0],
    optionsNegativeVariation: {
      labels: ['-','-','-','-'],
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
                  return "-" + parseFloat(value).toLocaleString();
                }
              },
              total: {
                show: true,
                label: "Valores Negativos",
                color: "#99abb4",
                formatter: function (w) {
                  return "-" + w.globals.seriesTotals.reduce((a, b) => {return a + b}, 0).toLocaleString();
                }
              }
            }
          }
        }
      },
      chart: {
        toolbar: {
          show: true,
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
    loadingReport: false
  }),
  watch: {
    eventTrigger: function() {
      this.getData()
    }
  },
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
    getData: async function(){
      try{
        this.loading = true;
        if(!isNullBlankUndefined(this.operation)){
          this.filterForm[0].value = this.operation.name
          this.filterForm[0].disabled = true
        } else {
          this.filterForm[0].disabled = false
        }
        const response = await BallotsDashRepository.getVariationTotalByLocationTap(
            this.filterForm[0].value,
            this.filterForm[1].value,
            this.filterForm[2].value,
            this.filterForm[3].value,
        )
        this.seriesPositiveVariation = response.data.variation_positive_locations_data;
        this.seriesNegativeVariation = response.data.variation_negative_locations_data;
        for (let i = 0; i< this.seriesNegativeVariation.length; i++) {
          this.seriesNegativeVariation[i] = Math.abs(this.seriesNegativeVariation[i])
        }
        this.optionsPositiveVariation = { ...this.optionsPositiveVariation,...{ labels:  response.data.variation_positive_locations_name } }
        this.optionsNegativeVariation = { ...this.optionsNegativeVariation,...{ labels:  response.data.variation_negative_locations_name } }
        this.loading = false;
        this.keyRefresh = !this.keyRefresh;
      } catch (error) {
        console.log(error)
      }
    },
    getReport: async function(){
      this.loadingReport = true;
      const response = await BallotsDashRepository.getVariationTotalByLocationTap(
          this.filterForm[0].value,
          this.filterForm[1].value,
          this.filterForm[2].value,
          this.filterForm[3].value,
          'pdf'
      )
      createURL("REPORTE DE VARIACIÓN TOTAL GRIFO",response.data, 'pdf');
      this.loadingReport = false;
      this.$emit("NotificationSuccess", "");
    },
    focusApply() {
      this.setViewExpandTable(!this.expandViewTable);
      this.focus = !this.focus;
      this.$emit('focus',{
        focus: this.focus,
        chart: 5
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
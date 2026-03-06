<template>
  <v-row>
    <v-col
      cols="12"
      lg="2"
      sm="6"
      v-for="(card,i) in resumeCard"
      :revenuecard="card"
      :key="card.title + i"
      class="py-0 mb-7"
    >
      <v-card>
        <v-progress-linear indeterminate v-if="card.loading" />
        <v-card-text class="pa-5">
          <div class="d-flex align-center">
            <v-btn
              :class="[card.color]"
              class="elevation-0"
              fab
              small
              dark
            >
              <v-icon>{{ card.icon }}</v-icon>
            </v-btn>
            <div class="ml-2 mr-1">
              <h2 class="subtitle-1 font-weight-light">
                {{ card.number }}
              </h2>
              <h6 class="subtitle-2 font-weight-regular">
                {{ card.title }}
              </h6>
            </div>
          </div>
        </v-card-text>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import {arraySum} from "../../../util/helpers";
const ChekListDashRepository = RepositoryFactory.get("dashboardCheklist");
const BallotsDashRepository = RepositoryFactory.get("dashboardBoletas");
export default {
  name: "CardsResumeData",
  props: {
    operation: {
      type: Object,
      default: null,
    },
    eventTrigger: {},
  },
  data: () => ({
    resumeCard: [
      {
        title: "CHECKLIST",
        color: "second",
        icon: "mdi-checkbox-marked-outline",
        number: "0",
        loading: false,
      },
      {
        title: "INCONFORMIDADES",
        color: "warning",
        icon: "mdi-alert",
        number: "0",
        loading: false,
      },
      {
        title: "GUIAS",
        color: "third",
        icon: "mdi-view-day",
        number: "0",
        loading: false,
      },
      {
        title: "CARGA",
        color: "second",
        icon: "mdi-basket-fill",
        number: "0",
        loading: false,
      },
      {
        title: "BOLETAS",
        color: "error",
        icon: "mdi-file",
        number: "0",
        loading: false,
      },
      {
        title: "DESCARGA",
        color: "primary",
        icon: "mdi-basket-unfill",
        number: "0",
        loading: false,
      },
    ],
  }),
  created() {
    this.getData()
  },
  watch: {
    eventTrigger: function() {
      this.getData()
    }
  },
  methods: {
    getData() {
      this.getDataTotalCheckList();
      this.getDataTotalNoCompliance();
      this.getDataTotalGuides();
      this.getDataTotalRecipe();
      this.getChargeUnCharge();
    },
    getDataTotalCheckList: async function (){
      this.resumeCard[0].loading = true;
      const response = await ChekListDashRepository.getCountResumeChecklist(
          this.operation,null,null,null
      )
      this.resumeCard[0].number = response.data.total;
      this.resumeCard[0].loading = false;
    },
    getDataTotalNoCompliance: async function (){
      this.resumeCard[1].loading = true;
      const response = await ChekListDashRepository.getCountResumeNoCompliance(
          this.operation,null,null,null
      )
      this.resumeCard[1].number = response.data.total;
      this.resumeCard[1].loading = false;
    },
    getDataTotalRecipe: async function (){
      this.resumeCard[4].loading = true;
      const response = await BallotsDashRepository.getCountResumeBallot(
          this.operation,null,null,null
      )
      this.resumeCard[4].number = response.data.receipts;
      this.resumeCard[4].loading = false;
    },
    getDataTotalGuides: async function (){
      this.resumeCard[2].loading = true;
      const response = await BallotsDashRepository.getCountResumeGuides(
          this.operation,null,null,null
      )
      this.resumeCard[2].number = response.data.guides;
      this.resumeCard[2].loading = false;
    },
    getChargeUnCharge: async function () {
      this.resumeCard[3].loading = true;
      this.resumeCard[5].loading = true;
      const response = await BallotsDashRepository.getChargeUnChargeTotalByLocationTap(
          this.operation,null,null,null
      )
      this.resumeCard[3].number = arraySum(response.data.value_charge_data).toLocaleString();
      this.resumeCard[5].number = arraySum(response.data.value_un_charge_data).toLocaleString();
      this.resumeCard[3].loading = false;
      this.resumeCard[5].loading = false;
    },

  }
};
</script>
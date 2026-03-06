<template>
  <div
    style="font-size: small"
    class="ma-0 pa-0"
  >
    <v-row class="ma-0 pa-0">
      <p class="mt-5 ma-3 mb-0 pb-0">
        IR A PÁGINA
      </p>
      <v-select
        v-if="itemsPage!=null"
        v-model="index_page"
        dense
        class="mt-0 mb-0 pt-4"
        style="max-width: 70px; font-size: small; text-align: center; height:50px"
        :items="itemsPage"
        @change="changeSelect"
      />
      <v-select
        v-else
        v-model="index_page"
        dense
        class="mt-0 mb-0 pt-4"
        style="max-width: 70px; font-size: small; text-align: center; height:50px"
        :items="itemsPagAux"
        @change="changeSelect"
      />
      <p class="mt-5 ma-3 mb-0 pb-0">
        {{ startDataPage }}-{{ endDataPage }} DE {{ lengthData }}
      </p>
      <v-btn
        class="mx-2 mt-3 mb-0 pb-0"
        x-small
        elevation="0"
        fab
        color="primary"
        :disabled="!availablePrev"
        @click="prePage"
      >
        <v-icon> mdi-chevron-left </v-icon>
      </v-btn>
      <v-btn
        class="ml-2 mr-5 mt-3 mb-0 pb-0"
        fab
        elevation="0"
        color="primary"
        x-small
        :disabled="!availableNext"
        @click="nextPage"
      >
        <v-icon> mdi-chevron-right </v-icon>
      </v-btn>
    </v-row>
  </div>
</template>
<script>
  export default {
    name: 'Pagination',
    props: {
      lengthData: {
        type: Number,
        default: 0,
      },
      rowLimit: {
        type: Number,
        default: 0,
      },
      itemsPage: {
        type: Array,
        default: null,
      },
    },
    data () {
      return {
        name: 'Pagination',
        index_page: 1,
        itemsPagAux: [],
        availableNext: false,
        availablePrev: false,
        offsetNumbers: 0,
        lengthDataAux: 0,
      }
    },
    computed: {
      startDataPage () {
        if (this.lengthData === 0) {
          return 0
        }
        return this.rowLimit * (this.index_page - 1) + 1
      },
      endDataPage () {
        if (this.lengthData === 0) {
          return 0
        }
        if (this.rowLimit * this.index_page >= this.lengthData) {
          return this.lengthData
        }
        return this.rowLimit * this.index_page
      },
    },
    watch: {
      lengthData () {
        this.index_page = 1
        this.changeSelect()
      },
    },
    created () {
      this.lengthDataAux = this.lengthData
      if (this.itemsPage === null) {
        this.itemsPagAux = []
        this.offsetNumbers = Math.ceil(this.lengthData / this.rowLimit)
        for (let i = 0; i < this.offsetNumbers; i++) {
          this.itemsPagAux.push(i + 1)
        }
        this.index_page = this.itemsPagAux[0]
      }
      this.availableNext = this.startDataPage < this.lengthData;
      this.availablePrev = !(this.startDataPage === 1 || this.startDataPage === 0);
      this.availableNext = this.endDataPage < this.lengthData;
    },
    methods: {
      changeSelect () {
        this.availableNext = this.endDataPage < this.lengthData;
        this.availablePrev = !(this.startDataPage === 1 || this.startDataPage === 0);
        this.dataEmit()
      },
      nextPage () {
        this.index_page++
        this.changeSelect()
      },
      prePage () {
        this.index_page--
        this.changeSelect()
      },
      dataEmit () {
        this.$emit('slicePage', {
          start: this.startDataPage,
          end: this.endDataPage,
        })
      },
    },
  }
</script>

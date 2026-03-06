<template>
  <v-card flat class="mt-3">
    <v-row class="d-flex justify-center">
      <v-col
        class="mt-3 mb-10"
        lg="5"
        md="5"
        cols="12"
        style="border: 1px solid #7f8c8d; border-radius: 5px"
      >
        <v-text-field
          v-model="search"
          dense
          outlined
          class="pt-4 pl-3 pr-3"
          label="Buscar"
        ></v-text-field>
        <!--v-subheader>No Asignadas</v-subheader-->
        <v-responsive class="overflow-y-auto ml-3" height="220">
          <v-list dense>
            <!--draggable
              :list="searchItem"
              group="people"
              class="p-2 cursor-move"
            -->
              <v-list-item
                v-for="(listItem,i) in filteredItems"
                :key="method_filter(listItem) + i"
                @click.prevent
              >
                <v-list-item-action>
                  <v-checkbox v-model="listItem.select"></v-checkbox>
                </v-list-item-action>
                <!--v-tooltip bottom>
                  <template v-slot:activator="{ on }">
                    <v-list-tile-content v-on="on">
                      <v-list-tile-title v-text="method_filter(listItem)"></v-list-tile-title>
                    </v-list-tile-content>
                  </template>
                  <span>{{ method_filter(listItem) }}</span>
                </v-tooltip-->
                <v-list-item-content>
                  <v-list-item-title class="text-wrap">{{method_filter(listItem)}}</v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            <!--/draggable-->
          </v-list>
        </v-responsive>
      </v-col>
      <div class="controls">
        <v-btn
          color="primary"
          dark
          class="controls-item"
          @click="getAllElementsRight2Left"
        >
          <v-icon> mdi-chevron-double-left </v-icon>
        </v-btn>
        <br class="control-responsive" />
        <v-btn
          color="primary"
          dark
          class="controls-item"
          @click="getElementsSelectRight2Left"
        >
          <v-icon> mdi-chevron-left </v-icon>
        </v-btn>
        <br class="control-responsive" />
        <v-btn
          color="primary"
          dark
          class="controls-item"
          @click="getElementsSelectLeft2Right"
        >
          <v-icon> mdi-chevron-right </v-icon>
        </v-btn>
        <br class="control-responsive" />
        <v-btn
          color="primary"
          dark
          class="controls-item"
          @click="getAllElementsLeft2Right"
        >
          <v-icon> mdi-chevron-double-right </v-icon>
        </v-btn>
        <br class="control-responsive" />
      </div>
      <v-col
        class="mt-3 mb-10"
        lg="5"
        md="5"
        cols="12"
        style="border: 1px solid #7f8c8d; border-radius: 5px"
      >
        <v-text-field
          dense
          outlined
          v-model="search2"
          class="pt-4 pl-3 pr-3"
          label="Buscar"
        ></v-text-field>
        <!--v-subheader>Asignadas</v-subheader-->
        <v-responsive class="overflow-y-auto ml-3" height="220">
          <v-list dense>
            <!--draggable
              @change="dataEmit"
              :list="searchItem2"
              group="people"
              class="p-2 cursor-move"
              style="height:220px;"
            -->
              <v-list-item
                v-for="(listItem, i) in filteredItems2"
                :key="method_filter(listItem) + i"
                @click.prevent
              >
                <v-list-item-action>
                  <v-checkbox v-model="listItem.select"></v-checkbox>
                </v-list-item-action>

                <v-list-item-content>
                  <v-list-item-title class="text-wrap" v-text="method_filter(listItem)"></v-list-item-title>
                </v-list-item-content>
              </v-list-item>
            <!--/draggable-->
          </v-list>
        </v-responsive>
      </v-col>
    </v-row>
  </v-card>
</template>
<script>
// import draggable from "vuedraggable";

export default {
  name: "ListTransferible",
  data() {
    return {
      search: "",
      search2: "",
      searchItem: [],
      searchItem2: [],
      ptotal_data: this.total_data,
      pasign_data: this.asign_data,
    };
  },
  methods: {
    reloadData(){
      this.ptotal_data = this.total_data;
      this.pasign_data = this.asign_data;
      this.searchItem = this.total_data
      this.searchItem2 = this.asign_data
    },
    dataEmit() {
      this.$emit("selectData", this.searchItem2);
    },
    getElementsSelectLeft2Right() {
      if (
          !(this.searchItem == null) &&
          !(this.searchItem2 == null)
      ) {
        let forDeletion = [];
        for (let i = 0; i < this.searchItem.length; i++) {
          if (this.searchItem[i].select) {
            this.searchItem2.push(this.searchItem[i]);
            forDeletion.push(this.method_select_id(this.searchItem[i]));
            this.searchItem[i].select = false;
          }
        }
        this.searchItem = this.searchItem.filter(
          (item) => !forDeletion.includes(this.method_select_id(item))
        );
        this.dataEmit();
      }
    },
    getAllElementsLeft2Right: function () {
      if (
          !(this.searchItem == null) &&
          !(this.searchItem2 == null)
      ) {
        for (let i = 0; i < this.searchItem.length; i++) {
          this.searchItem2.push(this.searchItem[i]);
          this.searchItem[i].select = false;
        }
        this.searchItem.splice(0, this.searchItem.length);
        this.dataEmit();
      }
    },
    getElementsSelectRight2Left() {
      if (
          !(this.searchItem == null) &&
          !(this.searchItem2 == null)
      ) {
        let forDeletion = [];
        for (let i = 0; i < this.searchItem2.length; i++) {
          if (this.searchItem2[i].select) {
            this.searchItem.push(this.searchItem2[i]);
            forDeletion.push(this.method_select_id(this.searchItem2[i]));
            this.searchItem2[i].select = false;
          }
        }
        this.searchItem2 = this.searchItem2.filter(
          (item) => !forDeletion.includes(this.method_select_id(item))
        );
        this.dataEmit();
      }
    },
    getAllElementsRight2Left() {
      if (
          !(this.searchItem == null) &&
          !(this.searchItem2 == null)
      ) {
        for (let i = 0; i < this.searchItem2.length; i++) {
          this.searchItem.push(this.searchItem2[i]);
          this.searchItem2[i].select = false;
        }
        this.searchItem2.splice(0, this.searchItem2.length);
        this.dataEmit();
      }
    },    
  },
  props: {
    total_data: {
      total_data: Array,
      default: [],
    },
    asign_data: {
      asign_data: Array,
      default: [],
    },
    method_filter:{
      type: Function
    },
    method_select_id:{
      type: Function
    }
  },
  /* components: {
    draggable,
  }, */
  computed: {
    filteredItems() {
      return this.searchItem.filter((item) => {
        return this.method_filter(item).toLowerCase().match(this.search.toLowerCase());
      });
    },
    filteredItems2() {
      return this.searchItem2.filter((item) => {
        return this.method_filter(item).toLowerCase().match(this.search2.toLowerCase());
      });
    },
  },
  mounted() {
    /*setTimeout(() => {
        this.searchItem = this.total_data
        //console.log(this.searchItem)
      }
    );*/
        this.searchItem = this.total_data
    //setTimeout(() => (this.searchItem2 = this.asign_data));
    this.searchItem2 = this.asign_data
  },
};
</script>
<style>
.controls {
  padding-left: 0px;
  padding-right: 0px;
  margin-right: 1rem;
  margin-left: 1rem;
  margin-top: 2rem;
}
.controls-item {
  margin-top: 1rem;
  margin-bottom: 1rem;
}
@media screen and (max-width: 970px) {
  .control-responsive {
    display: none;
  }
  .controls-item {
    margin-top: 0rem;
    margin-bottom: 1rem;
    margin-left: 1rem;
    margin-right: 1rem;
  }
  .controls {
    margin-top: 0rem;
  }
}
</style>


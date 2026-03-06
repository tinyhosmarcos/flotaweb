<template >
  <div>
    <v-overlay absolute :value="overlay">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </v-overlay>
    <div>
      <v-card title="Generar Reporte" class="pa-4">
        <v-card-title>
          Generar Reporte de Boletas
        </v-card-title>
        <v-card-subtitle class="my-2">
        El reporte de Boletas de Descarga se realizará por intervalos de tiempo,
        por favor debe de ingresar la fecha de inicio y fecha fin para descargar
        el documento.
        </v-card-subtitle>
        <v-card-text>
          <v-row class="px-5">
            <v-select
              dense
              outlined
              bottom
              label="Por operacion:"
              v-model="getOperacionPKtable"
              :items="OperationsOperations"
              item-value="pk"
              item-text="name"
            ></v-select>
          </v-row>
          <v-alert dense v-if="alert_alert === true" type="info">
            {{ alert_text }}
          </v-alert>
          <v-row class="px-1">
          <v-col cols="12"  lg="6" md="6" class="px-3">
            <div style="border: solid #898989  1px; border-radius: 10px; padding: 1rem">
              <v-row class="row items_s">
                <v-icon>
                  mdi-calendar
                </v-icon>
                <v-spacer></v-spacer>
                <span>FECHA INICIAL:</span>
                <v-spacer></v-spacer>
                <v-tooltip bottom color="grey darken-4">
                  <template v-slot:activator="{ on, attrs }">
                    <span
                      @click="clearStartDate()"
                      v-bind="attrs"
                      v-on="on"                      
                    >
                    <v-icon>
                      mdi-delete
                    </v-icon>
                    </span>
                  </template>
                  <span>Remover fecha inicial</span>
                </v-tooltip>
              </v-row>
              <v-row class="px-1">
                <v-col cols="12"  lg="4" md="4" sm="12">
                <v-select
                  v-model="startYear"
                  :items="years"
                  item-value="years"
                  item-text="years"
                  @change="getStartDays()"
                  hide-details
                  dense
                  outlined
                  label="Año:"
                ></v-select>
                </v-col>
                <v-col cols="12"  lg="4" md="4" sm="12">
                <v-select
                  v-model="startMonth"
                  :items="months"
                  item-value="id"
                  item-text="name"
                  @change="getStartDays()"
                  hide-details
                  dense
                  outlined
                  label="Mes:"
                ></v-select>
                </v-col>
                <v-col cols="12"  lg="4" md="4" sm="12">
                <v-select
                  v-model="startDay"
                  :items="startDays"
                  item-value="id"
                  item-text="name"
                  hide-details
                  dense
                  outlined
                  label="Dia:"
                ></v-select>
                </v-col>
              </v-row>
            </div>
          </v-col>
          <v-col cols="12"  lg="6" md="6" class="px-3">
            <div style="border: solid #898989  1px; border-radius: 10px; padding: 1rem">
              <v-row class="row items_s">
                <v-icon>
                  mdi-calendar
                </v-icon>
                <v-spacer></v-spacer>
                <span>FECHA FINAL:</span>
                <v-spacer></v-spacer>
                <v-tooltip bottom color="grey darken-4">
                  <template v-slot:activator="{ on, attrs }">
                    <span
                      @click="clearFinalDate()"
                      v-bind="attrs"
                      v-on="on"                      
                    >
                      <v-icon>
                         mdi-delete
                      </v-icon>
                    </span>
                  </template>
                  <span>Remover fecha final</span>
                </v-tooltip>
              </v-row>
              <v-row class="px-1">
                <v-col cols="12"  lg="4" md="4" sm="12">
                <v-select
                  v-model="finalYear"
                  :items="years"
                  item-value="years"
                  item-text="years"
                  @change="getFinalDays()"
                  hide-details
                  dense
                  outlined
                  label="Año:"
                ></v-select>
                </v-col>
                <v-col cols="12"  lg="4" md="4" sm="12">
                <v-select
                  v-model="finalMonth"
                  :items="months"
                  item-value="id"
                  item-text="name"
                  @change="getFinalDays()"
                  hide-details
                  dense
                  outlined
                  label="Mes:"
                ></v-select>
                </v-col>
                <v-col cols="12"  lg="4" md="4" sm="12">
                <v-select
                  v-model="finalDay"
                  :items="finalDays"
                  item-value="id"
                  item-text="name"
                  hide-details
                  dense
                  outlined
                  label="Dia:"
                ></v-select>
                </v-col>
              </v-row>
            </div>
          </v-col>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
        <v-btn class="ma-2" color="error" dark @click="mostrarReporte()">
          Generar REPORTE
          <v-icon right dark>mdi-file-pdf-box</v-icon>
        </v-btn>
        </v-card-actions>        
      </v-card>
    </div>
  </div>
</template>

<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import {createURL} from "../../../util/helpers";
const OperationRepository = RepositoryFactory.get("operation");
const ReceiptRepository = RepositoryFactory.get("receiption");
const AuthorizationRepository = RepositoryFactory.get("authentication");

export default {
  beforeRouteEnter(to, from, next) {
    if (AuthorizationRepository.getLocalUser() === null ||
      AuthorizationRepository.getLocalUser().user_permissions === undefined) {
      sessionStorage.clear();
      localStorage.removeItem("user");
      localStorage.removeItem("user-extra");
      localStorage.removeItem("user-permission");
      localStorage.removeItem("set-tfa");
      next('/');
    }
    if (
      AuthorizationRepository.getLocalUser().user.is_superuser
    ) {
      next();
    } else {
      next('401');
    }
  },
  data: () => ({
    OperationsOperations: null,
    getOperacionPKtable: "",
    alert_alert: false,
    date: "",
    date2: "",
    menu: false,
    menu2: false,
    loading: false,
    dialog: false,
    startYear: "",
    startMonth: "",
    startDay: "",
    finalYear: "",
    finalMonth: "",
    finalDay: "",
    isCorrectedDate: false,
    months: [
      { id: "01", name: "Enero" },
      { id: "02", name: "Febrero" },
      { id: "03", name: "Marzo" },
      { id: "04", name: "Abril" },
      { id: "05", name: "Mayo" },
      { id: "06", name: "Junio" },
      { id: "07", name: "Julio" },
      { id: "08", name: "Agosto" },
      { id: "09", name: "Septiembre" },
      { id: "10", name: "Octubre" },
      { id: "11", name: "Noviembre" },
      { id: "12", name: "Diciembre" },
    ],
    startDays: [],
    finalDays: [],
    overlay: false,
  }),

  computed: {
    years() {
      let years = [];
      for (var i = new Date().getFullYear(); i >= 2019; i--) {
        years.push(i);
      }
      return years;
    },
  },

  created() {
    this.getOperationOperation();
  },

  methods: {
    getOperationOperation() {
      this.overlay = true;
      OperationRepository.getOperationsOperations()
        .then((response) => {
          this.OperationsOperations = response.data;
          this.overlay = false;
        })
        .catch((e) => {
          console.log(e);
        });
    },

    clearStartDate() {
      this.startYear = "";
      this.startMonth = "";
      this.startDay = "";
      this.startDays = [];
    },

    clearFinalDate() {
      this.finalYear = "";
      this.finalMonth = "";
      this.finalDay = "";
      this.finalDays = [];
    },

    getStartDays() {
      this.startDays = [];
      let totalDays = "";
      if (this.startYear !== "" && this.startMonth !== "") {
        totalDays = new Date(this.startYear, this.startMonth, 0).getDate();
        for (let i = 1; i <= totalDays; i++) {
          if (i < 10) {
            this.startDays.push({ id: "0" + i, name: "0" + i });
          } else {
            this.startDays.push({ id: i, name: i });
          }
        }
      }
    },

    getFinalDays() {
      this.finalDays = [];
      let totalDays = "";
      if (this.finalYear !== "" && this.finalMonth !== "") {
        totalDays = new Date(this.finalYear, this.finalMonth, 0).getDate();
        for (let i = 1; i <= totalDays; i++) {
          if (i < 10) {
            this.finalDays.push({ id: "0" + i, name: "0" + i });
          } else {
            this.finalDays.push({ id: i, name: i });
          }
        }
      }
    },

    calculateDates() {
      if (this.startYear !== "") {
        if (this.finalYear === "") {
          this.finalYear = this.startYear;
        }
        if (this.finalMonth === "") {
          this.finalMonth = this.startMonth;
          this.getFinalDays();
        }
        if (this.finalDay === "") {
          this.finalDay = new Date(
            this.finalYear,
            this.finalMonth,
            0
          ).getDate();
        }
        if (this.startMonth === "") {
          this.startMonth = "01";
          this.finalMonth = "12";
          this.getStartDays();
          this.getFinalDays();
        }
        if (this.startDay === "") {
          this.startDay = "01";
          this.finalDay = new Date(
            this.finalYear,
            this.finalMonth,
            0
          ).getDate();
        }
        //compara las fechas
        let startDateVar = new Date(
          this.startYear,
          this.startMonth,
          this.startDay
        );
        let finalDateVar = new Date(
          this.finalYear,
          this.finalMonth,
          this.finalDay
        );
        if (startDateVar > finalDateVar) {
          this.isCorrectedDate = false;
        } else {
          this.isCorrectedDate = true;
          this.date =
            this.startYear + "-" + this.startMonth + "-" + this.startDay;
          this.date2 =
            this.finalYear + "-" + this.finalMonth + "-" + this.finalDay;
        }
      }
    },

    save(date) {
      this.$refs.menu.save(date);
    },
    save2(date2) {
      this.$refs.menu2.save(date2);
    },

    //Function that generates PDF reports
    mostrarReporte: function () {
      this.overlay = true;
      this.calculateDates();
      if (this.startYear !== "") {
        if (this.isCorrectedDate === true) {
          this.$emit('NotificationInfo', 'Espere un momento por favor, esto puede tomar unos minutos');
          ReceiptRepository.getReport(this.date, this.date2, this.getOperacionPKtable)
            .then(({ data }) => {
              createURL("REPORTE_DE_BOLETAS",data,'pdf')
              this.$emit('NotificationSuccess', '');
              this.limpiarCampos();
            })
            .catch(() => {
              this.$emit("NotificationError", "No se encontraron resultados");
              this.limpiarCampos();
            })
            .finally(() => {
              this.overlay = false;
            });
        } else {
          this.$emit("NotificationWarning", "La fecha final es menor que la inicial.");
          this.overlay = false;
        }
      } else {
        this.$emit("NotificationWarning", "Se requiere por lo menos el año de la fecha de inicio.");
        this.overlay = false;
      }
    },

    limpiarCampos() {
      this.date = "";
      this.date2 = "";
      this.getOperacionPKtable = "";
      this.clearStartDate();
      this.clearFinalDate();
    },
  },
};
</script>

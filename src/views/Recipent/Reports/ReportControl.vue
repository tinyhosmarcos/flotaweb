<template >
  <div>
    <v-overlay absolute :value="overlay">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </v-overlay>
    <v-card title="Generar Reporte" class="pa-4">
      <v-card-title> Reporte de Control de Variación </v-card-title>
      <v-card-text>
        <v-row class="px-5">
          <v-file-input
            v-model="uploadData"
            hide-details
            class="space my-3"
            v-if="dataUser2.type !== 'company' && dataUser2.type !== 'employee'"
            dense
            outlined
            background-color="#ffffff"
            type="file"
            id="file"
            accept=".xls, .xlsx"
            label="Elegir Documento"
            ref="file"
          />
          <v-btn @click="clearFiles()" color="second" dark class="mx-3 my-3">
            <v-icon left> mdi-plus </v-icon>
            SUBIR DATOS
          </v-btn>
        </v-row>
        <v-card-subtitle class="mt-2 mb-0 pb-0">
          Generar reporte
        </v-card-subtitle>
        <v-row class="px-1">
          <v-col cols="12" lg="12" md="12" class="px-3">
            <div
              style="
                border: solid #898989 1px;
                border-radius: 10px;
                padding: 1rem;
              "
            >
              <v-select
                label="Seleccione Operación"
                v-model="operacion"
                :items="operacionC"
                prepend-icon="mdi-content-duplicate"
              />
              <v-btn
                rounded
                class="ma-2"
                color="green"
                dark
                @click="mostrarReporte()"
              >
                Generar Excel
                <v-icon right dark>mdi-file-excel</v-icon>
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>
<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import {createURL} from "../../../util/helpers";
const AuthorizationRepository = RepositoryFactory.get("authentication");
const DifferentiationsRepository = RepositoryFactory.get("differentiation");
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
  data() {
    return {
      text: "",
      uploadData: null,
      operacion: "",
      operacionC: [],
      dataUser1: "",
      dataUser2: "",
      overlay: false,
    };
  },
  created() {
    this.dataUser1 = AuthorizationRepository.getLocalUser();
    this.dataUser2 = AuthorizationRepository.getExtraDataLocalUser();
  },
  methods: {
    clearFiles() {
      if (this.uploadData === "") {
        this.$emit("NotificationWarning", "Por favor seleccione un archivo.");
      } else {
        this.overlay = true;
        let formData = new FormData();
        formData.append("file", this.uploadData);
        this.$emit(
          "NotificationInfo",
          "Espere un momento por favor, esto puede tomar unos minutos"
        );
        DifferentiationsRepository.specialReportByCompanyList(formData)
          .then((response) => {
            this.operacionC = response.data;
            this.$emit("NotificationSuccess", "");
          }).catch(() => {
            this.$emit("NotificationError", "Error de carga");
          }).finally(() => {
            this.overlay = false;
          });
      }
    },
    mostrarReporte() {
      this.overlay = true;
      let formData = new FormData();
      formData.append("file", this.uploadData);
      this.$emit(
        "NotificationInfo",
        "Espere un momento por favor, esto puede tomar unos minutos"
      );
      DifferentiationsRepository.reportControl(this.operacion, formData)
        .then(({ data }) => {
          createURL("REPORTE_DE_CONTROL",data,'xlsx')
          this.$emit("NotificationSuccess", "");
        })
        .catch(() => {
          this.$emit("NotificationError", "No se Encontraron Resultados");
        })
        .finally(() => {
          this.operacion = "";
          this.overlay = false;
        });
    },
  },
};
</script>
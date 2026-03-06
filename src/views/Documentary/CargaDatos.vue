
<template >
  <div>
    <v-overlay absolute :value="overlay">
      <v-progress-circular indeterminate color="primary"></v-progress-circular>
    </v-overlay>
    <v-card>
      <v-card-title> CARGA MASIVA DE DATOS </v-card-title>
      <div class="separator_w"></div>
      <div class="table_container">
        <!--Container that allows uploading programming -->
        <div class="container ml-5">
          <v-row class="pr-50">
            <v-col cols="2"><h5>Carga de Conductores</h5></v-col>
            <v-col cols="7">
              <v-file-input
                type="file"
                v-model="file"
                accept=".xls, .xlsx"
                label="Elegir Formato para Conductores"
              />
            </v-col>
            <v-col cols="3">
              <v-btn rounded color="info" dark v-on:click="clearFiles">
                Subir o Actualizar
                <v-icon right dark>mdi-account-box</v-icon>
              </v-btn>
              <v-btn rounded dark download color="green" :href="URLpath + 'drivers.xlsx'" target="_blank" class="mt-2">
                FORMATO DE CARGA
                <v-icon right dark>mdi-file-excel-box</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </div>
        <div class="container ml-5">
          <v-row class="pr-1">
            <v-col cols="2"><h5>Carga de Unidades</h5></v-col>
            <v-col cols="7">
              <v-file-input
                type="file"
                accept=".xls, .xlsx"
                v-model="file2"
                label="Elegir Formato para Unidades"
              />
            </v-col>
            <v-col cols="3">
              <v-btn rounded color="info" dark v-on:click="clearFiles2">
                Subir Unidades
                <v-icon right dark>mdi-truck</v-icon>
              </v-btn>
              <v-btn rounded dark download color="green" :href="URLpath + 'transport_units.xlsx'" target="_blank" class="mt-2">
                FORMATO DE CARGA
                <v-icon right dark>mdi-file-excel-box</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </div>
        <div class="container ml-5">
          <v-row>
            <v-col cols="2"><h5>Carga de Supervisores e Inspectores</h5></v-col>
            <v-col cols="7">
              <v-file-input
                type="file"
                accept=".xls, .xlsx"
                v-model="file3"
                label="Elegir Formato para Supervisores e Inspectores"
              />
            </v-col>
            <v-col cols="3">
              <v-btn rounded color="info" dark v-on:click="clearFiles3">
                Subir Datos
                <v-icon right dark>mdi-file-chart</v-icon>
              </v-btn>
              <v-btn rounded dark download color="green" :href="URLpath + 'supervisors_inspectors.xlsx'" target="_blank" class="mt-2">
                FORMATO DE CARGA
                <v-icon right dark>mdi-file-excel-box</v-icon>
              </v-btn>
            </v-col>
          </v-row>
        </div>
        <div class="container ml-5">
        <v-row class="pr-1">
          <v-col cols="2"><h5>Carga de Operaciones</h5></v-col>
          <v-col cols="7">
            <v-file-input
              type="file"
              v-model="file4"
              accept=".xls, .xlsx"
              label="Elegir Formato para Operaciones"
            />
          </v-col>
          <v-col cols="3">
            <v-btn rounded color="info" dark v-on:click="clearFiles4">
              Subir Operaciones
              <v-icon right dark>mdi-engine</v-icon>
            </v-btn>
            <v-btn rounded dark download color="green" :href="URLpath + 'operations.xlsx'" target="_blank" class="mt-2">
              FORMATO DE CARGA
              <v-icon right dark>mdi-file-excel-box</v-icon>
            </v-btn>
          </v-col>
        </v-row>
      </div>
      </div>
    </v-card>
    <v-dialog v-model="dialogShowErrros" max-width="600" persistent>
      <v-card
          class="mx-auto"
          tile
      >
        <v-list rounded>
          <v-subheader>RESUMEN DE RESULTADOS DE CARGA DE DATOS</v-subheader>
          <v-list-item-group
              color="primary"
          >
            <v-list-item
                v-for="(item, i) in listErrors"
                :key="i"
            >
              <v-list-item-icon>
                <v-icon v-text="item.icon"></v-icon>
              </v-list-item-icon>
              <v-list-item-content>
                <v-list-item-title v-text="item.text"></v-list-item-title>
                <v-list-item-subtitle class="text-wrap" v-for="(errors,index) in item.detail" :key="errors+index">
                  {{errors}}
                </v-list-item-subtitle>
              </v-list-item-content>
            </v-list-item>
          </v-list-item-group>
        </v-list>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogShowErrros=false; file =null; file2=null; file3=null; file4 =null;">OK</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import {isNullBlankUndefined} from "../../util/reviewData";
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const CompanyRepository = RepositoryFactory.get("company");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const OperationRepository = RepositoryFactory.get("operation");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web')) {
      next();
    } else {
      next('401');
    }
  },
  data() {
    return {
      text: "",
      file: [],
      file2: [],
      file3: [],
      file4: [],
      inputFileToLoad: "",
      headerBgVariant2: "warning",
      headerBgVariant3: "info",
      headerBgVariant4: "success",
      headerBgVariant: "danger",
      headerTextVariant: "light",
      show: false,
      photo: "",
      idI: "",
      image: null,
      idC: "",
      alert: true,
      usuario: "",
      operacion: "",
      operacionC: [],
      ejemplo: "",
      overlay: false,
      dialogShowErrros: false,
      listErrors: [],
      URLpath: '',
      URLdomain: ''
    };
  },
  created() {
    this.changeURLbyDomain()
  },
  methods: {
    changeURLbyDomain(){
      this.URLpath = process.env.VUE_APP_FILES;
    },
    clearFiles() {
      if (isNullBlankUndefined(this.file)) {
        this.$emit("NotificationWarning", "Por favor seleccione un archivo.");
      } else {
        this.overlay = true;
        let formData = new FormData();
        formData.append("file", this.file);
        this.$emit(
          "NotificationInfo",
          "Espere un momento por favor, esto puede tomar unos minutos"
        );
        TransportUnitRepository.importDrivers(formData)
          .then(() => {
            this.file = "";
            this.$emit("NotificationSuccess", "");
          })
          .catch((error) => {
            this.showErrorsAysncHttp(error);
          })
          .finally(() => {
            this.overlay = false;
          });
      }
    },
    clearFiles2() {
      if (isNullBlankUndefined(this.file2)) {
        this.$emit("NotificationWarning", "Por favor seleccione un archivo.");
      } else {
        this.overlay = true;
        let formData = new FormData();
        formData.append("file", this.file2);
        this.$emit(
          "NotificationInfo",
          "Espere un momento por favor, esto puede tomar unos minutos"
        );
        TransportUnitRepository.importUnitTranport(formData)
          .then(() => {
            this.file2 = "";
            this.$emit("NotificationSuccess", "");
          })
          .catch((error) => {
            this.showErrorsAysncHttp(error);
          })
          .finally(() => {
            this.overlay = false;
          });
      }
    },

    clearFiles3() {
      if (isNullBlankUndefined(this.file3)) {
        this.$emit("NotificationWarning", "Por favor seleccione un archivo.");
      } else {
        this.overlay = true;
        let formData = new FormData();
        formData.append("file", this.file3);
        this.$emit(
          "NotificationInfo",
          "Espere un momento por favor, esto puede tomar unos minutos"
        );
        CompanyRepository.importEmployees(formData)
          .then(() => {
            this.file3 = "";
            this.$emit("NotificationSuccess", "");
          })
          .catch((error) => {
            this.showErrorsAysncHttp(error);
          })
          .finally(() => {
            this.overlay = false;
          });
      }
    },


    clearFiles4() {
      if (isNullBlankUndefined(this.file4)) {
        this.$emit("NotificationWarning", "Por favor seleccione un archivo.");
      } else {
        this.overlay = true;
        let formData = new FormData();
        formData.append("file", this.file4);
        /* this.$emit(
            "NotificationInfo",
            "Espere un momento por favor, esto puede tomar unos minutos"
        ); */
        OperationRepository.importOperations(formData)
            .then(() => {
              this.file4 = "";
              this.$emit("NotificationSuccess", "");
            })
            .catch((error) => {
              this.showErrorsAysncHttp(error);
            })
            .finally(() => {
              this.overlay = false;
            });
      }
    },

    showErrorsAysncHttp (error) {
      try {
        this.listErrors = []
        if (!isNullBlankUndefined(error.response.data) && !isNullBlankUndefined(error.response.data.message) ) {
          if (error.response.data.code === 1) {
            if (!isNullBlankUndefined(error.response.data.message.wrong_format)) {
              this.$emit('NotificationError', error.response.data.message.wrong_format)
            } else {
              this.$emit('NotificationError', "Se encontro un error de formato")
            }
          } else if (error.response.data.code === 2) {
            if (!isNullBlankUndefined(error.response.data.message.no_data)) {
              let detailError1 = []
              detailError1.push(error.response.data.message.no_data)
              this.listErrors.push(
                  {
                    text: 'Sin Datos',
                    icon: 'mdi-radiobox-blank',
                    detail: detailError1
                  })
            }
            if (!isNullBlankUndefined(error.response.data.message.not_found)) {
              let detailError2 = []
              detailError2.push(error.response.data.message.not_found)
              this.listErrors.push(
                  {
                    text: 'No encontrados',
                    icon: 'mdi-magnify',
                    detail: detailError2
                  })
            }
            if (!isNullBlankUndefined(error.response.data.message.repeated_data)) {
              let detailError3 = []
              detailError3.push(error.response.data.message.repeated_data)
              this.listErrors.push(
                  {
                    text: 'Datos Repetidos',
                    icon: 'mdi-reply-all',
                    detail: detailError3
                  })
            }
            if (!isNullBlankUndefined(error.response.data.message.wrong_format)) {
              let detailErrorWR = []
              detailErrorWR.push(error.response.data.message.wrong_format)
              this.listErrors.push(
                  {
                    text: 'Formato incorrecto',
                    icon: 'mdi-format-text',
                    detail: detailErrorWR
                  })
            }
            if (!isNullBlankUndefined(error.response.data.message.error_line)) {
              let detailError4 = []
              detailError4.push(error.response.data.message.error_line)
              this.listErrors.push(
                  {
                    text: 'Otros errores de línea',
                    icon: 'mdi-alert-box',
                    detail: detailError4
                  })
            }
            this.dialogShowErrros = true;
            this.$emit('NotificationWarning', "Incidencias encontradas - revise el resumen de carga")
          }
        }
      } catch {
        this.$emit('NotificationError', '')
      }
    }
  },
};
</script>
<style>
.alinear {
  text-align: center;
}
</style>
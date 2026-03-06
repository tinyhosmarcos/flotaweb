<template>
  <div>
    <v-dialog
        v-model="dialogAddEditDocs"
        max-width="500px"
        persistent
    >
      <v-card>
        <v-card-title>
          {{ formTitleRegisterDoc }}
        </v-card-title>
        <v-card-text>
          <v-form ref="formAddEditDocs" v-model="validAddEditDocs" lazy-validation @submit.prevent>
            <v-text-field
                v-model="dataItemDocs.number"
                label="NOMBRE IDENTIFICADOR"
                required="true"
                :rules="rule"
                dense
                outlined
            />
            <v-text-field
                v-model="dataItemDocs.owner_name"
                label="NOMBRE DE PROPIETARIO"
                required="true"
                :rules="rule"
                dense
                outlined
            />
            <v-autocomplete
                v-model="dataItemDocs.production_year"
                label="AÑO DE PRODUCCIÓN"
                :items="years"
                required="true"
                type="number"
                :rules="rule"
                dense
                outlined
            />
            <v-menu
                v-model="menuRegisterExpeditionDate"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItemDocs.expedition_date"
                    label="FECHA DE EMISIÓN"
                    prepend-icon="mdi-calendar"
                    readonly
                    dense
                    :rules="rule"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  required="true"
                  v-model="dataItemDocs.expedition_date"
                  no-title
                  color="primary"
              >
                <v-spacer />
                <v-btn
                    text
                    color="primary"
                    @click="menuRegisterExpeditionDate = false"
                >
                  OK
                </v-btn>
              </v-date-picker>
            </v-menu>
            <!--v-menu--
                v-model="menuRegisterExpirationDate"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItemDocs.expiration_date"
                    label="FECHA DE VENCIMIENTO"
                    prepend-icon="mdi-calendar"
                    readonly
                    dense
                    :rules="rule"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  required="true"
                  v-model="dataItemDocs.expiration_date"
                  no-title
                  color="primary"
              >
                <v-spacer />
                <v-btn
                    text
                    color="primary"
                    @click="menuRegisterExpirationDate = false"
                >
                  OK
                </v-btn>
              </v-date-picker>
            </v-menu-->
            <v-file-input
                v-if="dataItemDocs.change_picture"
                label="ARCHIVO"
                :rules="rulesImage"
                accept=".pdf,.png,.jpg,.jpeg"
                dense
                outlined
                v-model="dataItemDocs.file"
            />
            <v-row class="d-flex flex-row-reverse mr-3">
              <a
                  style="margin-top: 1rem"
                  v-if="
                      dataItemDocs.file_path !== '' &&
                      dataItemDocs.file_path !== undefined &&
                      dataItemDocs.file_path !== null &&
                      modeEditRegisterDoc
                    "
                  :href="getMediaFile(dataItemDocs.file_path)"
                  target="_blank"
              >
                <v-icon class="mx-4">mdi-file-image</v-icon>
                ARCHIVO ACTUAL
              </a>
            </v-row>
            <v-row class="d-flex flex-row-reverse mr-3">
              <v-switch
                  v-if="modeEditRegisterDoc"
                  v-model="dataItemDocs.change_picture"
                  label="ACTUALIZAR ARCHIVO"
                  class="mx-3"
                  dense
              />
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="closeDialogRegisterDocs"
              :disabled="loadingBtn"
          >
            CANCELAR
          </v-btn>
          <v-btn
              color="primary"
              text
              @click="saveDocs()"
              :loading="loadingBtn"
          >
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialogDelete"
        max-width="500px"
    >
      <v-card>
        <v-card-title>
          ELIMINAR REGISTRO
        </v-card-title>
        <v-card-text>
          ¿ESTA SEGURO DE QUE QUIERE ELIMINAR UN REGISTRO?
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="closeDialogRegisterDocs"
              :disabled="loadingBtn"
          >
            CANCELAR
          </v-btn>
          <v-btn
              color="primary"
              text
              @click="deleteDoc()"
              :loading="loadingBtn"
          >
            ELIMINAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-data-table
        :items="listRegister"
        :headers="headersRegisterDoc"
        :loading="loadingRegister"
        :height="100"
        :items-per-page="1"
        dense
        hide-default-footer
        :search="search"
        class="elevation-0"
    >
      <template v-slot:top>
        <v-toolbar flat>
          <v-toolbar-title>{{ titleTable }}</v-toolbar-title>
          <v-divider
              class="mx-4"
              inset
              vertical
          />
          <v-spacer/>
          <v-text-field
              v-model="search"
              append-icon="mdi-magnify"
              label="BUSCAR"
              class="mx-2"
              single-line
              hide-details
          />
          <v-btn
              v-if="listRegister<=1"
              color="primary"
              dark
              class="mb-2"
              @click="addRegisterDoc()"
          >
            AGREGAR
          </v-btn>
        </v-toolbar>
      </template>
      <template v-slot:item.actions="{ item }">
        <v-icon
            small
            class="mr-2"
            @click="editItemRegisterDoc(item)"
        >
          mdi-pencil
        </v-icon>
        <v-icon
            small
            class="mr-2"
            @click="deleteItemRegisterDoc(item)"
        >
          mdi-delete
        </v-icon>
      </template>
      <template v-slot:item.file_path="{ item }">
        <a v-if="item.file_path!==null" :href="getMediaFile(item.file_path)" target="_blank">
          <v-icon>mdi-link</v-icon>
        </a>
        <v-icon v-else>
          mdi-minus
        </v-icon>
      </template>
    </v-data-table>
  </div>
</template>

<script>
import FactoryHeader from "../../Recipent/headers/FactoryHeader";
import {isNullBlankUndefined} from "../../../util/reviewData";

export default {
  name: "PropertyCardTransportUnit",
  props:{
    deleteAPI: {
      type: Function,
    },
    save: {
      type: Function,
    },
    listRegister: {
      type: Array,
      default: null,
    },
    loadingRegister: {
      type: Boolean,
      default: false,
    },
    isCistern: {
      type: Boolean,
      default: true,
    },
    titleTable: {
      type: String,
      default: "REGISTROS",
    },
    idParent: {
      type: Number,
      default: -1,
    }
  },
  computed:{
    formTitleRegisterDoc() {
      return this.modeEditRegisterDoc === false
          ? "AGREGAR REGISTROS DE DOCUMENTOS"
          : "EDITAR REGISTROS DE DOCUMENTOS";
    },
  },
  data: () => ({
    rule: [(v) => !!v || "Este campo es requerido"],
    rulesImage: [
      (v) => !v || v.size < 2000000 || "El archivo debe ser menor a 2 MB!",
    ],
    search: '',
    dialogAddEditDocs: false,
    loadingBtn: false,
    dataItemDocs: {
      pk: '',
      number: '',
      tracto: null,
      cistern: null,
      expedition_date: null,
      expiration_date: null,
      file: null,
      file_path: null,
      change_picture: true,
      production_year: '',
      owner_name: '',
    },
    dataItemDocsDefault: {
      pk: '',
      number: '',
      tracto: null,
      cistern: null,
      expedition_date: null,
      expiration_date: null,
      file: null,
      file_path: null,
      change_picture: true,
      production_year: '',
      owner_name: '',
    },
    headersRegisterDoc: JSON.parse(JSON.stringify(FactoryHeader.get("docsTransportUnit"))),
    menuRegisterExpeditionDate: false,
    menuRegisterExpirationDate: false,
    validAddEditDocs: false,
    modeEditRegisterDoc: false,
    dialogDelete: false,
    editedIndexDocs: -1,
    today: new Date().toISOString().substr(0, 10),
    years: [],
  }),
  created() {
    this.headersRegisterDoc[0].value = 'number';
    this.headersRegisterDoc.splice(2,1);
    this.years = [];
    let d = new Date();
    let n = d.getFullYear();
    for(let i = n; i >= 1900; i--) {
      this.years.push(i)
    }
  },
  methods: {
    getMediaFile(url) {
      let _url = url.substring(url.indexOf("media") + 6, url.length)
      return process.env.VUE_APP_MEDIA + _url;
    },
    closeDialogRegisterDocs(){
      this.dialogAddEditDocs = false
      this.dialogDelete = false;
      this.$nextTick(() => {
        if (this.$refs.formAddEditDocs !== null && this.$refs.formAddEditDocs !== undefined) this.$refs.formAddEditDocs.reset()
        this.dataItemDocs = Object.assign({}, this.dataItemDocsDefault)
        this.editedIndexDocs = -1
      })
    },
    addRegisterDoc(){
      this.modeEditRegisterDoc = false;
      this.dialogAddEditDocs = true;
    },
    editItemRegisterDoc(item){
      this.modeEditRegisterDoc = true;
      this.editedIndexDocs = this.listRegister.indexOf(item)
      this.dataItemDocs = Object.assign({}, item)
      this.dialogAddEditDocs = true
    },
    deleteItemRegisterDoc(item){
      this.dialogDelete = true;
      this.editedIndexDocs = this.listRegister.indexOf(item)
      this.dataItemDocs = Object.assign({}, item)
    },
    deleteDoc: async function () {
      try {
        this.loadingBtn = true;
        await this.deleteAPI(this.dataItemDocs.pk)
      } finally {
        this.loadingBtn = false;
        this.dialogDelete = false;
        this.closeDialogRegisterDocs();
      }
    },
    saveDocs: async function () {
      if (this.$refs.formAddEditDocs.validate()) {
        if (this.dataItemDocs.expedition_date >= this.dataItemDocs.expiration_date) {
          this.$emit("NotificationWarning", "LA FECHA DE VENCIMIENTO DEBE SER MAYOR A LA DE EMISIÓN")
          return
        }
        this.loadingBtn = true;
        let data = new FormData()
        data.append("number",this.dataItemDocs.number);
        data.append("owner_name",this.dataItemDocs.owner_name);
        data.append("production_year",this.dataItemDocs.production_year);
        if (this.isCistern) {
          data.append("cistern",this.idParent);
        } else {
          data.append("tracto",this.idParent);
        }
        data.append("expedition_date",this.dataItemDocs.expedition_date);
        // data.append("expiration_date",this.dataItemDocs.expiration_date);
        if(!isNullBlankUndefined(this.dataItemDocs.file)) {
          data.append("file",this.dataItemDocs.file);
        }
        try {
          await this.save(data,this.modeEditRegisterDoc, this.dataItemDocs.pk);
        } finally {
          this.closeDialogRegisterDocs();
          this.loadingBtn = false;
        }
      } else {
        this.$refs.formAddEditDocs.validate(true);
      }
    }
  }
}
</script>
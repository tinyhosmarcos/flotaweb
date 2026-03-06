<template>
  <div>
    <v-dialog
        v-model="dialogAddEditDocs"
        max-width="600px"
        persistent scrollable
    >
      <v-card>
        <v-card-title>
          {{ formTitleRegisterDoc }}
        </v-card-title>
        <v-card-text>
          <v-form
              ref="formAddEditDocs"
              v-model="validAddEditDocs"
              lazy-validation
              @submit.prevent
              class="pt-3"
          >
            <v-text-field
                v-model="dataItemDocs.name"
                label="NOMBRE IDENTIFICADOR"
                required="true"
                :rules="rule"
                dense
                outlined
            />
            <v-row
                v-for="(f, index) in extraFields"
                :key="index+'customDocs'"
                class="pa-0 ma-0"
            >
              <v-text-field
                  v-if="f.template === 'text-field'"
                  v-model="f.value"
                  :type="f.type"
                  :rules="f.rule"
                  :label="f.label"
                  :required="f.required"
                  dense
                  outlined
                  clearable
              />
              <v-combobox
                  v-if="f.template === 'combobox' "
                  v-model="f.value"
                  :items="f.items"
                  :item-text="f.itemText"
                  :item-value="f.itemValue"
                  :rules="f.rule"
                  :label="f.label"
                  :loading="f.loading"
                  :required="f.required"
                  class="mx-3"
                  dense
                  clearable
                  outlined
              />
            </v-row>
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
            <v-menu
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
            </v-menu>
            <v-file-input
                v-if="dataItemDocs.change_picture"
                label="ARCHIVO AUXILIAR"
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
                  label="ACTUALIZAR ARCHIVO AUXILIAR"
                  class="mx-3"
                  dense
              />
            </v-row>
          </v-form>
          <v-data-table
              v-if="detailsListRegister!==null&&headerDetailsListRegister!==null&&loadingDetailListRegister!==null"
              :items="detailsListRegister"
              :items-per-page="5"
              dense
              class="elevation-0 mx-10 mt-5"
              :headers="headerDetailsListRegister"
              :loading="loadingDetailListRegister"
          />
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
        :headers="headerList"
        :loading="loadingRegister"
        :height="200"
        :items-per-page="5"
        dense
        :search="search"
        class="elevation-0"
        :item-class="itemRowBackground"
        :sort-by="['expiration_date']"
        :sort-desc="[true]"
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
              v-if="canEdit"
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
        <!--v-icon
            v-if="!canEdit"
            small
            class="mr-2"
            @click="getDetail(item.pk); seeItemRegisterDoc(item)"
        >
          mdi-eye
        </v-icon-->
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
import FactoryHeader from "../../views/Recipent/headers/FactoryHeader";
import {isNullBlankUndefined} from "../../util/reviewData";

export default {
  name: "ManagmentDocsCustom",
  props:{
    deleteAPI: {
      type: Function,
    },
    save: {
      type: Function,
    },
    getDetail: {
      type: Function,
    },
    detailsListRegister: {
      type: Array,
      default: null,
    },
    headerDetailsListRegister: {
      type: Array,
      default: null,
    },
    listRegister: {
      type: Array,
      default: null,
    },
    headerList: {
      type: Array,
      default: null,
    },
    canEdit: {
      type: Boolean,
      default: true,
    },
    loadingRegister: {
      type: Boolean,
      default: false,
    },
    loadingDetailListRegister: {
      type: Boolean,
      default: false,
    },
    titleTable: {
      type: String,
      default: "REGISTROS",
    },
    extraFields: {
      type: Array,
      default: null,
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
      name: '',
      transport_unit: null,
      expedition_date: null,
      expiration_date: null,
      file: null,
      file_path: null,
      change_picture: true
    },
    dataItemDocsDefault: {
      pk: '',
      name: '',
      transport_unit: null,
      expedition_date: null,
      expiration_date: null,
      file: null,
      file_path: null,
      change_picture: true
    },
    headersRegisterDoc: FactoryHeader.get("docsTransportUnit"),
    menuRegisterExpeditionDate: false,
    menuRegisterExpirationDate: false,
    validAddEditDocs: false,
    modeEditRegisterDoc: false,
    dialogDelete: false,
    editedIndexDocs: -1,
    today: new Date().toISOString().substr(0, 10),
  }),
  methods: {
    getMediaFile(url) {
      let _url = url.substring(url.indexOf("media") + 6, url.length)
      return process.env.VUE_APP_MEDIA + _url;
    },
    closeDialogRegisterDocs(){
      this.dialogAddEditDocs = false;
      this.dialogDelete = false;
      this.$nextTick(() => {
        if (this.$refs.formAddEditDocs !== null && this.$refs.formAddEditDocs !== undefined) this.$refs.formAddEditDocs.reset()
        this.dataItemDocs = Object.assign({}, this.dataItemDocsDefault)
        this.editedIndexDocs = -1
      })
    },
    itemRowBackground(item) {
      if (!item) return;
      if (item.expedition_date <=  this.today && this.today <= item.expiration_date) return "style-1";
    },
    addRegisterDoc(){
      this.modeEditRegisterDoc = false;
      this.dialogAddEditDocs = true;
    },
    seeItemRegisterDoc(item){
      this.modeEditRegisterDoc = true;
      this.editedIndexDocs = this.listRegister.indexOf(item);
      this.dataItemDocs = Object.assign({}, item);
      this.dialogAddEditDocs = true;
      for (let i = 0; i < this.extraFields.length; i++){
        this.extraFields[i].value = this.dataItemDocs[''+this.extraFields[i].key]
      }
    },
    editItemRegisterDoc(item){
      this.modeEditRegisterDoc = true;
      this.editedIndexDocs = this.listRegister.indexOf(item);
      this.dataItemDocs = Object.assign({}, item);
      this.dialogAddEditDocs = true;
      for (let i = 0; i < this.extraFields.length; i++){
        this.extraFields[i].value = this.dataItemDocs[''+this.extraFields[i].key]
      }
      try{
        this.getDetail(item.pk);
      }catch{
        console.log("ignored")
      }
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
        data.append("name",this.dataItemDocs.name);
        //data.append("plant","");
        //data.append("capacity","");
        data.append("cistern_compartment",this.idParent);
        data.append("expedition_date",this.dataItemDocs.expedition_date);
        data.append("expiration_date",this.dataItemDocs.expiration_date);
        for(let i = 0; i< this.extraFields.length; i++) {
          data.append(this.extraFields[i].key,this.extraFields[i].value);
        }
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
<style>
.style-1 {
  background-color: rgb(200, 238, 183);
}
</style>
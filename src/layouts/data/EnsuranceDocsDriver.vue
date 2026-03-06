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
            <v-combobox
                v-if="activeInsurance"
                v-model="dataItemDocs.insurance_company_id"
                :filter="filter"
                :items="itemsInsurance"
                label="ASEGURADORA (SELECCIONA O ESBRIBE)"
                item-value="pk"
                item-text="party"
                return-object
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
import FactoryHeader from "../../views/Recipent/headers/FactoryHeader";
import {isNullBlankUndefined, isObject} from "../../util/reviewData";
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
const CompanyRepository = RepositoryFactory.get("company");

export default {
  name: "EnsuranceDocsDriver",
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
    itemsInsurance: {
      type: Array,
      default: null
    },
    loadingRegister: {
      type: Boolean,
      default: false,
    },
    titleTable: {
      type: String,
      default: "REGISTROS",
    },
    idParent: {
      type: Number,
      default: -1,
    },
    activeInsurance: {
      type: Boolean,
      default: true,
    },
    nameOrNumber: {
      type: Boolean,
      default: false,
    },
    extraFields: {
      type: Array,
      default: null,
    },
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
      id: '',
      number: '',
      transport_unit_id: null,
      expedition_date: null,
      expiration_date: null,
      insurance_company_id: null,
      file: null,
      file_path: null,
      change_picture: true
    },
    dataItemDocsDefault: {
      pk: '',
      id: '',
      number: '',
      transport_unit_id: null,
      expedition_date: null,
      expiration_date: null,
      insurance_company_id: null,
      file: null,
      file_path: null,
      change_picture: true
    },
    headersRegisterDoc: JSON.parse(JSON.stringify(FactoryHeader.get("docsEnsuranceUnit"))),
    menuRegisterExpeditionDate: false,
    menuRegisterExpirationDate: false,
    validAddEditDocs: false,
    modeEditRegisterDoc: false,
    dialogDelete: false,
    editedIndexDocs: -1,
    today: new Date().toISOString().substr(0, 10),
     // **********************
    activator: null,
    attach: null,
    colors: ['green', 'purple', 'indigo', 'cyan', 'teal', 'orange'],
    editing: null,
    editingIndex: -1,
    items: [
      { header: 'Select an option or create one' },
      {
        text: 'Foo',
        color: 'blue',
      },
      {
        text: 'Bar',
        color: 'red',
      },
    ],
    nonce: 1,
    menu: false,
    model: [
      {
        text: 'Foo',
        color: 'blue',
      },
    ],
    x: 0,
    searchCombo: null,
    y: 0,
  }),
  watch: {
    model (val, prev) {
      if (val.length === prev.length) return
      this.model = val.map(v => {
        if (typeof v === 'string') {
          v = {
            text: v,
            color: this.colors[this.nonce - 1],
          }
          this.items.push(v)
          this.nonce++
        }
        return v
      })
    },
  },
  created() {
    if(!this.activeInsurance){
      this.headersRegisterDoc.splice(1, 1);
    }
    if(this.nameOrNumber){
      this.headersRegisterDoc[0].value = 'name';
    }
  },
  methods: {
    edit (index, item) {
      if (!this.editing) {
        this.editing = item
        this.editingIndex = index
      } else {
        this.editing = null
        this.editingIndex = -1
      }
    },
    filter (item, queryText, itemText) {
      if (item.header) return false
      const hasValue = val => val != null ? val : ''
      const text = hasValue(itemText)
      const query = hasValue(queryText)
      return text.toString().toLowerCase()
          .indexOf(query.toString().toLowerCase()) > -1
    },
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
    itemRowBackground(item) {
      if (!item) return;
      if (item.expedition_date <=  this.today && this.today <= item.expiration_date) return "style-1";
    },
    addRegisterDoc(){
      this.modeEditRegisterDoc = false;
      this.dialogAddEditDocs = true;
    },
    editItemRegisterDoc(item){
      this.modeEditRegisterDoc = true;
      this.editedIndexDocs = this.listRegister.indexOf(item)
      this.dataItemDocs = Object.assign({}, item)
      if(this.activeInsurance){
        this.dataItemDocs.insurance_company_id = item.insurance_company
      }
      if (this.nameOrNumber){
        this.dataItemDocs.number = item.name
      }
      if (this.extraFields!==null){
        for (let i = 0; i < this.extraFields.length; i++){
          this.extraFields[i].value = this.dataItemDocs[''+this.extraFields[i].key]
        }
      }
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
        if(isNullBlankUndefined(this.dataItemDocs.pk)){
          this.dataItemDocs.pk = this.dataItemDocs.id
        }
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
        if(this.nameOrNumber){
          data.append("name",this.dataItemDocs.number);
        }
        let insurance = null;
        if(this.activeInsurance){
          if(isObject(this.dataItemDocs.insurance_company_id)){
            insurance = this.dataItemDocs.insurance_company_id.pk;
          } else  {
            const response = await CompanyRepository.postInsurance({ party: { name: this.dataItemDocs.insurance_company_id }})
            insurance = response.data.pk;
          }
        }
        data.append("driver_id",this.idParent);
        if (this.activeInsurance){
          data.append("insurance_company_id",insurance);
        }
        data.append("expedition_date",this.dataItemDocs.expedition_date);
        data.append("expiration_date",this.dataItemDocs.expiration_date);
        data.append("is_active", true);
        if (this.extraFields!==null) {
          for(let i = 0; i< this.extraFields.length; i++) {
            data.append(this.extraFields[i].key,this.extraFields[i].value);
          }
        }
        if(!isNullBlankUndefined(this.dataItemDocs.file)) {
          data.append("file",this.dataItemDocs.file);
        }
        try {
          if(isNullBlankUndefined(this.dataItemDocs.pk)){
            this.dataItemDocs.pk = this.dataItemDocs.id
          }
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
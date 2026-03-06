<template>
  <div>
    <table-view-layout
      ref="tableCistern"
      :data-table="dataTable"
      :limit-data="$store.state.limitDataTable"
      :total-data="totalDataTable"
      :headers-table="headersTable"
      :fields-filter="fieldsFilter"
      :show-btn-refresh="true"
      :show-btn-filter="true"
      :show-btn-expand="true"
      :show-btn-config="true"
      :show-select="true"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-pagination="showPagination"
      :title-page="'LISTADO DE CISTERNA'"
      :item-key-table="'pk'"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <modal-action-image
        :dialog="dialogUploadAforo"
        :title-modal="'CARGA MASIVA DE TABLAS DE AFORO'"
        :icon-modal="'mdi-upload'"
        :file-input="fileInputAforo"
        :text-action="'SUBIR ARCHIVO EXCEL'"
        :show-actions="true"
        @cancel="
        dialogUploadAforo = false;
        fileInputAforo.value = null;
      "
        @submit="submitUploadAforo"
    />
    <v-dialog v-model="dialogAddEdit" max-width="600">
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="close">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formView" v-model="valid" lazy-validation @submit.prevent>
            <v-text-field
                v-model="dataItem.name"
                required="true"
                :rules="rule"
                dense
                label="PLACA"
                class="mx-3 mt-3"
                outlined
            />
            <v-combobox
                v-model="dataItem.company"
                :items="companies"
                label="EMPRESA"
                return-object
                item-text="party"
                required="true"
                :rules="rule"
                item-value="pk"
                class="mx-3"
                dense
                outlined
            />
            <v-row class="d-flex flex-row-reverse">
              <v-checkbox
                  v-model="dataItem.is_active"
                  class="mx-3"
                  label="ESTADO"
                  color="primary"
                  hide-details
              />
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="save">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogCompartiment" max-width="900">
      <v-card>
        <v-toolbar dark color="primary">
          <v-spacer />
          <v-btn icon dark @click="dialogCompartiment = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-data-table
          :items="compartimentsList"
          :headers="headersCompartiment"
          :loading="loadingCompartiments"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>COMPARTIMIENTOS DE CISTERNA</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-dialog v-model="dialogAddEditCompartiment" max-width="500px">
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                      color="primary"
                      dark
                      class="mb-2"
                      v-bind="attrs"
                      v-on="on"
                  >
                    NUEVO COMPARTIMIENTO
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleCompartiment }}</span>
                  </v-card-title>
                  <v-card-text>
                    <!-- Modal nuevo compartimento -->
                    <v-container>
                      <v-form ref="formViewCompartiment" v-model="valid4" lazy-validation @submit.prevent>
                      <v-row>
                        <v-col
                            cols="12"
                            sm="6"
                            md="6"
                        >
                          <v-text-field
                              v-model="dataItemCompartiment.name"
                              label="Nombre"
                              maxlength="4"
                              required="true"
                              dense
                              :rules="rule"
                          />
                        </v-col>
                        <v-col
                            cols="12"
                            sm="6"
                            md="6"
                        >
                          <v-text-field
                              v-model.number="dataItemCompartiment.gallonage"
                              label="Galonaje"
                              type="number"
                              required="true"
                              dense
                              :rules="ruleNumber"
                          />
                        </v-col>
                      </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeCompartiment()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveCompartiment()"
                    >
                      Guardar
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
              <v-dialog v-model="dialogDelete" max-width="500px">
                <v-card>
                  <v-card-title >¿Esta seguro de que quiere desactivar este compartimiento?</v-card-title>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn text @click="dialogDelete=false">CANCELAR</v-btn>
                    <v-btn color="primary" text @click="deleteItemConfirm()">OK</v-btn>
                    <v-spacer />
                  </v-card-actions>
                </v-card>
              </v-dialog>
              <v-dialog v-model="dialogAforo" max-width="700px">
                <v-card>
                  <v-toolbar dark color="primary">
                    <v-spacer />
                    <v-btn icon dark @click="dialogAforo = false">
                      <v-icon>mdi-close</v-icon>
                    </v-btn>
                  </v-toolbar>
                  <managment-docs-custom
                    :list-register="listAforo"
                    :loading-register="loadingAforo"
                    :title-table="'AFORO'"
                    :extra-fields="extraFields"
                    :id-parent="dataItemCompartiment.pk"
                    :delete-a-p-i="deleteAforo"
                    :header-list="headerAforo"
                    :save="saveAforo"
                    :can-edit="false"
                    :details-list-register="detailsListRegister"
                    :get-detail="getDetailAforo"
                    :header-details-list-register="headerDetailsListRegister"
                    :loading-detail-list-register="loadingDetailListRegister"
                    @NotificationWarning="notifyShow"
                  />
                </v-card>
              </v-dialog>
              <v-dialog v-model="dialogCube" max-width="700px">
                <v-card>
                  <v-toolbar dark color="primary">
                    <v-spacer />
                    <v-btn icon dark @click="dialogCube = false">
                      <v-icon>mdi-close</v-icon>
                    </v-btn>
                  </v-toolbar>
                  <managment-docs-custom
                      :list-register="listCube"
                      :loading-register="loadingCube"
                      :title-table="'CUBICACIÓN'"
                      :extra-fields="extraFieldsCube"
                      :id-parent="dataItemCompartiment.pk"
                      :delete-a-p-i="deleteCube"
                      :header-list="headerCube"
                      :save="saveCube"
                      @NotificationWarning="notifyShow"
                  />
                </v-card>
              </v-dialog>
            </v-toolbar>
          </template>
          <!-- **** BOTONES ACCIÓN TABLA COMPARTIMENTOS ***** -->
          <template v-slot:item.actions="{ item }">
            <v-icon
                small
                class="mr-2"
                @click="aforo(item)"
            >
              mdi-delete-variant
            </v-icon>
            <v-icon
                small
                class="mr-2"
                @click="cube(item)"
            >
              mdi-cube
            </v-icon>
            <v-icon
                small
                class="mr-2"
                @click="editItem(item)"
            >
              mdi-pencil
            </v-icon>
            <v-icon
                small
                @click="deleteItem(item)"
            >
              mdi-delete
            </v-icon>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-btn text @click="dialogCompartiment = false">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogInspectionCistern" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogInspectionCistern = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <inspection-transport-unit
          :save="saveInspection"
          :delete-a-p-i="deleteInspection"
          :loading-register="loadingInspection"
          :list-register="listInspection"
          :id-parent="dataItem.pk"
          :title-table="'INSPECCIÓN VEHICULAR'"
          :is-cistern="true"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
    <v-dialog v-model="dialogProperty" max-width="900">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogProperty = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <property-card-transport-unit
          :save="saveProperty"
          :delete-a-p-i="deleteProperty"
          :loading-register="loadingProperty"
          :list-register="listProperty"
          :id-parent="dataItem.pk"
          :title-table="'TARJETA DE PROPIEDAD'"
          :is-cistern="true"
          @NotificationWarning="notifyShow"
      />
    </v-dialog>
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
          <v-btn text @click="dialogShowErrros=false; fileInputAforo.value = null">OK</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>
<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "../Recipent/headers/FactoryHeader.js";
import ManagmentDocsCustom from "../../layouts/data/ManagmentDocsExtraCustom";
import InspectionTransportUnit from "./dialogs/InspectionTransportUnit";
import PropertyCardTransportUnit from "./dialogs/PropertyCardTransportUnit";
import {mapState} from "vuex";
import {isNullBlankUndefined} from "../../util/reviewData";
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const CompanyRepository = RepositoryFactory.get("company");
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
  computed:{
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modoEdit === false
          ? "AGREGAR CISTERNA"
          : "EDITAR CISTERNA - (" + this.dataItem.name+")";
    },
    formTitleCompartiment() {
      return this.editedIndex === -1
          ? "AGREGAR COMPARTIMIENTO"
          : "EDITAR COMPARTIMIENTO - (" + this.dataItemCompartiment.name+")";
    }
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  name: "Cisternas-GD",
  components: {
    PropertyCardTransportUnit,
    InspectionTransportUnit,
    ManagmentDocsCustom,
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
  },
  data: () => ({
    rule: [(v) => !!v || "Este campo es requerido"],
    rulePlaque: [
      value => {
        const pattern = /[A-Z0-9]{3}-[0-9]{3}/
        return pattern.test(value) || 'No es una placa válida'
      },
      (value) => !!value || "Este campo es requerido",
    ],
    ruleNumber: [
      (value) => !!value || "Este campo es requerido",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 || "El número es muy grande",
    ],
    headersTable: FactoryHeader.get("cisternas"),
    headersCompartiment: FactoryHeader.get("compartiment"),
    dataTable: [],
    totalDataTable: 0,
    offsetDataTable: 0,
    dialogInspectionCistern: false,
    dialogUploadAforo: false,
    listErrors: [],
    dialogShowErrros: false,
    fileInputAforo: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      required: true,
      multiple: false,
      rule: [(v) => !!v || "Este campo es requerido"],
      accept: ".xls, .xlsx",
      value: null,
    },
    dialogCompartiment: false,
    dialogAddEditCompartiment: false,
    editedIndex: -1,
    dialogDelete: false,
    modoEdit: false,
    valid: false,
    dataItem: {
      pk: "",
      name: "",
      company_id:"",
      company: "",
      is_active: true,
    },
    dataItemDefault: {
      pk:"",
      name: "",
      company_id:"",
      company: "",
      is_active: true,
    },
    dialogAddEdit: false,
    itemsPage: [],
    fieldsFilter: [
      {
        type: "text-field",
        label: "BUSCAR (PLACA/EMPRESA)",
        value: "",
      },
    ],
    showPagination: false,
    loadingData: false,
    loadingCompartiments: false,
    listSelected: [],
    valid4: false,
    companies: [],
    compartimentsList: [],
    dataItemCompartiment: {
      pk:"",
      cistern: "",
      name: "",
      gallonage: "",
    },
    dataItemCompartimentDefault: {
      pk:"",
      cistern: "",
      name: "",
      gallonage: "",
    },
    dialogAforo: false,
    listAforo: [],
    dialogCube: false,
    listCube: [],
    extraFields: [
      {
        template: "text-field",
        label: "PLANTA",
        type:"text",
        value: "",
        key: 'plant',
        rule: [(v) => !!v || "Este campo es requerido"],
        required: true,
      },
      {
        template: "text-field",
        type: "number",
        label: "CAPACIDAD",
        value: "",
        key: "capacity",
        rule: [(v) => !!v || "Este campo es requerido"],
        required: true,
      },
    ],
    extraFieldsCube: [
      {
        template: "text-field",
        type: "number",
        label: "CUBICACIÓN",
        value: "",
        key: "cubage",
        rule: [(v) => !!v || "Este campo es requerido"],
        required: true,
      },
    ],
    headerAforo: [
      {
        text: "NOMBRE IDENTIFICADOR",
        value: "name",
        sortable: false,
        align: "left",
        show: true,
      },
      {
        text: "FECHA DE EMISIÓN",
        value: "expedition_date",
        sortable: true,
        align: "right",
        show: true,
      },
      {
        text: "FECHA DE VENCIMIENTO",
        value: "expiration_date",
        sortable: true,
        align: "right",
        show: true
      },
      {
        text: "PLANTA",
        value: "plant",
        sortable: false,
        align: "left",
        show: true,
      },
      {
        text: "CAPACIDAD",
        value: "capacity",
        sortable: false,
        align: "right",
        show: true,
      },
      {
        text: "ARCHIVO",
        value: "file_path",
        sortable: false,
        align: "right",
        show: true,
      },
      {
        text: "ACCIONES",
        value: "actions",
        sortable: false,
        align: "right",
        show: true,
      },
    ],
    headerCube: [
      {
        text: "NOMBRE IDENTIFICADOR",
        value: "name",
        sortable: false,
        align: "left",
        show: true,
      },
      {
        text: "FECHA DE EMISIÓN",
        value: "expedition_date",
        sortable: true,
        align: "right",
        show: true,
      },
      {
        text: "FECHA DE VENCIMIENTO",
        value: "expiration_date",
        sortable: true,
        align: "right",
        show: true
      },
      {
        text: "CUBICACIÓN",
        value: "cubage",
        sortable: false,
        align: "right",
        show: true,
      },
      {
        text: "ARCHIVO",
        value: "file_path",
        sortable: false,
        align: "right",
        show: true,
      },
      {
        text: "ACCIONES",
        value: "actions",
        sortable: false,
        align: "right",
        show: true,
      },
    ],
    loadingAforo: false,
    loadingCube: false,
    loadingInspection: false,
    listInspection: [],
    dialogProperty: false,
    loadingProperty: false,
    listProperty: [],
    loadingDetailListRegister: false,
    headerDetailsListRegister: [
      {
        text: "ALTURA",
        value: "height",
        sortable: false,
        align: "right",
        show: true,
      },
      {
        text: "CAPACIDAD",
        value: "capacity",
        sortable: false,
        align: "right",
        show: true,
      }
    ],
    detailsListRegister: []
  }),
  created() {
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          console.log("params edit cisterna", params)
          this.modoEdit = true;
          this.dialogAddEdit = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus",
        description: "Agregar",
        action: () => {
          this.modoEdit = false;
          this.dataItem.is_active = true;
          this.dialogAddEdit = true;
          console.log("thisDataimtem cisterna",this.dataItem)
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-glass-mug",
        description: "Compartimientos",
        action: (params) => {
          this.dialogCompartiment = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getCompartments();
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-comment-check",
        description: "INSPECCIÓN VEHICULAR",
        action: (params) => {
          this.dialogInspectionCistern = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getInpectionVeh(this.dataItem.pk)
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-credit-card",
        description: "TARJETA DE PROPIEDAD",
        action: (params) => {
          this.dialogProperty = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getPropertyVeh(this.dataItem.pk)
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-file",
        description: "CARGA MASIVA DE TABLAS DE AFORO",
        color: 'red',
        action: () => {
          this.dialogUploadAforo = true;
        },
        show: true,
        ruleActivate: () => true,
      },
    ]
    this.fieldsFilter = [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
      },
    ];
    this.getData();
    this.getExtraDataCompany();
  },
  methods: {
    getCompartments: async function () {
      this.loadingCompartiments = true;
      const response = await TransportUnitRepository.getCompartiments(this.dataItem.pk, true)
      this.compartimentsList = response.data;
      this.loadingCompartiments = false;
    },
    getExtraDataCompany: async function () {
      const response = await CompanyRepository.listCompanies();
      this.companies = [];
      this.fieldsFilter[1].items = [];
      let arrayCompany = response.data.filter(
          (item)=>{ return item.carrier === true; }
      )
      for (let i = 0; i< arrayCompany.length;i++){
        this.companies.push({
          pk: arrayCompany[i].pk,
          party: arrayCompany[i].party.name
        })
        this.fieldsFilter[1].items.push({
          pk: arrayCompany[i].pk,
          name: arrayCompany[i].party.name
        })
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await TransportUnitRepository.cisterns(
            this.$store.state.limitDataTable,
            this.offsetDataTable,
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value
        );
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (let i = 0; i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable); i++) {
          this.itemsPage.push(i + 1);
        }
      } catch (e) {
        console.log(e);
      } finally {
        this.loadingData = false;
        this.showPagination = true;
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    submitUploadAforo: async function () {
      this.loadingData = true;
      let formData = new FormData();
      formData.append("file", this.fileInputAforo.value);
      try {
        await TransportUnitRepository.postFileAforo(formData);
        this.dialogUploadAforo = false;
        this.$emit("NotificationSuccess", "");
        this.fileInputAforo.value = null;
      } catch (error) {
        this.showErrorsAysncHttp(error);
      } finally {
        this.getData();
        this.loadingData = false;
      }
    },
    save: async function () {
      if (this.$refs.formView.validate()) {
        this.loadingData = true;
        try {
          console.log("0 DataItem",this.dataItem);
          this.dataItem.company_id = this.dataItem.company.pk;
          this.dataItem.name = this.dataItem.name.toUpperCase();

          if (!this.modoEdit) {
            await TransportUnitRepository.addCisterns(this.dataItem);
            console.log("1 DataItem",this.dataItem);
          } else {
            await TransportUnitRepository.updateCisterns(this.dataItem.pk, this.dataItem)
          }
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableCistern.cleanSelected();
          this.getData();
        }catch (error) {
          try {
            if (error.response.data.code === 1) {
              this.$emit('NotificationError', error.response.data.message)
            } else {
              this.$emit('NotificationError', '')
            }
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formView.validate(true);
      }
    },
    close(){
      this.dialogAddEdit = false
      this.$nextTick(() => {
        this.modoEdit = false
        this.dataItem = Object.assign({}, this.dataItemDefault)
        if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
      })
    },
    closeCompartiment () {
      this.dialogAddEditCompartiment = false
      this.$nextTick(() => {
        this.dataItemCompartiment = Object.assign({}, this.dataItemCompartimentDefault)
        this.editedIndex = -1
      })
    },
    editItem (item) {
      this.editedIndex = this.compartimentsList.indexOf(item)
      this.dataItemCompartiment = Object.assign({}, item)
      this.dialogAddEditCompartiment = true
    },
    aforo: async function (item) {
      this.dataItemCompartiment = Object.assign({}, item)
      this.dialogAforo = true;
      this.getAforo(this.dataItemCompartiment.pk);
    },
    getAforo: async function (pk_compartment) {
      this.loadingAforo = true;
      const response = await TransportUnitRepository.getAforo(pk_compartment, true)
      this.listAforo = response.data;
      this.loadingAforo = false;
    },
    getDetailAforo: async function (pk) {
      this.loadingAforo = true;
      const response = await TransportUnitRepository.getDetailAforo(pk)
      if (!isNullBlankUndefined(response.data)
          &&!isNullBlankUndefined(response.data.height_capacity)){
        this.detailsListRegister = response.data.height_capacity;
      }
      this.loadingAforo = false;
    },
    getInpectionVeh: async function (pk) {
      this.loadingInspection = true;
      const response = await TransportUnitRepository.getInspectionVeh(null,pk)
      this.listInspection = response.data;
      this.loadingInspection = false;
    },
    cube: async function (item) {
      this.dataItemCompartiment = Object.assign({}, item)
      this.dialogCube = true;
      this.getCube(this.dataItemCompartiment.pk);
    },
    getCube: async function (pk) {
      this.loadingCube = true;
      const response = await TransportUnitRepository.getCube(pk, true)
      this.listCube = response.data;
      this.loadingCube = false;
    },
    deleteItem (item) {
      this.editedIndex = this.compartimentsList.indexOf(item)
      this.dataItemCompartiment = Object.assign({}, item)
      this.dialogDelete = true
    },
    deleteItemConfirm : async function () {
      try {
        await TransportUnitRepository.updateCompartimients({is_active:false}, this.dataItemCompartiment.pk)
        this.$emit('NotificationSuccess', '')
        this.compartimentsList.splice(this.editedIndex, 1)
        this.closeDelete();
        this.getData();
      } catch (error) {
        try {
          if (error.response.data.code === 1) {
            this.$emit('NotificationError', error.response.data.message)
          } else {
            this.$emit('NotificationError', '')
          }
        } catch {
          this.$emit('NotificationError', '')
        }
      }
    },
    closeDelete () {
      this.dialogDelete = false
      this.$nextTick(() => {
        this.dataItemCompartiment = Object.assign({}, this.dataItemCompartimentDefault)
        this.editedIndex = -1
      })
    },
    notifyShow(message){
      this.$emit("NotificationWarning", message)
    },
    saveCompartiment: async function () {
      if (this.$refs.formViewCompartiment.validate()) {
        try {
          this.dataItemCompartiment.cistern = this.dataItem.pk;
          if (this.editedIndex > -1) {
            await TransportUnitRepository.updateCompartimients(this.dataItemCompartiment, this.dataItemCompartiment.pk)
            Object.assign(this.compartimentsList[this.editedIndex], this.dataItemCompartiment)
            this.$emit('NotificationSuccess', '')
          } else {
            const response = await TransportUnitRepository.postCompartimients(this.dataItemCompartiment)
            this.dataItemCompartiment.pk = response.data.pk
            this.compartimentsList.push(this.dataItemCompartiment)
            this.$emit('NotificationSuccess', '')
          }
          this.closeCompartiment()
          this.getData();
        } catch (error) {
          try {
            if (error.response.data.code === 1) {
              this.$emit('NotificationError', error.response.data.message)
            } else {
              this.$emit('NotificationError', '')
            }
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewCompartiment.validate(true);
      }
    },
    deleteAforo: async function (id) {
      try {
        await TransportUnitRepository.deleteAforo(id);
        this.getAforo(this.dataItemCompartiment.pk)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveAforo: async function (data, mode, id) {
      try {
        if (!mode) {
          await TransportUnitRepository.postAforo(data);
        } else {
          await TransportUnitRepository.updateAforo(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getAforo(this.dataItemCompartiment.pk);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteCube: async function (id) {
      try {
        await TransportUnitRepository.deleteCube(id);
        this.getCube(this.dataItemCompartiment.pk)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveCube: async function (data, mode, id) {
      try {
        if (!mode) {
          await TransportUnitRepository.postCube(data);
        } else {
          await TransportUnitRepository.updateCube(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getCube(this.dataItemCompartiment.pk);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteInspection: async function (id) {
      try {
        await TransportUnitRepository.deleteInspectionVeh(id);
        this.getInpectionVeh(this.dataItem.pk);
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveInspection: async function (data, mode, id) {
      try {
        if (!mode) {
          await TransportUnitRepository.postInspectionVeh(data);
        } else {
          await TransportUnitRepository.updateInspectionVeh(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getInpectionVeh(this.dataItem.pk);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    getPropertyVeh: async function (pk) {
      this.loadingProperty = true;
      const response = await TransportUnitRepository.getPropertyVeh(null,pk)
      this.listProperty = response.data;
      this.loadingProperty = false;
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
    },
    deleteProperty: async function (id) {
      try {
        await TransportUnitRepository.deletePropertyVeh(id);
        this.getPropertyVeh(this.dataItem.pk);
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    saveProperty: async function (data, mode, id) {
      try {
        if (!mode) {
          await TransportUnitRepository.postPropertyVeh(data);
        } else {
          await TransportUnitRepository.updatePropertyVeh(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getPropertyVeh(this.dataItem.pk);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
  },
};
</script>
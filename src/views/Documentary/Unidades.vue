<template>
  <div>
    <table-view-layout
      ref="tableUnitTransport"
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
      :title-page="'LISTADO DE UNIDADES'"
      :item-key-table="'id'"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="dialogAddEdit" max-width="900" persistent>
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
            <v-combobox
                v-model="dataItem.company"
                :items="companies"
                label="EMPRESA"
                return-object
                :search-input.sync="searchCompany"
                item-text="party"
                required="true"
                :rules="rule"
                item-value="pk"
                class="mt-3 mx-3"
                dense
                outlined
                @change="searchCompany = '';
                getExtraDataCistern(dataItem.company)"
            />
            <v-text-field
                v-model="dataItem.unit_code"
                required="true"
                :rules="rule"
                dense
                label="CÓDIGO"
                class="mx-3"
                outlined
            />
            <v-text-field
                v-model="dataItem.tracto_text"
                required="true"
                :rules="rule"
                dense
                label="TRACTO - PLACA"
                class="mx-3"
                outlined
            />
            <v-text-field
                v-model="cisternDataItem.name"
                required="true"
                :rules="rule"
                dense
                label="CISTERNA - PLACA "
                class="mx-3"
                outlined
            />
            <!-- <v-combobox v-else
                v-model="dataItem.cisterns"
                :items="listCisterns"
                label="CISTERNAS"
                :rules="rule"
                class="mx-3"
                :loading="loadingCombo"
                item-value="pk"
                return-object
                dense
                :search-input.sync="searchCistern"
                @change="searchCistern = ''"
                item-text="name"
                outlined
                multiple
            /> -->
              <v-checkbox
                  v-model="cisternDataItem.is_active"
                  class="mx-3 mt-0 mb-6"
                  label="ESTADO"
                  color="primary"
                  hide-details
              />
            <v-spacer/>
            <v-card v-if="modoEdit">
                <v-btn  class="ml-3 mb-3" color="primary" @click="opendialogCompartiment()">
                  AGREGAR COMPARTIMENTO
                </v-btn>
                <v-data-table
                :items="compartimentsList"
                :headers="headersCompartiment"
                :loading="loadingCompartiments"
                >
                <template v-slot:top>
                  <v-dialog v-model="dialogDeleteCompartment" max-width="500px">
                    <v-card>
                      <v-card-title >¿Esta seguro de que quiere desactivar este compartimiento?</v-card-title>
                      <v-card-actions>
                        <v-spacer />
                        <v-btn text @click="dialogDeleteCompartment=false">CANCELAR</v-btn>
                        <v-btn color="primary" text @click="deleteItemCompartmentConfirm()">OK</v-btn>
                        <v-spacer />
                      </v-card-actions>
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
                </template>
                <!-- *** BOTONES DE ACCIÓN TABLA COMPARTIMENTOS -->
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
                        @click="editItemCompartment(item)"
                    >
                      mdi-pencil
                    </v-icon>
                    <v-icon
                        small
                        @click="deleteCompartmentItem(item)"
                    >
                      mdi-delete
                    </v-icon>
                  </template>
                </v-data-table>
            </v-card>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="save" :loading="loadingData">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogUnitOperation" max-width="900">
      <v-card>
        <v-data-table
            :items="listUnitOperation"
            :headers="headerUnitOperation"
            :loading="loadingUnitOperation"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>OPERACIONES DE LA UNIDAD DE TRANSPORTE</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-dialog
                  v-model="dialogLinkOperation"
                  max-width="600px"
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                      color="primary"
                      dark
                      class="mb-2"
                      v-bind="attrs"
                      v-on="on"
                      @click="modeEditOperationUnit=false"
                  >
                    Nuevas Operaciones a la unidad de transporte
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleOperationUnit }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-container>
                      <v-form ref="formAddUnitOperation" v-model="valid2" lazy-validation @submit.prevent>
                        <v-combobox
                            v-if="!modeEditOperationUnit"
                            v-model="operationAddUnit"
                            :items="operationsEdit"
                            label="OPERACIÓN"
                            return-object
                            item-text="name"
                            multiple
                            required="true"
                            :rules="rule"
                            item-value="pk"
                            class="mt-3 mx-3"
                            dense
                            outlined
                        />
                        <v-text-field
                            v-else
                            v-model="operationAddUnit"
                            class="mt-3 mx-3"
                            disabled
                            dense
                            outlined
                        >
                        </v-text-field>
                        <v-row v-if="modeEditOperationUnit" class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="activeOperation"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeAddUnitOperation()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="addUnit2Operation()"
                    >
                      Guardar
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-toolbar>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-icon
                small
                class="mr-2"
                @click="editItem(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-btn text @click="dialogUnitOperation = false">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialog"
        fullscreen
        hide-overlay
        transition="dialog-bottom-transition"
    >
      <v-card>
        <v-toolbar
            dark
            color="primary"
        >
          <v-btn
              icon
              dark
              @click="dialog = false"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
          <v-toolbar-title>GESTIÓN DOCUMENTAL: </v-toolbar-title>
          <v-spacer></v-spacer>
        </v-toolbar>
        <managment-docs
          :title-table="'REGISTRO OSINERGMIN'"
          :list-register="listRegisterOsiner"
          :loading-register="loadingRegisterOsiner"
          :save="saveRegisterOsinergmin"
          :delete-a-p-i="deleteAPIOsinergmin"
          :id-parent="dataItem.id"
          @NotificationWarning="notifyShow"
        />
        <managment-docs
            :title-table="'PRUEBA HERMETICIDAD'"
            :list-register="listRegisterTightness"
            :loading-register="loadingRegisterTightness"
            :save="saveRegisterTightness"
            :delete-a-p-i="deleteAPITightness"
            :id-parent="dataItem.id"
            @NotificationWarning="notifyShow"
        />
        <managment-docs
            :title-table="'LIMPIEZA INTERNA'"
            :list-register="listRegisterInternalCleaning"
            :loading-register="loadingRegisterInternalCleaning"
            :save="saveRegisterInternalCleaning"
            :delete-a-p-i="deleteAPIInternalCleaning"
            :id-parent="dataItem.id"
            @NotificationWarning="notifyShow"
        />
        <managment-docs
            :title-table="'INSPECCIÓN INTERNA'"
            :list-register="listRegisterInternalInspeccion"
            :loading-register="loadingRegisterInternalInspeccion"
            :save="saveRegisterInternalInspeccion"
            :delete-a-p-i="deleteAPIInternalInspeccion"
            :id-parent="dataItem.id"
            @NotificationWarning="notifyShow"
        />
        <ensurance-docs
            :title-table="'SOAT'"
            :items-insurance="insuranceCompanies"
            :list-register="listRegisterSOAT"
            :loading-register="loadingRegisterSOAT"
            :save="saveRegisterSOAT"
            :delete-a-p-i="deleteAPISOAT"
            :id-parent="dataItem.id"
            @NotificationWarning="notifyShow"
        />
        <ensurance-docs
            :title-table="'SEGURO VEHICULAR'"
            :items-insurance="insuranceCompanies"
            :list-register="listRegisterVehicleInsurance"
            :loading-register="loadingRegisterVehicleInsurance"
            :save="saveRegisterVehicleInsurance"
            :delete-a-p-i="deleteAPIVehicleInsurance"
            :id-parent="dataItem.id"
            @NotificationWarning="notifyShow"
        />
        <ensurance-docs
            :title-table="'RESPONSABILIDAD CIVIL'"
            :items-insurance="insuranceCompanies"
            :list-register="listRegisterCivilLiability"
            :loading-register="loadingRegisterCivilLiability"
            :save="saveRegisterCivilLiability"
            :delete-a-p-i="deleteAPICivilLiability"
            :id-parent="dataItem.id"
            @NotificationWarning="notifyShow"
        />
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAddEditCompartiment" max-width="500">
      <v-card>
        <v-card-title>
          <span class="text-h5">{{formTitleCompartiment}}</span>
        </v-card-title>
        <v-card-text>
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
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "../Recipent/headers/FactoryHeader.js";
import TransportUnitRequestModel from "../../models/transport-unit-module/transportUnitRequest";
import {isNullBlankUndefined} from "../../util/reviewData";
import EnsuranceDocs from "../../layouts/data/EnsuranceDocs";
import {mapState} from "vuex";
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const CompanyRepository = RepositoryFactory.get("company");
const OperationRepository = RepositoryFactory.get("operation");
import ManagmentDocsCustom from "../../layouts/data/ManagmentDocsExtraCustom";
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
  name: "CheckList-List",
  components: {
    EnsuranceDocs,
    ManagmentDocsCustom,
    ManagmentDocs: () => import("../../layouts/data/ManagmentDocs.vue"),
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed:{
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modoEdit === false
          ? "AGREGAR UNIDAD DE TRANSPORTE"
          : "EDITAR UNIDAD DE TRANSPORTE ";
    },
    formTitleOperationUnit() {
      return this.modeEditOperationUnit === false
          ? "AGREGAR OPERACIONES A LA UNIDAD"
          : "EDITAR ENLACE A OPERACION";
    },
    formTitleCompartiment() {
      return this.editedIndex === -1
          ? "AGREGAR COMPARTIMIENTO"
          : "EDITAR COMPARTIMIENTO - (" + this.dataItemCompartiment.name+")";
    }
  },
  data: () => ({
    page: {
      title: "Unidades-de-Transporte-GD",
    },
    searchCompany: '',
    searchCistern: '',
    rule: [(v) => !!v || "Este campo es requerido"],
    headersTable: FactoryHeader.get("unidades"),
    dataTable: [],
    dialogLinkOperation: false,
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    btnsRight: [],
    headersCompartiment: FactoryHeader.get("compartiment"),
    compartimentsList: [],
    loadingCompartiments: false,
    editedIndex: -1,
    // *** AFORO ***
    dialogAforo: false,
    loadingAforo: false,
    listAforo: [],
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
    detailsListRegister: [],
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
    loadingDetailListRegister: false,
    // *** CUBE ***
    dialogCube: false,
    listCube: [],
    loadingCube: false,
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
    dialogDeleteCompartment: false,
    dataItemCompartiment: { // Compartimentos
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
    cisternDataItem: { //cisterna dataItem
      pk: "",
      name: "",
      company_id:"",
      company: "",
      is_active: true,
    },
    cisternDataItemDefault: { //cisterna dataItemDefault
      pk:"",
      name: "",
      company_id:"",
      company: "",
      is_active: true,
    },
    ruleNumber: [
      (value) => !!value || "Este campo es requerido",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 || "El número es muy grande",
    ],
    valid: false,
    valid2: false,
    valid4: false,
    modoEdit: false,
    dialogAddEdit: false,
    loadingBtn: false,
    showPagination: false,
    loadingData: false,
    listSelected: [],
    companies: [],
    operations: [],
    operationsEdit: [],
    dataItem: new TransportUnitRequestModel(),
    dataItemDefault: new TransportUnitRequestModel(),
    fieldsFilter: [],
    listTractos: [],
    listCisterns: [],
    nonce: 1,
    menu: false,
    model: [],
    x: 0,
    search: null,
    y: 0,
    activator: null,
    attach: null,
    colors: ['green', 'purple', 'indigo', 'cyan', 'teal', 'orange'],
    editing: null,
    editingIndex: -1,
    operationAddUnit: '',
    loadingCombo: false,
    modeEditOperationUnit: false,
    listLLinkTransportUnitTracto: [],
    listLinkTransportUnitCistern: [],
    dialogUnitOperation: false,
    listUnitOperation: [],
    headerUnitOperation: FactoryHeader.get("unitOperation"),
    activeOperation: false,
    loadingUnitOperation: false,
    idEditActive: '',
    dialog: false,
    listRegisterOsiner: [],
    loadingRegisterOsiner: false,
    listRegisterTightness: [],
    loadingRegisterTightness: false,
    listRegisterInternalCleaning: [],
    loadingRegisterInternalCleaning: false,
    listRegisterInternalInspeccion: [],
    loadingRegisterInternalInspeccion: false,
    insuranceCompanies: [],
    listRegisterSOAT: [],
    loadingRegisterSOAT: false,
    listRegisterVehicleInsurance: [],
    loadingRegisterVehicleInsurance: false,
    listRegisterCivilLiability: [],
    loadingRegisterCivilLiability: false,
    flagOnlyOneOperation: false,
    dialogAddEditCompartiment : false
  }),
  watch: {
    'dataItem.cisterns'(val, prev) {
      if (val.length === prev.length) return
      let dataR = this.dataItem.cisterns
      this.dataItem.cisterns = []
      for (let i = 0; i < dataR.length; i++) {
        if (!isNullBlankUndefined(dataR[i]) && typeof dataR[i] !== 'string') {
          this.dataItem.cisterns.push(dataR[i])
        }
      }
    },
    limitDataTable(){
      this.getData();
    }
  },
  created() {
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "Editar",
        color: "primary",
        action: (params) => {
          this.modoEdit = true;
          this.dialogAddEdit= true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.cisternDataItem = JSON.parse(JSON.stringify(params[0].cisterns[0]));
          if (Array.isArray(this.dataItem.tractos)&&this.dataItem.tractos.length>0) {
            this.dataItem.tractos = this.dataItem.tractos[0];
            this.dataItem.tracto_text = this.dataItem.tractos.name;
            this.getExtraDataCistern(this.dataItem.company)
          }
          this.getCompartments()
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus",
        description: "Agregar",
        color: "primary",
        action: () => {
          this.modoEdit = false;
          this.dialogAddEdit = true;
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-engine",
        description: "Enlazar a Operación",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogUnitOperation = true;
          this.getDataOperationUnit()
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-file-document",
        description: "Gestión documental",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialog = true;
          this.getDataUnitDocuments(this.dataItem.id)
        },
        show: true,
        color: 'blue',
        ruleActivate: (data) => data.length === 1,
      },
    ]
    this.fieldsFilter = [
      {
        type: "combobox",
        label: "OPERACIÓN",
        value: "",
        items: [],
        show: true,
        change: (params) => {
          if (params !== null && params !== undefined) {
            this.getExtraDataByOperationCarrier(params.pk);
          } else {
            this.getExtraDataByOperationCarrier("");
          }
          this.fieldsFilter[1].value = "";
        },
      },
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
      },
      {
        type: "text-field",
        label: "BUSCAR (NOMBRE/EMPRESA/DNI)",
        value: "",
      },
    ];
    this.getData();
    this.getExtraDataCompany();
    this.getExtraDataCompanyInsurance();
    this.getExtraData();
  },
  methods: {
    notifyShow(message){
      this.$emit("NotificationWarning", message)
    },
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.operations = responseOperation.data;
      this.fieldsFilter[0].items = responseOperation.data;
      if (this.fieldsFilter[0].items.length === 1) {
        this.flagOnlyOneOperation = true
        this.fieldsFilter[0].show = false
        this.getExtraDataByOperationCarrier(this.fieldsFilter[0].items[0].pk)
      } else {
        this.getExtraDataByOperationCarrier('')
      }
    },
    getExtraDataByOperationCarrier: async function (operation) {
      this.fieldsFilter[1].loading = true;
      const responseCompaniCarrier =
          await OperationRepository.getCompaniesCarrierbyOperation(operation);
      this.fieldsFilter[1].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[1].items.push({
          pk: responseCompaniCarrier.data[i].carrier.name,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[1].loading = false;
      this.fieldsFilter[1].show = !(this.fieldsFilter[1].items.length === 1 && this.flagOnlyOneOperation);
    },
    getExtraDataTractos: async function () {
      const response = await TransportUnitRepository.tractosLite();
      this.listTractos = response.data
    },
    getExtraDataCistern: async function (company) {
      if (isNullBlankUndefined(company)|| typeof company === 'string'){
        this.listCisterns = []
        return
      }
      this.loadingCombo = true;
      const response = await TransportUnitRepository.cisternsLite(company.pk);
      this.listCisterns = response.data
      /*if (!isNullBlankUndefined(this.dataItem.cisterns)&&
          this.dataItem.cisterns.length>0){
        this.listCisterns = this.listCisterns.concat(this.dataItem.cisterns)
      }*/
      this.loadingCombo = false;
    },
    getExtraDataCompanyInsurance: async function (){
      const response = await CompanyRepository.getInsurance();
      this.insuranceCompanies = []
      for (let i = 0; i< response.data.length; i++) {
        this.insuranceCompanies.push({pk: response.data[i].pk, party: response.data[i].party.name})
      }
    },
    getExtraDataCompany: async function () {
      const response = await CompanyRepository.listCompanies(
          "","","","carrier",""
      );
      this.companies = [];
      let arrayCompany = response.data;
      for (let i = 0; i< arrayCompany.length;i++){
        this.companies.push({
          pk: arrayCompany[i].pk,
          party: arrayCompany[i].party.name
        })
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await TransportUnitRepository.unitsAll(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value,
          this.fieldsFilter[2].value
        );
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (
          let i = 0;
          i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable);
          i++
        ) {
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
    addUnit2Operation: async function () {
      if (isNullBlankUndefined(this.operationAddUnit)){
        this.$emit('NotificationWarning', 'DEBE SELECCIONAR UNA OPERACIÓN')
        return
      }
      try {
        if(!this.modeEditOperationUnit) {
          let dataRequest = [];
          for (let i = 0; i < this.operationAddUnit.length; i++) {
            dataRequest.push(
                {
                  "operation": this.operationAddUnit[i].pk,
                  "transport_unit": this.dataItem.id
                }
            )
          }
          await OperationRepository.postUnitTransportOperation(dataRequest)
        } else {
          await OperationRepository.updatedUnitTransportOperation({is_active: this.activeOperation},
              this.idEditActive)
        }
        this.$emit('NotificationSuccess', '')
        this.getData();
        this.getDataOperationUnit()
        this.closeAddUnitOperation()
        this.$refs.tableUnitTransport.cleanSelected();
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    save: async function () {
      if (this.$refs.formView.validate()) {
        this.loadingData = true;
        try {
          
          // Se guardar las cisternas primero, cisternDataItem es el objeto que se envía al EP
          this.cisternDataItem.company = this.dataItem.company; // Toma el valor del campo compañia y lo asigna a this.cisternDataItem.company
          this.cisternDataItem.company_id = this.dataItem.company.pk;
          this.cisternDataItem.name = this.cisternDataItem.name.toUpperCase();


          // this.dataItem.cisterns.push(this.cisternDataItem); 
          // *** Asigna el modelo de cisterna al array de cisternas para pasarlo como 
          // parámetro en addUnitTransport()

          this.dataItem.company_id = this.dataItem.company.pk;
          let responseTracto = "";
          let cisternResponse = "";

          // if (this.dataItem.cisterns.length===0) {
          //   this.$emit('NotificationWarning', 'SELECCIONE AL MENOS UNA CISTERNA')
          //   return;
          // }

          if (!this.modoEdit) {
            // ### Garduar Cisterna
            if (!isNullBlankUndefined(this.dataItem.cisterns)) {
              const responseCis = await TransportUnitRepository.addCisterns(this.cisternDataItem);
              cisternResponse = responseCis.data
              // this.dataItem.cisterns[0].pk = cisternResponse.pk // cambia en el array de cisterns por la respuesta de addCistens
              this.cisternDataItem.pk = cisternResponse.pk
              this.dataItem.cisterns.push(cisternResponse) // cambia en el array de cisterns por la respuesta de addCistens
            }
            // ### Fin guardar Cisterna

            // ***** VERIFICA QUE LA PLACA DE TRACTOR NO ESTÉ REPETIDA ******
            // http://localhost:8000/transport-units/tracto-plate-check/?plate=TRA-926
            if (!isNullBlankUndefined(this.dataItem.tracto_text)) {
              this.dataItem.tracto_text = this.dataItem.tracto_text.toUpperCase()
              await TransportUnitRepository.checkPlate(this.dataItem.tracto_text,"tracto")
            }

            // ****** SE GUARDA PLACA DE TRACTOR  ******
            // http://localhost:8000/transport-units/tractos/
            if (!isNullBlankUndefined(this.dataItem.tracto_text)) {
              const responseT = await TransportUnitRepository.addTracts({
                "name":this.dataItem.tracto_text,
                "company_id":this.dataItem.company_id,
                "is_active": true
              });
              responseTracto = responseT.data;
              this.dataItem.tractos = responseTracto
            }

            // ***** GUARDA TRACTO, CISTERNA Y COMPAÑIA ******
            // http://localhost:8000/transport-units/transport-units/
            const response = await TransportUnitRepository.addUnitTransport(this.dataItem);

            // **** GUARDA TRACTO A LA OPERACION ******
            // http://localhost:8000/transport-units/transport-unit-tracto/
            if (!isNullBlankUndefined(this.dataItem.tracto_text)) {
              await TransportUnitRepository.addTract2UnitTransport({
                transport_unit: response.data.id,
                tracto: responseTracto.pk
              });
            }

              // **** GUARDA CISTERNA A LA OPERACION ******
            if (!isNullBlankUndefined(this.dataItem.cisterns)&&this.dataItem.cisterns.length>0) {
              for (let i = 0; i < this.dataItem.cisterns.length; i++){
                
                // http://localhost:8000/transport-units/transport-unit-cistern/
                let responseCistern = await TransportUnitRepository.addCistern2UnitTransport({
                  transport_unit: response.data.id,
                  cistern: this.dataItem.cisterns[i].pk
                });

                this.dataItem.id = responseCistern.data.transport_unit
              }
            }
          } else {

            // ACTUALIZAR CISTERNA
            // http://localhost:8000/transport-units/cisterns/all/481/
            await TransportUnitRepository.updateCisterns(this.cisternDataItem.pk, this.cisternDataItem) // ok

            // http://localhost:8000/transport-units/transport-unit-cistern/?transport_unit=439
            const response = await TransportUnitRepository.getCistern2UnitTransport(this.dataItem.id) // ok
            this.listLinkTransportUnitCistern = response.data;

            for (let i = 0; i< this.dataItem.cisterns.length; i++) { //ok
              // http://localhost:8000/transport-units/transport-unit-cistern/
                await TransportUnitRepository.addCistern2UnitTransport({ 
                  transport_unit: this.dataItem.id,
                  cistern: this.dataItem.cisterns[i].pk
                });
            }

            for (let i = 0; i< this.listLinkTransportUnitCistern.length; i++) { //ok
              let in_list = false;  
              for(let j = 0; j< this.dataItem.cisterns.length;j++){
                if (this.listLinkTransportUnitCistern[i].cistern === this.dataItem.cisterns[j].pk){
                  in_list = true;
                  break;
                }
              }
              if (!in_list){
                await TransportUnitRepository.updateCistern2UnitTransport({
                  is_active:false
                },this.listLinkTransportUnitCistern[i].id);
              }
            }
            if (this.dataItem.tracto_text !== this.dataItem.tractos.name){
              if (!isNullBlankUndefined(this.dataItem.tracto_text)) {
                this.dataItem.tracto_text = this.dataItem.tracto_text.toUpperCase()
                await TransportUnitRepository.checkPlate(this.dataItem.tracto_text,"tracto")
              }
            }

            if (!isNullBlankUndefined(this.dataItem.tractos)) {
              // http://localhost:8000/transport-units/tractos/all/474/
              await TransportUnitRepository.updateTractos(this.dataItem.tractos.pk, {
                name: this.dataItem.tracto_text,
                company_id: this.dataItem.company_id,
              })
            }
            // http://localhost:8000/transport-units/transport-units/449/
            await TransportUnitRepository.updateUnitTransport(this.dataItem.id, {
              company_id: this.dataItem.company_id,
            })
          }
          this.$emit('NotificationSuccess', '')
          // Añadido
          if (this.modoEdit){
            this.close();
          } else {
            this.modoEdit = true;
            this.getCompartments()
          }
          
          this.$refs.tableUnitTransport.cleanSelected();
          this.getData();
        } catch (error) {
          try {
            if (!isNullBlankUndefined(error.response.data)&&!isNullBlankUndefined(error.response.data.message)){
              if (error.response.data.message === "Invalid plate format"){
              this.$emit('NotificationError', "INGRESE FORMATO CORRECTO DE PLACA")
              }else if (error.response.data.message == "Exists, do not proceed"){
                this.$emit('NotificationError', "PLACA DE TRACTO  YA EXISTE")
              }else {
              this.$emit('NotificationError', error.response.data.message)
            }
            } else if (error.response.data.code === 1) {
              this.$emit('NotificationError', error.response.data.message)
            } else {
              if (error.response.data.name[0] == "Cistern with this Plate already exists."){
                this.$emit('NotificationError', "PLACA DE CISTERNA  YA EXISTE")
              }else if (error.response.data.name[0] == "Exists, do not proceed"){
                this.$emit('NotificationError', "PLACA DE TRACTO  YA EXISTE")
                }else {
                this.$emit('NotificationError', '')
              }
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
    getDataOperationUnit: async function () {
      this.loadingUnitOperation = true;
      const response = await OperationRepository.getListOperationsUnit('', this.dataItem.id)
      this.listUnitOperation = response.data
      this.loadingUnitOperation = false;
      this.operationsEdit = this.operations.filter((item)=>{
        let in_array = false;
        for (let i = 0; i<this.listUnitOperation.length; i++){
          if (item.name === this.listUnitOperation[i].operation.name){
            in_array = true;
            break;
          }
        }
        return !in_array;
      })
    },
    closeAddUnitOperation () {
      this.dialogLinkOperation = false
      this.$nextTick(() => {
        if (this.$refs.formAddUnitOperation !== null && this.$refs.formAddUnitOperation !== undefined) this.$refs.formAddUnitOperation.reset()
        this.operationAddUnit = '';
      })
    },
    editItem(item){
      this.modeEditOperationUnit = true;
      this.dialogLinkOperation = true;
      this.idEditActive = item.pk
      this.operationAddUnit = item.operation.name
      this.activeOperation = item.is_active
    },
    getDataUnitDocuments(id){
      this.getOsinergminRecords(id);
      this.getInternalCleaningRecords(id);
      this.getTightnessRecords(id);
      this.getInternalInspeccionRecords(id);
      this.getSOATRecords(id);
      this.getCivilLiabilityRecords(id);
      this.getVehicleInsuranceRecords(id);
    },
    getOsinergminRecords: async function (id) {
      this.loadingRegisterOsiner = true;
      const response = await TransportUnitRepository.getRegisterOsinergmin(id);
      this.listRegisterOsiner = response.data
      this.loadingRegisterOsiner = false;
    },
    saveRegisterOsinergmin: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterOsinergmin(data);
        } else {
          await TransportUnitRepository.updateRegisterOsinergmin(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getOsinergminRecords(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPIOsinergmin: async function (id) {
      try {
        await TransportUnitRepository.deleteRegisterOsinergmin(id);
        this.getOsinergminRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    getTightnessRecords: async function (id) {
      this.loadingRegisterTightness = true;
      const response = await TransportUnitRepository.getRegisterTightness(id);
      this.listRegisterTightness = response.data
      this.loadingRegisterTightness = false;
    },
    saveRegisterTightness: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterTightness(data);
        } else {
          await TransportUnitRepository.updateRegisterTightness(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getTightnessRecords(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPITightness: async function (id) {
      try {
        await TransportUnitRepository.deleteRegisterTightness(id);
        this.getTightnessRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    getInternalCleaningRecords: async function (id) {
      this.loadingRegisterInternalCleaning = true;
      const response = await TransportUnitRepository.getRegisterInternalCleaning(id);
      this.listRegisterInternalCleaning = response.data
      this.loadingRegisterInternalCleaning = false;
    },
    saveRegisterInternalCleaning: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterInternalCleaning(data);
        } else {
          await TransportUnitRepository.updateRegisterInternalCleaning(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getInternalCleaningRecords(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPIInternalCleaning: async function (id) {
      try {
        await TransportUnitRepository.deleteRegisterInternalCleaning(id);
        this.getInternalCleaningRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    getInternalInspeccionRecords: async function (id) {
      this.loadingRegisterInternalInspeccion = true;
      const response = await TransportUnitRepository.getRegisterInternalInspection(id);
      this.listRegisterInternalInspeccion = response.data
      this.loadingRegisterInternalInspeccion = false;
    },
    saveRegisterInternalInspeccion: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterInternalInspection(data);
        } else {
          await TransportUnitRepository.updateRegisterInternalInspection(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getInternalInspeccionRecords(this.dataItem.id);
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPIInternalInspeccion: async function (id) {
      try {
        await TransportUnitRepository.deleteRegisterInternalInspection(id);
        this.getInternalInspeccionRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    getSOATRecords: async function (id) {
      this.loadingRegisterSOAT = true;
      const response = await TransportUnitRepository.getRegisterSOAT(id);
      this.listRegisterSOAT = response.data
      this.loadingRegisterSOAT = false;
    },
    saveRegisterSOAT: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterSOAT(data);
        } else {
          await TransportUnitRepository.updateSOAT(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getSOATRecords(this.dataItem.id);
        this.getExtraDataCompanyInsurance();
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPISOAT: async function (id) {
      try {
        await TransportUnitRepository.deleteSOAT(id);
        this.getSOATRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    getVehicleInsuranceRecords: async function (id) {
      this.loadingRegisterVehicleInsurance = true;
      const response = await TransportUnitRepository.getRegisterVehicleEnsurance(id);
      this.listRegisterVehicleInsurance = response.data
      this.loadingRegisterVehicleInsurance = false;
    },
    saveRegisterVehicleInsurance: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterVehicleEnsurance(data);
        } else {
          await TransportUnitRepository.updateVehicleEnsurance(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getVehicleInsuranceRecords(this.dataItem.id);
        this.getExtraDataCompanyInsurance();
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPIVehicleInsurance: async function (id) {
      try {
        await TransportUnitRepository.deleteVehicleEnsurance(id);
        this.getVehicleInsuranceRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    getCivilLiabilityRecords: async function (id) {
      this.loadingRegisterCivilLiability = true;
      const response = await TransportUnitRepository.getRegisterCivilLiability(id);
      this.listRegisterCivilLiability = response.data
      this.loadingRegisterCivilLiability = false;
    },
    saveRegisterCivilLiability: async function (data, modeEditRegisterDoc, id) {
      try {
        if (!modeEditRegisterDoc) {
          await TransportUnitRepository.addRegisterCivilLiability(data);
        } else {
          await TransportUnitRepository.updateCivilLiability(data,id)
        }
        this.$emit('NotificationSuccess', '')
        this.getCivilLiabilityRecords(this.dataItem.id);
        this.getExtraDataCompanyInsurance();
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    deleteAPICivilLiability: async function (id) {
      try {
        await TransportUnitRepository.deleteCivilLiability(id);
        this.getCivilLiabilityRecords(this.dataItem.id)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    opendialogCompartiment () {
      this.dialogAddEditCompartiment = true
      // this.dialogAddEdit = false
    },
    closeCompartiment () {
        this.dialogAddEditCompartiment = false
        this.$nextTick(() => {
          this.dataItemCompartiment = Object.assign({}, this.dataItemCompartimentDefault)
          this.editedIndex = -1
        })
      },
    saveCompartiment: async function () {
      if (this.$refs.formViewCompartiment.validate()) {
        try {
          this.dataItemCompartiment.cistern = this.cisternDataItem.pk;
          if (this.editedIndex > -1) {
            await TransportUnitRepository.updateCompartimients(this.dataItemCompartiment, this.dataItemCompartiment.pk)
            Object.assign(this.compartimentsList[this.editedIndex], this.dataItemCompartiment)
            this.$emit('NotificationSuccess', '')
          } else {
            // ********* CREA NUEVO COMPARTIMENTO ************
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
    getCompartments: async function () {
      this.loadingCompartiments = true;
      const response = await TransportUnitRepository.getCompartiments(this.cisternDataItem.pk, true)
      this.compartimentsList = response.data;
      this.loadingCompartiments = false;
    },
    editItemCompartment (item) {
      this.editedIndex = this.compartimentsList.indexOf(item)
      this.dataItemCompartiment = Object.assign({}, item)
      this.dialogAddEditCompartiment = true
    },
    deleteCompartmentItem (item) {
      this.editedIndex = this.compartimentsList.indexOf(item)
      this.dataItemCompartiment = Object.assign({}, item)
      this.dialogDeleteCompartment = true
    },
    deleteItemCompartmentConfirm : async function () {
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
      this.dialogDeleteCompartment = false
      this.$nextTick(() => {
        this.dataItemCompartiment = Object.assign({}, this.dataItemCompartimentDefault)
        this.editedIndex = -1
      })
    },
    // ******* CUBE *******
    cube: async function (item) {
      /**
        Se está utilizando Object.assign() para copiar las propiedades del objeto item en un nuevo objeto vacío {} y asignarlo al atributo dataItemCompartiment.

        El uso de {} como primer argumento de Object.assign() crea un nuevo objeto vacío, que se utiliza como objeto de destino. Luego, Object.assign() copia las propiedades enumerables de item en el objeto de destino vacío, y finalmente, el objeto de destino se asigna al atributo dataItemCompartiment.
       */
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
    deleteCube: async function (id) {
      try {
        await TransportUnitRepository.deleteCube(id);
        this.getCube(this.dataItemCompartiment.pk)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    // ******* AFORO *******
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
    deleteAforo: async function (id) {
      try {
        await TransportUnitRepository.deleteAforo(id);
        this.getAforo(this.dataItemCompartiment.pk)
        this.$emit("NotificationSuccess","");
      } catch (error) {
        this.$emit("NotificationError","");
      }
    },
    
  },
};
</script>
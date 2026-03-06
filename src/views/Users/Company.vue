<template>
  <div>
    <table-view-layout
      ref="tableCompanyList"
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
      :show-expand-row="false"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-pagination="showPagination"
      :title-page="'EMPRESAS'"
      :item-key-table="'pk'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog
      v-model="dialogAddCompany" max-width="700"
    >
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="close()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-subtitle class="mt-5 mx-12">Datos de la empresa</v-card-subtitle>
        <v-form ref="formCompany" v-model="valid" lazy-validation @submit.prevent>
          <v-row class="mx-12">            
              <v-text-field
                  maxlength="100"
                  v-model="dataItem.party.name"
                  required="true"
                  :rules="rule"
                  dense
                  label="NOMBRE"
                  class="mx-3"
                  outlined
              />
              <v-select
                  v-model="dataItem.company_identifier.identifier"
                  :items="identifierList"
                  item-text="code"
                  item-value="id"
                  required="true"
                  return-object
                  :rules="rule"
                  label="DOCUMENTO DE IDENTIFICACIÓN"
                  class="mx-3"
                  dense
                  outlined
              />
              <v-text-field
                  v-model="dataItem.company_identifier.identifier_number"
                  :rules="returnRule"
                  required="true"
                  label="NÚMERO DE DOCUMENTO"
                  class="mx-3"
                  dense
                  outlined
              />
              <v-text-field
                  v-model="dataItem.business_name"
                  required="false"
                  label="RAZÓN SOCIAL"
                  class="mx-3"
                  dense
                  outlined
              />
              <v-text-field
                  v-model="dataItem.business_sector"
                  required="false"
                  label="SECTOR COMERCIAL"
                  class="mx-3"
                  dense
                  outlined
              />
          </v-row>
          <v-row class="mx-12">
              <v-file-input
                  v-if="dataItem.change_picture"
                  v-model="dataItem.party.picture"
                  :rules="ruleImage"
                  required="false"
                  label="LOGO"
                  accept="image/png, image/jpeg, image/jpg"
                  class="mx-3"
                  dense
                  outlined
              />
          </v-row>
          <v-row class="d-flex flex-row-reverse mr-15">
            <a
                v-if="
                      dataItem.party.picture_path !== '' &&
                      dataItem.party.picture_path !== undefined &&
                      dataItem.party.picture_path !== null &&
                      modeEdit
                    "
                :href="getMediaFile(dataItem.party.picture_path)"
                target="_blank"
            >
              <v-icon class="mx-4">mdi-file-image</v-icon>
              LOGO ACTUAL
            </a>
          </v-row>
          <v-row class="d-flex flex-row-reverse mr-12">
            <v-switch
                v-if="modeEdit"
                v-model="dataItem.change_picture"
                label="ACTUALIZAR LOGO"
                class="mx-3"
                dense
            />
          </v-row>
          <v-row class="mx-15 d-flex flex-row-reverse">
            <v-radio-group v-model="radioGroup" row>
              <v-radio
                  value="customer"
                  class="mx-3"
                  label="TIPO CLIENTE"
                  color="primary"
              />
              <v-radio
                  value="carrier"
                  class="mx-3"
                  label="TIPO TRANSPORTE"
                  color="primary"
                  hide-details
              />
              <v-radio
                  value="service_provider"
                  class="mx-3"
                  label="PROVEDORA DE SERVICIOS"
                  color="primary"
                  hide-details
              />
            </v-radio-group>
          </v-row>
        </v-form>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="save()" color="primary">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogShowOperation" max-width="600">
      <v-card
          class="mx-auto"
          tile
      >
        <v-list rounded>
          <v-subheader>OPERACIONES DE LA EMPRESA CLIENTE</v-subheader>
          <v-list-item-group
              color="primary"
          >
            <v-list-item
                v-for="(item, i) in listOperationCompany"
                :key="i"
            >
              <v-list-item-content v-if="item!==undefined">
                <v-list-item-title v-text="item.name"></v-list-item-title>
              </v-list-item-content>
            </v-list-item>
          </v-list-item-group>
        </v-list>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogShowCompanyUnit" max-width="600">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogShowCompanyUnit = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-card>
        <v-data-table
            :items="listCompanyUnit"
            :headers="headersCompanyUnit"
            :loading="loadingCompanyUnit"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>DEPENDENCIAS</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-dialog
                  v-model="dialogCompanyUnit"
                  max-width="500px"
                  persistent
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                      color="primary"
                      dark
                      @click="modeEditCompanyUnit = false"
                      :disabled="loadingCompanyUnit"
                      class="mb-2"
                      v-bind="attrs"
                      v-on="on"
                  >
                    AGREGAR
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">AGREGAR UNIDAD A EMPRESA</span>
                  </v-card-title>
                  <v-card-text>
                    <v-container>
                      <v-form ref="formCompanyUnit" v-model="valid4" lazy-validation @submit.prevent>
                        <v-row>
                          <v-col
                              cols="12"
                              sm="12"
                              md="12"
                          >
                            <v-text-field
                              v-model="dataItemCompanyUnit.name"
                              required="true"
                              :rules="rule"
                              dense
                              maxlength="100"
                              label="NOMBRE"
                              class="mx-3"
                              outlined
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
                        @click="closeCompanyUnit()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveCompanyUnit()"
                    >
                      Guardar
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
              <v-dialog
                  v-model="dialogDeleteCompanyUnit"
                  max-width="500px"
                  persistent
              >
                <v-card class="pt-10">
                  <v-card-text class="text-center">
                    <v-spacer />
                    ¿Está seguro que desea eliminar la unidad {{ dataItemCompanyUnit.name }}?
                  </v-card-text>
                  <v-card-actions class="justify-center">
                    <v-btn
                        text
                        @click="closeCompanyUnit()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="removeCompanyUnit()"
                    >
                      Eliminar
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-toolbar>
          </template>
          <template v-slot:[`item.actions`]="{ item }">
            <v-icon
                small
                class="mr-2"
                @click="editItemCompanyUnit(item)"
            >
              mdi-pencil
            </v-icon>
            <v-icon
                small
                class="mr-2"
                @click="deleteItemCompanyUnit(item)"
            >
              mdi-trash-can
            </v-icon>
          </template>
        </v-data-table>
        <!--v-container>
          <v-row>
            <v-col
              cols="12"
            >
            <v-text-field
                :append-icon="mdi-pencil"
                placeholder="NOMBRE"
                filled
                rounded
                dense
              ></v-text-field>
            </v-col>
          </v-row>
        </v-container-->
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogCRUDOperation" max-width="700">
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogCRUDOperation = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-card>
        <v-data-table
            :items="listOperationCompany"
            :headers="headersOperationCompany"
            :loading="loadingOperationCompany"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>OPERACIONES DE EMPRESA</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-dialog
                  v-model="dialogAddEditOperationCompany"
                  max-width="500px"
                  persistent
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                      color="primary"
                      dark
                      @click="getFormatOperation"
                      :disabled="loadingOperationCompany"
                      class="mb-2"
                      v-bind="attrs"
                      v-on="on"
                  >
                    NUEVA OPERACIÓN
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleCRUDOperationCompany }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-container>
                      <v-form ref="formViewOperationCompany" v-model="valid4" lazy-validation @submit.prevent>
                        <v-row>
                          <v-col
                              cols="12"
                              sm="12"
                              md="12"
                          >
                            <v-combobox
                                v-model="dataItemOperationCompany.operation"
                                :items="operationsForm"
                                label="OPERACIÓN"
                                required="true"
                                return-object
                                item-value="pk"
                                :disabled="modeEditOperationCompany"
                                item-text="name"
                                outlined
                                dense
                                :rules="rule"
                                @change="getCompanyOperation(dataItemOperationCompany.operation)"
                            />
                            <v-switch
                                v-model="with_outsourcer"
                                v-if="typeCompany==='carrier'"
                                label="SUBCONTRATO?"
                                color="primary"
                                class="mt-0 mb-5"
                                :loading="loadingOperationCompany"
                                hide-details
                                :disabled="dataItemOperationCompany.operation===null
                                ||dataItemOperationCompany.operation===undefined||
                                dataItemOperationCompany.operation===''||loadingOperationCompany"
                            />
                            <v-combobox
                                v-if="with_outsourcer"
                                v-model="dataItemOperationCompany.outsourcer"
                                :items="carrierSubcontract"
                                label="SUBCONTRATACIÓN CON"
                                required="true"
                                return-object
                                item-value="pk"
                                item-text="name"
                                :loading="loadingOperationCompany"
                                outlined
                                dense
                                :rules="rule"
                            />
                            <v-checkbox
                                v-if="typeCompany==='carrier'"
                                v-model="dataItemOperationCompany.homologated"
                                label="HOMOLOGADA?"
                                color="primary"
                                hide-details
                            />
                            <v-checkbox
                              v-model="dataItemOperationCompany.is_active"
                              label="ESTADO"
                              color="primary"
                              hide-details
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
                        @click="closeOperationCompany()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveOperationCompany()"
                    >
                      Guardar
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-toolbar>
          </template>
          <template v-slot:[`item.actions`]="{ item }">
            <v-icon
                small
                class="mr-2"
                @click="editItem(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.outsourcer`]="{ item }">
            <span v-if="item.outsourcer !== null">
              {{ item.outsourcer.name }}
            </span>
            <span v-else>
              -
            </span>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
          <template v-slot:[`item.homologated`]="{ item }">
            <v-icon v-if="item.homologated === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogProductFreight" max-width="800" persistent>
      <v-toolbar dark color="primary">
        <v-spacer />
        <v-btn icon dark @click="dialogProductFreight = false">
          <v-icon>mdi-close</v-icon>
        </v-btn>
      </v-toolbar>
      <v-card class="pt-4">
        <v-card-text>
          <v-data-table
            :items="listProductFreight"
            :loading="loadingFreight"
            :headers="headerProductFreight"
            dense
            :search="searchFreight"
            class="elevation-0"
            :item-class="itemRowBackground"
          >
            <template v-slot:top>
              <v-toolbar flat>
                <v-toolbar-title>FLETES</v-toolbar-title>
                <v-divider
                    class="mx-4"
                    inset
                    vertical
                />
                <v-spacer/>
                <v-text-field
                    v-model="searchFreight"
                    append-icon="mdi-magnify"
                    label="BUSCAR"
                    class="mx-2"
                    single-line
                    hide-details
                />
                <v-dialog
                    v-model="dialogNewFreight"
                    max-width="500px"
                    persistent
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-btn
                        color="primary"
                        dark
                        class="mb-2"
                        v-bind="attrs"
                        v-on="on"
                        @click="modeEditFreight = false"
                    >
                      AGREGAR
                    </v-btn>
                  </template>
                  <v-card>
                    <v-card-title>
                      <span class="text-h5">{{ formTitleMINICRUD }}</span>
                    </v-card-title>
                    <v-card-text>
                      <v-container>
                        <v-form ref="formProductFreight" v-model="validMINICRUD" lazy-validation @submit.prevent>
                          <v-row>
                            <v-select
                                v-model="dataItemProductFreight.operation"
                                label="OPERACIÓN"
                                required="true"
                                return-object
                                outlined
                                :items="listOperationCompany"
                                item-value="pk"
                                item-text="operation.name"
                                dense
                                :rules="rule"
                                @change="changeOperation(dataItemProductFreight.operation)"
                            />
                            <v-select
                                v-model="dataItemProductFreight.route"
                                label="RUTA"
                                required="true"
                                return-object
                                :loading="loadingRoute"
                                :disabled="dataItemProductFreight.operation === ''||loadingRoute"
                                outlined
                                :items="listOperationRute"
                                item-value="pk"
                                item-text="name"
                                dense
                                :rules="rule"
                            />
                            <v-select
                                v-model="dataItemProductFreight.product"
                                label="PRODUCTO"
                                required="true"
                                :items="products"
                                return-object
                                outlined
                                item-value="pk"
                                item-text="name"
                                dense
                                :rules="rule"
                            />
                            <v-text-field
                                v-model="dataItemProductFreight.freight_price"
                                label="PRECIO"
                                required="true"
                                outlined
                                dense
                                type="number"
                                :rules="ruleNumber"
                            />
                            <v-menu
                                v-model="menu2"
                                :close-on-content-click="false"
                                transition="scale-transition"
                                offset-y
                                max-width="290px"
                                min-width="auto"
                            >
                              <template v-slot:activator="{ on, attrs }">
                                <v-text-field
                                    label="INICIO DE VIGENCIA"
                                    clearable
                                    persistent-hint
                                    outlined
                                    v-model="dataItemProductFreight.date_start"
                                    required="true"
                                    :rules="rule"
                                    dense
                                    :disabled="dataItemProductFreight.operation === undefined
                                      || dataItemProductFreight.operation === ''"
                                    readonly
                                    v-bind="attrs"
                                    v-on="on"
                                />
                              </template>
                              <!--:min="new Date().toISOString().substr(0, 10)"-->
                              <v-date-picker
                                  no-title
                                  v-model="dataItemProductFreight.date_start"
                                  color="primary"
                              >
                                <v-spacer />
                                <v-btn text @click="menu2 = false"> CANCELAR </v-btn>
                                <v-btn text @click="menu2 = false"> OK </v-btn>
                              </v-date-picker>
                            </v-menu>
                            <v-menu
                                v-model="menu"
                                :close-on-content-click="false"
                                transition="scale-transition"
                                offset-y
                                max-width="290px"
                                min-width="auto"
                            >
                              <template v-slot:activator="{ on, attrs }">
                                <v-text-field
                                    label="FIN DE VIGENCIA"
                                    clearable
                                    persistent-hint
                                    outlined
                                    v-model="dataItemProductFreight.date_end"
                                    required="true"
                                    :rules="rule"
                                    :disabled="dataItemProductFreight.date_start === undefined
                                      || dataItemProductFreight.date_start === ''"
                                    dense
                                    readonly
                                    v-bind="attrs"
                                    v-on="on"
                                />
                              </template>
                              <v-date-picker
                                  no-title
                                  :min="dataItemProductFreight.date_start"
                                  v-model="dataItemProductFreight.date_end"
                                  color="primary"
                              >
                                <v-spacer />
                                <v-btn text @click="menu = false"> Cancelar </v-btn>
                                <v-btn text @click="menu = false"> OK </v-btn>
                              </v-date-picker>
                            </v-menu>
                          </v-row>
                        </v-form>
                      </v-container>
                    </v-card-text>
                    <v-card-actions>
                      <v-spacer />
                      <v-btn
                          text
                          @click="closeFreight()"
                      >
                        CANCELAR
                      </v-btn>
                      <v-btn
                          color="primary"
                          text
                          @click="saveFreight()"
                      >
                        GUARDAR
                      </v-btn>
                    </v-card-actions>
                  </v-card>
                </v-dialog>
              </v-toolbar>
            </template>
            <template v-slot:item.actions="{ item }">
              <v-icon
                  :disabled="activeRows(item)"
                  small
                  class="mr-2"
                  @click="editItemFreight(item)"
              >
                mdi-pencil
              </v-icon>
            </template>
          </v-data-table>
        </v-card-text>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import CompanyRequestModel from "../../models/documentary-module/companyRequest.js";
import { isNullBlankUndefined, isObject } from "../../util/reviewData";
import {mapState} from "vuex";
// import {isObject} from "../../util/reviewData";
const CompanyRepository = RepositoryFactory.get("company");
const PartyRepository = RepositoryFactory.get("party");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const OperationRepository = RepositoryFactory.get('operation');
const ProductRepository = RepositoryFactory.get("product");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')) {
      next();
    } else {
      next('401');
    }
  },
  name: "Company-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modeEdit === false
        ? "AGREGAR EMPRESA"
        : "EDITAR EMPRESA - (" + this.dataItem.party.name +")";
    },
    formTitleCRUDOperationCompany() {
      return this.modeEditOperationCompany === false
          ? "AGREGAR OPERACION A EMPRESA"
          : "EDITAR OPERACION DE EMPRESA";
    },
    formTitleMINICRUD (){
      return this.modeEditFreight === false
          ? "INGRESAR NUEVO FLETE"
          : "EDITAR REGISTRO DE FLETE";
    },
    returnRule () {
      if (this.dataItem.company_identifier.identifier === undefined) {
        return this.rule
      }
      if (this.dataItem.company_identifier.identifier.code === undefined) {
        return this.rule
      }
      if (this.dataItem.company_identifier.identifier.code === 'DNI') {
        return this.ruleDni
      } else if (this.dataItem.company_identifier.identifier.code === 'RUC') {
        return this.ruleRuc
      } else {
        return this.rule
      }
    },
  },
  data: () => ({
    page: {
      title: "Company",
    },
    selected: [],
    rule: [(v) => !!v || "Este campo es requerido"],
    headersTable: FactoryHeader.get("company"),
    dataTable: [],
    valid4: false,
    dialogCRUDOperation: false,
    operationCompany: '',
    operationCompanyState: true,
    listProductFreight: [],
    listOperationRute: [],
    loadingRoute: false,
    headerProductFreight: FactoryHeader.get("productFreight"),
    dataItemOperationCompany: {
      pk:"",
      carrier_id: "",
      service_provider_id: "",
      operation_id: "",
      outsourcer: "",
      outsourcer_id: null,
      operation: "",
      homologated: false,
      is_active: true,
    },
    dataItemOperationCompanyDefault: {
      pk:"",
      carrier_id: "",
      operation_id: "",
      service_provider_id: "",
      is_active: true,
      outsourcer: "",
      homologated: false,
      outsourcer_id: null,
    },
    dataItemCompanyUnit: {
      pk:"",
      company: "",
      name: "",
    },
    dataItemCompanyUnitDefault: {
      pk:"",
      company: "",
      name: "",
    },
    with_outsourcer: false,
    modeEditOperationCompany: false,
    dialogAddEditOperationCompany: false,
    dialogDelete: false,
    ruleDni: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value && value.length === 8) || "Este campo debe ser de 8 digitos",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
    ],
    ruleRuc: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value && value.length === 11) || "Este campo debe ser de 11 digitos",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => ((value >= 10000000000 && value <= 10999999999) || (value >= 20000000000 && value <= 20999999999)) || "Este campo debe empezar por 10 o 20",
    ],
    ruleImage: [
      value => !value || value.size < 2000000 || 'El logo debe pesar menos de 2 MB!',
    ],
    editedIndex: -1,
    editedIndexProductFreight: -1,
    dataItem: new CompanyRequestModel(),
    dataItemDefault: new CompanyRequestModel(),
    totalDataTable: 0,
    radioGroup: 'carrier',
    offsetDataTable: 0,
    pkItem: '',
    itemsPage: [],
    operations: [],
    operationsForm: [],
    carrierSubcontract: [],
    fieldsFilter: [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
      {
        type: "combobox",
        label: "TIPO DE EMPRESA",
        value: "",
        items: [
          { name: "CLIENTE" , pk: 'customer'},
          { name: "TRANSPORTE" , pk: 'carrier'},
          { name: "PROVEDORA DE SERVICIOS" , pk: 'service_provider'}
        ],
        show: true,
      },
    ],
    btnsRight: [],
    showPagination: false,
    loadingData: false,
    dialogAddCompany: false,
    dialogShowOperation: false,
    dialogShowCompanyUnit: false,
    identifierList:[],
    valid: false,
    loadingBtn: false,
    modeEdit: false,
    listOperationCompany: [],
    headersOperationCompany: FactoryHeader.get('operationCompany'),
    loadingOperationCompany: false,
    listCompanyUnit : [],
    headersCompanyUnit: FactoryHeader.get('companyUnit'),
    loadingCompanyUnit: false,
    dialogCompanyUnit: false,
    dialogDeleteCompanyUnit: false,
    modeEditCompanyUnit: false,
    dialogProductFreight: false,
    searchFreight: '',
    loadingFreight: false,
    dialogNewFreight: false,
    modeEditFreight: false,
    validMINICRUD: false,
    products: [],
    menu: false,
    menu2: false,
    ruleNumber: [
      // (value) => isNull(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 && value >= 0 || "El número no es válido",
    ],
    dataItemProductFreight: {
      pk:"",
      carrier: "",
      operation_id: "",
      route: "",
      route_id: "",
      operation: '',
      product_id: "",
      product: '',
      freight_price: 0.0,
      date_start: "",
      date_end: ""
    },
    dataItemProductFreightDefault: {
      pk:"",
      carrier: "",
      operation_id: "",
      route: "",
      route_id: "",
      operation: '',
      product_id: "",
      product: '',
      freight_price: 0.0,
      date_start: "",
      date_end: ""
    },
    today: new Date().toISOString().substr(0, 10),
    carrierIDForm: -1,
    typeCompany: ''
  }),
  created() {
    this.getData();
    this.getExtraData();
    this.getExtraDataProducts();
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "EDITAR",
        action: (params) => {
          this.modeEdit = true;
          this.dialogAddCompany = true;
          if (params[0].party.identifiers.length > 0) {
            this.dataItem.company_identifier = {
              identifier_number:  "",
              code:  "",
              identifier_id: "",
              identifier: "",
              is_default: true,
              is_active: true
            }
            this.dataItem.company_identifier.code = params[0].party.identifiers[0].identifier.code;
            let aux_list = this.identifierList.filter((item) => {
              return item.code === params[0].party.identifiers[0].identifier.code
            });
            if (aux_list.length > 0) {
              this.dataItem.company_identifier.identifier = aux_list[0];
            }
            this.dataItem.company_identifier.identifier_number = params[0].party.identifiers[0].identifier_number;
          }
          this.dataItem.party.picture = null;
          this.dataItem.party.name = params[0].party.name;
          this.dataItem.party.picture_path = params[0].party.picture_path;
          this.dataItem.carrier = params[0].carrier;
          this.dataItem.customer = params[0].customer;
          this.dataItem.service_provider = params[0].service_provider;
          this.dataItem.business_name = params[0].business_name;
          this.dataItem.business_sector = params[0].business_sector;
          if (this.dataItem.carrier) {
            this.radioGroup = 'carrier';
          } else if (this.dataItem.customer){
            this.radioGroup = 'customer';
          } else if (this.dataItem.service_provider){
            this.radioGroup = 'service_provider';
          }
          this.dataItem.pk = params[0].pk;
        },
        show: true,
        ruleActivate: (data) => data.length === 1 && data[0].name !== 'PETROLEOS DEL PERU PETROPERU SA',
      },
      {
        icon: "mdi-plus",
        description: "AGREGAR",
        action: () => {
          this.dataItem.company_identifier = {
            identifier_number:  "",
            code:  "",
            identifier_id: "",
            identifier: "",
            is_default: true,
            is_active: true
          }
          this.dataItem.party.picture = null;
          this.modeEdit = false;
          this.radioGroup = 'carrier';
          this.dialogAddCompany = true;
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-office-building-outline",
        description: "DEPENDENCIAS",
        action: (params) => {
          this.dataItem.pk = params[0].pk;
          this.listCompanyUnit = params[0].company_unit;
          this.modeEdit = false;
          this.dialogShowCompanyUnit = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-glass-mug",
        description: "OPERACIONES",
        action: (params) => {
          if(params[0].carrier){
            this.typeCompany = 'carrier'
            this.headersOperationCompany = FactoryHeader.get('operationCompany')
          }
          if(params[0].customer){
            this.typeCompany = 'customer'
          }
          if(params[0].service_provider){
            this.typeCompany = 'service_provider'
            this.headersOperationCompany = FactoryHeader.get('operationCompanyService')
          }
          if (params[0].customer){
            this.dialogShowOperation = true;
            this.listOperationCompany = params[0].operation
          } else if (params[0].carrier){
            this.dialogCRUDOperation = true;
            this.dataItemOperationCompany.carrier_id = params[0].pk;
            this.pkItem = params[0].pk;
            this.getOperationCompany(params[0].pk);
          } else if (params[0].service_provider){
            this.dialogCRUDOperation = true;
            this.dataItemOperationCompany.service_provider_id = params[0].pk;
            this.pkItem = params[0].pk;
            this.getOperationCompanyService(params[0].pk);
          }  else {
            this.$emit("NotificationInfo","NO TIENE MARCADO UN TIPO DE EMPRESA")
          }
        },
        show: true,
        ruleActivate: (data) => data.length === 1 && data[0].name !== 'PETROLEOS DEL PERU PETROPERU SA',
      },
      {
        icon: "mdi-stocking",
        description: "FLETE - TRANSPORTE",
        action: (params) => {
          this.dialogProductFreight = true;
          this.getOperationCompany(params[0].pk);
          this.getProductFreight(params[0].pk);
          this.carrierIDForm = params[0].pk
        },
        show: true,
        ruleActivate: (data) => data.length === 1 && data[0].carrier,
      },
    ]
  },
  methods: {
    getExtraData:async function () {
      const response =  await PartyRepository.listIdentifiers();
      this.identifierList = response.data.filter((item)=>{
        return item.code === 'RUC'
      });
      const operationResponse = await OperationRepository.getOperationsList();
      this.operations = operationResponse.data;
    },
    getExtraDataProducts: async function () {
      const response = await ProductRepository.getProducts();
      this.products = response.data;
    },
    getOperationCompany:async function (carrier) {
      this.loadingOperationCompany = true;
      const operationResponse = await OperationRepository.getOperationsCarrier(carrier);
      this.listOperationCompany = operationResponse.data;
      this.loadingOperationCompany = false;
    },
    getOperationCompanyService:async function (carrier) {
      this.loadingOperationCompany = true;
      const operationResponse = await OperationRepository.getAllCompaniesOperationByServiceCompany(carrier);
      this.listOperationCompany = operationResponse.data;
      this.loadingOperationCompany = false;
    },
    getCompanyOperation:async function (operation) {
      if (isNullBlankUndefined(operation)){
        return
      }
      this.dataItemOperationCompany.outsourcer = ''
      this.loadingOperationCompany = true;
      const operationResponse = await OperationRepository.getOperationsCarrier(null,operation.pk);
      this.carrierSubcontract = [];
      for (let i = 0; i < operationResponse.data.length; i++) {
        if (this.pkItem !== operationResponse.data[i].carrier.pk){
          this.carrierSubcontract.push({
            pk: operationResponse.data[i].carrier.pk,
            name: operationResponse.data[i].carrier.name
          })
        }
      }
      this.loadingOperationCompany = false;
    },
    getFormatOperation(){
      this.modeEditOperationCompany = false;
      this.operationsForm = this.operations.filter((item)=>{
        let is_in = false;
        for(let i = 0;i<this.listOperationCompany.length;i++){
          if(!isNullBlankUndefined(item)&&!isNullBlankUndefined(this.listOperationCompany[i].operation)) {
            if (item.name === this.listOperationCompany[i].operation.name) {
              is_in = true;
            }
          }
        }
        return !is_in;
      })
    },
    getProductFreight: async function (carrier) {
      this.loadingFreight = true
      const response = await OperationRepository.getProductFreight(null, carrier, null)
      this.listProductFreight = response.data
      this.loadingFreight = false
    },
    getCompanyUnit: async function (company) {
      this.loadingCompanyUnit = true
      const response = await CompanyRepository.listCompanyUnits(company)
      this.listCompanyUnit = response.data
      this.loadingCompanyUnit = false
    },
    getRouteOperation: async function (operation) {
      this.loadingRoute = true;
      const response = await OperationRepository.getRute(operation);
      this.listOperationRute = response.data;
      this.loadingRoute = false;
      this.dataItemProductFreight.route = '';
    },
    getData: async function () {
      this.loadingData = true;
      try {
        let filterType = ""
        if (!isNullBlankUndefined(this.fieldsFilter[1].value)){
          filterType = this.fieldsFilter[1].value.pk
        }
        const response = await CompanyRepository.listCompanies(
          this.$store.state.limitDataTable, this.offsetDataTable,
          "",   filterType,
          this.fieldsFilter[0].value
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
    getFormData(object) {
      const formData = new FormData();
      Object.keys(object).forEach(key => {
        if (typeof object[key] !== 'object') {
          formData.append(key, object[key])
        }
        else {
          formData.append(key, JSON.stringify(object[key]))
        }
      })
      return formData;
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    close () {
      this.dialogAddCompany = false
      this.$nextTick(() => {
        this.modeEdit = false
        if (this.$refs.formCompany !== null && this.$refs.formCompany !== undefined) this.$refs.formCompany.reset()
          this.dataItem = Object.assign({}, this.dataItemDefault)
          this.with_outsourcer = false;
      })
    },
    save: async function () {
      if (this.$refs.formCompany.validate()) {
        this.loadingData = true;
        try {
          if (this.radioGroup === 'carrier') {
            this.dataItem.customer = false;
            this.dataItem.carrier = true;
            this.dataItem.service_provider = false;
          } else if (this.radioGroup === 'customer') {
            this.dataItem.customer = true;
            this.dataItem.carrier = false;
            this.dataItem.service_provider = false;
          } else if (this.radioGroup === 'service_provider') {
            this.dataItem.customer = false;
            this.dataItem.carrier = false;
            this.dataItem.service_provider = true;
          }
          this.dataItem.company_identifier.identifier_id = this.dataItem.company_identifier.identifier.id
          let dataRequest = JSON.parse(JSON.stringify(this.dataItem));
          delete dataRequest.party.picture
          if (!this.modeEdit) {
            const responsePost = await CompanyRepository.post(dataRequest);
            if(!isNullBlankUndefined(this.dataItem.party.picture)
                &&this.dataItem.change_picture){
              let form_data = new FormData();
              form_data.append("picture", this.dataItem.party.picture);
              await PartyRepository.patchParty(form_data,responsePost.data.pk);
            }
          } else {
            const responsePatch = await CompanyRepository.patch(dataRequest,this.dataItem.pk);
            if(!isNullBlankUndefined(this.dataItem.party.picture)
                &&this.dataItem.change_picture){
              let form_data = new FormData();
              form_data.append("picture", this.dataItem.party.picture);
              await PartyRepository.patchParty(form_data,responsePatch.data.pk);
            }
          }
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableCompanyList.cleanSelected();
          this.getData();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formCompany.validate(true);
      }
    },
    editItem(item) {
      this.with_outsourcer = false;
      this.modeEditOperationCompany = true;
      this.editedIndex = this.listOperationCompany.indexOf(item);
      this.getCompanyOperation(item.operation)
      this.dataItemOperationCompany = Object.assign({}, item);
      if(!isNullBlankUndefined(item.outsourcer_id)){
        this.with_outsourcer = true;
      }
      if(!isNullBlankUndefined(item.outsourcer)){
        this.with_outsourcer = true;
      }
      this.dialogAddEditOperationCompany = true;
    },
    saveOperationCompany: async function (){
      if (this.$refs.formViewOperationCompany.validate()) {
        try {
          if (isObject(this.dataItemOperationCompany.operation)){
            this.dataItemOperationCompany.operation_id = this.dataItemOperationCompany.operation.pk;
          }
          if (this.typeCompany === 'carrier'){
            if(isNullBlankUndefined(this.dataItemOperationCompany.carrier_id)){
              this.dataItemOperationCompany.carrier_id = this.pkItem
            }
            if (!this.with_outsourcer){
              this.dataItemOperationCompany.outsourcer_id = null;
              this.dataItemOperationCompany.outsourcer = '';
            } else {
              this.dataItemOperationCompany.outsourcer_id = this.dataItemOperationCompany.outsourcer.pk
            }
          }
          if (this.typeCompany === 'service_provider'){
            if(isNullBlankUndefined(this.dataItemOperationCompany.service_provider_id)){
              this.dataItemOperationCompany.service_provider_id = this.pkItem
            }
          }
          if (this.editedIndex > -1) {
            if (this.typeCompany === 'carrier') {
              await OperationRepository.updateOperationsCarrier(this.dataItemOperationCompany, this.dataItemOperationCompany.pk)
            } else {
              await OperationRepository.updateOperationsService(this.dataItemOperationCompany, this.dataItemOperationCompany.pk)
            }
            Object.assign(this.listOperationCompany[this.editedIndex], this.dataItemOperationCompany)
            this.$emit('NotificationSuccess', '')
          } else {
            var response
            if (this.typeCompany === 'carrier') {
              response = await OperationRepository.postOperationsCarrier(this.dataItemOperationCompany)
            } else {
              response = await OperationRepository.postOperationsService({
                "service_provider_id": this.dataItemOperationCompany.service_provider_id,
                "operation_id": this.dataItemOperationCompany.operation_id
              })
            }
            this.listOperationCompany.push(response.data)
            this.$emit('NotificationSuccess', '')
          }
          if (!this.with_outsourcer){
            this.dataItemOperationCompany.outsourcer = '';
          }
          this.closeOperationCompany()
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
        this.$refs.formViewOperationCompany.validate(true);
      }
    },
    closeOperationCompany(){
      this.dialogAddEditOperationCompany = false
      this.$nextTick(() => {
        this.dataItemOperationCompany = Object.assign({}, this.dataItemOperationCompanyDefault)
        this.editedIndex = -1;
        this.with_outsourcer = false;
      })
    },
    saveCompanyUnit: async function (){
      if (this.$refs.formCompanyUnit.validate()) {
        this.loadingCompanyUnit = true;
        this.dataItemCompanyUnit.company = this.dataItem.pk;
          if (!this.modeEditCompanyUnit) {
            await CompanyRepository.postCompanyUnit(this.dataItemCompanyUnit);
          } else {
            await CompanyRepository.patchCompanyUnit(this.dataItemCompanyUnit, this.dataItemCompanyUnit.pk)
          }
          this.$emit('NotificationSuccess', '')
          this.closeCompanyUnit();
          this.$refs.tableCompanyList.cleanSelected();
          this.getCompanyUnit(this.dataItem.pk);
          this.loadingCompanyUnit = false;
      } else {
        this.$refs.formCompanyUnit.validate(true);
      }
      this.getData()
    },
    removeCompanyUnit: async function (){
      this.loadingCompanyUnit = true;
      try {
        await CompanyRepository.deleteCompanyUnit(this.dataItemCompanyUnit.pk)
        this.$emit('NotificationSuccess', '')
        this.closeCompanyUnit();
        this.getCompanyUnit(this.dataItem.pk);
        this.getData();
        this.$refs.tableCompanyList.cleanSelected();
      }
      catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      } finally {
        this.loadingFreight = false;
        this.loadingCompanyUnit = false;
      }
    },
    editItemCompanyUnit (item){
      this.editedIndex = this.listCompanyUnit.indexOf(item)
      this.dataItemCompanyUnit = Object.assign({}, item)
      let aux = this.listCompanyUnit.filter((item)=>{
        return item.pk === this.dataItemCompanyUnit.pk;
      })
      if (aux.length>0){
        this.dataItemCompanyUnit = aux[0];
      }
      this.modeEditCompanyUnit = true;
      this.dialogCompanyUnit = true;
    },
    deleteItemCompanyUnit (item){
      this.editedIndex = this.listCompanyUnit.indexOf(item)
      this.dataItemCompanyUnit = Object.assign({}, item)
      let aux = this.listCompanyUnit.filter((item)=>{
        return item.pk === this.dataItemCompanyUnit.pk;
      })
      if (aux.length>0){
        this.dataItemCompanyUnit = aux[0];
      }
      this.dialogDeleteCompanyUnit = true;
    },
    closeCompanyUnit(){
      this.dialogDeleteCompanyUnit = false;
      this.dialogCompanyUnit = false;
      this.dialogAddEditCompanyUnit = false;
      this.$nextTick(() => {
        this.dataItemCompanyUnit = Object.assign({}, this.dataItemCompanyUnitDefault);
      })
      //if (
      //    this.$refs.formCompanyUnit !== null &&
      //    this.$refs.formCompanyUnit !== undefined
      //)
      //this.$refs.formCompanyUnit.reset();
    },
    closeFreight (){
      this.dialogNewFreight = false
      this.$nextTick(() => {
        let aux_carrier = this.dataItemProductFreight.carrier
        this.dataItemProductFreight = Object.assign({}, this.dataItemProductFreightDefault)
        this.dataItemProductFreight.carrier = aux_carrier
      });
      if (
          this.$refs.formProductFreight !== null &&
          this.$refs.formProductFreight !== undefined
      )
        this.$refs.formProductFreight.reset();
    },
    saveFreight: async function (){
      if (this.$refs.formProductFreight.validate()) {
        if (this.dataItemProductFreight.date_end < this.dataItemProductFreight.date_start) {
          this.$emit('NotificationWarning', 'LA FECHA DE FIN NO PUEDE SER MENOR A LA DE INICIO')
          return
        }
        this.loadingFreight = true;
        try {
          this.dataItemProductFreight.operation_id = this.dataItemProductFreight.operation.operation.pk
          this.dataItemProductFreight.product_id = this.dataItemProductFreight.product.id
          this.dataItemProductFreight.route_id = this.dataItemProductFreight.route.pk;
          this.dataItemProductFreight.carrier = this.carrierIDForm
          if (!this.modeEditFreight) {
            await OperationRepository.postProductFreight(this.dataItemProductFreight);
          } else {
            await OperationRepository.updateProductFreight(this.dataItemProductFreight, this.dataItemProductFreight.pk)
          }
          this.$emit('NotificationSuccess', '')
          this.closeFreight();
          this.$refs.tableCompanyList.cleanSelected();
          this.getProductFreight(this.dataItemProductFreight.carrier);
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingFreight = false;
        }
      } else {
        this.$refs.formProductFreight.validate(true);
      }
    },
    editItemFreight (item){
      this.editedIndex = this.listProductFreight.indexOf(item)
      this.dataItemProductFreight = Object.assign({}, item)
      let aux = this.listOperationCompany.filter((item)=>{
        return item.operation.pk === this.dataItemProductFreight.operation.pk;
      })
      if (aux.length>0){
        this.dataItemProductFreight.operation = aux[0];
      }
      this.modeEditFreight = true;
      this.dialogNewFreight = true;
    },
    changeOperation(operationCompany) {
      if (isNullBlankUndefined(operationCompany)){
        return
      }
      let array = this.listProductFreight.filter((item)=>{
        return item.operation.pk === operationCompany.pk
      });
      if (array.length > 0) {
        this.dataItemProductFreight.date_start = array[0].date_end
      }
      this.getRouteOperation(operationCompany.operation.pk);
    },
    itemRowBackground(item) {
      if (!item) return;
      // if (item.date_start <=  this.today && this.today <= item.date_end) return "style-1";
      if (this.today <= item.date_end) return "style-1";
    },
    activeRows(item) {
      // Permite a todos los superusuarios poder modificar los contratos vencidos
      if (AuthorizationRepository.getLocalUser().user.is_superuser) return false;
      if (!item) return true;
      return item.date_end < this.today;
    },
    getMediaFile(url) {
      let _url = url.substring(url.indexOf("media") + 6, url.length)
      return process.env.VUE_APP_MEDIA + _url;
    },
  },
};
</script>
<style>
.style-1 {
  background-color: rgb(200, 238, 183);
}
</style>
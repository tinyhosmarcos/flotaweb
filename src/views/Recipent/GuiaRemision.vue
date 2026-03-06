<template>
  <div>
    <table-view-layout
      ref="tableGuiaRemision"
      :data-table="dataTable"
      :limit-data="$store.state.limitDataTable"
      :total-data="totalDataTable"
      :headers-table="headersTable"
      :fields-filter="fieldsFilter"
      :show-btn-refresh="true"
      :show-btn-filter="true"
      :show-btn-expand="true"
      :show-btn-config="true"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-pagination="showPagination"
      :title-page="'GUÍAS DE REMISIÓN'"
      :item-key-table="'pk'"
      :tabs-filter-list="tabsFilterList"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <modal-action-image
      :dialog="dialogUploadProgram"
      :title-modal="'SUBIR PROGRAMACIÓN'"
      :icon-modal="'mdi-upload'"
      :file-input="fileInput"
      :radio-options="radioOptions"
      :text-action="'SUBIR PROGRAMACIÓN'"
      :show-actions="true"
      @cancel="
        dialogUploadProgram = false;
        fileInput.value = null;
        radioOptions.group = 'comptometer'
      "
      @submit="submitUploadProgram"
    />
    <modal-action-image
      :dialog="dialogRejected"
      :title-modal="'RECHAZAR GUIA DE REMISION'"
      :subtitle-modal="subtitleModalRejected"
      :icon-modal="'mdi-cancel'"
      :text-field="textFieldRejected"
      :text-action="'Rechazar'"
      :show-actions="true"
      @cancel="
        dialogRejected = false;
        textFieldRejected.value = '';
      "
      @submit="submitRejected"
    />
    <modal-action-image
      :dialog="dialogChangeState"
      :title-modal="'CAMBIAR ESTADO'"
      :subtitle-modal="subtitleModalChangeState"
      :icon-modal="'mdi-checkbox-multiple-marked-outline'"
      :selected-field="selectedFieldChangeState"
      :text-action="'Cambiar Estado'"
      :show-actions="true"
      @cancel="
        dialogChangeState = false;
        selectedFieldChangeState.value = '';
      "
      @submit="submitChangeState"
    />
    <modal-action-image
      :dialog="dialogShowImage"
      :title-modal="'SUBIR IMAGEN'"
      :subtitle-modal="subtitleModalShowImage"
      :icon-modal="'mdi-folder-image'"
      :file-input="fileInputShowImage"
      :text-action="'Subir Imagen'"
      :show-actions="true"
      @cancel="
        dialogShowImage = false;
        fileInputShowImage.value = null;
      "
      @submit="submitShowImage"
    />
    <v-dialog v-model="dialogInfo" width="1000px" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="dialogInfo = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-10">
          <v-card-subtitle class="pt-0">
            Datos de la Guia de Remisión
          </v-card-subtitle>
          <v-form
            ref="formGuiaDetail"
            v-model="valid"
            lazy-validation
            @submit.prevent
          >
            <v-row>
                <v-text-field
                  v-model="dataItem.charge_date"
                  label="FECHA DE EMISIÓN"
                  class="mx-3"
                  dense
                  :loading="loadingInfo"
                  outlined
                  readonly
                />
                <v-text-field
                  v-model="dataItem.shipment_company"
                  label="EMPRESA DE TRANSPORTE"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
              <v-text-field
                  v-if="dataItem.subcarrier!==null"
                  v-model="dataItem.subcarrier"
                  label="SUBCONTRATADA"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
              />
                <v-text-field
                  v-model="dataItem.customer_company"
                  label="EMPRESA CLIENTE"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
            </v-row>
            <v-row>
                <v-text-field
                  v-model="dataItem.origin"
                  label="PLANTA DE CARGA"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                  :loading="loadingInfo"
                />
                <v-text-field
                  v-model="dataItem.destination"
                  label="PUNTO DESTINO"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                  :loading="loadingInfo"
                />
            </v-row>
            <v-row>
                <v-select
                    v-model="dataItem.methodology"
                    label="METODOLOGIA"
                    :items="formMethodList"
                    item-text="name"
                    item-value="id"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                    :loading="loadingInfo"
                />
            </v-row>
            <v-row>
                <v-text-field
                  v-model="dataItem.transport_unit.name"
                  label="TRACTO"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                  :loading="loadingInfo"
                />
                <v-text-field
                  v-model="dataItem.transport_unit.cisterns[0].name"
                  label="CISTERNA"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                  :loading="loadingInfo"
                />
                <v-text-field
                  v-model="dataItem.scop"
                  label="SCOP"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
            </v-row>
            <v-row v-if="dataItem.methodology==='weight'">
                <v-text-field
                    v-model="dataItem.api_weight"
                    label="API"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                    :loading="loadingInfo"
                />
                <v-text-field
                    v-model="dataItem.tare_weight"
                    label="TARA"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                    :loading="loadingInfo"
                />
                <v-text-field
                    v-model="dataItem.gross_weight"
                    label="PESO BRUTO"
                    class="mx-3"
                    dense
                    outlined
                    :loading="loadingInfo"
                    readonly
                />
            </v-row>
            <v-row v-if="dataItem.methodology==='weight'">
                <v-text-field
                    v-model="dataItem.net_weight"
                    label="PESO NETO"
                    class="mx-3"
                    dense
                    outlined
                    :loading="loadingInfo"
                    readonly
                />
            </v-row>
            <v-row>
                <v-text-field
                  v-model="dataItem.operation.name"
                  label="OPERACIÓN"
                  class="mx-3"
                  dense
                  :loading="loadingInfo"
                  outlined
                  readonly
                />
                <v-text-field
                  v-model="dataItem.capacity_by_compartiment_total"
                  label="CAPACIDAD"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
                <v-text-field
                  v-model="getVolCharged"
                  label="VOLUMEN CARGADO"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
            </v-row>
            <v-row>
                <v-text-field
                  v-model="getProduct"
                  label="PRODUCTO"
                  class="mx-3"
                  dense
                  :loading="loadingInfo"
                  outlined
                  readonly
                />
                <v-text-field
                  v-model="dataItem.driver.party.name"
                  label="CONDUCTOR"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
                <v-text-field
                  v-model="getIdentifierDriver"
                  label="TIPO DE DOCUMENTO"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
            </v-row>
            <v-row>
                <v-text-field
                  v-model="getIdentifierDriverType"
                  label="NÚMERO DE DOCUMENTO"
                  class="mx-3"
                  dense
                  :loading="loadingInfo"
                  outlined
                  readonly
                />
                <v-text-field
                  v-model="getLicenceDriver"
                  label="NÚMERO DE LICENCIA"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
                <v-text-field
                  v-model="dataItem.get_state"
                  label="ESTADO"
                  class="mx-3"
                  dense
                  outlined
                  :loading="loadingInfo"
                  readonly
                />
            </v-row>
            <v-row>
              <v-text-field
                v-model="dataItem.razon_reject"
                label="RAZÓN DE RECHAZO"
                class="mx-3"
                dense
                outlined
                :loading="loadingInfo"
                readonly
              />
            </v-row>
            <v-card-subtitle class="pt-0"> Datos de auditoría </v-card-subtitle>
            <v-row>
                <v-text-field
                  label="GUÍA CREADA POR"
                  v-model="dataItem.created_by"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="FECHA Y HORA DE CREACIÓN"
                  v-model="dataItem.created"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
            <v-row>
                <v-text-field
                  label="BOLETA EDITADA POR"
                  v-model="dataItem.updated_by"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="FECHA Y HORA DE ÚLTIMA MODIFICACIÓN"
                  v-model="dataItem.updated"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
          </v-form>
        </v-card-text>
      </v-card>
    </v-dialog>
    <v-overlay :value="overlayImage" hover opacity="0.9" style="text-align:center">
        <div class="items_c items_cw" style="margin-bottom: 0.5rem;">
          <span>
            {{ titleImageOverlay }}
          <v-tooltip bottom color="grey darken-4">
            <template v-slot:activator="{ on, attrs }">
              <span
                v-bind="attrs"
                v-on="on"
                class="o-close"
                @click="overlayImage = false"
              >
                <v-icon>mdi-close-circle</v-icon>
              </span>
            </template>
            <span>CERRAR</span>
          </v-tooltip>
        </span>
      </div>
      <v-img
        v-if="showImageOverlay !== ''"
        :src="'data:image;base64,' + showImageOverlay"
        max-width="900"
        max-height="600"
      />
      <span v-if="informationImageOverlay!==null&&informationImageOverlay!==undefined&&informationImageOverlay!==''" style="margin-top:1rem">
        {{ informationImageOverlay }}
      </span>
    </v-overlay>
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
          <v-btn text @click="dialogShowErrros=false; fileInput.value = null">OK</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogGalleryEvidence" persistent scrollable width="unset">
      <v-card>
        <v-card-title>Fotos de Evidencia</v-card-title>
        <v-card-text>
          <v-row v-if="listGallery.length>0">
            <v-img
                contain
                v-for="(picture,index) of listGallery"
                :key="index + 'picture'"
                :src="picture.image"
                max-width="400"
                :title="picture.comment"
            >
            </v-img>
          </v-row>
          <span v-else> - SIN FOTOS - </span>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="dialogGalleryEvidence=false; listGallery=[]">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import { isNullBlankUndefined } from '../../util/reviewData.js';
import ShipMentDocumentModel from "../../models/shipments-module/shipmentDocument.js";
import UserPermissionModel from "../../models/documentary-module/userPermission.js";
import {createURL} from "../../util/helpers";
import {mapState} from "vuex";
var numeral = require("numeral");
const GuiaRemisionRepository = RepositoryFactory.get("guiaRemision");
const OperationRepository = RepositoryFactory.get("operation");
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const ProductRepository = RepositoryFactory.get("product");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.guides-view_guide_web')) {
      next();
    } else {
      next('401');
    }
  },
  name: "CheckList-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return "DETALLE DE LA GUÍA DE REMISIÓN NÚMERO: " + this.dataItem.number;
    },
    getIdentifierDriver(){
      if(this.dataItem.driver.party.party_identifiers.length===0){
        return '-'
      }
      return this.dataItem.driver.party.party_identifiers[0].identifier.code;
    },
    getIdentifierDriverType(){
      if(this.dataItem.driver.party.party_identifiers.length===0){
        return '-'
      }
      return this.dataItem.driver.party.party_identifiers[0].identifier_number;
    },
    getLicenceDriver(){
      if(this.dataItem.driver.driver_license_cards.length===0){
        return '-'
      }
      return this.dataItem.driver.driver_license_cards[0].name
    },
    getProduct(){
      if(this.dataItem.shipment_document_shipment_document_products.length===0){
        return '-'
      }
      return this.dataItem.shipment_document_shipment_document_products[0]
          .product.name
    },
    getVolCharged(){
      if(this.dataItem.methodology === 'weight'){
        return this.dataItem.get_vol_charged_total_60!==null?numeral(this.dataItem.get_vol_charged_total_60).format('0,0.00'):'0' + ' (gL - A 6O°)'
      } else {
        return numeral(this.dataItem.get_vol_charged_total).format('0,0.00') + ' (gL - A OBS.)'
      }
    }
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    dataItem: new ShipMentDocumentModel(),
    dataItemDefault: new ShipMentDocumentModel(),
    headersTable: FactoryHeader.get("guiaremision"),
    dataTable: [],
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    fieldsFilter: [],
    tab: null,
    btnsRight: [],
    radioOptions: {
      group: 'comptometer',
      options: [
        {
          value: 'weight',
          label: 'PESOS'
        },
        {
          value: 'comptometer',
          label: 'CONTOMETRO'
        },
      ]
    },
    showPagination: false,
    loadingData: false,
    dialogUploadProgram: false,
    dialogRejected: false,
    dialogChangeState: false,
    dialogShowImage: false,
    selectedFieldChangeState: {
      show: true,
      label: "ESTADO",
      value: "",
      items: [],
      required: true,
      rule: [(v) => !!v || "Este campo es requerido"],
    },
    fileInput: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      required: true,
      multiple: false,
      rule: [(v) => !!v || "Este campo es requerido"],
      accept: ".xls, .xlsx",
      value: null,
    },
    fileInputShowImage: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      required: true,
      multiple: false,
      rule: [(v) => !!v || "Este campo es requerido"],
      accept: ".png, .jpg, jpeg",
      value: null,
    },
    textFieldRejected: {
      show: true,
      label: "Indique el motivo de Cancelación de esta Guía de Remisión",
      value: "",
    },
    subtitleModalRejected: {
      value1: "",
    },
    subtitleModalChangeState: {
      value1: "",
    },
    subtitleModalShowImage: {
      value1: "",
    },
    dialogInfo: false,
    valid: false,
    listStates: [
      // { pk: "draft", name: "BORRADOR" },
      { pk: "ready", name: "POR DESCARGAR" },
      { pk: "on_progress", name: "EN PROGRESO" },
      { pk: "completed", name: "COMPLETADA" },
      // { pk: "to_validate", name: "POR VALIDAR" },
      { pk: "rejected", name: "RECHAZADA" },
    ],
    listStates2Changed: [
      // { pk: "draft", name: "BORRADOR" },
      { pk: "ready", name: "POR DESCARGAR" },
      { pk: "on_progress", name: "EN PROGRESO" },
      { pk: "completed", name: "COMPLETADA" },
      // { pk: "to_validate", name: "POR VALIDAR" },
    ],
    overlayImage: false,
    loadingInfo: false,
    showImageOverlay: "",
    titleImageOverlay: "",
    informationImageOverlay: "",
    tabsFilterList: [],
    listSelected: [],
    userRequest: new UserPermissionModel(),
    flagOnlyOneOperation: false,
    dialogShowErrros: false,
    listErrors: [],
    formMethodList: [
      { id:"comptometer", name: "CONTOMETRO" },
      { id:"weight", name: "PESOS" },
      { id:"measuring_tape", name: "WINCHA" },
      { id:"grounded_tank", name: "TANQUE A TIERRA" },
    ],
    dialogGalleryEvidence: false,
    listGallery: []
  }),
  created() {
    this.userRequest = Object.assign({}, AuthorizationRepository.getLocalUser());
    this.selectedFieldChangeState.items = this.listStates2Changed;
    this.fieldsFilter = [
      {
        type: "combobox",
        label: "EMPRESA CLIENTE",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple: true,
        change: params => {
          if (params !== null && params!==undefined){
            this.getExtraDataOperationByClient(params)
            this.getExtraDataByOperationRuteClient(params)
          } else {
            this.getExtraDataOperationByClient('')
            this.getExtraDataByOperationRuteClient('')
          }
          this.fieldsFilter[1].value = ''
          this.fieldsFilter[2].value = ''
          this.fieldsFilter[3].value = ''
          this.fieldsFilter[4].value = ''
        },
      },
      {
        type: "combobox",
        label: "OPERACIÓN",
        value: "",
        items: [],
        show: true,
        multiple: true,
        change: (params) => {
          if (params !== null && params !== undefined) {
            this.getExtraDataByOperationCarrier(params);
            this.getExtraDataByOperationUnitTransport(params);
            this.getExtraDataByOperationRute(params)
          } else {
            this.getExtraDataByOperationCarrier("");
            this.getExtraDataByOperationUnitTransport("");
            this.getExtraDataByOperationRute("")
          }
          this.fieldsFilter[2].value = "";
          this.fieldsFilter[3].value = "";
        },
      },
      {
        type: "combobox",
        label: "RUTA",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple:true
      },
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple: true,
        change: (params) => {
          if (params !== null && params !== undefined) {
            this.getExtraDataByCompanyUnitTransport(params);
          } else {
            this.getExtraDataByCompanyUnitTransport("");
          }
          this.fieldsFilter[4].value = "";
        },
      },
      {
        type: "combobox",
        label: "PLACAS",
        value: "",
        loading: false,
        items: [],
        show: true,
        multiple: true
      },
      {
        type: "combobox",
        label: "PRODUCTO",
        value: "",
        items: [],
        show: true,
        multiple: true
      },
      {
        type: "combobox",
        label: "ESTADO",
        value: "",
        items: this.listStates,
        show: true,
        multiple: true
      },
      {
        type: "datepicker",
        label: "FECHA DE CARGA",
        value: null,
        range: true,
        menu: false,
      },
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
    ];
    this.btnsRight = [
      {
        icon: "mdi-information-variant",
        description: "DETALLE",
        action: (params) => {
          this.getDetailShipmentDocument(params[0].pk);
          this.dialogInfo = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-folder-image",
        description: "VER O SUBIR IMAGEN",
        action: (params) => {
          this.btnsRight[1].loading = true;
          this.listSelected = params;
          this.fileInputShowImage.value = null;
          GuiaRemisionRepository.getDetailShipmentDocument(
            params[0].pk,
            "image"
          )
            .then(({ data }) => {
              if (data.image === "") {
                this.dialogShowImage = true;
              } else {
                this.configureShowOverlayImage(
                  "IMAGEN DE LA GUIA: " + params[0].number,
                  data.image,
                  params[0].created
                );
              }
            })
            .catch(() => {
              this.$emit("NotificationError", "Error en carga de imagen");
            })
            .finally(() => {
              this.btnsRight[1].loading = false;
            });
        },
        show: this.userRequest.user_permissions.includes('authentication.guides-upload_image_guide_web'),
        ruleActivate: (data) => data.length === 1 && data[0].get_state !== "Rechazado",
        loading: false,
      },
      {
        icon: "mdi-cancel",
        description: "CANCELAR",
        action: (params) => {
          this.textFieldRejected.value = "";
          this.listSelected = params;
          if (params.length > 1) {
            this.subtitleModalRejected.value1 = "( " + params.length + " guias ) seleccionadas para cancelar";
          } else {
            this.subtitleModalRejected.value1 = "#" + params[0].number;
          }
          this.dialogRejected = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.guides-cancel_guide'),
        ruleActivate: (data) => {
          if (data.length > 0) {
            for (let i = 0; i < data.length; i++) {
              if (data[i].get_state === "Rechazado") {
                return false;
              }
            }
            return true;
          }
          return false;
        },
      },
      {
        icon: "mdi-checkbox-multiple-marked-outline",
        description: "CAMBIAR ESTADO",
        action: (params) => {
          this.selectedFieldChangeState.value = "";
          this.listSelected = params;
          if (params.length > 1) {
            this.subtitleModalChangeState.value1 = "( " + params.length + " guias ) seleccionadas para cambio de estado";
          } else {
            this.subtitleModalChangeState.value1 = "#" + params[0].number;
          }
          this.dialogChangeState = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.guides-change_guide_state'),
        ruleActivate: (data) => data.length >= 1,
      },
      {
        icon: "mdi-camera",
        color: "red",
        description: "FOTOS DE EVIDENCIA",
        action: (params) => {
          this.dialogGalleryEvidence = true;
          this.getPictureEvidence(params[0].pk)
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-upload",
        color: "blue",
        description: "SUBIR PROGRAMACIÓN",
        action: () => {
          this.dialogUploadProgram = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.guides-upload_guide_web'),
        ruleActivate: () => true,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          this.btnsRight[6].loading = true;
          GuiaRemisionRepository.getListDataGeneral(
            "",
            "",
            "xlsx",
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              this.fieldsFilter[6].value,
              this.fieldsFilter[7].value,
              this.fieldsFilter[8].value,
          )
            .then(({ data }) => {
              createURL("REPORTE_DE_GUIAS_REMISION",data,'xlsx')
              this.$emit("NotificationSuccess", "");
            })
            .catch(() => {
              this.$emit("NotificationError", "No se encontraron resultados");
            })
            .finally(() => {
              this.btnsRight[6].loading = false;
            });
        },
        show: this.userRequest.user_permissions.includes('authentication.guides-export_report'),
        ruleActivate: () => true,
        loading: false,
      },
      {
        icon: "mdi-file-pdf-box",
        color: "red",
        description: "GENERAR PDF",
        action: () => {
          this.btnsRight[7].loading = true;
          GuiaRemisionRepository.getListDataGeneral(
            "",
            "",
            "pdf",
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              this.fieldsFilter[6].value,
              this.fieldsFilter[7].value,
              this.fieldsFilter[8].value,
          )
            .then(({ data }) => {
              createURL("REPORTE_DE_GUIAS_REMISION",data,'pdf')
              this.$emit("NotificationSuccess", "");
            })
            .catch((error) => {
              this.showErrorsAysncHttp(error);
            })
            .finally(() => {
              this.btnsRight[7].loading = false;
            });
        },
        show: this.userRequest.user_permissions.includes('authentication.guides-export_report'),
        ruleActivate: () => true,
        loading: false,
      },
    ];
    this.tabsFilterList = [
      {
        name: "TODOS",
        action: () => {
          this.fieldsFilter[6].show = true;
          this.fieldsFilter[6].value = "";
          this.getData();
        },
      },
      {
        name: "POR DESCARGAR",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{ pk: "ready", name: "POR DESCARGAR" }];
          this.getData();
        },
      },
      {
        name: "EN PROGRESO",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{
            pk: "on_progress",
            name: "EN PROGRESO",
          }];
          this.getData();
        },
      },
      {
        name: "COMPLETADA",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{ pk: "completed", name: "COMPLETADA" }];
          this.getData();
        },
      },
      {
        name: "RECHAZADA",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{ pk: "rejected", name: "RECHAZADA" }];
          this.getData();
        },
      },
    ];
    this.getData();
    this.getExtraData();
    this.getExtraDataProducts();
    this.getExtraDataCompanies();
  },
  methods: {
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await GuiaRemisionRepository.getListDataGeneral(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          "table",
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value,
          this.fieldsFilter[2].value,
          this.fieldsFilter[3].value,
          this.fieldsFilter[4].value,
          this.fieldsFilter[5].value,
          this.fieldsFilter[6].value,
          this.fieldsFilter[7].value,
          this.fieldsFilter[8].value,
        );
        this.dataTable = [];
        for (let i = 0; i< response.data.results.length; i++){
          let e
          if(response.data.results[i].methodology === 'weight'){
            e = {
              volume_format_total_general: response.data.results[i].get_vol_charged_total_60!==null?numeral(response.data.results[i].get_vol_charged_total_60).format('0,0.00') + ' (gL - A 60°)' :'-',
            }
          } else {
            e = {
              volume_format_total_general: response.data.results[i].get_vol_charged_total!==null?numeral(response.data.results[i].get_vol_charged_total).format('0,0.00') + ' (gL - A OBS.)':'-',
            }
          }
          response.data.results[i] = Object.assign(response.data.results[i],e);
          this.dataTable.push(response.data.results[i])
        }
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
    getDetailShipmentDocument: async function (id) {
      this.loadingInfo = true;
      const response = await GuiaRemisionRepository.getDetailShipmentDocument(
        id,
        "info"
      );
      this.dataItem = Object.assign({}, response.data);
      this.dataItem.tare_weight = numeral(this.dataItem.tare_weight).format('0,0.00')
      this.dataItem.gross_weight = numeral(this.dataItem.gross_weight).format('0,0.00')
      this.dataItem.net_weight = numeral(this.dataItem.net_weight).format('0,0.00')
      this.loadingInfo = false;
    },
    getImageShipmentDocument: async function (id) {
      const response = await GuiaRemisionRepository.getDetailShipmentDocument(id,"image");
      this.dataItem = Object.assign({}, response.data);
    },
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){
      this.fieldsFilter[1].loading = true;
      let clientNameArray=[]
      for(let i=0; i<client.length; i++){
        clientNameArray.push(client[i].name);
      }
      const responseOperation = await OperationRepository.getOperationsList(clientNameArray.join());
      this.fieldsFilter[1].items = responseOperation.data;
      this.fieldsFilter[1].loading = false;
    },
    getExtraDataCompanies: async function () {
      const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
      this.fieldsFilter[0].items = responseCompanies.data;
      if (responseCompanies.data.length === 1) {
        this.fieldsFilter[0].show = false;
      }
    },
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.fieldsFilter[1].items = responseOperation.data;
      if (this.fieldsFilter[1].items.length === 1) {
        this.flagOnlyOneOperation = true
        this.fieldsFilter[1].show = false
        this.getExtraDataByOperationCarrier(this.fieldsFilter[1].items[0].pk)
        this.getExtraDataByOperationRute(this.fieldsFilter[1].items[0].pk)
      } else {
        this.getExtraDataByOperationCarrier('')
        this.getExtraDataByOperationRute('')
      }
    },
    getExtraDataByOperationRuteClient: async function (client){
      this.fieldsFilter[2].loading = true;
      let clientPkArray=[];
      for (let i=0; i<client.length; i++){
        clientPkArray.push(client[i].pk);
      }
      const responseOperation = await OperationRepository.getRute('',clientPkArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    // List route of the operation
    getExtraDataByOperationRute: async function (operation){
      this.fieldsFilter[2].loading = true;
      let operationRuteArray=[];
      for(let i=0; i<operation.length; i++){
        operationRuteArray.push(operation[i].pk);
      }
      const responseOperation = await OperationRepository.getRute(operationRuteArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
      if (this.fieldsFilter[2].items.length === 1 && this.flagOnlyOneOperation) {
        this.fieldsFilter[2].value = this.fieldsFilter[2].items[0];
        this.fieldsFilter[2].show = false;
      } else {
        this.fieldsFilter[2].show = true;
      }
    },
    getExtraDataByOperationCarrier: async function (operation) {
      this.fieldsFilter[3].loading = true
      let operationCarrierArray=[];
      for(let i=0; i<operation.length; i++){
        operationCarrierArray.push(operation[i].pk)
      }
      const responseCompaniCarrier =await OperationRepository.getCompaniesCarrierbyOperation(operationCarrierArray.join());
      this.fieldsFilter[3].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[3].items.push({
          pk: responseCompaniCarrier.data[i].carrier.name,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[3].loading = false
      if (this.fieldsFilter[3].items.length === 1 && this.flagOnlyOneOperation) {
        this.fieldsFilter[3].show = false
        this.getExtraDataByCompanyUnitTransport(this.fieldsFilter[3].items[0].carrier)
      } else {
        if (this.flagOnlyOneOperation) {
          this.getExtraDataByOperationUnitTransport(this.fieldsFilter[1].items[0].pk)
        } else {
          this.getExtraDataByOperationUnitTransport('')
        }
        this.fieldsFilter[3].show = true
      }
    },
    getExtraDataByOperationUnitTransport: async function (operation) {
      this.fieldsFilter[4].loading = true
      let operationTransportArray=[];
      for(let i=0; i<operation.length; i++){
        operationTransportArray.push(operation[i].pk);
      }
      const responseUnitTransport = await OperationRepository.getTransportUnityByOperationLite(operationTransportArray.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].transport_unit,
          name: responseUnitTransport.data[i].name,
        });
      }
      this.fieldsFilter[4].loading = false
    },
    getExtraDataByCompanyUnitTransport: async function (company) {
      if (company === "" || company === undefined) return;
      this.fieldsFilter[4].loading = true
      let companyUnitTransportArray=[];
      for(let i=0; i<company.length; i++){
        companyUnitTransportArray.push(company[i].carrier);
      }
      const responseUnitTransport = await TransportUnitRepository.getTransportUnitByCompany(companyUnitTransportArray.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].id,
          name: responseUnitTransport.data[i].tractos[0].name,
        });
      }
      this.fieldsFilter[4].loading = false
    },
    getExtraDataProducts: async function () {
      const response = await ProductRepository.getProducts();
      this.fieldsFilter[5].items = [];
      for (let i = 0; i < response.data.length; i++) {
        this.fieldsFilter[5].items.push({
          pk: response.data[i].id,
          name: response.data[i].name,
        });
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    configureShowOverlayImage(title, dataImage, info) {
      this.titleImageOverlay = title;
      this.showImageOverlay = dataImage.replace(
        /^data:image\/[a-z]+;base64,/,
        ""
      );
      if (info===undefined||info===''||info===null) {
        this.informationImageOverlay = ''
      } else {
        this.informationImageOverlay = 'Fecha y Hora: ' + info;
      }
      this.overlayImage = true;
    },
    submitUploadProgram: async function () {
      this.loadingData = true;
      let formData = new FormData();
      formData.append("file", this.fileInput.value);
      try {
        await GuiaRemisionRepository.postFileProgram(formData, this.radioOptions.group);
        this.dialogUploadProgram = false;
        this.$emit("NotificationSuccess", "");
        this.fileInput.value = null;
      } catch (error) {
        this.showErrorsAysncHttp(error);
      } finally {
        this.getData();
        this.loadingData = false;
      }
    },
    submitRejected: async function () {
      this.loadingData = true;
      this.dialogRejected = false;
      try {
        for (let i = 0; i < this.listSelected.length; i++) {
          await GuiaRemisionRepository.put(this.listSelected[i].pk, {
            number: this.listSelected[i].number,
            state: "rejected",
            razon_reject: this.textFieldRejected.value,
          });
        }
        this.getData();
        this.$refs.tableGuiaRemision.cleanSelected();
        this.$emit("NotificationSuccess", "");
      } catch (error) {
        this.showErrorsAysncHttp(error);
      } finally {
        this.loadingData = false;
      }
    },
    getPictureEvidence: async function (id) {
      const response = await GuiaRemisionRepository.getEvidence(id);
      this.listGallery = response.data;
    },
    submitChangeState: async function () {
      this.loadingData = true;
      this.dialogChangeState = false;
      try {
        for (let i = 0; i < this.listSelected.length; i++) {
          await GuiaRemisionRepository.patch(this.listSelected[i].pk, {
            state: this.selectedFieldChangeState.value.pk,
          });
        }
        this.getData();
        this.$refs.tableGuiaRemision.cleanSelected();
        this.$emit("NotificationSuccess", "");
      } catch (error) {
        this.showErrorsAysncHttp(error);
      } finally {
        this.loadingData = false;
      }
    },
    submitShowImage() {
      this.loadingData = true;
      let reader = new FileReader();
      reader.onloadend = () => {
        this.dialogShowImage = false;
        GuiaRemisionRepository.patch(this.listSelected[0].pk, { image: reader.result })
          .then(() => {
            this.$refs.tableGuiaRemision.cleanSelected();
            this.$emit("NotificationSuccess", "");
            this.getData();
          })
          .catch((error) => {
            this.showErrorsAysncHttp(error);
            this.loadingData = false;
          });
      };
      if (
        this.fileInputShowImage.value !== null &&
        this.fileInputShowImage.value !== undefined &&
        this.fileInputShowImage.value !== ""
      ) {
        reader.readAsDataURL(this.fileInputShowImage.value);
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
        /*if (!isNullBlankUndefined(error.response.data) && !isNullBlankUndefined(error.response.data.message) ) {
          this.$emit('NotificationError', error.response.data.message)
          return
        }
        if (!isNullBlankUndefined(error.response.data) && !isNullBlankUndefined(error.response.data.error) && !isNullBlankUndefined(error.response.data.message)) {
          this.$emit('NotificationError', error.response.data.error.message)
          return
        }*/
      } catch {
        this.$emit('NotificationError', '')
      }
    }
  },
};
</script>
<style>
.showImageOverlay {
  margin-bottom: 1rem;
  margin-left: 5rem;
  margin-right: 5rem;
}
</style>
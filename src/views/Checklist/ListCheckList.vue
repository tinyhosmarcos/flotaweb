<template>
  <div>
    <table-view-layout
      ref="tableCheckList"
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
      :title-page="'Listado de CheckList'"
      :item-key-table="'id'"
      :tabs-filter-list="tabsFilterList"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <modal-action-image
      :dialog="dialogValidation"
      :title-modal="'VALIDAR CHECKLIST'"
      :subtitle-modal="subtitleModalValidate"
      :icon-modal="'mdi-checkbox-marked'"
      :text-field="null"
      :text-action="'Validar'"
      :show-actions="showActionsDialogValidate"
      @cancel="
        dialogValidation = false;
        textFieldValidation.value = '';
      "
      @submit="submitValidation"
    />
    <v-dialog v-model="dialogEditView" width="1000px" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="dialogEditView = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form
            ref="formListCheckList"
            v-model="valid"
            lazy-validation
            @submit.prevent
          >
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                <v-card elevation="0" class="mx-2 mt-2">
                  <v-card-subtitle> DATOS GENERALES </v-card-subtitle>
                  <v-row>
                    <v-col cols="12" md="6" lg="6" sm="12" class="pa-0">
                      <v-select
                        v-model="dataItem.operation"
                        :items="operacionesE"
                        item-text="name"
                        return-object
                        item-value="operation"
                        label="OPERACIÓN"
                        class="mx-3"
                        dense
                        :rules="rule"
                        required="true"
                        outlined
                        :readonly="!modoEdit"
                        @change="changeOperation()"
                      />
                    </v-col>
                    <v-col cols="12" md="6" lg="6" sm="12" class="pa-0">
                      <v-select
                        v-model="dataItem.company_shipment"
                        :items="carriersE"
                        item-text="name"
                        item-value="pk"
                        return-object
                        :rules="rule"
                        required="true"
                        label="EMPRESA DE TRANSPORTE"
                        class="mx-3"
                        dense
                        outlined
                        :readonly="!modoEdit"
                      />
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12" md="6" lg="6" sm="12" class="pa-0">
                      <v-select
                        v-model="dataItem.supervisor"
                        :items="supervisoresE"
                        return-object
                        :rules="rule"
                        required="true"
                        item-text="name"
                        item-value="pk"
                        label="SUPERVISOR RESPONSABLE"
                        class="mx-3"
                        dense
                        outlined
                        :readonly="!modoEdit"
                      />
                    </v-col>
                    <v-col cols="12" md="6" lg="6" sm="12" class="pa-0">
                      <v-select
                        v-model="dataItem.inspector"
                        :items="inspectoresE"
                        item-text="name"
                        item-value="pk"
                        :rules="rule"
                        required="true"
                        label="INSPECTOR"
                        return-object
                        class="mx-3"
                        dense
                        outlined
                        :readonly="!modoEdit"
                      />
                    </v-col>
                  </v-row>
                  <v-row>
                    <v-col cols="12" md="6" lg="6" sm="12" class="pa-0">
                      <v-text-field
                        v-model="dataItem.datetime"
                        label="FECHA Y HORA"
                        class="mx-3"
                        :rules="rule"
                        required="true"
                        dense
                        outlined
                        readonly
                      />
                    </v-col>
                    <v-col cols="12" md="6" lg="6" sm="12" class="pa-0">
                      <!--v-select
                        v-model="dataItem.location"
                        :items="lugaresE"
                        item-text="name"
                        item-value="pk"
                        return-object
                        label="LUGAR"
                        class="mx-3"
                        dense
                        outlined
                        :readonly="!modoEdit"
                      /-->
                      <v-select
                        v-model="dataItem.route"
                        :items="routeE"
                        item-text="name"
                        item-value="pk"
                        return-object
                        label="RUTA"
                        class="mx-3"
                        dense
                        outlined
                        :readonly="!modoEdit"
                      />
                    </v-col>
                  </v-row>
                  <v-row
                      v-if="dataItem.latitude !== 0.00000000000000"
                      class="mx-1"
                  >
                    <geolocation-field
                        class="mx-3"
                        :location="dataItem.location_origin.coordinates"
                        :label-geo="'GEOLOCALIZACION'"
                        :editable-geo="false"
                        @confirm="confirmOrigin"
                    />
                  </v-row>
                </v-card>
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                <v-card elevation="0" class="mx-2 mt-2">
                  <v-card-subtitle>
                    DATOS DEL CONDUCTOR Y DE LA UNIDAD
                  </v-card-subtitle>
                  <v-row>
                    <v-select
                      v-model="dataItem.nombreConductor"
                      return-object
                      :items="conductoresE"
                      item-text="driver.name"
                      item-value="pk"
                      :rules="rule"
                      required="true"
                      label="NOMBRE COMPLETO"
                      class="mx-3"
                      dense
                      outlined
                      :readonly="!modoEdit"
                    />
                  </v-row>
                  <v-row>
                    <v-select
                      v-model="dataItem.unidadTransporte"
                      :items="unidadesE"
                      :rules="rule"
                      required="true"
                      return-object
                      label="UNIDAD (TRACTO / CISTERNA)"
                      class="mx-3"
                      dense
                      item-text="name"
                      item-value="pk"
                      outlined
                      :readonly="!modoEdit"
                      :loading="loadingFormUnitTransport"
                      :disabled="loadingFormUnitTransport"
                    />
                  </v-row>
                  <v-row>
                    <v-text-field
                      v-model="dataItem.mileage"
                      label="KILOMETRAJE"
                      :rules="rule"
                      class="mx-3"
                      dense
                      outlined
                      readonly
                    />
                  </v-row>
                  <v-row>
                    <v-text-field
                        v-model="dataItem.unit_configuration"
                        label="CONFIGURACION DE UNIDAD"
                        class="mx-3"
                        dense
                        outlined
                        readonly
                    />
                  </v-row>
                </v-card>
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" md="6" lg="6" sm="12">
                <v-row v-if="dataItemDetail.subcarrier!==null">
                  <v-text-field
                      v-model="dataItemDetail.subcarrier"
                      label="EMPRESA SUBCONTRATADA"
                      class="mx-3"
                      dense
                      outlined
                      readonly
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItem.created_by"
                    label="CREADO POR"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItem.validated_by"
                    label="VALIDADO POR"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItem.updated_by"
                    label="EDITADO POR"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                  />
                </v-row>
              </v-col>
              <v-col cols="12" md="6" lg="6" sm="12">
                <v-row>
                  <v-text-field
                    v-model="dataItem.created"
                    label="HORA Y FECHA DE CREACIÓN"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItem.validated"
                    label="HORA Y FECHA DE VALIDACIÓN"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItem.updated"
                    label="HORA Y FECHA DE ÚLTIMA MODIFICACIÓN"
                    class="mx-3"
                    dense
                    outlined
                    readonly
                  />
                </v-row>
              </v-col>
              <v-text-field
                v-if="dataItem.state === 'Validado con observaciones'"
                v-model="dataItem.validation_comment"
                label="OBSERVACIONES"
                class="mx-3"
                dense
                outlined
                readonly
              />
            </v-row>
          </v-form>
          <v-tabs v-model="tab" icons-and-text grow show-arrows>
            <v-tabs-slider></v-tabs-slider>
            <v-tab href="#tab-1">
              Documentos del Conductor
              <v-icon>mdi-account-check</v-icon>
            </v-tab>
            <v-tab href="#tab-2">
              Equipos de Protección Personal
              <v-icon>mdi-hololens</v-icon>
            </v-tab>
            <v-tab href="#tab-3">
              Documentos de la Unidad
              <v-icon>mdi-taxi</v-icon>
            </v-tab>
            <v-tab href="#tab-4">
              Revisión del Tracto
              <v-icon>mdi-truck</v-icon>
            </v-tab>
            <v-tab href="#tab-5">
              CAMARAS DE SEGURIDAD EN TRACTO
              <v-icon>mdi-hololens</v-icon>
            </v-tab>
            <v-tab href="#tab-6">
              BOTIQUIN EN CABINA
              <v-icon>mdi-hololens</v-icon>
            </v-tab>
            <v-tab href="#tab-7">
              Suministros y/o Elementos de la Limpieza
              <v-icon>mdi-broom</v-icon>
            </v-tab>
            <v-tab href="#tab-8">
              Revisión de la Cisterna
              <v-icon>mdi-truck-trailer</v-icon>
            </v-tab>
            <v-tab href="#tab-9">
              SISTEMA BOTTOM LOADING
              <v-icon>mdi-hololens</v-icon>
            </v-tab>
            <v-tab href="#tab-10">
              OBSERVACIONES ESTRUCTURALES
              <v-icon>mdi-hololens</v-icon>
            </v-tab>
            <v-tab href="#tab-11">
              Kit Antiderramante de la cisterna
              <v-icon>mdi-traffic-cone</v-icon>
            </v-tab>
            <v-tab href="#tab-12">
              Verificación de Llantas
              <v-icon>mdi-chart-donut-variant</v-icon>
            </v-tab>
          </v-tabs>
          <v-tabs-items v-model="tab">
            <v-tab-item v-for="n in 13" :key="n + 'tabs'" :value="'tab-' + n">
              <v-card flat>
                <br />
                <div v-if="n === 12" align="center">
                  <br />
                  <v-img src="../../assets/llantas.png" width="300"></v-img>
                </div>
                <br v-if="n === 12" />
                <v-data-table
                  hide-default-footer
                  :headers="headerDetailCheckList"
                  :sort-by="['name']"
                  :sort-desc="[false]"
                  :items="listDetalles[n - 1]"
                  :loading="loadingSections"
                  class="elevation-0"
                  :items-per-page="100"
                  :item-class="itemRowBackground"
                >
                  <template v-slot:[`item.actions`]="{ item }">
                    <v-tooltip v-if="modoEdit" bottom color="grey darken-4">
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                          v-bind="attrs"
                          v-on="on"
                          small
                          @click="showEditDialogItem(item)"
                        >
                          mdi-pencil
                        </v-icon>
                      </template>
                      <span>Editar</span>
                    </v-tooltip>
                    <v-tooltip
                        class="mx-2"
                        bottom
                        color="grey darken-4"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                            class="mx-2"
                            v-bind="attrs"
                            v-on="on"
                            small
                            @click="getPictureEvidence(item.id)"
                        >
                          mdi-image
                        </v-icon>
                      </template>
                      <span>IMAGENES DE EVIDENCIA</span>
                    </v-tooltip>
                    <v-tooltip
                      v-if="!modoEdit && item.non_compliance_image !== ''"
                      bottom
                      color="grey darken-4"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                          v-bind="attrs"
                          v-on="on"
                          small
                          @click="configureShowOverlayImage('IMAGEN DE NO CONFORMIDAD', item.non_compliance_image, item.created)"
                        >
                          mdi-image
                        </v-icon>
                      </template>
                      <span>IMAGEN-NO-CONFORMIDAD</span>
                    </v-tooltip>
                    <v-tooltip
                      v-if="!modoEdit && item.compliance_image !== ''"
                      bottom
                      color="grey darken-4"
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-icon
                          v-bind="attrs"
                          v-on="on"
                          small
                          @click="configureShowOverlayImage('IMAGEN DE CONFORMIDAD', item.compliance_image, item.created)"
                        >
                          mdi-image
                        </v-icon>
                      </template>
                      <span>IMAGEN-CONFORMIDAD</span>
                    </v-tooltip>
                  </template>
                </v-data-table>
              </v-card>
            </v-tab-item>
          </v-tabs-items>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-spacer />
          <v-btn
            v-if="!modoEdit"
            :loading="loadingBtn||loadingSections"
            color="second"
            dark
            @click="configureShowOverlayImage('IMAGEN DE CISTERNA', dataItemDetail.cistern_image, dataItem.created)"
          >
            <v-icon left> mdi-truck-trailer </v-icon>
            VER IMAGEN DE CISTERNA
          </v-btn>
          <v-btn
            v-if="!modoEdit"
            :loading="loadingBtn||loadingSections"
            color="third"
            dark
            @click="configureShowOverlayImage('IMAGEN DE TRACTO', dataItemDetail.tracto_image, dataItem.created)"
          >
            <v-icon left> mdi-truck </v-icon>
            VER IMAGEN DE TRACTO
          </v-btn>
          <v-btn v-if="modoEdit" :loading="loadingBtn||loadingData" dark color="primary" @click="save()">
            <v-icon left> mdi-content-save </v-icon>
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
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
      <v-dialog v-model="dialogGalleryEvidence" persistent scrollable width="unset">
        <v-card>
          <v-card-title>Fotos de Evidencia</v-card-title>
          <v-card-text>
            <v-row v-if="listGallery.length>0">
              <v-img
                  contain
                  v-for="(picture,index) of listGallery"
                  :key="index + picture"
                  :src="picture.image"
                  max-width="400"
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
    </v-dialog>
    <v-dialog v-model="dialogEditItem" persistent max-width="600">
      <v-card>
        <v-card-title>EDITAR ITEM: {{ dataItemSection.name }}</v-card-title>
        <v-card-text>
          <v-select
            v-model="dataItemSection.state"
            :items="listEstado"
            label="ESTADO"
          />
          <v-text-field
            v-model="dataItemSection.observation"
            label="OBSERVACIÓN"
          />
          <v-menu
            ref="menu2"
            v-model="menu2"
            :close-on-content-click="false"
            transition="scale-transition *"
            offset-y
            min-width="auto"
          >
            <template v-slot:activator="{ on }">
              <v-text-field
                v-model="dataItemSection.due_date"
                label="FECHA"
                v-on="on"
                prepend-icon="mdi-calendar"
                readonly
              />
            </template>
            <v-date-picker
              v-model="dataItemSection.due_date"
              no-title
              color="primary"
              :max="new Date().toISOString().substr(0, 10)"
              min="2015-01-01"
            >
              <v-spacer />
              <v-btn text @click="menu2 = false"> CANCELAR </v-btn>
              <v-btn text @click="menu2 = false"> OK </v-btn>
            </v-date-picker>
          </v-menu>
          <v-file-input
            v-if="dataItemSection.state === 'C' || dataItemSection.state === 'NC'"
            v-model="imageItem"
            label="AGREGAR IMAGENES"
            multiple
            accept=".png, .jpg, .jpeg"
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-spacer />
          <v-btn text @click="dialogEditItem = false"> CANCELAR </v-btn>
          <v-btn
            text
            @click="dialogEditItem = false; editItemCheckList();"
          >
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import CheckListModel from "../../models/checklist-module/checklist.js";
import CheckListDetailModel from "../../models/checklist-module/detailCheckList.js";
import CheckListSectionItemModel from "../../models/checklist-module/sectionitemChecklist.js";
import UserPermissionModel from "../../models/documentary-module/userPermission.js";
import { isNullBlankUndefined } from '../../util/reviewData.js';
import { getWebSocketCheckList } from '../../repositories/clients/websocket'
import {createURL} from "../../util/helpers";
import {mapState} from "vuex";
import GeolocationField from "../../layouts/data/GeolocationField";
const CheckListRepository = RepositoryFactory.get("checklist");
const OperationRepository = RepositoryFactory.get("operation");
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
    if (
      AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.checklist-view_checklist_web')
    ) {
      next();
    } else {
      next('401');
    }
  },
  name: "CheckList-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
    GeolocationField,
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modoEdit === false
        ? "DETALLE DE CHECKLIST - " + this.dataItem.number
        : "EDITAR CHECKLIST - " + this.dataItem.number;
    },
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    page: {
      title: "CheckList-List",
    },
    selected: [],
    rule: [(v) => !!v || 'Este campo es requerido'],
    dataItem: new CheckListModel(),
    dataItemDefault: new CheckListModel(),
    dataItemDetail: new CheckListDetailModel(),
    dataItemDefaultDetail: new CheckListDetailModel(),
    dataItemSection: new CheckListSectionItemModel(),
    dataItemDefaultSection: new CheckListSectionItemModel(),
    headersTable: FactoryHeader.get("checklist"),
    dataTable: [],
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    fieldsFilter: [],
    tab: null,
    listDetalles: [],
    listItemnsDetalles: [],
    btnsRight: [],
    showPagination: false,
    loadingData: false,
    dialogValidation: false,
    textFieldValidation: {
      show: true,
      label: "INGRESE OBSERVACIÓN",
      value: "",
    },
    showActionsDialogValidate: true,
    fieldModalEditView: [],
    subtitleModalValidate: {
      value1: '',
    },
    dialogEditView: false,
    valid: false,
    loadingBtn: false,
    supervisoresE: [],
    inspectoresE: [],
    operacionesE: [],
    carriersE: [],
    routeE: [],
    conductoresE: [],
    lugaresE: [],
    unidadesE: [],
    modoEdit: false,
    dialogGalleryEvidence: false,
    listGallery: [],
    headerDetailCheckList: [
      { value: "name", text: "ITEMS ", align: "center" },
      { value: "state_value", text: "ESTADO", align: "center" },
      { value: "observation", text: "OBSERVACIONES", align: "center" },
      { value: "due_date", text: "FECHA VENCIMIENTO", align: "center" },
      { value: "actions", text: "ACCIONES", align: "center", sortable: false },
    ],
    listEstado: [
      { value: "C", text: "CONFORME" },
      { value: "NC", text: "NO CONFORME" },
      { value: "NA", text: "NO APLICA" },
    ],
    listEstadoChecklist: [
      { pk: "posted", name: "Registrado" },
      { pk: "review", name: "Validado" },
    ],
    imageItem: null,
    overlayImage: false,
    dialogEditItem: false,
    loadingSections: false,
    loadingFormUnitTransport: false,
    showImageOverlay: "",
    titleImageOverlay: "",
    informationImageOverlay: "",
    tabsFilterList: [],
    listSelected: [],
    menu2: false,
    snackbar: false,
    userRequest: new UserPermissionModel(),
    connection: null,
    flags: {
      flagOnlyOneOperation: false,
      flagOnlyOneCarrier: false,
      flagOnlyOneRoute: false,
    }
  }),
  created() {
    this.userRequest = Object.assign({}, AuthorizationRepository.getLocalUser());
    this.btnsRight = [
      {
        icon: "mdi-information-variant",
        description: "DETALLE",
        action: (params) => {
          this.modoEdit = false;
          this.dataItem = Object.assign({}, params[0]);
          this.getDatailCheckList(this.dataItem.id);
          this.configHeaderCheckList(params[0])
          this.dialogEditView = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-pencil",
        description: "EDITAR",
        action: (params) => {
          this.modoEdit = true;
          this.dataItem = Object.assign({}, params[0]);
          this.getDatailCheckList(this.dataItem.id);
          this.configHeaderCheckList(params[0])
          this.dialogEditView = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-edit_checklist')
        || this.userRequest.user_permissions.includes('authentication.checklist-edit_validated_checklist'),
        ruleActivate: (data) => {
          if (data.length === 1) {
            if (data[0].state === "Validado con observaciones" || data[0].state === "Validado") {
              if (!this.userRequest.user_permissions.includes('authentication.checklist-edit_validated_checklist')) {
                return false;
              }
            } else {
              if (!this.userRequest.user_permissions.includes('authentication.checklist-edit_checklist')) {
                return false;
              }
            }
            if (this.userRequest.user_group.includes('staff') || this.userRequest.user.is_staff || this.userRequest.user.is_superuser) {
              return true
            }
            if (this.userRequest.user_group.includes('supervisor')) {
              return !(data[0].state === "Validado con observaciones" || data[0].state === "Validado"
                  || data[0].supervisor.name !== this.userRequest.user.employee_name);

            }
            if (this.userRequest.user_group.includes('inspector')) {
              return data[0].inspector.party === this.userRequest.user.employee_name;
            }
          }
          return false;
        },
      },
      {
        icon: "mdi-clipboard-check",
        description: "VALIDAR",
        action:  (params) => {
            this.listSelected = params;
            if (params.length > 1) {
              this.subtitleModalValidate.value1 = "( " + params.length + " checklist ) seleccionados para validar";
            } else {
              this.subtitleModalValidate.value1 = "#" + params[0].number;
            }
            this.validateBefore();
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-validate_checklist'),
        ruleActivate: (data) => {
          if (data.length === 1) {
              if (data[0].state === "Validado con observaciones" || data[0].state === "Validado") {
                  return false;
              }
              if (this.userRequest.user_group.includes('supervisor')&& !this.userRequest.user.is_superuser) {
                if (data[0].supervisor.name !== this.userRequest.user.employee_name) {
                  return false;
                }
              }
            return true;
          }
          return false;
        },
      },
      {
        icon: "mdi-download",
        description: "DESCARGAR",
        action: (params) => {
          this.btnsRight[3].loading = true;
          CheckListRepository.getDetailPdf(params[0].id).then(({ data }) => {
            createURL(`CheckList N° ${params[0].number}`,data,'pdf');
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationError', 'Lo sentimos, no se pudo descargar el PDF')
          }).finally(()=>{
            this.btnsRight[3].loading = false;
          });
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-export_report'),
        ruleActivate: (data) => data.length === 1,
        loading: false,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          this.btnsRight[4].loading = true;
          CheckListRepository.getListDataGeneral(
            "",
            "",
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value,
            this.fieldsFilter[2].value,
            this.fieldsFilter[3].value,
            this.fieldsFilter[4].value,
            this.fieldsFilter[5].value,
            this.fieldsFilter[6].value,
            "xlsx"
          ).then(({ data }) => {
            createURL(`Reporte_de_Listado_de_CheckList`,data,'xlsx');
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationError', 'No se encontrarón resultados')
          }).finally(()=>{
            this.btnsRight[4].loading = false;
          });
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-export_report'),
        loading: false,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-file-pdf-box",
        color: "red",
        description: "GENERAR PDF",
        action: () => {
          this.btnsRight[5].loading = true;
          CheckListRepository.getListDataGeneral(
            "",
            "",
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value,
            this.fieldsFilter[2].value,
            this.fieldsFilter[3].value,
            this.fieldsFilter[4].value,
            this.fieldsFilter[5].value,
            this.fieldsFilter[6].value,
            "pdf"
          ).then(({ data }) => {
            createURL(`Reporte_de_Listado_de_CheckList`,data,'pdf');
            this.$emit('NotificationSuccess', '')
          }).catch((error) => {
            this.showErrorsAysncHttp(error)
          }).finally(()=>{
            this.btnsRight[5].loading = false;
          });
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-export_report'),
        loading: false,
        ruleActivate: () => true,
      },
    ];
    this.tabsFilterList = [
      {
        name: "TODOS",
        action: () => {
          this.fieldsFilter[5].show = true
          this.fieldsFilter[5].value = ''
          this.getData();
        },
      },
      {
        name: "REGISTRADOS",
        action: () => {
          this.fieldsFilter[5].show = false
          this.fieldsFilter[5].value = { pk: "posted", name: "Registrado" }
          this.getData();
        },
      },
      {
        name: "VALIDADOS",
        action: () => {
          this.fieldsFilter[5].show = false
          this.fieldsFilter[5].value = { pk: "review", name: "Validado" }
          this.getData();
        },
      },
    ];  
    this.fieldsFilter = [
      {
        type: "combobox",
        label: "EMPRESA CLIENTE",
        value: "",
        items: [],
        multiple: true,
        loading: false,
        show: true,
        change: params => {
          if (params !== null && params!==undefined){
            this.getExtraDataOperationByClient(params)
            this.getExtraDataByOperationRuteClient(params)
            // this.getExtraDataOperationByClient(params[i].name)
            // this.getExtraDataByOperationRuteClient(params[i].pk)
          } else {
            this.getExtraDataOperationByClient('')
            this.getExtraDataByOperationRuteClient('')
          }
          this.fieldsFilter[1].value = ''
          this.fieldsFilter[2].value = ''
          this.fieldsFilter[3].value = ''
        },
      },
      {
        type: "combobox",
        label: "OPERACIÓN",
        value: "",
        items: [],
        multiple: true,
        loading: false,
        show: true,
        change: params => {
          if (params !== null && params!==undefined){
            this.getExtraDataByOperationCarrier(params, true)
            this.getExtraDataByOperationRute(params, true)
            // this.getExtraDataByOperationCarrier(params[i].pk, true)
            // this.getExtraDataByOperationRute(params[i].pk, true)
          } else {
            this.getExtraDataByOperationCarrier('', true)
            this.getExtraDataByOperationRute('', true)
          }
          this.fieldsFilter[2].value = ''
          this.fieldsFilter[3].value = ''
        },
      },
      {
        type: "combobox",
        label: "RUTA",
        value: "",
        items: [],
        multiple: true,
        loading: false,
        show: true
      },
      {
        type: "combobox",
        label: "EMPRESA TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        multiple: true,
        show: true,
      },
      {
        type: "datepicker",
        label: "FECHA DE INSPECCIÓN",
        value: null,
        range: true,
        menu: false,
      },
      {
        type: "combobox",
        label: "ESTADO",
        value: "",
        items: this.listEstadoChecklist,
        show: true,
      },
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
    ];
    this.socketConnect();
    this.getData();
    this.getExtraDataOperation();
    this.getExtraDataCompanies();
  },
  methods: {
    socketConnect () {
      this.connection = getWebSocketCheckList()
      this.connection.onopen = function () {}
      this.connection.onmessage = (event) => {
        try {
          var message = JSON.parse(event.data)
          if (message.type === 'checklist_created') {
            this.getData()
          }
        } catch (e) {
          console.log(e)
        }
      }
      this.connection.onclose = function () {
        setTimeout(this.socketConnect, 5000)
      }
    },
    getPictureEvidence: async function (id) {
      this.dialogGalleryEvidence = true;
      const response = await CheckListRepository.getEvidence(id, "IMAGEN DE EVIDENCIA - CHECK");
      this.listGallery = response.data;
    },
    validateBefore: async function () {
      const responseCheckListDetail = await CheckListRepository.getCheckListDetail(this.listSelected[0].id);
      if (responseCheckListDetail.data.state !== 'Validado'&&responseCheckListDetail.data.state !== 'Validado con observaciones'){
        this.dialogValidation = true;
      } else {
        this.textFieldValidation.value = ''
        this.$emit('NotificationInfo', 'EL CHECKLIST YA FUE VALIDADO ANTERIORMENTE')
        this.getData();
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        CheckListRepository.cancelChecklistRequest()
        const response = await CheckListRepository.getListDataGeneral(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value,
          this.fieldsFilter[2].value,
          this.fieldsFilter[3].value,
          this.fieldsFilter[4].value,
          this.fieldsFilter[5].value,
          this.fieldsFilter[6].value,
          "json"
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
    getExtraDataCompanies: async function () {
      const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
      this.fieldsFilter[0].items = responseCompanies.data;
      if (responseCompanies.data.length === 1) {
        this.fieldsFilter[0].show = false;
      }
    },
    getExtraDataOperation: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.operacionesE = [];
      for (let i = 0; i < responseOperation.data.length; i++) {
        this.operacionesE.push({
          pk: responseOperation.data[i].pk,
          name: responseOperation.data[i].name,
        });
      }
      if (this.fieldsFilter[1] !== undefined) {
        this.fieldsFilter[1].items = this.operacionesE;
        if (this.fieldsFilter[1].items.length === 1) {
          this.fieldsFilter[1].show = false
          this.flags.flagOnlyOneOperation = true;
          this.getExtraDataByOperationCarrier(this.fieldsFilter[1].items[0].pk, true)
          this.getExtraDataByOperationRute(this.fieldsFilter[1].items[0].pk, true)
        } else {
          this.fieldsFilter[1].show = true
          this.flags.flagOnlyOneOperation = false;
          this.getExtraDataByOperationCarrier('', true)
          this.getExtraDataByOperationRute('', true)
        }
      }
    },
    // List supervisor of the operation
    getExtraDataByOperationSupervisor: async function (operation) {
      const responseSupervisor = await OperationRepository.getSupervisoresByOperation(operation);
      this.supervisoresE = [];
      for (let i = 0; i < responseSupervisor.data.length; i++) {
        this.supervisoresE.push({
          pk: responseSupervisor.data[i].pk,
          name: responseSupervisor.data[i].supervisor.name,
        });
      }
    },
    // List inspector of the operation
    getExtraDataByOperationInspector: async function (operation) {
      const responseInspector = await OperationRepository.getInspectorsByOperation(operation);
      this.inspectoresE = [];
      for (let i = 0; i < responseInspector.data.length; i++) {
        this.inspectoresE.push({
          pk: responseInspector.data[i].pk,
          name: responseInspector.data[i].inspector.name,
        });
      }
    },
    // List carrier company of the operation
    getExtraDataByOperationCarrier: async function (operation, changeFilter) {
      if (changeFilter) {
        this.fieldsFilter[3].loading = true
        this.fieldsFilter[3].items = [];
      }
      let operationPk = []
      for (let i = 0; i < operation.length; i++) {
        operationPk.push(operation[i].pk)
      }
      const responseCompaniCarrier = await OperationRepository.getCompaniesCarrierbyOperation(operationPk.join());
      this.carriersE = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.carriersE.push({
          pk: responseCompaniCarrier.data[i].pk,
          name: responseCompaniCarrier.data[i].carrier.name,
        });
        if (changeFilter) {
          this.fieldsFilter[3].items.push({
            pk: responseCompaniCarrier.data[i].carrier.name,
            name: responseCompaniCarrier.data[i].carrier.name,
          });
        }
      }
      if (changeFilter) {
        this.fieldsFilter[3].loading = false
      }
      if (this.fieldsFilter[3].items.length === 1 && this.flags.flagOnlyOneOperation) {
        this.fieldsFilter[3].value = this.fieldsFilter[3].items[0];
        this.fieldsFilter[3].show = false;
        this.flags.flagOnlyOneCarrier = true;
      } else {
        this.fieldsFilter[3].show = true;
        this.flags.flagOnlyOneCarrier = false;
      }
    },
    // List unit transport of the operation
    getExtraDataByOperationUnitTransport: async function (operation) {
      this.loadingFormUnitTransport = true
      const responseUnitTransport = await OperationRepository.getTransportUnityByOperation(operation);
      this.unidadesE = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.unidadesE.push({
          pk: responseUnitTransport.data[i].pk,
          name: responseUnitTransport.data[i].transport_unit.tractos[0].name + ' / ' + responseUnitTransport.data[i].transport_unit.cisterns[0].name,
        });
      }
      this.loadingFormUnitTransport = false
    },
    // List drivers of the operation
    getExtraDataByOperationDriver: async function (operation) {
      const responseDriver = await OperationRepository.getDriverByOperation(operation);
      this.conductoresE = responseDriver.data;
    },
    getExtraDataByOperationRuteClient: async function (client){
      this.fieldsFilter[2].loading = true;
      let clientPk = []
      for (let i = 0; i < client.length; i++) {
        clientPk.push(client[i].pk)
      }
      const responseOperation = await OperationRepository.getRute('',clientPk.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    // List route of the operation
    getExtraDataByOperationRute: async function (operation, changeFilter){
      this.fieldsFilter[2].loading = true;
      let operationPk = []
      for (let i = 0; i < operation.length; i++) {
        operationPk.push(operation[i].pk)
      }
      const responseOperation = await OperationRepository.getRute(operationPk.join());
      if(changeFilter) {
        this.fieldsFilter[2].items = responseOperation.data;
      } else {
        this.routeE = responseOperation.data;
      }
      this.fieldsFilter[2].loading = false;
      if (this.fieldsFilter[2].items.length === 1 && this.flags.flagOnlyOneOperation) {
        this.fieldsFilter[2].value = this.fieldsFilter[2].items[0];
        this.fieldsFilter[2].show = false;
        this.flags.flagOnlyOneRoute = true;
      } else {
        this.fieldsFilter[2].show = true;
        this.flags.flagOnlyOneRoute = false;
      }
    },
    confirmOrigin(event){
      if(event.length > 0) {
        this.dataItem.latitude = event[0].toFixed(9);
        this.dataItem.longitude = event[1].toFixed(9);
        this.dataItem.location_origin.coordinates = [event[0].toFixed(9),event[1].toFixed(9)]
      } else {
        this.dataItem.location_origin.coordinates = []
      }
    },
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){
      this.fieldsFilter[1].loading = true;
      let clientName = []
      for (let i = 0; i < client.length; i++) {
        clientName.push(client[i].name)
      }
      const responseOperation = await OperationRepository.getOperationsList(clientName.join());
      this.fieldsFilter[1].items = responseOperation.data;
      this.fieldsFilter[1].loading = false;
    },
    getExtraDataByOperationLocation: async function (operation) {
      const responseLocations = await CheckListRepository.getLocations(operation);
      this.lugaresE = responseLocations.data;
    },
    isObject (val) { // optional
      if (val === null) {
        return false
      }
      return ((typeof val === 'function') || (typeof val === 'object'))
    },
    save: async function () {
      if (this.$refs.formListCheckList.validate()) {
        this.loadingData = true;
        let data = {
          operation: this.dataItem.operation.pk,
          company_shipment: this.dataItem.company_shipment.pk,
          inspector: this.dataItem.inspector.pk,
          supervisor: this.dataItem.supervisor.pk,
          driver: this.dataItem.nombreConductor.pk,
          transport_unit: this.dataItem.unidadTransporte.pk,
          route: this.dataItem.route.pk,
          // location: this.dataItem.location.pk
        }
        try {
          await CheckListRepository.patch(data, this.dataItem.id);
          this.dialogEditView = false;
          this.getData();
          this.$emit('NotificationSuccess', '');
          this.$refs.tableCheckList.cleanSelected();
        } catch (error) {
          this.showErrorsAysncHttp(error)
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formListCheckList.validate(true);
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    submitValidation: async function () {
      this.dialogValidation = false;
      this.loadingData = true;
      let data = {
        supervisor_signature: AuthorizationRepository.getExtraDataLocalUser().type,
        state: 'review',
      };
      try {
        for (let i = 0; i < this.listSelected.length; i++) {
          await CheckListRepository.patch(data, this.listSelected[i].id);
        }
        this.$emit('NotificationSuccess', '');
        this.$refs.tableCheckList.cleanSelected();
        this.getData();
      } catch (error) {
        this.showErrorsAysncHttp(error)
      } finally {
        this.loadingData = false;
      }
    },
    getDatailCheckList: async function (id) {
      this.loadingSections = true;
      this.listDetalles = [];
      this.dataItem.location_origin = {
        coordinates : [this.dataItem.latitude,this.dataItem.longitude]
      }
      const responseSection = await CheckListRepository.getCheckListSectionItemns(id);
      this.listDetalles.push(responseSection.data.DOCUMENTOS_DEL_CONDUCTOR);
      this.listDetalles.push(responseSection.data.EQUIPOS_DE_PROTECCIÓN_PERSONAL);
      this.listDetalles.push(responseSection.data.DOCUMENTOS_DE_LA_UNIDAD);
      this.listDetalles.push(responseSection.data.REVISIÓN_DEL_TRACTO);
      this.listDetalles.push(responseSection.data.CAMARAS_DE_SEGURIDAD_EN_TRACTO);
      this.listDetalles.push(responseSection.data.BOTIQUIN_EN_CABINA);
      this.listDetalles.push(responseSection.data.SUMINISTROS_Y_O_ELEMENTOS_DE_LIMPIEZA);
      this.listDetalles.push(responseSection.data.REVISIÓN_DE_LA_CISTERNA);
      this.listDetalles.push(responseSection.data.SISTEMA_BOTTOM_LOADING);
      this.listDetalles.push(responseSection.data.OBSERVACIONES_ESTRUCTURALES);
      this.listDetalles.push(responseSection.data.KIT_ANTIDERRAME_DE_LA_CISTERNA);
      this.listDetalles.push(responseSection.data.VERIFICACIÓN_DE_LLANTAS);
      const responseCheckListDetail = await CheckListRepository.getCheckListDetailByOption(id, "detail");
      this.dataItemDetail = Object.assign({}, responseCheckListDetail.data);
      this.loadingSections = false;
    },
    itemRowBackground(item) {
      if (!item) return;
      if (item.state === "NC") return "style-1";
      if (item.observation_lifting !== "") return "style-2";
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
        this.informationImageOverlay = 'FECHA Y HORA: ' + info;
      }
      this.overlayImage = true;
    },
    showEditDialogItem(item) {
      this.dialogEditItem = true;
      this.dataItemSection = Object.assign({}, item);
    },
    editItemCheckList: async function () {
      let item = {
        state: this.dataItemSection.state,
        observation_description: this.dataItemSection.observation,
        due_date: this.dataItemSection.due_date,
        compliance_image: '',
        non_compliance_image: ''
      };
      if (!isNullBlankUndefined(this.imageItem)) {
        for (let i = 0; i < this.imageItem.length; i++) {
          await CheckListRepository.postImageChecklist({
            checklist_section_item: this.dataItemSection.id,
            image: this.imageItem[i],
            label: "IMAGEN DE EVIDENCIA - CHECK"
          });
        }
        this.imageItem = null;
      }
      try {
        await CheckListRepository.patchItemSection(item, this.dataItemSection.id)
        this.$emit('NotificationSuccess', '');
        this.getDatailCheckList(this.dataItem.id);
      } catch (e) {
        this.showErrorsAysncHttp(e)
      }
    },
    changeOperation(){
      this.getExtraDataByOperationCarrier(this.dataItem.operation.pk, false)
      this.getExtraDataByOperationSupervisor(this.dataItem.operation.pk)
      this.getExtraDataByOperationInspector(this.dataItem.operation.pk)
      this.getExtraDataByOperationLocation(this.dataItem.operation.pk)
      this.getExtraDataByOperationDriver(this.dataItem.operation.pk)
      this.getExtraDataByOperationUnitTransport(this.dataItem.operation.pk)
      this.getExtraDataByOperationRute(this.dataItem.operation.pk, false)
    },
    configHeaderCheckList(params){
      this.dataItem.nombreConductor = {
        driver: { name: params.driver.name },
        pk: params.driver.id,
      };
      this.dataItem.operation = {
        pk: '',
        name: params.operation.name,
      }
      for(let i = 0; i< this.operacionesE.length; i++){
        if (this.operacionesE[i].pk === params.operation.pk) {
          this.dataItem.operation.pk = this.operacionesE[i].pk
        }
      }
      this.dataItem.unidadTransporte = {
        name: params.transport_unit.tractos[0] + ' / ' + params.transport_unit.cisterns[0],
        pk: params.transport_unit.id
      }
      this.changeOperation();
    },
    showErrorsAysncHttp (error) {
      try {
        if (!isNullBlankUndefined(error.response.data) && !isNullBlankUndefined(error.response.data.message) ) {
          this.$emit('NotificationError', error.response.data.message)
          return
        }
        if (!isNullBlankUndefined(error.response.data) && !isNullBlankUndefined(error.response.data.error) && !isNullBlankUndefined(error.response.data.message)) {
          this.$emit('NotificationError', error.response.data.error.message)
        }
      } catch {
        this.$emit('NotificationError', '')
      }
    }
  },
};
</script>
<style>
.style-1 {
  background-color: rgb(235, 202, 202);
}
.style-2 {
  background-color: rgb(200, 238, 183);
}
.showImageOverlay {
  margin-bottom: 1rem;
  margin-left: 5rem;
  margin-right: 5rem;
}
</style>
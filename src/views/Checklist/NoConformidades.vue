<template>
  <div>
    <table-view-layout
      ref="tableNoConformidades"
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
      :title-page="'Listado de No Conformidades'"
      :item-key-table="'pk'"
      :tabs-filter-list="tabsFilterList"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <modal-action-image
      :dialog="dialogLevantar"
      :title-modal="'LEVANTAR OBSERVACIÓN'"
      :icon-modal="'mdi-arrow-up-bold-circle'"
      :text-field="textFieldLevantar"
      :file-input="fileInput"
      :subtitle-modal="subtitleModalLevantar"
      :text-action="'LEVANTAR OBSERVACIÓN'"
      :show-actions="showActionsDialogLevantar"
      :aux-button="auxButton"
      @cancel="
        dialogLevantar = false;
        textFieldLevantar.value = '';
        fileInput.value = null;
      "
      @submit="submitLevantar"
    />
    <modal-action-image
      :dialog="dialogAmpliar"
      :title-modal="'AMPLIAR ITEM'"
      :subtitle-modal="subtitleModalAmpliar"
      :icon-modal="'mdi-checkbox-marked'"
      :text-field="textFieldAmpliar"
      :date-input="dateInputAmpliar"
      :text-action="'Ampliar'"
      :show-actions="showActionsDialogAmpliar"
      @cancel="
        dialogAmpliar = false;
        textFieldAmpliar.value = '';
      "
      @submit="submitAmpliar"
    />
    <modal-action-image
        :dialog="dialogReview"
        :title-modal="titleModalReview"
        :icon-modal="'mdi-checkbox-marked'"
        :text-field="textFieldReview"
        :text-action="'GUARDAR'"
        :show-actions="true"
        @cancel="
        dialogReview = false;
        textFieldReview.value = '';
      "
        @submit="submitReviewChooseOption"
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
        <v-card-text class="pt-10">
          <v-form
            ref="formNoConformidad"
            v-model="valid"
            lazy-validation
            @submit.prevent
          >
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                <v-text-field
                  v-model="dataItem.item.check_list"
                  label="NÚMERO DE CHECKLIST"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                <v-text-field
                  v-model="dataItem.item.transport_unit"
                  label="PLACA DE UNIDAD"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                <v-text-field
                  v-model="dataItem.item.transport_company"
                  label="EMPRESA"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                <v-text-field
                  v-model="dataItem.item.section"
                  label="SECCIÓN"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
            </v-row>
            <v-row>
              <v-text-field
                v-model="dataItem.item.check_list_item"
                label="ITEM"
                class="mx-3"
                dense
                outlined
                readonly
              />
            </v-row>
            <v-row>
              <v-text-field
                v-model="dataItem.item.observation_description"
                label="OBSERVACIÓN"
                class="mx-3"
                dense
                outlined
                readonly
              />
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="6" class="pa-0">
                <v-text-field
                  v-model="dataItem.item.severity"
                  label="SEVERIDAD"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="6" class="pa-0">
                <v-text-field
                  v-model="dataItem.item.due_date"
                  label="FECHA DE VENCIMIENTO"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="6" class="pa-0">
                <v-text-field
                  v-model="dataItem.state"
                  label="ESTADO"
                  class="mx-3"
                  dense
                  outlined
                  readonly
                />
              </v-col>
            </v-row>
            <v-row class="ma-2 pb-2">
                <span
                  v-if="dataItem.reason_extension !== '' &&
                  dataItem.reason_extension !== null &&
                  dataItem.reason_extension !== undefined" >
                  DATOS DE AMPLIACIÓN
                </span>
            </v-row>
            <v-row
              v-if="dataItem.reason_extension !== '' &&
              dataItem.reason_extension !== null &&
              dataItem.reason_extension !== undefined"
              >
                <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                  <v-text-field
                    v-model="dataItem.reason_extension"
                    label="MOTIVO DE AMPLIACIÓN"
                    class="mx-3"
                    dense
                    :loading="loadingSections"
                    outlined
                    readonly
                  />
                </v-col>
                <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                  <v-text-field
                    v-model="dataItem.extensions_made"
                    label="NÚMERO DE AMPLIACAIONES"
                    class="mx-3"
                    dense
                    outlined
                    :loading="loadingSections"
                    readonly
                  />
                </v-col>
            </v-row>
            <v-row class="ma-2 pb-2">
                <span v-if="dataItem.state === 'Levantado'" >DATOS DEL LEVANTAMIENTO DE LA OBSERVACIÓN</span>
            </v-row>
            <v-row v-if="dataItem.state === 'Levantado'">
                <v-col cols="12" :md="4" :lg="4" sm="6" class="pa-0">
                  <v-text-field
                    v-model="dataItem.updated_by"
                    label="LEVANTADA POR"
                    class="mx-3"
                    dense
                    :loading="loadingSections"
                    outlined
                    readonly
                  />
                </v-col>
                <v-col cols="12" :md="4" :lg="4" sm="6" class="pa-0">
                  <v-text-field
                    v-model="dataItem.updated"
                    label="FECHA Y HORA"
                    class="mx-3"
                    dense
                    outlined
                    :loading="loadingSections"
                    readonly
                  />
                </v-col>
                <v-col cols="12" :md="4" :lg="4" sm="6" class="pa-0">
                  <v-text-field
                    v-model="dataItem.observation_lifting"
                    label="COMENTARIO"
                    class="mx-3"
                    dense
                    outlined
                    :loading="loadingSections"
                    readonly
                  />
                </v-col>
            </v-row>
            <v-card-subtitle class="pt-0"> Datos de auditoría </v-card-subtitle>
            <v-row>
              <v-col cols="12" :md="12" :lg="12" sm="12" class="pa-2">
                <v-text-field
                  label="FECHA Y HORA DE CREACIÓN"
                  v-model="dataItem.created"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              </v-col>
            </v-row>
            <!--v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-text-field
                  label="REGISTRO EDITADO POR"
                  v-model="dataItem.updated_by"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-text-field
                  label="FECHA Y HORA DE ÚLTIMA MODIFICACIÓN"
                  v-model="dataItem.updated"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              </v-col>
            </v-row-->
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-spacer />
          <v-btn
            :loading="loadingSections"
            color="third"
            dark
            @click="getPictureEvidence(dataItem.pk)"
          >
            <v-icon left> mdi-folder-image </v-icon>
            NO CONFORMIDAD
          </v-btn>
          <v-btn
            v-if="dataItem.non_compliance_image !== ''"
            :loading="loadingSections"
            color="third"
            dark
            @click="configureShowOverlayImage('IMAGEN DE NO CONFORMIDAD',dataItem.non_compliance_image, dataItem.created)"
          >
            <v-icon left> mdi-folder-image </v-icon>
            NO CONFORMIDAD
          </v-btn>
          <v-btn
            v-if="dataItem.state === 'Levantado' && dataItem.observation_lifting_image !== ''"
            :loading="loadingSections"
            color="third"
            dark
            @click="configureShowOverlayImage('IMAGEN DE LEVANTAMIENTO DE INFORMACION', dataItem.observation_lifting_image, dataItem.updated)"
          >
            <v-icon left> mdi-folder-image </v-icon>
            LEVANTAMIENTO DE INFORMACION
          </v-btn>
          <v-btn
              v-if="(dataItem.state === 'Levantado'||dataItem.state === 'Aceptado') && dataItem.showPictures"
              :loading="loadingSections"
              color="third"
              dark
              @click="getPictureEvidenceNonCompliance()"
          >
            <v-icon left> mdi-folder-image </v-icon>
            LEVANTAMIENTO DE INFORMACION
          </v-btn>
          <v-btn
              v-if="showOperation === 'review'"
              :loading="loadingSections"
              color="second"
              dark
              @click="submitReview('P')"
          >
            RECHAZAR
          </v-btn>
          <v-btn
              v-if="showOperation === 'review'"
              :loading="loadingSections"
              color="primary"
              dark
              @click="submitReview('AC')"
          >
            <v-icon left> mdi-checkbox-marked </v-icon>
            ACEPTAR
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
    </v-dialog>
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
    <v-dialog v-model="dialogHistory" max-width="1200" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>HISTORIAL</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="dialogHistory = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-data-table
            :items="listHistory"
            :headers="headerHistory"
            :group-by="'checklist_number'"
            :sort-field="'checklist_number'"
            :sort-desc="true"
            :loading="loadingHistory"
        >
          <template v-slot:[`item.state`]="{ item }">
            <span v-if="item.state==='pending'">
              LEVANTADO
            </span>
            <span v-if="item.state==='rejected'">
              RECHAZADO
            </span>
            <span v-if="item.state==='accepted'">
              ACEPTADO
            </span>
          </template>
          <template v-slot:[`item.comment_history`]="{ item }">
            <span v-if="item.comment_history!==''">
              {{item.comment_history}}
            </span>
            <span v-else>
              -
            </span>
          </template>
          <template v-slot:[`item.images`]="{ item }">
            <span v-if="item.images.length===0">
              -
            </span>
            <v-btn
                v-else
                icon
                @click="getPictureEvidenceNonComplianceHistory(item.images)"
            >
              <v-icon> mdi-folder-image </v-icon>
            </v-btn>
          </template>
        </v-data-table>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import NoComplianceModel from "../../models/checklist-module/noCompliance.js";
import CheckListDetailModel from "../../models/checklist-module/detailCheckList.js";
import CheckListSectionItemModel from "../../models/checklist-module/sectionitemChecklist.js";
import UserPermissionModel from "../../models/documentary-module/userPermission.js";
import { isNullBlankUndefined } from '../../util/reviewData.js';
import {createURL} from "../../util/helpers";
import moment from "moment";
import {mapState} from "vuex";
const NonComplianceRepository = RepositoryFactory.get("noCompliance");
const CheckListRepository = RepositoryFactory.get("checklist");
const OperationRepository = RepositoryFactory.get("operation");
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const CompanyRepository = RepositoryFactory.get("company");
const AuthorizationRepository = RepositoryFactory.get("authentication");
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
        AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.checklist-view_noncompliance_web')
    ) {
      next();
    } else {
      next('401');
    }
  },
  name: "CheckList-No-Conformidades",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      if (this.showOperation === 'review')
        return "REVISAR ITEM : " + this.dataItem.item.check_list_item
      return "DETALLE DE : " + this.dataItem.item.check_list_item
    },
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    dialogGalleryEvidence: false,
    listGallery: [],
    selected: [],
    dataItem: new NoComplianceModel(),
    dataItemDefault: new NoComplianceModel(),
    dataItemDetail: new CheckListDetailModel(),
    dataItemDefaultDetail: new CheckListDetailModel(),
    dataItemSection: new CheckListSectionItemModel(),
    dataItemDefaultSection: new CheckListSectionItemModel(),
    headersTable: FactoryHeader.get("noConformidades"),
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
    dialogLevantar: false,
    dialogAmpliar: false,
    dialogReview: false,
    textFieldLevantar: {
      show: true,
      label: "AGREGUE UN COMENTARIO PARA LEVANTAR LA OBSERVACIÓN",
      value: "",
      required: true,
      rule: [(v) => !!v || 'Este campo es requerido'],
    },
    fileInput: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      accept: 'image/png, image/jpeg, image/bmp',
      value: null,
      multiple: true
    },
    textFieldReview: {
      show: true,
      label: "AGREGUE UN COMENTARIO",
      value: "",
      required: true,
      rule: [(v) => !!v || 'Este campo es requerido'],
    },
    textFieldAmpliar: {
      show: true,
      label: "AGREGUE EL MOTIVO DE AMPLIACIÓN",
      value: "",
      required: true,
      rule: [(v) => !!v || 'Este campo es requerido'],
    },
    dateInputAmpliar: {
      show: true,
      label: "INGRESE FECHA DE AMPLIACIÓN",
      value: "",
      menu: false,
      required: true,
      rule: [(v) => !!v || 'Este campo es requerido'],
    },
    showActionsDialogLevantar: true,
    showActionsDialogReview: true,
    showActionsDialogAmpliar: true,
    fieldModalEditView: [],
    dialogEditView: false,
    valid: false,
    loadingBtn: false,
    operacionesE: [],
    carriersE: [],
    listEstado: [
      { pk: "P", name: "PENDIENTE" },
      { pk: "PV", name: "POR VENCER" },
      { pk: "A", name: "AMPLIADO" },
      { pk: "V", name: "VENCIDO" },
      { pk: "L", name: "LEVANTADO" },
      { pk: "AC", name: "ACEPTADO" },
    ],
    severity_filter_list: [
      { pk:'low', name: 'Baja' },
      { pk:'middle', name: 'Media' },
      { pk:'high', name: 'Alta' },
    ],
    overlayImage: false,
    dialogEditItem: false,
    loadingSections: false,
    showImageOverlay: "",
    titleImageOverlay: "",
    informationImageOverlay: "",
    tabsFilterList: [],
    listSelected: [],
    menu2: false,
    subtitleModalAmpliar: {
      value1: '',
      value2: '',
    },
    subtitleModalLevantar: {
      value1: ''
    },
    titleModalReview: '',
    userRequest: new UserPermissionModel(),
    flagOnlyOneOperation: false,
    flagOnlyOneRoute: false,
    showOperation: 'detail',
    dialogHistory: false,
    listHistory: [],
    auxButton: null,
    headerHistory: FactoryHeader.get("noConformidadesHistory"),
    loadingHistory: false,
  }),
  created() {
    this.userRequest = Object.assign({}, AuthorizationRepository.getLocalUser());
    this.auxButton = {
      action: () => {
        this.getPictureEvidence(this.listSelected[0].pk);
      },
      icon: 'mdi-folder-image',
      color: 'second',
      loading: false,
      label: 'NO CONFORMIDAD'
    }
    this.btnsRight = [
      {
        icon: "mdi-information-variant",
        description: "DETALLE",
        action: (params) => {
          this.dataItem = Object.assign({}, params[0]);
          this.getDetailNoConformidad(this.dataItem.pk, 'detail');
          this.dialogEditView = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-arrow-up-bold-circle",
        description: "LEVANTAR",
        action: (params) => {
          this.textFieldLevantar.value = ''
          this.fileInput.value = null
          this.listSelected = params;
          this.subtitleModalLevantar.value1 = params[0].item.check_list_item;
          this.dialogLevantar = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-raise_obs_noncompliance'),
        ruleActivate: (data) => data.length === 1 && data[0].state !== 'Levantado' && data[0].state !== 'Aceptado',
      },
      {
        icon: "mdi-calendar-plus",
        description: "AMPLIAR",
        action: (params) => {
          this.textFieldAmpliar.value = ''
          this.dateInputAmpliar.value = ''
          this.listSelected = params;
          if (params[0].item.extensions_made === 0){
            this.subtitleModalAmpliar.value1 = 'PRIMERA AMPLIACIÓN: '
            this.dateInputAmpliar.show = false;
          }
          if (params[0].item.extensions_made === 1){
            this.subtitleModalAmpliar.value1 = 'SEGUNDA AMPLIACIÓN: '
            this.dateInputAmpliar.show = false;
          }
          if (params[0].item.extensions_made === 2){
            this.subtitleModalAmpliar.value1 = 'TERCERA AMPLIACIÓN: '
            this.dateInputAmpliar.show = true;
          }
          this.subtitleModalAmpliar.value1 = this.subtitleModalAmpliar.value1 + params[0].item.check_list_item;
          this.subtitleModalAmpliar.value2 = 'FECHA DE VENCIMIENTO: ' + params[0].item.due_date;
          this.dialogAmpliar = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-extend_noncompliance'),
        ruleActivate: (data) => data.length === 1 && data[0].state !== 'Levantado' && data[0].state !== 'Aceptado' && data[0].item.extensions_made < 3,
      },
      {
        icon: "mdi-checkbox-marked",
        description: "ACEPTAR O RECHAZAR",
        action: (params) => {
          this.dataItem = Object.assign({}, params[0]);
          this.getDetailNoConformidad(this.dataItem.pk, 'review');
          this.dialogEditView = true;
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-accept_observation_lifting'),
        ruleActivate: (data) => data.length === 1 && data[0].state === 'Levantado',
      },
      {
        icon: "mdi-history",
        description: "HISTORIAL DE LEVANTAMIENTO",
        action: () => {
          this.getHistory();
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-accept_observation_lifting'),
        ruleActivate: () => true,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          this.btnsRight[5].loading = true;
          NonComplianceRepository.getListDataGeneral(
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
            this.fieldsFilter[9].value,
            this.fieldsFilter[10].value,
            this.fieldsFilter[11].value
          ).then(({ data }) => {
            createURL("REPORTE_DE_NO_CONFORMIDADES", data, 'xlsx')
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationError', 'No se encontraron resultados')
          }).finally(()=>{
            this.btnsRight[5].loading = false;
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
          this.btnsRight[6].loading = true;
          NonComplianceRepository.getListDataGeneral(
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
            this.fieldsFilter[9].value,
            this.fieldsFilter[10].value,
            this.fieldsFilter[11].value
          ).then(({ data }) => {
            createURL("REPORTE_DE_NO_CONFORMIDADES", data, 'pdf')
            this.$emit('NotificationSuccess', '')
          }).catch((error) => {
            this.showErrorsAysncHttp(error)
          }).finally(()=>{
            this.btnsRight[6].loading = false;
          });
        },
        show: this.userRequest.user_permissions.includes('authentication.checklist-export_report'),
        loading: false,
        ruleActivate: () => true,
      },
    ];
    this.tabsFilterList = [
      /** Valor anterior TODOS this.fieldsFilter[10].value = "", 
       * Valor anterior this.fieldsFilter[10].value = { pk: "P", name: "PENDIENTE" } - igual con los demás
       * Cuando la opción en filtro es multiple, vuetify envía la data como array
       * Por es hay que encerrar el valor del filtro en [] para poder pasarlo por el EP y hacer el for loop
       */ 
      {
        name: "TODOS",
        action: () => {
          this.fieldsFilter[10].show = true
          this.fieldsFilter[10].value = [] 
          this.$refs.tableNoConformidades.cleanSelected();
          this.getData();
        },
      },
      {
        name: "PENDIENTE",
        action: () => {
          this.fieldsFilter[10].show = false
          this.fieldsFilter[10].value = [{ pk: "P", name: "PENDIENTE" }] 
          this.$refs.tableNoConformidades.cleanSelected();
          this.getData();
        },
      },
      {
        name: "POR VENCER",
        action: () => {
          this.fieldsFilter[10].show = false
          this.fieldsFilter[10].value = [{ pk: "PV", name: "POR VENCER" }]
          this.$refs.tableNoConformidades.cleanSelected();
          this.getData();
        },
      },
      {
        name: "AMPLIADO",
        action: () => {
          this.fieldsFilter[10].show = false
          this.fieldsFilter[10].value = [{ pk: "A", name: "AMPLIADO" }]
          this.$refs.tableNoConformidades.cleanSelected();
          this.getData();
        },
      },
      {
        name: "VENCIDO",
        action: () => {
          this.fieldsFilter[10].show = false
          this.fieldsFilter[10].value = [{ pk: "V", name: "VENCIDO" }]
          this.$refs.tableNoConformidades.cleanSelected();
          this.getData();
        },
      },
      {
        name: "LEVANTADO",
        action: () => {
          this.fieldsFilter[10].show = false
          this.fieldsFilter[10].value = [{ pk: "L", name: "LEVANTADO" }]
          this.$refs.tableNoConformidades.cleanSelected();
          this.getData();
        },
      },
      {
        name: "ACEPTADO",
        action: () => {
          this.fieldsFilter[10].show = false
          this.fieldsFilter[10].value = [{ pk: "AC", name: "ACEPTADO" }]
          this.$refs.tableNoConformidades.cleanSelected();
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
            // this.getExtraDataOperationByClient(params.name)
            // this.getExtraDataByOperationRuteClient(params.pk)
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
        show: true,
        change: params => {
          if (params !== null && params!==undefined){
            this.getExtraDataByOperationCarrier(params)
            this.getExtraDataByOperationUnitTransport(params)
            this.getExtraDataChecklistNumber(params)
            this.getExtraDataByOperationRute(params)
            // this.getExtraDataByOperationCarrier(params.pk)
            // this.getExtraDataByOperationUnitTransport(params.pk)
            // this.getExtraDataChecklistNumber(params.operation_id)
            // this.getExtraDataByOperationRute(params.pk)
          } else {
            this.getExtraDataByOperationCarrier('')
            this.getExtraDataByOperationUnitTransport('')
            this.getExtraDataChecklistNumber("")
            this.getExtraDataByOperationRute("")
          }
          this.fieldsFilter[2].value = ''
          this.fieldsFilter[3].value = ''
          this.fieldsFilter[4].value = ''
          this.fieldsFilter[5].value = ''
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
        multiple: true,
        loading: false,
        show: true,
        change: params => {
          if (params !== null && params!==undefined){
            this.getExtraDataByCompanyUnitTransport(params)
            // this.getExtraDataByCompanyUnitTransport(params.carrier)
          } else {
            this.getExtraDataByCompanyUnitTransport('')
          }
          this.fieldsFilter[4].value = ''
        },
      },
      {
        type: "combobox",
        label: "PLACAS",
        value: "",
        loading: false,
        items: [],
        multiple: true,
        show: true,
      },
      {
        type: "combobox",
        label: "CHECKLIST",
        value: "",
        loading: false,
        items: [],
        multiple: true,
        show: true,
      },
      {
        type: "combobox",
        label: "SEVERIDAD",
        value: "",
        multiple: true,
        items: this.severity_filter_list,
        show: true,
      },
      {
        type: "datepicker",
        label: "FECHA DE CREACIÓN",
        value: null,
        range: true,
        menu: false,
      },
      {
        type: "datepicker",
        label: "FECHA DE VENCIMIENTO",
        value: null,
        range: false,
        menu: false,
      },
      {
        type: "combobox",
        label: "SECCIÓN",
        value: "",
        items: [],
        multiple: true,
        show: true,
      },
      {
        type: "combobox",
        label: "ESTADO",
        value: "",
        multiple: true,
        items: this.listEstado,
        show: true,
      },
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
    ];
    this.getData();
    this.getExtraData();
    this.getExtraDataSections()
    this.getExtraDataChecklistNumber("");
    this.getExtraDataCompanies();
  },
  methods: {
    getExtraDataCompanies: async function () {
      const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
      this.fieldsFilter[0].items = responseCompanies.data;
      if (responseCompanies.data.length === 1) {
        this.fieldsFilter[0].show = false;
      }
    },
    getPictureEvidence: async function (id) {
      this.dialogGalleryEvidence = true;
      const response = await CheckListRepository.getEvidence(id, "IMAGEN DE EVIDENCIA - CHECK");
      this.listGallery = response.data;
    },
    getPictureEvidenceNonCompliance: async function () {
      this.dialogGalleryEvidence = true;
      this.listGallery = this.dataItem.liftingsPictures;
    },
    getPictureEvidenceNonComplianceHistory(images){
      this.dialogGalleryEvidence = true;
      this.listGallery = images;
    },
    getHistory: async function (){
      this.dialogHistory = true;
      this.loadingHistory = true;
      const response =  await CheckListRepository.getChecklistLifting();
      this.listHistory = response.data.map((item)=>{
        item = Object.assign(item,{
          comment_history: item.state === 'rejected'?
              item.rejection_comment:item.observation_lifting
        });
        return item;
      });
      this.loadingHistory = false;
    },
    getData: async function () {
      this.loadingData = true;
      try {
        NonComplianceRepository.cancelNonComplianceRequest()
        const response = await NonComplianceRepository.getListDataGeneral(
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
          this.fieldsFilter[9].value,
          this.fieldsFilter[10].value,
          this.fieldsFilter[11].value
        );
        this.dataTable = []
        for (let i = 0; i < response.data.results.length; i++ ){
          let e = {
            days_expired: moment().diff(moment(response.data.results[i].item.due_date), 'days')
          }
          response.data.results[i] = Object.assign(response.data.results[i],e);
          this.dataTable.push(response.data.results[i])
        }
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
        if(this.fieldsFilter[10].value !== undefined && this.fieldsFilter[10].value.pk === 'V') {
          this.headersTable = FactoryHeader.get("noConformidadesExtended")
        } else {
          this.headersTable = FactoryHeader.get("noConformidades")
        }
      }
    },
    getDetailNoConformidad: async function (id, operation) {
      this.loadingSections = true
      this.showOperation = operation;
      const responseDetailSection = await CheckListRepository.getDetailItemSection(id);
      this.dataItem.non_compliance_image = responseDetailSection.data.non_compliance_image
      this.dataItem.observation_lifting_image = responseDetailSection.data.observation_lifting_image
      const responseNoCompliance = await NonComplianceRepository.getNoComplianceDetailByOption(responseDetailSection.data.id, 'detail');
      this.dataItem.observation_lifting = responseNoCompliance.data.item.observation_lifting
      this.dataItem.updated = responseNoCompliance.data.item.updated
      this.dataItem.updated_by = responseNoCompliance.data.item.updated_by
      this.dataItem.extensions_made = responseDetailSection.data.extensions_made
      this.dataItem.reason_extension = responseDetailSection.data.reason_extension
      this.dataItem.liftings = responseNoCompliance.data.liftings
      this.dataItem.state = responseNoCompliance.data.state
      if(!isNullBlankUndefined(responseNoCompliance.data.liftings)){
        let filterState = this.dataItem.state === 'Aceptado'?'accepted':'pending';
        let lev_pictures_tmp = responseNoCompliance.data.liftings.filter((item)=>{
          return item.state === filterState;
        });
        if (lev_pictures_tmp.length === 0){
          this.dataItem.showPictures = false;
        } else {
          let item_pending = lev_pictures_tmp[lev_pictures_tmp.length-1];
          if (!isNullBlankUndefined(item_pending.images)&&item_pending.images.length>0){
            this.dataItem.showPictures = true;
            this.dataItem.liftingsPictures = item_pending.images;
          } else {
            this.dataItem.showPictures = false;
          }
        }
      } else {
        this.dataItem.showPictures = false;
      }
      this.loadingSections = false
    },
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.fieldsFilter[1].items = responseOperation.data;
      if (this.fieldsFilter[1].items.length === 1) {
        this.flagOnlyOneOperation = true
        this.fieldsFilter[1].show = false
        this.getExtraDataByOperationCarrier(this.fieldsFilter[1].items[0].pk)
        this.getExtraDataChecklistNumber(this.fieldsFilter[1].items[0].pk)
        this.getExtraDataByOperationRute(this.fieldsFilter[1].items[0].pk)
      } else {
        this.flagOnlyOneOperation = false
        this.getExtraDataByOperationCarrier('')
        this.getExtraDataChecklistNumber('')
        this.getExtraDataByOperationRute('')
      }
    },
    // List route of the operation
    getExtraDataByOperationRute: async function (operation){ // Filtro: Campo Ruta
      this.fieldsFilter[2].loading = true;
      let routePk = []
      for (let i = 0; i < operation.length; i++) {
          routePk.push(operation[i].pk)
      }
      const responseOperation = await OperationRepository.getRute(routePk.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
      if (this.fieldsFilter[2].items.length === 1 && this.flagOnlyOneOperation) {
        this.fieldsFilter[2].value = this.fieldsFilter[2].items[0];
        this.fieldsFilter[2].show = false;
        this.flagOnlyOneRoute = true;
      } else {
        this.fieldsFilter[2].show = true;
        this.flagOnlyOneRoute = false;
      }
    },
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){ // Actualiza filtro por nombre: operación
      this.fieldsFilter[1].loading = true;
      let operationByClienteName = []
      for (let i = 0; i < client.length; i++) {
        operationByClienteName.push(client[i].name);
      }
      const responseOperation = await OperationRepository.getOperationsList(operationByClienteName.join());
      this.fieldsFilter[1].items = responseOperation.data;
      this.fieldsFilter[1].loading = false;
    },
    getExtraDataByOperationRuteClient: async function (client){ //Actualiza el filtro por pk: operación
      this.fieldsFilter[2].loading = true;
      let operationRoutClientPk = [];
      for (let i = 0; i < client.length; i++) {
        operationRoutClientPk.push(client[i].pk);
      }
      const responseOperation = await OperationRepository.getRute('',operationRoutClientPk.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    getExtraDataByOperationCarrier: async function (operation) { // Filtro: Empresa de Transporte
      this.fieldsFilter[3].loading = true
      let carrierPk = []
      for (let i = 0; i < operation.length; i++) {
          carrierPk.push(operation[i].pk)
      }
      const responseCompaniCarrier = await OperationRepository.getCompaniesCarrierbyOperation(carrierPk.join());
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
    getExtraDataByOperationUnitTransport: async function (operation) { // Filtro - Placa - Revisar por que se vuelve a cargar al seleccionar una sola operacion
      this.fieldsFilter[4].loading = true
      let unitTransportIdPk = []
      for (let i = 0; i < operation.length; i++) {
        unitTransportIdPk.push(operation[i].pk)
      }
      const responseUnitTransport = await OperationRepository.getTransportUnityByOperationLite(unitTransportIdPk.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].transport_unit,
          name: responseUnitTransport.data[i].name,
        });
      }
      this.fieldsFilter[4].loading = false
      this.fieldsFilter[6].loading = false
    },
    getExtraDataByCompanyUnitTransport: async function (company) {
      if (company === "" || company === undefined) return;
      this.fieldsFilter[4].loading = true
      let transportUnitPk = []
      for (let i = 0; i < company.length; i++) {
        transportUnitPk.push(company[i].carrier)
      }
      const responseUnitTransport = await TransportUnitRepository.getTransportUnitByCompany(transportUnitPk.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].id,
          name: responseUnitTransport.data[i].tractos[0].name,
        });
      }
      this.fieldsFilter[4].loading = false
    },
    getExtraDataSections: async function () {
      const response = await CheckListRepository.getSectionsLite();
      this.fieldsFilter[9].items = response.data
    },
    getExtraDataChecklistNumber: async function (operation) { // Filtro: Checklist
      this.fieldsFilter[5].loading = true
      let checkListPk = []
      for (let i = 0; i < operation.length; i++) {
          checkListPk.push(operation[i].pk)
      }
      const response = await CheckListRepository.getCheckListLite(checkListPk.join());
      this.fieldsFilter[5].items = []
      for (let i = 0; i < response.data.length; i++) {
        this.fieldsFilter[5].items.push({
          pk: response.data[i].number,
          name: response.data[i].number,
        });
      }
      this.fieldsFilter[5].loading = false
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    isObject (val) {
      if (val === null) {
        return false
      }
      return ((typeof val === 'function') || (typeof val === 'object'))
    },
    configureShowOverlayImage(title, dataImage, info) {
      this.titleImageOverlay = title;
      this.showImageOverlay = dataImage;
      if (info===undefined||info===''||info===null) {
        this.informationImageOverlay = ''
      } else {
        this.informationImageOverlay = 'Fecha y Hora: ' + info;
      }
      this.overlayImage = true;
    },
    submitLevantar: async function () {
      this.loadingData = true;
      let itemSection = {
        observation_lifting: this.textFieldLevantar.value,
        observation_lifting_image: '',
        state: "C",
      };
      this.dialogLevantar = false;
      try {
        await CheckListRepository.patchItemSection(itemSection,this.listSelected[0].pk);
        const response = await CheckListRepository.postChecklistLifting({
          "state": "pending",
          "observation_lifting": this.textFieldLevantar.value,
          "rejection_comment": "",
          "non_compliance": this.listSelected[0].pk
        });
        if (!isNullBlankUndefined(this.fileInput.value)) {
          for (let i = 0; i < this.fileInput.value.length; i++) {
            try{
              console.log(this.fileInput.value[i])
              await NonComplianceRepository.postEvidence(
                  {
                    image: this.fileInput.value[i],
                    non_compliance_lifting: response.data.pk
                  });
            } catch (e) {
              console.log(e);
            }
          }
          this.fileInput.value = null;
        }
        this.$emit('NotificationSuccess', '')
        this.getData();
        this.$refs.tableNoConformidades.cleanSelected();
      } catch (error) {
        this.showErrorsAysncHttp(error);
        this.loadingData = false;
      }
    },
    submitReviewChooseOption: async function () {
      let state = this.titleModalReview === 'ACEPTAR LEVANTAMIENTO'?'AC':'P';
      this.loadingData = true;
      try {
        this.dialogReview = false;
        this.dialogEditView = false;
        await NonComplianceRepository.patchNoCompliance(this.dataItem.pk, null,{
          "state": state
        });
        if(!isNullBlankUndefined(this.dataItem.liftings)){
          let lev_pictures_tmp = this.dataItem.liftings.filter((item)=>{
            return item.state === 'pending';
          });
          if (lev_pictures_tmp.length !== 0){
            await CheckListRepository.patchChecklistLifting(
                lev_pictures_tmp[lev_pictures_tmp.length-1].pk,
                {
                  "state": state==='AC'?'accepted':'rejected',
                  "observation_lifting": state==='AC'?this.textFieldReview.value:'',
                  "rejection_comment": state==='AC'?'':this.textFieldReview.value
                }
            )
          }
        }
        this.getData()
        this.$refs.tableNoConformidades.cleanSelected();
        this.$emit('NotificationSuccess', '')
      } catch (error) {
        this.showErrorsAysncHttp(error)
      }
    },
    submitReview: async function (state) {
      this.textFieldReview.value = ''
      this.titleModalReview = state==='AC'?'ACEPTAR LEVANTAMIENTO':'RECHAZAR LEVANTAMIENTO';
      this.textFieldReview.label = state==='AC'?'AGREGUE UN COMENTARIO':'AGREGUE UNA RAZÓN DE RECHAZO'
      this.textFieldReview.required = state !== 'AC';
      this.dialogReview = true;
    },
    submitAmpliar: async function () {
      this.loadingData = true;
      try {
        if (this.listSelected[0].extensions_made !== 2) {
          await CheckListRepository.patchItemSection(
            { reason_extension: this.textFieldAmpliar.value }, 
            this.listSelected[0].pk
          )
        } else {
          await CheckListRepository.patchItemSection(
            { reason_extension: this.textFieldAmpliar.value,
              due_date: this.dateInputAmpliar.value }, 
            this.listSelected[0].pk
          )
        }
        this.getData()
        this.dialogAmpliar = false;
        this.$refs.tableNoConformidades.cleanSelected();
        this.$emit('NotificationSuccess', '')
      } catch (error) {
        this.showErrorsAysncHttp(error)
      } finally {
        this.loadingData = false;
      }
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
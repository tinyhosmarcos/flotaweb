<template>
  <div>
    <table-view-layout
        ref="tableCompanyProgram"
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
        :show-expand-row="false"
        :show-pagination="showPagination"
        :title-page="'REGISTRO DE PROGRAMACIONES'"
        :item-key-table="'pk'"
        :tabs-filter-list="tabsFilterList"
        :btns-right="btnsRight"
        @pageSizeChange="methodPageSize"
        @resetFilter="methodReset"
    />
    <v-dialog v-model="dialogPreConfigure" max-width="700" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>AGREGAR PROGRAMACIONES</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closePreConfigure" :disabled="loadingBtnPreConfigure">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-progress-linear v-if="loadingBtnPreConfigure" indeterminate></v-progress-linear>
        <v-card-subtitle class="mt-5">CONFIGURACIÓN DE PROGRAMACIÓN</v-card-subtitle>
        <v-card-text>
          <v-form ref="formViewPreConfigureDraft" v-model="validPreConfigure" lazy-validation @submit.prevent class="mt-3">
            <v-text-field
                v-model="numberVehiclesDraft"
                label="¿CUANTAS UNIDADES SE PROGRAMARAN?"
                class="mx-3"
                dense
                type="number"
                :rules="ruleNumber"
                outlined
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn
              color="primary"
              @click="savePreConfigure"
              :disabled="loadingBtnPreConfigure"
              :loading="loadingBtnPreConfigure">
            CONTINUAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAddGuideReaperture" max-width="700" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>AGREGAR NUEVOS REGISTROS DE PROGRAMACIÓN DE UNIDADES</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closeAddGuideReaperture" :disabled="loadingBtnAddGuideReaperture">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-progress-linear v-if="loadingBtnAddGuideReaperture" indeterminate></v-progress-linear>
        <v-card-text>
          <v-form ref="formViewDialogAddGuideReaperture" lazy-validation @submit.prevent class="mt-3">
            <v-text-field
                v-model="numberVehiclesDraft"
                label="¿CUANTAS UNIDADES ADICIONALES SE PROGRAMARAN?"
                class="mx-3"
                dense
                type="number"
                :rules="ruleNumber"
                outlined
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn
              color="primary"
              @click="saveReAperture"
              :disabled="loadingBtnAddGuideReaperture"
              :loading="loadingBtnAddGuideReaperture">
            CONTINUAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogDetailProgram"  persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>DETALLE DE PROGRAMACIÓN: {{dataItemProgram.name}}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closeDetailProgram(); closeNotification()" :disabled="loadingDataGuides">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-tabs v-if="activeTabs" v-model="tabSelect" show-arrows>
          <v-tab v-for="(tab,index) in tabsFilterListMethodology" :key="'tab' + tab+index" :value="'tabMethod-' + index" @click="changeTabSelectMethodology(tab)">
            {{ tab.name }}
          </v-tab>
        </v-tabs>
        <v-data-table
            v-model="selectedItemsGuide"
            :loading="loadingDataGuides"
            :headers="headerTableGuide"
            :items="dataTableGuide"
            show-expand
            :items-per-page="10"
            :item-key="'pk'"
            class="elevation-0 mx-3 mt-2">
          <template v-slot:expanded-item="{ headers, item }">
            <td :colspan="headers.length">
              <v-list-item v-for="(ch,i) in item.charge" :key="ch+i">
                <v-list-item-content>
                  <v-list-item-title>CISTERNA: {{ch.cistern.name}}</v-list-item-title>
                  <v-list-item-title>COMPARTIMIENTO: {{ch.cistern_compartiment.name}}</v-list-item-title>
                  <v-list-item-title>CAPACIDAD: {{formatInTemplate(ch.gallonage)}}</v-list-item-title>
                  <v-list-item-title>PRODUCTO: {{ch.product.name}}</v-list-item-title>
                  <div v-if="typeTable==='completed'||typeTable==='on_progress'||typeTable==='confirmed'">
                    <v-list-item-title v-if="item.methodology==='weight'"><v-chip>VOLUMEN DE CARGA A 60°: {{formatInTemplate(ch.quantity_60)}} gL</v-chip></v-list-item-title>
                    <v-list-item-title v-else><v-chip>VOLUMEN DE CARGA A OBS: {{formatInTemplate(ch.quantity)}} gL</v-chip></v-list-item-title>
                  </div>
                </v-list-item-content>
              </v-list-item>
            </td>
          </template>
          <template v-slot:[`item.shipment_company`]="{ item }">
            <span v-if="typeTable==='completed'||shipmentCompanyGuide.length===1">
              <span v-if="item.shipment_company!==null&&item.shipment_company!==undefined">
                {{item.shipment_company.name}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogShipmentCompany"
                :return-value.sync="item.shipment_company_aux"
                @close="miniDialogShipmentCompany=false"
                @save="updateShipmentCompanyGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.shipment_company!==null&&item.shipment_company!==undefined">
                {{item.shipment_company.name}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-combobox
                    class="mt-2"
                    :items="shipmentCompanyGuide"
                    item-text="name"
                    item-value="pk"
                    return-object
                    outlined
                    dense
                    v-model="item.shipment_company"
                    label="Seleccione una empresa"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.transport_unit`]="{ item }">
            <span v-if="typeTable==='completed'">
              <span v-if="item.transport_unit!==null&&item.transport_unit!==undefined">
                {{item.transport_unit.name}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialog"
                :return-value.sync="item.transport_unit_aux"
                @close="miniDialog=false"
                @save="updateUnitGuide(item)"
                @open="openUnitGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
                persistent
            >
              <span class="primary--text" v-if="item.transport_unit!==null&&item.transport_unit!==undefined">
                {{item.transport_unit.name}}
              </span>
              <span v-else class="primary--text">Click para editar</span>
              <template v-slot:input>
                <v-combobox
                    v-model="item.transport_unit_aux"
                    class="mt-2"
                    :items="unitsGuide"
                    item-text="name"
                    item-value="pk"
                    return-object
                    outlined
                    dense
                    label="UNIDAD"
                    @change="getListCompartiment(item.transport_unit_aux); selectTransportUnit(item.transport_unit_aux); methodologySelect = item.methodology;"
                />
                <v-select
                    v-if="item.transport_unit_aux!==null&&item.transport_unit_aux!==undefined"
                    v-model="cisternValues"
                    class="mt-2"
                    :items="compartimentCistern"
                    item-text="name"
                    item-value="pk"
                    return-object
                    outlined
                    multiple
                    dense
                    label="COMPARTIMIENTOS"
                />
                <div
                    v-if="item.transport_unit_aux!==null&&item.transport_unit_aux!==undefined&&
                    cisternValues!==null&&cisternValues!==undefined&&cisternValues.length!==0"
                >
                  <v-select
                      v-for="(ship_prod,index) in cisternValues"
                      :key="'ship_prod' + index"
                      v-model="ship_prod.product"
                      class="mt-2"
                      :items="productList"
                      item-text="name"
                      item-value="pk"
                      return-object
                      outlined
                      dense
                      :label="'PRODUCTO ' + ship_prod.name"
                  />
                  <v-select
                      v-model="methodologySelect"
                      class="mt-2"
                      :items="methodologyOperation"
                      item-text="name"
                      item-value="pk"
                      outlined
                      :loading="loadingMethodology"
                      dense
                      label="METODOLOGIA"
                  />
                </div>
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.driver`]="{ item }">
            <span v-if="typeTable==='completed'">
              <span v-if="item.driver!==null&&item.driver!==undefined">
                {{item.driver.name}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogDriver"
                :return-value.sync="item.driver"
                @close="miniDialogDriver=false"
                @save="updateDriverGuide(item)"
                @open="openDriverGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.driver!==null&&item.driver!==undefined">
                {{item.driver.name}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-combobox
                    class="mt-2"
                    :items="driverGuide"
                    item-text="name"
                    item-value="pk"
                    return-object
                    outlined
                    dense
                    v-model="item.driver"
                    label="Seleccionar Conductor"
                    @change="selectDriver(item.driver)"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.number`]="{ item }">
            <span v-if="typeTable==='completed'">
              <span v-if="item.number!==null&&item.number!==undefined">
                {{item.number}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogNumber"
                :return-value.sync="item.number_aux"
                @close="miniDialogNumber=false"
                @save="updateNumberGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.number!==null&&item.number!==undefined&&item.number!==''">
                {{item.number}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    class="mt-2"
                    outlined
                    dense
                    v-model="item.number_aux"
                    label="NÚMERO"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.api_weight_format`]="{ item }">
            <span v-if="typeTable==='completed'">
              <span v-if="item.api_weight!==null&&item.api_weight!==undefined">
                {{item.api_weight_format}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogApiWeight"
                :return-value.sync="item.api_weight_aux"
                @close="miniDialogApiWeight=false"
                @save="updateAPIGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.api_weight!==null&&item.api_weight!==undefined&&item.api_weight!==''">
                {{item.api_weight_format}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    class="mt-2"
                    outlined
                    type="number"
                    dense
                    v-model="item.api_weight_aux"
                    label="API"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.tare_weight_format`]="{ item }">
            <span v-if="typeTable==='completed'&&isPetro">
              <span v-if="item.tare_weight!==null&&item.tare_weight!==undefined">
                {{item.tare_weight_format}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogTareWeight"
                :return-value.sync="item.tare_weight_aux"
                @close="miniDialogTareWeight=false"
                @save="updateTareGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="second--text"  v-if="item.tare_weight!==null&&item.tare_weight!==undefined&&item.tare_weight!==''">
                {{item.tare_weight_format}}
              </span>
              <span class="second--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    class="mt-2"
                    outlined
                    dense
                    type="number"
                    v-model="item.tare_weight_aux"
                    label="TARA"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.gross_weight_format`]="{ item }">
            <span v-if="typeTable==='completed'&&isPetro">
              <span v-if="item.gross_weight!==null&&item.gross_weight!==undefined">
                {{item.gross_weight_format}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialoGrossWeight"
                :return-value.sync="item.gross_weight_aux"
                @close="miniDialoGrossWeight=false"
                @save="updateGrossGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="second--text"  v-if="item.gross_weight!==null&&item.gross_weight!==undefined&&item.gross_weight!==''">
                {{item.gross_weight_format}}
              </span>
              <span class="second--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    class="mt-2"
                    outlined
                    dense
                    v-model="item.gross_weight_aux"
                    label="PESO BRUTO"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.state`]="{ item }">
            <v-chip v-if="item.state === 'ready'" label>
               POR DESCARGAR
            </v-chip>
            <v-chip v-else-if="item.state === 'draft'" label>
              BORRADOR
            </v-chip>
            <v-chip v-else-if="item.state === 'draft_to_complete'" label>
              POR COMPLETAR PETRO
            </v-chip>
            <v-chip v-else-if="item.state === 'on_progress'" label>
              EN PROGRESO
            </v-chip>
            <v-chip v-else-if="item.state === 'to_validate'" label>
              POR VALIDAR
            </v-chip>
            <v-chip v-else-if="item.state === 'completed'" label>
              COMPLETADA
            </v-chip>
            <v-chip v-else-if="item.state === 'rejected'" label>
              RECHAZADA
            </v-chip>
          </template>
          <template v-slot:[`item.net_weight_format`]="{ item }">
              <span v-if="item.net_weight!==null&&item.net_weight!==undefined">
                {{item.net_weight_format}}
              </span>
              <span v-else>-</span>
          </template>
          <template v-slot:[`item.diff_net_weight_format`]="{ item }">
              <span v-if="item.diff_net_weight!==null&&item.diff_net_weight!==undefined">
                {{item.diff_net_weight_format}}
              </span>
            <span v-else>-</span>
          </template>
          <template v-slot:[`item.order_number`]="{ item }">
            <span v-if="typeTable==='completed'">
              <span v-if="item.order_number!==null&&item.order_number!==undefined">
                {{item.order_number}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogOrder"
                :return-value.sync="item.order_aux"
                @close="miniDialogOrder=false"
                @save="updateOrderGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.order_number!==null&&item.order_number!==undefined&&item.order_number!==''">
                {{item.order_number}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    class="mt-2"
                    outlined
                    dense
                    v-model="item.order_aux"
                    label="ORDEN/PEDIDO"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:[`item.scop`]="{ item }">
            <span v-if="typeTable==='completed'">
              <span v-if="item.scop!==null&&item.scop!==undefined">
                {{item.scop}}
              </span>
              <span v-else>-</span>
            </span>
            <v-edit-dialog
                v-else
                v-model="miniDialogScop"
                :return-value.sync="item.scop_aux"
                @close="miniDialogScop=false"
                @save="updateScopGuide(item)"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.scop!==null&&item.scop!==undefined&&item.scop!==''">
                {{item.scop}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    class="mt-2"
                    outlined
                    dense
                    type="number"
                    :rules="ruleNumberSCOP"
                    v-model="item.scop_aux"
                    label="SCOP"
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:item.actions="{ item }">
            <div v-if="typeTable!=='completed'">
              <v-icon
                  small
                  class="mr-2"
                  @click="addDataPetro(item)"
              >
                mdi-pencil
              </v-icon>
              <v-icon
                  v-if="item.state==='draft'"
                  small
                  class="mr-2"
                  @click="deleteShipment(item)"
              >
                mdi-delete
              </v-icon>
            </div>
            <span v-else>-</span>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-spacer/>
          <v-btn
              v-if="typeTable!=='completed'"
              color="primary"
              @click="saveAllGuides"
              :disabled="loadingDataGuides"
              :loading="loadingDataGuides">
            REGISTRAR
          </v-btn>
        </v-card-actions>
        <v-dialog v-model="dialogProductShipment" persistent max-width="600">
          <v-toolbar dark color="primary">
            <v-toolbar-title>AGREGANDO DATOS DE VOLUMEN POR PRODUCTO</v-toolbar-title>
            <v-spacer/>
            <v-btn icon dark @click="dialogProductShipment = false" :disabled="loadingDataGuides">
              <v-icon>mdi-close</v-icon>
            </v-btn>
          </v-toolbar>
          <v-card>
            <v-card-text class="pt-3">
              <v-form ref="formViewVolume" v-model="validVolumens" lazy-validation @submit.prevent class="mt-3">
                <div
                    v-for="(ship_prod,index) in listCharge"
                    :key="'ship_prod' + index">
                  <span class="py-2">CISTERNA: {{ship_prod.cistern.name}} / COMPARTIMIENTO: {{ship_prod.cistern_compartiment.name}} / CAPACIDAD({{ship_prod.gallonage}}) </span>
                  <v-select
                      v-model="ship_prod.product"
                      class="mt-4"
                      :items="productList"
                      item-text="name"
                      item-value="pk"
                      return-object
                      outlined
                      dense
                      :label="'PRODUCTO'"
                  />
                  <v-text-field
                      v-if="methodologyChargeVolume==='comptometer'||methodologyChargeVolume==='measuring_tape'"
                      v-model="ship_prod.quantity"
                      outlined
                      :rules="ruleVolume(ship_prod.gallonage)"
                      type="number"
                      dense
                      label="VOLUMEN"
                  />
                  <v-text-field
                      v-if="methodologyChargeVolume==='weight'||methodologyChargeVolume==='measuring_tape'"
                      v-model="ship_prod.quantity_60"
                      outlined
                      :rules="ruleVolume(ship_prod.gallonage)"
                      type="number"
                      dense
                      label="VOLUMEN A 60°"
                  />
                </div>
              </v-form>
            </v-card-text>
            <v-card-actions>
              <v-spacer/>
              <v-btn
                  color="primary"
                  @click="saveAllProductShiptment"
                  :disabled="loadingDataGuides||!validVolumens"
                  :loading="loadingDataGuides">
                GUARDAR
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
      </v-card>
    </v-dialog>
  </div>
</template>
<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import {mapState} from "vuex";
import PlanDetailModel from "../../models/documentary-module/PlanDetail";
import SubPlanModel from "../../models/shipments-module/SubPlanModel";
import ProgramModel from "../../models/shipments-module/ProgramModel";
import ShipmentModelPost from "../../models/shipments-module/ShipmentModel";
import moment from "moment";
import {isNullBlankUndefined, isObject} from "../../util/reviewData";
import {createURL} from "../../util/helpers";
var numeral = require("numeral");
const OperationRepository = RepositoryFactory.get("operation");
const CompanyRepository = RepositoryFactory.get("company");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const ShipmentRepository = RepositoryFactory.get("guiaRemision");
const TransportRepository = RepositoryFactory.get('transportUnit')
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-view_program_web')) {
      next();
    } else {
      next('401');
    }
  },
  name: "AdminScheduled",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed:{
    ...mapState(["limitDataTable"]),
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    rule: [(v) => !!v || "Este campo es requerido"],
    dataItemPlanningDetail: new PlanDetailModel(),
    dataItemPlanningDetailDefault: new PlanDetailModel(),
    dialogPreConfigure: false,
    dialogDetailProgram: false,
    validPreConfigure: false,
    loadingBtnPreConfigure: false,
    dataItemSubPlan: new SubPlanModel(),
    dataItemSubPlanDefault: new SubPlanModel(),
    dataItemProgram: new ProgramModel(),
    dataItemProgramDefault: new ProgramModel(),
    dataItemShipment: new ShipmentModelPost(),
    dataItemShipmentDefault: new ShipmentModelPost(),
    numberVehiclesDraft: 0,
    ruleNumber: [
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 && value >= 0 || "El número no es válido",
    ],
    ruleNumberSCOP: [
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value && value.length === 11 || "El número no es válido",
    ],
    headersTable: FactoryHeader.get("asign"),
    dataTable: [],
    totalDataTable: 0,
    tabsFilterList: [],
    fieldsFilter: [],
    loadingData: false,
    showPagination: false,
    typeTable: 'asignacion',
    offsetDataTable: 0,
    itemsPage: [],
    dataTableGuide: [],
    selectedItemsGuide: [],
    headerTableGuide: FactoryHeader.get("guideDraft"),
    loadingDataGuides: false,
    miniDialog: false,
    miniDialogDriver: false,
    unitsGuide: [],
    driverGuide: [],
    cisternUnit : [],
    compartimentCistern: [],
    cisternValues: [],
    productList: [],
    productSelect: null,
    dialogProductShipment: false,
    listCharge: [],
    miniDialogNumber: false,
    miniDialogScop: false,
    miniDialogOrder: false,
    validVolumens: false,
    miniDialogApiWeight: false,
    miniDialogTareWeight: false,
    miniDialoGrossWeight: false,
    miniDialogShipmentCompany: false,
    methodologyChargeVolume: '',
    isPetro: false,
    formMethodList: [
      { id:"comptometer", name: "CONTOMETRO" },
      { id:"weight", name: "PESOS" },
      { id:"measuring_tape", name: "WINCHA" },
      { id:"grounded_tank", name: "TANQUE A TIERRA" },
    ],
    methodologyOperation: [],
    loadingMethodology: false,
    methodologySelect: null,
    tabsFilterListMethodology: [],
    activeTabs: false,
    tabSelect: null,
    dataTableGuideOriginal: [],
    dialogAddGuideReaperture: false,
    loadingBtnAddGuideReaperture: false,
    shipmentCompanyGuide: [],
  }),
  created() {
    this.isPetro = AuthorizationRepository.getLocalUser().user.company.name === 'PETROLEOS DEL PERU PETROPERU SA';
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
            this.getExtraDataByOperationRute(params)
          } else {
            this.getExtraDataByOperationCarrier("");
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
        multiple: true
      },
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple: true,
      },
      {
        type: "datepicker",
        label: "FECHA DE PROGRAMADA/CARGA",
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
    this.tabsFilterList = []
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-create_program_web')) {
      this.tabsFilterList.push({
        name: "ASIGNACIONES",
        action: () => {
          if (this.typeTable !== 'asignacion'){
            this.typeTable = 'asignacion';
            this.getData();
            this.$refs.tableCompanyProgram.cleanSelected();
            this.configActiveButtons([0]);
          }
        },
      })
      this.tabsFilterList.push({
        name: "BORRADORES",
        action: () => {
          if (this.typeTable !== 'draft'){
            this.typeTable = 'draft';
            this.getData();
            this.$refs.tableCompanyProgram.cleanSelected();
            this.configActiveButtons([1, 2, 3]);
          }
        },
      })
    }
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-confirm_program_web')) {
      this.tabsFilterList.push({
        name: "POR CONFIRMAR",
        action: () => {
          if (this.typeTable !== 'posted'){
            this.typeTable = 'posted';
            this.getData();
            this.$refs.tableCompanyProgram.cleanSelected();
            this.configActiveButtons([2]);
          }
        },
      })
    }
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-create_guide_program_web')) {
      this.tabsFilterList.push({
        name: "REGISTRO DE GUIAS",
        action: () => {
          if (this.typeTable !== 'on_progress'){
            this.typeTable = 'on_progress';
            this.getData();
            this.$refs.tableCompanyProgram.cleanSelected();
            this.configActiveButtons([2]);
          }
        },
      })
    }
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.program-view_program_web')) {
      this.tabsFilterList.push({
        name: "PROGRAMACIONES",
        action: () => {
          if (this.typeTable !== 'completed'){
            this.typeTable = 'completed';
            this.getData();
            this.$refs.tableCompanyProgram.cleanSelected();
            this.configActiveButtons([1, 2,4]);
          }
        },
      })
    }
    this.btnsRight = [
      {
        icon: "mdi-plus",
        description: "Crear programación",
        action: (params) => {
          this.dialogPreConfigure = true;
          this.dataItemSubPlan = JSON.parse(JSON.stringify(params[0]));
          this.numberVehiclesDraft = this.dataItemSubPlan.number_vehicles;
          this.getDetailPlan(this.dataItemSubPlan.planning_id);
        },
        show: true,
        permission: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-book-open",
        color: "red",
        description: "Agregar Registros de Unidades a Programación",
        action: (params) => {
          this.dialogAddGuideReaperture = true;
          this.dataItemProgram = JSON.parse(JSON.stringify(params[0]));
          this.numberVehiclesDraft = 0;
        },
        show: true,
        permission: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-eye",
        description: "Ver programación",
        action: (params) => {
          this.dialogDetailProgram = true;
          this.dataItemProgram = JSON.parse(JSON.stringify(params[0]));
          this.getProgramDetail(this.dataItemProgram.pk);
          this.getGuidesProgram(
              this.dataItemProgram.pk,
              this.dataItemProgram.operation.pk,
              this.dataItemProgram.charge_date,
              this.dataItemProgram.shipment_company.pk
          );
        },
        show: true,
        permission: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-delete",
        description: "Eliminar programación",
        action: (params) => {
          this.deletePreProgram(params[0].pk);
        },
        show: true,
        permission: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          //this.btnsRight[4].loading = true;
          OperationRepository.getProgram(
              "",
              "",
              null,
              null,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              "xlsx"
          ).then(({ data }) => {
            createURL(`Reporte_de_Listado_de_Programaciones`,data,'xlsx');
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationError', 'No se encontrarón resultados')
          }).finally(()=>{
            console.log(this.btnsRight)
            //this.btnsRight[4].loading = false;
          });
        },
        show: true,
        permission: true,
        loading: false,
        ruleActivate: () => true,
      },
    ]
    this.getData();
    this.configActiveButtons([0]);
    this.getExtraData();
    this.getExtraDataCompanies()
  },
  methods: {
    methodReset(){
      this.getExtraDataOperationByClient('')
      this.getExtraDataByOperationCarrier("");
      this.getExtraDataByOperationRute("")
    },
    getMethodology: async function (operation) {
      this.loadingMethodology = true;
      const response = await OperationRepository.getListOperationsMethodology(operation);
      this.methodologyOperation = response.data;
      this.methodologyOperation = this.methodologyOperation.map((item)=>{
        return { pk: item.methodology, name: this.getNameMethod(item.methodology) }
      })
      this.loadingMethodology = false;
    },
    getNameMethod(name){
      if (name === 'comptometer'){
        return 'CONTOMETRO'
      } else if (name === 'weight') {
        return 'PESOS'
      } else if (name === 'measuring_tape') {
        return 'WINCHA'
      } else if (name === 'grounded_tank') {
        return 'TANQUE A TIERRA'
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
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){
      let clientArray=[]
      for(let i=0; i<client.length; i++)
      {
        clientArray.push(client[i].name);
      }
      const responseOperation = await OperationRepository.getOperationsList(clientArray.join());
      this.fieldsFilter[1].items = responseOperation.data;
      this.fieldsFilter[1].loading = false;
    },
    getExtraDataByOperationRuteClient: async function (client){
      let clientRouteArray=[];
      for(let i=0; i<client.length; i++)
      {
        clientRouteArray.push(client[i].pk)
      }
      const responseOperation = await OperationRepository.getRute('',clientRouteArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    getExtraDataByOperationCarrier: async function (operation) {
      this.fieldsFilter[3].loading = true
      let operationCarrierArray=[];
      for(let i=0; i<operation.length; i++)
      {
        operationCarrierArray.push(operation[i].name);
      }
      const responseCompaniCarrier = await OperationRepository.getCompaniesCarrierbyOperation(operationCarrierArray.join());
      this.fieldsFilter[3].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[3].items.push({
          pk: responseCompaniCarrier.data[i].carrier.name,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[3].loading = false
      this.fieldsFilter[3].show = !(this.fieldsFilter[3].items.length === 1 && this.flagOnlyOneOperation);
    },
    getExtraDataCompanies: async function () {
      const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
      this.fieldsFilter[0].items = responseCompanies.data;
      if (responseCompanies.data.length === 1) {
        this.fieldsFilter[0].show = false;
      }
    },
    // List route of the operation
    getExtraDataByOperationRute: async function (operation){
      this.fieldsFilter[2].loading = true;
      let operationRouteArray=[]
      for(let i=0; i<operation.length; i++){
        operationRouteArray.push(operation[i].pk)
      }
      const responseOperation = await OperationRepository.getRute(operationRouteArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
      if (this.fieldsFilter[2].items.length === 1 && this.flagOnlyOneOperation) {
        this.fieldsFilter[2].value = this.fieldsFilter[2].items[0];
        this.fieldsFilter[2].show = false;
      } else {
        this.fieldsFilter[2].show = true;
      }
    },
    ruleVolume(gallonage){
      if(isNullBlankUndefined(gallonage)){
        return [
          (value) => !!value || "Este campo es requerido",
          (value) => value < 2147483647 && value >= 0 || "El número no es válido",
        ]
      }
      return [
        (value) => !!value || "Este campo es requerido",
        (value) => value <= gallonage && value >= 0 || "El número no esta dentro del rango permitido",
      ]
    },
    configActiveButtons(listActive){
      for (let i = 0; i< this.btnsRight.length; i++) {
        this.btnsRight[i].show = !!listActive.includes(i) && this.btnsRight[i].permission;
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        var response
        if (this.typeTable === 'asignacion') {
          response =  await OperationRepository.getSubPlanning(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
          );
        } else if (this.typeTable === 'posted') {
          response = await OperationRepository.getProgram(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              'posted',
              null,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              "json"
          );
        } else if (this.typeTable === 'draft') {
          response = await OperationRepository.getProgram(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              'draft',
              null,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              "json"
          );
        } else if (this.typeTable === 'on_progress') {
          response = await OperationRepository.getProgram(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              null,
              'on_progress,confirmed',
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              "json"
          );
        } else if (this.typeTable === 'completed') {
          response = await OperationRepository.getProgram(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              null,
              null,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.fieldsFilter[3].value,
              this.fieldsFilter[4].value,
              this.fieldsFilter[5].value,
              "json"
          );
        }
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (let i = 0; i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable); i++) {
          this.itemsPage.push(i + 1);
        }
      } catch (e) {
        console.log(e);
      } finally {
        if (this.typeTable === 'asignacion') {
          this.headersTable = FactoryHeader.get('asign')
        } else {
          this.headersTable = FactoryHeader.get('program')
        }
        this.loadingData = false;
        this.showPagination = true;
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    getVariationCharge(diff_net, net){
      try{
        if(!isNullBlankUndefined(diff_net)&&!isNullBlankUndefined(net)&&net!==0){
          return Math.round(((Number.parseFloat(diff_net)-Number.parseFloat(net))/Number.parseFloat(net) + Number.EPSILON) * 100) / 100;
        }
        return '-'
      } catch {
        return '-'
      }
    },
    getListTabsMethodology(dataTableGuide){
      if (dataTableGuide.length === 0) {
        return []
      }
      let headerGuideWeight;
      if (this.isPetro) {
        headerGuideWeight = JSON.parse(JSON.stringify(FactoryHeader.get("guideProgramWeightPetro")))
      } else {
        headerGuideWeight = JSON.parse(JSON.stringify(FactoryHeader.get("guideProgramWeight")))
      }
      let setTabs = []
      let contometerList = dataTableGuide.filter((item)=>{
        return item.methodology === 'comptometer'
      })
      let headerGuideProgramDefault = JSON.parse(JSON.stringify(FactoryHeader.get("guideProgram")));
      if (contometerList.length > 0) {
        setTabs.push({
          methodology: 'comptometer',
          dataList: contometerList,
          header: headerGuideProgramDefault,
          name: 'METODOLOGIA POR CONTOMETRO'
        })
      }
      let weightList  = dataTableGuide.filter((item)=>{
        return item.methodology === 'weight'
      })
      if (weightList.length > 0) {
        setTabs.push({
          methodology: 'weight',
          dataList: weightList,
          header: headerGuideWeight,
          name: 'METODOLOGIA POR PESOS'
        })
      }
      let measuringTapeList  = dataTableGuide.filter((item)=>{
        return item.methodology === 'measuring_tape'
      })
      if (measuringTapeList.length > 0) {
        setTabs.push({
          methodology: 'measuring_tape',
          dataList: measuringTapeList,
          header: headerGuideProgramDefault,
          name: 'METODOLOGIA POR WINCHA'
        })
      }
      let groundedTankList  = dataTableGuide.filter((item)=>{
        return item.methodology === 'grounded_tank'
      })
      if (groundedTankList.length > 0) {
        setTabs.push({
          methodology: 'grounded_tank',
          dataList: groundedTankList,
          header: headerGuideProgramDefault,
          name: 'METODOLOGIA POR TANQUE A TIERRA'
        })
      }
      return setTabs;
    },
    getProgramDetail: async function (program_id) {
      this.activeTabs = false;
      this.loadingDataGuides = true;
      const response = await OperationRepository.getProgramDetail(program_id)
      this.dataTableGuide = [];
      for (let i = 0; i<response.data.guides.length; i++) {
        let e = {
          transport_unit_aux: response.data.guides[i].transport_unit,
          shipment_company_aux: response.data.guides[i].shipment_company,
          scop_aux : response.data.guides[i].scop,
          number_aux : response.data.guides[i].number,
          order_aux : response.data.guides[i].order_number,
          api_weight_aux: response.data.guides[i].api_weight,
          api_weight_format: numeral(response.data.guides[i].api_weight).format('0,0.00'),
          tare_weight_aux: response.data.guides[i].tare_weight,
          tare_weight_format: numeral(response.data.guides[i].tare_weight).format('0,0.00'),
          gross_weight_aux: response.data.guides[i].gross_weight,
          gross_weight_format: numeral(response.data.guides[i].gross_weight).format('0,0.00'),
          net_weight_aux: response.data.guides[i].net_weight,
          net_weight_format: numeral(response.data.guides[i].net_weight).format('0,0.00'),
          diff_net_weight_aux: response.data.guides[i].diff_net_weight,
          diff_net_weight_format: numeral(response.data.guides[i].diff_net_weight).format('0,0.00'),
          variation_charge: this.getVariationCharge(response.data.guides[i].diff_net_weight,response.data.guides[i].net_weight),
        }
        response.data.guides[i] = Object.assign(response.data.guides[i],e);
        this.dataTableGuide.push(response.data.guides[i]);
      }
      this.dataTableGuideOriginal = JSON.parse(JSON.stringify(this.dataTableGuide));
      if(this.typeTable === 'completed'||this.typeTable === 'on_progress') {
        if(this.dataTableGuide.length === 0) {
          this.headerTableGuide = JSON.parse(JSON.stringify(FactoryHeader.get("guideProgram")));
        } else {
          this.tabsFilterListMethodology = this.getListTabsMethodology(this.dataTableGuide);
          if (this.tabsFilterListMethodology.length>1){
            this.activeTabs = true;
            this.changeTabSelectMethodology(this.tabsFilterListMethodology[this.tabSelect !== null?this.tabSelect:0]);
          } else if (this.tabsFilterListMethodology.length === 1) {
            this.changeTabSelectMethodology(this.tabsFilterListMethodology[0]);
          }
        }
      } else if (this.typeTable === 'draft'||this.typeTable === 'asignacion'){
        this.headerTableGuide = FactoryHeader.get("guideDraft")
      } else if (this.typeTable === 'posted'){
        this.headerTableGuide = JSON.parse(JSON.stringify(FactoryHeader.get("guideConfirmed")));
      }
      this.loadingDataGuides = false;
    },
    changeTabSelectMethodology(tab){
      this.dataTableGuide = tab.dataList;
      this.headerTableGuide = tab.header;
    },
    getDetailPlan: async function (planning_id) {
      this.loadingBtnPreConfigure = true;
      const response = await OperationRepository.getPlanningDetail(planning_id);
      this.dataItemPlanningDetail = JSON.parse(JSON.stringify(response.data));
      this.loadingBtnPreConfigure = false;
    },
    savePreConfigure: async function () {
      if (this.$refs.formViewPreConfigureDraft.validate()) {
        this.loadingBtnPreConfigure = true;
        try {
          const response_methodology = await OperationRepository.getListOperationsMethodology(this.dataItemPlanningDetail.operation.pk);
          if (response_methodology.data.length === 0) {
            this.$emit('NotificationError', 'NO HAY NINGUNA METODOLOGIA CONFIGURADA PARA ESTA OPERACIÓN')
            this.loadingBtnPreConfigure = false;
            return
          }
          let methodology_list = response_methodology.data.filter((item)=>{
            return item.default;
          });
          if(methodology_list.length === 0) {
            this.$emit('NotificationError', 'SE NECESITA CONFIGURAR UNA METODOLOGIA POR DEFECTO')
            this.loadingBtnPreConfigure = false;
            return
          }
          let methodology_default = methodology_list[0]; // A nivel de API se configura para que solo pueda existir una sola metodologia por defecto
          this.dataItemProgram.name =
              this.dataItemPlanningDetail.operation.name + "/" +
              this.dataItemSubPlan.company.name + " (" +
              this.dataItemSubPlan.charge_date+")";
          this.dataItemProgram.state = "draft";
          this.dataItemProgram.total_capacity = 0;
          this.dataItemProgram.subplanning_id = this.dataItemSubPlan.pk;
          const response_draft_program = await OperationRepository.postProgram(this.dataItemProgram);
          this.dataItemShipment.operation = this.dataItemPlanningDetail.operation.pk
          this.dataItemShipment.customer_company = this.dataItemPlanningDetail.customer.pk
          this.dataItemShipment.shipment_company = this.dataItemSubPlan.carrier.pk
          this.dataItemShipment.origin = this.dataItemPlanningDetail.route.origin.pk
          this.dataItemShipment.destination = this.dataItemPlanningDetail.route.destination.pk
          this.dataItemShipment.number = "";
          this.dataItemShipment.shipment_document_date = moment().format("YYYY-MM-DD");
          this.dataItemShipment.charge_date = this.dataItemPlanningDetail.charge_date;
          this.dataItemShipment.driver = null;
          this.dataItemShipment.transport_unit = null;
          this.dataItemShipment.order_number = null;
          this.dataItemShipment.scop = null;
          this.dataItemShipment.api_weight = null;
          this.dataItemShipment.gross_weight = null;
          this.dataItemShipment.net_weight = null;
          this.dataItemShipment.diff_net_weight = null;
          this.dataItemShipment.razon_reject = "";
          this.dataItemShipment.state = "draft";
          this.dataItemShipment.route = this.dataItemPlanningDetail.route.pk;
          this.dataItemShipment.program = response_draft_program.data.pk;
          this.dataItemShipment.methodology = methodology_default.methodology;
          this.dataItemProgram = JSON.parse(JSON.stringify(response_draft_program.data))
          for (let i = 0; i<this.numberVehiclesDraft; i++){
            await ShipmentRepository.postShipment(this.dataItemShipment);
          }
          this.dataItemProgram.pk = this.dataItemShipment.program
          this.getProgramDetail(this.dataItemShipment.program);
          this.getGuidesProgram(
              this.dataItemShipment.program,
              this.dataItemPlanningDetail.operation.pk,
              this.dataItemPlanningDetail.charge_date,
              this.dataItemSubPlan.carrier.pk
          );
          this.dialogDetailProgram = true;
          this.dialogPreConfigure = false;
          this.getData("");
          this.$emit('NotificationSuccess', 'OPERACIÓN EXITOSA, BORRADOR CREADO');
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingBtnPreConfigure = false;
        }
      } else {
        this.$refs.formViewPreConfigureDraft.validate(true);
      }
    },
    updateUnitGuide: async function (item) {
      if (isNullBlankUndefined(item.driver)) {
        this.$emit('NotificationError', 'PRIMERO ASIGNE UN CONDUCTOR')
        return
      }
      if (isNullBlankUndefined(item.transport_unit_aux)) {
        this.$emit('NotificationError', 'SELECCIONE UN VALOR')
        return
      }
      if(isNullBlankUndefined(this.cisternValues)||this.cisternValues.length===0){
        this.$emit('NotificationError', 'SELECCIONE COMPARTIMIENTOS')
        return
      }
      for (let i = 0; i < this.cisternValues.length; i++){
        if(isNullBlankUndefined(this.cisternValues[i].product)||
        isNullBlankUndefined(this.cisternValues[i].pk)){
          this.$emit('NotificationError', 'SELECCIONE COMPARTIMIENTOS')
          return
        }
      }
      try{
        await ShipmentRepository.patch(item.pk,{ transport_unit: item.transport_unit_aux.pk, methodology: this.methodologySelect })
        if(!isNullBlankUndefined(item.charge)){
          for (let i = 0; i < item.charge.length; i++){
            await ShipmentRepository.deleteShipmentProduct(item.charge[i].shipment_document_product_pk)
          }
        }
        let listShipmentProduct = JSON.parse(JSON.stringify(this.cisternValues));
        listShipmentProduct.sort(function(a,b){
          return a.product.pk - b.product.pk
        })
        for (let i = 0; i < listShipmentProduct.length; i++){
          let shipment_document = item.pk;
          if(i !== 0 && listShipmentProduct[i-1].product.pk !== listShipmentProduct[i].product.pk ) {
            this.dataItemShipment.operation = this.dataItemProgram.operation.pk
            this.dataItemShipment.customer_company = this.dataItemProgram.customer_company.pk
            this.dataItemShipment.shipment_company = this.dataItemProgram.shipment_company.pk
            this.dataItemShipment.origin = this.dataItemProgram.origin.pk
            this.dataItemShipment.destination = this.dataItemProgram.destination.pk
            this.dataItemShipment.number = item.number;
            this.dataItemShipment.order_number = item.order_number;
            this.dataItemShipment.shipment_document_date = moment().format("YYYY-MM-DD");
            this.dataItemShipment.charge_date = item.charge_date;
            this.dataItemShipment.driver = item.driver.pk;
            this.dataItemShipment.transport_unit = item.transport_unit_aux.pk;
            this.dataItemShipment.scop = item.scop;
            this.dataItemShipment.razon_reject = "";
            this.dataItemShipment.state = item.state;
            this.dataItemShipment.methodology = item.methodology;
            this.dataItemShipment.route = this.dataItemProgram.route;
            this.dataItemShipment.program = this.dataItemProgram.pk
            const response_shipment = await ShipmentRepository.postShipment(this.dataItemShipment);
            shipment_document = response_shipment.data.id
          }
          let dataPostShipment = {
            shipment_document_product: {
              shipment_document: shipment_document,
              product: listShipmentProduct[i].product.pk,
              quantity: listShipmentProduct[i].gallonage,
              quantity_60: 0,
            },
            cistern_compartiment: listShipmentProduct[i].pk
          }
          if (this.methodologySelect === 'weight'){
            dataPostShipment.shipment_document_product.quantity = null;
          }
          await ShipmentRepository.postShipmentProduct(dataPostShipment);
        }
        await this.getProgramDetail(this.dataItemProgram.pk)
        let total_capacity = 0;
        for (let i = 0; i < this.dataTableGuide.length; i++) {
          if(!isNullBlankUndefined(this.dataTableGuide[i].charge)){
            for(let j = 0; j < this.dataTableGuide[i].charge.length; j++){
              total_capacity = total_capacity + this.dataTableGuide[i].charge[j].gallonage
            }
          }
        }
        await OperationRepository.updateProgram(
            { total_capacity: total_capacity },this.dataItemProgram.pk
        )
        this.getData()
      } catch (e){
        this.$emit('NotificationError', e.response.data.message)
      }
    },
    updateShipmentCompanyGuide: async function (item) {
      if (isNullBlankUndefined(item.shipment_company)) {
        this.$emit('NotificationError', 'SELECCIONE UN VALOR')
        return
      }
      if (item.shipment_company.name===item.shipment_company_aux.name) {
        return
      }
      if(!isNullBlankUndefined(item.charge)){
        for (let i = 0; i < item.charge.length; i++){
          await ShipmentRepository.deleteShipmentProduct(item.charge[i].shipment_document_product_pk)
        }
      }
      await ShipmentRepository.patch(item.pk,{ transport_unit: null, driver: null })
      await ShipmentRepository.patch(item.pk,{ shipment_company: item.shipment_company.pk })
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    updateDriverGuide: async function (item) {
      if (isNullBlankUndefined(item.driver)) {
        this.$emit('NotificationError', 'SELECCIONE UN VALOR')
        return
      }
      await ShipmentRepository.patch(item.pk,{ driver: item.driver.pk })
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    updateNumberGuide: async function (item) {
      if (isNullBlankUndefined(item.number_aux)) {
        this.$emit('NotificationError', 'INGRESE UN VALOR')
        return
      }
      try{
        await ShipmentRepository.verifyNumber({ pk: item.pk, number: item.number_aux })
        await ShipmentRepository.patch(item.pk,{ number: item.number_aux })
        await OperationRepository.updateProgram(
            { state: 'on_progress' },this.dataItemProgram.pk
        )
      } catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      }
      this.getData()
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    updateScopGuide: async function (item) {
      if (isNullBlankUndefined(item.scop_aux)) {
        this.$emit('NotificationError', 'INGRESE UN VALOR')
        return
      }
      if (item.scop_aux.length !== 11) {
        this.$emit('NotificationError', 'UN SCOP TIENE 11 DIGITOS')
        return
      }
      try{
        await ShipmentRepository.verifySCOP({ pk: item.pk, scop: item.scop_aux })
        await ShipmentRepository.patch(item.pk,{ scop: item.scop_aux })
      } catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      }
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    updateTareGuide: async function (item) {
      if (isNullBlankUndefined(item.tare_weight_aux)) {
        this.$emit('NotificationError', 'INGRESE UN VALOR')
        return
      }
      if (!isNullBlankUndefined(item.gross_weight)) {
        if (Number.parseFloat(item.tare_weight_aux) >= Number.parseFloat(item.gross_weight)){
          this.$emit('NotificationError', 'EL PESO NETO NO PUEDE SER NEGATIVO O CERO')
          return
        }
      }
      try{
        await ShipmentRepository.patch(item.pk,{ tare_weight: item.tare_weight_aux })
        await ShipmentRepository.patch(item.pk,{ diff_net_weight: this.getNetWeightChargePetro(Number.parseFloat(item.gross_weight), Number.parseFloat(item.tare_weight_aux)) })
      } catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      }
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    updateGrossGuide: async function (item) {
      if (isNullBlankUndefined(item.gross_weight_aux)) {
        this.$emit('NotificationError', 'INGRESE UN VALOR')
        return
      }
      if (!isNullBlankUndefined(item.tare_weight)) {
        if (Number.parseFloat(item.tare_weight) >= Number.parseFloat(item.gross_weight_aux)){
          this.$emit('NotificationError', 'EL PESO NETO NO PUEDE SER NEGATIVO O CERO')
          return
        }
      }
      try{
        await ShipmentRepository.patch(item.pk,{ gross_weight: item.gross_weight_aux })
        await ShipmentRepository.patch(item.pk,{ diff_net_weight: this.getNetWeightChargePetro(Number.parseFloat(item.gross_weight_aux), Number.parseFloat(item.tare_weight)) })
      } catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      }
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    getNetWeightCharge(api, volume_60){
      return Math.round(((volume_60*((141.5/(api+131.5))*999.016))/264.172)*1000.0)/1000.0;
    },
    getNetWeightChargePetro(gross, tare){
      return Math.round(((gross-tare)*1000.0))/1000.0;
    },
    updateAPIGuide: async function (item) {
      if (isNullBlankUndefined(item.api_weight_aux)) {
        this.$emit('NotificationError', 'INGRESE UN VALOR')
        return
      }
      item.api_weight_aux = parseFloat(item.api_weight_aux).toFixed(4);
      try{
        await ShipmentRepository.patch(item.pk,{ api_weight: item.api_weight_aux })
        if(item.methodology === 'weight') {
          if (!isNullBlankUndefined(item.charge)&&item.charge.length>0){
            let volume_60 = 0;
            for(let i = 0; i <item.charge.length; i++){
              volume_60 = volume_60 + Number.parseFloat(item.charge[i].quantity_60)
            }
            await ShipmentRepository.patch(item.pk,{ net_weight: this.getNetWeightCharge(Number.parseFloat(item.api_weight_aux), volume_60) })
          }
        }
      } catch (error) {
        console.log(error)
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      }
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    updateOrderGuide: async function (item) {
      if (isNullBlankUndefined(item.order_aux)) {
        this.$emit('NotificationError', 'INGRESE UN VALOR')
        return
      }
      try{
        await ShipmentRepository.verifyOrderNumber({ pk: item.pk, order_number: item.order_aux })
        await ShipmentRepository.patch(item.pk,{ order_number: item.order_aux })
      } catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      }
      this.getProgramDetail(this.dataItemProgram.pk)
    },
    closePreConfigure(){
      this.dialogPreConfigure = false;
      this.$nextTick(() => {
        this.dataItemSubPlan = Object.assign({}, this.dataItemSubPlanDefault)
        this.dataItemPlanningDetail = Object.assign({}, this.dataItemPlanningDetailDefault)
        if (this.$refs.formViewPreConfigureDraft !== null && this.$refs.formViewPreConfigureDraft !== undefined) this.$refs.formViewPreConfigureDraft.reset()
      })
    },
    closeAddGuideReaperture(){
      this.dialogAddGuideReaperture = false;
      this.$nextTick(() => {
        this.dataItemProgram = Object.assign({}, this.dataItemProgramDefault)
        if (this.$refs.formViewDialogAddGuideReaperture !== null && this.$refs.formViewDialogAddGuideReaperture !== undefined) this.$refs.formViewDialogAddGuideReaperture.reset()
      })
    },
    saveReAperture: async function () {
      if (this.$refs.formViewDialogAddGuideReaperture.validate()) {
        this.loadingBtnAddGuideReaperture = true;
        try {
          const response_methodology = await OperationRepository.getListOperationsMethodology(this.dataItemProgram.operation.pk);
          if (response_methodology.data.length === 0) {
            this.$emit('NotificationError', 'NO HAY NINGUNA METODOLOGIA CONFIGURADA PARA ESTA OPERACIÓN')
            this.loadingBtnAddGuideReaperture = false;
            return
          }
          let methodology_list = response_methodology.data.filter((item)=>{
            return item.default;
          });
          if(methodology_list.length === 0) {
            this.$emit('NotificationError', 'SE NECESITA CONFIGURAR UNA METODOLOGIA POR DEFECTO')
            this.loadingBtnAddGuideReaperture = false;
            return
          }
          let methodology_default = methodology_list[0]; // A nivel de API se configura para que solo pueda existir una sola metodologia por defecto

          this.dataItemShipment.operation = this.dataItemProgram.operation.pk
          this.dataItemShipment.customer_company = this.dataItemProgram.customer_company.pk
          this.dataItemShipment.shipment_company = this.dataItemProgram.shipment_company.pk
          this.dataItemShipment.origin = this.dataItemProgram.origin.pk
          this.dataItemShipment.destination = this.dataItemProgram.destination.pk
          this.dataItemShipment.number = "";
          this.dataItemShipment.shipment_document_date = moment().format("YYYY-MM-DD");
          this.dataItemShipment.charge_date = this.dataItemProgram.charge_date;
          this.dataItemShipment.driver = null;
          this.dataItemShipment.transport_unit = null;
          this.dataItemShipment.order_number = null;
          this.dataItemShipment.scop = null;
          this.dataItemShipment.api_weight = null;
          this.dataItemShipment.gross_weight = null;
          this.dataItemShipment.net_weight = null;
          this.dataItemShipment.diff_net_weight = null;
          this.dataItemShipment.razon_reject = "";
          this.dataItemShipment.state = "draft";
          this.dataItemShipment.route = this.dataItemProgram.route.pk;
          this.dataItemShipment.program = this.dataItemProgram.pk;
          this.dataItemShipment.methodology = methodology_default.methodology;
          for (let i = 0; i<this.numberVehiclesDraft; i++){
            await ShipmentRepository.postShipment(this.dataItemShipment);
          }
          await OperationRepository.updateProgram(
              { state: 'posted' },this.dataItemProgram.pk
          )
          this.dialogAddGuideReaperture = false;
          this.getData("");
          this.$emit('NotificationSuccess', 'OPERACIÓN EXITOSA');
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingBtnAddGuideReaperture = false;
        }
      } else {
        this.$refs.formViewDialogAddGuideReaperture.validate(true);
      }
    },
    saveAllGuides: async function () {
      try{
        if(this.dataTableGuide.length === 0){
          this.$emit('NotificationError', 'NO HAY DATOS')
          return
        }
        if(this.typeTable === 'draft') {
          if(!this.validateToConfirmedRegister()){
            return
          }
        } else if (this.typeTable === 'posted') {
          if(!this.validateToGuideRegister()){
            return
          }
        } else if (this.typeTable === 'on_progress') {
          if(!this.validateToPostedRegister()){
            return
          }
        }
        this.loadingDataGuides = true;
        if(this.typeTable === 'draft'||this.typeTable === 'asignacion') {
          await OperationRepository.updateProgram(
              { state: 'posted' },this.dataItemProgram.pk
          )
          this.$emit('NotificationSuccess', 'OPERACION EXITOSA, PROGRAMACION ENVIADA A POR CONFIRMAR');
        } else if (this.typeTable === 'posted') {
          await OperationRepository.updateProgram(
              { state: 'confirmed' },this.dataItemProgram.pk
          )
          this.$emit('NotificationSuccess', 'OPERACION EXITOSA, PROGRAMACION ENVIADA A REGISTRO DE GUIAS');
        } else if (this.typeTable === 'on_progress') {
          /* await OperationRepository.updateProgram(
              { state: 'completed' },this.dataItemProgram.pk
          )*/
          for (let i = 0; i < this.dataTableGuideOriginal.length; i++) {
            await ShipmentRepository.patch(
                this.dataTableGuideOriginal[i].pk, { state: 'ready' }
            )
          }
          this.$emit('NotificationSuccess', 'OPERACION EXITOSA, PROGRAMACION COMPLETADA');
        }
        this.loadingDataGuides = false;
        this.closeDetailProgram()
        this.getData()
      } catch (e) {
        console.log(e)
      }
    },
    validateToGuideRegister(){
      if(!this.validateToConfirmedRegister()){
        return
      }
      for(let i=0; i< this.dataTableGuide.length; i++) {
        if(isNullBlankUndefined(this.dataTableGuide[i].scop)){
          this.$emit('NotificationError', 'FALTAN LLENAR DATOS DE SCOP')
          return false;
        }
      }
      return true;
    },
    validateToConfirmedRegister(){
      for(let i=0; i< this.dataTableGuide.length; i++) {
        if(isNullBlankUndefined(this.dataTableGuide[i].driver)||isNullBlankUndefined(this.dataTableGuide[i].transport_unit)){
          this.$emit('NotificationError', 'FALTAN LLENAR DATOS DE UNIDADES O CONDUCTORES')
          return false;
        }
      }
      return true;
    },
    validateToPostedRegister(){
      if(!this.validateToGuideRegister()){
        return false;
      }
      for(let i=0; i< this.dataTableGuideOriginal.length; i++) {
        for(let j = 0; j <this.dataTableGuideOriginal[i].charge.length; j++) {
          if (this.dataTableGuideOriginal[i].methodology === 'weight') {
            if(isNullBlankUndefined(this.dataTableGuideOriginal[i].charge[j].quantity_60)){
              this.$emit('NotificationError', 'FALTAN LLENAR DATOS')
              return false;
            }
          } else {
            if(isNullBlankUndefined(this.dataTableGuideOriginal[i].charge[j].quantity)){
              this.$emit('NotificationError', 'FALTAN LLENAR DATOS')
              return false;
            }
          }
        }
      }
      for(let i=0; i< this.dataTableGuideOriginal.length; i++) {
        if(isNullBlankUndefined(this.dataTableGuideOriginal[i].number)){
          this.$emit('NotificationError', 'FALTAN LLENAR NÚMEROS DE GUIA')
          return false;
        }
        if (this.dataTableGuideOriginal[i].methodology === 'weight') {
          if(isNullBlankUndefined(this.dataTableGuideOriginal[i].diff_net_weight)){
            this.$emit('NotificationError', 'FALTAN COMPLETAR LOS DATOS DE PESO')
            return false;
          }
          if(isNullBlankUndefined(this.dataTableGuideOriginal[i].net_weight)){
            this.$emit('NotificationError', 'FALTAN COMPLETAR LOS DATOS DE PESO')
            return false;
          }
        }
      }
      return true;
    },
    closeDetailProgram(){
      this.dialogDetailProgram = false;
      this.$nextTick(() => {
        this.dataItemProgram = Object.assign({}, this.dataItemProgramDefault)
      })
    },
    closeNotification(){
      if(this.typeTable === 'draft') {
        this.$emit('NotificationInfo', 'BORRADOR GUARDADO')
      }
    },
    getGuidesProgram: async function (program_id, operation_id, charge_date, shipment_company) {
      //this.getUnitGuide(operation_id,shipment_company)
      this.getProductOperation(operation_id)
      //this.getDriverGuide(operation_id, charge_date,shipment_company)
      this.getMethodology(operation_id);
      this.getShipmentCompanySub(operation_id, shipment_company);
    },
    getUnitGuide: async function (operation,shipment_company) {
      const response = await ShipmentRepository.getUnitWoGuide(operation,shipment_company)
      this.unitsGuide = response.data.map(function (item){
        return { pk: item.transport_unit, name: item.name, has_guide: item.has_guide, has_checklist: item.has_checklist }
      })
    },
    getDriverGuide: async function (operation, date_charge,shipment_company) {
      const response = await ShipmentRepository.getDriverWoGuide(operation, date_charge,shipment_company)
      this.driverGuide = response.data.map(function (item){
        return { pk: item.driver, name: item.name, has_guide: item.has_guide }
      })
    },
    openDriverGuide: async function (item){
      if (isNullBlankUndefined(item.shipment_company)){
        this.$emit('NotificationError', 'PRIMERO ASIGNE UNA EMPRESA DE TRANSPORTE')
        return
      }
      await this.getDriverGuide(this.dataItemProgram.operation.pk, this.dataItemProgram.charge_date,item.shipment_company.pk);

    },
    getProductOperation: async function (operation) {
      const response = await OperationRepository.getListOperationsProduct (operation,null)
      this.productList = response.data.map(function (item){
        return { pk: item.product.id, name: item.product.name }
      })
    },
    getListCompartiment: async function (transport_unit) {
      this.cisternValues = []
      if(isNullBlankUndefined(transport_unit)||isNullBlankUndefined(transport_unit.pk)){
        return
      }
      const responseCisterns = await TransportRepository.getCistern2UnitTransport(transport_unit.pk)
      this.cisternUnit = responseCisterns.data
      this.compartimentCistern = []
      for (let i = 0; i< this.cisternUnit.length; i++){
        const responseCompartiment = await TransportRepository.getCompartiments(this.cisternUnit[i].cistern,true)
        for (let i = 0; i < responseCompartiment.data.length; i++){
          this.compartimentCistern.push(
              {
                pk: responseCompartiment.data[i].pk,
                name: 'CISTERNA('+responseCompartiment.data[i].cistern_name + '), ' +
                    'COMPARTIMIENTO(' + responseCompartiment.data[i].name + '), CAPACIDAD(' + responseCompartiment.data[i].gallonage + ')',
                product: this.getProductToSelectAutomatic(),
                gallonage: responseCompartiment.data[i].gallonage
              }
          )
        }
      }
      if(this.compartimentCistern.length===1){
        this.cisternValues = []
        this.cisternValues.push(this.compartimentCistern[0])
      }
    },
    getProductToSelectAutomatic(){
      if(this.productList.length === 1) {
        return this.productList[0];
      }
      if(this.productList.length === 0) {
        return null
      }
      let is_disel = -1;
      for (let i = 0; i < this.productList.length; i++ ){
        if(this.productList[i].name === 'DIESEL B5 S-50') {
          is_disel = i;
        }
      }
      if(is_disel !== -1) {
        return this.productList[is_disel]
      }
      return this.productList[0];
    },
    addDataPetro(item){
      this.listCharge = []
      if(isNullBlankUndefined(item)||isNullBlankUndefined(item.charge)||item.charge.length===0){
        this.$emit('NotificationError', 'NO HAY DATOS')
        return
      }
      this.methodologyChargeVolume = item.methodology;
      this.dataItemShipment = JSON.parse(JSON.stringify(item));
      this.listCharge = JSON.parse(JSON.stringify(item.charge));
      this.dialogProductShipment = true;
    },
    deleteShipment: async function (item){
      try {
        await ShipmentRepository.delete(item.pk)
        await this.getProgramDetail(this.dataItemProgram.pk)
        this.getData()
      } catch (error) {
        console.log(error)
      }
    },
    saveAllProductShiptment: async function () {
      if (this.$refs.formViewVolume.validate()) {
        try{
          let volume_60 = 0;
          for(let i = 0; i < this.listCharge.length; i++) {
            await ShipmentRepository.patchShipmentProduct(
                {
                  shipment_document_product: {
                    product: this.listCharge[i].product.pk,
                    quantity: this.listCharge[i].quantity,
                    quantity_60: this.listCharge[i].quantity_60,
                  },
                }
                ,this.listCharge[i].pk)
            volume_60 = volume_60 + Number.parseFloat(this.listCharge[i].quantity_60)
          }
          if(this.methodologyChargeVolume === 'weight'){
            await ShipmentRepository.patch(this.dataItemShipment.pk,{ net_weight: this.getNetWeightCharge(Number.parseFloat(this.dataItemShipment.api_weight), volume_60) })
          }
          this.getProgramDetail(this.dataItemProgram.pk);
          this.getGuidesProgram(
              this.dataItemProgram.pk,
              this.dataItemProgram.operation.pk,
              this.dataItemProgram.charge_date,
              this.dataItemProgram.shipment_company.pk
          );
          this.$emit('NotificationSuccess', '');
          this.dialogProductShipment = false;
        } catch (error){
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewVolume.validate(true);
      }
    },
    deletePreProgram: async function (program_id){
      this.loadingData = true;
      try {
        await this.getProgramDetail(program_id)
        for(let i = 0; i<this.dataTableGuide.length; i++) {
          await ShipmentRepository.delete(this.dataTableGuide[i].pk)
        }
        await OperationRepository.deleteProgram(program_id)
        this.getData()
      } finally {
        this.loadingData = false;
      }
    },
    openUnitGuide: async function (item){
      if (isNullBlankUndefined(item.shipment_company)){
        this.$emit('NotificationError', 'PRIMERO ASIGNE UNA EMPRESA DE TRANSPORTE')
        return
      }
      await this.getUnitGuide(this.dataItemProgram.operation.pk,item.shipment_company.pk);
      if(isNullBlankUndefined(item.charge)){
        return
      }
      await this.getListCompartiment(item.transport_unit_aux)
      this.compartimentCistern = this.compartimentCistern.filter((compartiment)=>{
        return !this.compartimentIsInCharge(compartiment.pk,item.pk)
      })
      this.cisternValues = []
      for(let i = 0; i< item.charge.length; i++) {
          this.cisternValues.push({
            pk: item.charge[i].cistern_compartiment.pk,
            name: 'CISTERNA('+item.charge[i].cistern.name + ')' +
                ', COMPARTIMIENTO(' + item.charge[i].cistern_compartiment.name + ') CAPACIDAD(' + item.charge[i].gallonage+')',
            product: item.charge[i].product,
            gallonage: item.charge[i].gallonage
          })
      }
    },
    compartimentIsInCharge(cistern_compartiment_pk, guide_id){
      for(let i = 0; i< this.dataTableGuide.length; i++) {
        for(let j = 0; j< this.dataTableGuide[i].charge.length; j++) {
          if(guide_id!==this.dataTableGuide[i].pk && this.dataTableGuide[i].charge[j].cistern_compartiment.pk===cistern_compartiment_pk){
            return true;
          }
        }
      }
      return false;
    },
    isCERROVERDE(){
      if (isNullBlankUndefined(this.dataItemProgram)||isNullBlankUndefined(this.dataItemProgram.operation)||isNullBlankUndefined(this.dataItemProgram.operation.name)){
        return true;
      }
      let operationName = this.dataItemProgram.operation.name.toUpperCase().replace(/\s+/g, '')
      return (operationName === 'CERROVERDE');
    },
    selectDriver(item) {
      if(item.has_guide) {
        this.$emit('NotificationWarning', " EL CONDUCTOR YA FIGURA EN UNA GUIA DE REMISION POR DESCARGAR")
      }
    },
    selectTransportUnit(item) {
      if(!isObject((item))){
        return;
      }
      if(item.has_guide&&!item.has_checklist) {
        this.$emit('NotificationWarning', " LA UNIDAD YA FIGURA EN UNA GUIA DE REMISION POR DESCARGAR Y NO TIENE REGISTRADO UN CHECKLIST DE PRE-CARGA")
        return
      }
      if (item.has_guide) {
        this.$emit('NotificationWarning', " LA UNIDAD YA FIGURA EN UNA GUIA DE REMISION POR DESCARGAR")
        return
      }
      if (!item.has_checklist) {
        this.$emit('NotificationWarning', "LA UNIDAD NO TIENE REGISTRADO UN CHECKLIST DE PRE-CARGA")
      }
    },
    formatInTemplate(value){
      if(isNullBlankUndefined(value))
        return '0'
      return numeral(value).format('0,0.00')
    },
    getShipmentCompanySub: async function (operation, carrier) {
      const responseCompanies = await CompanyRepository.listSubCarriers(operation, carrier);
      this.shipmentCompanyGuide = responseCompanies.data;
    }
  },
}
</script>
<style scoped>

</style>
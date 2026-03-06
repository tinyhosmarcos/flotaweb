<template>
  <div>
    <table-view-layout
      ref="tableTareo"
      :data-table="dataTable"
      :limit-data="$store.state.limitDataTable"
      :total-data="totalDataTable"
      :headers-table="headersTable"
      :fields-filter="fieldsFilter"
      :show-btn-refresh="true"
      :show-btn-filter="true"
      :show-btn-expand="true"
      :show-expand-row="false"
      :show-btn-config="true"
      :items-page="itemsPage"
      :method-filter="getData"
      :loading-data="loadingData"
      :show-pagination="showPagination"
      :title-page="'PANEL DE CONFIGURACIÓN'"
      :item-key-table="'id'"
      :tabs-filter-list="tabsFilterList"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="dialogHistory" max-width="900" persistent>
      <v-card>
        <v-card-title>HISTORIAL</v-card-title>
        <v-data-table
            :items="listHistory"
            :headers="headerHistory"
            :loading="loadingHistory"
        >
          <template v-slot:[`item.scheduler`]="{ item }">
              <span v-if="item.scheduler!==null&&item.scheduler!==undefined&&item.scheduler.supervisor!==null&&item.scheduler.supervisor!==undefined">
                <v-chip color="red" label dark>{{ item.scheduler.supervisor.name }} (SUPERVISOR)</v-chip>
              </span>
            <span v-else-if="item.scheduler!==null&&item.scheduler!==undefined&&item.scheduler.driver!==null&&item.scheduler.driver!==undefined">
                <v-chip color="second" label dark>{{ item.scheduler.driver.party.name }} (CONDUCTOR)</v-chip>
              </span>
            <span v-else-if="item.scheduler!==null&&item.scheduler!==undefined&&item.scheduler.driver!==null&&item.scheduler.operator!==undefined">
                <v-chip color="third" label dark>{{ item.scheduler.operator.name }} (OPERADOR)</v-chip>
              </span>
          </template>
          <template v-slot:[`item.has_worksheet`]="{ item }">
            <v-icon v-if="item.has_worksheet === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogHistory = false">ACEPTAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogHistoryIncidence" max-width="900">
      <v-card>
        <v-card-title>HISTORIAL DE INCIDENCIAS</v-card-title>
        <v-data-table
            :items="listHistoryIncidence"
            :headers="headerHistoryIncidence"
            :loading="loadingHistoryIncidence"
        >
          <template v-slot:[`item.employee`]="{ item }">
              <span v-if="item.employee!==undefined&&item.employee.position==='supervisor'">
                <v-chip color="red" label dark>{{ item.employee.ticketer_name }} (SUPERVISOR)</v-chip>
              </span>
            <span v-else-if="item.employee!==undefined&&item.employee.position==='driver'">
                <v-chip color="second" label dark>{{ item.employee.ticketer_name }} (CONDUCTOR)</v-chip>
              </span>
            <span v-else-if="item.employee!==undefined&&item.employee.position==='operator'">
                <v-chip color="third" label dark>{{ item.employee.ticketer_name }} (OPERADOR)</v-chip>
              </span>
          </template>
          <template v-slot:[`item.reliever`]="{ item }">
              <span v-if="item.reliever!==null&&item.reliever!==undefined">
                {{ item.reliever.name }}
              </span>
            <span v-else>
                <v-icon>
                  mdi-minus
                </v-icon>
              </span>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogHistoryIncidence = false">ACEPTAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="detailWorking" max-width="500">
      <v-card>
        <v-card-title>DETALLE</v-card-title>
        <v-data-table
          :headers="headersTableWorkSheet"
          :items="listWorkSheetData"
          hide-default-header
          :loading="loagingWorks"
          hide-default-footer
        >
          <template v-slot:[`item.working_state`]="{ item }">
            <span v-if="item.working_state==='worked'">
              TRABAJO
            </span>
            <span v-else-if="item.working_state==='rested'">
              DESCANSO
            </span>
            <span v-else-if="item.working_state==='licence'">
              LICENCIA
            </span>
            <span v-else-if="item.working_state==='holiday'">
              VACACIONES
            </span>
            <span v-else-if="item.working_state==='training'">
              CAPACITACIÓN
            </span>
            <span v-else-if="item.working_state==='medical_licence'">
              DESCANSO MÉDICO
            </span>
            <span v-else-if="item.working_state==='retired'">
              RETIRADO
            </span>
          </template>
          <template v-slot:[`item.actions`]="{ item }">
            <v-icon
                v-if="item.working_date === today"
                small
                class="mr-2"
                @click="editItemWorkSheet(item)"
            >
              mdi-pencil
            </v-icon>
            <v-icon
                v-else
                small
                class="mr-2"
            >
              mdi-minus
            </v-icon>
          </template>
        </v-data-table>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn color="primary" @click="detailWorking = false">
            ACEPTAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogSimulateDate" max-width="600">
      <v-card>
        <v-card-title>CAMBIAR FECHA DE VISUALIZACIÓN</v-card-title>
        <v-card-text>
          <v-menu
              v-model="menuSimulateDate"
              :close-on-content-click="false"
              transition="scale-transition"
              offset-y
              max-width="290px"
              min-width="auto"
          >
            <template v-slot:activator="{ on, attrs }">
              <v-text-field
                  v-model="todayInput"
                  label="FECHA DE VISUALIZACIÓN"
                  clearable
                  persistent-hint
                  outlined
                  required="true"
                  :rules="rule"
                  dense
                  readonly
                  v-bind="attrs"
                  v-on="on"
              />
            </template>
            <v-date-picker
                v-model="todayInput"
                no-title
                color="primary"
            >
              <v-spacer />
              <v-btn text @click="menuSimulateDate = false"> CANCELAR </v-btn>
              <v-btn text @click="menuSimulateDate = false"> OK </v-btn>
            </v-date-picker>
          </v-menu>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="dialogSimulateDate=false" text>
            CANCELAR
          </v-btn>
          <v-btn color="primary" @click="dialogSimulateDate = false; today = todayInput; getData()">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogRelieve" max-width="600">
      <v-card>
        <v-card-title>RELEVAR</v-card-title>
        <!--v-card-text v-if="listRelieve.length===0&&!loagingRelieve">
          No hay relevos disponibles
        </v-card-text-->
        <!--v-card-text v-if="listRelieve.length!==0&&!loagingRelieve">
          <span>El empleado {{typePosition}}, esta listo para relevar este puesto.</span>
        </v-card-text-->
        <v-card-text>
          <v-form
              ref="formNewRelieveProgram"
              v-model="validRelieveProgram"
              lazy-validation
              @submit.prevent
          >
            <v-menu
                v-model="menuRelieveProgram"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItem.date_rest_start"
                    label="EL RELEVO SE PROGRAMA PARA LA SIGUENTE FECHA"
                    clearable
                    persistent-hint
                    outlined
                    required="true"
                    :rules="rule"
                    dense
                    readonly
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  v-model="dataItem.date_rest_start"
                  :min="minRelieve"
                  :max="dataItem.date_end"
                  no-title
                  color="primary"
              >
                <v-spacer />
                <v-btn text @click="menuRelieveProgram = false"> Cancelar </v-btn>
                <v-btn text @click="menuRelieveProgram = false"> OK </v-btn>
              </v-date-picker>
            </v-menu>
            <!--v-text-field
                v-model="dataItem.date_rest_start"
                label="EL RELEVO SE PROGRAMA PARA LA SIGUENTE FECHA"
                persistent-hint
                outlined
                required="true"
                :rules="rule"
                dense
                readonly
            /-->
            <v-combobox
                v-model="selectRelieve"
                label="RELEVO"
                :items="listRelieveAvailable"
                outlined
                dense
                item-text="name"
                item-value="pk"
                return-object
            >
            </v-combobox>
          </v-form>
        </v-card-text>
        <v-progress-linear v-if="loagingRelieve" indeterminate/>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="dialogRelieve=false" text>
            CANCELAR
          </v-btn>
          <v-btn color="primary" @click="saveRelieve" :disabled="!validRelieveProgram">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogDeleteTicket" max-width="500">
      <v-card>
        <v-card-title>RETIRAR DE PROGRAMACIÓN</v-card-title>
        <v-card-text>
          ¿ Esta seguro de realizar esta acción ?
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="dialogDeleteTicket=false" text>
            CANCELAR
          </v-btn>
          <v-btn color="primary" @click="deleteTicket">
            ACEPTAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogMoreDays" max-width="500">
      <v-card>
        <v-card-title>AMPLIAR TIEMPO DE TRABAJO</v-card-title>
        <v-card-subtitle v-if="dataItem.working_variation!==0">
          Ya se cuentan con {{dataItem.working_variation}} días de ampliación previamente
        </v-card-subtitle>
        <v-card-text>
          Este tipo de acción rompe una programación establecida, se enviará una notificación por la acción
        </v-card-text>
        <v-text-field
            v-model.number="countDays"
            label="INGRESAR NÚMERO DE DÍAS"
            clearable
            persistent-hint
            class="mx-3"
            outlined
            required="true"
            :rules="ruleNumberWorking"
            dense
            type="number"
        />
        <v-textarea
            v-model="dataItem.reason_variation"
            label="INGRESAR RAZÓN"
            clearable
            row-height="3"
            persistent-hint
            class="mx-3"
            outlined
            required="true"
            :rules="rule"
            dense
        />
        <v-combobox
            v-model="dataItem.authorizer_variation"
            :items="dataParty"
            label="EMPLEADO AUTORIZACIÓN"
            clearable
            return-object
            item-text="name"
            item-value="pk"
            class="mx-3"
            outlined
            required="true"
            :rules="rule"
            dense
        />
        <v-card-actions>
          <v-spacer />
          <v-btn :disabled="loadingBtn" @click="dialogMoreDays=false" text>
            CANCELAR
          </v-btn>
          <v-btn :loading="loadingBtn" color="primary" @click="moreDaysTicket">
            ACEPTAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogLicense" max-width="600" persistent>
      <v-card>
        <v-card-title>INCIDENCIA</v-card-title>
        <v-card-text>
          <v-form
              ref="formNewTicket"
              v-model="validTicket"
              lazy-validation
              @submit.prevent
          >
            <v-select
               v-model="dataItemTicket.tycket_type"
               label="INCIDENCIA"
              :items="typeLicense"
               :disabled="only_see_ticket"
               required="true"
               :rules="rule"
               item-text="text"
               outlined
               dense
               item-value="value"
            />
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
                    v-model="dataItemTicket.date_range"
                    label="RANGO DE FECHA PARA INCIDENCIA"
                    clearable
                    persistent-hint
                    outlined
                    :disabled="only_see_ticket"
                    required="true"
                    :rules="rule"
                    dense
                    readonly
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <!--:min="new Date().toISOString().substr(0, 10)"-->
              <v-date-picker
                  v-model="dataItemTicket.date_range"
                  no-title
                  color="primary"
                  range
              >
                <v-spacer />
                <v-btn text @click="menu = false"> CANCELAR </v-btn>
                <v-btn text @click="menu = false"> OK </v-btn>
              </v-date-picker>
            </v-menu>
            <v-textarea
                v-model="dataItemTicket.comment"
                label="INGRESAR RAZÓN"
                clearable
                row-height="3"
                persistent-hint
                :disabled="only_see_ticket"
                outlined
                required="true"
                :rules="rule"
                dense
            />
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn v-if="!only_see_ticket" text @click="cancelCreatedTicket">CANCELAR</v-btn>
          <v-btn v-else text @click="cancelCreatedTicket">OK</v-btn>
          <v-btn v-if="!only_see_ticket" color="primary" @click="saveTicket" :loading="loadingBtn">GUARDAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAddRegiter" width="600px" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title> CREAR PROGRAMACIONES </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cancelCreated()" :disabled="loadingBtn">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-5">
          <v-form
            ref="formNewRegister"
            v-model="valid"
            lazy-validation
            @submit.prevent
          >
            <v-row>
              <v-col cols="12" :md="12" :lg="12" sm="12" class="mt-0 mb-0 pt-0 pb-0">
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
                      v-model="dataItem.date_start"
                      label="FECHA DE INICIO"
                      v-on="on"
                      dense
                      outlined
                      readonly
                    />
                  </template>
                  <!--:min="new Date().toISOString().substr(0, 10)"-->
                  <v-date-picker
                    v-model="dataItem.date_start"
                    no-title
                    color="primary"
                  >
                    <v-spacer />
                    <v-btn text @click="menu2 = false"> Cancelar </v-btn>
                    <v-btn text @click="menu2 = false"> OK </v-btn>
                  </v-date-picker>
                </v-menu>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="createMassiveProgram()" :loading="loadingBtn">
            REGISTRAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogWorkSheet" max-width="700">
      <v-card>
        <v-card-title>{{formTitleWorkSheet}}</v-card-title>
        <v-card-text>
          <v-row class="mt-0 mb-0 pt-0 pb-0">
            <v-select
                v-model="working_state"
                :items="listWorkingState"
                required="true"
                class="mx-3 mt-0 mb-0 pt-0 pb-0"
                :rules="rule"
                item-value="value"
                return-object
                disabled
                item-text="text"
                label="GUARDAR COMO: "
                dense
                outlined
            />
            <v-menu
                v-model="menuWorkSheet"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="today"
                    label="FECHA DE REGISTRO"
                    clearable
                    persistent-hint
                    outlined
                    required="true"
                    :loading="loadingAllow"
                    :disabled="loadingAllow"
                    :rules="rule"
                    dense
                    readonly
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <!--:min="new Date().toISOString().substr(0, 10)"-->
              <v-date-picker
                  v-model="today"
                  no-title
                  color="primary"
                  :allowed-dates="allowedDates"
              >
                <v-spacer />
                <v-btn text @click="menuWorkSheet = false"> CANCELAR </v-btn>
                <v-btn text @click="menuWorkSheet = false"> OK </v-btn>
              </v-date-picker>
            </v-menu>
          </v-row>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            :disabled="loadingBtn"
            @click="dialogWorkSheet = false;"
            text
          >
            CANCELAR
          </v-btn>
          <v-btn
           :disabled="loadingAllow"
           :loading="loadingBtn||loadingAllow"
           @click="saveWorkSheet"
           color="primary"
          >
            VALIDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogSeeRelieves" max-width="500">
      <v-card>
        <v-card-title>RELEVO DE INCIDENCIA</v-card-title>
        <v-card-text v-if="relieveActive">
          No hay relevos
        </v-card-text>
        <v-card-text v-else>
          <span>El empleado {{relieveActive}},relevo este puesto.</span>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn @click="dialogSeeRelieves=false" text>
            OK
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogExportReport" max-width="500">
      <v-card>
        <v-card-title>EXPORTAR REPORTE</v-card-title>
        <v-card-text>
          <v-form
              ref="formExportReport"
              v-model="validExportReport"
              lazy-validation
              @submit.prevent
          >
            <v-text-field
                v-if="fieldsFilter.length > 0
                && fieldsFilter[1] !== null
                && fieldsFilter[1] !== undefined
                && fieldsFilter[1].value !== null
                && fieldsFilter[1].value !== undefined
                && fieldsFilter[1].show"
                v-model="fieldsFilter[1].value.name"
                label="OPERACION"
                disabled
                outlined
                dense
            />
            <v-text-field
                v-if="fieldsFilter.length > 0
                && fieldsFilter[2] !== null
                && fieldsFilter[2] !== undefined
                && fieldsFilter[2].value !== null
                && fieldsFilter[2].value !== undefined
                && fieldsFilter[2].show"
                v-model="fieldsFilter[2].value.name"
                label="EMPRESA DE TRANSPORTE"
                disabled
                outlined
                dense
            />
            <v-menu
                v-model="menuReport"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="rangeExport"
                    label="RANGO DE FECHA PARA REPORTE"
                    clearable
                    persistent-hint
                    outlined
                    required="true"
                    :rules="rule"
                    dense
                    readonly
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <!--:min="new Date().toISOString().substr(0, 10)"-->
              <v-date-picker
                  v-model="rangeExport"
                  no-title
                  color="primary"
                  range
              >
                <v-spacer />
                <v-btn text @click="menuReport = false"> Cancelar </v-btn>
                <v-btn text @click="menuReport = false"> OK </v-btn>
              </v-date-picker>
            </v-menu>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogExportReport=false">
            CANCELAR
          </v-btn>
          <v-btn color="primary" @click="generateReport">
            EXPORTAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
/*
DETALLE DIARIO - 0
ROMPER DESCANSO - 1
CREAR LICENCIA - 2
AMPLIAR - 3
RELEVAR - 4
RETIRAR - 5
PROGRAMAR - 6
HISTORIAL - 7
GENERAR EXCEL - 8
CHECKING DE TRABAJO -9
HISTORIAL DE INCIDENCIAS -10
* */


import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import OperationRequest from "../../models/documentary-module/operationSchedule.js";
import OperationTicketRequest from "../../models/documentary-module/OperationTicket";
import {isNullBlankUndefined, isObject} from '../../util/reviewData.js';
import moment from "moment";
import {createURL} from "../../util/helpers";
import {mapState} from "vuex";
const OperationRepository = RepositoryFactory.get("operation");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const TareoRepository = RepositoryFactory.get("tareo");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.schedule-view_schedule_web')) {
      next();
    } else {
      next('401');
    }
  },
  name: "Tareo-List",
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
      return this.modeEdit === false ? "NUEVO REGISTRO" : "RELEVAR REGISTRO";
    },
    formTitleWorkSheet (){
      return this.modeEditWorksheet === false ?
          "CHECKING DE TRABAJO":
          "EDITAR REGISTRO DE TRABAJO DEL " + this.working_date;
    }
  },
  data: () => ({
    page: {
      title: "Tareo-List",
    },
    selected: [],
    minRelieve: null,
    modeEditWorksheet: false,
    dataItem: new OperationRequest(),
    dataItemDefault: new OperationRequest(),
    dataItemTicket: new OperationTicketRequest(),
    dataItemDefaultTicket: new OperationTicketRequest(),
    headersTable: FactoryHeader.get("listAvailable"),
    headersTableWorkSheet: FactoryHeader.get("listWorkSheet"),
    rule: [(v) => !!v || "El campo es requerido"],
    listDateAllowNo: [],
    ruleNumberWorking: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value && value > 0) || "Este campo debe ser positivo",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => (value && value <= 3) || "Este campo debe ser menor a 4",
    ],
    dataTable: [],
    loagingWorks: false,
    working_date: '',
    working_id: -1,
    loagingRelieve: false,
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    listRelieve: [],
    fieldsFilter: [],
    btnsRight: [],
    showPagination: false,
    loadingData: false,
    valid: false,
    validTicket: false,
    loadingBtn: false,
    supervisoresE: [],
    inspectoresE: [],
    operacionesE: [],
    operatorsE: [],
    carriersE: [],
    flagOnlyOneOperation: false,
    typeLicense: [
      {
        "value": "licence",
        "text":"Licencia",
      },
      {
        "value": "holiday",
        "text":"Vacaciones",
      },
      {
        "value": "training",
        "text":"Capacitaciones",
      },
      {
        "value": "medical_licence",
        "text":"Descanso médico",
      },
    ],
    working_state: '',
    menuReport: false,
    rangeExport: null,
    dialogWorkSheet: false,
    validExportReport: false,
    listWorkingState: [
      {
        "value": "worked",
        "text":"TRABAJO",
      },
      {
        "value": "rested",
        "text":"DESCANSO",
      },
      {
        "value": "licence",
        "text":"LICENCIA",
      },
      {
        "value": "holiday",
        "text":"VACACIONES",
      },
      {
        "value": "training",
        "text":"CAPACITACIÓN",
      },
      {
        "value": "medical_licence",
        "text":"DESCANSO MEDICO",
      },
      {
        "value": "retired",
        "text":"RETIRADO",
      },
    ],
    conductoresE: [],
    dataParty: [],
    tabsFilterList: [],
    modeEdit: false,
    dialogExportReport: false,
    menu2: false,
    menu: false,
    dialogAddRegiter: false,
    dialogMoreDays: false,
    countDays: 0,
    detailWorking: false,
    only_see_ticket: false,
    dialogLicense: false,
    dialogDeleteTicket: false,
    labelpartyname: 'NOMBRE DEL EMPLEADO',
    loadingPartyName: false,
    typePosition: '',
    menuWorkSheet: false,
    dialogRelieve: false,
    typeTable: 'available',
    listWorkSheetData: [],
    menuSimulateDate: false,
    dialogSimulateDate: false,
    //today: new Date().toISOString().substr(0, 10), .subtract(36, "days")
    today: moment().format("YYYY-MM-DD"),
    todayInput: moment().format("YYYY-MM-DD"),
    dialogHistory: false,
    validRelieveProgram: false,
    listHistory: [],
    headerHistory: FactoryHeader.get('listareo'),
    loadingHistory: false,
    dialogHistoryIncidence: false,
    listHistoryIncidence: [],
    headerHistoryIncidence: FactoryHeader.get('listIncidents'),
    loadingHistoryIncidence: false,
    relieveActive: '',
    dialogSeeRelieves: false,
    menuRelieveProgram: false,
    dateRelieveProgram: null,
    listRelieveAvailable: [],
    selectRelieve: '',
    loadingAllow: false,
  }),
  created() {
    // this.getData();
    this.getExtraData();
    this.btnsRight = [
      {
        icon: "mdi-information-variant",
        description: "DETALLE DIARIO",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.detailWorking = true;
          this.getDetailWorkSheet();
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-view_worksheet'),
        show: false,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-alarm-snooze",
        description: "ROMPER DESCANSO",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.breakBreak()
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-edit_resting_variation'),
        show: false,
        loading: false,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-clipboard-plus",
        description: "CREAR LICENCIA",
        action: (params) => {
          this.only_see_ticket = false;
          this.dialogLicense = true
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-create_license'),
        show: false,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-clock-out",
        description: "AMPLIAR",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogMoreDays = true;
          this.countDays = 1;
          this.getExtraDataByOperationSupervisor(this.dataItem.operation.pk);
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-edit_working_variation'),
        show: false,
        ruleActivate: (data) => {
          if (data.length === 1 ) {
            let fecha1 = moment(data[0].date_rest_start);
            let fecha2 = moment();
            var diferencia = fecha1.diff(fecha2, 'days')
          }
          return data.length === 1 && !data[0].has_ticket
              && (diferencia+1) === 1&& data[0].working_variation<=6;
        }
      },
      {
        icon: "mdi-account-alert",
        description: "RELEVAR",
        action: (params) => {
          this.dataItem = Object.assign({}, params[0]);
          this.dialogRelieve = true;
          this.selectRelieve = ''
          this.minRelieve = moment(this.dataItem.date_rest_start).format("YYYY-MM-DD");
          this.getRelieves();
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-relieve_program'),
        show: false,
        ruleActivate: (data) => {
          if (data.length === 1 ) {
            let fecha1 = moment(data[0].date_end);
            let fecha2 = moment(this.todayInput);
            var diferencia = fecha1.diff(fecha2, 'days')
          }
          return data.length === 1 && data[0].scheduler !== undefined &&
              data[0].scheduler.driver !== undefined && diferencia<=3 && data[0].relieve === null ;
        }
      },
      {
        icon: "mdi-account-remove",
        description: "RETIRAR",
        action: (params) => {
          this.dialogDeleteTicket = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        show: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-remove_program'),
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus-box",
        description: "PROGRAMAR",
        action: (params) => {
          this.dialogAddRegiter = true;
          this.selected = params;
        },
        show: true,
        loading: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-create_program'),
        ruleActivate: (data) => data.length > 0,
      },
      {
        icon: "mdi-history",
        description: "HISTORIAL DE PROGRAMACIONES",
        action: () => {
          this.getHistory();
          this.dialogHistory = true;
        },
        show: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-view_history_program'),
        ruleActivate: () => true,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          this.dialogExportReport = true;
        },
        show: false,
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-export_report'),
        loading: false,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-account-check",
        color: "red",
        description: "CHECKING DE TRABAJO",
        action: (params) => {
          this.modeEditWorksheet = false;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.working_state = {
            value: 'worked',
            text:'TRABAJO'
          }
          this.dialogWorkSheet = true;
          this.allowDatesChecking();
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-create_worksheet_working'),
        show: false,
        ruleActivate: (data) => data.length === 1 /*&& !data[0].has_worksheet*/,
      },
      {
        icon: "mdi-account-check",
        color: "red",
        description: "CHECKING DE DESCANSO",
        action: (params) => {
          this.modeEditWorksheet = false;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.working_state = {
           value: 'rested',
           text:'DESCANSO'
          }
          this.dialogWorkSheet = true;
          this.allowDatesChecking();
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-create_worksheet_sleep'),
        show: false,
        ruleActivate: (data) => data.length === 1 /*&& !data[0].has_worksheet*/,
      },
      {
        icon: "mdi-account-check",
        color: "red",
        description: "CHECKING DE INCIDENCIA",
        action: (params) => {
          this.modeEditWorksheet = false;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          if (this.dataItem.tycket_type === 'training') {
            this.working_state = {
              value: 'training',
              text:'CAPACITACIÓN'
            }
          } else if (this.dataItem.tycket_type === 'holiday') {
            this.working_state = {
              value: 'holiday',
              text:'VACACIONES'
            }
          } else if (this.dataItem.tycket_type === 'licence') {
            this.working_state = {
              value: 'licence',
              text:'LICENCIA'
            }
          } else if (this.dataItem.tycket_type === 'medical_licence') {
            this.working_state = {
              value: 'medical_licence',
              text:'DESCANSO MEDICO'
            }
          } else if (this.dataItem.tycket_type === 'retired') {
            this.working_state = {
              value: 'retired',
              text:'DESCANSO RETIRADO'
            }
          }
          this.dialogWorkSheet = true;
          this.allowDatesChecking();
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-create_worksheet_license'),
        show: false,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-history",
        description: "HISTORIAL DE INCIDENCIAS",
        action: () => {
          this.getHistoryIncidence();
          this.dialogHistoryIncidence = true;
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-view_history_license'),
        show: false,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-eye",
        description: "VER RAZÓN DE INCIDENCIA",
        action: (params) => {
          this.dialogLicense = true
          this.only_see_ticket = true;
          this.dataItemTicket = JSON.parse(JSON.stringify(params[0]));
          this.dataItemTicket.date_range = [this.dataItemTicket.date_start, this.dataItemTicket.date_end]
        },
        permission: true,
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-human-handsup",
        description: "ROMPER TRABAJO",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.breakBreakWorking()
        },
        permission: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-edit_working_break'),
        show: false,
        loading: false,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-calendar-today",
        description: "FECHA DE VISUALIZACIÓN",
        action: () => {
          this.dialogSimulateDate = true;
        },
        show: AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.tareo-edit_date_system'),
        ruleActivate: () => true,
      },
    ];
    this.tabsFilterList = [
      {
        name: "DISPONIBLES",
        action: () => {
          if (this.typeTable !== 'available'){
            this.typeTable = 'available';
            this.configActiveButtons([6]);
            this.getData();
            this.$refs.tableTareo.cleanSelected();
            this.fieldsFilter[0].value = ''
          }
        },
      },
      {
        name: "PROGRAMADOS",
        action: () => {
          if (this.typeTable !== 'programming'){
            this.typeTable = 'programming';
            this.configActiveButtons([2, 4, 5, 7, 8]);
            this.getData();
            this.$refs.tableTareo.cleanSelected();
            this.fieldsFilter[0].value = ''
          }
        },
      },
      {
        name: "TRABAJANDO",
        action: () => {
          if (this.typeTable !== 'working'){
            this.typeTable = 'working';
            this.configActiveButtons([0, 3, 9,14]);
            this.getData();
            this.$refs.tableTareo.cleanSelected();
            this.fieldsFilter[0].value = ''
          }
        },
      },
      {
        name: "EN DESCANSO",
        action: () => {
          if (this.typeTable !== 'sleep'){
            this.typeTable = 'sleep';
            this.configActiveButtons([0, 1, 10]);
            this.getData();
            this.$refs.tableTareo.cleanSelected();
            this.fieldsFilter[0].value = ''
          }
        },
      },
      {
        name: "INCIDENCIAS",
        action: () => {
          if (this.typeTable !== 'incidence'){
            this.typeTable = 'incidence';
            this.configActiveButtons([0,11,12,13]);
            this.getData();
            this.$refs.tableTareo.cleanSelected();
            this.fieldsFilter[0].value = ''
          }
        },
      },
    ];
    this.fieldsFilter = [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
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
          } else {
            this.getExtraDataByOperationCarrier("");
          }
          this.fieldsFilter[2].value = "";
        },
      },
      {
        type: "combobox",
        label: "EMPRESA",
        value: "",
        items: [],
        show: true,
        multiple: true,
      },
    ]
    this.configActiveButtons([6]);
  },
  methods: {
    generateReport (){
      if (this.$refs.formExportReport.validate()) {
      this.btnsRight[8].loading = true
          TareoRepository.export(this.fieldsFilter[1].value, this.fieldsFilter[2].value,this.rangeExport).then(({ data }) => {
            createURL("REPORTE_DE_CONTROL_PERSONAL",data,'xlsx')
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationInfo', "NO SE ENCONTRARON RESULTADOS")
          }).finally(()=>{
            this.btnsRight[8].loading = false;
            this.rangeExport = null;
            this.dialogExportReport = false;
          });
      } else {
        this.$refs.formExportReport.validate(true);
      }
    },
    getHistoryIncidence: async function(){
      this.loadingHistoryIncidence = true;
      const response = await OperationRepository.getOperationsTicketHistory(this.todayInput);
      this.listHistoryIncidence = []
      for (let i = 0; i < response.data.length; i++) {
        let o = { id: response.data[i].pk }
        if (!isNullBlankUndefined(response.data[i].ticketer)){
          var e
          if (response.data[i].ticketer.operator!==undefined) {
            e = {
              ticketer_name: response.data[i].ticketer.operator.name,
              position: 'operator'
            }
            response.data[i] = Object.assign(response.data[i],e);
          } else if (response.data[i].ticketer.supervisor!==undefined){
            e = {
              employee: {
                ticketer_name: response.data[i].ticketer.supervisor.name,
                position: 'supervisor'
              }
            }
            response.data[i] = Object.assign(response.data[i],e);
          } else if (response.data[i].ticketer.driver!==undefined) {
            e = {
              employee: {
                ticketer_name: response.data[i].ticketer.driver.party.name,
                position: 'driver'
              }
            }
            response.data[i] = Object.assign(response.data[i],e);
          }
        }
        response.data[i] = Object.assign(response.data[i],o);
        this.listHistoryIncidence.push(response.data[i])
      }
      this.loadingHistoryIncidence = false;
    },
    getHistory: async function(){
      this.loadingHistory = true;
      const response = await OperationRepository.getScheduledHistory(
          this.todayInput,
          this.fieldsFilter[1].value
      );
      this.listHistory = response.data;
      this.loadingHistory = false;
    },
    saveWorkSheet: async function(){
      try {
        this.loadingBtn = true;
        if(!this.modeEditWorksheet) {
          let dataRequest = {
            operation: this.dataItem.operation.pk,
            operation_supervisor: null,
            operation_operator: null,
            operation_driver: null,
            working_date: this.today,
            working_state: this.working_state.value,
          }
          if (this.typeTable !== 'incidence') {
            if (this.dataItem.scheduler.supervisor !== undefined) {
              dataRequest.operation_supervisor = this.dataItem.scheduler.pk
            } else if (this.dataItem.scheduler.driver !== undefined) {
              dataRequest.operation_driver = this.dataItem.scheduler.pk
            } else if (this.dataItem.scheduler.operator !== undefined) {
              dataRequest.operation_operator = this.dataItem.scheduler.pk
            }
          } else {
            if (this.dataItem.ticketer.supervisor !== undefined) {
              dataRequest.operation_supervisor = this.dataItem.ticketer.pk
            } else if (this.dataItem.ticketer.driver !== undefined) {
              dataRequest.operation_driver = this.dataItem.ticketer.pk
            } else if (this.dataItem.ticketer.operator !== undefined) {
              dataRequest.operation_operator = this.dataItem.ticketer.pk
            }
          }
          await TareoRepository.postWorkSheet(dataRequest);
        } else {
          let valueState = this.working_state
          if (isObject((this.working_state))){
            valueState = this.working_state.value
          }
          await TareoRepository.updateWorkSheet({ working_state: valueState},this.working_id);
        }
        this.$refs.tableTareo.cleanSelected();
        this.$emit('NotificationSuccess', '')
        this.dialogWorkSheet = false;
        this.getData();
        // this.getDetailWorkSheet();
      }
      catch (error) {
        this.$emit('NotificationError', error.response.data.message)
      }  finally {
        this.loadingBtn = false;
      }
    },
    createMassiveProgram: async function(){
      this.loadingBtn = true
      try {
        for (let i = 0; i < this.selected.length; i++){
          let dataRequest = {
            operation: this.selected[i].operation.pk,
            operation_supervisor: null,
            operation_operator: null,
            operation_driver: null,
            date_start: this.dataItem.date_start,
            working_variation: 0,
            resting_variation: 0
          }
          if (this.selected[i].rol === 'supervisor') {
            let id = this.selected[i].id;
            id = id.substring(0,this.selected[i].id.indexOf('supervisor')-1);
            dataRequest.operation_supervisor = parseInt(id,10);
          } else if (this.selected[i].rol === 'operator') {
            let id = this.selected[i].id;
            id = id.substring(0,this.selected[i].id.indexOf('operator')-1);
            dataRequest.operation_operator = parseInt(id,10);
          } else if (this.selected[i].rol === 'driver') {
            let id = this.selected[i].id;
            id = id.substring(0,this.selected[i].id.indexOf('driver')-1);
            dataRequest.operation_driver = parseInt(id,10);
          }
          await OperationRepository.postScheduled(dataRequest);
        }
        this.$refs.tableTareo.cleanSelected();
        this.$emit('NotificationSuccess', '')
        this.cancelCreated();
      }
      catch (error) {
        try {
          this.$emit('NotificationError', error.response.data.message)
        } catch {
          this.$emit('NotificationError', '')
        }
      } finally {
        this.getData();
        this.loadingBtn = false
      }
    },
    breakBreakWorking: async function(){
      try {
        let fecha1 = moment(this.dataItem.date_rest_start);
        let fecha2 = moment(this.todayInput);
        this.btnsRight[14].loading = true;
        await OperationRepository.patchScheduled(this.dataItem.id,
            {working_variation: fecha2.diff(fecha1, 'days') + this.dataItem.working_variation}
        );
        this.$emit('NotificationSuccess', '');
        this.getData();
        this.$refs.tableTareo.cleanSelected();
      } catch {
        this.$emit('NotificationError', '')
      } finally {
        this.btnsRight[14].loading = false;
      }
    },
    breakBreak: async function(){
      try {
        let fecha1 = moment(this.dataItem.date_end);
        let fecha2 = moment(this.todayInput);
        this.btnsRight[1].loading = true;
        await OperationRepository.patchScheduled(this.dataItem.id,
            {resting_variation: fecha2.diff(fecha1, 'days')}
        );
        this.$emit('NotificationSuccess', '');
        this.getData();
        this.$refs.tableTareo.cleanSelected();
      } catch {
        this.$emit('NotificationError', '')
      } finally {
        this.btnsRight[1].loading = false;
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        var response
        if (this.typeTable === 'programming') {
          response = await OperationRepository.getScheduled(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              "",
              "",
              "",
              '',
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value,
              this.todayInput
          );
          this.dataTable = response.data.results;
        } else if (this.typeTable === 'available'){
          response = await TareoRepository.getAvailableWorkers(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.todayInput,
              this.fieldsFilter[2].value
          );
          this.dataTable = [];
          for (let i = 0; i< response.data.results.length; i++){
            response.data.results[i].id = response.data.results[i].id + '-' + response.data.results[i].rol
            this.dataTable.push(response.data.results[i])
          }
        } else if (this.typeTable === 'sleep'){
          response = await TareoRepository.getRestingWorkers(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.todayInput,
              this.fieldsFilter[2].value
          );
          this.dataTable = response.data.results;
        } else if (this.typeTable === 'working'){
          response = await TareoRepository.getWorkingWorkers(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              this.fieldsFilter[1].value,
              this.todayInput,
              this.fieldsFilter[2].value
          );
          this.dataTable = response.data.results;
        } else if (this.typeTable === 'incidence'){
          response = await OperationRepository.getOperationsTicket(
              this.$store.state.limitDataTable,
              this.offsetDataTable,
              this.fieldsFilter[0].value,
              this.todayInput,
              this.fieldsFilter[1].value,
              this.fieldsFilter[2].value
          );
          this.dataTable = []
          for (let i = 0; i < response.data.results.length; i++) {
            let o = { id: response.data.results[i].pk }
            if (!isNullBlankUndefined(response.data.results[i].ticketer)){
              var e
              if (response.data.results[i].ticketer.operator!==undefined) {
                e = {
                  employee: {
                    ticketer_name: response.data.results[i].ticketer.operator.name,
                    position: 'operator'
                  }
                }
                response.data.results[i] = Object.assign(response.data.results[i],e);
              } else if (response.data.results[i].ticketer.supervisor!==undefined){
                e = {
                  employee: {
                    ticketer_name: response.data.results[i].ticketer.supervisor.name,
                    position: 'supervisor'
                  }
                }
                response.data.results[i] = Object.assign(response.data.results[i],e);
              } else if (response.data.results[i].ticketer.driver!==undefined) {
                e = {
                  employee: {
                    ticketer_name: response.data.results[i].ticketer.driver.party.name,
                    position: 'driver',
                    ticketer_company: response.data.results[i].ticketer.driver.company.party,
                  }
                }
                response.data.results[i] = Object.assign(response.data.results[i],e);
              }
            }
            response.data.results[i] = Object.assign(response.data.results[i],o);
            this.dataTable.push(response.data.results[i])
          }
        }
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (let i = 0; i < Math.ceil(this.totalDataTable / this.$store.state.limitDataTable); i++) {
          this.itemsPage.push(i + 1);
        }
      } catch (e) {
        console.log(e);
      } finally {
        if (this.typeTable === 'programming') {
          this.headersTable = FactoryHeader.get('listProgram')
        } else if (this.typeTable === 'available') {
          this.headersTable = FactoryHeader.get('listAvailable')
        } else if (this.typeTable === 'sleep') {
          this.headersTable = FactoryHeader.get('listareo')
        } else if (this.typeTable === 'working'){
          this.headersTable = FactoryHeader.get('listareo')
        } else if (this.typeTable === 'incidence'){
          this.headersTable = FactoryHeader.get('listIncidents')
        }
        this.loadingData = false;
        this.showPagination = true;
      }
    },
    getExtraData: async function () {
      this.loadingData = true
      const responseOperation = await OperationRepository.getOperationsList();
      this.fieldsFilter[1].items = responseOperation.data;
        if (this.fieldsFilter[1].items.length === 1) {
          this.flagOnlyOneOperation = true
          this.fieldsFilter[1].show = false
          this.getExtraDataByOperationCarrier(this.fieldsFilter[1].items[0].pk)
        } else {
          this.flagOnlyOneOperation=false
          this.getExtraDataByOperationCarrier('')
        }
      this.getData()
    },
    getExtraDataByOperationCarrier: async function (operation) {
      this.fieldsFilter[2].loading = true;
      let operationCarrierArray=[];
      for(let i=0; i<operation.length; i++){
        operationCarrierArray.push(operation[i].pk)
      }
      const responseCompaniCarrier = await OperationRepository.getCompaniesCarrierbyOperation(operationCarrierArray.join());
      this.fieldsFilter[2].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[2].items.push({
          pk: responseCompaniCarrier.data[i].carrier.name,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[2].loading = false;
      this.fieldsFilter[2].show = !(this.fieldsFilter[2].items.length === 1 && this.flagOnlyOneOperation);
      if (this.fieldsFilter[2].items.length === 1) {
        this.fieldsFilter[2].value = this.fieldsFilter[2].items[0]
      }
    },
    getExtraDataNameParty(data) {
      if (!isNullBlankUndefined(this.dataItem.operation)&& !isNullBlankUndefined(this.dataItem.position)){
        if (data === 'SUPERVISOR') {
          this.getExtraDataByOperationSupervisor(this.dataItem.operation)
        } else if (data === 'CONDUCTOR') {
          this.getExtraDataByOperationDriver(this.dataItem.operation)
        } else if (data === 'OPERADOR') {
          this.getExtraDataByOperationOperator(this.dataItem.operation)
        }
      }
    },
    editItemWorkSheet(item){
      this.modeEditWorksheet = true;
      this.editedIndexWork = this.listWorkSheetData.indexOf(item)
      this.working_state = item.working_state;
      this.dialogWorkSheet = true
      this.working_date = item.working_date;
      this.working_id = item.pk;
    },
    getExtraDataByOperationSupervisor: async function (operation) {
      this.loadingPartyName = true
      const response = await OperationRepository.getSupervisoresByOperation(operation);
      this.dataParty = [];
      for (let i = 0; i < response.data.length; i++) {
        this.dataParty.push({
          pk: response.data[i].pk,
          name: response.data[i].supervisor.name,
        });
      }
      this.loadingPartyName = false
    },
    getExtraDataByOperationDriver: async function (operation) {
      this.loadingPartyName = true
      const response = await OperationRepository.getDriverByOperation(operation);
      this.dataParty = [];
      for (let i = 0; i < response.data.length; i++) {
        this.dataParty.push({
          pk: response.data[i].pk,
          name: response.data[i].driver.name,
        });
      }
      this.loadingPartyName = false
    },
    getExtraDataByOperationOperator: async function (operation) {
      this.loadingPartyName = true
      const response = await OperationRepository.getOperatorsByOperation(operation);
      this.dataParty = [];
      for (let i = 0; i < response.data.length; i++) {
        this.dataParty.push({
          pk: response.data[i].pk,
          name: response.data[i].operator.name,
        });
      }
      this.loadingPartyName = false
    },
    getExtraDataRegime: async function (data) {
      if (!isNullBlankUndefined(this.dataItem.operation)
      && !isNullBlankUndefined(this.dataItem.position)
      && !isNullBlankUndefined(this.dataItem.party_position)){
        var response = ''
        if (this.dataItem.position === 'SUPERVISOR') {
          response = await OperationRepository.getOperationsSupervisor(data)
        } else if (this.dataItem.position === 'CONDUCTOR') {
          response = await OperationRepository.getOperationsDriver(data)
        } else if (this.dataItem.position === 'OPERADOR') {
          response = await OperationRepository.getOperationsOperator(data)
        }
        if (!isNullBlankUndefined(response)&&!isNullBlankUndefined(response.data)&&!isNullBlankUndefined(response.data.regime))
          this.dataItem.regime = response.data.regime.name
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    cancelCreated() {
      this.dialogAddRegiter = false;
      this.$nextTick(() => {
        this.dataItem = Object.assign({}, this.dataItemDefault);
        if (
          this.$refs.formNewRegister !== null &&
          this.$refs.formNewRegister !== undefined
        )
          this.$refs.formNewRegister.reset();
      });
    },
    cancelCreatedTicket() {
      this.dialogLicense = false;
      this.$nextTick(() => {
        this.dataItemTicket = Object.assign({}, this.dataItemDefaultTicket);
        if (
            this.$refs.formNewTicket !== null &&
            this.$refs.formNewTicket !== undefined
        )
          this.$refs.formNewTicket.reset();
      });
    },
    saveTicket: async function () {
      if (this.$refs.formNewTicket.validate()) {
        this.loadingBtn = true;
        try {
          if (this.dataItemTicket.date_range === undefined) {
            this.$emit('NotificationWarning', 'Es necesario ingresar una fecha')
            return
          }
          if (this.dataItemTicket.date_range.length !== 2) {
            this.$emit('NotificationWarning', 'Es necesario ingresar un rango')
            return
          }
          if (this.dataItemTicket.date_range[0] > this.dataItemTicket.date_range[1]) {
            this.$emit('NotificationWarning', 'La fecha de inicio es superior a la de fin')
            return
          }
          this.dataItemTicket.date_start = this.dataItemTicket.date_range[0]
          this.dataItemTicket.date_end = this.dataItemTicket.date_range[1]
          this.dataItemTicket.operation = this.dataItem.operation.pk;
          if (this.dataItem.scheduler.supervisor !== undefined) {
            this.dataItemTicket.operation_supervisor = this.dataItem.scheduler.pk
          } else if (this.dataItem.scheduler.driver !== undefined) {
            this.dataItemTicket.operation_driver = this.dataItem.scheduler.pk
          } else if (this.dataItem.scheduler.operator !== undefined) {
            this.dataItemTicket.operation_operator = this.dataItem.scheduler.pk
          }
          await OperationRepository.postTicket(this.dataItemTicket);
          this.$emit('NotificationSuccess', '')
          this.$refs.tableTareo.cleanSelected();
          this.cancelCreatedTicket();
          this.getData()
        } catch (error) {
          try {
            if (error.response.data.code === 1) {
              this.$emit('NotificationError', error.response.data.message)
            } else {
              this.$emit('NotificationError', error.response.data.message)
            }
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingBtn = false;
        }
      } else {
        this.$refs.formNewTicket.validate(true);
      }
    },
    moreDaysTicket: async function () {
      if(this.countDays + this.dataItem.working_variation>6){
        this.$emit('NotificationWarning', 'El acumulado maximo ' +
            'no debe superar los 6 días de ampliación');
      }
      try {
        this.loadingBtn = true;
        await OperationRepository.patchScheduled(this.dataItem.id,
            {
              working_variation: this.countDays + this.dataItem.working_variation,
              reason_variation: this.dataItem.reason_variation,
              authorizer_variation: this.dataItem.authorizer_variation.pk
            }
        );
        this.$emit('NotificationSuccess', '');
        this.getData();
        this.$refs.tableTareo.cleanSelected();
      } catch {
        this.$emit('NotificationError', '')
      } finally {
        this.dialogMoreDays = false;
        this.loadingBtn = false;
      }
    },
    deleteTicket: async function () {
      try {
        await OperationRepository.patchScheduled(this.dataItem.id,
            {
              working_variation: moment(this.todayInput).diff(moment(this.dataItem.date_rest_start), 'days'),
              resting_variation: moment(this.todayInput).diff(moment(this.dataItem.date_end), 'days'),
            }
        );
        this.$emit('NotificationSuccess', '');
        this.getData();
        this.$refs.tableTareo.cleanSelected();
      } catch {
        this.$emit('NotificationError', '')
      } finally {
        this.dialogDeleteTicket = false;
      }
    },
    getRelieves:async function () {
      this.loagingRelieve = true;
      const response = await OperationRepository.getRelievesAvailable(this.dataItem.operation.pk, this.dataItem.scheduler.driver.company.pk, this.dataItem.date_end);
      this.listRelieveAvailable = []
      for (let i = 0; i<response.data.length; i++){
        this.listRelieveAvailable.push(
            {name: 'NOMBRE: ' + response.data[i].driver.party.name + ' - REGIMEN: ' + response.data[i].regime.name,
              pk: response.data[i].pk})
      }
      this.loagingRelieve = false;
    },
    getDetailWorkSheet :async function (){
      this.loagingWorks = true;
      var response = ""
      if (this.typeTable!== 'incidence') {
        if (this.dataItem.scheduler.supervisor!==undefined){
          response = await OperationRepository.getWorkSheet("","",this.dataItem.scheduler.supervisor.pk);
        } else if (this.dataItem.scheduler.operator!==undefined) {
          response = await OperationRepository.getWorkSheet("",this.dataItem.scheduler.operator.pk,"");
        } else if (this.dataItem.scheduler.driver!==undefined) {
          response = await OperationRepository.getWorkSheet(this.dataItem.scheduler.driver.id,"","");
        }
      } else {
        if (this.dataItem.ticketer.supervisor!==undefined){
          response = await OperationRepository.getWorkSheet("","",this.dataItem.ticketer.supervisor.pk);
        } else if (this.dataItem.ticketer.operator!==undefined) {
          response = await OperationRepository.getWorkSheet("",this.dataItem.ticketer.operator.pk,"");
        } else if (this.dataItem.ticketer.driver!==undefined) {
          response = await OperationRepository.getWorkSheet(this.dataItem.ticketer.driver.id,"","");
        }
      }
      this.listWorkSheetData = response.data;
      this.loagingWorks = false;
    },
    allowDatesChecking:async function (){
      this.loadingAllow = true;
      await this.getDetailWorkSheet()
      this.loadingAllow = false;
      this.listDateAllowNo=[];
      for(let i = 0; i< this.listWorkSheetData.length; i++){
        this.listDateAllowNo.push(this.listWorkSheetData[i].working_date)
      }
    },
    allowedDates(val) {
      if(isNullBlankUndefined(this.listDateAllowNo))
        return true;
      return this.listDateAllowNo.indexOf(val) === -1
    },
    saveRelieve:async function (){
      var dataRequest = {
        "relief_date": this.dataItem.date_end,
        "relieved_supervisor": null,
        "reliever_supervisor": null,
        "relieved_operator": null,
        "reliever_operator": null,
        "relieved_driver": this.dataItem.scheduler.pk,
        "reliever_driver": this.selectRelieve.pk
      }
      try {
        await OperationRepository.postRelieves(dataRequest);
        this.$emit('NotificationSuccess', '')
        this.getData();
        this.$refs.tableTareo.cleanSelected()
      } catch (error) {
        try {
          if (error.response.data.code === 1) {
            this.$emit('NotificationError', error.response.data.message)
          } else {
            this.$emit('NotificationError', error.response.data.message)
          }
        } catch {
          this.$emit('NotificationError', '')
        }
      } finally {
        this.dialogRelieve = false;
      }
    },
    configActiveButtons(listActive){
      for (let i = 0; i< this.btnsRight.length-1; i++) {
        this.btnsRight[i].show = !!listActive.includes(i) && this.btnsRight[i].permission;
      }
    },
    save: async function () {
      if (this.$refs.formNewRegister.validate()) {
        this.loadingData = true;
        try {
          if (this.dataItem.position === 'SUPERVISOR') {
            this.dataItem.operation_supervisor = this.dataItem.party_position
          } else if (this.dataItem.position === 'OPERADOR') {
            this.dataItem.operation_operator = this.dataItem.party_position
          } else if (this.dataItem.position === 'CONDUCTOR') {
            this.dataItem.operation_driver = this.dataItem.party_position
          }
          await OperationRepository.postScheduled(this.dataItem);
          this.$emit('NotificationSuccess', '')
          this.cancelCreated();
          this.getData();
        } catch (error) {
          try {
            if (error.response.data.code === 1) {
              this.$emit('NotificationError', error.response.data.message)
            } else {
              this.$emit('NotificationError', error.response.data.message)
            }
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formNewRegister.validate(true);
      }
    }
  },
};
</script>
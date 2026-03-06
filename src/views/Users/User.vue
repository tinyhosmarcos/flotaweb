<template>
  <div>
    <table-view-layout
       ref="tableUserList"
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
      :title-page="'USUARIOS'"
      :item-key-table="'id'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="dialogAddUser" max-width="1000" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="close()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-subtitle class="mt-5 mx-12">Datos del usuario</v-card-subtitle>
        <v-form ref="formUser" v-model="valid" lazy-validation @submit.prevent>
          <v-row class="mx-12">
            <v-text-field
              v-model="dataItem.user.first_name"
              required="true"
              :rules="rule"
              dense
              maxlength="100"
              label="NOMBRE COMPLETO"
              class="mx-3"
              outlined
            />
            <!--v-text-field
              v-model="dataItem.user.last_name"
              required="true"
              :rules="rule"
              dense
              label="APELLIDO"
              class="mx-3"
              outlined
            /-->
            <v-text-field
              v-model="dataItem.user.username"
              required="true"
              :rules="rule"
              maxlength="50"
              dense
              label="NOMBRE DE USUARIO"
              class="mx-3"
              outlined
            />
            <v-text-field
              v-model="dataItem.user.email"
              required="true"
              :rules="ruleEmail"
              dense
              maxlength="100"
              label="CORREO"
              type="email"
              class="mx-3"
              outlined
            />
            <v-text-field
              v-if="changePassword"
              v-model="dataItem.user.password"
              dense
              :type="value_password_1 ? 'password' : 'text'"
              :rules="passwordRules"
              label="CONTRASEÑA"
              class="mx-3"
              outlined
              maxlength="30"
              :append-icon="value_password_1 ? 'mdi-eye' : 'mdi-eye-off'"
              prepend-icon="mdi-function"
              autocomplete="new-password"
              @click:append="() => (value_password_1 = !value_password_1)"
              @click:prepend="generar_contrasenya()"
            />
          </v-row>
          <v-row class="mx-15 d-flex flex-row-reverse">
            <v-checkbox
              v-model="dataItem.user.is_superuser"
              class="mx-3"
              label="SUPER USUARIO"
              color="primary"
              hide-details
              @change="dataItem.employee.companyObject = companyPetroPeru; dataItem.user.is_staff = true"
            />
            <v-checkbox
              v-model="dataItem.user.is_staff"
              :disabled="dataItem.user.is_superuser"
              class="mx-3"
              label="PERSONAL DE PETROPERU"
              color="primary"
              hide-details
              @change="dataItem.employee.companyObject = companyPetroPeru"
            />
            <v-switch
              v-if="modeEdit"
              v-model="changePassword"
              label="Cambiar contraseña"
              style="font-size:13px"
              dense
            />
            <!--v-checkbox
            class="mx-3"
            label="ACTIVO"
            color="primary"
            hide-details
          ></v-checkbox-->
          </v-row>
          <v-card-subtitle class="mt-5 mx-12">Datos de Empleado</v-card-subtitle>
          <v-row class="mx-12 mb-0">
            <v-combobox
              v-model="dataItem.employee.companyObject"
              :items="companies"
              :disabled="dataItem.user.is_superuser||dataItem.user.is_staff"
              label="EMPRESA"
              return-object
              item-text="name"
              required="true"
              :rules="rule"
              item-value="name"
              class="mx-3"
              dense
              outlined
              @change="getCompanyUnit(dataItem.employee.companyObject); dataItem.employee.companyUnit = null"
            />
            <v-switch
              class="mt-0"
              v-model="activateCompanyUnit"
              label="Asociar a dependencia"
              style="font-size:13px"
              dense
            />
          </v-row>

          <v-row class="mx-12"
           v-if="activateCompanyUnit">
            <v-combobox
              v-model="dataItem.employee.companyUnit"
              :items="company_units"
              label="DEPENDENCIA"
              return-object
              item-text="name"
              :rules="rule"
              item-value="name"
              class="mx-3"
              dense
              outlined
            />
            <v-checkbox
              v-model="dataItem.employee.unit_chief"
              class="mx-3 mt-0"
              label="JEFE DE DEPENDENCIA"
              color="primary"
              hide-details
            />
          </v-row>

          <v-row class="mx-12" v-if="activateRecord">
            <v-text-field
              v-model="dataItem.employee.record_number"
              dense
              maxlength="100"
              label="FICHA DE REGISTRO"
              class="mx-3"
              outlined
            />
          </v-row>

          <v-row class="mx-12">
            <v-select
              v-model="dataItem.identifierObject"
              :items="identifierList"
              label="DOCUMENTO DE IDENTIFICACIÓN"
              class="mx-3"
              item-text="code"
              item-value="id"
              return-object
              required="true"
              dense
              :rules="rule"
              outlined
              @change="debugManual()"
            />
          </v-row>
          <v-row class="mx-12">
            <v-text-field
              v-model="dataItem.party_identifiers[0].identifier_number"
              label="NÚMERO DE DOCUMENTO"
              :rules="ruleManual"
              required="true"
              style="max-width: 410px"
              class="mx-3"
              dense
              counter
              outlined
            />
            <!--v-menu
                v-model="menuRegisterExpeditionDate"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
            >
              <template v-slot:activator="{ on, attrs }">
                <v-text-field
                    v-model="dataItem.party_identifiers[0].identifier_expedition_date"
                    label="FECHA DE EMISIÓN (DOCUMENTO)"
                    readonly
                    dense
                    class="mx-3"
                    style="max-width: 415px"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  v-model="dataItem.party_identifiers[0].identifier_expedition_date"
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
            </v-menu-->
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
                    v-model="dataItem.party_identifiers[0].identifier_due_date"
                    label="FECHA DE VENCIMIENTO (DOCUMENTO)"
                    readonly
                    dense
                    class="mx-3"
                    outlined
                    v-bind="attrs"
                    v-on="on"
                />
              </template>
              <v-date-picker
                  v-model="dataItem.party_identifiers[0].identifier_due_date"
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
          </v-row>
          <v-row class="mx-15">
            <v-checkbox
              v-model="dataItem.employee.is_staff"
              class="mx-3"
              label="OFICINISTA"
              color="primary"
            />
            <v-checkbox
              v-model="dataItem.employee.supervisor"
              class="mx-3"
              label="SUPERVISOR"
              color="primary"
            />
            <v-checkbox
              v-model="dataItem.employee.inspector"
              class="mx-3"
              label="INSPECTOR"
              color="primary"
              hide-details
            />
            <v-checkbox
              v-model="dataItem.employee.operator"
              class="mx-3"
              label="OPERADOR"
              color="primary"
              hide-details
            />
            <v-checkbox
              v-model="dataItem.employee.driver"
              class="mx-3"
              label="CONDUCTOR"
              color="primary"
              hide-details
            />
          </v-row>
          <v-card-subtitle
            v-if="
              dataItem.employee.driver ||
              dataItem.employee.supervisor ||
              dataItem.employee.inspector ||
              dataItem.employee.operator
            "
            class="mt-5 mx-12"
            >
            OPERACIONES
          </v-card-subtitle>
          <v-row class="mx-12">
            <v-combobox
              v-if="dataItem.employee.driver"
              v-model="dataItem.operations.driver"
              multiple
              small-chips
              item-value="pk"
              item-text="name"
              deletable-chips
              return-object
              dense
              :search-input.sync="search3"
              @change="search3 = ''"
              :items="operations"
              label="OPERACIONES CONDUCTOR"
              class="mx-3"
              outlined
            />
            <v-combobox
              v-if="dataItem.employee.supervisor"
              v-model="dataItem.operations.supervisor"
              multiple
              small-chips
              item-value="pk"
              return-object
              item-text="name"
              dense
              :search-input.sync="search2"
              @change="search2 = ''"
              deletable-chips
              :items="operations"
              label="OPERACIONES SUPERVISOR"
              class="mx-3"
              outlined
            />
            <v-combobox
              v-if="dataItem.employee.inspector"
              v-model="dataItem.operations.inspector"
              multiple
              item-value="pk"
              item-text="name"
              small-chips
              dense
              :search-input.sync="search1"
              @change="search1 = ''"
              return-object
              deletable-chips
              :items="operations"
              label="OPERACIONES INSPECTOR"
              class="mx-3"
              outlined
            />
            <v-combobox
              v-if="dataItem.employee.operator"
              v-model="dataItem.operations.operator"
              multiple
              small-chips
              deletable-chips
              item-value="pk"
              item-text="name"
              dense
              :search-input.sync="search"
              @change="search = ''"
              return-object
              :items="operations"
              label="OPERACIONES OPERADOR"
              class="mx-3"
              outlined
            />
            <!--v-combobox
              v-if="dataItem.employee.is_staff"
              v-model="dataItem.operations.is_staff"
              multiple
              item-value="pk"
              item-text="name"
              return-object
              small-chips
              dense
              :items="operations"
              label="OPERACIONES PERSONAL"
              class="mx-3"
              outlined
            /-->
          </v-row>
        </v-form>
        <v-card-actions>
          <v-spacer />
          <v-btn
            color="primary"
            @click="
              save();
            "
          >
            Guardar
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogPermission" max-width="1000" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>PERMISOS ADICIONALES</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="dialogPermission = false">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
          <v-card-subtitle class="mt-2 pt-2 mb-0 pb-0">#NOTA: NO SE MUESTRAN LOS PERMISOS DE LOS GRUPOS</v-card-subtitle>
          <v-col cols="12" md="12" lg="12" sm="12" class="mt-0 pt-0 text-center">
            <ListTransferible
              ref="transferible"
              class="pl-5 pr-5"
              v-show="wait"
              :total_data="total_data_permission"
              :asign_data="asign_data"
              @selectData="transferNoOpertion"
              :method_filter="method_filter_parent"
              :method_select_id="method_filter_parent_id"
            />
            <v-progress-circular
              v-if="!wait"
              indeterminate
              color="primary"/>
          </v-col>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="savePermission()">GUARDAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import UserParty from "../../models/documentary-module/userParty.js";
import {isNullBlankUndefined, isObject} from "../../util/reviewData.js";
import { genera_caracter, genera_random} from "../../util/helpers.js";
import {mapState} from "vuex";
const UserRepository = RepositoryFactory.get("user");
const CompanyRepository = RepositoryFactory.get("company");
const PartyRepository = RepositoryFactory.get("party");
const OperationRepository = RepositoryFactory.get("operation");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')) {
      next();
    } else {
      next('401');
    }
  },
  name: "User-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    ListTransferible: () => import("../../layouts/data/ListTransferible.vue"),
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modeEdit === false
        ? "AGREGAR USUARIO"
        : "EDITAR USUARIO - " + this.dataItem.name;
    },
    returnRule () {
      if (this.dataItem.identifierObject === null || this.dataItem.identifierObject === undefined) {
        return this.rule
      }
      if (this.dataItem.identifierObject.code === undefined) {
        return this.rule
      }
      if (this.dataItem.identifierObject.code === 'DNI') {
        return this.ruleDni
      } else if (this.dataItem.identifierObject.code === 'RUC') {
        return this.ruleRuc
      } else {
        return this.rule
      }
    },
  },
  watch: {
    'dataItem.operations.operator' (val, prev) {
      if (val.length === prev.length) return
      let dataR = this.dataItem.operations.operator
      this.dataItem.operations.operator = []
      for(let i = 0; i< dataR.length;i++){
        if (!isNullBlankUndefined(dataR[i])&& typeof dataR[i] !== 'string'){
          this.dataItem.operations.operator.push(dataR[i])
        }
      }
    },
    'dataItem.operations.driver' (val, prev) {
      if (val.length === prev.length) return
      let dataR = this.dataItem.operations.driver
      this.dataItem.operations.driver = []
      for(let i = 0; i< dataR.length;i++){
        if (!isNullBlankUndefined(dataR[i])&& typeof dataR[i] !== 'string'){
          this.dataItem.operations.driver.push(dataR[i])
        }
      }
    },
    'dataItem.operations.supervisor' (val, prev) {
      if (val.length === prev.length) return
      let dataR = this.dataItem.operations.supervisor
      this.dataItem.operations.supervisor = []
      for(let i = 0; i< dataR.length;i++){
        if (!isNullBlankUndefined(dataR[i])&& typeof dataR[i] !== 'string'){
          this.dataItem.operations.supervisor.push(dataR[i])
        }
      }
    },
    'dataItem.operations.inspector' (val, prev) {
      if (val.length === prev.length) return
      let dataR = this.dataItem.operations.inspector
      this.dataItem.operations.inspector = []
      for(let i = 0; i< dataR.length;i++){
        if (!isNullBlankUndefined(dataR[i])&& typeof dataR[i] !== 'string'){
          this.dataItem.operations.inspector.push(dataR[i])
        }
      }
    },
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    page: {
      title: "Incidents",
    },
    search: '',
    search1: '',
    search2: '',
    search3: '',
    selected: [],
    headersTable: FactoryHeader.get("users"),
    dataTable: [],
    dataItem: new UserParty(),
    dataItemDefault: new UserParty(),
    idUserCurrent: -1,
    changePassword: false,
    activateCompanyUnit: false,
    activateRecord: false,
    menuRegisterExpirationDate: false,
    menuRegisterExpeditionDate: false,
    totalDataTable: 0,
    offsetDataTable: 0,
    itemsPage: [],
    fieldsFilter: [
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
      {
        type: "combobox",
        label: "EMPRESA",
        value: "",
        items: "",
        show: true,
      },
    ],
    btnsRight: [],
    showPagination: false,
    loadingData: false,
    value_password_1: false,
    ruleManual: [(v) => !!v || "Este campo es requerido"],
    rule: [(v) => !!v || "Este campo es requerido"],
    passwordRules: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value && value.length >= 6) || "mínimo 6 caracteres",
      (value) => (value && value.length <= 15) || "máximo 15 caracteres",
    ],
    ruleEmail: [
      value => {
        const pattern = /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
        return pattern.test(value) || 'No es un correo electronico válido'
      },
      (value) => !!value || "Este campo es requerido",
    ],
    ruleDni: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value!==null && value && value.length === 8) || "Este campo debe ser de 8 digitos",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
    ],
    ruleRuc: [
      (value) => !!value || "Este campo es requerido",
      (value) => (value!==null && value && value.length === 11) || "Este campo debe ser de 11 digitos",
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => ((value >= 10000000000 && value <= 10999999999) || (value >= 20000000000 && value <= 20999999999)) || "Este campo debe empezar por 10 o 20",
    ],
    loadingBtn: false,
    modeEdit: false,
    tabsFilterList: [],
    listSelected: [],
    dialogAddUser: false,
    total_data_permission: [],
    total_data_permission_aux : [],
    operations: [],
    asign_data: [],
    companies: [],
    company_units: [],
    identifierList:[],
    wait: false,
    tamanyoPassword: 9, // definimos el tamaño que tendrá nuestro password
    caracteres_conseguidos: 0, // contador de los caracteres que hemos conseguido
    caracter_temporal: "",
    array_caracteres: [], // array para guardar los caracteres de forma temporal
    password_definitivo: "",
    numero_minimo_letras_minusculas: 1, // en ésta y las siguientes variables definimos cuántos
    numero_minimo_letras_mayusculas: 1, // caracteres de cada tipo queremos en cada
    numero_minimo_numeros: 1,
    numero_minimo_simbolos: 1,
    letras_minusculas_conseguidas: 0,
    letras_mayusculas_conseguidas: 0,
    numeros_conseguidos: 0,
    simbolos_conseguidos: 0,
    valid: false,
    dialogPermission: false,
    companyPetroPeru: null,
  }),
  created() {
    this.getData();
    this.getExtraData();
    this.getExtraDataCompany();
    for (let i = 0; i < this.tamanyoPassword; i++) {
      this.array_caracteres[i] = null;
    }
    this.btnsRight = [
      {
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          this.changePassword = false;
          this.activateCompanyUnit = false;
          if (params[0].party_identifiers.length === 0) {
            params[0].party_identifiers = [
              {
                code: '',
                identifier: "",
                identifier_number: '',
                identifier_due_date: null,
                identifier_expedition_date: null
              },
            ];
          }
          if (params[0].user === null) {
            params[0].user = {
              id:"",
              first_name:"",
              last_name:"",
              email:"",
              username:"",
              password:"",
              is_staff:false,
              is_superuser:false
            };
            this.changePassword = true;
          }
          if (params[0].employee.company_unit != null) {
            this.activateCompanyUnit = true;
          }
          this.modeEdit = true;
          this.dialogAddUser = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dataItem.user.first_name = this.dataItem.name
          this.dataItem.employee.companyObject = this.dataItem.employee.company
          this.dataItem.employee.companyUnit = this.dataItem.employee.company_unit
          this.dataItem.identifierObject = this.dataItem.party_identifiers[0].identifier
          this.getCompanyUnit(this.dataItem.employee.companyObject)
          this.debugManual()
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus",
        description: "Agregar",
        action: () => {
          this.modeEdit = false;
          this.dataItem.user.is_superuser = false;
          this.dataItem.user.is_staff = false;
          this.changePassword = true;
          this.activateCompanyUnit = false;
          this.dialogAddUser = true;
          this.dataItem.employee.driver = false
          this.dataItem.employee.inspector = false
          this.dataItem.employee.unit_chief = false
          this.dataItem.employee.is_staff = false
          this.dataItem.employee.operator = false
          this.dataItem.employee.supervisor = false
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-account-key",
        description: "Permisos de Usuario",
        action: (params) => {
          if (!isNullBlankUndefined(params[0].user)){
            if(!isNullBlankUndefined(params[0].user.is_superuser)&&params[0].user.is_superuser){
              this.$emit('NotificationInfo', 'LOS SUPER-USUARIOS TIENEN TODOS LOS PERMISOS ASIGNADOS')
              return;
            }
          } else {
            this.$emit('NotificationInfo', 'NO HAY USUARIO ASIGNADO A ESTE REGISTRO')
            return;
          }
          this.total_data_permission = JSON.parse(JSON.stringify(this.total_data_permission_aux));
          this.dialogPermission = true;
          this.idUserCurrent = params[0].user.id;
          this.getExtraDataIndividualPermission(params[0])
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
    ];
  },
  methods: {
    getExtraData: async function () {
      try{
        const response = await UserRepository.getAllPermissions();
        this.total_data_permission_aux = response.data;
        this.total_data_permission = response.data;
        const responseOperation = await OperationRepository.getOperationsList();
        this.operations = responseOperation.data;
      } catch {
        this.$emit('NotificationWarning', 'Los datos de algunos filtros no se cargaron correctamente')
      }
    },
    getExtraDataIndividualPermission :async function (party){
      this.wait = false;
      if (!isNullBlankUndefined(party.employee)) {
        if (party.employee.inspector) {
          const responseInspector = await UserRepository.getPermissionsbyGroup("","inspector");
          for (let i = 0; i< responseInspector.data.length; i++){
            this.total_data_permission = this.total_data_permission.filter((item)=>{
              return item.id !== responseInspector.data[i].id;
            });
          }
        }
        if (party.employee.supervisor) {
          const responseSupervisor = await UserRepository.getPermissionsbyGroup("","supervisor");
          for (let i = 0; i< responseSupervisor.data.length; i++){
            this.total_data_permission = this.total_data_permission.filter((item)=>{
              return item.id !== responseSupervisor.data[i].id;
            });
          }
        }
        if (party.employee.driver) {
          const responseDriver = await UserRepository.getPermissionsbyGroup("","driver");
          for (let i = 0; i< responseDriver.data.length; i++){
            this.total_data_permission = this.total_data_permission.filter((item)=>{
              return item.id !== responseDriver.data[i].id;
            });
          }
        }
        if (party.employee.is_staff) {
          const responseStaff = await UserRepository.getPermissionsbyGroup("","is_staff");
          for (let i = 0; i< responseStaff.data.length; i++){
            this.total_data_permission = this.total_data_permission.filter((item)=>{
              return item.id !== responseStaff.data[i].id;
            });
          }
        }
        if (party.employee.operator) {
          const responseOperator = await UserRepository.getPermissionsbyGroup("","operator");
          for (let i = 0; i< responseOperator.data.length; i++){
            this.total_data_permission = this.total_data_permission.filter((item)=>{
              return item.id !== responseOperator.data[i].id;
            });
          }
        }
      }
      const response = await UserRepository.getIndividualPermission(party.user.id);
      this.asign_data = response.data;
      for (let i = 0; i< this.asign_data.length; i++){
        this.total_data_permission = this.total_data_permission.filter((item)=>{
          return item.id !== this.asign_data[i].id;
        });
      }
      this.wait = true;
      this.$nextTick(() => {this.$refs.transferible.reloadData()})
    },
    getExtraDataCompany: async function () {
      const response = await CompanyRepository.listCompanies();
      this.companies = response.data;
      this.fieldsFilter[1].items = response.data;
      let arrary_aux = this.companies.filter((item)=>{
        return item.name === 'PETROLEOS DEL PERU PETROPERU SA'
      });
      if (arrary_aux.length > 0) {
        this.companyPetroPeru = arrary_aux[0];
      }
      const responseIdentifier = await PartyRepository.listIdentifiers();
      this.identifierList = responseIdentifier.data;
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await PartyRepository.getUserPartiesList(
          this.$store.state.limitDataTable, this.offsetDataTable, this.fieldsFilter[0].value, this.fieldsFilter[1].value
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
    getCompanyUnit: async function (company) {
      this.loadingData = true;
      this.activateRecord = company.name === 'PETROLEOS DEL PERU PETROPERU SA';
      try {
        const response = await CompanyRepository.listCompanyUnits(company.pk);
        this.company_units = response.data;
      } catch (e) {
        console.log(e);
      } finally {
        this.loadingData = false;
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    debugManual(){
      if (this.dataItem.identifierObject === null || this.dataItem.identifierObject === undefined) {
        this.ruleManual = this.rule
      }
      if (this.dataItem.identifierObject.code === undefined) {
        this.ruleManual =  this.rule
      }
      if (this.dataItem.identifierObject.code === 'DNI') {
        this.ruleManual =  this.ruleDni
      } else if (this.dataItem.identifierObject.code === 'RUC') {
        this.ruleManual =  this.ruleRuc
      } else {
        this.ruleManual =  this.rule
      }
    },
    close () {
      this.dialogAddUser = false
      this.changePassword = false
      this.activateCompanyUnit = false
      this.$nextTick(() => {
        this.modeEdit = false
        if (this.$refs.formUser !== null && this.$refs.formUser !== undefined) this.$refs.formUser.reset()
        this.dataItem = Object.assign({}, this.dataItemDefault)
        // this.indexItemTable = -1
      })
    },
    savePermission: async function () {
      let array = []
      for (let i = 0; i< this.asign_data.length; i++) {
        array.push(this.asign_data[i].id);
      }
      try {
        await UserRepository.updatePermissionUser(this.idUserCurrent, array);
        this.$emit('NotificationSuccess', '')
        this.dialogPermission = false;
      } catch (error) {
        this.$emit('NotificationError', '')
      }
    },
    save: async function () {
      if (this.$refs.formUser.validate()) {
        this.loadingData = true;
        try {
          if (isObject(this.dataItem.employee.companyObject)) {
            this.dataItem.employee.company =
                this.dataItem.employee.companyObject.pk;
          }
          if (!this.activateRecord){
            this.dataItem.employee.record_number = "";
          }
          if (this.activateCompanyUnit){
            if (isObject(this.dataItem.employee.companyUnit)) {
              this.dataItem.employee.company_unit =
                  this.dataItem.employee.companyUnit.pk;
            }
          } else { 
            this.dataItem.employee.company_unit = null;
            this.dataItem.employee.chief_unit = false;
          }
          if (isObject(this.dataItem.identifierObject)) {
            this.dataItem.party_identifiers[0].identifier =
                this.dataItem.identifierObject.id;
          } else {
            this.dataItem.party_identifiers[0].identifier =  this.dataItem.identifierObject;
          }
          if (!this.dataItem.employee.driver){
            this.dataItem.operations.driver = []
          }
          if (!this.dataItem.employee.supervisor){
            this.dataItem.operations.supervisor = []
          }
          if (!this.dataItem.employee.inspector){
            this.dataItem.operations.inspector = []
          }
          if (!this.dataItem.employee.operator){
            this.dataItem.operations.operator = []
          }
          if(!isNullBlankUndefined(this.dataItem.user.first_name)){
            this.dataItem.user.first_name = this.dataItem.user.first_name.toUpperCase()
          }
          let dataRequest = JSON.parse(JSON.stringify(this.dataItem));
          for(let i = 0; i< this.dataItem.operations.driver.length>0;i++){
            if (!isNullBlankUndefined(this.dataItem.operations.driver[i])&&
                !isNullBlankUndefined(this.dataItem.operations.driver[i].pk)&&
                Number.isInteger(this.dataItem.operations.driver[i].pk)){
              dataRequest.operations.driver[i] = this.dataItem.operations.driver[i].pk;
            }
          }
          for(let i = 0; i< this.dataItem.operations.supervisor.length>0;i++){
            if (!isNullBlankUndefined(this.dataItem.operations.supervisor[i])&&
                !isNullBlankUndefined(this.dataItem.operations.supervisor[i].pk)&&
                Number.isInteger(this.dataItem.operations.supervisor[i].pk)){
              dataRequest.operations.supervisor[i] = this.dataItem.operations.supervisor[i].pk;
            }
          }
          for(let i = 0; i< this.dataItem.operations.inspector.length>0;i++){
            if (!isNullBlankUndefined(this.dataItem.operations.inspector[i])&&
                !isNullBlankUndefined(this.dataItem.operations.inspector[i].pk)&&
                Number.isInteger(this.dataItem.operations.inspector[i].pk)){
              dataRequest.operations.inspector[i] = this.dataItem.operations.inspector[i].pk;
            }
          }
          for(let i = 0; i< this.dataItem.operations.operator.length>0;i++){
            if (!isNullBlankUndefined(this.dataItem.operations.operator[i])&&
                !isNullBlankUndefined(this.dataItem.operations.operator[i].pk)&&
                Number.isInteger(this.dataItem.operations.operator[i].pk)){
              dataRequest.operations.operator[i] = this.dataItem.operations.operator[i].pk;
            }
          }
          /* for(let i = 0; i< this.dataItem.operations.is_staff.length>0;i++){
            dataRequest.operations.is_staff[i] = this.dataItem.operations.is_staff[i].pk;
          } */
          delete dataRequest.party_identifiers[0].code;
          delete dataRequest.identifierObject;
          delete dataRequest.employee.companyObject;
          delete dataRequest.employee.companyUnit;
          if (!this.modeEdit) {
            await PartyRepository.postUserParties(dataRequest);
          } else {
            await PartyRepository.patchUserParties(this.dataItem.id, dataRequest)
          }
          this.dialogAddUser = false;
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableUserList.cleanSelected();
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
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formUser.validate(true);
      }
    },
    transferNoOpertion(data) {
      this.asign_data = data;
    },
    method_filter_parent(item) {
      return item.name;
    },
    method_filter_parent_id(item) {
      return item.id;
    },
    guarda_caracter_en_posicion_aleatoria(caracterPasadoPorParametro) {
      let guardadoEnPosicionVacia = false;
      let posicionEnArray = 0;
      while (guardadoEnPosicionVacia !== true) {
        posicionEnArray = genera_random(0, this.tamanyoPassword - 1);
        if (this.array_caracteres[posicionEnArray] == null) {
          this.array_caracteres[posicionEnArray] = caracterPasadoPorParametro;
          guardadoEnPosicionVacia = true;
        }
      }
    },
    generar_contrasenya() {
      this.tamanyoPassword = 9;
      this.caracteres_conseguidos = 0;
      this.caracter_temporal = "";
      this.array_caracteres = [];
      for (let i = 0; i < this.tamanyoPassword; i++) {
        this.array_caracteres[i] = null;
      }
      this.password_definitivo = "";
      this.numero_minimo_letras_minusculas = 1;
      this.numero_minimo_letras_mayusculas = 1;
      this.numero_minimo_numeros = 1;
      this.numero_minimo_simbolos = 1;
      this.letras_minusculas_conseguidas = 0;
      this.letras_mayusculas_conseguidas = 0;
      this.numeros_conseguidos = 0;
      this.simbolos_conseguidos = 0;
      while (
        this.letras_minusculas_conseguidas <
        this.numero_minimo_letras_minusculas
      ) {
        this.caracter_temporal = genera_caracter("minúscula");
        this.guarda_caracter_en_posicion_aleatoria(this.caracter_temporal);
        this.letras_minusculas_conseguidas++;
        this.caracteres_conseguidos++;
      }
      while (
        this.letras_mayusculas_conseguidas <
        this.numero_minimo_letras_mayusculas
      ) {
        this.caracter_temporal = genera_caracter("mayúscula");
        this.guarda_caracter_en_posicion_aleatoria(this.caracter_temporal);
        this.letras_mayusculas_conseguidas++;
        this.caracteres_conseguidos++;
      }
      while (this.numeros_conseguidos < this.numero_minimo_numeros) {
        this.caracter_temporal = genera_caracter("número");
        this.guarda_caracter_en_posicion_aleatoria(this.caracter_temporal);
        this.numeros_conseguidos++;
        this.caracteres_conseguidos++;
      }
      while (this.simbolos_conseguidos < this.numero_minimo_simbolos) {
        this.caracter_temporal = genera_caracter("símbolo");
        this.guarda_caracter_en_posicion_aleatoria(this.caracter_temporal);
        this.simbolos_conseguidos++;
        this.caracteres_conseguidos++;
      }
      while (this.caracteres_conseguidos < this.tamanyoPassword) {
        this.caracter_temporal = genera_caracter("aleatorio");
        this.guarda_caracter_en_posicion_aleatoria(this.caracter_temporal);
        this.caracteres_conseguidos++;
      }
      for (let i = 0; i < this.array_caracteres.length; i++) {
        this.password_definitivo =
          this.password_definitivo + this.array_caracteres[i];
      }
      this.dataItem.user.password = this.password_definitivo;
      this.value_password_1 = true;
      this.dataItem.user.password = this.password_definitivo;
    },
  },
};
</script>
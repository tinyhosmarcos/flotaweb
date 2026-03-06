<template>
  <div>
    <table-view-layout
      :data-table="dataTable"
      :limit-data="limitDataTable"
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
      :title-page="'LISTADO DE INCIDENCIAS'"
      :item-key-table="'id'"
      :tabs-filter-list="tabsFilterList"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import CheckListModel from "../../models/checklist-module/checklist.js";
import CheckListDetailModel from "../../models/checklist-module/detailCheckList.js";
import CheckListSectionItemModel from "../../models/checklist-module/sectionitemChecklist.js";
const ObservationRepository = RepositoryFactory.get("observation");
const OperationRepository = RepositoryFactory.get("operation");
const AuthorizationRepository = RepositoryFactory.get("authentication");
export default {
  name: "CheckList-List",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed: {
    formTitle() {
      return this.modoEdit === false
        ? "DETALLE DE CHECKLIST - " + this.dataItem.number
        : "EDITAR CHECKLIST - " + this.dataItem.number;
    },
  },
  data: () => ({
    page: {
      title: "CheckList-List",
    },
    selected: [],
    dataItem: new CheckListModel(),
    dataItemDefault: new CheckListModel(),
    dataItemDetail: new CheckListDetailModel(),
    dataItemDefaultDetail: new CheckListDetailModel(),
    dataItemSection: new CheckListSectionItemModel(),
    dataItemDefaultSection: new CheckListSectionItemModel(),
    headersTable: FactoryHeader.get("incidencias"),
    dataTable: [],
    limitDataTable: 8,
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
        label: "OPERACIÓN",
        value: "",
        items: [],
        show: true,
      },
    ],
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
    dialogEditView: false,
    valid: false,
    loadingBtn: false,
    supervisoresE: [],
    inspectoresE: [],
    operacionesE: [],
    carriersE: [],
    conductoresE: [],
    modoEdit: false,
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
    overlayImage: false,
    dialogEditItem: false,
    loadingSections: false,
    showImageOverlay: "",
    titleImageOverlay: "",
    tabsFilterList: [],
    listSelected: [],
    menu2: false,
  }),
  created() {
    this.getData();
    this.getExtraData();
    this.btnsRight = [
      {
        icon: "mdi-information-variant",
        description: "Detalle",
        action: (params) => {
          this.modoEdit = false;
          this.dataItem = Object.assign({}, params[0]);
          this.getDatailCheckList(this.dataItem.id);
          this.dataItem.nombreConductor = {
            driver: {
              name: params[0].driver.name,
            },
            pk: params[0].driver.id,
          };
          this.dialogEditView = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-pencil",
        description: "Editar",
        action: (params) => {
          this.modoEdit = true;
          this.dataItem = Object.assign({}, params[0]);
          this.getDatailCheckList(this.dataItem.id);
          this.dataItem.nombreConductor = {
            driver: {
              name: params[0].driver.name,
            },
            pk: params[0].driver.id,
          };
          this.dialogEditView = true;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-folder",
        description: "Ingresar Reporte preliminar",
        action: (params) => {
          this.dialogValidation = true;
          this.listSelected = params;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-clipboard-text",
        description: "Implicados y plan de acción",
        action: (params) => {
          this.dialogValidation = true;
          this.listSelected = params;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-download",
        description: "Descargar Reporte",
        action: (params) => {
          this.loadingData = true;
          ObservationRepository.getDetailPdf(params[0].id).then(({ data }) => {
            const downloadUrl = window.URL.createObjectURL(new Blob([data]));
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.setAttribute(
              "download",
              `CheckList N° ${params[0].number}.pdf`
            );
            document.body.appendChild(link);
            link.click();
            link.remove();
            this.loadingData = false;
          });
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-plus-box",
        color: "",
        description: "Registrar Incidencia",
        action: () => {
          this.loadingData = true;
          ObservationRepository.getListDataGeneral(
            "",
            "",
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value,
            this.fieldsFilter[2].value,
            this.fieldsFilter[3].value,
            "xlsx"
          ).then(({ data }) => {
            const downloadUrl = window.URL.createObjectURL(new Blob([data]));
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.setAttribute(
              "download",
              `Reporte_de_Listado_de_CheckList.xlsx`
            );
            document.body.appendChild(link);
            link.click();
            link.remove();
            this.loadingData = false;
          });
        },
        show: true,
        ruleActivate: () => true,
      },
    ];
    this.tabsFilterList = [
      {
        name: "TODOS",
        action: () => {
          this.getData();
        },
      },
      {
        name: "PENDIENTE",
        action: () => {
          this.getData();
        },
      },
    ];
  },
  methods: {
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await ObservationRepository.getListDataGeneral(
          this.limitDataTable,
          this.offsetDataTable,
          null,
          null,
          null,
          null,
          "json"
        );
        this.dataTable = response.data.results;
        this.totalDataTable = response.data.count;
        this.itemsPage = [];
        for (
          let i = 0;
          i < Math.ceil(this.totalDataTable / this.limitDataTable);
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
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.operacionesE = responseOperation.data;
      this.fieldsFilter[1].items = this.operacionesE;
    },
    getExtraDataByOperation: async function (operation) {
      /* this.dataItem.company_shipment = ''
      this.dataItem.supervisor = ''
      this.dataItem.inspector = ''
      this.dataItem.nombreConductor = ''
      this.dataItem.transport_unit.tractos[0]= ''
      this.dataItem.transport_unit.cisterns[0] = '' */
      const responseSupervisor =
        await OperationRepository.getSupervisoresByOperation(operation);
      this.supervisoresE = [];
      for (let i = 0; i < responseSupervisor.data.length; i++) {
        this.supervisoresE.push({
          pk: responseSupervisor.data[i].pk,
          name: responseSupervisor.data[i].supervisor.name,
        });
      }
      const responseInspector =
        await OperationRepository.getInspectorsByOperation(operation);
      this.inspectoresE = [];
      for (let i = 0; i < responseInspector.data.length; i++) {
        this.inspectoresE.push({
          pk: responseInspector.data[i].pk,
          name: responseInspector.data[i].inspector.name,
        });
      }
      const responseCompaniCarrier =
        await OperationRepository.getCompaniesCarrierbyOperation(operation);
      this.carriersE = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.carriersE.push({
          pk: responseCompaniCarrier.data[i].pk,
          name: responseCompaniCarrier.data[i].carrier.name,
        });
      }
      const responseDriver = await OperationRepository.getDriverByOperation(
        operation
      );
      this.conductoresE = responseDriver.data;
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    submitValidation: async function () {
      this.dialogValidation = false;
      this.loadingData = true;
      var data = {
        supervisor_signature:
          AuthorizationRepository.getExtraDataLocalUser().type,
        validation_comment: this.textFieldValidation.value,
      };
      for (let i = 0; i < this.listSelected.length; i++) {
        await ObservationRepository.patch(data, this.listSelected[i].id);
      }
      this.getData();
    },
    getDatailCheckList: async function (id) {
      this.loadingSections = true;
      this.listDetalles = [];
      const responseSectionItemns =
        await ObservationRepository.getCheckListSectionItemns(id);
      this.listDetalles.push(
        responseSectionItemns.data.DOCUMENTOS_DEL_CONDUCTOR
      );
      this.listDetalles.push(
        responseSectionItemns.data.DOCUMENTOS_DE_LA_UNIDAD
      );
      this.listDetalles.push(responseSectionItemns.data.REVISIÓN_DEL_TRACTO);
      this.listDetalles.push(
        responseSectionItemns.data.REVISIÓN_DE_LA_CISTERNA
      );
      this.listDetalles.push(
        responseSectionItemns.data.KIT_ANTIDERRAME_DE_LA_CISTERNA
      );
      this.listDetalles.push(
        responseSectionItemns.data.EQUIPOS_DE_PROTECCIÓN_PERSONAL
      );
      this.listDetalles.push(
        responseSectionItemns.data.SUMINISTROS_Y_O_ELEMENTOS_DE_LIMPIEZA
      );
      this.listDetalles.push(
        responseSectionItemns.data.VERIFICACIÓN_DE_LLANTAS
      );
      const responseCheckListDetail =
        await ObservationRepository.getCheckListDetailByOption(id, "detail");
      this.dataItemDetail = Object.assign({}, responseCheckListDetail.data);
      this.loadingSections = false;
    },
    itemRowBackground(item) {
      if (!item) return;
      if (item.state === "NC") return "style-1";
      if (item.observation_lifting != "") return "style-2";
    },
    configureShowOverlayImage(title, dataImage) {
      this.titleImageOverlay = title;
      this.showImageOverlay = dataImage;
      this.overlayImage = true;
    },
    showEditDialogItem(item) {
      this.dialogEditItem = true;
      this.dataItemSection = Object.assign({}, item);
    },
    editItemCheckList: async function () {
      var itemm = {
        state: this.dataItemSection.state,
        observation_description: this.dataItemSection.observation,
        due_date: this.dataItemSection.due_date,
      };
      await ObservationRepository.patchItemSection(
        itemm,
        this.dataItemSection.id
      );
      this.getDatailCheckList(this.dataItem.id);
    },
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
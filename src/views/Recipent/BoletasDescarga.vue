<template>
  <div>
    <table-view-layout
      ref="tableBoletasRecepcion"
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
      :title-page="'BOLETAS DE DESCARGA'"
      :item-key-table="'pk'"
      :tabs-filter-list="tabsFilterList"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <modal-action-image
        :dialog="dialogShowImage"
          :title-modal="'SUBIR ARCHIVO'"
        :subtitle-modal="subtitleModalShowImage"
        :icon-modal="'mdi-folder-image'"
        :file-input="fileInputShowImage"
        :text-action="'SUBIR ARCHIVO'"
        :show-actions="true"
        @cancel="
        dialogShowImage = false;
        fileInputShowImage.value = null;
      "
        @submit="submitShowImage"
    />
    <modal-action-image
      :dialog="dialogAceptar"
      :title-modal="'ACEPTAR BOLETA'"
      :subtitle-modal="subtitleModalAceptar"
      :icon-modal="'mdi-check'"
      :text-field="textFieldAceptar"
      :text-action="'ACEPTAR'"
      :show-actions="showActionsDialogAceptar"
      @cancel="
        dialogAceptar = false;
        textFieldAceptar.value = '';
      "
      @submit="submitAceptar"
    />
    <modal-action-image
      :dialog="dialogReAperturar"
      :title-modal="'RE-APERTURAR BOLETA'"
      :subtitle-modal="subtitleModalReaperturar"
      :icon-modal="'mdi-lock-open'"
      :text-field="textFieldReAperturar"
      :text-action="'RE-APERTURAR'"
      :show-actions="showActionsDialogReAperturar"
      @cancel="
        dialogReAperturar = false;
        textFieldReAperturar.value = '';
      "
      @submit="submitReAperturar"
    />
    <modal-action-image
      :dialog="dialogChangeState"
      :title-modal="'CAMBIAR ESTADO'"
      :subtitle-modal="subtitleModalChangeState"
      :icon-modal="'mdi-checkbox-multiple-marked-outline'"
      :selected-field="selectedFieldChangeState"
      :text-field="textFieldChangeStateComment"
      :text-action="'Cambiar Estado'"
      :show-actions="true"
      @cancel="
        dialogChangeState = false;
        selectedFieldChangeState.value = '';
      "
      @submit="submitChangeState"
    />
    <v-dialog v-model="dialogAddBoleta" width="1000px" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title> CREAR NUEVA BOLETA </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn :disabled="loadingBtn" icon dark @click="cancelCreated()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-10">
          <v-form
            ref="formNewBolet"
            v-model="valid"
            lazy-validation
            @submit.prevent
          >
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-row>
                  <v-select
                    v-model="dataItem.operation"
                    :items="operacionesE"
                    item-text="name"
                    required="true"
                    :rules="rule"
                    class="mx-3"
                    item-value="pk"
                    label="OPERACIÓN"
                    dense
                    outlined
                    @change="getExtraDataGuia(dataItem.operation)"
                  />
                </v-row>
                <v-row>
                  <v-autocomplete
                    v-model="dataItem.guia"
                    :items="guiaE"
                    label="SELECCIONE NUMERO DE GUIA"
                    append-icon="mdi-note-plus"
                    return-object
                    required="true"
                    :rules="rule"
                    item-text="number"
                    item-value="pk"
                    dense
                    class="mx-3"
                    outlined
                    @change="getHeadGuide(dataItem.guia.pk)"
                  />
                </v-row>
                <v-row>
                  <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                    <v-menu
                      v-model="menuNewBoletHeader"
                      :close-on-content-click="false"
                      transition="scale-transition"
                      offset-y
                    >
                      <template v-slot:activator="{ on, attrs }">
                        <v-text-field
                          dense
                          outlined
                          v-model="dataItem.receipt_ballot_date"
                          label="FECHA DE DESCARGA*"
                          append-icon="mdi-event"
                          readonly
                          required="true"
                          :rules="rule"
                          class="mx-3"
                          v-bind="attrs"
                          v-on="on"
                        />
                      </template>
                      <v-date-picker
                        v-model="dataItem.receipt_ballot_date"
                        :max="new Date().toISOString().substr(0, 10)"
                        min="1950-01-01"
                      >
                      </v-date-picker>
                    </v-menu>
                  </v-col>
                  <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                    <v-text-field
                      label="Nº SCOP"
                      v-model="dataItemDraff.get_scop"
                      dense
                      required="true"
                      :rules="rule"
                      disabled
                      class="mx-3"
                      outlined
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="
                      dataItemDraff.shipment_document_product.product.name
                    "
                    label="PRODUCTO"
                    dense
                    disabled
                    class="mx-3"
                    required="true"
                    :rules="rule"
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItemDraff.shipment_company"
                    label="EMPRESA DE TRANSPORTE"
                    dense
                    disabled
                    class="mx-3"
                    required="true"
                    :rules="rule"
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItemDraff.get_driver"
                    label="CONDUCTOR"
                    dense
                    disabled
                    required="true"
                    :rules="rule"
                    class="mx-3"
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                    <v-text-field
                      v-model="dataItemDraff.transport_unit.tractos[0].name"
                      label="PLACA TRACTO"
                      dense
                      class="mx-3"
                      required="true"
                      :rules="rule"
                      outlined
                      readonly
                    />
                  </v-col>
                  <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-0">
                    <v-text-field
                      v-model="dataItemDraff.transport_unit.cisterns[0].name"
                      label="PLACA CISTERNA"
                      dense
                      required="true"
                      :rules="rule"
                      outlined
                      class="mx-3"
                      readonly
                    />
                  </v-col>
                </v-row>
                <v-row>
                  <v-select
                      v-model="dataItemShipmentDocument.methodology"
                      label="METODOLOGIA"
                      dense
                      item-value="id"
                      item-text="name"
                      :items="listMethodology"
                      outlined
                      class="mx-3"
                      readonly
                  />
                </v-row>
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2" v-if="dataItemShipmentDocument.methodology === 'comptometer'">
                <v-row v-if="isSMCV">
                  <v-select
                    v-model="dataItem.cistern_waiting_shift"
                    :items="options1"
                    label="CISTERNA EN ESPERA DE TURNO?"
                    append-icon="mdi-subway"
                    required="true"
                    :rules="rule"
                    item-text="name"
                    item-value="pk"
                    class="mx-3"
                    dense
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItemDraff.prog_cistern"
                    label="CISTERNA DE PROGRAMACIÓN"
                    append-icon="mdi-calendar-today"
                    class="mx-3"
                    required="true"
                    :rules="rule"
                    disabled
                    dense
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-select
                    v-model="dataItem.water_test"
                    :items="options2"
                    label="PRUEBA DE AGUA"
                    required="true"
                    :rules="rule"
                    append-icon="mdi-water"
                    item-text="name"
                    item-value="pk"
                    class="mx-3"
                    dense
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-if="isSMCV"
                    v-model="dataItem.multiload"
                    label="CONTROL DE REMANENTE EN MULTILOAD"
                    required="true"
                    :rules="rule"
                    class="mx-3"
                    hint="Puede llenar con: (A-Z) (0-9) ( - )"
                    dense
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-if="isSMCV"
                    v-model.number="dataItem.physical"
                    label="CONTROL DE REMANENTE EN FÍSICO"
                    class="mx-3"
                    required="true"
                    :rules="rule"
                    disabled
                    dense
                    outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-if="isSMCV"
                    v-model="dataItem.transaction_number"
                    label="N° DE TRANSACCIÓN"
                    required="true"
                    :rules="rule"
                    class="mx-3"
                    hint="Puede llenar con: (0-9) ( - )"
                    dense
                    outlined
                  />
                </v-row>
                <v-row v-if="isPetro&&permissible_variation!==-1&&almacena.length>0" class="mx-2 mb-4">
                  VARIACIONES: <br>
                  VARIACIÓN BRUTA: {{ diff_volume_charge_discharge_format }}<br>
                  VARIACIÓN PERMISIBLE: {{variation_calcule_volume_format}}
                  <span class="primary--text" v-if="diff_volume_charge_discharge < variation_calcule_volume">
                    SE HA EXCESIDO EL LIMITE PERMISIBLE, LA VARIACIÓN NETA ES: {{ calcule_net_variation_text }}
                  </span>
                  <span v-else>
                    VARIACIÓN NETA ES "0"
                  </span>
                </v-row>
                <v-row>
                  <v-text-field
                    v-model="dataItem.creation_comment"
                    label="COMENTARIOS Y/U OBSERVACIONES"
                    class="mx-3"
                    dense
                    hint="Puede llenar con: (A-Z)"
                    outlined
                  />
                </v-row>
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2" v-if="dataItemShipmentDocument.methodology === 'weight'">
                <v-row>
                  <v-select
                      v-model="dataItemCompartment.reception_point"
                      label="PUNTO DE RECEPCIÓN"
                      class="mx-3"
                      :items="puntoRC"
                      item-value="pk"
                      item-text="name"
                      required="true"
                      :rules="rule"
                      dense
                      append-icon="mdi-map-marker"
                      outlined
                  />
                </v-row>
                <v-row>
                  <v-menu
                      ref="menuTimeFinalHead"
                      v-model="menuTimeFinalHead"
                      :close-on-content-click="false"
                      :nudge-right="40"
                      :return-value.sync="dataItemCompartment.reception_final_time"
                      transition="scale-transition"
                      offset-y
                  >
                    <template v-slot:activator="{ on, attrs }">
                      <v-text-field
                          dense
                          outlined
                          v-model="dataItemCompartment.reception_final_time"
                          label="HT FINAL DE VERIFICACIÓN"
                          append-icon="mdi-clock"
                          readonly
                          class="mx-3"
                          required="true"
                          :rules="rule"
                          v-bind="attrs"
                          v-on="on"
                      />
                    </template>
                    <v-time-picker
                        v-if="menuTimeFinalHead"
                        v-model="dataItemCompartment.reception_final_time"
                        full-width
                        @click:minute="
                      $refs.menuTimeFinalHead.save(
                        dataItemCompartment.reception_final_time
                      )
                    "
                    />
                  </v-menu>
                </v-row>
                <v-row>
                  <v-text-field
                      v-model="dataItem.tare_weight"
                      label="TARA"
                      required="true"
                      :rules="rule"
                      type="number"
                      class="mx-3"
                      dense
                      outlined
                      @keyup="updateNetWeight"
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-model="dataItem.gross_weight"
                      label="PESO BRUTO (Kg)"
                      required="true"
                      :rules="rule"
                      type="number"
                      class="mx-3"
                      dense
                      outlined
                      @keyup="updateNetWeight"
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-model.number="dataItemShipmentDocument.net_weight_format"
                      label="PESO NETO (Kg CARGA)"
                      readonly
                      class="mx-3"
                      disabled
                      dense
                      outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-model="dataItem.net_weight_format"
                      label="PESO NETO (Kg DESCARGA)"
                      required="true"
                      :rules="rule"
                      readonly
                      class="mx-3"
                      dense
                      outlined
                  />
                </v-row>
                <v-row v-if="isPetro&&permissible_variation!==-1" class="mx-2 mb-4">
                  VARIACIONES: <br>
                  DIFERENCIA DE PESOS NETOS: {{ diff_net_weight_charge_discharge_format }} Kg <br>
                  VARIACIÓN PORCENTUAL DIFERENCIA DE PESOS NETOS: {{variation_porcent}}
                  <span class="primary--text" v-if="variation_porcent>permissible_variation">ESTA FUERA DEL LIMITE DE {{permissible_variation}}</span>
                </v-row>
                <v-row>
                  <v-text-field
                      v-model="dataItemShipmentDocument.get_vol_charged_total_60_format"
                      label="VOLUMEN CARGADO (gL - A 60°)"
                      class="mx-3"
                      disabled
                      readonly
                      dense
                      outlined
                  />
                </v-row>
                <v-row>
                  <v-text-field
                      v-model="volume_discharge_60_weight_format"
                      label="VOLUMEN DESCARGADO (gL - A 60°)"
                      readonly
                      class="mx-3"
                      dense
                      outlined
                  />
                </v-row>
                <v-row v-if="isPetro&&permissible_variation!==-1" class="mx-2 mb-4">
                  VARIACIONES: <br>
                  VARIACIÓN BRUTA: {{ diff_volume_charge_discharge_format }}<br>
                  VARIACION PERMISIBLE: {{variation_calcule_volume_format}}
                  <span class="primary--text" v-if="diff_volume_charge_discharge < variation_calcule_volume">
                    SE HA EXCESIDO EL LIMITE PERMISIBLE, LA VARIACION NETA ES: {{ calcule_net_variation_text }}
                  </span>
                  <span v-else>
                    VARIACIÓN NETA ES "0"
                  </span>
                </v-row>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-btn
            v-if="dataItemShipmentDocument.methodology==='comptometer'"
            :disabled="
              !(
                dataItem.guia !== null &&
                dataItem.guia !== undefined &&
                dataItem.guia !== ''
              )
            "
            dark
            :loading="loadingBtn"
            color="second"
            @click="dialogNewCompartment = true;
              dataItemCompartment.inicial_lecture = 0;
              dataItemCompartment.remainder_inicial_lecture = 0;
              dataItemCompartment.remainder_final_lecture = 0;
              dataItemCompartment.cap_state = 'OK';
              dataItemCompartment.mahole_stains = 'OK';
              dataItemCompartment.plataform_stains = 'OK';
              dataItemCompartment.discharge_valve_state = 'OK';
              dataItemCompartment.state_vapor_recup_valve = 'OK';
            "
          >
            + REGISTRO DE DESCARGA DE COMPARTIMENTO
          </v-btn>
          <v-btn
              v-if="dataItemShipmentDocument.methodology==='comptometer'&&almacena.length>0"
              :disabled="
              !(
                dataItem.guia !== null &&
                dataItem.guia !== undefined &&
                dataItem.guia !== ''
              )
            "
              dark
              :loading="loadingBtn"
              color="third"
              @click="dialogViewCompartment=true"
          >
            VER COMPARTIMENTOS
          </v-btn>
          <v-spacer />
          <v-btn
            :disabled="!valid"
            dark
            :loading="loadingBtn"
            color="primary"
            @click="crearBoletaRecep()"
          >
            GUARDAR NUEVA BOLETA
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
      v-model="dialogNewCompartment"
      width="1000px"
      persistent
      scrollable
    >
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title> NUEVO COMPARTIMENTO </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cancelNewComparment()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-10">
          <v-form
            ref="formNewCompartment"
            v-model="valid2"
            lazy-validation
            @submit.prevent
          >
            <v-row>
              <v-select
                label="SELECCIONE COMPARTIMIENTO"
                append-icon="mdi-subway"
                v-model="dataItemCompartment.compartS"
                :items="
                  dataItemDraff.shipment_document_product
                    .shipment_document_product_shipment_document_product_compartiment
                "
                item-value="pk"
                item-text="cistern_compartiment.name"
                class="mx-3"
                return-object
                dense
                required="true"
                :rules="rule"
                outlined
                @change="getcapacidad()"
              />
            </v-row>
            <v-row>
              <h3 class="mx-5">NUEVOS PRECINTOS</h3>
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-menu
                  ref="menuTimeStart"
                  v-model="menuTimeStart"
                  :close-on-content-click="false"
                  :nudge-right="40"
                  :return-value.sync="dataItemCompartment.start_time"
                  transition="scale-transition"
                  offset-y
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      dense
                      outlined
                      v-model="dataItemCompartment.start_time"
                      label="HT INICIAL DE VERIFICACIÓN"
                      append-icon="mdi-clock"
                      readonly
                      class="mx-3"
                      required="true"
                      :rules="rule"
                      v-bind="attrs"
                      v-on="on"
                    />
                  </template>
                  <v-time-picker
                    v-if="menuTimeStart"
                    v-model="dataItemCompartment.start_time"
                    full-width
                    @click:minute="
                      $refs.menuTimeStart.save(dataItemCompartment.start_time)
                    "
                  ></v-time-picker>
                </v-menu>
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.valve_box"
                  label="CAJA VÁLVULAS"
                  class="mx-3"
                  required="true"
                  :rules="rule"
                  dense
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.discharge_valve1"
                  label="VALV DESCARGA 1"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.discharge_valve2"
                  label="VALV DESCARGA 2"
                  class="mx-3"
                  required="true"
                  :rules="rule"
                  dense
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.manhole1"
                  label="MANHOLE 1"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.manhole2"
                  label="MANHOLE 2"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <h3 class="mx-5">INSPECCIÓN DE SEGURIDAD</h3>
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.cap_state"
                  label="ESTADO TAPA MANHOLE"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.mahole_stains"
                  label="MANHOLE SIN MANCHAS"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.plataform_stains"
                  label="PLATAFORMA DE MANCHAS"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.discharge_valve_state"
                  label="ESTADO DE VALV DESCARG"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.state_vapor_recup_valve"
                  label="ESTADO DE VALV RECUP VAPOR"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <h3 class="mx-5">CONTÓMETRO</h3>
            </v-row>
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-select
                  v-model="dataItemCompartment.reception_point"
                  label="PUNTO DE RECEPCIÓN"
                  class="mx-3"
                  :items="puntoRC"
                  item-value="pk"
                  item-text="name"
                  required="true"
                  :rules="rule"
                  dense
                  append-icon="mdi-map-marker"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.contometer_identificator"
                  label="IDENTIF CONTOMETRO"
                  class="mx-3"
                  dense
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.inicial_lecture"
                  label="LECTURA INICIAL"
                  class="mx-3"
                  dense
                  type="number"
                  outlined
                  @keyup="
                    volParcialE();
                    sumaTotalE();
                  "
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model.number="dataItemCompartment.final_lecture"
                  label="LECTURA FINAL"
                  class="mx-3"
                  type="number"
                  dense
                  outlined
                  @keyup="
                    volParcialE();
                    sumaTotalE();
                  "
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model.number="dataItemCompartment.partial_volumen"
                  label="VOLUMEN PARCIAL"
                  class="mx-3"
                  dense
                  type="number"
                  readonly
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model="dataItemCompartment.remainder_inicial_lecture"
                  label="LECTURA INICIAL REMANENTE"
                  class="mx-3"
                  dense
                  type="number"
                  outlined
                  @keyup="
                    volParcialRemE();
                    sumaTotalE();
                  "
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model.number="dataItemCompartment.remainder_final_lecture"
                  label="LECTURA FINAL REMANENTE"
                  class="mx-3"
                  dense
                  type="number"
                  outlined
                  @keyup="
                    volParcialRemE();
                    sumaTotalE();
                  "
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  v-model.number="dataItemCompartment.remainder_partial_volumen"
                  label="VOLUMEN PARCIAL REMANENTE"
                  class="mx-3"
                  dense
                  type="number"
                  required="true"
                  :rules="rule"
                  readonly
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-text-field
                  v-model.number="dataItemCompartment.total_volumen"
                  label="VOLUMEN TOTAL"
                  class="mx-3"
                  dense
                  type="number"
                  readonly
                  required="true"
                  :rules="rule"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
                <v-menu
                  ref="menuTimeFinal"
                  v-model="menuTimeFinal"
                  :close-on-content-click="false"
                  :nudge-right="40"
                  :return-value.sync="dataItemCompartment.reception_final_time"
                  transition="scale-transition"
                  offset-y
                >
                  <template v-slot:activator="{ on, attrs }">
                    <v-text-field
                      dense
                      outlined
                      v-model="dataItemCompartment.reception_final_time"
                      label="HT FINAL DE VERIFICACIÓN"
                      append-icon="mdi-clock"
                      readonly
                      class="mx-3"
                      required="true"
                      :rules="rule"
                      v-bind="attrs"
                      v-on="on"
                    />
                  </template>
                  <v-time-picker
                    v-if="menuTimeFinal"
                    v-model="dataItemCompartment.reception_final_time"
                    full-width
                    @click:minute="
                      $refs.menuTimeFinal.save(
                        dataItemCompartment.reception_final_time
                      )
                    "
                  />
                </v-menu>
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-spacer />
          <v-btn
            :disabled="!valid2"
            dark
            color="primary"
            @click="saveCompartment()"
          >
            REGISTRAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogYesNo" max-width="600">
      <v-card>
        <v-card-title> CONFIRMACIÓN </v-card-title>
        <v-card-text>
          Queda {{ dataItemDraff.get_vol_charged }} de galonaje. ¿Desea crear una nueva boleta?
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
            color="primary"
            :loading="loadingBtn"
            @click="
              finalIndicator = false;
              sendHeader();
              dialogYesNo = false;
            "
          >
            SI
          </v-btn>
          <v-btn text
                 :loading="loadingBtn"
                 @click="
              finalIndicator = true;
              sendHeader();
              dialogYesNo = false">NO</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogViewCompartment">
      <v-card>
        <v-card-title> COMPARTIMIENTOS </v-card-title>
        <v-card-text>
          <v-data-table
          :items="almacena"
          :headers="headerAlmacena"
          >
            <template v-slot:item.actions="{ item }">
              <v-icon
                  small
                  class="mr-2"
                  @click="deleteCompartment(item)"
              >
                mdi-delete
              </v-icon>
            </template>
          </v-data-table>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn text @click="dialogViewCompartment = false;">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogEditBolet" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title> {{ formTitle }} </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cancelUpdated()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-10">
          <v-card-subtitle class="pt-0">
            DATOS DE LA GUIA DE REMISIÓN
          </v-card-subtitle>
          <v-form
            ref="formUpdatedBolet"
            v-model="valid3"
            lazy-validation
            @submit.prevent
          >
            <v-row>
                <v-text-field
                  label="Nº GUÍA"
                  v-model="dataItemUpdate.get_number_guide"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="FECHA"
                  v-model="dataItemUpdate.receipt_ballot_date"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="PRODUCTO"
                  v-model="
                    dataItemUpdate.shipment_document_product.product.name
                  "
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
            <v-row>
                <v-text-field
                  label="EMPRESA DE TRANSPORTE"
                  v-model="dataItemUpdate.shipment_company"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              <v-text-field
                  v-if="dataItemUpdate.subcarrier!=null"
                  label="SUBCONTRATADA"
                  v-model="dataItemUpdate.subcarrier"
                  dense
                  readonly
                  class="mx-3"
                  outlined
              />
                <v-text-field
                  label="CONDUCTOR"
                  v-model="dataItemUpdate.driver"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
            <v-row>
                <v-text-field
                  label="PLANTA DE CARGA"
                  v-model="dataItemUpdate.origin"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="PUNTO DESTINO"
                  v-model="dataItemUpdate.destination"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
            <v-row>
                <v-text-field
                  label="PLACA TRACTO"
                  v-model="dataItemUpdate.transport_unit.tractos[0]"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="PLACA CISTERNA"
                  v-model="dataItemUpdate.transport_unit.cisterns[0]"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="Nº SCOP"
                  v-model="dataItemUpdate.get_scop"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
            <v-card-subtitle class="pt-0"> DATOS DE AUDITORIA </v-card-subtitle>
            <v-row>
                <v-text-field
                  label="BOLETA CREADA POR"
                  v-model="dataItemUpdate.created_by"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="FECHA Y HORA DE CREACIÓN"
                  v-model="dataItemUpdate.created"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
            <v-row>
                <v-text-field
                  label="BOLETA EDITADA POR"
                  v-model="dataItemUpdate.updated_by"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
                <v-text-field
                  label="FECHA Y HORA DE ÚLTIMA MODIFICACIÓN"
                  v-model="dataItemUpdate.updated"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
            </v-row>
          </v-form>
          <div v-if="dataItemUpdate.methodology==='comptometer'">
            <v-card-title class="pt-0"> Compartimientos </v-card-title>
            <v-card-subtitle v-if="!modoEdit" style="text-decoration: underline">
              NUMERO DE PRECINTOS
            </v-card-subtitle>
            <v-data-table
                v-if="!modoEdit"
                dense
                :headers="headers2"
                :items="arrayCompartments"
                item-key="name"
                hide-default-footer
                class="elevation-0"
            />
            <v-card-subtitle v-if="!modoEdit" style="text-decoration: underline">
              INSPECCIÓN DE SEGURIDAD
            </v-card-subtitle>
            <v-data-table
                v-if="!modoEdit"
                dense
                :headers="headers3"
                :items="arrayCompartments"
                item-key="name"
                hide-default-footer
                class="elevation-0"
            />
            <v-card-subtitle v-if="!modoEdit" style="text-decoration: underline">
              CONTÓMETRO
            </v-card-subtitle>
            <v-data-table
                dense
                :headers="headers"
                :items="arrayCompartments"
                item-key="name"
                hide-default-footer
                class="elevation-0"
            >
              <template v-if="modoEdit" v-slot:[`item.actions`]="{ item }">
                <v-icon
                    small
                    class="mr-2"
                    :disabled="dataItemUpdate.reason_reopening === ''"
                    @click="editItemContainer(item)"
                >
                  mdi-pencil
                </v-icon>
                <v-icon
                    small
                    :disabled="dataItemUpdate.reason_reopening === ''"
                    @click="deleteItemContainerSelect(item)"
                >
                  mdi-delete
                </v-icon>
              </template>
            </v-data-table>
          </div>
          <div v-else-if="dataItemUpdate.methodology==='weight'">
            <v-card-title class="pt-0"> Datos de Descarga </v-card-title>
            <v-row>
                <v-text-field
                    label="TARA"
                    v-model="dataItemUpdate.tare_weight"
                    dense
                    readonly
                    class="mx-3"
                    outlined
                />
                <v-text-field
                    label="PESO BRUTO (Kg)"
                    v-model="dataItemUpdate.gross_weight"
                    dense
                    readonly
                    class="mx-3"
                    outlined
                />
            </v-row>
            <v-row>
                <v-text-field
                    label="PESO NETO (Kg)"
                    v-model="dataItemUpdate.net_weight"
                    dense
                    readonly
                    class="mx-3"
                    outlined
                />
                <v-text-field
                    v-if="arrayCompartments.length>0"
                    label="VOLUMEN DESCARGADO (gL - A 60°)"
                    v-model="arrayCompartments[0].total_volumen_60"
                    dense
                    readonly
                    class="mx-3"
                    outlined
                />
            </v-row>
          </div>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-btn v-if="modoEdit" dark text @click="dialogEditBolet = false">
            CANCELAR
          </v-btn>
          <v-spacer />
          <v-btn
            v-if="modoEdit"
            dark
            color="primary"
            :disabled="dataItemUpdate.reason_reopening === ''"
            @click="dialogEditBolet = false"
          >
            GUARDAR Y CERRAR
          </v-btn>
          <v-btn
            v-if="!modoEdit"
            dark
            color="second"
            :disabled="dataItemUpdate.get_guide_image === ''"
            @click="
              configureShowOverlayImage(
                'IMAGEN DE GUÍA DE REMISIÓN',
                dataItemUpdate.get_guide_image,
                dataItemUpdate.created
              )
            "
          >
            <v-icon left> mdi-file-document </v-icon>
            IMAGEN DE LA GUIA DE REMISIÓN
          </v-btn>
          <v-btn
            v-if="!modoEdit"
            dark
            color="third"
            :disabled="dataItemUpdate.transport_unit_image !== undefined
            && dataItemUpdate.transport_unit_image.trim() === ''"
            @click="
              configureShowOverlayImage(
                'IMAGEN DE LA UNIDAD',
                dataItemUpdate.transport_unit_image,
                dataItemUpdate.created
              )
            "
          >
            <v-icon left> mdi-truck </v-icon>
            IMAGEN DE LA UNIDAD
          </v-btn>
          <v-btn
            v-if="!modoEdit"
            dark
            color="primary"
            :disabled="dataItemUpdate.comptometer_image!==undefined
            && dataItemUpdate.comptometer_image.trim() === ''"
            @click="
              configureShowOverlayImage(
                'IMAGEN DE CONTÓMETRO',
                dataItemUpdate.comptometer_image,
                dataItemUpdate.created
              )
            "
          >
            <v-icon left> mdi-contrast-circle </v-icon>
            IMAGEN DE CONTÓMETRO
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
    <v-dialog v-model="dialogEditVolume" persistent scrollable>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title> EDITAR VOLUMEN DE COMPARTIMIENTO </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cancelUpdatedVolume()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-10">
          <v-form
            ref="formUpdatedVolume"
            v-model="valid4"
            lazy-validation
            @submit.prevent
          >
            <v-row>
              <v-col cols="12" :md="3" :lg="3" sm="12" class="pa-2">
                <v-text-field
                  label="LECTURA INICIAL"
                  v-model.number="dataItemCompartment.inicial_lecture"
                  dense
                  @keyup="
                    volParcialE();
                    volParcialRemE();
                  "
                  class="mx-3"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="3" :lg="3" sm="12" class="pa-2">
                <v-text-field
                  label="LECTURA FINAL"
                  v-model.number="dataItemCompartment.final_lecture"
                  dense
                  @change="
                    volParcialE();
                    volParcialRemE();
                  "
                  class="mx-3"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="3" :lg="3" sm="12" class="pa-2">
                <v-text-field
                  label="VOLUMEN PARCIAL"
                  v-model.number="dataItemCompartment.partial_volumen"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="3" :lg="3" sm="12" class="pa-2">
                <v-text-field
                  label="LEC. INICIAL REMANENTE"
                  v-model.number="dataItemCompartment.remainder_inicial_lecture"
                  dense
                  @keyup="volParcialRemE()"
                  class="mx-3"
                  outlined
                />
              </v-col>
            </v-row>
            <v-row>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  label="LEC. FINAL REMANENTE"
                  v-model.number="dataItemCompartment.remainder_final_lecture"
                  dense
                  @keyup="volParcialRemE()"
                  class="mx-3"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  label="VOLUMEN PARCIAL REMANENTE"
                  v-model.number="dataItemCompartment.remainder_partial_volumen"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              </v-col>
              <v-col cols="12" :md="4" :lg="4" sm="12" class="pa-2">
                <v-text-field
                  label="VOLUMEN TOTAL"
                  v-model.number="dataItemCompartment.total_volumen"
                  dense
                  readonly
                  class="mx-3"
                  outlined
                />
              </v-col>
            </v-row>
          </v-form>
        </v-card-text>
        <v-divider />
        <v-card-actions>
          <v-btn dark text @click="dialogEditVolume = false"> CANCELAR </v-btn>
          <v-spacer />
          <v-btn
            dark
            color="primary"
            :disabled="dataItemUpdate.reason_reopening === ''"
            @click="editVolumeClick()"
          >
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogCofirmdelete" max-width="600" persistent>
      <v-card>
        <v-card-title> CONFIRMACIÓN DE ELIMINACIÓN</v-card-title>
        <v-card-text
          >Esta seguro de que ¿desea realizar esta acción?</v-card-text
        >
        <v-card-actions>
          <v-spacer />
          <v-btn
            color="primary"
            @click="
              deleteItemContainer();
              dialogCofirmdelete = false;
            "
            >SI</v-btn
          >
          <v-btn text @click="dialogCofirmdelete = false">NO</v-btn>
        </v-card-actions>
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
    <v-dialog v-model="dialogGalleryEvidence" persistent scrollable width="unset">
      <v-card>
        <v-card-title>FOTOS DE EVIDENCIA</v-card-title>
        <v-card-text>
          <v-row v-if="listGallery.length>0">
              <v-img
                  contain
                  v-for="(picture,index) of listGallery"
                  :key="index + 'picture'"
                  :src="picture.image"
                  :title="picture.comment"
                  max-width="400"
              >
              </v-img>
          </v-row>
          <span v-else> - SIN FOTOS - </span>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn color="primary" @click="dialogGalleryEvidence=false">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import BoletCreateModel from "../../models/shipments-module/bolet.js";
import BoletDraffModel from "../../models/shipments-module/boletDraff.js";
import BoletUpdatedModel from "../../models/shipments-module/showBoletEdit.js";
import CompartmentModel from "../../models/documentary-module/compartment.js";
import CompartmentGetDataModel from "../../models/documentary-module/compartmentGetData.js";
import {isNullBlankUndefined} from "../../util/reviewData.js";
import ShiptmentRepository from "../../repositories/ShiptmentRepository.js";
import {getWebSocketBallot} from '../../repositories/clients/websocket'
import {createURL} from "../../util/helpers";
import {mapState} from "vuex";
import ShipMentDocumentModel from "../../models/shipments-module/shipmentDocument";
var numeral = require("numeral");
const BoletasDescargaRepository = RepositoryFactory.get("boletasDescarga");
const ReceiptRepository = RepositoryFactory.get("receiption");
const TransportUnitRepository = RepositoryFactory.get("transportUnit");
const OperationRepository = RepositoryFactory.get("operation");
const ProductRepository = RepositoryFactory.get("product");
const ShipmentRepository = RepositoryFactory.get("guiaRemision");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes("authentication.receipts-view_receipt_web")) {
      next();
    } else {
      next("401");
    }
  },
  name: "BoletasDescarga",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modoEdit === false
        ? "DETALLE DE BOLETA - " + this.dataItemUpdate.number
        : "EDITAR BOLETA - " + this.dataItemUpdate.number;
    },
    getNetWeightDisCharge(){
      return this.dataItem.gross_weight - this.dataItem.tare_weight
    },
    isSMCV(){
      if (isNullBlankUndefined(this.dataItemShipmentDocument)||isNullBlankUndefined(this.dataItemShipmentDocument.operation)||isNullBlankUndefined(this.dataItemShipmentDocument.operation.name)){
        return true;
      }
      let operationName = this.dataItemShipmentDocument.operation.name.toUpperCase().replace(/\s+/g, '')
      return (operationName === 'CERROVERDE');
    }
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  data: () => ({
    page: {
      title: "Boletas de Descarga",
    },
    rule: [(v) => !!v || "El campo es requerido"],
    ruleNumber: [
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 || "El número es muy grande",
    ],
    selected: [],
    dataItem: new BoletCreateModel(),
    dataItemDefault: new BoletCreateModel(),
    dataItemDraff: new BoletDraffModel(),
    dataItemDefaultDraff: new BoletDraffModel(),
    dataItemCompartment: new CompartmentModel(),
    dataItemCompartmentDefault: new CompartmentModel(),
    dataItemUpdate: new BoletUpdatedModel(),
    dataItemUpdateDefault: new BoletUpdatedModel(),
    dataItemCompartmentGet: new CompartmentGetDataModel(),
    dataItemCompartmentGetDefault: new CompartmentGetDataModel(),
    dataItemShipmentDocument: new ShipMentDocumentModel(),

    diff_net_weight_charge_discharge: 0,
    diff_net_weight_charge_discharge_format: '',
    diff_volume_charge_discharge: 0,
    diff_volume_charge_discharge_format: '',
    variation_porcent: 0,
    volume_discharge_60_weight: 0,
    volume_discharge_60_weight_format: '',
    variation_calcule_volume: 0,
    variation_calcule_volume_format: '',
    calcule_net_variation_text: '',

    headersTable: FactoryHeader.get("boletasdescarga"),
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
    dialogAceptar: false,
    dialogReAperturar: false,
    dialogChangeState: false,
    dialogCofirmdelete: false,
    dialogEditBolet: false,
    selectedFieldChangeState: null,
    menuNewBoletHeader: false,
    subtitleModalAceptar: {
      value1: "",
    },
    subtitleModalReaperturar: {
      value1: "",
    },
    subtitleModalChangeState: {
      value1: "",
    },
    textFieldAceptar: {
      show: true,
      label:
        "Llene el campo si tiene alguna observación al aceptar esta boleta",
      value: "",
    },
    fileInput: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      multiple: false,
      accept: "image/png, image/jpeg, image/bmp",
      value: null
    },
    textFieldReAperturar: {
      show: true,
      label: "AGREGUE EL MOTIVO DE RE-APERTURA",
      required: true,
      rule: [(v) => !!v || "Este campo es requerido"],
      value: "",
    },
    textFieldChangeStateComment: {
      show: false,
      label: "AGREGUE UNA OBSERVACIÓN",
      value: "",
    },
    options1: [
      { pk: "si", name: "SI" },
      { pk: "no", name: "NO" },
    ],
    options2: [
      { pk: "positivo", name: "POSITIVO" },
      { pk: "negativo", name: "NEGATIVO" },
    ],
    showActionsDialogAceptar: true,
    showActionsDialogReAperturar: true,
    fieldModalEditView: [],
    dialogAddBoleta: false,
    dialogNewCompartment: false,
    dialogEditVolume: false,
    valid2: false,
    valid: false,
    valid3: false,
    valid4: false,
    loadingBtn: false,
    supervisoresE: [],
    inspectoresE: [],
    operacionesE: [],
    carriersE: [],
    conductoresE: [],
    guiaE: [],
    modoEdit: false,
    listStates: [
      // { pk: "draft", name: "Borrador" },
      { pk: "validated", name: "Validada" },
      { pk: "reviewed", name: "Revisada" },
      { pk: "reviewed_observed", name: "Revisada con Observaciones" },
      { pk: "accepted", name: "Aceptada" },
      { pk: "accepted_observed", name: "Aceptada con Observaciones" },
      // { pk: "posted", name: "Postergado" },
      // { pk: "cancelled", name: "Cancelado" },
    ],
    statesMassiveStaff: [
      { pk: "validated", name: "Validada" },
      { pk: "reviewed", name: "Revisada" },
      { pk: "accepted", name: "Aceptada" },
      // { pk: "cancelled", name: "Cancelado" },
    ],
    statesMassive: [{ pk: "reviewed", name: "Revisada" }],
    overlayImage: false,
    dialogEditItem: false,
    loadingSections: false,
    showImageOverlay: "",
    titleImageOverlay: "",
    informationImageOverlay: "",
    tabsFilterList: [],
    listSelected: [],
    almacena: [],
    menu2: false,
    menuTimeStart: false,
    menuTimeFinal: false,
    menuTimeFinalHead: false,
    puntoRC: [],
    arrayCompartments: [],
    dataUser2: "",
    selected_id_bolet: -1,
    dialogYesNo: false,
    finalIndicator: false,
    headers: [
      { text: "COMPARTIMENTO N°", value: "cistern_compartiment.name" },
      { text: "LECTURA INICIAL", value: "inicial_lecture" },
      { text: "LECTURA FINAL", value: "final_lecture" },
      { text: "VOLUMEN PARCIAL", value: "partial_volumen" },
      { text: "LECTURA INICIAL REMANENTE", value: "remainder_inicial_lecture" },
      { text: "LECTURA FINAL REMANENTE", value: "remainder_final_lecture" },
      { text: "VOLUMEN PARCIAL REMANENTE", value: "remainder_partial_volumen" },
      { text: "VOLUMEN TOTAL", value: "total_volumen" },
      { text: "ACCIONES", value: "actions", sortable: false },
    ],
    headers2: [
      { text: "HR INICIAL DE VERIFICACIÓN", value: "start_time" },
      { text: "CAJA VÁLVULAS", value: "valve_box" },
      { text: "VALV DESCARGA1", value: "discharge_valve1" },
      { text: "VALV DESCARGA2", value: "discharge_valve2" },
      { text: "MANHOLE1", value: "manhole1" },
      { text: "MANHOLE2", value: "manhole2" },
    ],
    headers3: [
      { text: "ESTADO TAPA MANHOLE", value: "cap_state" },
      { text: "MANHOLE SIN MANCHAS", value: "mahole_stains" },
      { text: "PLATAFORMA SIN MANCHAS", value: "plataform_stains" },
      { text: "ESTADO DE VALV DESCARGA", value: "discharge_valve_state" },
      { text: "ESTADO DE VALV RECUP VAPOR", value: "state_vapor_recup_valve" },
    ],
    flagOnlyOneOperation: false,
    connection: null,
    isPetro: false,
    dialogShowImage: false,
    fileInputShowImage: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      multiple: false,
      required: true,
      rule: [(v) => !!v || "Este campo es requerido"],
      accept: ".png, .jpg, .jpeg, .pdf",
      value: null,
    },
    subtitleModalShowImage: {
      value1: "",
    },
    listSelectCompartment: [],
    listMethodology: [
      { id:"comptometer", name: "CONTOMETRO" },
      { id:"weight", name: "PESOS" },
      { id:"measuring_tape", name: "WINCHA" },
      { id:"grounded_tank", name: "TANQUE A TIERRA" },
    ],
    dialogGalleryEvidence: false,
    listGallery: [],
    formatterSoles: new Intl.NumberFormat('es-PE', { minimumFractionDigits: 0, maximumFractionDigits: 20 }),
    permissible_variation: -1,
    dialogViewCompartment: false,
    headerAlmacena: [
      {
        text: "COMPATIMIENTO",
        value: "nombreComp",
        sortable: true,
        align: "left",
        show: true,
      },
      {
        text: "HORA INICIO V.",
        value: "start_time",
        sortable: true,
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
    ]
  }),
  created() {
    this.userRequest = Object.assign(
      {},
      AuthorizationRepository.getLocalUser()
    );
    this.isPetro = AuthorizationRepository.getLocalUser().user.company.name === 'PETROLEOS DEL PERU PETROPERU SA';
    this.statesMassiveStaff = [];
    if (this.userRequest.user_permissions.includes('authentication.receipts-validate_receipt')){
      this.statesMassiveStaff.push({ pk: "validated", name: "Validada" })
    }
    if (this.userRequest.user_permissions.includes('authentication.receipts-check_receipt')){
      this.statesMassiveStaff.push({ pk: "reviewed", name: "Revisada" })
    }
    if (this.userRequest.user_permissions.includes('authentication.receipts-accept_receipt')){
      this.statesMassiveStaff.push({ pk: "accepted", name: "Aceptada" })
    }
    this.selectedFieldChangeState = {
      show: true,
      label: "ESTADO",
      value: "",
      items: this.statesMassiveStaff,
      required: true,
      rule: [(v) => !!v || "Este campo es requerido"],
      change: (params) => {
        if (params !== null && params !== undefined) {
          this.textFieldChangeStateComment.show = params.pk === "reviewed" || params.pk === "accepted";
        }
      },
    };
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
        multiple: true,
      },
      {
        type: "combobox",
        label: "EMPRESA DE TRANSPORTE",
        value: "",
        items: [],
        loading: false,
        show: true,
        multiple:true,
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
        items: [],
        loading: false,
        show: true,
        multiple: true,
      },
      {
        type: "combobox",
        label: "PRODUCTO",
        value: "",
        items: [],
        show: true,
        multiple: true,
      },
      {
        type: "combobox",
        label: "ESTADO",
        value: "",
        items: this.listStates,
        show: true,
        multiple: true,
      },
      {
        type: "datepicker",
        label: "FECHA DE CREACIÓN",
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
          this.modoEdit = false;
          this.dialogEditBolet = true;
          ReceiptRepository.getBol(params[0].pk).then((response) => {
            this.dataItemUpdate = Object.assign({}, response.data);
            this.dataItemUpdate.tare_weight = numeral(this.dataItemUpdate.tare_weight).format('0,0.00')
            this.dataItemUpdate.gross_weight = numeral(this.dataItemUpdate.gross_weight).format('0,0.00')
            this.dataItemUpdate.net_weight = numeral(this.dataItemUpdate.net_weight).format('0,0.00')
            this.dataItemUpdate.net_weight_format = this.dataItemUpdate.net_weight
          });
          ReceiptRepository.getCompartments(params[0].pk).then((response) => {
            this.arrayCompartments = response.data;
          });
          this.selected_id_bolet = params[0].pk;
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-checkbox-multiple-marked-outline",
        description: "CAMBIAR ESTADO",
        action: (params) => {
          this.textFieldChangeStateComment.value = "";
          this.selectedFieldChangeState.value = "";
          this.listSelected = params;
          if (params.length > 1) {
            this.subtitleModalChangeState.value1 =
              "( " +
              params.length +
              " boletas ) seleccionadas para cambio de estado";
          } else {
            this.subtitleModalChangeState.value1 = "#" + params[0].number;
          }
          this.dialogChangeState = true;
        },
        show:
            this.userRequest.user_permissions.includes('authentication.receipts-validate_receipt')
        || this.userRequest.user_permissions.includes('authentication.receipts-check_receipt')
        || this.userRequest.user_permissions.includes('authentication.receipts-accept_receipt'),
        ruleActivate: (data) => {
          return data.length >= 1;
        },
      },
      {
        icon: "mdi-check",
        description: "ACEPTAR",
        action: (params) => {
          this.textFieldAceptar.value = "";
          this.listSelected = params;
          this.dialogAceptar = true;
          if (params.length > 1) {
            this.subtitleModalAceptar.value1 =
              "( " + params.length + " boletas ) seleccionadas para aceptar";
          } else {
            this.subtitleModalAceptar.value1 = "BOLETA #" + params[0].number;
          }
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-accept_receipt'),
        ruleActivate: (data) => {
          if (data.length > 0) {
            for (let i = 0; i < data.length; i++) {
              if (
                data[i].get_state === "Aceptado" ||
                data[i].get_state === "Aceptado con Observaciones"
              ) {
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
          BoletasDescargaRepository.reportUni(params[0].pk)
            .then(({ data }) => {
              createURL("BOLETA N° " + params[0].number,data,'pdf')
              this.$emit("NotificationSuccess", "");
            })
            .catch(() => {
              this.$emit(
                "NotificationError",
                "Lo sentimos, no se pudo descargar el PDF"
              );
            })
            .finally(() => {
              this.btnsRight[3].loading = false;
            });
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-export_report'),
        ruleActivate: (data) => data.length === 1,
        loading: false,
      },
      {
        icon: "mdi-lock-open",
        description: "RE-APERTURAR",
        action: (params) => {
          this.textFieldReAperturar.value = "";
          this.listSelected = params;
          this.dialogReAperturar = true;
          if (params.length > 1) {
            this.subtitleModalReaperturar.value1 =
              "( " +
              params.length +
              " boletas ) SELECCIONADAS PARA RE-APERTURAR";
          } else {
            this.subtitleModalReaperturar.value1 =
              "BOLETA #" + params[0].number;
          }
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-reopen_receipt'),
        ruleActivate: (data) => {
          return data.length > 0;
        },
      },
      {
        icon: "mdi-pencil",
        description: "EDITAR",
        action: (params) => {
          this.modoEdit = true;
          this.dialogEditBolet = true;
          ReceiptRepository.getBol(params[0].pk).then((response) => {
            this.dataItemUpdate = Object.assign({}, response.data);
            this.dataItemUpdate.tare_weight = numeral(this.dataItemUpdate.tare_weight).format('0,0.00')
            this.dataItemUpdate.gross_weight = numeral(this.dataItemUpdate.gross_weight).format('0,0.00')
            this.dataItemUpdate.net_weight = numeral(this.dataItemUpdate.net_weight).format('0,0.00')
            this.dataItemUpdate.net_weight_format = this.dataItemUpdate.net_weight
          });
          ReceiptRepository.getCompartments(params[0].pk).then((response) => {
            this.arrayCompartments = response.data;
          });
          this.selected_id_bolet = params[0].pk;
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-edit_receipt'),
        ruleActivate: (data) => {
          if (data.length === 1) {
            return !(data[0].get_state === "Aceptado" ||
                data[0].get_state === "Aceptado con Observaciones");
          }
          return false;
        },
      },
      {
        icon: "mdi-folder-image",
        description: "SUBIR O VER IMAGEN",
        action: (params) => {
          this.btnsRight[6].loading = true;
          this.listSelected = params;
          ReceiptRepository.getBol(params[0].pk).then((data) => {
            this.dataItemUpdate = Object.assign({}, data.data);
            if (data.data.image === "") {
              this.dialogShowImage = true;
            } else {
              this.configureShowOverlayImage(
                  "IMAGEN DE LA BOLETA: " + params[0].number,
                  data.data.image,
                  data.data.image_datetime
              );
            }
          }).catch(() => {
            this.$emit("NotificationError", "Error en carga de imagen");
          }).finally(() => {
            this.btnsRight[6].loading = false;
          });
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
        loading: false,
      },
      {
        icon: "mdi-file",
        description: "SUBIR O VER ARCHIVO PDF",
        action: (params) => {
          this.btnsRight[7].loading = true;
          this.listSelected = params;
          ReceiptRepository.getFileBol(params[0].pk).then(({ data }) => {
            const downloadUrl = window.URL.createObjectURL(new Blob([data]));
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.setAttribute("download", `Archivo_Boleta.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
            this.$emit("NotificationSuccess", "");
          }).catch(() => {
            this.dialogShowImage = true;
          }).finally(() => {
            this.btnsRight[7].loading = false;
          });
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
        loading: false,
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
        icon: "mdi-plus-circle",
        color: "blue",
        description: "NUEVA BOLETA",
        action: () => {
          this.dialogAddBoleta = true;
          this.dataItemShipmentDocument.operation = null
          this.dataItemShipmentDocument.methodology = 'comptometer'
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-create_receipt'),
        ruleActivate: () => true,
      },
      {
        icon: "mdi-file-excel-box",
        color: "green",
        description: "GENERAR EXCEL",
        action: () => {
          this.btnsRight[10].loading = true;
          BoletasDescargaRepository.getListDataGeneral(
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
            this.fieldsFilter[8].value
          )
            .then(({ data }) => {
              createURL("REPORTE_DE_BOLETAS_DE_DESCARGA", data, 'xlsx');
              this.$emit("NotificationSuccess", "");
            })
            .catch(() => {
              this.$emit("NotificationError", "No se encontraron resultados");
            })
            .finally(() => {
              this.btnsRight[10].loading = false;
            });
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-export_report'),
        ruleActivate: () => true,
        loading: false,
      },
      {
        icon: "mdi-file-pdf-box",
        color: "red",
        description: "GENERAR PDF",
        action: () => {
          this.btnsRight[11].loading = true;
          BoletasDescargaRepository.getListDataGeneral(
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
            this.fieldsFilter[8].value
          )
            .then(({ data }) => {
              createURL("REPORTE_DE_BOLETAS_DE_DESCARGA", data, 'pdf');
              this.$emit("NotificationSuccess", "");
            })
            .catch(() => {
              this.$emit("NotificationError", "No se encontraron resultados");
            })
            .finally(() => {
              this.btnsRight[11].loading = false;
            });
        },
        show: this.userRequest.user_permissions.includes('authentication.receipts-export_report'),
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
        name: "VALIDADA",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{ pk: "validated", name: "Validada" }];
          this.getData();
        },
      },
      {
        name: "REVISADA",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{ pk: "reviewed", name: "Revisada" }];
          this.getData();
        },
      },
      {
        name: "REVISADA CON OBSERVACIONES",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{
            pk: "reviewed_observed",
            name: "Revisada con Observaciones",
          }];
          this.getData();
        },
      },
      {
        name: "ACEPTADA",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{ pk: "accepted", name: "Aceptada" }];
          this.getData();
        },
      },
      {
        name: "ACEPTADA CON OBSERVACIONES",
        action: () => {
          this.fieldsFilter[6].show = false;
          this.fieldsFilter[6].value = [{
            pk: "accepted_observed",
            name: "Aceptada con Observaciones",
          }];
          this.getData();
        },
      },
    ];
    this.getData();
    this.getExtraData();
    this.getExtraDataProducts();
    this.getExtraDataGuia("");
    this.getExtraDataCompanies();
    this.getUsuario();
  },
  methods: {
    socketConnect () {
      this.connection = getWebSocketBallot()
      this.connection.onopen = function () {}
      this.connection.onmessage = (event) => {
        try {
          let message = JSON.parse(event.data)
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
    // Obtains the operations of the indicated client company
    getExtraDataOperationByClient: async function (client){
      this.fieldsFilter[1].loading = true;
      let clientArray=[];
      for(let i=0; i<client.length; i++){
        clientArray.push(client[i].name);
      }
      const responseOperation = await OperationRepository.getOperationsList(clientArray.join());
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
    getUsuario() {
      this.dataUser2 = AuthorizationRepository.getExtraDataLocalUser();
    },
    updateNetWeight(){
      if(!isNullBlankUndefined(this.dataItem.gross_weight)&&!isNullBlankUndefined(this.dataItem.tare_weight)){
        this.dataItem.net_weight = Number.parseFloat(this.dataItem.gross_weight) - Number.parseFloat(this.dataItem.tare_weight)
        this.dataItem.net_weight_format = numeral(this.dataItem.net_weight).format('0,0.00')
        this.diff_net_weight_charge_discharge = Math.round((Number.parseFloat(this.dataItemShipmentDocument.net_weight) - Number.parseFloat(this.dataItem.net_weight))*1000.0)/1000.0;
        this.diff_net_weight_charge_discharge_format = numeral(this.diff_net_weight_charge_discharge).format('0,0.00')
        this.variation_porcent = Math.round(Number.parseFloat(this.diff_net_weight_charge_discharge)/Number.parseFloat(this.dataItemShipmentDocument.net_weight)*100.0)/100.0;
        this.volume_discharge_60_weight = (this.dataItem.net_weight/((141.5/(Number.parseFloat(this.dataItemShipmentDocument.api_weight)+131.5))*999.016))*264.172;
        this.volume_discharge_60_weight = Math.round(this.volume_discharge_60_weight*100.0)/100.0;
        this.volume_discharge_60_weight_format = numeral(this.volume_discharge_60_weight).format('0,0.00')
        this.diff_volume_charge_discharge = Math.round((- this.dataItemShipmentDocument.get_vol_charged_total_60 + this.volume_discharge_60_weight)*100.0)/100.0;
        this.diff_volume_charge_discharge_format = numeral(this.diff_volume_charge_discharge).format('0,0.00')
        this.variation_calcule_volume =  - (this.permissible_variation) * Number.parseFloat(this.dataItemShipmentDocument.get_vol_charged_total_60)
        this.variation_calcule_volume_format = numeral(this.variation_calcule_volume).format('0,0.00')
        this.calcule_net_variation_text = numeral(this.variation_calcule_volume - this.diff_volume_charge_discharge).format('0,0.00')
      }
    },
    crearBoletaRecep: async function () {
      if (this.$refs.formNewBolet.validate()) {
        try {
          if(this.dataItemShipmentDocument.methodology==='comptometer'){
            await ReceiptRepository.crearComp(this.almacena);
            this.almacena = [];
            if (this.dataItemDraff.get_vol_charged >= 1) {
              this.dialogYesNo = true;
            } else {
              this.finalIndicator = true;
              this.sendHeader();
            }
          } else {
            this.sendHeadWeight();
          }
        } catch (error) {
          this.$emit("NotificationError", error.response.data.message);
        }
      } else {
        this.$emit("NotificationWarning", "Es necesario completar los datos");
        this.$refs.formNewBolet.validate(true);
      }
    },
    sendHeadWeight: async function () {
      this.loadingBtn = true;
      try {
        this.dataItem.shipment_document_product =
            this.dataItemDraff.shipment_document_product.pk;
        this.dataItem.programming_cistern = this.dataItemDraff.prog_cistern;
        this.dataItem.receipt_ballot_responsible_signature = this.dataUser2.type;
        this.dataItem.final_flag = this.finalIndicator;
        this.dataItem.methodology = this.dataItemShipmentDocument.methodology;
        this.dataItem.gross_weight = Number.parseFloat(this.dataItem.gross_weight);
        this.dataItem.tare_weight = Number.parseFloat(this.dataItem.tare_weight);
        this.dataItem.net_weight = Number.parseFloat(this.dataItem.net_weight);

        if(this.dataItemDraff.shipment_document_product
            .shipment_document_product_shipment_document_product_compartiment.length>0){

          this.dataItemCompartment.compartS = this.dataItemDraff.shipment_document_product
              .shipment_document_product_shipment_document_product_compartiment[0]

          this.dataItemCompartment.total_volumen_60 = this.volume_discharge_60_weight;
          this.dataItemCompartment.cistern_compartiment =
              this.dataItemCompartment.compartS.cistern_compartiment.pk;
          this.dataItemCompartment.nombreComp =
              this.dataItemCompartment.compartS.cistern_compartiment.name;
          this.dataItemCompartment.receipt_ballot = this.dataItemDraff.pk;
          this.dataItemCompartment.shipment_document_product_compartiment =
              this.dataItemCompartment.compartS.pk;
          this.almacena = []
          this.almacena.push(this.dataItemCompartment)
          await ReceiptRepository.crearComp(this.almacena);
        }
        await ReceiptRepository.createBoletaWeight(this.dataItemDraff.pk, this.dataItem);
        this.$emit("NotificationSuccess", "");
        this.getData();
      } catch {
        this.$emit("NotificationError", "");
      } finally {
        this.cancelCreated();
        this.dialogAddBoleta = false;
        this.loadingBtn = false;
      }
    },
    sendHeader: async function () {
      this.loadingBtn = true;
      this.dataItem.shipment_document_product =
        this.dataItemDraff.shipment_document_product.pk;
      this.dataItem.programming_cistern = this.dataItemDraff.prog_cistern;
      this.dataItem.receipt_ballot_responsible_signature = this.dataUser2.type;
      this.dataItem.final_flag = this.finalIndicator;
      try {
        await ReceiptRepository.crearBol(this.dataItemDraff.pk, this.dataItem);
        this.$emit("NotificationSuccess", "");
        this.getData();
      } catch {
        this.$emit("NotificationError", "");
      } finally {
        this.cancelCreated();
        this.dialogAddBoleta = false;
        this.loadingBtn = false;
      }
      /* this.$emit("NotificationSuccess", "");
      this.getData();
      this.cancelCreated();
      this.dialogAddBoleta = false;
      this.loadingBtn = false; */
    },
    saveCompartment: async function () {
      if (this.$refs.formNewCompartment.validate()) {
        if(this.dataItemCompartment.total_volumen < 0) {
          this.$emit("NotificationError","EL VOLUMEN TOTAL NO PUEDE SER NEGATIVO");
          return;
        }
        if(this.dataItemCompartment.partial_volumen < 0) {
          this.$emit("NotificationError","VALORES NEGATIVOS ENCONTRADOS EN VOLUMEN PARCIAL");
          return;
        }
        if(this.dataItemCompartment.remainder_partial_volumen < 0) {
          this.$emit("NotificationError","VALORES NEGATIVOS ENCONTRADOS EN VOLUMEN REMANENTE PARCIAL");
          return;
        }
        try {
          this.dataItemCompartment.cistern_compartiment =
            this.dataItemCompartment.compartS.cistern_compartiment.pk;
          this.dataItemCompartment.nombreComp =
            this.dataItemCompartment.compartS.cistern_compartiment.name;
          this.dataItemCompartment.receipt_ballot = this.dataItemDraff.pk;
          this.dataItemCompartment.shipment_document_product_compartiment =
            this.dataItemCompartment.compartS.pk;
          try {
            let array_aux = []
            array_aux.push(this.dataItemCompartment)
            await BoletasDescargaRepository.getComVerify(array_aux)
            this.almacena.push(this.dataItemCompartment);
            this.dataItemDraff.get_vol_charged -=
                this.dataItemCompartment.total_volumen;
            this.dataItemDraff.shipment_document_product.shipment_document_product_shipment_document_product_compartiment.splice(
                this.dataItemDraff.shipment_document_product.shipment_document_product_shipment_document_product_compartiment.indexOf(
                    this.dataItemCompartment.compartS
                ),
                1
            );
            this.dataItem.location_tap = this.dataItemCompartment.reception_point;
            if (this.dataItem.physical === undefined) {
              this.dataItem.physical = 0;
            }
            let numb =
                parseFloat(this.dataItem.physical) +
                parseFloat(this.dataItemCompartment.remainder_partial_volumen);
            numb = numb.toFixed(2);
            this.dataItem.physical = numb;
            this.dialogNewCompartment = false;
            this.cancelNewComparment();
            this.$emit("NotificationSuccess", "");
          } catch (error) {
            this.$emit("NotificationError", error.response.data.message);
          }
        } catch {
          this.$emit("NotificationError", "");
        }
      } else {
        this.$emit("NotificationWarning", "Es necesario completar los datos");
        this.$refs.formNewCompartment.validate(true);
      }
      try {
        let volume = 0
        for (let i = 0; i< this.almacena.length; i++ ){
          volume = volume + Number.parseFloat(this.almacena[i].total_volumen);
        }
        this.diff_volume_charge_discharge = Math.round((- this.dataItemShipmentDocument.get_vol_charged_total + volume)*100.0)/100.0;
        this.diff_volume_charge_discharge_format = numeral(this.diff_volume_charge_discharge).format('0,0.00')
        this.variation_calcule_volume =  - (this.permissible_variation) * Number.parseFloat(this.dataItemShipmentDocument.get_vol_charged_total)
        this.variation_calcule_volume_format = numeral(this.variation_calcule_volume).format('0,0.00')
        this.calcule_net_variation_text = numeral(this.variation_calcule_volume - this.diff_volume_charge_discharge).format('0,0.00')
      } catch (e) {
        console.log(e)
      }
    },
    getExtraDataByOperationRuteClient: async function (client){
      this.fieldsFilter[2].loading = true;
      let clientOperationArray=[];
      for(let i=0; i<client.length; i++){
        clientOperationArray.push(client[i].pk);
      }
      const responseOperation = await OperationRepository.getRute('',clientOperationArray.join());
      this.fieldsFilter[2].items = responseOperation.data;
      this.fieldsFilter[2].loading = false;
    },
    getPictureEvidence: async function (id) {
      const response = await BoletasDescargaRepository.getEvidence(id);
      this.listGallery = response.data;
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await BoletasDescargaRepository.getListDataGeneral(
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
          this.fieldsFilter[8].value
        );
        this.dataTable = [];
        for (let i = 0; i<response.data.results.length; i++) {
          let e
          if(response.data.results[i].methodology === 'weight'){
            e = {
              volume_discharge_receipt: response.data.results[i].get_vol_uncharged_60!==null ? numeral(response.data.results[i].get_vol_uncharged_60).format('0,0.00') + ' (gL - A 60°)':'-',
              volume_charge_receipt: response.data.results[i].vol_charged_60!==null ? numeral(response.data.results[i].vol_charged_60).format('0,0.00') + ' (gL - A 60°)':'-',
            }
          } else {
            e = {
              volume_discharge_receipt: response.data.results[i].get_vol_uncharged!==null ? numeral(response.data.results[i].get_vol_uncharged).format('0,0.00') + ' (gL - A OBS.)':'-',
              volume_charge_receipt: response.data.results[i].get_vol_charged!==null ? numeral(response.data.results[i].get_vol_charged).format('0,0.00') + ' (gL - A OBS.)':'-',
            }
          }
          response.data.results[i] = Object.assign(response.data.results[i],e);
          this.dataTable.push(response.data.results[i]);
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
    getHeadGuide: async function (id) {
      const response = await BoletasDescargaRepository.getDraff(id);
      const responseShipment = await ShipmentRepository.getDetailShipmentDocument(id);
      this.dataItemShipmentDocument = responseShipment.data;
      try {
        const variation = await OperationRepository.getProductVariationActive(this.dataItemShipmentDocument.operation.pk,
            this.dataItemShipmentDocument.shipment_document_shipment_document_products[0].product.id, this.dataItemShipmentDocument.charge_date)
        if (!isNullBlankUndefined(variation) &&
            !isNullBlankUndefined(variation.data) &&
            !isNullBlankUndefined(variation.data) &&
            variation.data.length>0 &&
            !isNullBlankUndefined(variation.data[0].permissible_variation)) {
          this.permissible_variation = Number.parseFloat(variation.data[0].permissible_variation)/100;
        } else {
          if (this.isPetro) {
            this.$emit("NotificationWarning", "NO HAY UN VALOR PERMISIBLE CONFIGURADO");
          }
          this.permissible_variation = -1;
        }
      } catch (e) { console.log(e) }
      this.dataItemShipmentDocument.get_vol_charged_total_60_format = numeral(this.dataItemShipmentDocument.get_vol_charged_total_60).format('0,0.00')
      this.dataItemShipmentDocument.net_weight_format = numeral(this.dataItemShipmentDocument.net_weight).format('0,0.00')
      if(isNullBlankUndefined(this.dataItemShipmentDocument.methodology)){
        this.dataItemShipmentDocument.methodology = 'comptometer'
      }
      if (response.data.length > 0) {
        this.dataItemDraff = response.data[0];
        this.listSelectCompartment = JSON.parse(JSON.stringify(this.dataItemDraff.shipment_document_product.shipment_document_product_shipment_document_product_compartiment))
        this.dataItem.receipt_ballot_date = this.dataItemDraff.prog_cistern;
        this.getPointReception();
      } else {
        this.$emit("NotificationInfo", "NO SE ENCONTRARON DATOS");
        this.dataItemDraff = this.dataItemDefaultDraff;
      }
    },
    getExtraData: async function () {
      const responseOperation = await OperationRepository.getOperationsList();
      this.fieldsFilter[1].items = responseOperation.data;
      this.operacionesE = responseOperation.data;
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
    // List route of the operation
    getExtraDataByOperationRute: async function (operation){
      this.fieldsFilter[2].loading = true;
      let operationRuteArray=[];
      for(let i=0; i< operation.length; i++){
        operationRuteArray.push(operation[i].pk)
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
      this.fieldsFilter[3].loading = true;
      let operationCarrierArray=[];
      for(let i=0; i< operation.length; i++){
        operationCarrierArray.push(operation[i].pk)
      }
      const responseCompaniCarrier =
        await OperationRepository.getCompaniesCarrierbyOperation(operationCarrierArray.join());
      this.fieldsFilter[3].items = [];
      for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
        this.fieldsFilter[3].items.push({
          pk: responseCompaniCarrier.data[i].carrier.name,
          name: responseCompaniCarrier.data[i].carrier.name,
          carrier: responseCompaniCarrier.data[i].carrier.pk,
        });
      }
      this.fieldsFilter[3].loading = false;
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
      this.fieldsFilter[4].loading = true;
      let operationUnitArray=[];
      for(let i=0; i< operation.length; i++){
        operationUnitArray.push(operation[i].pk)
      }
      const responseUnitTransport =
        await OperationRepository.getTransportUnityByOperationLite(operationUnitArray.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].transport_unit,
          name: responseUnitTransport.data[i].name,
        });
      }
      this.fieldsFilter[4].loading = false;
    },
    getExtraDataByCompanyUnitTransport: async function (company) { //carrier
      if (company === "" || company === undefined) return;
      this.fieldsFilter[4].loading = true;
      let companyUnitTransportArray=[]
      for(let i=0; i<company.length; i++)
      {
        companyUnitTransportArray.push(company[i].carrier)
      }
      const responseUnitTransport =
        await TransportUnitRepository.getTransportUnitByCompany(companyUnitTransportArray.join());
      this.fieldsFilter[4].items = [];
      for (let i = 0; i < responseUnitTransport.data.length; i++) {
        this.fieldsFilter[4].items.push({
          pk: responseUnitTransport.data[i].id,
          name: responseUnitTransport.data[i].tractos[0].name,
        });
      }
      this.fieldsFilter[4].loading = false;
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
    deleteCompartment(item){
      this.dataItemDraff.shipment_document_product.shipment_document_product_shipment_document_product_compartiment.push(item.compartS)
      this.almacena.splice(this.almacena.indexOf(item),1);
    },
    getExtraDataGuia: async function (operation) {
      const response = await ShiptmentRepository.getListLiteGuia(operation);
      this.guiaE = response.data;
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
        this.informationImageOverlay = 'FECHA Y HORA: ' + info;
      }
      this.overlayImage = true;
    },
    submitAceptar: async function () {
      this.loadingData = true;
      this.dialogAceptar = false;
      var boleta;
      if (isNullBlankUndefined(this.textFieldAceptar.value)) {
        boleta = {
          state: "accepted",
        };
      } else {
        boleta = {
          state: "accepted_observed",
          approval_comment: this.textFieldAceptar.value,
        };
      }
      try {
        for (let i = 0; i < this.listSelected.length; i++) {
          await BoletasDescargaRepository.patch(
            this.listSelected[i].pk,
            boleta
          );
        }
        this.getData();
        this.$refs.tableBoletasRecepcion.cleanSelected();
        this.$emit("NotificationSuccess", "");
      } catch (error) {
        this.showErrorsAysncHttp(error);
      } finally {
        this.loadingData = false;
      }
    },
    submitReAperturar: async function () {
      this.loadingData = true;
      this.dialogReAperturar = false;
      let boleta = {
        state: "validated",
        reason_reopening: this.textFieldReAperturar.value,
      };
      try {
        for (let i = 0; i < this.listSelected.length; i++) {
          await BoletasDescargaRepository.patch(
            this.listSelected[i].pk,
            boleta
          );
        }
        this.getData();
        this.$refs.tableBoletasRecepcion.cleanSelected();
        this.$emit("NotificationSuccess", "");
      } catch (error) {
        this.$emit("NotificationWarning", "La operacion se realizo");
        this.$refs.tableBoletasRecepcion.cleanSelected();
        this.getData();
        // this.showErrorsAysncHttp(error);
      } finally {
        this.loadingData = false;
      }
    },
    submitChangeState() {
      this.loadingData = true;
      this.dialogChangeState = false;
      let data;
      if (!isNullBlankUndefined(this.textFieldChangeStateComment.value)) {
        if (this.selectedFieldChangeState.value.pk === "reviewed") {
          data = {
            state: this.selectedFieldChangeState.value.pk + "_observed",
            review_comment: this.textFieldChangeStateComment.value,
          };
        } else if (this.selectedFieldChangeState.value.pk === "accepted") {
          data = {
            state: this.selectedFieldChangeState.value.pk + "_observed",
            approval_comment: this.textFieldChangeStateComment.value,
          };
        }
      } else {
        data = {
          state: this.selectedFieldChangeState.value.pk,
        };
      }
      // TODO: This need refactor
      //try {
      for (let i = 0; i < this.listSelected.length; i++) {
        BoletasDescargaRepository.patch(this.listSelected[i].pk, data);
      }
      this.getData();
      this.getData();
      this.$refs.tableBoletasRecepcion.cleanSelected();
      this.$emit("NotificationSuccess", "");
      /*} catch (error) {
         this.$emit("NotificationWarning", "La operacion se realizo");
        this.$refs.tableBoletasRecepcion.cleanSelected();
        this.getData();
        console.log(error)
        // this.showErrorsAysncHttp(error);
      } finally {
        this.loadingData = false;
      }*/
    },
    submitShowImage() {
      this.loadingData = true;
      let reader = new FileReader();
      reader.onloadend = () => {
        this.dialogShowImage = false;
        BoletasDescargaRepository.patch(this.listSelected[0].pk, { image: reader.result })
            .then(() => {
              this.$emit("NotificationSuccess", "");
              this.fileInputShowImage.value = null
              this.getData();
            })
            .catch(() => {
              this.fileInputShowImage.value = null
              this.$emit("NotificationSuccess", "");
              this.getData();
            });
      };
      if (!isNullBlankUndefined(this.fileInputShowImage.value)) {
        if (this.fileInputShowImage.value.type === 'image/png' ||
            this.fileInputShowImage.value.type ==='image/jpg'||
            this.fileInputShowImage.value.type ==='image/jpeg') {
          reader.readAsDataURL(this.fileInputShowImage.value);
        } else if (this.fileInputShowImage.value.type === 'application/pdf'){
          this.dialogShowImage = false;
          ReceiptRepository.postFileBol(this.listSelected[0].pk,this.fileInputShowImage.value).then(() => {
            this.fileInputShowImage.value = null
            this.$emit("NotificationSuccess", "");
            this.getData();
          }).catch((error) => {
            this.showErrorsAysncHttp(error);
            this.loadingData = false;
            this.dialogShowImage = true;
          });
        }
      }
    },
    volParcialE() {
      if (
        !isNullBlankUndefined(this.dataItemCompartment.final_lecture) &&
          Number.isInteger(Number(this.dataItemCompartment.inicial_lecture))
      ) {
        let numb =
          this.dataItemCompartment.final_lecture -
          this.dataItemCompartment.inicial_lecture;
        numb = numb.toFixed(2);
        this.dataItemCompartment.partial_volumen = numb;
        this.sumaTotalE();
      }
    },
    volParcialRemE() {
      if (
        !isNullBlankUndefined(this.dataItemCompartment.remainder_final_lecture) &&
        Number.isInteger(Number(this.dataItemCompartment.remainder_inicial_lecture))
      ) {
        let numb =
          this.dataItemCompartment.remainder_final_lecture -
          this.dataItemCompartment.remainder_inicial_lecture;
        numb = numb.toFixed(2);
        this.dataItemCompartment.remainder_partial_volumen = numb;
        this.sumaTotalE();
      }
    },
    sumaTotalE() {
      if (
        !isNullBlankUndefined(this.dataItemCompartment.partial_volumen) &&
        !isNullBlankUndefined(
          this.dataItemCompartment.remainder_partial_volumen
        )
      ) {
        var numb =
          parseFloat(this.dataItemCompartment.partial_volumen) +
          parseFloat(this.dataItemCompartment.remainder_partial_volumen);
        numb = numb.toFixed(2);
        this.dataItemCompartment.total_volumen = numb;
      }
    },
    getcapacidad() {
      var aux =
        this.dataItemCompartment.compartS.cistern_compartiment.gallonage;
      if (this.dataItemDraff.get_vol_charged < aux) {
        this.dataItemCompartment.final_lecture =
          this.dataItemDraff.get_vol_charged;
      } else {
        this.dataItemCompartment.final_lecture = aux;
      }
      this.volParcialE();
      this.volParcialRemE()
    },
    cancelCreated() {
      this.dialogAddBoleta = false;
      this.$nextTick(() => {
        this.dataItem = Object.assign({}, this.dataItemDefault);
        this.dataItemDraff = Object.assign({}, this.dataItemDefaultDraff);
        if (
          this.$refs.formNewBolet !== null &&
          this.$refs.formNewBolet !== undefined
        )
          this.$refs.formNewBolet.reset();
      });
    },
    cancelNewComparment() {
      this.menuTimeFinal = false;
      this.dialogNewCompartment = false;
      this.$nextTick(() => {
        this.dataItemCompartment = Object.assign(
          {},
          this.dataItemCompartmentDefault
        );
        if (
          this.$refs.formNewCompartment !== null &&
          this.$refs.formNewCompartment !== undefined
        )
          this.$refs.formNewCompartment.reset();
      });
    },
    getPointReception: async function () {
      let dia = new Date();
      let hora = dia.getHours();
      let min = dia.getMinutes();
      this.dataItemCompartment.start_time = hora + ":" + min;
      const response = await ReceiptRepository.getPuntoR(this.dataItemDraff.operation);
      this.puntoRC = response.data;
      if (this.puntoRC.length===1){
        this.dataItemCompartment.reception_point = this.puntoRC[0].pk
      }
    },
    cancelUpdated() {
      if (this.modoEdit) {
        this.getData();
      }
      this.dialogEditBolet = false;
    },
    cancelUpdatedVolume() {
      this.dialogEditVolume = false;
    },
    editItemContainer(data) {
      this.dataItemCompartment = Object.assign({}, data);
      this.dataItemCompartment.inicial_lecture = 0;
      this.dataItemCompartment.remainder_inicial_lecture = 0;
      this.dialogEditVolume = true;
    },
    deleteItemContainer: async function () {
      try {
        await ReceiptRepository.eliminarCompartimento(
          this.dataItemCompartment.pk
        );
        ReceiptRepository.getCompartments(this.selected_id_bolet).then(
          (response) => {
            this.arrayCompartments = response.data;
          }
        );
        this.$emit("NotificationSuccess", "");
      } catch {
        this.$emit("NotificationError", "");
      }
    },
    deleteItemContainerSelect(data) {
      this.dataItemCompartment = Object.assign({}, data);
      this.dialogCofirmdelete = true;
    },
    editVolumeClick: async function () {
      try {
        let volumenEnviado = [
          {
            pk: this.dataItemCompartment.pk,
            inicial_lecture: this.dataItemCompartment.inicial_lecture,
            final_lecture: this.dataItemCompartment.final_lecture,
            partial_volumen: this.dataItemCompartment.partial_volumen,
            remainder_inicial_lecture:
            this.dataItemCompartment.remainder_inicial_lecture,
            remainder_final_lecture:
            this.dataItemCompartment.remainder_final_lecture,
            remainder_partial_volumen:
            this.dataItemCompartment.remainder_partial_volumen,
            total_volumen: this.dataItemCompartment.total_volumen,
          },
        ];
        await ReceiptRepository.editVol(volumenEnviado);
        this.dialogEditVolume = false;
        ReceiptRepository.getCompartments(this.selected_id_bolet).then(
          (response) => {
            this.arrayCompartments = response.data;
          }
        );
        this.$emit("NotificationSuccess", "");
      } catch {
        this.$emit("NotificationError", "");
      }
    },
    showErrorsAysncHttp(error) {
      try {
        if (
          !isNullBlankUndefined(error.response.data) &&
          !isNullBlankUndefined(error.response.data.message)
        ) {
          this.$emit("NotificationError", error.response.data.message);
          return;
        }
        if (
          !isNullBlankUndefined(error.response.data) &&
          !isNullBlankUndefined(error.response.data.error) &&
          !isNullBlankUndefined(error.response.data.message)
        ) {
          this.$emit("NotificationError", error.response.data.error.message);
        }
      } catch {
        this.$emit("NotificationError", "");
      }
    },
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
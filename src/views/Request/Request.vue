<template>
  <div>
    <table-view-layout
        v-if="tabValueFilter!==null"
        ref="tableRequest"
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
        :title-page="'SOLICITUDES DE COTIZACIÓN'"
        :item-key-table="'id'"
        :tab-value-filter-prop="tabValueFilter"
        :tabs-filter-list="tabsFilterList"
        :btns-right="btnsRight"
        @pageSizeChange="methodPageSize"
    />

    <modal-action-image
      :dialog="dialogExtendExpiration"
      :title-modal="'AMPLIAR FECHA DE FINALIZACIÓN'"
      :subtitle-modal="subtitleModalExtend"
      :icon-modal="'mdi-checkbox-marked'"
      :text-field="textFieldExtend"
      :text-action="'Ampliar'"
      :show-actions=true
      @cancel="
        dialogExtendExpiration = false;
        textFieldExtend.value = '';
      "
      @submit="extendDocumentRequest"
    />

    <v-dialog v-model="dialogAddCompany" max-width="700">
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>AGREGAR EMPRESAS</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closeDialogCompany()">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-subtitle class="mt-5 mx-12">Datos de la empresa</v-card-subtitle>
        <v-form ref="formCompany" v-model="validCompany" lazy-validation @submit.prevent>
          <v-row class="mx-12">
            <v-text-field
                maxlength="100"
                v-model="dataItemCompany.party.name"
                required="true"
                :rules="rule.field"
                dense
                label="NOMBRE"
                class="mx-3"
                outlined
            />
            <v-select
                v-model="dataItemCompany.company_identifier.identifier"
                :items="identifierList"
                item-text="code"
                item-value="id"
                required="true"
                return-object
                :rules="rule.field"
                label="DOCUMENTO DE IDENTIFICACIÓN"
                class="mx-3"
                dense
                outlined
            />
            <v-text-field
                v-model="dataItemCompany.company_identifier.identifier_number"
                :rules="returnRule"
                required="true"
                label="NÚMERO DE DOCUMENTO"
                class="mx-3"
                dense
                outlined
            />
            <v-text-field
                v-model="dataItemCompany.business_name"
                required="false"
                label="RAZÓN SOCIAL"
                class="mx-3"
                dense
                outlined
            />
            <v-text-field
                v-model="dataItemCompany.business_sector"
                required="false"
                label="SECTOR COMERCIAL"
                class="mx-3"
                dense
                outlined
            />
          </v-row>
        </v-form>
        <v-card-actions>
          <v-spacer />
          <v-btn @click="saveCompany()" :loading="loadingBtn" :disabled="!validCompany" color="primary">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialogAddChargeEmployee"
        max-width="500px"
    >
      <v-card>
        <v-card-title>
          EMPLEADO ASIGNADO
        </v-card-title>
        <v-card-text>
          <v-combobox
              v-model="dataItem.in_charge_employee"
              label="EMPLEADO ASIGNADO"
              :items="listEmployee"
              item-value="pk"
              return-object
              item-text="name"
              outlined
              class="mx-3"
              dense
          />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="dialogAddChargeEmployee = false;"
          >
            CANCELAR
          </v-btn>
          <v-btn
              color="primary"
              text
              :disabled="dataItem.in_charge_employee===null
              || dataItem.in_charge_employee===undefined"
              @click="saveChargeEmployee()"
              :loading="loadingBtn"
          >
            ASIGNAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialogAddComment"
        max-width="500px"
    >
      <v-card>
        <v-card-title>
          CONFIRMAR ACCION
        </v-card-title>
        <v-card-subtitle>
          {{actionQuotation}}
        </v-card-subtitle>
        <v-card-text>
            <v-textarea
                label="COMENTARIO (OPCIONAL)"
                v-model="commentQuotation"
                outlined
                height="8"
            />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="dialogAddComment = false; commentQuotation = ''"
          >
            CANCELAR
          </v-btn>
          <v-btn
              v-if="actionQuotation==='APROBAR ENVIO'"
              color="primary"
              text
              @click="sendDocumentToAttend()"
              :loading="loadingBtn"
          >
            CONTINUAR
          </v-btn>
          <v-btn
              v-if="actionQuotation==='RECHAZAR ENVIO'"
              color="primary"
              text
              @click="rejectedDocument()"
              :loading="loadingBtn"
          >
            CONTINUAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialogCloseRequest"
        max-width="500px"
    >
      <v-card>
        <v-card-title>
          CERRAR SOLICITUD DE COTIZACIÓN
        </v-card-title>
        <!--v-card-subtitle>
          {{actionQuotation}}
        </v-card-subtitle-->
        <v-card-text>
            <v-combobox
                v-model="dataItem.closure_type"
                label="SELECCIONE CIERRE DE SOLICITUD"
                outlined
                :items="listClosureType"
                return-object
                required="true"
                item-text="name"
                item-value="pk"
                :disabled="actionQuotation === 'VER'"
                dense
            />
            <v-textarea
                label="COMENTARIO (OPCIONAL)"
                v-model="commentQuotation"
                :disabled="actionQuotation === 'VER'"
                outlined
                height="8"
            />
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="dialogCloseRequest = false; commentQuotation = ''"
          >
            CANCELAR
          </v-btn>
          <v-btn
              v-if="actionQuotation==='CERRAR SOLICITUD'"
              color="primary"
              text
              @click="closeDocumentRequest()"
              :loading="loadingBtn"
          >
            CONTINUAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>

    <v-dialog
        v-model="dialogAddRequeriment"
        max-width="1000px"
        persistent
    >
      <v-card>
        <v-card-title>
          <span class="text-h5">PRODUCTO/REQUERIMIENTO</span>
        </v-card-title>
        <v-card-text>
          <v-form
              ref="formNewRegisterRequirement"
              v-model="validFormNewRegisterRequirement"
              lazy-validation
              @submit.prevent
          >
					<v-row>
						<v-col cols="12" md="6" lg="6">
            <v-select
                  v-model="dataItemRequirement.product"
                  label="PRODUCTO"
                  :items="filterProduct"
                  item-text="name"
                  :disabled="actionQuotation === 'VER'"
                  :rules="rule.field"
                  return-object
                  item-value="pk"
                  outlined
                  class="mx-3"
                  dense
              />
            <v-text-field
                label="PLAZO DEL SERVICIO (MESES)"
                v-model="dataItemRequirement.service_term"
                outlined
                class="mx-3"
                disabled
                :rules="rule.field"
                dense
                type="number"
            />
            <v-text-field
                v-model="dataItemRequirement.monthly_quantity_format"
                label="VOLUMEN MENSUAL (gal)"
                outlined
                :disabled="actionQuotation === 'VER'"
                :rules="rule.field"
                v-mask="currencyMask"
                class="mx-3"
                dense
                @input="getVolumeTotal"
            />
            <v-text-field
                label="VOLUMEN TOTAL (gal)"
                v-model="dataItemRequirement.total_format"
                outlined
                class="mx-3"
                :rules="rule.field"
                :disabled="actionQuotation === 'VER'"
                dense
            />
  
            <v-combobox
                v-model="dataItemRequirement.plant"
                label="PLANTA"
                ref="plantaRef"
                outlined
                :items="listOriginPlant"
                class="mx-3"
                return-object
                multiple
                item-text="name"
                item-value="pk"
                :rules="rule.select"
                :disabled="actionQuotation === 'VER'"
                dense
                @change="clearMainPlant();"
            />
            </v-col>
						<v-col cols="12" md="6" lg="6">
                          <v-select
                              v-model="dataItemRequirement.methodology"
                              label="METODO FISCALIZADOR"
                              :items="listMethodology"
                              item-value="pk"
                              item-text="name"
                              :rules="rule.nullable"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          />
                          <!--v-select
                              v-model="dataItemRequirement.variation_limit"
                              label="LIMITE PERMISIBLE (%)"
                              :items="['0.0000','0.1000','0.2000','0.3000','0.4000','0.5000']"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          /-->
                          <v-row class="mx-3 mt-0 no-gutters">
                            <v-col cols="7">
                              <v-text-field
                              v-if="specificLimit === true"
                              v-model="dataItemRequirement.variation_limit"
                              label="LIMITE PERMISIBLE (%)"
                              v-mask="'0.####'"
                              outlined
                              :rules="rule.field"
                              :disabled="actionQuotation === 'VER'"
                              dense
                              type="number"
                              />
                              <v-select
                                v-if="specificLimit === false"
                                v-model="dataItemRequirement.variation_limit"
                                label="LIMITE PERMISIBLE (%)"
                                :items="listLimitPermisible"
                                item-value="pk"
                                item-text="name"
                                outlined
                                :rules="rule.nullable"
                                :disabled="actionQuotation === 'VER'"
                                dense
                              />
                            
                            </v-col>
                            <v-col cols="5">
                              <v-checkbox
                              v-if="actionQuotation !== 'VER'"
                              class="mt-0 mx-3"
                              v-model="specificLimit"
                              label="ESPECIFICAR"
                              />     
                            </v-col>
                          </v-row>

                          <v-select
                              v-model="dataItemRequirement.discharging_mode"
                              label="FORMA DE DESCARGA"
                              :items="['CAIDA LIBRE', 'BOMBA', 'POR DEFINIR']"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                              :rules="rule.field"
                          />
                          <!--v-row class="mx-3 d-flex flex-row-reverse">
                            <v-radio-group v-model="dataItemRequirement.radioGroup" row>
                              <v-radio
                                  value="customer"
                                  class="mx-3"
                                  label="VOLUMEN A 60"
                                  color="primary"
                              />
                              <v-radio
                                  value="carrier"
                                  class="mx-3"
                                  label="VOLUMEN A OBSERVADA"
                                  color="primary"
                                  hide-details
                              />
                            </v-radio-group>
                          </v-row-->   

            <v-select
                v-model="dataItemRequirement.vol_type"
                label="CONTROL VOLUMETRICO"
                :items="['OBS','60°', 'POR DEFINIR']"
                outlined
                :disabled="actionQuotation === 'VER'"
                class="mx-3"
                dense
                :rules="rule.field"
            />
            <v-combobox
                v-if="dataItemRequirement.plant!==undefined
                 &&dataItemRequirement.plant.length>0"
                v-model="dataItemRequirement.plant_main"
                label="PLANTA PRINCIPAL"
                outlined
                :items="dataItemRequirement.plant"
                class="mx-3"
                return-object
                item-text="name"
                item-value="pk"
                :disabled="actionQuotation === 'VER'"
                dense
                :rules="rule.field"
            />
            <!--v-combobox
                v-if="dataItemRequirement.plant!==undefined
                 &&dataItemRequirement.plant.length>0"
                v-model="dataItemRequirement.plant_main"
                label="PLANTA PRINCIPAL"
                outlined
                :items="dataItemRequirement.plant"
                class="mx-3"
                return-object
                item-text="name"
                item-value="pk"
                :disabled="actionQuotation === 'VER'"
                dense
                @change="
                //if(dataItemRequirement.plant_main == null || dataItemRequirement.plant_main == ''){
                //  objIndex = dataItemRequirement.plants_requirement.findIndex(
                //    (obj => obj.pk == dataItemRequirement.plant_main.pk));
                //  dataItemRequirement.plants_requirement[objIndex].main_plant = true;
                //}

                //filterProductMethod(); 
                //dataItemRequirement.product = null;"
            /-->
            <!--v-text-field
                label="VARIACIÓN"
                v-model="dataItemRequirement.variation_limit"
                outlined
                type="number"
                class="mx-3"
                :rules="rule"
                dense
            /-->

            <!--v-row>
                <v-switch
                    v-model="dataItemRequirement.main_plant"
                    label="ES PLANTA PRINCIPAL?"
                    outlined
                    :disabled="dataItemRequirement.product===null
                    ||dataItemRequirement.product===undefined
                    ||checkMainPlant()||actionQuotation === 'VER'"
                    class="mx-3"
                    dense
                />
            </v-row-->
          </v-col>
        </v-row>      
        </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer />
          <v-btn
              text
              @click="closeDialogRequirement()"
          >
            CANCELAR
          </v-btn>
          <v-btn
              color="primary"
              text
              :disabled="(!validFormNewRegisterRequirement) || (dataItemRequirement.plant_main == undefined)"
              @click="saveRequirement()"
          >
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAddFreight" max-width="900" persistent>
      <v-card overflow-x: hidden>
        <v-toolbar dark color="primary">
          <v-toolbar-title v-if="actionQuotation === 'REGISTRO DE FLETE'">REGISTRO DE FLETE</v-toolbar-title>
          <v-toolbar-title v-if="actionQuotation === 'MODIFICAR FLETE'">EDICIÓN DE FLETE</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="closeAddFreight()" :disabled="loadingData">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-alert
            text
            outlined
            color="deep-orange"
            icon="mdi-information"
            transition="scale-transition"
            v-if="actionQuotation === 'REGISTRO DE FLETE'"
        >
          <span> Flete válido por 30 días </span>
        </v-alert>
        <!--v-file-input
          v-if="commercialTerm.length === 0"
          label="SUBIR ARCHIVO"
          outlined
          hide-details
          dense
          chips
          multiple
          v-model="commercialTerm"
        >
          <template v-slot:selection="{  index, text }">
            <v-chip small color="primary" close @click:close="removeCommercialTerm(index)">
              {{ text }}
            </v-chip>
          </template>
        </v-file-input>
        <v-chip
          v-else
          label
          v-model="commercialTerm"
          v-for="(file, index) in commercialTerm"
          :key="index"
          class="mb-3 mx-1"
          dark
          color="primary"
          close
          close-icon="mdi-delete"
          @click="seeFileCommercial(file)"
          @click:close="
            dialogDeleteDoc = true;
            key = file.id;
          "
          >
            <v-icon left>
              mdi-file-document
            </v-icon>
          </v-chip-->

        <v-row 
          class="mx-3"
          v-if="actionQuotation === 'REGISTRO DE FLETE'"
          >
            <v-file-input
                v-model="commercialTermFile"
                label="CONDICIONES COMERCIALES"
                multiple
                dense
                prepend-icon="mdi-paperclip"
            >
              <!--template v-slot:selection="{ index, text }">
                <v-chip
                    small
                    label
                    color="primary"
                    close
                >
                  {{ text }}
                </v-chip>
              </template-->
            </v-file-input>
            <v-btn
                v-if="commercialTermFile.length > 0"
                color="primary"
                class="mx-2"
                @click="saveUploadedCommercialFiles"
                dark
                :loading="loadingDataFreight"
            >
              GUARDAR
            </v-btn>
          </v-row>
          <v-row class="mx-3 pl-5 mb-5">
            <v-chip-group column>
              <v-chip
                  v-for="(fileItem,index) in commercialTerm"
                  :key="fileItem + 'fi' + index"
                  small
                  label
                  dark
                  color="primary"
                  close
                  @click="seeFileCommercial(fileItem)"
                  @click:close="deleteChipFile(fileItem, 'commercial_term'); commercialTerm.splice(index,1); logSelect()"
              >
                {{fileItem.file_path.substring(fileItem.file_path.lastIndexOf('/')+1)}}
              </v-chip>
            </v-chip-group>
          </v-row>
          <!-- data viene de linea 609 comercuialTerm para poder usarlo como v-model fileItem.text... -->
          <!-- :disabled="commercialTermFile.length > 0 || commercialTerm.length > 0" -->
          <label class="mx-4 pl-3">INGRESE CONDICIONALES COMERCIALES</label>
          <v-row class="mx-4 mt-2" >
            <v-textarea
              label="DIGITE CONDICIONES COMERCIALES"
              v-model="dataItem.commercial_conditions_text"
              class="mx-3 mb-0"
              auto-grow
              rows="2"
              outlined
              clearable
              clear-icon="mdi-close-circle"
            />
          </v-row>
          <v-row class="mx-6 my-0 mb-6">
            <!-- <v-btn
              @click="checkValue(0,0,null,true)"
              color="primary"
            >
              <v-icon>
              mdi-pencil
              </v-icon>
            </v-btn> -->
            <v-btn
              color="primary"
              class="mx-2"
              @click="saveTextCommercialTerm(dataItem.id, dataItem.commercial_conditions_text)"
              dark
              :loading="loadingDataFreight"
            >
              GUARDAR CONDICIONES
            </v-btn>
          </v-row>


        <v-data-table
            :key="keyDATA"
            :loading="loadingDataFreight"
            :headers="headersFreight"
            :items="dataTableFreight"
            :items-per-page="10"
            :item-key="'id'"
            :show-expand="actionQuotation === 'MODIFICAR FLETE'"
            class="elevation-0 mx-3 mt-2"
            >
            <template v-slot:[`item.freight`]="{ item }">
              <v-edit-dialog
                  v-model="miniDialogFreightComercial"
                  :return-value.sync="item.freight"
                  @save="saveFreight(item)"
                  @close="miniDialogFreightComercial=false"
                  :save-text="'GUARDAR'"
                  :cancel-text="'CANCELAR'"
                  large
              >
                <span class="primary--text"  v-if="item.freight_format!==null&&item.freight_format!==undefined">
                    {{applyFormatNumber(item.freight_format)}}
                </span>
                <span class="primary--text" v-else>Click para editar</span>
                <template v-slot:input>
                  <v-text-field
                      v-model="item.freight"
                      placeholder="Flete Comercial"
                      label="Editar"
                      type="number"
                      single-line
                  />
                  <v-textarea
                      v-if="actionQuotation === 'MODIFICAR FLETE'"
                      v-model="item.freight_comment"
                      label="MOTIVO DE REAJUSTE"
                      outlined
                      :rules="rule.field"
                      rows="2"
                      clearable
                  />
                </template>
              </v-edit-dialog>
            </template>
            <template v-slot:[`item.suggested_freight`]="{ item }">
            <v-edit-dialog
                v-model="miniDialogFreightSuggested"
                :return-value.sync="item.suggested_freight"
                @save="saveFreightSuggested(item)"
                @close="miniDialogFreightSuggested=false"
                :save-text="'GUARDAR'"
                :cancel-text="'CANCELAR'"
                large
            >
              <span class="primary--text"  v-if="item.suggested_freight_format!==null&&item.suggested_freight_format!==undefined">
                  {{applyFormatNumber(item.suggested_freight_format)}}
              </span>
              <span class="primary--text" v-else>Click para editar</span>
              <template v-slot:input>
                <v-text-field
                    v-model="item.suggested_freight"
                    placeholder="Flete Obtenido"
                    label="Editar"
                    type="number"
                    single-line
                />
              </template>
            </v-edit-dialog>
          </template>
          <template v-slot:item.main_plant="{ item }">
            <span v-if="item.main_plant">PRINCIPAL</span>
            <span v-else>SECUNDARIA</span>
          </template>

          <template v-slot:expanded-item="{ headers, item }">
            <td :colspan="headers.length">
              <v-data-table
                class="sub-table elevation-0"
                :headers="subHeadersFreightHistory"
                :items="item.freight_history"
                item-key="id"
                hide-default-footer
              >
              <template v-slot:item.created="{ item }">
                  <!--span>{{item.created}}</span-->
                  <span>{{item.created.substring(0,10) + ' ' + item.created.substring(11,19)}}</span>
              </template>
              <template v-slot:item.freight="{ item }">
                  <span>{{item.freight}}</span>
              </template>
              <template v-slot:item.suggested_freight="{ item }">
                  <span>{{item.suggested_freight}}</span>
              </template>
              <template v-slot:item.freight_comment="{ item }">
                  <span>{{item.freight_comment}}</span>
              </template>
              </v-data-table>
            </td>
          </template>


        </v-data-table>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogDelete" max-width="500px">
      <v-card>
        <v-card-title class="text-h5">¿ESTÁ SEGURO QUE QUIERE ELIMINAR ESTE REGISTRO?</v-card-title>
        <v-card-actions>
          <v-spacer/>
          <v-btn text @click="dialogDelete = false">CANCELAR</v-btn>
          <v-btn color="primary" text @click="deleteItemConfirmRequirement()">SI</v-btn>
          <v-spacer/>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogConfirmSend" max-width="500px">
      <v-card>
        <v-card-title class="text-h6">¿ESTÁ SEGURO QUE DESEA ENVIAR LA<br/>SOLICITUD A REVISIÓN?</v-card-title>
        <v-card-actions>
          <v-spacer/>
          <v-btn text @click="dialogConfirmSend = false">CANCELAR</v-btn>
          <v-btn color="primary" text @click="sendDocument(2); dialogConfirmSend = false">SI</v-btn>
          <v-spacer/>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogAdd" max-width="1200" persistent scrollable>
      <v-card overflow-x: hidden>
        <v-toolbar dark color="primary">
          <v-toolbar-title> {{ formTitle }} </v-toolbar-title>
          <v-spacer></v-spacer>
          <v-btn icon dark @click="cancelCreated()" :disabled="loadingBtn||loadingData">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text class="pt-5">
          <v-form
              ref="formNewRegisterRequest"
              v-model="validFormNewRegisterRequest"
              lazy-validation
              @submit.prevent
          >
            <span v-if="
              dataItem.in_charge_employee!==null
              && dataItem.in_charge_employee!==undefined"
            >
              EMPLEADO ASIGNADO
            </span>
            <v-row class="mt-2" v-if="dataItem.in_charge_employee!==null && dataItem.in_charge_employee!==undefined">
              <v-select
                  v-model="dataItem.in_charge_employee"
                  label="EMPLEADO ASIGNADO"
                  :items="listEmployee"
                  item-value="pk"
                  return-object
                  item-text="name"
                  outlined
                  :disabled="dataItem.receiver_employee!==null && dataItem.receiver_employee!==undefined
                  && dataItem.receiver_employee.pk !== employeeCurrent"
                  class="mx-3"
                  dense
              />
            </v-row>

            <v-expansion-panels
                v-model="panel"
                multiple
            >
              <v-expansion-panel>
                <v-expansion-panel-header>DATOS DE LA SOLICITUD</v-expansion-panel-header>
                <v-expansion-panel-content>
                  <v-row class="mt-2">
                    <v-select
                        v-model="dataItem.necessity"
                        label="NECESIDAD"
                        :items="['INDAGACION DE MERCADO',
                  'INDAGACION UNICO PROVEEDOR', 'EMERGENCIA']"
                        outlined
                        :disabled="actionQuotation === 'VER'"
                        class="mx-3"
                        dense
                    />
                  </v-row>
                  <v-row>
                    <v-menu
                        ref="menuRequired"
                        v-model="menuRequired"
                        :close-on-content-click="false"
                        transition="scale-transition *"
                        offset-y
                        min-width="auto"
                    >
                      <template v-slot:activator="{ on }">
                        <v-text-field
                            v-model="dataItem.required_date"
                            label="FECHA REQUERIDA"
                            v-on="on"
                            dense
                            readonly
                            :disabled="actionQuotation === 'VER'"
                            class="mx-3"
                            outlined
                        />
                      </template>
                      <v-date-picker
                          v-model="dataItem.required_date"
                          no-title
                          :disabled="actionQuotation === 'VER'"
                          :min="dataItem.generation_date"
                          color="primary"
                      >
                        <v-spacer />
                        <v-btn v-if="actionQuotation !== 'VER'" text @click="menuRequired = false"> Cancelar </v-btn>
                        <v-btn v-if="actionQuotation !== 'VER'" text @click="menuRequired = false; calculeStimated()"> OK </v-btn>
                      </v-date-picker>
                    </v-menu>
                    <v-text-field
                        v-model="dataItem.stimated_date"
                        label="FECHA ESTIMADA DE ENTREGA"
                        outlined
                        :disabled="actionQuotation === 'VER'"
                        :min="dataItem.generation_date"
                        class="mx-3"
                        dense
                    />
                    <v-text-field
                        v-if="dataItem.state!=='draft'"
                        v-model="dataItem.generation_date_format"
                        label="FECHA DE GENERACION"
                        disabled
                        outlined
                        class="mx-3"
                        dense
                    />
                  </v-row>
                  <v-row>
                    <v-text-field
                        v-model="dataItem.updated_by"
                        label="EDITADO POR"
                        class="mx-3"
                        disabled
                        dense
                        outlined
                        readonly
                    />
                    <v-text-field
                        v-model="dataItem.updated"
                        label="HORA Y FECHA DE ÚLTIMA MODIFICACIÓN"
                        class="mx-3"
                        disabled
                        dense
                        outlined
                        readonly
                    />
                  </v-row>
                </v-expansion-panel-content>
              </v-expansion-panel>
              <v-expansion-panel>
                <v-expansion-panel-header>INFORMACION DEL SERVICIO</v-expansion-panel-header>
                <v-expansion-panel-content>
                  <v-row class="mt-2">
                    <v-combobox
                        v-model="dataItem.customer"
                        label="EMPRESA SOLICITANTE"
                        :items="companiesList"
                        item-value="pk"
                        item-text="name"
                        outlined
                        :disabled="actionQuotation === 'VER'"
                        class="mx-3"
                        dense
                    />
                    <v-btn v-if="actionQuotation !== 'VER'" dark @click="openDialogCompany">AGREGAR EMPRESA</v-btn>
                  </v-row>
                  <v-row>
                    <v-menu
                        ref="menuDelivery"
                        v-model="menuDelivery"
                        :close-on-content-click="false"
                        transition="scale-transition *"
                        offset-y
                        min-width="auto"
                    >
                      <template v-slot:activator="{ on }">
                        <v-text-field
                            v-model="dataItem.service_delivery"
                            label="INICIO ESTIMADO DEL SERVICIO"
                            v-on="on"
                            dense
                            class="mx-3"
                            outlined
                            readonly
                            :disabled="actionQuotation === 'VER'"
                        />
                      </template>
                      <v-date-picker
                          v-model="dataItem.service_delivery"
                          no-title
                          :disabled="actionQuotation === 'VER'"
                          color="primary"
                      >
                        <v-spacer />
                        <v-btn v-if="actionQuotation !== 'VER'" text @click="menuDelivery = false"> Cancelar </v-btn>
                        <v-btn v-if="actionQuotation !== 'VER'" text @click="menuDelivery = false;"> OK </v-btn>
                      </v-date-picker>
                    </v-menu>
                    <v-text-field
                        v-model="dataItem.service_term"
                        label="PLAZO DEL SERVICIO (MESES)"
                        type="number"
                        outlined
                        :disabled="actionQuotation === 'VER'"
                        class="mx-3"
                        dense
                        @input="changeServiceTerm()"
                    />
                    <v-select
                        v-model="dataItem.money"
                        label="MONEDA A FACTURAR"
                        :items="['SOLES','USD']"
                        :disabled="actionQuotation === 'VER'"
                        outlined
                        class="mx-3"
                        dense
                    />
                  </v-row>
                </v-expansion-panel-content>
              </v-expansion-panel>

              <v-expansion-panel v-if="modeEdit || actionQuotation == 'VER'"  class="text-center">
                <v-expansion-panel-header>RESUMEN</v-expansion-panel-header>
                <v-expansion-panel-content>
                  <v-data-table
                    :headers="headersSummary"
                    :items="pointsRegister"
                    item-key="id"
                    class="elevation-1"
                    disable-pagination
                    show-expand
                  >
                    <template v-slot:expanded-item="{ headers, item }">
                      <td :colspan="headers.length">
                        <v-data-table
                          class="sub-table elevation-0"
                          :headers="subHeadersSummary"
                          :items="item.requirements"
                          item-key="id"
                          hide-default-footer
                          hide-default-header
                        >
                          <template v-slot:item.monthly_quantity="{ item }">
                            <span>VOLUMEN MENSUAL (gal): {{item.monthly_quantity}}</span>
                          </template>
                          <template v-slot:item.total="{ item }">
                            <span>VOLUMEN TOTAL (gal): {{item.total}}</span>
                          </template>
                        </v-data-table>
                      </td>
                    </template>
                  </v-data-table>
                </v-expansion-panel-content>
              </v-expansion-panel>

              <!--v-expansion-panel v-if="modeEdit && actionQuotation !== 'VER' && false"  class="text-center">
                <v-expansion-panel-header>RESUMEN</v-expansion-panel-header>
                <v-expansion-panel-content>
                    <v-data-table
                      :headers="headersRequirementsResumeHeader"
                      :items="resumeChargePoints"
                      dense
                      class="elevation-0"
                  >
                    <template v-slot:item.main_plant="{ item }">
                      <span v-if="item.main_plant">PRINCIPAL</span>
                      <span v-else>SECUNDARIA</span>
                    </template>
                    <template v-slot:item.monthly_quantity="{ item }">
                      {{ applyFormatNumber(item.monthly_quantity) }}
                    </template>
                    <template v-slot:item.total="{ item }">
                      {{ applyFormatNumber(item.total) }}
                    </template>
                    <template v-slot:item.freight="{ item }">
                      <span v-if="dataItem.money === 'USD'">$ {{ item.freight }}</span>
                      <span v-if="dataItem.money === 'SOLES'">S/ {{ item.freight }}</span>
                    </template>
                    <template v-slot:item.suggested_freight="{ item }">
                      <span v-if="dataItem.money === 'USD'">$ {{ item.suggested_freight }}</span>
                      <span v-if="dataItem.money === 'SOLES'">S/ {{ item.suggested_freight }}</span>
                    </template>
                  </v-data-table>
                </v-expansion-panel-content>
              </v-expansion-panel-->
    <v-expansion-panel v-if="modeEdit">
      <v-expansion-panel-header>PUNTOS DE ENTREGA</v-expansion-panel-header>
      <v-expansion-panel-content>
        <v-tabs
          v-model="tab"
          background-color="white"
          grow
        >
    <v-row>
      <v-tab
        v-for="(points,index) in pointsRegister"
                  :key="points + 'colsPointsRegister' + index"
      >
        PUNTO {{ index + 1 }}
        <v-btn
            v-if="actionQuotation !== 'VER'"
            class="mx-2"
            x-small
            color="primary"
            @click="deletePointRegister(index); logSelect()"
        >
          <v-icon
            primary
            small
          >
            mdi-close
          </v-icon>
        </v-btn>
      </v-tab>
        <v-btn 
          v-if="actionQuotation !== 'VER'"
          @click="addPointRegister" 
        >
          AGREGAR
        </v-btn>
      </v-row>
    </v-tabs>
    <v-tabs-items v-model="tab">
      <v-tab-item
        v-for="(points,index) in pointsRegister"
        :key="points + 'colsPointsRegister' + index"
      >

      <v-row class="mx-3">
                <v-spacer/>
                <!--v-btn
                    v-if="index !== 0 && actionQuotation !== 'VER'"
                    class="mx-2"
                    fab
                    dark
                    small
                    color="primary"
                    @click="deletePointRegister(index); logSelect()"
                >
                  <v-icon dark>
                    mdi-delete
                  </v-icon>
                </v-btn-->
              </v-row>
              <v-row class="mt-2">
                <v-tabs vertical>
                  <v-tab>
                    DATOS DEL PUNTO
                  </v-tab>
                  <v-tab>
                    ASPECTOS TÉCNICOS
                  </v-tab>
                  <v-tab-item>
                    <v-card overflow: hidden>
                      <v-card-text>
                        <v-row>
                          <v-text-field
                              v-model="points.reference"
                              label="PUNTO DE DESTINO"
                              outlined
                              class="mx-3"
                              :disabled="actionQuotation === 'VER'"
                              dense
                          />
                          <geolocation-field
                              :location="points.location.coordinates"
                              :label-geo="'UBICACION'"
                              :editable-geo="actionQuotation !== 'VER'"
                              @confirm="confirmOrigin"
                          />
                        </v-row>
                        <!--v-row>
                          <v-text-field
                              v-model="points.address"
                              label="DIRECCION DE ENTREGA"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          />
                        </v-row-->
                        <v-row>
                          <v-combobox
                              v-model="points.zone"
                              label="ZONA"
                              :items="listZone"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              return-object
                              item-value="pk"
                              item-text="name"
                              class="mx-3"
                              dense
                              @change="getDataDepartments(points.zone);
                              points.department = null;
                              points.province = null;
                              points.district = null;
                              logSelect()"
                          />
                          <v-combobox
                              v-model="points.department"
                              :items="listDepartments"
                              label="DEPARTAMENTO"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              return-object
                              item-value="pk"
                              item-text="name"
                              class="mx-3"
                              dense
                              @change="getDataProvince(points.department);
                              points.province = null;
                              points.district = null;
                              logSelect()"
                          />
                        </v-row>
                        <v-row>
                          <v-combobox
                              v-model="points.province"
                              label="PROVINCIA"
                              :items="listProvince"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              item-value="pk"
                              item-text="name"
                              dense
                              return-object
                              @change="getDataDistrict(points.province, points.department); points.district = null; logSelect()"
                          />
                          <v-combobox
                              v-model="points.district"
                              label="DISTRITO"
                              :items="listDistrict"
                              item-value="pk"
                              item-text="name"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        <v-row>
                          <v-text-field
                              v-model="points.register_hydrocarbon"
                              label="N° REGISTRO HIDROCARBURO"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          />
                          <!--v-select
                              v-model="points.vol_type"
                              label="CONTROL VOLUMETRICO"
                              :items="['OBS','60°']"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          /-->
                          <!--v-select
                              v-model="points.methodology"
                              label="METODO FISCALIZADOR"
                              :items="listMethodology"
                              item-value="pk"
                              item-text="name"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          /-->
                          <!--v-select
                              v-model="points.variation_limit"
                              label="LIMITE PERMISIBLE (%)"
                              :items="['0.0000','0.1000','0.2000','0.3000','0.4000','0.5000']"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          /-->
                          <!--v-select
                              v-model="points.discharging_mode"
                              label="FORMA DE DESCARGA"
                              :items="['CAIDA LIBRE', 'BOMBA']"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          /-->
                          <v-text-field
                              v-model="points.additional_specification"
                              label="OTRAS ESPECIFICACIONES"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        <v-data-table
                            :headers="headersRequirements"
                            :items="points.requirements"
                            show-expand
                            dense
                            class="elevation-0"
                        >
                          <template v-slot:top>
                            <v-toolbar v-if="actionQuotation!=='VER'" flat>
                              <v-spacer />
                              <v-btn
                                  color="primary"
                                  dark
                                  class="mb-2"
                                  @click="openDialogRequirement(index)"
                              >
                                AGREGAR REQUERIMIENTO
                              </v-btn>
                            </v-toolbar>
                          </template>
                          <template v-slot:item.actions="{ item }">
                            <v-icon
                                v-if="actionQuotation!=='VER'||
                                  (dataItem.state==='to_attend'
                                  &&((dataItem.in_charge_employee !== null && dataItem.in_charge_employee !== undefined
                                   && employeeCurrent === dataItem.in_charge_employee.pk)))
                                "
                                small
                                class="mr-2"
                                @click="editItemRequirement(item, index)"
                            >
                              mdi-pencil
                            </v-icon>
                            <v-icon
                                v-if="actionQuotation!=='VER'"
                                small
                                @click="deleteItemRequirement(item, index)"
                            >
                              mdi-delete
                            </v-icon>
                          </template>

                          <template v-slot:item.methodology="{ item }">
                            <span v-if="item.methodology === 'weight'">PESOS</span>
                            <span v-if="item.methodology === 'comptometer'">CONTÓMETRO</span>
                            <span v-if="item.methodology === 'measuring_tape'">WINCHA</span>
                            <span v-if="item.methodology === 'grounded_tank'">TANQUE A TIERRA</span>
                            <span v-if="item.methodology === null">POR DEFINIR</span>
                          </template>
                          
                          <template v-slot:item.variation_limit="{ item }">
                            <span v-if="item.variation_limit !== null">{{item.variation_limit}}</span>
                            <span v-if="item.variation_limit === null">POR DEFINIR</span>
                          </template>

                          <template v-slot:item.vol_type="{ item }">
                            <span v-if="item.vol_obs === true">OBS</span>
                            <span v-if="item.vol_60 === true">60°</span>
                            <span v-if="item.vol_60 === false && item.vol_obs === false">POR DEFINIR</span>
                          </template>

                          <template v-slot:item.freight="{ item }">
                            <span v-if="dataItem.money === 'USD'">$ {{ item.freight }}</span>
                            <span v-if="dataItem.money === 'SOLES'">S/ {{ item.freight }}</span>
                          </template>

                          <template v-slot:item.main_plant="{ item }">
                            <span v-if="item.main_plant">PRINCIPAL</span>
                            <span v-else>SECUNDARIA</span>
                          </template>
                          <template v-slot:item.monthly_quantity="{ item }">
                            {{ applyFormatNumber(item.monthly_quantity) }}
                          </template>
                          <template v-slot:item.total="{ item }">
                            {{ applyFormatNumber(item.total) }}
                          </template>
                          <template v-slot:item.freight="{ item }">
                            <span v-if="dataItem.money === 'USD'">$ {{ item.freight }}</span>
                            <span v-if="dataItem.money === 'SOLES'">S/ {{ item.freight }}</span>
                          </template>
                          <template v-slot:item.suggested_freight="{ item }">
                            <span v-if="dataItem.money === 'USD'">$ {{ item.suggested_freight }}</span>
                            <span v-if="dataItem.money === 'SOLES'">S/ {{ item.suggested_freight }}</span>
                          </template>
                          <template v-slot:expanded-item="{ headers, item }">
                          <td :colspan="headers.length">
                            <v-list-item v-for="(plant, i) in item.plants_requirement" :key="plant + i">
                              <v-list-item-content v-if="plant.plant !== null">
                                <!--v-list-item-title>{{plant.plant.name}}</v-list-item-title-->
                                <v-row >
                                  <v-col cols="3">
                                    <v-list-item-title>{{plant.plant.name}}</v-list-item-title>
                                    <v-list-item-subtitle v-if="plant.main_plant === true">
                                      <v-chip color='#ffad99'>PLANTA PRINCIPAL</v-chip>
                                    </v-list-item-subtitle>
                                    <v-list-item-subtitle v-if="plant.main_plant === false">
                                      <v-chip color='#ccffcc'>PLANTA SECUNDARIA</v-chip>
                                    </v-list-item-subtitle>
                                  </v-col>
                                  <v-spacer />
                              <v-col cols="3" v-if="viewFreightCommercial">
                                    <!--v-list-item-subtitle>
                                      <v-text>FLETE COMERCIAL</v-text>
                                    </v-list-item-subtitle-->
                                    <v-list-item>
                                      <v-list-item-content v-if="dataItem.money === 'USD'">FLETE COMERCIAL (SIN IGV): ${{applyFormatNumber(plant.freight)}}</v-list-item-content>
                                      <v-list-item-content v-if="dataItem.money === 'SOLES'">FLETE COMERCIAL (SIN IGV): S/{{applyFormatNumber(plant.freight)}}</v-list-item-content>
                                    </v-list-item>
                                  </v-col>
                                  <v-spacer />
                                  <v-col cols="3" v-if="viewFreightSuggested">
                                    <!--v-list-item-subtitle>
                                      <v-text>FLETE OBTENIDO</v-text>
                                    </v-list-item-subtitle-->
                                    <v-list-item>
                                      <v-list-item-content v-if="dataItem.money === 'USD'">FLETE OBTENIDO (SIN IGV): ${{applyFormatNumber(plant.suggested_freight)}}</v-list-item-content>
                                      <v-list-item-content v-if="dataItem.money === 'SOLES'">FLETE OBTENIDO (SIN IGV): S/{{applyFormatNumber(plant.suggested_freight)}}</v-list-item-content>
                                    </v-list-item>
                                  </v-col>

                                  <!--v-col cols="3">
                                  <v-list-item>
                                    <v-icon

                                        small
                                        class="mr-2"
                                        @click="editItemRequirementPlant(plant, i)"
                                    >
                                      mdi-pencil
                                    </v-icon>
                                    <v-icon
                                        small
                                        @click="deleteItemRequirementPlant(plant, i)"
                                    >
                                      mdi-delete
                                    </v-icon>
                                  </v-list-item>
                                  </v-col-->
                                </v-row>
                              <hr/>
                              <!--v-list-item-subtitle v-if="ballot.state === 'validated'">
                                <v-chip>ESTADO DE BOLETA: VALIDADA</v-chip>
                              </v-list-item-subtitle-->
                              </v-list-item-content>
                            </v-list-item>                            
                          </td>
                          </template>
                        </v-data-table>
                      </v-card-text>
                    </v-card>
                  </v-tab-item>
                  <span v-show="false">{{valueReload}}</span>
                  <v-tab-item>
                    <v-card flat>
                      <v-card-text>
                        TRACTO
                        <v-row>
                          <v-select
                              v-model="points.technical_requirements_tracto_select"
                              label="CONDICION ESPECIFICA"
                              outlined
                              :items="itemsYesNo"
                              :disabled="actionQuotation === 'VER'||points.technical_requirements_tracto.length>0"
                              class="mx-3"
                              dense
                              @change="logSelect()"
                          />
                        </v-row>
                        <v-row v-if="points.technical_requirements_tracto_select==='SI'&&actionQuotation !== 'VER'">
                          <v-file-input
                              v-model="points.technical_requirements_tracto_form"
                              label="ARCHIVO DE ESPECIFICACIONES"
                              multiple
                              dense
                              class="mx-3"
                              prepend-icon="mdi-paperclip"
                          >
                            <template v-slot:selection="{ index, text }">
                              <v-chip
                                  small
                                  label
                                  color="primary"
                                  close
                              >
                                {{ text }}
                              </v-chip>
                            </template>
                          </v-file-input>
                        </v-row>
                        <v-row v-if="points.technical_requirements_tracto_select==='SI'" class="mx-3">
                          <v-chip-group column>
                            <v-chip
                                v-for="(tracto_file,index) in points.technical_requirements_tracto"
                                :key="tracto_file + 'tf' + index"
                                small
                                label
                                dark
                                color="primary"
                                :close="actionQuotation !== 'VER'"
                                @click="seeFile(tracto_file)"
                                @click:close="deleteChipFile(tracto_file); points.technical_requirements_tracto.splice(index,1); logSelect()"
                            >
                              {{tracto_file.file.substring(tracto_file.file.lastIndexOf('/')+1)}}
                            </v-chip>
                          </v-chip-group>
                        </v-row>
                        CISTERNA
                        <v-row>
                          <v-select
                              v-model="points.capacity_range"
                              :items="itemsCapacity"
                              label="RANGO DE CAPACIDAD"
                              :disabled="actionQuotation === 'VER'"
                              outlined
                              class="mx-3"
                              dense
                              @change="returnRuleRange(points.capacity_range);
                              logSelect();"
                          />
                          <v-checkbox
                              v-if="points.capacity_range"
                              class="mt-0"
                              :disabled="actionQuotation === 'VER'"
                              v-model="points.optional_capacity_specfic"
                              label="ESPECIFICAR"
                              @change="logSelect"
                          />
                          <span v-show="false">{{valueReload}}</span>
                          <v-text-field
                              v-if="points.optional_capacity_specfic"
                              v-model="points.capacity"
                              :rules="ruleCapacity"
                              label="CAPACIDAD"
                              :disabled="actionQuotation === 'VER'"
                              outlined
                              type="number"
                              @input="logSelect();"
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        <v-row>
                          <v-text-field
                              v-model="points.number_compartments"
                              label="N° COMPARTIMENTOS"
                              outlined
                              :disabled="actionQuotation === 'VER'"
                              type="number"
                              min="1"
                              @change="logSelect()"
                              class="mx-3"
                              dense
                          />
                          <v-text-field
                            v-if="points.number_compartments > 1"
                            v-show="actionQuotation === 'REANUDAR' || 'AGREGAR'"
                            outlined
                            dense
                            :disabled="actionQuotation === 'VER'"
                            v-model="addCompartmentDetail"
                            class="mx-3"
                            label="INGRESE CAPACIDAD DE COMPARTIMENTOS"
                            clearable
                            @keyup.enter="addNewCompartmentDetail(addCompartmentDetail, points.id)"
                          />
                        </v-row>
                        <v-row v-if="points.number_compartments > 1" class="mx-1 mb-2">
                          DETALLE DE CAPACIDAD DE COMPARTIMENTOS
                          <v-col cols="12">
                          <v-card
                              elevation="1"
                              outlined
                              class="mb-4 pa-2"
                              :disabled="actionQuotation === 'VER'"
                            >
                            <!-- Permite visualizar los items de number_compartments_detail en chips y eliminarlos tmabién -->
                            <!-- Este campo al guardar se utiliza la función save -->
                            <v-chip
                              v-model="points.number_compartments_detail"
                              v-for="(item, index) in points.number_compartments_detail"
                              :key="index"
                              @change="logSelect()"
                              small
                              class="mx-1 my-2"
                              close
                              @click:close="points.number_compartments_detail.splice(index,1)"
                              color="primary"
                              >
                              {{`C${index + 1}. ${item} `}} <span class="mx-1"> (gls) </span>
                            </v-chip>
                            <!-- <v-chip
                              v-model="compartments_detail"
                              v-for="(item, index) in points.number_compartments_detail"
                              :key="index"
                              @change="logSelect(), addCompartmentDetail(item)"
                              small
                              class="mx-1 my-2"
                              close
                              @click:close="removeChips(index)"
                              color="primary"
                              >
                              {{`C${index + 1}. ${compartments_detail[index]} `}} <span class="mx-1"> (gls) </span>
                            </v-chip> -->
                          </v-card>
                          </v-col>
                        </v-row>
                        <v-row>
                          <v-select
                              v-model="points.age"
                              :items="unitYears"
                              label="AÑOS DE ANTIGÜEDAD DE LA UNIDAD"
                              :disabled="actionQuotation === 'VER'"
                              outlined
                              type="number"
                              class="mx-3"
                              dense
                          />
                          <v-select
                              v-model="points.epoxed"
                              :items="itemsYesNo"
                              label="EPOXICADO"
                              :disabled="actionQuotation === 'VER'"
                              outlined
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        CONDUCTOR
                        <v-row>
                          <v-select
                              v-model="points.technical_requirements_driver_select"
                              label="CONDICION ESPECIFICA"
                              :items="itemsYesNo"
                              :disabled="actionQuotation === 'VER'||points.technical_requirements_driver.length>0"
                              outlined
                              @change="logSelect()"
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        <v-row v-if="points.technical_requirements_driver_select==='SI'&&actionQuotation !== 'VER'">
                          <v-file-input
                              v-model="points.technical_requirements_driver_form"
                              label="ARCHIVO DE ESPECIFICACIONES"
                              multiple
                              dense
                              class="mx-3"
                              prepend-icon="mdi-paperclip"
                          >
                            <template v-slot:selection="{ text }">
                              <v-chip
                                  small
                                  label
                                  color="primary"
                                  close
                              >
                                {{ text }}
                              </v-chip>
                            </template>
                          </v-file-input>
                        </v-row>
                        <v-row v-if="points.technical_requirements_driver_select==='SI'" class="mx-3">
                          <v-chip-group column>
                            <v-chip
                                v-for="(driver_file,index) in points.technical_requirements_driver"
                                :key="driver_file + 'df' + index"
                                small
                                label
                                dark
                                color="primary"
                                :close="actionQuotation !== 'VER'"
                                @click="seeFile(driver_file)"
                                @click:close="deleteChipFile(driver_file); points.technical_requirements_driver.splice(index,1); logSelect()"
                            >
                              {{driver_file.file.substring(driver_file.file.lastIndexOf('/')+1)}}
                            </v-chip>
                          </v-chip-group>
                        </v-row>
                        CAMIONETA ESCOLTA
                        <v-row>
                          <v-select
                              v-model="points.technical_requirements_truck_select"
                              label="CONDICION ESPECIFICA"
                              :items="itemsYesNo"
                              :disabled="actionQuotation === 'VER'||points.technical_requirements_truck.length>0"
                              @change="logSelect()"
                              outlined
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        <v-row v-if="points.technical_requirements_truck_select==='SI'&&actionQuotation !== 'VER'">
                          <v-file-input
                              v-model="points.technical_requirements_truck_form"
                              label="ARCHIVO DE ESPECIFICACIONES"
                              multiple
                              dense
                              class="mx-3"
                              prepend-icon="mdi-paperclip"
                          >
                            <template v-slot:selection="{ index, text }">
                              <v-chip
                                  small
                                  label
                                  color="primary"
                                  close
                              >
                                {{ text }}
                              </v-chip>
                            </template>
                          </v-file-input>
                        </v-row>
                        <v-row v-if="points.technical_requirements_truck_select==='SI'" class="mx-3">
                          <v-chip-group column>
                            <v-chip
                                v-for="(truck_file,index) in points.technical_requirements_truck"
                                :key="truck_file + 'trf' + index"
                                small
                                label
                                dark
                                color="primary"
                                :close="actionQuotation !== 'VER'"
                                @click="seeFile(truck_file)"
                                @click:close="deleteChipFile(truck_file); points.technical_requirements_truck.splice(index,1); logSelect()"
                            >
                              {{truck_file.file.substring(truck_file.file.lastIndexOf('/')+1)}}
                            </v-chip>
                          </v-chip-group>
                        </v-row>
                        SUPERVISOR
                        <v-row>
                          <v-select
                              v-model="points.technical_requirements_supervisor_select"
                              label="CONDICION ESPECIFICA"
                              :items="itemsYesNo"
                              @change="logSelect()"
                              :disabled="actionQuotation === 'VER'||points.technical_requirements_supervisor.length>0"
                              outlined
                              class="mx-3"
                              dense
                          />
                        </v-row>
                        <v-row v-if="points.technical_requirements_supervisor_select==='SI'&&actionQuotation !== 'VER'">
                          <v-file-input
                              v-model="points.technical_requirements_supervisor_form"
                              label="ARCHIVO DE ESPECIFICACIONES"
                              multiple
                              dense
                              class="mx-3"
                              prepend-icon="mdi-paperclip"
                          >
                            <template v-slot:selection="{ index, text }">
                              <v-chip
                                  small
                                  label
                                  color="primary"
                                  close
                              >
                                {{ text }}
                              </v-chip>
                            </template>
                          </v-file-input>
                        </v-row>
                        <v-row v-if="points.technical_requirements_supervisor_select==='SI'" class="mx-3">
                          <v-chip-group column>
                            <v-chip
                                v-for="(supervisor_file,index) in points.technical_requirements_supervisor"
                                :key="supervisor_file + 'tf' + index"
                                small
                                label
                                dark
                                color="primary"
                                :close="actionQuotation !== 'VER'"
                                @click="seeFile(supervisor_file)"
                                @click:close="deleteChipFile(supervisor_file); points.technical_requirements_supervisor.splice(index,1); logSelect()"
                            >
                              {{supervisor_file.file.substring(supervisor_file.file.lastIndexOf('/')+1)}}
                            </v-chip>
                          </v-chip-group>
                        </v-row>
                      </v-card-text>
                    </v-card>
                  </v-tab-item>
                </v-tabs>
              </v-row>
      </v-tab-item>
    </v-tabs-items>
                </v-expansion-panel-content>
              </v-expansion-panel>
            </v-expansion-panels>

            <v-row class="mt-3 mx-3">
              <span 
              class="subheading" 
              v-if="actionQuotation === 'VER' && 
              (dataItem.state === 'to_confirm' || 
              dataItem.state === 'attended' || 
              dataItem.state === 'won' ||
              dataItem.state === 'lost')">CONDICIONES COMERCIALES</span>
            </v-row>
            <v-row 
            class="mb-3 mx-3" 
            v-if="actionQuotation === 'VER' && 
            (dataItem.state === 'to_confirm' || 
            dataItem.state === 'attended' || 
            dataItem.state === 'won' ||
            dataItem.state === 'lost')">
              <v-chip-group column>
                <v-chip
                    v-for="(fileItem,index) in commercialTerm"
                    :key="fileItem + 'fi' + index"
                    small
                    label
                    dark
                    color="primary"
                    @click="seeFileCommercial(fileItem)"
                >
                  {{fileItem.file_path.substring(fileItem.file_path.lastIndexOf('/')+1)}}
                </v-chip>
              </v-chip-group>
              <v-chip
                    small
                    label
                    color="secondary"
                    v-if="commercialTerm.length === 0"
                >
                  NO HAY ARCHIVOS
                </v-chip>
            </v-row>



            <v-row class="mt-5">
              <v-text-field
                  v-model="dataItem.comment"
                  label="OBSERVACIONES/COMENTARIOS"
                  outlined
                  class="mx-3"
                  :disabled="actionQuotation === 'VER'"
                  dense
              />
              <v-text-field
                  v-if="dataItem.revision_comment!==null &&
                  dataItem.revision_comment!==undefined && dataItem.revision_comment!==''"
                  v-model="dataItem.revision_comment"
                  label="COMENTARIO DEL JEFE DE UNIDAD"
                  outlined
                  class="mx-3"
                  disabled
                  dense
              />
              <v-text-field
                  v-if="dataItem.rejection_comment!==null &&
                  dataItem.rejection_comment!==undefined && dataItem.rejection_comment!==''"
                  v-model="dataItem.rejection_comment"
                  label="COMENTARIO POR RECHAZO"
                  outlined
                  class="mx-3"
                  disabled
                  dense
              />
            </v-row>
            <v-row v-if="modeEdit && actionQuotation !== 'VER'">
              <v-file-input
                  v-model="dataItem.files_form"
                  label="DOCUMENTOS ADJUNTOS"
                  multiple
                  dense
                  class="mx-3"
                  prepend-icon="mdi-paperclip"
              >
                <template v-slot:selection="{ index, text }">
                  <v-chip
                      small
                      label
                      color="primary"
                      close
                  >
                    {{ text }}
                  </v-chip>
                </template>
              </v-file-input>
            </v-row>
            
            <v-row class="mx-3" v-if="modeEdit">
              <v-chip-group column>
                <v-chip
                    v-for="(fileItem,index) in dataItem.files"
                    :key="fileItem + 'fi' + index"
                    small
                    label
                    dark
                    color="primary"
                    :close="actionQuotation !== 'VER'"
                    @click="seeFile(fileItem)"
                    @click:close="deleteChipFile(fileItem, 'header'); dataItem.files.splice(index,1); logSelect()"
                >
                  {{fileItem.file.substring(fileItem.file.lastIndexOf('/')+1)}}
                </v-chip>
              </v-chip-group>
            </v-row>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn
              v-if="actionQuotation !== 'VER'"
              color="second"
              @click="save"
              dark
              :loading="loadingData"
          >
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <!--modal-action-image
        :dialog="dialogConfirmAction"
        :title-modal="'CONFIRMAR'"
        :subtitle-modal="subtitleModal"
        :icon-modal="'mdi-alert-circle'"
        :text-action="'CONTINUAR'"
        :show-actions="true"
        @cancel="dialogConfirmAction = false;"
        @submit="sendDocument(2)"
    /-->
  </div>
</template>

<script>
var numeral = require("numeral");
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import {mapState} from "vuex";
import ModelRequest from "../../models/request-module/ModelRequest";
import ModelRequestDischargePlant from "../../models/request-module/ModelRequestDischargePlant";
import moment from "moment";
import {isNullBlankUndefined} from "../../util/reviewData";
import ModelRequestRequirement from "../../models/request-module/ModelRequestRequirement";
import {createURL} from "../../util/helpers";
import CompanyRequestModel from "../../models/documentary-module/companyRequest";
import createNumberMask from "text-mask-addons/dist/createNumberMask";

const RequestRepository = RepositoryFactory.get("request");
const CompanyRepository = RepositoryFactory.get('company');
const PartyRepository = RepositoryFactory.get('party')
const ProductRepository = RepositoryFactory.get('product')
const AuthorizationRepository = RepositoryFactory.get("authentication");

export default {
  name: "Request",
  components: {
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
    GeolocationField: () => import("../../layouts/data/GeolocationField.vue"),
    ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  computed: {
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modeEdit === false ? "AGREGAR SOLICITUD" : "SOLICITUD";
    },
    returnRule () {
      if (this.dataItemCompany.company_identifier.identifier === undefined) {
        return this.rule.field
      }
      if (this.dataItemCompany.company_identifier.identifier.code === undefined) {
        return this.rule.field
      }
      if (this.dataItemCompany.company_identifier.identifier.code === 'DNI') {
        return this.ruleDni
      } else if (this.dataItemCompany.company_identifier.identifier.code === 'RUC') {
        return this.ruleRuc
      } else {
        return this.rule.field
      }
    }
  },
  data: () => ({
    selected: [],
    tabValueFilter: null,
    dataItem: new ModelRequest(),
    dataItemDefault: new ModelRequest(),
    dataItemDischargePlant: new ModelRequestDischargePlant(),
    dataItemDischargePlantDefault: new ModelRequestDischargePlant(),
    dataItemRequirement: new ModelRequestRequirement(),
    dataItemRequirementDefault: new ModelRequestRequirement(),
    dataItemPlant: {plant: "", main_plant:false, freight:"", suggested_freight: ""},
    currencyMask: createNumberMask({
      prefix: "",
      includeThousandsSeparator: true,
      allowDecimal: true,
      allowNegative: false,
      thousandsSeparatorSymbol: ",",
    }),
    headersTable: FactoryHeader.get("headerListGeneral"),
    rule: {
      field:[(v) => !!v || "El campo es requerido"],
      select: [(v) =>  (v.length > 0) || "El campo es requerido"],
      nullable: [(v) => (v === null || !!v) || "El campo es requerido"]
      },
    dataTable: [],
    fieldsFilter: [],
    totalDataTable: 0,
    modeEdit: false,
    modeEditRequirement: false,
    itemsPage: [],
    loadingData: false,
    validFormNewRegisterRequest: false,
    validFormNewRegisterRequirement: false,
    tabsFilterList: [],
    btnsRight: [],
    showPagination: false,
    dialogAdd: false,
    tab: null,
    itemsYesNo: ['SI','NO'],
    unitYears: [10, 9, 8, 7, 6, 5, 4, 3, 2, 1],
    itemsCapacity :['0-4000','4001-8000','8001-11000'],
    // compartments_detail: [],
    addCompartmentDetail: "",
    valueReload : 1,
    loadingBtn: false,
    dialogAddRequeriment: false,
    dialogExtendExpiration: false,
    dialogConfirmSend: false,
    headersRequirementsResumeHeader: [
      {
        text: 'PRODUCTO',
        align: 'start',
        sortable: false,
        value: 'product.name',
      },
      { text: 'VOLUMEN MENSUAL (gal)', value: 'monthly_quantity' },
      { text: 'PLAZO DE SERVICIO', sortable: false, value: 'service_term' },
      { text: 'VOLUMEN TOTAL (gal)', value: 'total' },
      { text: 'CONTROL VOLUMÉTRICO', value: 'vol_type' },
      { text: 'MÉTODO FISCALIZADOR', value: 'methodology' },
      { text: 'LÍMITE PERMISIBLE', value: 'variation_limit' },
      { text: 'FORMA DE DESCARGA', value: 'discharging_mode' },
    ],
    headersRequirements: [],
    panel: [1, 1, 0],
    headersRequirementsDraft: [
      {
        text: 'PRODUCTO',
        align: 'start',
        sortable: false,
        value: 'product.name',
      },
      { text: 'VOLUMEN MENSUAL (gal)', value: 'monthly_quantity' },
      { text: 'PLAZO DE SERVICIO', sortable: false, value: 'service_term' },
      { text: 'VOLUMEN TOTAL (gal)', value: 'total' },
      { text: 'CONTROL VOLUMÉTRICO', value: 'vol_type' },
      { text: 'MÉTODO FISCALIZADOR', value: 'methodology' },
      { text: 'LÍMITE PERMISIBLE', value: 'variation_limit' },
      { text: 'FORMA DE DESCARGA', value: 'discharging_mode' },
      //{ text: 'PLANTA', sortable: false, value: 'plant_list' },
      //{ text: 'PLANTA PRINCIPAL', value: 'main_plant_select' },
      { text: 'ACCIONES', value: 'actions', sortable: false },
    ],
    headersRequirementsDraftView: [
      {
        text: 'PRODUCTO',
        align: 'start',
        sortable: false,
        value: 'product.name',
      },
      { text: 'VOLUMEN MENSUAL (gal)', sortable: false, value: 'monthly_quantity' },
      { text: 'PLAZO DE SERVICIO', sortable: false, value: 'service_term' },
      { text: 'VOLUMEN TOTAL (gal)', sortable: false, value: 'total' },
      { text: 'CONTROL VOLUMÉTRICO', value: 'vol_type' },
      { text: 'MÉTODO FISCALIZADOR', value: 'methodology' },
      { text: 'LÍMITE PERMISIBLE', value: 'variation_limit' },
      { text: 'FORMA DE DESCARGA', value: 'discharging_mode' },
      //{ text: 'PLANTA', sortable: false, value: 'plant_list' },
      //{ text: 'PLANTA PRINCIPAL', value: 'main_plant_select' },
    ],
    headersRequirementsToAttend: [
      { text: 'PRODUCTO', sortable: false, value: 'product.name'},
      { text: 'VOLUMEN MENSUAL (gal)', value: 'monthly_quantity' },
      { text: 'PLAZO DE SERVICIO', sortable: false, value: 'service_term' },
      { text: 'VOLUMEN TOTAL (gal)',  sortable: false,value: 'total' },
      { text: 'CONTROL VOLUMÉTRICO', value: 'vol_type' },
      { text: 'MÉTODO FISCALIZADOR', value: 'methodology' },
      { text: 'LÍMITE PERMISIBLE', value: 'variation_limit' },
      { text: 'FORMA DE DESCARGA', value: 'discharging_mode' },
      //{ text: 'FLETE COMERCIAL', sortable: false, value: 'freight' },
      //{ text: 'FLETE OBTENIDO', sortable: false, value: 'suggested_freight' },
      //{ text: 'PLANTA', sortable: false, value: 'plant_list' },
      //{ text: 'PLANTA PRINCIPAL', value: 'main_plant_select' },
    ],
    headersFreight: [
      { text: 'PUNTO DE DESTINO', sortable: false, value: 'reference' },
      { text: 'PLANTA', sortable: false, value: 'plant.name' },
      { text: 'TIPO DE PLANTA', value: 'main_plant' },
      { text: 'PRODUCTO', sortable: false, value: 'product.name'},
      { text: 'FLETE COMERCIAL (SIN IGV)', sortable: false, value: 'freight' },
      { text: 'FLETE OBTENIDO (SIN IGV)', sortable: false, value: 'suggested_freight' },
    ],
    subHeadersFreightHistory: [      
      { text: 'FECHA Y HORA DE EDICIÓN', sortable: false, value: 'created', align: 'left', width: '65%'},
      { text: '', sortable: false, value: 'freight', align: 'left'},
      { text: '', sortable: false, value: 'suggested_freight', align: 'left'},
      { text: '', sortable: false, value: 'freight_comment', align: 'left'}
    ],
    headersSummary: [
      { text: 'PUNTO DE DESTINO', sortable: false, value: 'reference' },
      { text: 'DISTRITO', sortable: false, value: 'district.name' },
      { text: 'PROVINCIA', sortable: false, value: 'province.name' },
      { text: 'DEPARTAMENTO', sortable: false, value: 'department.name' },
    ],
    subHeadersSummary: [
      // { text: 'PRODUCTO', sortable: false, value: 'product.name' },
      // { text: 'VOLUMEN', sortable: false, value: 'monthly_quantity' },
      // { text: 'VOLUMEN TOTAL', value: 'total' },
      { sortable: false, value: 'product.name' },
      { sortable: false, value: 'monthly_quantity' },
      { sortable: false, value: 'total' },
    ],
    subtitleModalExtend: {
      value1: '',
      value2: '',
    },
    textFieldExtend: {
      show: true,
      label: "AGREGUE EL MOTIVO DE AMPLIACIÓN (OPCIONAL)",
      value: "",
      required:false
    },
    newFinalizationDate : "",
    dataTableFreight : [],
    loadingDataFreight: false,
    miniDialogFreightComercial: false,
    miniDialogFreightSuggested: false,
    viewFreightCommercial: false,
    viewFreightSuggested: false, 
    dialogDelete: false,
    specificLimit: false,
    companiesList: [],
    itemsRequirements: [],
    listZone: [],
    listDepartments: [],
    listProvince: [],
    listDistrict: [],
    pointsRegister: [],
    stateFilter: '',
    ruleCapacity: [(v) => v >= 0 && v <= 4000 || "El valor no esta en el rango"],
    menuRequired: false,
    menuDelivery: false,
    indexRequirement: -1,
    keyDATA : 0,
    productList: [],
    filterProduct: [],
    dialogAddComment: false,
    dialogCloseRequest: false,
    commentQuotation: '',
    actionQuotation: '',
    listOriginPlant: [],
    // textAreaEditable: false,
    listEmployee: [],
    listSupervisor: [],
    commercialTermFile: [],
    commercialTerm: [],
    employeeCurrent: -1,
    transportDependency: false,
    listState: [
      { pk: "draft", name: "BORRADOR" },
      { pk: "under_review", name: "EN REVISION" },
      { pk: "to_attend", name: "POR ATENDER" },
      { pk: "to_confirm", name: "POR CONFIRMAR" },
      { pk: "attended", name: "ATENDIDO" },
      { pk: "rejected", name: "RECHAZADO" },
    ],
    listMethodology: [
      { pk: "comptometer", name: "CONTÓMETRO" },
      { pk: "weight", name: "PESOS" },
      { pk: "measuring_tape", name: "WINCHA" },
      { pk: "grounded_tank", name: "TANQUE A TIERRA" },
      { pk: null, name: "POR DEFINIR" },
    ],
    listLimitPermisible: [
      { pk: "0.0000", name: "0.0000" },
      { pk: "0.0005", name: "0.0005" },
      { pk: "0.0010", name: "0.0010" },
      { pk: "0.0015", name: "0.0015" },
      { pk: "0.0020", name: "0.0020" },
      { pk: "0.0025", name: "0.0025" },
      { pk: "0.0030", name: "0.0030" },
      { pk: "0.0035", name: "0.0035" },
      { pk: "0.0040", name: "0.0040" },
      { pk: "0.0045", name: "0.0045" },
      { pk: "0.0050", name: "0.0050" },
      { pk: null, name: "POR DEFINIR" },
    ],
    listClosureType: [
      { pk: "won", name: "GANADO" },
      { pk: "lost", name: "PERDIDO" }
    ],
    dialogAddCompany: false,
    dialogAddFreight: false,
    dateLimit: null,
    dialogAddChargeEmployee: false,
    validCompany: false,
    identifierList:[],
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
    dataItemCompany: new CompanyRequestModel(),
    dataItemCompanyDefault: new CompanyRequestModel(),
    dialogConfirmAction: false,
    subtitleModal: {
      value1: "YA HA COMPLETADO LOS DATOS REQUERIDOS ¿DESEA ENVIAR LA SOLICITUD A REVISIÓN?"
    },
    resumeChargePoints: []
  }),
  created() {
    this.employeeCurrent = AuthorizationRepository.getLocalUser().user.employee_id
    this.transportDependency = AuthorizationRepository.getLocalUser().user.transport_dependency
    this.fieldsFilter = [
      {
        type: "combobox",
        label: "ESTADO",
        value: "",
        items: this.listState,
        show: true,
      },
      {
        type: "datepicker",
        label: "FECHA DE GENERACIÓN",
        value: null,
        range: true,
        menu: false,
      },
      {
        type: "datepicker",
        label: "FECHA ESTIMADA",
        value: null,
        range: true,
        menu: false,
      },
      {
        type: "text-field",
        label: "BUSCAR",
        value: "",
      },
    ]
    this.fieldsFilter[0].show = false
    this.btnsRight = [
      {
        icon: "mdi-clipboard-plus",
        description: "AGREGAR",
        action: () => {
          this.actionQuotation = 'AGREGAR'
          this.modeEdit = false;
          this.dialogAdd = true;
          this.dataItem.generation_date = moment(new Date()).format("YYYY-MM-DD");
          //this.$emit('NotificationWarning', 'ESTA FUNCIONALIDAD ESTA EN MANTENIMIENTO, DISCULPE LAS MOLESTIAS')
        },
        show: false,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-undo-variant",
        description: "REANUDAR",
        action: (params) => {
          this.actionQuotation = 'REANUDAR'
          this.modeEdit = true;
          this.dialogAdd = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getDataDetail(this.dataItem.id);
        },
        show: false,
        ruleActivate: (data) => 
          data.length === 1 && (data[0].state === 'draft' || data[0].state === 'rejected' || data[0].state === 'assigned'
          || data[0].state === 'to_confirm' || data[0].state === 'to_attend'|| data[0].state === 'attended')
          && (data[0].created_by === AuthorizationRepository.getLocalUser().user.id || this.transportDependency )
          //  data[0].state === 'attended' || 
          // data[0].state === 'to_attend'
      },
      {
        icon: "mdi-send",
        description: "ENVIAR A REVISION",
        action: (params) => {
          this.dialogConfirmSend = true,
          this.actionQuotation = 'ENVIAR A REVISION'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
        },
        loading: false,
        show: false,
        ruleActivate: (data) => data.length === 1
            && (data[0].state === 'draft' || data[0].state === 'rejected')
            && data[0].created_by === AuthorizationRepository.getLocalUser().user.id,
      },
      {
        icon: "mdi-eye",
        description: "DETALLE",
        action: (params) => {
          this.actionQuotation = 'VER'
          this.modeEdit = true;
          this.dialogAdd = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getDataDetail(this.dataItem.id);
        },
        show: false,
        ruleActivate: (data) => data.length === 1 && data[0].state !== 'draft',
      },
      {
        icon: "mdi-file-send",
        description: "Aprobar envio para atencion",
        action: (params) => {
          this.actionQuotation = 'APROBAR ENVIO'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogAddComment = true;
          this.commentQuotation = ''
        },
        show: false,
        ruleActivate: (data) => data.length === 1
            && data[0].state === 'under_review'
            && data[0].chief_unit !== null && data[0].chief_unit !== undefined
            && data[0].chief_unit.pk === this.employeeCurrent,
      },
      {
        icon: "mdi-account-switch",
        description: "ASIGNAR ENCARGADO",
        action: (params) => {
          this.actionQuotation = 'ASIGNAR ENCARGADO'
          this.dialogAddChargeEmployee = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getDataDetail(this.dataItem.id);
        },
        show: false,
        ruleActivate: (data) => data.length === 1
            && (data[0].state === 'to_attend' || data[0].state === 'assigned')
            && data[0].receiver_employee !== null && data[0].receiver_employee !== undefined
            && data[0].receiver_employee.pk === this.employeeCurrent,
      },
      {
        icon: "mdi-grease-pencil",
        description: "REGISTRO DE FLETE",
        action: (params) => {
          this.actionQuotation = 'REGISTRO DE FLETE'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.commercialTermFile = [];
          this.commercialTerm = [];
          this.getDataResumeFreight(this.dataItem.id);
        },
        show: false,
        ruleActivate: (data) => data.length === 1
            && data[0].state === 'assigned'
            && data[0].in_charge_employee.pk === this.employeeCurrent,
      },
      {
        icon: "mdi-near-me",
        description: "ENVIAR PARA CONFIRMACION",
        action: (params) => {
          this.actionQuotation = 'ENVIAR PARA CONFIRMACION'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.sendDocumentFinish(7)
        },
        loading: false,
        show: false,
        ruleActivate: (data) => data.length === 1
            && data[0].state === 'assigned'
            && data[0].in_charge_employee.pk === this.employeeCurrent
            && data[0].filled_freights,
      },
      {
        icon: "mdi-checkbox-marked",
        description: "TERMINAR ATENCION",
        action: (params) => {
          this.actionQuotation = 'TERMINAR ATENCION'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.sendDocumentFinish(8)
        },
        loading: false,
        show: false,
        ruleActivate: (data) => data.length === 1
            && data[0].state === 'to_confirm'
            && data[0].receiver_employee !== null && data[0].receiver_employee !== undefined
            && data[0].receiver_employee.pk === this.employeeCurrent,
      },
      {
        icon: "mdi-close-outline",
        description: "RECHAZAR",
        action: (params) => {
          this.actionQuotation = 'RECHAZAR ENVIO'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogAddComment = true;
          this.commentQuotation = ''
        },
        show: false,
        ruleActivate: (data) => data.length === 1 &&
            ((data[0].state === 'under_review'
            && data[0].chief_unit !== null && data[0].chief_unit !== undefined
            && data[0].chief_unit.pk === this.employeeCurrent)||(
                (data[0].state === 'to_attend'||data[0].state === 'to_confirm')&& data[0].receiver_employee !== null
                && data[0].receiver_employee !== undefined
                && data[0].receiver_employee.pk === this.employeeCurrent)),
      },
      {
        icon: "mdi-download",
        description: "DESCARGAR",
        loading: false,
        action: (params) => {
          this.btnsRight[10].loading = true;
          RequestRepository.getDetailPdf(params[0].id).then(({ data }) => {
            createURL(`SOLICITUD N° ${params[0].number}`,data,'pdf');
            this.$emit('NotificationSuccess', '')
          }).catch(() => {
            this.$emit('NotificationError', 'Lo sentimos, no se pudo descargar el PDF')
          }).finally(()=>{
            this.btnsRight[10].loading = false;
          });
        },
        show: false,
        ruleActivate: (data) => data.length === 1 && data[0].state !== 'draft',
      },
      {
        icon: "mdi-lock",
        description: "CERRAR",
        loading: false,
        action: (params) => {
          this.actionQuotation = 'CERRAR SOLICITUD'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dialogCloseRequest = true;
          this.commentQuotation = ''
        },
        show: false,
        ruleActivate: (data) => data.length === 1 && data[0].closing_date == null,
      },
      {
        icon: "mdi-calendar",
        description: "AMPLIAR VIGENCIA",
        loading: false,
        action: (params) => {
          this.actionQuotation = 'AMPLIAR SOLICITUD'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          let date = new Date(this.dataItem.finalization_date);
          date.setDate(date.getDate() + 30);
          this.newFinalizationDate = date.getUTCFullYear() +"-"+ (date.getUTCMonth()+1) +"-"+ date.getUTCDate();
          this.subtitleModalExtend.value2 = 'Nueva fecha de finalización: '  + this.newFinalizationDate;
          this.textFieldExtend.value = '';
          this.dialogExtendExpiration = true;
          
        },
        show: false,
        ruleActivate: (data) => data.length === 1 && data[0].closing_date == null,
      },
      {
        icon: "mdi-clock-edit",
        description: "MODIFICAR FLETE",
        action: (params) => {
          this.actionQuotation = 'MODIFICAR FLETE'
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.getDataResumeFreight(this.dataItem.id);
        },
        show: false,
        ruleActivate: (data) => data.length === 1
            && data[0].state === 'attended'
            && data[0].in_charge_employee.pk === this.employeeCurrent
            && data[0].closure_type === null
      },
    ];
    if(AuthorizationRepository.getLocalUser().user.transport_dependency){
      this.tabValueFilter = 1;
      this.fieldsFilter[0].value = { pk: "attend-confirm", name: "POR ATENDER" } //TRANSPORT
      this.tabsFilterList = [
        {
          name: "EN PROCESO",
          action: () => {
            this.configActiveButtons([3,10]);
            this.fieldsFilter[0].value = { pk: "under-revision", name: "EN REVISION" }
            this.fieldsFilter[0].show = false
            this.getData();
            this.$refs.tableRequest.cleanSelected();
          },
        },
        {
          name: "POR ATENDER",
          action: () => {
            this.configActiveButtons([1,3,5,6,7,8,9,10]);
            this.fieldsFilter[0].value = { pk: "attend-confirm", name: "POR ATENDER" }
            this.fieldsFilter[0].show = false
            this.getData();
            this.$refs.tableRequest.cleanSelected();
          },
        },
        {
          name: "ATENDIDO",
          action: () => {
            this.configActiveButtons([1,3,10,12,13]);
            this.fieldsFilter[0].value = { pk: "attended", name: "ATENDIDO" }
            this.fieldsFilter[0].show = false
            this.getData();
            this.$refs.tableRequest.cleanSelected();
          },
        },
      ];
      this.configActiveButtons([1,3,5,6,7,8,9,10]);
    } else {
      this.tabValueFilter = 1;
      this.fieldsFilter[0].value = { pk: "under-revision", name: "EN REVISION" }
      this.tabsFilterList = [
        // {
        //   name: "BORRADORES",
        //   action: () => {
        //     this.configActiveButtons([0,1,2]);
        //     this.fieldsFilter[0].value = { pk: "draft", name: "BORRADOR" }
        //     this.fieldsFilter[0].show = false
        //     this.getData();
        //     this.$refs.tableRequest.cleanSelected();
        //   },
        // },
        {
          name: "POR APROBAR",
          action: () => {
            this.configActiveButtons([0,1,2,3,4,9,10]);
            this.fieldsFilter[0].value = { pk: "under-revision", name: "EN REVISION" }
            this.fieldsFilter[0].show = false
            this.getData();
            this.$refs.tableRequest.cleanSelected();
          },
        },
        {
          name: "POR ATENDER",
          action: () => {
            this.configActiveButtons([1,2,3,10]);
            this.fieldsFilter[0].value = { pk: "attend-confirm", name: "POR ATENDER" }
            this.fieldsFilter[0].show = false
            this.getData();
            this.$refs.tableRequest.cleanSelected();
          },
        },
        {
          name: "ATENDIDO",
          action: () => {
            this.configActiveButtons([3,10,11]);
            this.fieldsFilter[0].value = { pk: "attended", name: "ATENDIDO" }
            this.fieldsFilter[0].show = false
            this.getData();
            this.$refs.tableRequest.cleanSelected();
          },
        },
      ];
      this.configActiveButtons([3,4,9,10]);
    }
    this.getData();
    this.getDataProducts();
    this.getOriginPlant();
    this.getDataEmployee();
    this.getExtraDataCompanies();
    this.getExtraData();
    this.getDataZones();
  },
  methods: {
    getExtraData:async function () {
      const response =  await PartyRepository.listIdentifiers();
      this.identifierList = response.data.filter((item)=>{
        return item.code === 'RUC'
      });
    },
    closeDialogCompany(){
      this.dialogAddCompany = false
      this.$nextTick(() => {
        if (this.$refs.formCompany !== null && this.$refs.formCompany !== undefined) this.$refs.formCompany.reset()
        this.dataItemCompany = Object.assign({}, this.dataItemCompanyDefault)
      })
    },
    saveCompany: async function () {
      if (this.$refs.formCompany.validate()) {
        this.loadingBtn = true;
        try {
          this.dataItemCompany.customer = true;
          this.dataItemCompany.carrier = false;
          this.dataItemCompany.company_identifier.identifier_id = this.dataItemCompany.company_identifier.identifier.id
          let dataRequest = JSON.parse(JSON.stringify(this.dataItemCompany));
          delete dataRequest.party.picture
          await CompanyRepository.post(dataRequest);
          this.$emit('NotificationSuccess', '')
          this.closeDialogCompany();
          this.getExtraDataCompanies();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingBtn = false;
        }
      } else {
        this.$refs.formCompany.validate(true);
      }
    },
    returnRuleRange(range) {
      if (isNullBlankUndefined(range)){
        return
      }
      let splitRange = range.split("-")
      this.ruleCapacity = [(v) => v >= Number.parseInt(splitRange[0])
          && v <= Number.parseInt(splitRange[1]) || "El valor no esta en el rango"]
    },
    confirmOrigin(event){
      if(event.length > 0) {
        this.dataItemDischargePlant.latitude = event[0].toFixed(9);
        this.dataItemDischargePlant.longitude = event[1].toFixed(9);
        this.dataItemDischargePlant.location.coordinates = [event[0].toFixed(9),event[1].toFixed(9)]
      } else {
        this.dataItemDischargePlant.location.coordinates = []
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await RequestRepository.getData(
            this.$store.state.limitDataTable,
            this.offsetDataTable,
            this.fieldsFilter[0].value,
            this.fieldsFilter[1].value,
            this.fieldsFilter[2].value,
            this.fieldsFilter[3].value
        );
        console.log(response)
        // console.log(typeof(response))
         console.log(Array.isArray(response[0]))
        this.dataTable = [];
        let diffDays = 1;
        for (let i = 0; i < response.data.results.length; i++ ){
          diffDays = !isNullBlankUndefined(response.data.results[i].finalization_date)? moment(response.data.results[i].finalization_date).diff(moment(), "days") + 1 : 1;
          if(response.data.results[i].state === 'to_attend' && !isNullBlankUndefined(response.data.results[i].in_charge_employee)){
            response.data.results[i].state = 'assigned'
          } else if (response.data.results[i].state === 'attended'){
              if (response.data.results[i].closure_type === "won") response.data.results[i].state = "won";
              else if (response.data.results[i].closure_type === "lost") response.data.results[i].state = "lost";
              else if (diffDays <= 0) response.data.results[i].state = "expired";
          }
          //response.data.results[i].state =
          //    !isNullBlankUndefined(response.data.results[i].in_charge_employee)
          //        &&response.data.results[i].state === 'to_attend' ?'assigned':response.data.results[i].state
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
        if (this.fieldsFilter[0].value.pk === 'attend-confirm') {
          this.headersTable = FactoryHeader.get('headerListGeneralComplete')
        } else if (this.fieldsFilter[0].value.pk === 'attended') {
          this.headersTable = FactoryHeader.get('headerListGeneralConfirm')
        } else {
          this.headersTable = FactoryHeader.get('headerListGeneral')
        }
        this.loadingData = false;
        this.showPagination = true;
      }
    },
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    configActiveButtons(listActive){
      for (let i = 0; i< this.btnsRight.length; i++) {
        this.btnsRight[i].show = !!listActive.includes(i);
      }
    },
    cancelCreated () {
      this.dialogAdd = false;
      this.loadingData = false
      this.$nextTick(() => {
        this.pointsRegister = []
        this.dataItem = Object.assign({}, this.dataItemDefault)
        this.logSelect()
        if (this.$refs.formNewRegisterRequest !== null && this.$refs.formNewRegisterRequest !== undefined) this.$refs.formNewRegisterRequest.reset()
      })
    },
    save: async function () {
      if (this.$refs.formNewRegisterRequest.validate()) {
        try {
          this.loadingData = true;
          let dataRequest = JSON.parse(JSON.stringify(this.dataItem));
          if(isNullBlankUndefined(dataRequest.service_term)){
            this.$emit('NotificationError', 'FALTA REGISTRAR EL PLAZO DEL SERVICIO')
            return
          }
          dataRequest.customer = dataRequest.customer.pk
          delete dataRequest.employee
          delete dataRequest.files
          delete dataRequest.chief_unit
          delete dataRequest.receiver_employee
          delete dataRequest.in_charge_employee
          delete dataRequest.generation_date
          delete dataRequest.carrier_employee
          delete dataRequest.updated_by // Permite guardar cuando se edita algun campo en reanudar solicitud
          if (!this.modeEdit) {
            const response = await RequestRepository.post(dataRequest);
            this.dataItem.id = response.data.id
          } else {
            const response = await RequestRepository.patch(dataRequest.id, dataRequest)
            let dataResponse = response.data
            this.dataItemDischargePlant.request = dataResponse.id;
            for (let i = 0; i < this.pointsRegister.length; i++) {
              let dataRequestDischargePlant = JSON.parse(JSON.stringify(this.pointsRegister[i]));
              dataRequestDischargePlant.request = dataResponse.id
              // Compartment toma el valor (true) su number_compartments es igual a SI
              // dataRequestDischargePlant.compartment = dataRequestDischargePlant.number_compartments === 'SI';
              dataRequestDischargePlant.vol_obs = dataRequestDischargePlant.vol_type === 'OBS';
              dataRequestDischargePlant.vol_60 = dataRequestDischargePlant.vol_type === '60°';
              let dataResponseDischargePoint
              if (isNullBlankUndefined(this.pointsRegister[i].id)){
                dataRequestDischargePlant.province = dataRequestDischargePlant.province.pk
                dataRequestDischargePlant.department = dataRequestDischargePlant.department.pk
                dataRequestDischargePlant.district = dataRequestDischargePlant.district.pk
                dataRequestDischargePlant.zone = dataRequestDischargePlant.zone.name
                const response = await RequestRepository.postDischargePoint(dataRequestDischargePlant)
                dataResponseDischargePoint = response.data
              } else {
                dataRequestDischargePlant.district = dataRequestDischargePlant.district.pk
                dataRequestDischargePlant.zone = dataRequestDischargePlant.zone.name

                if (dataRequestDischargePlant.number_compartments == 1){
                  dataRequestDischargePlant.number_compartments_detail = []
                  // this.compartments_detail = []
                }else if (dataRequestDischargePlant.number_compartments == dataRequestDischargePlant.number_compartments_detail.length){
                  dataRequestDischargePlant.number_compartments_detail
                } else {
                  this.$emit('NotificationError', 'EL NUMERO DE COMPARTIMENTOS DEBE SER IGUAL A LA CAPACIDAD DE COMPARTIMENTOS ESPECIFICADOS')
                  return
                }
                // if (dataRequestDischargePlant.number_compartments == 1){
                //   dataRequestDischargePlant.number_compartments_detail = []
                //   // this.compartments_detail = []
                // }else if (dataRequestDischargePlant.number_compartments == this.compartments_detail.length){
                //   dataRequestDischargePlant.number_compartments_detail = this.compartments_detail
                //   console.log("this.compartments_detail", this.compartments_detail)
                // } else {
                //   this.$emit('NotificationError', 'LA CAPACIDAD DE COMPARTIMENTOS DEBE SER IGUAL AL NUMERO DE COMPARTIMENTOS ')
                //   return
                // }

                // delete dataRequestDischargePlant.technical_requirements
                const response = await RequestRepository.patchDischargePoint(dataRequestDischargePlant.id, dataRequestDischargePlant)
                dataResponseDischargePoint = response.data
              }
              for(let j = 0; j < this.pointsRegister[i].requirements.length; j++){
                if (isNullBlankUndefined(this.pointsRegister[i].requirements[j].id)){
                  this.pointsRegister[i].requirements[j].discharge_plant = dataResponseDischargePoint.id
                  let dataRequestRequirement = JSON.parse(JSON.stringify(this.pointsRegister[i].requirements[j]));
                  dataRequestRequirement.product = dataRequestRequirement.product.pk
                  dataRequestRequirement.vol_obs = dataRequestRequirement.vol_type === 'OBS'
                  dataRequestRequirement.vol_60 = dataRequestRequirement.vol_type === '60°'
                  // for (let k = 0; k < this.pointsRegister[i].requirements[j].plants_requirement.length; k++){
                  //   this.requirementPlant = FormData()
                  //   this.requirementPlant.append("plant", dataRequestRequirement.plants_requirement[k].pk)
                  //   this.requirementPlant.append("main_plant", dataRequestRequirement.plants_requirement[k].pk
                  //     === this.pointsRegister[i].requirements[j].plant_main.pk)
                  //   dataRequestRequirement.plants_requirement[k] = this.requirementPlant
                  // }                 
                  const responseRequirement = await RequestRepository.postProductRequirement(dataRequestRequirement)
                  for (let k = 0; k < this.pointsRegister[i].requirements[j].plants_requirement.length; k++){
                    await RequestRepository.postChargePlant({
                          requirement: responseRequirement.data.id,
                          plant: this.pointsRegister[i].requirements[j].plants_requirement[k].plant.pk,
                          main_plant: this.pointsRegister[i].requirements[j].plants_requirement[k].main_plant
                        }
                    )
                  }
                } else {
                  let dataRequestRequirement = JSON.parse(JSON.stringify(this.pointsRegister[i].requirements[j]));
                  dataRequestRequirement.product = dataRequestRequirement.product.pk
                  //dataRequestRequirement.plant = dataRequestRequirement.plant.pk
                  await RequestRepository.patchProductRequirement(dataRequestRequirement,dataRequestRequirement.id)
                  for (let k = 0; k < this.pointsRegister[i].requirements[j].plants_requirement.length; k++){

                    if (isNullBlankUndefined(this.pointsRegister[i].requirements[j].plants_requirement[k].plant)){
                      await RequestRepository.deleteChargePlant(this.pointsRegister[i].requirements[j].plants_requirement[k].id)
                    } else if (isNullBlankUndefined(this.pointsRegister[i].requirements[j].plants_requirement[k].id)){
                      await RequestRepository.postChargePlant({
                          requirement: dataRequestRequirement.id,
                          plant: this.pointsRegister[i].requirements[j].plants_requirement[k].plant.pk,
                          main_plant: this.pointsRegister[i].requirements[j].plants_requirement[k].main_plant
                        }
                      )
                    } else {
                      await RequestRepository.patchChargePlant({
                        main_plant: this.pointsRegister[i].requirements[j].plants_requirement[k].main_plant
                      }, this.pointsRegister[i].requirements[j].plants_requirement[k].id)
                      // for (let k = 0; k < this.pointsRegister[i].requirements[j].plants_requirement.length; k++){
                      //   this.requirementPlant = FormData()
                      //   this.requirementPlant.append("plant", dataRequestRequirement.plants_requirement[k].pk)
                      //   this.requirementPlant.append("main_plant", dataRequestRequirement.plants_requirement[k].pk
                      //     === this.pointsRegister[i].requirements[j].plant_main.pk)
                      //   dataRequestRequirement.plants_requirement[k] = this.requirementPlant
                      // }                 
                      //const responseRequirement = await RequestRepository.postChargePlant(dataRequirementPlant)
                    
                    
                    }
                    // } else {
                    //   let dataRequirementPlant = JSON.parse(JSON.stringify(this.pointsRegister[i].requirements[j].plants_requirement[k]));
                    //   dataRequirementPlant.plant = dataRequestRequirement.plant.id
                    //   //dataRequestRequirement.plant = dataRequestRequirement.plant.pk
                    //   await RequestRepository.patchChargePlant(dataRequestRequirement,dataRequestRequirement.id)
                    // }                    
                  }
                }
              }
              for(let j = 0; j < this.pointsRegister[i].technical_requirements_tracto_form.length; j++) {
                let formData = new FormData();
                formData.append("discharge_plant",dataResponseDischargePoint.id)
                formData.append("technical_type","tracto")
                formData.append("file",this.pointsRegister[i].technical_requirements_tracto_form[j])
                await RequestRepository.postFileRequirementTec(formData)
              }
              for(let j = 0; j < this.pointsRegister[i].technical_requirements_driver_form.length; j++) {
                let formData = new FormData();
                formData.append("discharge_plant",dataResponseDischargePoint.id)
                formData.append("technical_type","driver")
                formData.append("file",this.pointsRegister[i].technical_requirements_driver_form[j])
                await RequestRepository.postFileRequirementTec(formData)
              }
              for(let j = 0; j < this.pointsRegister[i].technical_requirements_truck_form.length; j++) {
                let formData = new FormData();
                formData.append("discharge_plant",dataResponseDischargePoint.id)
                formData.append("technical_type","truck")
                formData.append("file",this.pointsRegister[i].technical_requirements_truck_form[j])
                await RequestRepository.postFileRequirementTec(formData)
              }
              for(let j = 0; j < this.pointsRegister[i].technical_requirements_supervisor_form.length; j++) {
                let formData = new FormData();
                formData.append("discharge_plant",dataResponseDischargePoint.id)
                formData.append("technical_type","supervisor")
                formData.append("file",this.pointsRegister[i].technical_requirements_supervisor_form[j])
                await RequestRepository.postFileRequirementTec(formData)
              }
            }
            for (let i = 0; i < this.dataItem.files_form.length; i++) {
              let formData = new FormData();
              formData.append("request",this.dataItemDischargePlant.request)
              formData.append("file",this.dataItem.files_form[i])
              await RequestRepository.postRequestFiles(formData)
            }
          }
          this.$emit('NotificationSuccess', '')
          if (this.modeEdit) {
            this.cancelCreated();
          } else {
            this.modeEdit = true;
            this.getDataDetail(this.dataItem.id);
          }
          
          this.$refs.tableRequest.cleanSelected();
          this.getData()
        } catch (error) {
          this.$emit('NotificationError', error.response.data.message)
        } finally {
          this.loadingData = false;
        }
      } else {
        this.$refs.formNewRegisterRequest.validate(true);
      }
    },
    saveChargeEmployee: async function () {
      try {
        this.loadingBtn = true;
        let dataRequest = JSON.parse(JSON.stringify(this.dataItem));
        if (!isNullBlankUndefined(dataRequest.in_charge_employee)) {
          dataRequest.in_charge_employee = dataRequest.in_charge_employee.pk
        }
        await RequestRepository.patch(dataRequest.id, {in_charge_employee: dataRequest.in_charge_employee})
        this.dialogAddChargeEmployee = false;
        this.$emit('NotificationSuccess', '')
        this.$refs.tableRequest.cleanSelected();
        this.getData()
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingBtn = false;
      }
    },
    editItemRequirement(item, index){
      this.indexRequirement = index;
      this.modeEditRequirement = true
      this.editedIndexRequirement = this.pointsRegister[this.indexRequirement].requirements.indexOf(item)
      this.dataItemRequirement = Object.assign({}, item)
      this.dataItemRequirement.plant = []
      for (let i = 0; i < item.plants_requirement.length; i++){
        this.dataItemRequirement.plant.push(item.plants_requirement[i].plant)
        if (item.plants_requirement[i].main_plant == true){
          this.dataItemRequirement.plant_main = item.plants_requirement[i].plant
        }
      }
      if (item.vol_obs === true){
        this.dataItemRequirement.vol_type = "OBS"
      } else if (item.vol_60 === true){
        this.dataItemRequirement.vol_type = "60°"
      } else {
        this.dataItemRequirement.vol_type = "POR DEFINIR"
      }
      if (item.variation_limit === null) {
        this.specificLimit = false
      } else {
        this.specificLimit = true
      }
      this.dialogAddRequeriment = true
      this.filterProductMethod()
    },
    deleteItemRequirement(item, index){
      this.indexRequirement = index;
      this.editedIndexRequirement = this.pointsRegister[this.indexRequirement].requirements.indexOf(item)
      this.dataItemRequirement = Object.assign({}, item)
      this.dialogDelete = true
    },
    deleteItemConfirmRequirement () {
      if (!isNullBlankUndefined(this.dataItemRequirement.id)){
        RequestRepository.deleteProductRequirement(this.dataItemRequirement.id)
        //RequestRepository.deleteChargePlant(this.dataItemRequirement.id)
      }
      this.pointsRegister[this.indexRequirement].requirements.splice(this.editedIndexRequirement, 1)
      this.dialogDelete = false
      this.closeDialogRequirement()
    },
    getExtraDataCompanies: async function () {
      this.loadingCarriers = true;
      const response = await CompanyRepository.listCompanies(null,null,null,'customer');
      this.companiesList = response.data
      this.loadingCarriers = false;
    },
    getDataResumeFreight: async function (pk) {
      this.dataTableFreight = []
      this.dialogAddFreight = true;
      const response = await RequestRepository.getFreightHistory(pk);
      if(!isNullBlankUndefined(response.data.attention_date)){
        this.dateLimit = response.data.attention_date + 30;
      }
      for (let i = 0; i < response.data.destinations.length; i++) {
        for (let j = 0; j < response.data.destinations[i].requirements.length; j++) {
          for (let k=0; k < response.data.destinations[i].requirements[j].plants_requirement.length; k++) {
            this.dataTableFreight.push({
              id: response.data.destinations[i].requirements[j].plants_requirement[k].id,
              reference: response.data.destinations[i].reference,
              product: response.data.destinations[i].requirements[j].product,
              plant: response.data.destinations[i].requirements[j].plants_requirement[k].plant,
              main_plant: response.data.destinations[i].requirements[j].plants_requirement[k].main_plant,
              freight: response.data.destinations[i].requirements[j].plants_requirement[k].freight,
              freight_format: response.data.destinations[i].requirements[j].plants_requirement[k].freight,
              suggested_freight: response.data.destinations[i].requirements[j].plants_requirement[k].suggested_freight,
              suggested_freight_format: response.data.destinations[i].requirements[j].plants_requirement[k].suggested_freight,
              freight_history: response.data.destinations[i].requirements[j].plants_requirement[k].freight_history,
              freight_comment: response.data.destinations[i].requirements[j].plants_requirement[k].freight_comment,
            })
          }
      }
      const responseCommerical = await RequestRepository.getCommercialTermDocument(pk);
      this.commercialTerm = []
      for (let i = 0; i < responseCommerical.data.length; i++) { 
          this.commercialTerm.push({
            id: responseCommerical.data[i].id,
            file_path: responseCommerical.data[i].file_path,
          })
        }
      }
    },
    getDataDetail: async function (pk) {
      const response = await RequestRepository.getDataDetail(pk);
      if (this.dataItem.state === 'draft' || this.dataItem.state === 'under_review'|| this.dataItem.state === 'rejected' 
          || this.dataItem.state === 'assigned' || this.dataItem.state === 'to_confirm' || this.dataItem.state === 'to_attend'
          || this.dataItem.state === 'attended'){
        if (this.actionQuotation !== "VER") {
          this.headersRequirements = this.headersRequirementsDraft
        } else {
          this.headersRequirements = this.headersRequirementsDraftView
        }
      } else {
        this.headersRequirements = this.headersRequirementsToAttend
        this.viewFreightCommercial = true
        this.viewFreightSuggested = true
        if (!AuthorizationRepository.getLocalUser().user.transport_dependency){
          //this.headersRequirements.splice(7,1);
          this.viewFreightSuggested = false
        }
      }
      this.dataItem.generation_date_format = ''
      if (!isNullBlankUndefined(this.dataItem.generation_date)){
        this.dataItem.generation_date_format = this.dataItem.generation_date.substring(0,10) + ' '
            + this.dataItem.generation_date.substring(11,19)
      }
      // actualiza el campo de updated con nuevo formato de fecha
      if(!isNullBlankUndefined(this.dataItem.updated)){
          this.dataItem.updated = this.formatDate(this.dataItem.updated)
        }
      this.dataItem.files = response.data.files
      this.dataItem.files_form = []
      this.pointsRegister = response.data.destinations
      /*let listResume = []
      for (let i = 0; i < this.pointsRegister.length; i++) {

      }*/

      //this.dataItemRequirement.service_term = response.data.service_term
      //this.dataItemRequirementDefault.service_term = response.data.service_term
      for (let i = 0; i < this.pointsRegister.length; i++) {
        this.pointsRegister[i].location = {
          coordinates : [this.pointsRegister[i].latitude, this.pointsRegister[i].longitude]
        }
        if (!isNullBlankUndefined(this.pointsRegister[i].department)){
          this.pointsRegister[i].department.name = this.pointsRegister[i].department.name.toUpperCase()
        }
        if (!isNullBlankUndefined(this.pointsRegister[i].district)){
          this.pointsRegister[i].district.name = this.pointsRegister[i].district.name.toUpperCase()
        }
        if (!isNullBlankUndefined(this.pointsRegister[i].province)){
          this.pointsRegister[i].province.name = this.pointsRegister[i].province.name.toUpperCase()
        }

        this.pointsRegister[i].optional_capacity_specfic = !isNullBlankUndefined(this.pointsRegister[i].capacity);
        if (this.pointsRegister[i].vol_60){
          this.pointsRegister[i].vol_type = '60°'
        }
        if (this.pointsRegister[i].vol_obs){
          this.pointsRegister[i].vol_type = 'OBS'
        }
        if (this.pointsRegister[i].vol_60 === false && this.pointsRegister[i].vol_obs === false){
          this.pointsRegister[i].vol_type = 'POR DEFINIR'
        }
        this.pointsRegister[i].technical_requirements_tracto = this.pointsRegister[i].technical_requirements.filter((item)=>{
          return item.technical_type === "tracto"
        })
        this.pointsRegister[i].technical_requirements_tracto_select =
            this.pointsRegister[i].technical_requirements_tracto.length>0
                ?'SI':'NO';
        this.pointsRegister[i].technical_requirements_tracto_form = []

        this.pointsRegister[i].technical_requirements_driver = this.pointsRegister[i].technical_requirements.filter((item)=>{
          return item.technical_type === "driver"
        })
        this.pointsRegister[i].technical_requirements_driver_select =
            this.pointsRegister[i].technical_requirements_driver.length>0
                ?'SI':'NO';
        this.pointsRegister[i].technical_requirements_driver_form = []

        this.pointsRegister[i].technical_requirements_truck = this.pointsRegister[i].technical_requirements.filter((item)=>{
          return item.technical_type === "truck"
        })
        this.pointsRegister[i].technical_requirements_truck_select =
            this.pointsRegister[i].technical_requirements_truck.length>0
                ?'SI':'NO';
        this.pointsRegister[i].technical_requirements_truck_form = []

        this.pointsRegister[i].technical_requirements_cistern = this.pointsRegister[i].technical_requirements.filter((item)=>{
          return item.technical_type === "cistern"
        })
        this.pointsRegister[i].technical_requirements_cistern_select =
            this.pointsRegister[i].technical_requirements_cistern.length>0
                ?'SI':'NO';
        this.pointsRegister[i].technical_requirements_cistern_form = []

        this.pointsRegister[i].technical_requirements_supervisor = this.pointsRegister[i].technical_requirements.filter((item)=>{
          return item.technical_type === "supervisor"
        })
        this.pointsRegister[i].technical_requirements_supervisor_select =
            this.pointsRegister[i].technical_requirements_supervisor.length>0
                ?'SI':'NO';
        this.pointsRegister[i].technical_requirements_supervisor_form = []
        // Captura el valor a mostrar en el pointregister getDetail - si es false = NO , sino SI
        // this.pointsRegister[i].number_compartments  = this.pointsRegister[i].compartment ? 'SI':'NO';

        if(!isNullBlankUndefined(this.pointsRegister[i].number_compartments )){
          this.pointsRegister[i].number_compartments 
        } else {
          this.pointsRegister[i].number_compartments  = 1
        }
        
        // Verifca que si el campo age en la data es null o undefined o vacio 
        // le asigne 1 caso contrario traiga el valor de age
        if(!isNullBlankUndefined(this.pointsRegister[i].age)){
          this.pointsRegister[i].age
        } else {
          this.pointsRegister[i].age = 1
        }
      }
      this.commercialTerm = []
      const responseCommerical = await RequestRepository.getCommercialTermDocument(pk);
      for (let i = 0; i < responseCommerical.data.length; i++) { 
        this.commercialTerm.push({
          id: responseCommerical.data[i].id,
          file_path: responseCommerical.data[i].file_path,
        })
      }

      this.logSelect()
    },
    getDataZones: async function () {
      const response =  await PartyRepository.getZones();
      this.listZone = response.data.map((item)=>{
        return {
          pk: item.pk,
          name: item.name.toUpperCase()
        }
      });
    },
    getDataDepartments: async function (region) {
      if (isNullBlankUndefined(region)){
        return
      }
      const response =  await PartyRepository.getDepartments(region.pk);
      this.listDepartments = response.data.map((item)=>{
        return {
          pk: item.pk,
          name: item.name.toUpperCase()
        }
      });
    },
    getDataProvince: async function (department) {
      if (isNullBlankUndefined(department)){
        return
      }
      const response =  await PartyRepository.getProvince(department.pk);
      this.listProvince = response.data.map((item)=>{
        return {
          pk: item.pk,
          name: item.name.toUpperCase()
        }
      });
    },
    getDataDistrict: async function (province, department) {
      if (isNullBlankUndefined(province)||isNullBlankUndefined(department)){
        return
      }
      const response =  await PartyRepository.getDistrict(province.pk, department.pk);
      this.listDistrict = response.data.map((item)=>{
        return {
          pk: item.pk,
          name: item.name.toUpperCase()
        }
      });
    },
    addPointRegister(){
      this.dataItemDischargePlant = JSON.parse(JSON.stringify(this.dataItemDischargePlantDefault));
      this.dataItemDischargePlant.location = {
        coordinates : [this.dataItemDischargePlant.latitude, this.dataItemDischargePlant.longitude]
      }
      this.pointsRegister.push(this.dataItemDischargePlant)
    },
    deleteChipFile: async function (input, module) {
      if (!isNullBlankUndefined(input.id)){
        if (module === 'header'){
          await RequestRepository.deleteRequestFiles(input.id);
        } else if (module === 'commercial_term') {
          await RequestRepository.deleteCommercialTermDocument(input.id);
        } else {
          await RequestRepository.deleteFileRequirementTec(input.id);
        }
      }
    },
    seeFile: async function (input) {
      if (!isNullBlankUndefined(input.file)){
        window.open(input.file)
      } else {
        this.$emit("NotificationInfo","El archivo se guardara al guardar el registro")
      }
    },
    seeFileCommercial: async function (input) {
      if (!isNullBlankUndefined(input.file_path)){
        window.open(input.file_path)
      } else {
        this.$emit("NotificationInfo","El archivo se guardara al guardar el registro")
      }
    },
    isFile(input){
      return 'File' in window && input instanceof File;
    },
    logSelect(){
      this.valueReload = this.valueReload + 1;
    },
    calculeStimated(){
      if(isNullBlankUndefined(this.dataItem.required_date)){
        return
      }
      let from = moment(this.dataItem.required_date)
      let days = 0;
      while (days<5) {
        if (from.isoWeekday() !== 6 && from.isoWeekday() !== 7) {
          days++;
        }
        from.add(1, 'days');
      }
      this.dataItem.stimated_date = from.format("YYYY-MM-DD")
    },
    getVolumeTotal(){
      if(isNullBlankUndefined(this.dataItemRequirement.monthly_quantity_format)||isNullBlankUndefined(this.dataItemRequirement.service_term)){
        this.dataItemRequirement.total_format = ""
        return
      }
      this.dataItemRequirement.monthly_quantity = Number(this.dataItemRequirement.monthly_quantity_format.replace(/[^0-9.-]+/g,""));
      this.dataItemRequirement.total = this.dataItemRequirement.monthly_quantity * this.dataItemRequirement.service_term
      let integerNumber = this.dataItemRequirement.total.toString().split(".")[0]
      let fractionalNumber = (Math.round(this.dataItemRequirement.total*100)/100).toString().split(".")[1]
      if (!isNullBlankUndefined(fractionalNumber)){
        this.dataItemRequirement.total_format = this.applyFormatVolume(integerNumber) + "." + fractionalNumber
      }
      else{
        this.dataItemRequirement.total_format = this.applyFormatVolume(this.dataItemRequirement.total) 
      }
    },
    getVolumePartial(){
      if(isNullBlankUndefined(this.dataItemRequirement.total_format)||isNullBlankUndefined(this.dataItemRequirement.service_term)){
        return
      }
      if(this.dataItemRequirement.service_term === 0){
        return;
      }
      this.dataItemRequirement.total = Number(this.dataItemRequirement.total_format.replace(/[^0-9.-]+/g,""));
      this.dataItemRequirement.monthly_quantity = this.dataItemRequirement.total / this.dataItemRequirement.service_term
    },
    saveRequirement(){
      if (this.$refs.formNewRegisterRequirement.validate()) {
        if(!this.modeEditRequirement){
          this.dataItemRequirement.plants_requirement = []
          for (let i = 0; i < this.dataItemRequirement.plant.length; i++)
            this.dataItemRequirement.plants_requirement.push({
              plant: this.dataItemRequirement.plant[i],
              main_plant: this.dataItemRequirement.plant[i].pk == this.dataItemRequirement.plant_main.pk
            })
          this.dataItemRequirement.vol_obs = this.dataItemRequirement.vol_type === 'OBS'
          this.dataItemRequirement.vol_60 = this.dataItemRequirement.vol_type === '60°'
          this.pointsRegister[this.indexRequirement]
              .requirements.push(this.dataItemRequirement)
        } else {
          //this.patchPlantList = []
          //this.deletePlantList = []
          //this.postPlantList = []
          let isEqual = null
          let mainPlant = this.dataItemRequirement.plant_main.pk
          // for (let j = 0; j < this.pointsRegister[this.indexRequirement].requirements.plants_requirement.length; j++){
          //   for (let k = 0; k < this.dataItemRequirement.plant.length; k++){
          //     if (this.dataItemRequirement.plant[k].id == this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement].plants_requirement[j].plant.id){
          //       this.dataItemRequirement.plant_main = (this.dataItemRequirement.plant[k].id == mainPlant)
          //       // this.patchPlantList.push({
          //       //   "id": this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement].plants_requirement[j].id,
          //       //   "main_plant": (this.dataItemRequirement.plant_main.id == mainPlant)
          //       // })          
          //       isEqual = this.dataItemRequirement.plant[k]
          //     } 
          //   }
          //   if(isEqual != null){
          //     this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement].plants_requirement[j].plant = null
          //     // this.deletePlantList.push({
          //     //   "id": this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement].plants_requirement[j].id
          //     // })
          //   } else {
          //     this.dataItemRequirement.plant = this.dataItemRequirement.plant.filter(obj => !(obj.id == isEqual));              
          //   }
          //   isEqual = null
          // }
          // for (let j = 0; j < this.dataItemRequirement.plant.length; j++)
          //   this.dataItemRequirement.plants_requirement.push({
          //     plant: this.dataItemRequirement.plant[j],
          //     main_plant: false
          // })
          for (let j = 0; j < this.dataItemRequirement.plants_requirement.length; j++){
            for (let k = 0; k < this.dataItemRequirement.plant.length; k++){
              if (this.dataItemRequirement.plant[k].pk == this.dataItemRequirement.plants_requirement[j].plant.pk){
                this.dataItemRequirement.plants_requirement[j].main_plant = (this.dataItemRequirement.plant[k].pk == mainPlant)
                // this.patchPlantList.push({
                //   "id": this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement].plants_requirement[j].id,
                //   "main_plant": (this.dataItemRequirement.plant_main.id == mainPlant)
                // })          
                isEqual = this.dataItemRequirement.plant[k].pk
              } 
            }
            if(isEqual == null){
              this.dataItemRequirement.plants_requirement[j].plant = null
              // this.deletePlantList.push({
              //   "id": this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement].plants_requirement[j].id
              // })
            } else {
              this.dataItemRequirement.plant = this.dataItemRequirement.plant.filter(obj => !(obj.pk == isEqual));              
            }
            isEqual = null
          }
          for (let j = 0; j < this.dataItemRequirement.plant.length; j++)
            this.dataItemRequirement.plants_requirement.push({
              plant: this.dataItemRequirement.plant[j],
              main_plant: this.dataItemRequirement.plant[j].pk == this.dataItemRequirement.plant_main.pk
            })
          this.dataItemRequirement.vol_obs = this.dataItemRequirement.vol_type === 'OBS'
          this.dataItemRequirement.vol_60 = this.dataItemRequirement.vol_type === '60°'
          Object.assign(this.pointsRegister[this.indexRequirement].requirements[this.editedIndexRequirement], this.dataItemRequirement)
        }
        this.dialogAddRequeriment = false
        this.closeDialogRequirement();
      } else {
        this.$refs.formNewRegisterRequirement.validate(true);
      }
    },
    closeDialogRequirement(){
      this.dialogAddRequeriment = false;
      this.$nextTick(() => {
        this.dataItemRequirement = Object.assign({}, this.dataItemRequirementDefault);
        if (this.$refs.formNewRegisterRequirement !== null && this.$refs.formNewRegisterRequirement !== undefined) this.$refs.formNewRegisterRequirement.reset()
      })
    },
    openDialogRequirement(index){
      this.indexRequirement = index;
      this.dataItemRequirement.service_term = this.dataItem.service_term
      this.dataItemRequirement.monthly_quantity_format = ""
      this.dataItemRequirement.monthly_quantity = ""
      this.dataItemRequirement.total_format = ""
      this.dataItemRequirement.total = ""
      this.modeEditRequirement = false
      this.dialogAddRequeriment = true
      this.specificLimit = false
      this.filterProductMethod()
    },
    getDataProducts: async function () {
      const response = await ProductRepository.getProducts()
      this.productList = response.data.map((item)=>{
        return {
          pk: item.id,
          name: item.name
        }
      })
    },
    sendDocument: async function (indexBtn) {
        try{
          this.btnsRight[indexBtn].loading = true;
          await this.getDataDetail(this.dataItem.id);
          // Primero valida que haya puntos de entrega 3268-3273
          if (this.pointsRegister.length <= 0) {
                  this.$emit("NotificationWarning","No se han registrado puntos de descarga")
                  return 
              }
          // Si hay puntos de entrega, valida que los requerimentos tengan data (3275-3279)
          for (let i = 0; i < this.pointsRegister.length; i++) {
            if (this.pointsRegister.length <= 0 || this.pointsRegister[i].requirements.length <= 0) {
                  this.$emit("NotificationWarning","No se han registrado puntos de descarga")
                  return 
              }
            // Verifica que cada requerimento no tenga campos por definir o vacios
            for (let j = 0; j < this.pointsRegister[i].requirements.length; j++) {
              if(isNullBlankUndefined(this.pointsRegister[i].requirements[j].methodology)
                      || isNullBlankUndefined(this.pointsRegister[i].requirements[j].variation_limit)
                      || this.pointsRegister[i].requirements[j].discharging_mode === "POR DEFINIR"
                      || (!this.pointsRegister[i].requirements[j].vol_60 && !this.pointsRegister[i].requirements[j].vol_obs)
                ){
                  this.$emit("NotificationWarning","Hay campos por definir en requerimientos")
                  return 
              }  
                  // else if
                  // (this.pointsRegister.length > 0 && this.pointsRegister[i].requirements.length > 0 
                  // && !isNullBlankUndefined(this.pointsRegister[i].requirements[j].methodology)
                  // && !isNullBlankUndefined(this.pointsRegister[i].requirements[j].variation_limit)
                  // && this.pointsRegister[i].requirements[j].discharging_mode !== "POR DEFINIR"
                  // && (this.pointsRegister[i].requirements[j].vol_60 || this.pointsRegister[i].requirements[j].vol_obs)
                  // )
                
            }
          }
            await RequestRepository.patch(this.dataItem.id, { state: "under_review" })
            this.$emit('NotificationSuccess', '')
            this.$refs.tableRequest.cleanSelected();
            this.getData()
            this.cancelCreated()
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.btnsRight[indexBtn].loading = false;
      }
    },
    sendDocumentFinish: async function (indexBtn) {
      try{
        this.btnsRight[indexBtn].loading = true;
        await this.getDataDetail(this.dataItem.id);
        if (this.pointsRegister.length===0){
          this.$emit("NotificationWarning","NO HAY PUNTOS DE DESCARGA")
          return
        }
        for (let i = 0; i < this.pointsRegister.length; i++) {
          for (let j = 0; j < this.pointsRegister[i].requirements.length; j++){
            for (let k = 0; k < this.pointsRegister[i].requirements[j].plants_requirement.length; k++){
              if (isNullBlankUndefined(this.pointsRegister[i].requirements[j].plants_requirement[k].freight)){
                this.$emit("NotificationWarning","FALTA COMPLETAR DATOS DE FLETE COMERCIAL")
                return
              }
            }
          }
        }
        if (this.actionQuotation === 'ENVIAR PARA CONFIRMACION'){
          const responseCommerical = await RequestRepository.getCommercialTermDocument(this.dataItem.id);
          if(responseCommerical.data.length === 0 && (isNullBlankUndefined(this.dataItem.commercial_conditions_text) || this.dataItem.commercial_conditions_text === "null")){
            this.$emit("NotificationWarning","NO SE HAN CARGADO ARCHIVOS DE CONDICIONES COMERCIALES")
            return
          }
          await RequestRepository.patch(this.dataItem.id, { state: "to_confirm" })
        } else if (this.actionQuotation === 'TERMINAR ATENCION'){
          await RequestRepository.patch(this.dataItem.id, { state: "attended" })
        }
        this.$refs.tableRequest.cleanSelected();
        this.$emit('NotificationSuccess', '')
        this.getData()
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.btnsRight[indexBtn].loading = false;
      }
    },
    sendDocumentToAttend: async function () {
      try{
        this.loadingBtn = true;
        await this.getDataDetail(this.dataItem.id);
        if (this.pointsRegister.length>0 && this.pointsRegister[0].requirements.length>0) {
          await RequestRepository.patch(this.dataItem.id, { state: "to_attend", revision_comment: this.commentQuotation })
          this.$emit('NotificationSuccess', '')
          this.dialogAddComment = false;
          this.commentQuotation = ''
          this.$refs.tableRequest.cleanSelected();
          this.getData()
        } else {
          this.$emit("NotificationWarning","No se han registrado puntos de descarga")
        }
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingBtn = false;
      }
    },
    closeDocumentRequest: async function () {
      try{
        this.loadingBtn = true;
        await this.getDataDetail(this.dataItem.id);
        await RequestRepository.patch(this.dataItem.id, { closure_type: this.dataItem.closure_type.pk, closure_comment: this.commentQuotation })
        this.$emit('NotificationSuccess', '')
        this.dialogCloseRequest = false;
        this.commentQuotation = ''
        this.$refs.tableRequest.cleanSelected();
        this.getData()
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingBtn = false;
      }
    },
    extendDocumentRequest: async function () {
      try{
        this.loadingBtn = true;
        await this.getDataDetail(this.dataItem.id);
        await RequestRepository.patch(this.dataItem.id, { finalization_date: this.newFinalizationDate, extension_comment:this.textFieldExtend.value})
        this.$emit('NotificationSuccess', '')
        this.dialogExtendExpiration = false;
        this.$refs.tableRequest.cleanSelected();
        this.getData()
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingBtn = false;
      }
    },
    rejectedDocument: async function () {
      try{
        this.loadingBtn = true;
        if (this.dataItem.state === 'under_review' || this.dataItem.state === 'to_attend') {
          await RequestRepository.patch(this.dataItem.id, {state: "rejected", rejection_comment: this.commentQuotation})
        } else if (this.dataItem.state === 'to_confirm') {
          await RequestRepository.patch(this.dataItem.id, {state: "to_attend", rejection_comment: this.commentQuotation})
        }
        this.$emit('NotificationSuccess', '')
        this.dialogAddComment = false;
        this.commentQuotation = ''
        this.$refs.tableRequest.cleanSelected();
        this.getData()
      } catch (error){
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingBtn = false;
      }
    },
    deletePointRegister: async function (index){
      try {
        if (!isNullBlankUndefined(this.pointsRegister[index].id)){
          RequestRepository.deleteDischargePoint(this.pointsRegister[index].id)
        }
        this.pointsRegister.splice(index, 1)
        this.dialogDelete = false
        this.$emit('NotificationSuccess', '')
      } catch {
        this.$emit('NotificationError', '')
      }
    },
    openDialogCompany(){
      this.dataItemCompany.company_identifier = {
        identifier_number:  "",
        code:  "",
        identifier_id: "",
        identifier: "",
        is_default: true,
        is_active: true
      }
      this.dialogAddCompany = true;
    },
    changeServiceTerm: async function (){
      if (isNullBlankUndefined(this.dataItem.service_term)){
        return
      }
      this.dataItemRequirement.service_term = this.dataItem.service_term
      this.dataItemRequirementDefault.service_term = this.dataItem.service_term
      for (let i = 0; i < this.pointsRegister.length; i++) {
        for(let j = 0; j < this.pointsRegister[i].requirements.length; j++){
          if (!isNullBlankUndefined(this.pointsRegister[i].requirements[j].service_term)){
            this.pointsRegister[i].requirements[j].service_term = this.dataItemRequirement.service_term
          }
          if (!isNullBlankUndefined(this.pointsRegister[i].requirements[j].service_term)
          &&!isNullBlankUndefined(this.pointsRegister[i].requirements[j].monthly_quantity)){
            this.pointsRegister[i].requirements[j].total =
                this.pointsRegister[i].requirements[j].monthly_quantity *
                this.pointsRegister[i].requirements[j].service_term
          }
        }
      }
      this.logSelect()
    },
    productInPlant(idProduct, idPlant){
      //for (let i = 0; i < this.pointsRegister.length; i++) {
      for(let j = 0; j < this.pointsRegister[this.indexRequirement].requirements.length; j++){
        if (this.pointsRegister[this.indexRequirement].requirements[j].plants_requirement.pk === idPlant
        && this.pointsRegister[this.indexRequirement].requirements[j].product.pk === idProduct){
          if (!this.modeEditRequirement){
            return true
          } else {
            return this.editedIndexRequirement !== j;
          }
        }
      }
      //}
      return false
    },
    filterProductMethod(){
      if (isNullBlankUndefined(this.dataItemRequirement.plants_requirement)){
        this.filterProduct = this.productList
        return
      }
      this.filterProduct = this.productList.filter((item)=>{
        return !this.productInPlant(item.pk, this.dataItemRequirement.plants_requirement.pk)
      })
    },
    clearMainPlant(){
      // for(let i = 0; i < this.dataItemRequirement.plant.length; i++){
      //   if (!isNullBlankUndefined(this.dataItemRequirement.plant_main)){
      //     if(this.dataItemRequirement.plant_main.pk == this.dataItemRequirement.plant[i].pk){
      //       this.dataItemRequirement.plant_main = null
      //       return true
      //     }
      //   }
      // }
      if (!isNullBlankUndefined(this.dataItemRequirement.plant_main)){
        if(!this.dataItemRequirement.plant.includes(this.dataItemRequirement.plant_main)){
          this.dataItemRequirement.plant_main = null
        }
        return true 
      }
    },
    checkMainPlant(){
      if(this.dataItemRequirement.main_plant){
        return false
      }
      for (let i = 0; i < this.pointsRegister.length; i++) {
        for(let j = 0; j < this.pointsRegister[i].requirements.length; j++){
          if (this.pointsRegister[i].requirements[j].product.pk
              === this.dataItemRequirement.product.pk &&
              this.pointsRegister[i].requirements[j].main_plant){
            return true
          }
        }
      }
      return false
    },
    getDataEmployee: async function (){
      const response = await PartyRepository.getUserParties()
      this.listEmployee = response.data.map((item)=>{
        return {
          name: item.name,
          pk: item.id,
          record_number: item.employee.record_number
        }
      })
      const responseSupervisor = await PartyRepository.getUserPartiesCarrier()
      this.listSupervisor = responseSupervisor.data.map((item)=>{
        return {
          name: item.name,
          pk: item.id,
          record_number: item.employee.record_number
        }
      })
    },
    getOriginPlant: async function () {
      const response = await PartyRepository.getOriginPlant()
      this.listOriginPlant = response.data
    },
    saveFreight: async function (item) {
      if(isNullBlankUndefined(item.suggested_freight_format)||item.suggested_freight_format === 0){
        this.$emit('NotificationError', 'INGRESE EL FLETE OBTENIDO PRIMERO')
        item.freight = null
        this.keyDATA++;
        return;
      }
      if(Number.parseFloat(item.freight) <= 0){
        this.$emit('NotificationError', 'NO ES UN NÚMERO VÁLIDO')
        item.freight = null
        this.keyDATA++;
        return;
      }
      if(Number.parseFloat(item.freight) < Number.parseFloat(item.suggested_freight_format)){
        this.$emit('NotificationError', 'EL FLETE COMERCIAL DEBE SER MAYOR O IGUAL AL FLETE OBTENIDO')
        item.freight = null
        this.keyDATA++;
        return;
      }
      if(this.actionQuotation === 'MODIFICAR FLETE'){
        if(isNullBlankUndefined(item.freight_comment)){
          this.$emit('NotificationError', 'INGRESE UN MOTIVO DE REAJUSTE')
          item.freight = null
          this.keyDATA++;
          return;
        }
      }
      this.loadingDataFreight = true;
      try {
        const formData = new FormData();
        formData.append("freight", item.freight)
        formData.append("freight_comment", item.freight_comment)
        await RequestRepository.patchChargePlant( formData, item.id)
        item.freight_format = item.freight
        this.$emit('NotificationSuccess', '')
        this.getData()
        this.getDataResumeFreight(this.dataItem.id)
      } catch (error) {
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingDataFreight = false;
      }
    },
    saveCommercialTermFile: async function (item) {
      try {
        await RequestRepository.postCommercialTermDocument(item)
        this.$emit('NotificationSuccess', '')
        //this.getDataResumeFreight(this.dataItem.id)
      } catch (error) {
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        const responseCommerical = await RequestRepository.getCommercialTermDocument(this.dataItem.id);
        this.commercialTermFile = [];
        this.commercialTerm = [];
        for (let i = 0; i < responseCommerical.data.length; i++) { 
          this.commercialTerm.push({
            id: responseCommerical.data[i].id,
            file_path: responseCommerical.data[i].file_path,
          })
        } 
      }
    },
    saveFreightSuggested: async function (item) {
      if(item.suggested_freight <= 0){
        this.$emit('NotificationError', 'NO ES UN NÚMERO VÁLIDO')
        item.suggested_freight = null
        this.keyDATA++;
        return;
      }
      if((!isNullBlankUndefined(item.freight_format)||item.freight_format!==0)
          && Number.parseFloat(item.freight_format) < Number.parseFloat(item.suggested_freight)){
        this.$emit('NotificationError', 'EL FLETE COMERCIAL DEBE SER MAYOR O IGUAL AL FLETE OBTENIDO')
        item.suggested_freight = null
        this.keyDATA++;
        return;
      }
      this.loadingDataFreight = true;
      try {
        await RequestRepository.patchChargePlant( { suggested_freight: item.suggested_freight}, item.id)
        item.suggested_freight_format = item.suggested_freight
        this.$emit('NotificationSuccess', '')
        this.getData()
        this.getDataResumeFreight(this.dataItem.id)
      } catch (error) {
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingDataFreight = false;
      }
    },
    applyFormatNumber(value){
      return  numeral(value).format('0,0.00')
    },
    applyFormatVolume(value){
      return  numeral(value).format('0,0')
    },
    closeAddFreight(){
      this.$refs.tableRequest.cleanSelected();
      this.dialogAddFreight = false;
      this.dateLimit = null
      this.commercialTerm = []
    },
    saveUploadedCommercialFiles(){
      for (let i = 0; i < this.commercialTermFile.length; i++) {
        if (isNullBlankUndefined(this.commercialTermFile[i].id)){
          let formData = new FormData();
          formData.append("request_id",this.dataItem.id)
          formData.append("file",this.commercialTermFile[i])
          this.saveCommercialTermFile(formData)
        }
      }
    },
    async saveTextCommercialTerm (id,comercialTermText) {
      try {
        if(comercialTermText === null){
          comercialTermText  = ""
          }
          this.loadingDataFreight = true;
          let formData = new FormData();
          formData.append("commercial_conditions_text", comercialTermText)
          await RequestRepository.patch(id,formData)
          this.$emit('NotificationSuccess', '')
          this.getData()
        }catch (error) {
        this.$emit('NotificationError', error.response.data.message)
      } finally {
        this.loadingDataFreight = false;
      }
      }, 
		removeCommercialTerm(index) {
			this.commercialTerm.splice(index, 1);
		},
    formatDate (date){
      const formatDate = moment(date).format("YYYY-MM-DD / h:mm:ss")
      return formatDate
    },
    addNewCompartmentDetail(item, id){  
      // Recibe la nueva medida de compartimento y el id, evalua el id si es identico 
      // para agregar la medida y mostrarlo como chips eliminables
        for (let i = 0; i < this.pointsRegister.length; i++) {
          if(this.pointsRegister[i].id == id){
            this.pointsRegister[i].number_compartments_detail.push(item)
          }
        }
      },
    //   checkValue(value1, value2, value3, boolean) {
    //   if (value1.length > 0 || value2.length > 0 || value3 !== null) {
    //     return this.textAreaEditable = true;
    //   } else if (boolean){
    //     return this.textAreaEditable=false
    //   }else {
    //     return false;
    //   }
    // }
  },
}
</script>
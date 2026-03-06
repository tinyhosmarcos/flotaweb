<template>
  <div>
    <table-view-layout
      ref="tableOperationDocument"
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
      :title-page="'OPERACIONES'"
      :item-key-table="'pk'"
      :tabs-filter-list="null"
      :btns-right="btnsRight"
      @pageSizeChange="methodPageSize"
    />
    <v-dialog v-model="dialogAddEdit" max-width="600" persistent>
      <v-card>
        <v-toolbar dark color="primary">
          <v-toolbar-title>{{ formTitle }}</v-toolbar-title>
          <v-spacer/>
          <v-btn icon dark @click="close">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-toolbar>
        <v-card-text>
          <v-form ref="formView" v-model="valid" lazy-validation @submit.prevent>
            <v-text-field
                v-model="dataItem.name"
                required="true"
                :rules="rule"
                dense
                label="NOMBRE"
                class="mx-3 mt-3"
                outlined
            />
            <v-combobox
                v-model="dataItem.companyObject"
                :items="companies"
                label="EMPRESA"
                return-object
                item-text="party"
                required="true"
                :rules="rule"
                item-value="pk"
                class="mx-3"
                dense
                outlined
            />
            <!--v-combobox
                v-model="dataItem.operation_chief"
                :items="[]"
                label="JEFE DE OPERACIÓN"
                return-object
                item-text="party"
                required="true"
                :rules="rule"
                item-value="pk"
                class="mx-3"
                dense
                outlined
            /-->
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer/>
          <v-btn color="primary" @click="save" :loading="loadingData">
            GUARDAR
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
    <v-dialog
        v-model="dialog"
        fullscreen
        hide-overlay
        transition="dialog-bottom-transition"
    >
      <v-card>
        <v-toolbar
            dark
            color="primary"
        >
          <v-btn
              icon
              dark
              @click="dialog = false"
          >
            <v-icon>mdi-close</v-icon>
          </v-btn>
          <v-toolbar-title>DETALLE DE OPERACIÓN: {{ dataItem.name }}</v-toolbar-title>
        </v-toolbar>
        <v-dialog
            v-model="dialogCategoryDriverRegimen"
            max-width="500px"
            persistent
        >
          <v-card>
            <v-card-title>
              CAMBIAR EL REGIMEN DE LOS CONDUCTORES
            </v-card-title>
            <v-card-text>
                <v-row>
                  <v-select
                      v-model="dataItemDriver.regime"
                      :items="regimes"
                      label="REGIMEN"
                      return-object
                      item-text="name"
                      required="true"
                      :rules="rule"
                      item-value="pk"
                      dense
                      outlined
                  />
                </v-row>
            </v-card-text>
            <v-card-actions>
              <v-spacer />
              <v-btn
                  text
                  @click="dialogCategoryDriverRegimen = false"
                  :disabled="loadingBtn"
              >
                CANCELAR
              </v-btn>
              <v-btn
                  color="primary"
                  text
                  @click="saveCategoryDrivers()"
                  :loading="loadingBtn"
              >
                GUARDAR
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-dialog>
        <!--v-card v-if="showSettings" class="mx-10 mt-10">
          <v-toolbar dense flat>
            <v-toolbar-title class="mx-5">OPCIONES</v-toolbar-title>
            <v-tooltip bottom>
              <template v-slot:activator="{ on, attrs }">
                <v-btn
                    icon
                    v-bind="attrs"
                    v-on="on"
                    :loading="loadingUpdateSettings"
                    @click="actionFormSettings()"
                >
                  <v-icon v-if="!editSettings">mdi-pencil-box</v-icon>
                  <v-icon v-else>mdi-content-save</v-icon>
                </v-btn>
              </template>
              <span>{{ actionMessage }}</span>
            </v-tooltip>
            <v-tooltip bottom v-if="editSettings">
              <template v-slot:activator="{ on, attrs }">
                <v-btn icon v-bind="attrs" v-on="on" @click="cancelEditSettings()">
                  <v-icon>mdi-cancel</v-icon>
                </v-btn>
              </template>
              <span>CANCELAR</span>
            </v-tooltip>
          </v-toolbar>
          <v-card-text>
            <v-row align="center" no-gutters class="mx-5">
              <v-col cols="auto" class="mx-10"> IGV ? </v-col>
              <v-col cols="auto">
                <v-switch
                    v-model="with_igv"
                    class="mx-5 my-0 pa-0"
                    :disabled="!editSettings"
                    color="primary"
                    hide-details
                />
                <v-text-field
                    v-if="with_igv"
                    v-model="dataItemSettings.igv"
                    dense
                    :disabled="!editSettings"
                    type="number"
                    outlined
                    style="max-width: 80px"
                    class="mt-5"
                />
              </v-col>
              <v-col cols="auto" class="mx-10"> VOLUMEN A 60 ? </v-col>
              <v-col cols="auto">
                <v-switch
                    v-model="dataItemSettings.fahrenheit_60"
                    class="mx-5 my-0 pa-0"
                    color="primary"
                    :disabled="!editSettings"
                    hide-details
                />
              </v-col>
            </v-row>
          </v-card-text>
        </v-card-->
        <v-data-table
            :items="methodologyList"
            :headers="headersMethodology"
            :loading="loadingMethodology"
            :height="200"
            :items-per-page="5"
            dense
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>METODOLOGIAS DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-dialog
                  v-model="dialogMethodologyOperation"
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
                      @click="addMethodologyOpenDialog"
                  >
                    AGREGAR
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleMINICRUD }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-form ref="formViewMethodology" v-model="validMINICRUD" lazy-validation @submit.prevent>
                      <v-select
                          v-model="dataItemMethodology.methodology"
                          label="METODOLOGIA"
                          :items="formMethodListEdit"
                          required="true"
                          outlined
                          item-value="id"
                          :disabled="modoEditMINICRUD"
                          item-text="name"
                          dense
                          :rules="rule"
                      />
                      <v-row class="d-flex flex-row-reverse">
                        <v-checkbox
                            v-model="dataItemMethodology.default"
                            class="mx-3"
                            label="POR DEFECTO?"
                            color="primary"
                            hide-details
                        />
                      </v-row>
                    </v-form>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeMethology()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        :disabled="!validMINICRUD"
                        @click="saveMethologyOperation()"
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
                small
                class="mr-2"
                @click="deleteItemMethodology(item)"
            >
              mdi-delete
            </v-icon>
          </template>
          <template v-slot:[`item.methodology`]="{ item }">
            <span v-if="item.methodology === 'comptometer'">
              Contómetro
            </span>
            <span v-if="item.methodology === 'weight'">
              Pesos
            </span>
            <span v-if="item.methodology === 'measuring_tape'">
              Wincha
            </span>
            <span v-if="item.methodology === 'grounded_tank'">
              Tanque a tierra
            </span>
          </template>
          <template v-slot:[`item.default`]="{ item }">
            <v-switch
                v-model="item.default"
                :loading="loadingMethodology"
                @change="patchDefaultItemMethodology(item)">
              mdi-check
            </v-switch>
          </template>
        </v-data-table>
        <v-data-table
            :items="productList"
            :headers="headersProduct"
            :loading="loadingProduct"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchProduct"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>PRODUCTOS DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchProduct"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogProductOperation"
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
                      @click="addProductOpenDialog"
                  >
                    AGREGAR
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleMINICRUD }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-form ref="formViewProduct" v-model="validMINICRUD" lazy-validation @submit.prevent>
                      <v-select
                          v-model="dataItemProduct.product"
                          label="PRODUCTO"
                          :items="formProductListEdit"
                          required="true"
                          return-object
                          outlined
                          item-value="id"
                          :disabled="modoEditMINICRUD"
                          item-text="name"
                          dense
                          :rules="rule"
                      />
                      <!--v-row class="d-flex flex-row-reverse">
                        <v-checkbox
                            v-model="dataItemRute.is_active"
                            class="mx-3"
                            label="ESTADO"
                            color="primary"
                            hide-details
                        />
                      </v-row-->
                    </v-form>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeProduct()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        :disabled="!validMINICRUD"
                        @click="saveProductOperation()"
                    >
                      GUARDAR
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-toolbar>
          </template>
          <template v-slot:item.actions="{ item }">
            <!--v-icon
                small
                class="mr-2"
                @click="editItemProduct(item)"
            >
              mdi-pencil
            </v-icon-->
            <v-icon
                small
                class="mr-2"
                @click="deleteItemProduct(item)"
            >
              mdi-delete
            </v-icon>
          </template>
          <!--template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template-->
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="ruteList"
            :headers="headersRute"
            :loading="loadingRute"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchRute"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>RUTAS DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchRute"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogRuteOperation"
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
                      @click="addRuteOpenDialog"
                  >
                    AGREGAR
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleMINICRUD }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-form ref="formViewRute" v-model="validMINICRUD" lazy-validation @submit.prevent>
                        <v-text-field
                            v-model="dataItemRute.name"
                            label="NOMBRE"
                            outlined
                            required="true"
                            dense
                            :rules="rule"
                        />
                        <v-text-field
                            v-model="dataItemRute.origin.name"
                            label="NOMBRE PUNTO ORIGEN"
                            outlined
                            required="true"
                            dense
                            :rules="rule"
                        />
                        <geolocation-field
                          :location="dataItemRute.location_origin.coordinates"
                          :label-geo="'ORIGEN GEOLOCALIZACION'"
                          @confirm="confirmOrigin"
                        />
                        <v-text-field
                            v-model="dataItemRute.destination.name"
                            label="NOMBRE PUNTO DESTINO"
                            outlined
                            required="true"
                            dense
                            :rules="rule"
                        />
                        <geolocation-field
                            :location="dataItemRute.location_destination.coordinates"
                            :label-geo="'DESTINO GEOLOCALIZACION'"
                            @confirm="confirmDestination"
                        />
                        <v-text-field
                            v-model="dataItemRute.days"
                            label="DÍAS"
                            outlined
                            type="number"
                            required="true"
                            dense
                            :rules="ruleNumberInt"
                        />
                      <v-row class="d-flex flex-row-reverse">
                        <v-checkbox
                            v-model="dataItemRute.is_active"
                            class="mx-3"
                            label="ESTADO"
                            color="primary"
                            hide-details
                        />
                      </v-row>
                    </v-form>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeRute()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        :disabled="!validMINICRUD"
                        @click="saveRuteOperation()"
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
                small
                class="mr-2"
                @click="editItemRute(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="pointRecipeList"
            :headers="headerspointRecipe"
            :loading="loadingpointRecipe"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchpointRecipe"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>PUNTOS DE DESCARGA DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchpointRecipe"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogPointRecipeOperation"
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
                      @click="addPointRecipeOpenDialog"
                  >
                    AGREGAR
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleMINICRUD }}</span>
                  </v-card-title>
                  <v-card-text>
                    <v-form ref="formViewPointRecipe" v-model="validMINICRUD" lazy-validation @submit.prevent>
                      <v-text-field
                          v-model="dataItemPointRecipe.name"
                          label="NOMBRE"
                          outlined
                          required="true"
                          dense
                          :rules="rule"
                      />
                      <geolocation-field
                          :location="dataItemPointRecipe.location.coordinates"
                          :label-geo="'GEOLOCALIZACION'"
                          @confirm="confirmOriginPointRecipe"
                      />
                      <v-row class="d-flex flex-row-reverse">
                        <v-checkbox
                            v-model="dataItemPointRecipe.is_active"
                            class="mx-3"
                            label="ESTADO"
                            color="primary"
                            hide-details
                        />
                      </v-row>
                    </v-form>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closePointRecipe()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        :disabled="!validMINICRUD"
                        @click="savePointRecipeOperation()"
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
                small
                class="mr-2"
                @click="editItemPointRecipe(item)"
            >
              mdi-pencil
            </v-icon>
            <!--v-icon
                small
                class="mr-2"
                @click="deleteItemPointRecipde(item)"
            >
              mdi-delete
            </v-icon-->
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="driverList"
            :headers="headersDriver"
            :loading="loadingDriver"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchDriver"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>CONDUCTORES DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchDriver"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-tooltip bottom>
                <template v-slot:activator="{ on, attrs }">
                  <v-btn
                      icon
                      v-bind="attrs"
                      v-on="on"
                      class="mx-2"
                      @click="dialogCategoryDriverRegimen = true"
                  >
                    <v-icon>mdi-read</v-icon>
                  </v-btn>
                </template>
                <span>REGIMEN POR CATEGORÍA</span>
              </v-tooltip>

              <v-dialog
                  v-model="dialogDriver"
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
                      @click="addDriverOpenDialog"
                  >
                    AGREGAR
                  </v-btn>
                </template>
                <v-card>
                  <v-card-title>
                    <span class="text-h5">{{ formTitleMINICRUD }}</span>
                  </v-card-title>
                  <v-card-text>
                      <v-form ref="formViewDriver" v-model="validMINICRUD" lazy-validation @submit.prevent>
                        <v-row>
                            <v-combobox
                                v-model="dataItemDriver.driver"
                                label="CONDUCTOR"
                                :items="formDriversListEdit"
                                item-text="name"
                                return-object
                                outlined
                                item-value="pk"
                                :disabled="modoEditMINICRUD"
                                required="true"
                                dense
                                :rules="rule"
                            />
                            <v-select
                                v-model="dataItemDriver.regime"
                                :items="regimes"
                                label="RÉGIMEN"
                                return-object
                                item-text="name"
                                item-value="pk"
                                dense
                                outlined
                            />
                        </v-row>
                        <v-row class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="dataItemDriver.is_active"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeDriver()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        :disabled="!validMINICRUD"
                        @click="saveDrivers()"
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
                small
                class="mr-2"
                @click="editItemDriver(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="unitList"
            :headers="headersUnit"
            :loading="loadingUnit"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchUnits"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>UNIDADES DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchUnits"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogUnit"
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
                      @click="addUnitOpenDialog"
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
                      <v-form ref="formViewUnit" v-model="validMINICRUD" lazy-validation @submit.prevent>
                        <v-row>
                            <v-combobox
                                v-model="dataItemUnit.transport_unit"
                                label="PLACA"
                                :items="formUnitListEdit"
                                maxlength="4"
                                item-value="pk"
                                :disabled="modoEditMINICRUD"
                                item-text="name"
                                return-object
                                required="true"
                                dense
                                :rules="rule"
                            />
                        </v-row>
                        <v-row class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="dataItemUnit.is_active"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeUnit()"
                    >
                      Cancelar
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveUnit()"
                    >
                      Guardar
                    </v-btn>
                  </v-card-actions>
                </v-card>
              </v-dialog>
            </v-toolbar>
          </template>
          <template v-slot:item.actions="{ item }">
            <v-icon
                small
                class="mr-2"
                @click="editItemUnit(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="supervisorList"
            :headers="headersSupervisor"
            :loading="loadingSupervisor"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchSupervisor"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>SUPERVISORES DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchSupervisor"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogSupervisor"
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
                      @click="addSupervisorOpenDialog"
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
                      <v-form ref="formViewSupervisor" v-model="validMINICRUD" lazy-validation @submit.prevent>
                        <v-row>
                          <v-col
                              cols="12"
                              sm="12"
                              md="12"
                          >
                            <v-select
                                v-model="dataItemSupervisor.supervisor"
                                label="SUPERVISOR"
                                :items="formSupervisorsListEdit"
                                required="true"
                                return-object
                                outlined
                                item-value="pk"
                                :disabled="modoEditMINICRUD"
                                item-text="name"
                                dense
                                :rules="rule"
                            />
                            <v-select
                                v-model="dataItemSupervisor.regime"
                                :items="regimes"
                                label="RÉGIMEN"
                                return-object
                                item-text="name"
                                required="true"
                                :rules="rule"
                                item-value="pk"
                                dense
                                outlined
                            />
                          </v-col>
                        </v-row>
                        <v-row class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="dataItemSupervisor.in_charge"
                              class="mx-3"
                              label="A CARGO?"
                              color="primary"
                              hide-details
                          />
                          <v-checkbox
                              v-model="dataItemSupervisor.is_active"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeSupervisors()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveSupervisors()"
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
                small
                class="mr-2"
                @click="editItemSupervisor(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
          <template v-slot:[`item.in_charge`]="{ item }">
            <v-icon v-if="item.in_charge === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="operatorList"
            :headers="headersOperator"
            :loading="loadingOperator"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchOperator"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>OPERADORES DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchOperator"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogOperator"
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
                      @click="addOperatorOpenDialog"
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
                      <v-form ref="formViewOperator" v-model="validMINICRUD" lazy-validation @submit.prevent>
                        <v-row>
                          <v-col
                              cols="12"
                              sm="12"
                              md="12"
                          >
                            <v-select
                                v-model="dataItemOperator.operator"
                                label="OPERADOR"
                                :items="formOperatorListEdit"
                                required="true"
                                return-object
                                outlined
                                item-value="pk"
                                :disabled="modoEditMINICRUD"
                                item-text="name"
                                dense
                                :rules="rule"
                            />
                            <v-select
                                v-model="dataItemOperator.regime"
                                :items="regimes"
                                label="RÉGIMEN"
                                return-object
                                item-text="name"
                                required="true"
                                :rules="rule"
                                item-value="pk"
                                dense
                                outlined
                            />
                          </v-col>
                        </v-row>
                        <v-row class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="dataItemOperator.is_active"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeOperators()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveOperators()"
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
                small
                class="mr-2"
                @click="editItemOperator(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
        <v-divider />
        <v-data-table
            :items="inspectorList"
            :headers="headersInspector"
            :loading="loadingInspector"
            :height="200"
            :items-per-page="5"
            dense
            :search="searchInspector"
            class="elevation-0 mx-10 mt-5"
        >
          <template v-slot:top>
            <v-toolbar flat>
              <v-toolbar-title>INSPECTORES DE LA OPERACIÓN</v-toolbar-title>
              <v-divider
                  class="mx-4"
                  inset
                  vertical
              />
              <v-spacer/>
              <v-text-field
                  v-model="searchInspector"
                  append-icon="mdi-magnify"
                  label="BUSCAR"
                  class="mx-2"
                  single-line
                  hide-details
              />
              <v-dialog
                  v-model="dialogInspector"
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
                      @click="addInspectorOpenDialog"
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
                      <v-form ref="formViewInspector" v-model="validMINICRUD" lazy-validation @submit.prevent>
                        <v-row>
                          <v-col
                              cols="12"
                              sm="12"
                              md="12"
                          >
                            <v-select
                                v-model="dataItemInspector.inspector"
                                label="INSPECTOR"
                                :items="formInspectorListEdit"
                                required="true"
                                return-object
                                outlined
                                item-value="pk"
                                :disabled="modoEditMINICRUD"
                                item-text="name"
                                dense
                                :rules="rule"
                            />
                            <!--v-select
                                v-model="dataItemInspector.regime"
                                :items="regimes"
                                label="REGIMEN"
                                return-object
                                item-text="name"
                                required="true"
                                :rules="rule"
                                item-value="pk"
                                dense
                                outlined
                            /-->
                          </v-col>
                        </v-row>
                        <v-row class="d-flex flex-row-reverse">
                          <v-checkbox
                              v-model="dataItemInspector.is_active"
                              class="mx-3"
                              label="ESTADO"
                              color="primary"
                              hide-details
                          />
                        </v-row>
                      </v-form>
                    </v-container>
                  </v-card-text>
                  <v-card-actions>
                    <v-spacer />
                    <v-btn
                        text
                        @click="closeInspectors()"
                    >
                      CANCELAR
                    </v-btn>
                    <v-btn
                        color="primary"
                        text
                        @click="saveInspectors()"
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
                small
                class="mr-2"
                @click="editItemInspectors(item)"
            >
              mdi-pencil
            </v-icon>
          </template>
          <template v-slot:[`item.is_active`]="{ item }">
            <v-icon v-if="item.is_active === true">
              mdi-check
            </v-icon>
            <v-icon v-else>
              mdi-close-circle-outline
            </v-icon>
          </template>
        </v-data-table>
      </v-card>
    </v-dialog>
    <v-dialog v-model="dialogProductVariation" max-width="800" persistent>
      <v-card class="pt-4">
        <v-card-text>
          <v-data-table
              :items="listProductVariation"
              :loading="loadingVariation"
              :headers="headerProductVariation"
              dense
              :search="searchVariation"
              class="elevation-0"
              :item-class="itemRowBackground"
          >
            <template v-slot:top>
              <v-toolbar flat>
                <v-toolbar-title>VARIACIÓN</v-toolbar-title>
                <v-divider
                    class="mx-4"
                    inset
                    vertical
                />
                <v-spacer/>
                <v-text-field
                    v-model="searchVariation"
                    append-icon="mdi-magnify"
                    label="BUSCAR"
                    class="mx-2"
                    single-line
                    hide-details
                />
                <v-dialog
                    v-model="dialogNewVariation"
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
                        @click="modelEditVariation = false; modoEditVariation = false"
                    >
                      AGREGAR
                    </v-btn>
                  </template>
                  <v-card>
                    <v-card-title>
                      <span class="text-h5">{{ formTitleVariation }}</span>
                    </v-card-title>
                    <v-card-text>
                      <v-container>
                        <v-form ref="formProductVariation" v-model="validMINICRUD" lazy-validation @submit.prevent>
                          <v-row>
                            <v-select
                                v-model="dataItemProductVariation.product"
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
                                v-model="dataItemProductVariation.permissible_variation"
                                label="VARIACIÓN PERMISIBLE"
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
                                    v-model="dataItemProductVariation.date_start"
                                    required="true"
                                    :rules="rule"
                                    dense
                                    readonly
                                    v-bind="attrs"
                                    v-on="on"
                                />
                              </template>
                              <v-date-picker
                                  no-title
                                  v-model="dataItemProductVariation.date_start"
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
                                    v-model="dataItemProductVariation.date_end"
                                    required="true"
                                    :rules="rule"
                                    :disabled="dataItemProductVariation.date_start === undefined
                                      || dataItemProductVariation.date_start === ''"
                                    dense
                                    readonly
                                    v-bind="attrs"
                                    v-on="on"
                                />
                              </template>
                              <v-date-picker
                                  no-title
                                  :min="dataItemProductVariation.date_start"
                                  v-model="dataItemProductVariation.date_end"
                                  color="primary"
                              >
                                <v-spacer />
                                <v-btn text @click="menu = false"> CANCELAR </v-btn>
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
                          @click="closeVariation()"
                      >
                        CANCELAR
                      </v-btn>
                      <v-btn
                          color="primary"
                          text
                          @click="saveVariation()"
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
                  @click="editItemVariation(item)"
              >
                mdi-pencil
              </v-icon>
            </template>
          </v-data-table>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="dialogProductVariation = false">CERRAR</v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </div>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader";
import {isNullBlankUndefined, isObject} from "../../util/reviewData";
import {mapState} from "vuex";
//import GeolocationField from "../../layouts/data/GeolocationField";
const OperationRepository = RepositoryFactory.get("operation");
const CompanyRepository = RepositoryFactory.get("company");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const PartyRepository = RepositoryFactory.get("party");
const ProductRepository = RepositoryFactory.get("product");
const BoletasDescargaRepository = RepositoryFactory.get("boletasDescarga");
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
    if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web')) {
      next();
    } else {
      next('401');
    }
  },
  watch: {
    limitDataTable(){
      this.getData();
    }
  },
  name: "Operaciones-List",
  components: {
    //GeolocationField,
    GeolocationField: () => import("../../layouts/data/GeolocationField.vue"),
    TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
  },
  computed:{
    ...mapState(["limitDataTable"]),
    formTitle() {
      return this.modoEdit === false
          ? "AGREGAR OPERACIÓN"
          : "EDITAR OPERACIÓN - (" + this.dataItem.name+")";
    },
    formTitleMINICRUD() {
      return this.modoEditMINICRUD === false
          ? "AGREGAR REGISTRO A LA OPERACIÓN"
          : "EDITAR REGISTRO DE LA OPERACIÓN";
    },
    formTitleVariation () {
      return this.modoEditVariation === false
          ? "INGRESAR NUEVA VARIACIÓN"
          : "EDITAR REGISTRO DE VARIACIÓN";
    },
    actionMessage() {
      return this.editSettings === false ? "EDITAR DATOS" : "GUARDAR";
    },
  },
  data: () => ({
    page: {
      title: "ListOperaciones",
    },
    selected: [],
    headersTable: FactoryHeader.get("listOperation"),
    dataTable: [],
    totalDataTable: 0,
    modoEditVariation: false,
    offsetDataTable: 0,
    itemsPage: [],
    rule: [(v) => !!v || "Este campo es requerido"],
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
        items: [],
        loading: false,
        show: true,
      },
    ],
    showPagination: false,
    loadingData: false,
    dialogEditView: false,
    dialog: false,
    valid: false,
    dialogSupervisor: false,
    dialogOperator: false,
    dialogDriver: false,
    dialogInspector: false,
    dialogUnit: false,
    validMINICRUD: false,
    modoEditMINICRUD: false,
    validOperator: false,
    modoEditOperator: false,
    validDriver: false,
    modoEditDriver: false,
    validUnit: false,
    modoEditUnit: false,
    loadingBtn: false,
    modoEdit: false,
    menuMap: false,
    dataItem: {
      name: "",
      companyObject:"",
      company: "",
      pk: "",
    },
    dataItemDefault: {
      name: "",
      companyObject:"",
      company: "",
      pk: ""
    },
    dialogAddEdit: false,
    tabsFilterList: [],
    methodologyList: [],
    listSelected: [],
    btnsRight: [],
    companies: [],
    supervisorList: [],
    loadingMethodology: false,
    headersMethodology: FactoryHeader.get('listMethodologyOperation'),
    headersSupervisor: FactoryHeader.get('listSupervisorOperation'),
    loadingSupervisor: false,
    operatorList: [],
    headersOperator: FactoryHeader.get('listOperatorOperation'),
    loadingOperator: false,
    driverList: [],
    headersDriver: FactoryHeader.get('listDriverOperation'),
    loadingDriver: false,
    unitList: [],
    headersUnit: FactoryHeader.get('listUnitOperation'),
    loadingUnit: false,
    headersInspector: FactoryHeader.get('listInspectorOperation'),
    loadingInspector: false,
    ruteList: [],
    headersRute: FactoryHeader.get('listRuteOperation'),
    loadingRute: false,
    dialogRuteOperation: false,
    searchRute: '',
    productList: [],
    headersProduct: FactoryHeader.get('listProductOperation'),
    searchProduct: '',
    dialogProductOperation: false,
    dialogMethodologyOperation: false,
    loadingProduct: false,
    dataItemProduct: {
      operation: '',
      operation_id: '',
      product: '',
      product_id: '',
      pk: '',
    },
    dataItemProductDefault: {
      operation: '',
      operation_id: '',
      product: '',
      product_id: '',
      pk: '',
    },
    inspectorList: [],
    dataItemRute: {
      pk: '',
      name:'',
      days: '',
      is_active: true,
      operation: '',
      operation_id: '',
      location_origin : {
        coordinates : []
      },
      location_destination : {
        coordinates : []
      },
      origin: {
        name: "",
        latitude: 0,
        longitude: 0,
        altitude: 0
      },
      destination: {
        name: "",
        latitude: 0,
        longitude: 0,
        altitude: 0
      }
    },
    dataItemRuteDefault: {
      pk: '',
      name:'',
      operation: '',
      days: '',
      operation_id: '',
      location_origin : {
        coordinates : []
      },
      location_destination : {
        coordinates : []
      },
      is_active: true,
      origin: {
        name: "",
        latitude: 0,
        longitude: 0,
        altitude: 0
      },
      destination: {
        name: "",
        latitude: 0,
        longitude: 0,
        altitude: 0
      }
    },
    dataItemDriver: {
      operation: '',
      driver: '',
      regime: null,
      pk: '',
      is_active: true,
    },
    dataItemDriverDefault: {
      operation: '',
      driver: '',
      regime: '',
      pk: '',
      is_active: true,
    },
    dataItemSupervisor: {
      operation: '',
      supervisor: '',
      regime: '',
      pk: '',
      is_active: true,
      in_charge: false,
    },
    dataItemSupervisorDefault: {
      operation: '',
      supervisor: '',
      regime: '',
      pk: '',
      is_active: true,
      in_charge: false,
    },
    dataItemOperator: {
      operation: '',
      operator: '',
      regime: '',
      pk: '',
      is_active: true,
    },
    dataItemOperatorDefault: {
      operation: '',
      operator: '',
      regime: '',
      pk: '',
      is_active: true,
    },
    dataItemUnit:{
      operation: '',
      transport_unit: '',
      pk: '',
      is_active: true,
    },
    dataItemUnitDefault:{
      operation: '',
      transport_unit: '',
      pk: '',
      is_active: true,
    },
    dataItemInspector:{
      operation: '',
      inspector: '',
      regime: '',
      pk: '',
      is_active: true,
    },
    dataItemInspectorDefault:{
      operation: '',
      inspector: '',
      regime: '',
      pk: '',
      is_active: true,
    },
    dataItemMethodology:{
      operation: '',
      methodology: '',
      pk: '',
      default: true,
    },
    dataItemMethodologyDefault:{
      operation: '',
      methodology: '',
      pk: '',
      default: true,
    },
    regimes: [],
    formSupervisorsList:[],
    formDriversList: [],
    formUnitList:[],
    formOperatorList: [],
    formSupervisorsListEdit:[],
    formDriversListEdit: [],
    formUnitListEdit:[],
    formOperatorListEdit: [],
    formInspectorListEdit:[],
    formInspectorList: [],
    formProductList:[],
    formProductListEdit:[],
    searchDriver: '',
    searchInspector: '',
    searchOperator: '',
    searchSupervisor: '',
    searchUnits: '',
    dialogCategoryDriverRegimen: false,
    dialogProductVariation: false,
    listProductVariation: [],
    loadingVariation: false,
    headerProductVariation: FactoryHeader.get('productVariation'),
    searchVariation: '',
    dialogNewVariation: false,
    ruleNumber: [
      (value) => value <= 100 && value >= 0 || "El número no es válido",
    ],
    ruleNumberInt: [
      (value) => value <= 100 && value >= 0 && (value%1) === 0 || "El número no es válido",
    ],
    products: [],
    menu2: false,
    menu: false,
    dataItemProductVariation: {
      pk:"",
      operation_id: "",
      operation: '',
      product_id: "",
      product: '',
      permissible_variation: 0.0,
      date_start: "",
      date_end: ""
    },
    dataItemProductVariationDefault: {
      pk:"",
      operation_id: "",
      operation: '',
      product_id: "",
      product: '',
      permissible_variation: 0.0,
      date_start: "",
      date_end: ""
    },
    today: new Date().toISOString().substr(0, 10),
    modelEditVariation: false,
    operationIDForm: -1,
    with_igv: false,
    editSettings: false,
    dataItemSettingsLocal: null,
    dataItemSettings: {
      pk: '',
      operation: '',
      fahrenheit_60: true,
      igv: 0.00,
    },
    loadingUpdateSettings: false,
    showSettings: true,
    formMethodList: [
      { id:"comptometer", name: "Contometro" },
      { id:"weight", name: "Pesos" },
      { id:"measuring_tape", name: "Wincha" },
      { id:"grounded_tank", name: "Tanque a tierra" },
    ],
    formMethodListEdit: [],
    pointRecipeList: [],
    headerspointRecipe: FactoryHeader.get('listPointRecipeOperation'),
    loadingpointRecipe: false,
    searchpointRecipe: '',
    dialogPointRecipeOperation: false,
    dataItemPointRecipe: {
      name: '',
      is_active: true,
      location : {
        coordinates : []
      },
      longitude: '',
      latitude: '',
      operation_id: '',
    },
    dataItemPointRecipeDefault: {
      name: '',
      is_active: true,
      location : {
        coordinates : []
      },
      longitude: '',
      latitude: '',
      operation_id: ''
    }
  }),
  created() {
    this.getData();
    this.getExtraDataProducts();
    this.btnsRight = [
      {
        icon: "mdi-plus",
        description: "AGREGAR",
        action: () => {
          this.modoEdit = false;
          this.dialogAddEdit = true;
        },
        show: true,
        ruleActivate: () => true,
      },
      {
        icon: "mdi-pencil",
        description: "EDITAR",
        action: (params) => {
          this.modoEdit = true;
          this.dialogAddEdit = true;
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.dataItem.companyObject = this.dataItem.company
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-engine-outline",
        description: "CONFIGURAR OPERACIÓN",
        action: (params) => {
          this.dataItem = JSON.parse(JSON.stringify(params[0]));
          this.operationIDForm = params[0].pk
          this.dialog = true;
          this.getSupervisor(this.dataItem.pk)
          this.getOperators(this.dataItem.pk)
          this.getInspectors(this.dataItem.pk)
          this.getDrivers(this.dataItem.pk)
          this.getUnits(this.dataItem.pk)
          this.getSettings(this.dataItem.pk)
          this.getRute(this.dataItem.pk)
          this.getProducts(this.dataItem.pk)
          this.getMethology(this.dataItem.pk)
          this.getPointRecipe(this.dataItem.pk)
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
      {
        icon: "mdi-stocking",
        description: "VARIACIÓN PERMISIBLE",
        action: (params) => {
          this.dialogProductVariation = true;
          this.getProductVariation(params[0].pk)
          this.operationIDForm = params[0].pk
        },
        show: true,
        ruleActivate: (data) => data.length === 1,
      },
    ]
    this.getExtraDataCompany();
  },
  methods: {
    confirmOriginPointRecipe(event){
      if(event.length > 0) {
        this.dataItemPointRecipe.latitude = event[0].toFixed(9);
        this.dataItemPointRecipe.longitude = event[1].toFixed(9);
        this.dataItemPointRecipe.location.coordinates = [event[0].toFixed(9),event[1].toFixed(9)]
      } else {
        this.dataItemPointRecipe.location.coordinates = []
      }
    },
    confirmOrigin(event){
      if(event.length > 0) {
        this.dataItemRute.origin.latitude = event[0].toFixed(9);
        this.dataItemRute.origin.longitude = event[1].toFixed(9);
        this.dataItemRute.location_origin.coordinates = [event[0].toFixed(9),event[1].toFixed(9)]
      } else {
        this.dataItemRute.location_origin.coordinates = []
      }
    },
    confirmDestination(event){
      if(event.length > 0) {
        this.dataItemRute.destination.latitude = event[0].toFixed(9)
        this.dataItemRute.destination.longitude = event[1].toFixed(9)
        this.dataItemRute.location_destination.coordinates = [event[0].toFixed(9),event[1].toFixed(9)]
      } else {
        this.dataItemRute.location_destination.coordinates = []
      }
    },
    getSupervisor: async function (operation) {
      this.loadingSupervisor = true;
      const response = await OperationRepository.getListOperationsSupervisor(operation);
      this.supervisorList = response.data;
      const supervisorResponse = await  PartyRepository.getSupervisorLite()
      this.formSupervisorsList = supervisorResponse.data;
      this.formSupervisorsListEdit = supervisorResponse.data;
      this.loadingSupervisor = false;
    },
    itemRowBackground(item) {
      if (!item) return;
      if (item.date_start <=  this.today && this.today <= item.date_end) return "style-1";
    },
    getRute: async function (operation) {
      this.loadingRute = true;
      const response = await OperationRepository.getRuteOperation(operation);
      this.ruteList = response.data;
      this.loadingRute = false;
    },
    getOperators: async function (operation) {
      this.loadingOperator = true;
      const response = await OperationRepository.getListOperationsOperator(operation);
      this.operatorList = response.data;
      const operatorResponse = await  PartyRepository.getOperatorLite()
      this.formOperatorList = operatorResponse.data;
      this.formOperatorListEdit = operatorResponse.data;
      this.loadingOperator = false;
    },
    getInspectors: async function (operation) {
      this.loadingInspector = true;
      const response = await OperationRepository.getListOperationsInspector(operation);
      this.inspectorList = response.data;
      const inspectorResponse = await  PartyRepository.getInspectorLite()
      this.formInspectorList = inspectorResponse.data;
      this.formInspectorListEdit = inspectorResponse.data;
      this.loadingInspector = false;
    },
    getDrivers: async function (operation) {
      this.loadingDriver = true;
      const response = await OperationRepository.getListOperationsDriver(operation);
      this.driverList = response.data;
      const driverResponse = await PartyRepository.getDriverLite()
      this.formDriversList = driverResponse.data;
      this.formDriversListEdit = driverResponse.data;
      this.loadingDriver = false;
    },
    getUnits: async function (operation) {
      this.loadingUnit = true;
      const response = await OperationRepository.getListOperationsUnit(operation);
      this.unitList = response.data;
      const unitResponse = await PartyRepository.getUnitsLite()
      this.formUnitList = unitResponse.data;
      this.formUnitListEdit = unitResponse.data;
      this.loadingUnit = false;
    },
    getExtraDataProducts: async function () {
      const response = await ProductRepository.getProducts();
      this.products = response.data;
      this.formProductListEdit = response.data;
    },
    addPointRecipeOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.dataItemPointRecipe.is_active = true;
    },
    addOperatorOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formOperatorListEdit = JSON.parse(JSON.stringify(this.formOperatorList));
      this.formOperatorListEdit = this.formOperatorListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.operatorList.length; i++){
          if (this.operatorList[i].name === item.name){
            in_array = true;
          }
        }
        return !in_array
      })
      this.dataItemOperator.is_active = true;
    },
    addInspectorOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formInspectorListEdit = JSON.parse(JSON.stringify(this.formInspectorList));
      this.formInspectorListEdit = this.formInspectorListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.inspectorList.length; i++){
          if (this.inspectorList[i].name === item.name){
            in_array = true;
          }
        }
        return !in_array
      })
      this.dataItemInspector.is_active = true;
    },
    addDriverOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formDriversListEdit = JSON.parse(JSON.stringify(this.formDriversList));
      this.formDriversListEdit = this.formDriversListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.driverList.length; i++){
          if (this.driverList[i].driver.party.name === item.name){
            in_array = true;
          }
        }
        return !in_array
      })
      this.dataItemDriver.is_active = true;
    },
    addSupervisorOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formSupervisorsListEdit = JSON.parse(JSON.stringify(this.formSupervisorsList));
      this.formSupervisorsListEdit = this.formSupervisorsListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.supervisorList.length; i++){
          if (this.supervisorList[i].supervisor.name === item.name){
            in_array = true;
          }
        }
        return !in_array
      })
      this.dataItemSupervisor.is_active = true;
    },
    addRuteOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.dataItemRute.is_active = true;
      this.dataItemRute.location_origin.coordinates = [0.0,0.0]
      this.dataItemRute.location_destination.coordinates = [0.0,0.0]
    },
    addProductOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formProductListEdit = JSON.parse(JSON.stringify(this.products));
      this.formProductListEdit = this.formProductListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.productList.length; i++){
          if (this.productList[i].product.name === item.name){
            in_array = true;
          }
        }
        return !in_array
      })
    },
    addMethodologyOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formMethodListEdit = JSON.parse(JSON.stringify(this.formMethodList));
      this.formMethodListEdit = this.formMethodListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.methodologyList.length; i++){
          if (this.methodologyList[i].methodology === item.id){
            in_array = true;
          }
        }
        return !in_array
      })
    },
    getPointRecipe: async function (operation) {
      this.loadingpointRecipe = true;
      const response = await BoletasDescargaRepository.getPointRecipeByOperation(operation);
      this.pointRecipeList = response.data;
      this.getExtraDataProducts()
      this.loadingpointRecipe = false;
    },
    getMethology: async function (operation) {
      this.loadingMethodology = true;
      const response = await OperationRepository.getListOperationsMethodology(operation);
      this.methodologyList = response.data;
      this.getExtraDataProducts()
      this.loadingMethodology = false;
    },
    getProducts: async function (operation) {
      this.loadingProduct = true;
      const response = await OperationRepository.getListOperationsProduct(operation);
      this.productList = response.data;
      this.getExtraDataProducts()
      this.loadingProduct = false;
    },
    addUnitOpenDialog: async function () {
      this.modoEditMINICRUD = false;
      this.formUnitListEdit = JSON.parse(JSON.stringify(this.formUnitList));
      this.formUnitListEdit = this.formUnitListEdit.filter((item)=>{
        let in_array
        for (let i = 0; i < this.unitList.length; i++){
          if (this.unitList[i].transport_unit.tractos[0].name === item.name){
            in_array = true;
          }
        }
        return !in_array
      })
      this.dataItemUnit.is_active = true;
    },
    getExtraDataCompany: async function () {
      const responseRegimens = await OperationRepository.getRegimens();
      this.regimes = responseRegimens.data;
      const response = await CompanyRepository.listCompanies();
      this.companies = [];
      this.fieldsFilter[1].items = [];
      let arrayCompany = response.data.filter(
          (item)=>{ return item.customer === true; }
      )
      for (let i = 0; i< arrayCompany.length;i++){
        this.companies.push({
          pk: arrayCompany[i].pk,
          party: arrayCompany[i].party.name
        })
        this.fieldsFilter[1].items.push({
          pk: arrayCompany[i].pk,
          name: arrayCompany[i].party.name
        })
      }
    },
    getData: async function () {
      this.loadingData = true;
      try {
        const response = await OperationRepository.getDataOperations(
          this.$store.state.limitDataTable,
          this.offsetDataTable,
          this.fieldsFilter[0].value,
          this.fieldsFilter[1].value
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
    methodPageSize(data) {
      this.offsetDataTable = data.start - 1;
      this.getData();
    },
    save: async function () {
      if (this.$refs.formView.validate()) {
        this.loadingData = true;
        try {
          this.dataItem.company = this.dataItem.companyObject.pk;
          if (!this.modoEdit) {
            await OperationRepository.postOperation(this.dataItem);
          } else {
            await OperationRepository.updateOperation(this.dataItem, this.dataItem.pk)
          }
          this.$emit('NotificationSuccess', '')
          this.close();
          this.$refs.tableOperationDocument.cleanSelected();
          this.getData();
        }catch (error) {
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
        this.$refs.formView.validate(true);
      }
    },
    closeRute(){
      this.dialogRuteOperation = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        //this.dataItemRute = Object.assign({}, this.dataItemRuteDefault)
        this.dataItemRute = JSON.parse(JSON.stringify(this.dataItemRuteDefault))
        this.dataItemRute.location_origin.coordinates = []
        this.dataItemRute.location_destination.coordinates = []
        //if (this.$refs.formViewRute !== null && this.$refs.formViewRute !== undefined) this.$refs.formViewRute.reset()
      })
    },
    closePointRecipe(){
      this.dialogPointRecipeOperation = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemPointRecipe = JSON.parse(JSON.stringify(this.dataItemPointRecipeDefault))
        this.dataItemPointRecipe.location.coordinates = []
      })
    },
    closeProduct(){
      this.dialogProductOperation = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemProduct = JSON.parse(JSON.stringify(this.dataItemProductDefault))
        //if (this.$refs.formViewRute !== null && this.$refs.formViewRute !== undefined) this.$refs.formViewRute.reset()
      })
    },
    closeMethology(){
      this.dialogMethodologyOperation = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemMethodology = JSON.parse(JSON.stringify(this.dataItemMethodologyDefault))
        //if (this.$refs.formViewRute !== null && this.$refs.formViewRute !== undefined) this.$refs.formViewRute.reset()
      })
    },
    close(){
      this.dialogAddEdit = false
      this.$nextTick(() => {
        this.modoEdit = false
        this.dataItem = Object.assign({}, this.dataItemDefault)
        if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset()
      })
    },
    savePointRecipeOperation: async function () {

      if(this.$refs.formViewPointRecipe.validate()){
        try {
          this.dataItemPointRecipe.operation_id = this.operationIDForm;
          if(!this.modoEditMINICRUD){
            await BoletasDescargaRepository.postPointRecipeOperation(this.dataItemPointRecipe);
          } else {
            await BoletasDescargaRepository.updatePointRecipeOperation(this.dataItemPointRecipe, this.dataItemPointRecipe.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closePointRecipe();
          this.getPointRecipe(this.operationIDForm)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewPointRecipe.validate(true);
      }
    },
    saveProductOperation: async function () {
      if(this.$refs.formViewProduct.validate()){
        try {
          this.dataItemProduct.operation_id = this.operationIDForm;
          let data = JSON.parse(JSON.stringify(this.dataItemProduct))
          data.product_id = data.product.id;
          if(!this.modoEditMINICRUD){
            await OperationRepository.postProductOperation(data);
          } else {
            await OperationRepository.updateProductOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeProduct();
          this.getProducts(this.operationIDForm)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewProduct.validate(true);
      }
    },
    saveMethologyOperation: async function () {
      if(this.$refs.formViewMethodology.validate()){
        try {
          this.dataItemMethodology.operation = this.operationIDForm;
          let data = JSON.parse(JSON.stringify(this.dataItemMethodology))
          if(!this.modoEditMINICRUD){
            await OperationRepository.postMethodologyOperation(data);
          } else {
            await OperationRepository.updateMethodologyOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeMethology();
          this.getMethology(this.operationIDForm)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewMethodology.validate(true);
      }
    },
    saveRuteOperation: async function () {
      if(this.$refs.formViewRute.validate()){
        try {
          this.dataItemRute.operation_id = this.operationIDForm;
          let data = JSON.parse(JSON.stringify(this.dataItemRute))
          if(!this.modoEditMINICRUD){
            await OperationRepository.postRuteOperation(data);
          } else {
            await OperationRepository.updateRuteOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeRute();
          this.getRute(this.operationIDForm)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewRute.validate(true);
      }
    },
    closeOperators(){
      this.dialogOperator = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemOperator = Object.assign({}, this.dataItemOperatorDefault)
        if (this.$refs.formViewOperator !== null && this.$refs.formViewOperator !== undefined) this.$refs.formViewOperator.reset()
      })
    },
    saveOperators: async function () {
      if(this.$refs.formViewOperator.validate()){
        try {
          let data = JSON.parse(JSON.stringify(this.dataItemOperator))
          if(isObject(data.operator)){
            data.operator = data.operator.pk;
          }
          if(isObject(data.regime)){
            data.regime = data.regime.pk;
          }
          data.operation = this.dataItem.pk
          if(!this.modoEditMINICRUD){
            await OperationRepository.postOperatorOperation(data);
          } else {
            await OperationRepository.updateOperatorOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeOperators();
          this.getOperators(this.dataItem.pk)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewOperator.validate(true);
      }
    },
    closeInspectors(){
      this.dialogInspector = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemInspector = Object.assign({}, this.dataItemInspectorDefault)
        if (this.$refs.formViewInspector !== null && this.$refs.formViewInspector !== undefined) this.$refs.formViewInspector.reset()
      })
    },
    saveInspectors: async function () {
      if(this.$refs.formViewInspector.validate()){
        try {
          let data = JSON.parse(JSON.stringify(this.dataItemInspector))
          if(isObject(data.inspector)){
            data.inspector = data.inspector.pk;
          }
          if(isObject(data.regime)){
            data.regime = data.regime.pk;
          }
          data.operation = this.dataItem.pk
          if(!this.modoEditMINICRUD){
            await OperationRepository.postInspectorOperation(data);
          } else {
            await OperationRepository.updateInspectorOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeInspectors();
          this.getInspectors(this.dataItem.pk)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewInspector.validate(true);
      }
    },
    closeSupervisors(){
      this.dialogSupervisor = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemDriver = Object.assign({}, this.dataItemSupervisorDefault)
        if (this.$refs.formViewSupervisor !== null && this.$refs.formViewSupervisor !== undefined) this.$refs.formViewSupervisor.reset()
      })
    },
    saveSupervisors: async function () {
      if(this.$refs.formViewSupervisor.validate()){
        try {
          let data = JSON.parse(JSON.stringify(this.dataItemSupervisor))
          if(isObject(data.supervisor)){
            data.supervisor = data.supervisor.pk;
          }
          if(isObject(data.regime)){
            data.regime = data.regime.pk;
          }
          data.operation = this.dataItem.pk
          if(!this.modoEditMINICRUD){
            await OperationRepository.postSupervisorOperation(data);
          } else {
            await OperationRepository.updateSupervisorOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeSupervisors();
          this.getSupervisor(this.dataItem.pk)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewSupervisor.validate(true);
      }
    },
    saveDrivers: async function () {
      if(this.$refs.formViewDriver.validate()){
        try {
          let data = JSON.parse(JSON.stringify(this.dataItemDriver))
          if(isObject(data.driver)){
            data.driver = data.driver.pk;
          }
          if(isObject(data.regime)){
            data.regime = data.regime.pk;
          }
          data.operation = this.dataItem.pk
          if(!this.modoEditMINICRUD){
            await OperationRepository.postDriverOperation(data);
          } else {
            await OperationRepository.updateDriverOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeDriver();
          this.getDrivers(this.dataItem.pk)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewDriver.validate(true);
      }
    },
    saveUnit: async function () {
      if(this.$refs.formViewUnit.validate()){
        try {
          let data = JSON.parse(JSON.stringify(this.dataItemUnit))
          if(isObject(data.transport_unit)){
            data.transport_unit = data.transport_unit.pk;
          }
          data.operation = this.dataItem.pk
          if(!this.modoEditMINICRUD){
            await OperationRepository.postUnitTransportOperation(data);
          } else {
            await OperationRepository.updatedUnitTransportOperation(data, data.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeUnit();
          this.getUnits(this.dataItem.pk)
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        }
      } else {
        this.$refs.formViewUnit.validate(true);
      }
    },
    closeDriver(){
      this.dialogDriver = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemDriver = Object.assign({}, this.dataItemDriverDefault)
        if (this.$refs.formViewDriver !== null && this.$refs.formViewDriver !== undefined) this.$refs.formViewDriver.reset()
      })
    },
    closeUnit(){
      this.dialogUnit = false
      this.$nextTick(() => {
        this.modoEditMINICRUD = false
        this.dataItemUnit = Object.assign({}, this.dataItemUnitDefault)
        if (this.$refs.formViewUnit !== null && this.$refs.formViewUnit !== undefined) this.$refs.formViewUnit.reset()
      })
    },
    deleteItemPointRecipde: async function (item) {
      this.loadingpointRecipe = true;
      await BoletasDescargaRepository.deletePointRecipeOperation(item.pk);
      this.getPointRecipe(this.operationIDForm)
      this.loadingpointRecipe = false;
    },
    deleteItemProduct: async function (item) {
      this.loadingProduct = true;
      await OperationRepository.deleteProductOperation(item.pk);
      this.getProducts(this.operationIDForm)
      this.loadingProduct = false;
    },
    editItemPointRecipe(item){
      this.modoEditMINICRUD = true;
      this.dataItemPointRecipe.pk = item.pk;
      this.dataItemPointRecipe.name = item.name;
      this.dataItemPointRecipe.is_active = item.is_active;
      this.dataItemPointRecipe.latitude = item.latitude;
      this.dataItemPointRecipe.longitude = item.longitude;
      this.dataItemPointRecipe.location.coordinates = [
        this.dataItemPointRecipe.latitude,
        this.dataItemPointRecipe.longitude
      ]
      this.dataItemPointRecipe.operation = item.operation;
      if(!isNullBlankUndefined(this.dataItemPointRecipe.operation)){
        this.dataItemPointRecipe.operation_id = this.dataItemPointRecipe.operation.pk
      }
      this.dialogPointRecipeOperation = true;
    },
    editItemRute(item){
      this.modoEditMINICRUD = true;
      this.dataItemRute.pk = item.pk;
      this.dataItemRute.name = item.name;
      this.dataItemRute.days = item.days;
      this.dataItemRute.is_active = item.is_active;
      this.dataItemRute.origin = item.origin;
      this.dataItemRute.destination = item.destination;
      this.dataItemRute.location_origin.coordinates = [
        this.dataItemRute.origin.latitude,
        this.dataItemRute.origin.longitude
      ]
      this.dataItemRute.location_destination.coordinates = [
        this.dataItemRute.destination.latitude,
        this.dataItemRute.destination.longitude
      ]
      this.dataItemRute.operation = item.operation;
      if(!isNullBlankUndefined(this.dataItemRute.operation)){
        this.dataItemRute.operation_id = this.dataItemRute.operation.pk
      }
      this.dialogRuteOperation = true;
    },
    editItemProduct(item){
      this.modoEditMINICRUD = true;
      this.formProductListEdit = JSON.parse(JSON.stringify(this.products));
      this.dataItemProduct = JSON.parse(JSON.stringify(item));
      if (this.formProductListEdit.indexOf(this.dataItemProduct.product)===-1){
        this.formProductListEdit.push(item.product)
      }
      this.dialogProductOperation = true;
    },
    deleteItemMethodology: async function (item) {
      this.loadingMethodology = true;
      await OperationRepository.deleteMethodologyOperation(item.pk);
      this.getMethology(this.operationIDForm)
      this.loadingMethodology = false;
    },
    patchDefaultItemMethodology: async function (item) {
      this.loadingMethodology = true;
      await OperationRepository.updateMethodologyOperation({default: item.default},item.pk);
      this.getMethology(this.operationIDForm)
      this.loadingMethodology = false;
    },
    editItemDriver(item){
      this.modoEditMINICRUD = true;
      this.formDriversListEdit = JSON.parse(JSON.stringify(this.formDriversList));
      this.dataItemDriver = JSON.parse(JSON.stringify(item));
      this.dataItemDriver.driver =  {
        pk: item.driver.id, name: item.driver.party.name
      }
      if (this.formDriversListEdit.indexOf(this.dataItemDriver.driver)===-1){
        this.formDriversListEdit.push({
          pk: item.driver.id, name: item.driver.party.name
        })
      }
      this.dialogDriver = true;
    },
    editItemSupervisor(item){
      this.modoEditMINICRUD = true;
      this.formSupervisorsListEdit = JSON.parse(JSON.stringify(this.formSupervisorsList));
      this.dataItemSupervisor = JSON.parse(JSON.stringify(item));
      this.dataItemSupervisor.supervisor =  {
        pk: item.supervisor.pk, name: item.supervisor.name
      }
      if (this.formSupervisorsListEdit.indexOf(this.dataItemSupervisor.supervisor)===-1){
        this.formSupervisorsListEdit.push({
          pk: item.supervisor.pk, name: item.supervisor.name
        })
      }
      this.dialogSupervisor = true;
    },
    editItemOperator(item){
      this.modoEditMINICRUD = true;
      this.formOperatorListEdit = JSON.parse(JSON.stringify(this.formOperatorList));
      this.dataItemOperator = JSON.parse(JSON.stringify(item));
      this.dataItemOperator.operator =  {
        pk: item.operator.pk, name: item.operator.name
      }
      if (this.formOperatorListEdit.indexOf(this.dataItemOperator.operator)===-1){
        this.formOperatorListEdit.push({
          pk: item.operator.pk, name: item.operator.name
        })
      }
      this.dialogOperator = true;
    },
    editItemInspectors(item){
      this.modoEditMINICRUD = true;
      this.formInspectorListEdit = JSON.parse(JSON.stringify(this.formInspectorList));
      this.dataItemInspector = JSON.parse(JSON.stringify(item));
      this.dataItemInspector.inspector =  {
        pk: item.inspector.pk, name: item.inspector.name
      }
      if (this.formInspectorListEdit.indexOf(this.dataItemInspector.inspector)===-1){
        this.formInspectorListEdit.push({
          pk: item.inspector.pk, name: item.inspector.name
        })
      }
      this.dialogInspector = true;
    },
    editItemUnit(item){
      this.modoEditMINICRUD = true;
      this.formUnitListEdit = JSON.parse(JSON.stringify(this.formUnitList));
      this.dataItemUnit = JSON.parse(JSON.stringify(item));
      this.dataItemUnit.transport_unit =  {
        pk: item.transport_unit.id, name: item.transport_unit.tractos[0].name
      }
      if (this.formUnitListEdit.indexOf(this.dataItemUnit.transport_unit)===-1){
        this.formUnitListEdit.push({
          pk: item.transport_unit.id, name: item.transport_unit.tractos[0].name
        })
      }
      this.dialogUnit = true;
    },
    editItemVariation (item) {
      // this.editedIndex = this.listProductVariation.indexOf(item)
      this.dataItemProductVariation = Object.assign({}, item)
      this.modelEditVariation = true;
      this.dialogNewVariation = true;
    },
    saveVariation: async function (){
      if (this.$refs.formProductVariation.validate()) {
        if (this.dataItemProductVariation.date_end < this.dataItemProductVariation.date_start) {
          this.$emit('NotificationWarning', 'LA FECHA DE FIN NO PUEDE SER MENOR A LA DE INICIO')
          return
        }
        this.loadingVariation = true;
        try {
          this.dataItemProductVariation.product_id = this.dataItemProductVariation.product.id
          this.dataItemProductVariation.operation_id = this.operationIDForm
          if (!this.modelEditVariation) {
            await OperationRepository.postProductVariation(this.dataItemProductVariation);
            this.getProductVariation(this.dataItemProductVariation.operation_id);
          } else {
            await OperationRepository.updateProductVariation(this.dataItemProductVariation, this.dataItemProductVariation.pk)
            this.getProductVariation(this.dataItemProductVariation.operation.pk);
          }
          this.$emit('NotificationSuccess', '')
          this.closeVariation();
          this.$refs.tableOperationDocument.cleanSelected();
        } catch (error) {
          try {
            this.$emit('NotificationError', error.response.data.message)
          } catch {
            this.$emit('NotificationError', '')
          }
        } finally {
          this.loadingVariation = false;
        }
      } else {
        this.$refs.formProductVariation.validate(true);
      }
    },
    closeVariation () {
      this.dialogNewVariation = false
      this.$nextTick(() => {
        let aux_operation = this.dataItemProductVariation.operation_id;
        this.dataItemProductVariation = JSON.parse(JSON.stringify(this.dataItemProductVariationDefault))
        this.dataItemProductVariation.operation_id = aux_operation;
        // this.editedIndex = -1
      });
      if (
          this.$refs.formProductVariation !== null &&
          this.$refs.formProductVariation !== undefined
      )
        this.$refs.formProductVariation.reset();
    },
    getProductVariation: async function (operation){
      this.loadingVariation = true
      const response = await OperationRepository.getProductVariation(operation, null)
      this.listProductVariation = response.data
      if (this.listProductVariation.length > 0) {
        this.dataItemProductVariation.date_start = this.listProductVariation[0].date_end
      }
      this.loadingVariation = false
    },
    saveCategoryDrivers: async function () {
      this.loadingBtn = true;
      try{
        let data = this.dataItemDriver.regime
        if(isObject(this.dataItemDriver.regime)){
          data = this.dataItemDriver.regime.pk;
        }
        for (let i = 0; i < this.driverList.length; i++) {
          await OperationRepository.updateDriverOperation(
              {regime: data}, this.driverList[i].pk);
          this.driverList[i].regime = this.dataItemDriver.regime
        }
        this.$emit('NotificationSuccess', '')
      } catch (e) {
        console.log(e)
      } finally {
        this.loadingBtn = false;
        this.dialogCategoryDriverRegimen = false;
      }
    },
    activeRows(item) {
      if (!item) return true;
      return item.date_end < this.today;
    },
    getSettings: async function (operation) {
      try {
        this.editSettings = false;
        const responseSettings = await OperationRepository.getSettings(operation);
        this.dataItemSettings = JSON.parse(JSON.stringify(responseSettings.data[0]))
        this.dataItemSettingsLocal = JSON.parse(JSON.stringify(responseSettings.data[0]))
        this.with_igv = this.dataItemSettings.igv !== "0.00";
        this.showSettings = true;
      } catch {
        this.showSettings = false;
      }
    },
    saveSettings: async function () {
      this.loadingUpdateSettings = true;
      try{
        const response = await OperationRepository.patchSettings(this.dataItemSettings, this.dataItemSettings.pk);
        this.dataItemSettingsLocal = JSON.parse(JSON.stringify(response.data))
        this.$emit("NotificationSuccess","")
      } catch (e) {
        this.$emit("NotificationError","")
      }
      this.loadingUpdateSettings = false;
    },
    actionFormSettings(){
      if(this.editSettings) {
        this.saveSettings();
      }
      this.editSettings = !this.editSettings;
    },
    cancelEditSettings() {
      this.editSettings = !this.editSettings;
      this.dataItemSettings = JSON.parse(JSON.stringify(this.dataItemSettingsLocal))
      this.with_igv = this.dataItemSettings.igv !== "0.00";
    },
  },
};
</script>
<style>
.style-1 {
  background-color: rgb(200, 238, 183);
}
</style>
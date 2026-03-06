<template>
	<div>
		<table-view-layout
			ref="tableCompanyContract"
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
			:show-pagination="showPagination"
			:title-page="'SERVICIOS DE TRANSPORTE TERRESTRE DE COMBUSTIBLES'"
			:item-key-table="'pk'"
			:tabs-filter-list="tabsFilterList"
			:btns-right="btnsRight"
			@pageSizeChange="methodPageSize"
		/>
		<modal-action-image
			:dialog="dialogClosedContract"
			:title-modal="'CIERRE DE CONTRATO'"
			:icon-modal="'mdi-lock'"
			:text-action="'CERRAR CONTRATO'"
			:text-field-area="textFieldAreaClosedContract"
			:show-actions="true"
			@cancel="dialogClosedContract = false"
			@submit="submitClosedContract"
		/>
		<v-dialog v-model="dialogDonwloadRecordConformity" max-width="500px" persistent>
			<v-card>
				<v-toolbar dark color="primary">
					<v-toolbar-title>DESCARGAR ACTA DE CONFORMIDAD</v-toolbar-title>
					<v-spacer />
					<v-btn
						@click="
							close();
							dialogDonwloadRecordConformity = false;
							record_conformity_signed = null;
						"
						icon
						dark
						:disabled="loadingData"
					>
						<v-icon>mdi-close</v-icon>
					</v-btn>
				</v-toolbar>
				<v-card-text>
					<v-list-item>
						<v-list-item-avatar>
							<v-icon class="blue lighten-1" dark> mdi-file-document </v-icon>
						</v-list-item-avatar>
						<v-list-item-title>
							<div class="d-flex align-center py-3">
								<div>
									<h4 class="font-weight-medium">ACTA DE CONFORMIDAD</h4>
								</div>
							</div>
						</v-list-item-title>
						<v-list-item-action>
							<v-btn icon download @click="downloadRecordConformity(dataItem.pk)" target="_blank">
								<v-icon color="grey">mdi-download</v-icon>
							</v-btn>
						</v-list-item-action>
					</v-list-item>
					<v-list-item
						v-if="
							dataItem.record_conformity_signed_path !== null &&
							dataItem.record_conformity_signed_path !== undefined &&
							dataItem.record_conformity_signed_path !== ''
						"
					>
						<v-list-item-avatar>
							<v-icon class="red lighten-1" dark> mdi-file-document </v-icon>
						</v-list-item-avatar>
						<v-list-item-title>
							<div class="d-flex align-center py-3">
								<div>
									<h4 class="font-weight-medium">ACTA DE CONFORMIDAD VISADA</h4>
								</div>
							</div>
						</v-list-item-title>
						<v-list-item-action>
							<v-btn icon download :href="dataItem.record_conformity_signed_path" target="_blank">
								<v-icon color="grey">mdi-download</v-icon>
							</v-btn>
						</v-list-item-action>
					</v-list-item>
					<v-row class="mt-4">
						<v-file-input
							v-model="record_conformity_signed"
							label="SUBIR NUEVA ACTA VISADA"
							dense
							accept=".pdf,.png"
							required="true"
							class="mx-3"
							outlined
						/>
					</v-row>
				</v-card-text>
				<v-card-actions>
					<v-spacer />
					<v-btn
						color="primary"
						@click="uploadVisaRecordConformity()"
						:disabled="loadingBtn || record_conformity_signed === null"
					>
						GUARDAR Y ACTUALIZAR
					</v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
		<v-dialog v-model="dialogDocConformed" max-width="1200" persistent scrollable>
			<v-card>
				<v-toolbar dark color="primary">
					<v-toolbar-title>ACTA DE CONFORMIDAD DE SERVICIO</v-toolbar-title>
					<v-spacer />
					<v-btn icon dark @click="closeRecordConformity" :disabled="loadingData">
						<v-icon>mdi-close</v-icon>
					</v-btn>
				</v-toolbar>
				<v-card-text>
					<v-row>
						<v-col cols="12" md="6" lg="6">
							<v-form ref="formViewGenerateActe" v-model="valid" lazy-validation @submit.prevent class="mt-3">
								<v-row class="ma-3">DESCRIPCION DEL SERVICIO</v-row>
								<v-row>
									<v-text-field
										v-model="dataDocConformed.process"
										label="PROCESO"
										dense
										:rules="rule"
										required="true"
										class="mx-3"
										outlined
									/>
									<v-file-input
										v-model="dataDocConformed.file"
										label="ARCHIVO"
										dense
										accept="pdf,png"
										required="true"
										class="mx-3"
										outlined
									/>
									<v-row
										v-if="
											dataDocConformed.file_path !== null &&
											dataDocConformed.file_path !== undefined &&
											dataDocConformed.file_path !== ''
										"
										class="mb-3 mx-3"
									>
										<v-chip-group column>
											<v-chip
												small
												label
												class="mb-3"
												dark
												color="primary"
												close
												close-icon="mdi-delete"
												@click="seeFile(dataDocConformed, 'file')"
											>
												{{ dataDocConformed.file_path.substring(dataDocConformed.file_path.lastIndexOf("/") + 1) }}
											</v-chip>
										</v-chip-group>
									</v-row>
									<v-text-field
										v-model="headContractInformation.amount_contract"
										dense
										disabled
										label="MONTO CONTRACTUAL"
										class="mx-3"
										outlined
									/>
									<v-text-field
										v-model="dataDocConformed.paid_amount"
										label="MONTO REAL"
										dense
										disabled
										:rules="rule"
										required="true"
										type="number"
										class="mx-3"
										outlined
									/>
									<v-text-field
										v-model="dataDocConformed.real_date_start"
										dense
										disabled
										label="FECHA DE INICIO REAL"
										class="mx-3"
										outlined
									/>
									<v-text-field
										v-model="dataDocConformed.real_date_end"
										label="FECHA DE FIN REAL"
										dense
										disabled
										class="mx-3"
										outlined
									/>
								</v-row>
								<vue-editor v-model="dataDocConformed.body_text" :editorToolbar="customToolbar"></vue-editor>
							</v-form>
						</v-col>
						<v-col cols="12" md="6" lg="6">
							<v-row class="my-3">
								<v-spacer />
								<v-btn text :loading="loadingData" @click="updatePreviewRecordConformity">
									<v-icon left> mdi-refresh </v-icon>
									ACTUALIZAR VISTA PREVIA
								</v-btn>
							</v-row>
							<iframe id="pdfPlayer" :src="recordConformityPdf" frameborder="0" width="100%" height="600px"> </iframe>
						</v-col>
					</v-row>
				</v-card-text>
				<v-card-actions>
					<v-spacer />
					<v-btn color="primary" @click="saveRecordConformity" :disabled="loadingData" :loading="loadingData">
						REGISTRAR Y DESCARGAR
					</v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
		<!-- Formulario Crear - Editar Contrato -->
		<v-dialog v-model="dialogAddEdit" max-width="1000" persistent>
			<v-card>
				<v-toolbar dark color="primary">
					<v-toolbar-title>{{ formTitle }}</v-toolbar-title>
					<v-spacer />
					<v-btn icon dark @click="close" :disabled="loadingData">
						<v-icon>mdi-close</v-icon>
					</v-btn>
				</v-toolbar>
				<v-card-text>
					<v-form ref="formView" v-model="valid" lazy-validation @submit.prevent class="mt-3">
						<v-row>
							<v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2">
								<v-text-field
									v-model="dataItem.number"
									required="true"
									:rules="rule"
									dense
									label="NÚMERO"
									class="mx-3 mt-3"
									outlined
								/>
								<v-text-field
									v-model="dataItem.description"
									required="true"
									:rules="rule"
									type="description"
									dense
									label="DESCRIPCIÓN"
									class="mx-3"
									outlined
								/>
								<v-text-field
									v-model="dataItem.name"
									required="true"
									:rules="rule"
									type="name"
									dense
									label="N° CONDICIONES TÉCNICAS"
									class="mx-3"
									outlined
								/>
								<v-text-field
									v-model="dataItem.amount"
									required="true"
									:rules="rule"
									type="number"
									dense
									label="MONTO CONTRACTUAL"
									class="mx-3"
									outlined
								/>
								<v-select
									v-model="dataItem.company"
									required="true"
									:rules="rule"
									:items="carriersE"
									item-text="name"
									item-value="pk"
									return-object
									dense
									label="CONTRATISTA"
									class="mx-3"
									outlined
									@change="getExtraDataOperationsByCarrier(dataItem.company)"
								/>
								<!-- <v-text-field
									v-model="dataItem.route"
									required="true"
									:rules="rule"
									dense
									label="RUTA"
									class="mx-3"
									outlined
								/>
								<v-text-field
									v-model="dataItem.flete"
									required="true"
									:rules="rule"
									dense
									label="FLETE"
									class="mx-3"
									outlined
								/>
								<v-select
									v-model="dataItem.commercial_section"
									:items="item_commercial_section"
									required="true"
									:rules="rule"
									dense
									label="SECTOR COMERCIAL"
									class="mx-3"
									outlined
								/> -->
							</v-col>

							<v-col cols="12" :md="6" :lg="6" sm="12" class="pa-2 mt-3">
								<!-- <v-text-field
									v-model="dataItem.contractual_volume"
									required="true"
									:rules="rule"
									dense
									label="VOLUMEN CONTRACTUAL"
									class="mx-3"
									outlined
								/> -->
								<v-combobox
									v-model="dataItem.operation"
									required="true"
									:rules="rule"
									:loading="loadingCarriers"
									multiple
									:items="operacionesE"
									item-text="name"
									:disabled="
										dataItem.company === null ||
										dataItem.company === undefined ||
										dataItem.company === '' ||
										loadingCarriers
									"
									item-value="pk"
									dense
									return-object
									label="OPERACIÓN"
									class="mx-3"
									outlined
								/>
								<v-menu
									v-model="menuRegisterExpeditionDate"
									:close-on-content-click="false"
									transition="scale-transition"
									offset-y
									max-width="290px"
									min-width="auto"
								>
									<template v-slot:activator="{ on, attrs }">
										<v-text-field
											v-model="dataItem.expedition_date"
											label="FECHA DE EMISIÓN"
											prepend-icon="mdi-calendar"
											readonly
											dense
											:rules="rule"
											class="mx-3"
											outlined
											v-bind="attrs"
											v-on="on"
										/>
									</template>
									<v-date-picker required="true" v-model="dataItem.expedition_date" no-title color="primary">
										<v-spacer />
										<v-btn text color="primary" @click="menuRegisterExpeditionDate = false"> OK </v-btn>
									</v-date-picker>
								</v-menu>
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
											v-model="dataItem.expiration_date"
											label="FECHA DE VENCIMIENTO"
											prepend-icon="mdi-calendar"
											class="mx-3"
											readonly
											dense
											:rules="rule"
											outlined
											v-bind="attrs"
											v-on="on"
										/>
									</template>
									<v-date-picker required="true" v-model="dataItem.expiration_date" no-title color="primary">
										<v-spacer />
										<v-btn text color="primary" @click="menuRegisterExpirationDate = false"> OK </v-btn>
									</v-date-picker>
								</v-menu>
								<v-card-subtitle class="py-1"> MOTIVO DE CIERRE </v-card-subtitle>
								<v-row>
									<v-col class="text-left my-1 py-1">
										<v-checkbox class="my-0"  v-model="dataItem.closed_date" label="CIERRE POR FECHA"></v-checkbox>
									</v-col>
									<v-col class="text-right my-1 py-1">
										<v-checkbox class="my-0" v-model="dataItem.closed_amount" label="CIERRE POR MONTO"></v-checkbox>
									</v-col>
								</v-row>
								<!-- Campo tipo de contrato en Agregar Contrato -->
								<v-card-subtitle class="py-1"> TIPO DE CONTRATO </v-card-subtitle>
								<v-radio-group v-model="radioGroup" row class="ml-3">
										<v-radio label="DIRECTO" value="direct"></v-radio>
										<v-radio label="DIRECTO EXTRAORDINARIO" value="contingency"></v-radio>
								</v-radio-group>
							</v-col>
							<!-- CONTENEDOR -->
						</v-row>
					</v-form>
				</v-card-text>
				<v-divider />
				<v-card-actions>
					<v-spacer />
					<v-btn color="primary" @click="save" :disabled="loadingData" :loading="loadingData"> GUARDAR </v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
		<!-- Listado de Contratos de Transporte Dialogo Confirmar Eliminar -->
		<v-dialog v-model="dialogDelete" max-width="500px" persistent>
			<v-card>
				<v-card-title> ELIMINAR REGISTRO </v-card-title>
				<v-card-text> ¿ESTA SEGURO DE QUE QUIERE ELIMINAR ESTE REGISTRO? </v-card-text>
				<v-card-actions>
					<v-spacer />
					<v-btn text @click="close" :disabled="loadingBtn"> CANCELAR </v-btn>
					<v-btn color="primary" text @click="deleteDoc()" :loading="loadingBtn"> ELIMINAR </v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
		<v-dialog v-model="dialogControl" fullscreen hide-overlay transition="dialog-bottom-transition">
			<modal-action-image
				:dialog="dialogUploadProgram"
				:title-modal="'CARGA MASIVA DE GUIAS PARA CONTRATO'"
				:icon-modal="'mdi-upload'"
				:file-input="fileInput"
				:radio-options="radioOptions"
				:text-action="'SUBIR ARCHIVO'"
				:show-actions="true"
				@cancel="
					dialogUploadProgram = false;
					fileInput.value = null;
					radioOptions.group = 'comptometer';
				"
				@submit="submitUploadProgram"
			/>
			<!-- Modal Subir Archivo al registro -->
			<modal-action-image
				:dialog="dialogUploadFile"
				:title-modal="'SUBIR ARCHIVO AL REGISTRO'"
				:icon-modal="'mdi-file-image'"
				:file-input="fileInputDoc"
				:text-action="'SUBIR ARCHIVO'"
				item-value="uploadDocumentKey"
				:show-actions="true"
				@cancel="
					dialogUploadFile = false;
					fileInputDoc.value = null;
				"
				@submit="submitContractDocument"
			/>
			<!-- Fin Subir Archivo al registro -->
			<modal-action-image
				:dialog="dialogConfirmAction"
				:title-modal="'CONFIRMAR'"
				:subtitle-modal="subtitleModal"
				:icon-modal="'mdi-arrow-collapse-down'"
				:text-action="'CONTINUAR'"
				:show-actions="true"
				@cancel="dialogConfirmAction = false"
				@submit="submitChangeState"
			/>
			<v-dialog v-model="dialogShowErrros" max-width="600" persistent>
				<v-card class="mx-auto" tile>
					<v-list rounded>
						<v-subheader>RESUMEN DE RESULTADOS DE CARGA DE DATOS</v-subheader>
						<v-list-item-group color="primary">
							<v-list-item v-for="(item, i) in listErrors" :key="i">
								<v-list-item-icon>
									<v-icon v-text="item.icon"></v-icon>
								</v-list-item-icon>
								<v-list-item-content>
									<v-list-item-title v-text="item.text"></v-list-item-title>
									<v-list-item-subtitle class="text-wrap" v-for="(errors, index) in item.detail" :key="errors + index">
										{{ errors }}
									</v-list-item-subtitle>
								</v-list-item-content>
							</v-list-item>
						</v-list-item-group>
					</v-list>
					<v-card-actions>
						<v-spacer></v-spacer>
						<v-btn
							text
							@click="
								dialogShowErrros = false;
								fileInput.value = null;
							"
							>OK</v-btn
						>
					</v-card-actions>
				</v-card>
			</v-dialog>
			<!-- Ventana Emergente Control de Contrato: # -->
			<v-card>
				<v-toolbar dark color="primary">
					<v-btn
						icon
						dark
						@click="
							dialogControl = false;
							close();
						"
					>
						<v-icon>mdi-close</v-icon>
					</v-btn>
					<v-toolbar-title>
						CONTROL DE CONTRATO: {{ dataItemDetail.number }}
						<v-spacer></v-spacer>
						{{ dataItemDetail.description | uppercase }}
						</v-toolbar-title>
					<v-spacer></v-spacer>
				</v-toolbar>
				<v-row>
					<!-- Datos Generales y resumen de Estado del contrato -->
					<v-col
						v-show="$vuetify.breakpoint.mdAndUp"
						cols="12"
						md="3"
						class="pt-3 pr-0 pl-0"
						style="border-left: solid 1px #d7dbdd"
					>
					<!-- Control ejecución - Columna Resumen -->
						<v-row> 
							<v-sheet id="scrolling-techniques-7" class="overflow-y-auto" max-height="700">
								<v-container style="height: 700px">
									<v-list three-line subheader>
										<v-banner two-line>
											<v-avatar slot="icon" color="primary accent-4" size="40">
												<v-icon icon="mdi-lock" color="white"> mdi-truck </v-icon>
											</v-avatar>
											DATOS GENERALES Y RESUMEN DE ESTADO DEL CONTRATO
										</v-banner>
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title v-if="!flagExcese"> ESTADO ({{ advance }} %) </v-list-item-title>
												<v-list-item-title v-else> ESTADO (COMPLETADO EXCESOS ENCONTRADOS) </v-list-item-title>
												<v-list-item-subtitle>
													<v-progress-linear color="primary" height="10" :value="advance" striped class="ml-0 mr-0" />
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>VIGENCIA CONTRACTUAL</v-list-item-title>
												<v-list-item-subtitle
													v-if="
														dataItemDetail.expedition_date !== undefined && dataItemDetail.expiration_date !== undefined
													"
												>
													{{ dataItemDetail.expedition_date }} / {{ dataItemDetail.expiration_date }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title> SUBCONTRATO ({{ subcarrierPercentage }} %) </v-list-item-title>
												<v-list-item-subtitle>
													<v-progress-linear
														color="secondary"
														height="10"
														:value="subcarrierPercentage"
														striped
														class="ml-0 mr-0"
													/>
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<!--v-list-item>
                      <v-list-item-content>
                        <v-list-item-title>CLIENTE</v-list-item-title>
                        <v-list-item-subtitle class="d-flex flex-row-reverse">
                          <v-chip
                              color="primary"
                              outlined
                          >
                            {{ dataItem.operation.name }}
                          </v-chip>
                        </v-list-item-subtitle>
                      </v-list-item-content>
                    </v-list-item-->
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>OPERACIÓN</v-list-item-title>
												<v-list-item-subtitle
													v-if="dataItemDetail.operation !== undefined && dataItemDetail.operation.length > 0"
												>
													<v-chip class="ma-1" label v-for="(op, index) of dataItemDetail.operation" :key="op + index">
														{{ op.name }}
													</v-chip>
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>PRODUCTO</v-list-item-title>
												<v-list-item-subtitle>
													<v-chip class="ma-1" label v-for="(product, index) of productList" :key="product + index">
														{{ product }}
													</v-chip>
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>CONTRATISTA</v-list-item-title>
												<v-list-item-subtitle class="d-flex flex-row-reverse">
													<v-chip
														v-if="dataItemDetail.company !== undefined"
														color="primary"
														outlined
														style="font-size: large"
													>
														{{ dataItemDetail.company.party }}
													</v-chip>
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>VOLUMEN ACUMULADO (OBS)</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													{{ volumeAcumulateOBS }} gL
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>VOLUMEN ACUMULADO (60°)</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													{{ volumeAcumulate60 }} gL
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>VOLUMEN TOTAL ACUMULADO</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													{{ volumeAcumulate }} gL
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>MONTO CONTRACTUAL</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													S/{{ dataItemDetail.amount_contract_calcule_format_summary }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>MONTO TOTAL ACUMULADO</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													S/{{ dataItemDetail.amount_acum_calcule_format_summary }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>SALDO</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													S/{{ balance }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>NÚMERO DE GUÍAS</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													{{ dataItemDetail.summary.total_guides }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>NÚMERO DE UNIDADES</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													{{ dataItemDetail.summary.transport_units }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item>
											<v-list-item-content>
												<v-list-item-title>NÚMERO DE CONDUCTORES</v-list-item-title>
												<v-list-item-subtitle v-if="dataItemDetail.summary !== undefined">
													{{ dataItemDetail.summary.drivers }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
										<v-divider />
										<v-list-item
											v-if="
												dataItem.finalization_reason !== null &&
												dataItem.finalization_reason !== undefined &&
												dataItem.finalization_reason !== ''
											"
										>
											<v-list-item-content>
												<v-list-item-title>RAZON DE CIERRE DE CONTRATO</v-list-item-title>
												<v-list-item-subtitle>
													{{ dataItem.finalization_reason }}
												</v-list-item-subtitle>
											</v-list-item-content>
										</v-list-item>
									</v-list>
								</v-container>
							</v-sheet>
						</v-row>
					</v-col>
					<!-- Fin Datos Generales y resumen de Estado del contrato -->
					<!-- Registro Acumulado -->
					<v-col cols="12" md="9" class="pt-0 pr-0 pl-0">
						<!-- Línea 732 recibe evento click de TableviewLayout -->
						<table-view-layout
							ref="tableControlContract"
							:data-table="itemsControl"
							:limit-data="11"
							:total-data="totalDataTableControl"
							:headers-table="headersControl"
							:fields-filter="fieldsFilterControl"
							:show-btn-refresh="true"
							:show-btn-filter="true"
							:show-btn-expand="false"
							:show-btn-config="true"
							:show-select="true"
							:items-page="itemsPageControl"
							:method-filter="getControlContract"
							:loading-data="loadingControl"
							:show-pagination="showPaginationControl"
							:title-page="'REGISTRO ACUMULADO'"
							:item-key-table="'pk'"
							:tabs-filter-list="null"
							:btns-right="btnsRightContract"
							@disabledClear="changeDisabled"
							@pageSizeChange="methodPageSizeControl"
							@deleteFile="deleteDocument"
						/>
					</v-col>
					<!-- Fin Registro Acumulado -->
				</v-row>
			</v-card>
			<!-- Fin Ventana Emergente Control de Contrato: # -->
		</v-dialog>
		<v-dialog v-model="dialogUploadDocuments" max-width="600px" persistent>
			<v-card v-if="dataUser.user.company.type === 'carrier'">
				<v-toolbar dark color="primary">
					<v-toolbar-title>DOCUMENTOS DE CONTRATO</v-toolbar-title>
					<v-spacer />
					<!-- Store data from obtained from getContractFiles() -->
					<v-btn
						@click="
							contract_file = [];
							tdr_file = [];
							report_file = [];
							another_file = []

							contract_file_path = [];
							tdr_file_path = [];
							report_file_path = [];
							another_file_path = []
							dialogUploadDocuments = false;
						"
						icon
						dark
						:disabled="loadingData"
					>
						<v-icon>mdi-close</v-icon>
					</v-btn>
				</v-toolbar>
				<v-container fluid>
					<v-row>
						<v-col cols="4">
							<div class="d-flex align-center py-3">
								<div>
									<h3 class="font-weight-medium">CONTRATO</h3>
								</div>
							</div>
						</v-col>
						<v-col cols="8" class="text-right">
							<v-chip
								label
								v-model="contract_file_path"
								v-for="(file, index) in contract_file_path"
								:key="index"
								class="mb-3 mx-1 mt-2"
								dark
								color="primary"
								@click="seeFile(index, 'file')"
								>
									<v-tooltip top>
									<template v-slot:activator="{ on, attrs }">
									<v-icon left v-bind="attrs" v-on="on">
										mdi-file-document
									</v-icon>
									</template>
										<span>{{file.file_path.substring(file.file_path.lastIndexOf('/')+1)}}</span>
									</v-tooltip>
								</v-chip>
						</v-col>
					</v-row>
					<v-divider></v-divider>
					<v-row>
						<v-col cols="4">
							<div class="d-flex align-center py-3">
								<div>
									<h3 class="font-weight-medium">TDR</h3>
								</div>
							</div>
						</v-col>
						<v-col cols="8" class="text-right">
							<v-chip
								label
								v-model="tdr_file_path"
								v-for="(file, index) in tdr_file_path"
								:key="index"
								class="mb-3 mx-1 mt-2"
								dark
								color="primary"
								@click="seeFile(index, 'tdr')"
								>
									<v-tooltip top>
									<template v-slot:activator="{ on, attrs }">
									<v-icon left v-bind="attrs" v-on="on">
										mdi-file-document
									</v-icon>
									</template>
										<span>{{file.file_path.substring(file.file_path.lastIndexOf('/')+1)}}</span>
									</v-tooltip>
								</v-chip>
						</v-col>
					</v-row>
					<v-divider></v-divider>
				</v-container>
			</v-card>
			<v-card v-else>
				<v-toolbar dark color="primary">
					<v-toolbar-title>DOCUMENTOS DE CONTRATO</v-toolbar-title>
					<v-spacer />
					<!-- Store data from obtained from getContractFiles() -->
					<v-btn
						@click="
							contract_file = [];
							tdr_file = [];
							report_file = [];
							another_file = []
							contract_file_path = [];
							tdr_file_path = [];
							report_file_path = [];
							another_file_path = []
							dialogUploadDocuments = false;
						"
						icon
						dark
						:disabled="loadingData"
					>
						<v-icon>mdi-close</v-icon>
					</v-btn>
				</v-toolbar>
				<v-card-text>
					<v-container fluid>
						<v-row>
							<v-col cols="4">
								<div class="d-flex align-center py-3">
									<div>
										<h3 class="font-weight-medium">CONTRATO</h3>
									</div>
								</div>
							</v-col>
							<v-col cols="8" class="text-right">
								<v-file-input
									label="SUBIR ARCHIVO"
									outlined
									hide-details
									dense
									chips
									multiple
									v-model="contract_file"
								>
									<template v-slot:selection="{  index, text }">
										<v-chip small color="primary" close @click:close="removeContractChips(index)">
											{{ text }}
										</v-chip>
									</template>
								</v-file-input>
								<v-chip
									label
									v-model="contract_file_path"
									v-for="(file, index) in contract_file_path"
									:key="index"
									class="mb-3 mx-1 mt-2"
									dark
									color="primary"
									close
									close-icon="mdi-delete"
									@click="seeFile(index, 'file')"
									@click:close="
										dialogDeleteDoc = true;
										key = file.id;
										fileType = 'contract';
									"
									>
										<v-tooltip top>
										<template v-slot:activator="{ on, attrs }">
										<v-icon left v-bind="attrs" v-on="on">
											mdi-file-document
										</v-icon>
										</template>
											<span>{{file.file_path.substring(file.file_path.lastIndexOf('/')+1)}}</span>
										</v-tooltip>
									</v-chip>
							</v-col>
						</v-row>
						<v-divider></v-divider>
						<v-row>
							<v-col cols="4">
								<div class="d-flex align-center py-3">
									<div>
										<h3 class="font-weight-medium">TDR</h3>
									</div>
								</div>
							</v-col>
							<v-col cols="8" class="text-right">
								<v-file-input
									label="SUBIR ARCHIVO"
									outlined
									hide-details
									dense
									chips
									multiple
									v-model="tdr_file"
								>
									<template v-slot:selection="{  index, text }">
										<v-chip small color="primary" close @click:close="removeTdrChips(index)">
											{{ text }}
										</v-chip>
									</template>
								</v-file-input>
								<v-chip
									label
									v-model="tdr_file_path"
									v-for="(file, index) in tdr_file_path"
									:key="index"
									class="mb-3 mx-1 mt-2"
									dark
									color="primary"
									close
									close-icon="mdi-delete"
									@click="seeFile(index, 'tdr')"
									@click:close="
										dialogDeleteDoc = true;
										key = file.id;
										fileType = 'tdr';
									"
									>
										<v-tooltip top>
										<template v-slot:activator="{ on, attrs }">
										<v-icon left v-bind="attrs" v-on="on">
											mdi-file-document
										</v-icon>
										</template>
											<span>{{file.file_path.substring(file.file_path.lastIndexOf('/')+1)}}</span>
										</v-tooltip>
									</v-chip>
							</v-col>
						</v-row>
						<v-divider></v-divider>
						<v-row>
							<v-col cols="4">
								<div class="d-flex align-center py-3">
									<div>
										<h3 class="font-weight-medium">INFORME</h3>
									</div>
								</div>
							</v-col>
							<v-col cols="8" class="text-right">
								<v-file-input
									label="SUBIR ARCHIVO"
									outlined
									hide-details
									dense
									chips
									multiple
									v-model="report_file"
								>
									<template v-slot:selection="{  index, text }">
										<v-chip small color="primary" close @click:close="removeReportChips(index)">
											{{ text }}
										</v-chip>
									</template>
								</v-file-input>
								<v-chip
									label
									v-model="report_file_path"
									v-for="(file, index) in report_file_path"
									:key="index"
									class="mb-3 mx-1 mt-2"
									dark
									color="primary"
									close
									close-icon="mdi-delete"
									@click="seeFile(index, 'report')"
									@click:close="
										dialogDeleteDoc = true;
										key = file.id;
										fileType = 'report';
									"
									>
										<v-tooltip top>
										<template v-slot:activator="{ on, attrs }">
										<v-icon left v-bind="attrs" v-on="on">
											mdi-file-document
										</v-icon>
										</template>
											<span>{{file.file_path.substring(file.file_path.lastIndexOf('/')+1)}}</span>
										</v-tooltip>
									</v-chip>
							</v-col>
						</v-row>
												<v-divider></v-divider>
						<v-row>
							<v-col cols="4">
								<div class="d-flex align-center py-3">
									<div>
										<h3 class="font-weight-medium">OTROS DOCUMENTOS</h3>
									</div>
								</div>
							</v-col>
							<v-col cols="8" class="text-right">
								<v-file-input
									label="SUBIR ARCHIVO"
									outlined
									hide-details
									dense
									chips
									multiple
									v-model="another_file"
								>
									<template v-slot:selection="{  index, text }">
										<v-chip small color="primary" close @click:close="removeAnotherChips(index)">
											{{ text }}
										</v-chip>
									</template>
								</v-file-input>
								<v-chip
									label
									v-model="another_file_path"
									v-for="(file, index) in another_file_path"
									:key="index"
									class="mb-3 mx-1 mt-2"
									dark
									color="primary"
									close
									close-icon="mdi-delete"
									@click="seeFile(index, 'anotherFile')"
									@click:close="
										dialogDeleteDoc = true;
										key = file.id;
										fileType = 'anotherFile';
									"
									>
										<v-tooltip top>
										<template v-slot:activator="{ on, attrs }">
										<v-icon left v-bind="attrs" v-on="on">
											mdi-file-document
										</v-icon>
										</template>
											<span>{{file.file_path.substring(file.file_path.lastIndexOf('/')+1)}}</span>
										</v-tooltip>
									</v-chip>
							</v-col>
						</v-row>
					</v-container>
				</v-card-text>
				<v-card-actions>
					<v-spacer />
					<v-btn
						color="primary"
						@click="uploadContractFiles"
						:disabled="
							loadingData ||
							(contract_file.length < 0 && order_request_file.length < 0 && tdr_file.length < 0 && report_file.length < 0)
						"
						:loading="loadingData"
					>
						REGISTRAR ARCHIVOS
					</v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
		<v-dialog v-model="dialogDeleteDoc" max-width="500px" persistent>
			<v-card>
				<v-card-title> ELIMINAR REGISTRO </v-card-title>
				<v-card-text> ¿ESTA SEGURO DE QUE QUIERE ELIMINAR ESTE REGISTRO? </v-card-text>
				<v-card-actions>
					<v-spacer />
					<v-btn text @click="dialogDeleteDoc = false" :disabled="loadingBtn"> CANCELAR </v-btn>
					<v-btn color="primary" text @click="deleteDocFile(key, fileType)" :loading="loadingBtn"> ELIMINAR </v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
		<v-dialog v-model="dialogDeleteFile" max-width="500px" persistent>
			<v-card>
				<v-card-title> ELIMINAR REGISTRO </v-card-title>
				<v-card-text> ¿ESTA SEGURO DE QUE QUIERE ELIMINAR ESTE DOCUMENTO? </v-card-text>
				<v-card-actions>
					<v-spacer />
					<v-btn text @click="dialogDeleteFile = false" :disabled="loadingBtn"> CANCELAR </v-btn>
					<v-btn color="primary" text @click="deleteContractDocument()" :loading="loadingBtn"> ELIMINAR </v-btn>
				</v-card-actions>
			</v-card>
		</v-dialog>
	</div>
</template>
<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import FactoryHeader from "./headers/FactoryHeader.js";
import { isNullBlankUndefined, isNullUndefined, isObject } from "../../util/reviewData";
import { mapState } from "vuex";
import { createURL } from "../../util/helpers";
import moment from "moment";
import ContractModel from "../../models/contracts-module/ContractModel";
import ContractModelDetail from "../../models/contracts-module/ContractModelDetail";
import { VueEditor } from "vue2-editor";
var numeral = require("numeral");
const ContractRepository = RepositoryFactory.get("contract");
const GuiaRemisionRepository = RepositoryFactory.get("guiaRemision");
const OperationRepository = RepositoryFactory.get("operation");
const AuthorizationRepository = RepositoryFactory.get("authentication");
const ShiptmentRepository = RepositoryFactory.get("guiaRemision");
const CompanyRepository = RepositoryFactory.get("company");
export default {
	beforeRouteEnter(to, from, next) {
		if (
			AuthorizationRepository.getLocalUser() === null ||
			AuthorizationRepository.getLocalUser().user_permissions === undefined
		) {
			sessionStorage.clear();
			localStorage.removeItem("user");
			localStorage.removeItem("user-extra");
			localStorage.removeItem("user-permission");
			localStorage.removeItem("set-tfa");
			localStorage.removeItem("contractCarrier");
			localStorage.removeItem("contractServices");
			next("/");
		}
		if (
			AuthorizationRepository.getLocalUser().user_permissions.includes("authentication.management-view_contract_web")
		) {
			next();
		} else {
			next("401");
		}
	},
	name: "AdminContract",
	components: {
		TableViewLayout: () => import("../../layouts/data/TableViewLayout.vue"),
		ModalActionImage: () => import("../../layouts/data/ModalActionImage.vue"),
		VueEditor,
	},
	computed: {
		...mapState(["limitDataTable"]),
		formTitle() {
			return this.modeEdit === false ? "AGREGAR CONTRATO" : "EDITAR CONTRATO - (" + this.dataItem.number + ")";
		},
		advance() {
			if (isNullBlankUndefined(this.dataItemDetail.summary)) return 0;
			if (isNullBlankUndefined(this.dataItemDetail.summary.contract_advance)) return 0;
			return this.dataItemDetail.summary.contract_advance;
		},
		subcarrierPercentage() {
			if (isNullBlankUndefined(this.dataItemDetail.summary)) return 0;
			if (isNullBlankUndefined(this.dataItemDetail.summary.subcontract_percentage)) return 0;
			return this.dataItemDetail.summary.subcontract_percentage;
		},
		balance() {
			if (isNullBlankUndefined(this.dataItemDetail)) return 0;
			return numeral(
				Number.parseFloat(this.dataItemDetail.amount) -
					Number.parseFloat(this.dataItemDetail.summary.accumulated_amount),
			).format("0,0.00");
		},
		volumeAcumulate() {
			if (isNullBlankUndefined(this.dataItemDetail)) return 0;
			return numeral(this.dataItemDetail.summary.accumulated_volume).format("0,0.00");
		},
		volumeAcumulate60() {
			if (isNullBlankUndefined(this.dataItemDetail)) return 0;
			return numeral(this.dataItemDetail.summary.accumulated_60).format("0,0.00");
		},
		volumeAcumulateOBS() {
			if (isNullBlankUndefined(this.dataItemDetail)) return 0;
			return numeral(this.dataItemDetail.summary.accumulated_obs).format("0,0.00");
		},
	},
	watch: {
		limitDataTable() {
			this.getData();
		},
	},
	// Parámetros de table-view-layout
	data: () => ({
		rule: [(v) => !!v || "Este campo es requerido"],
		ruleNumber: [
			(value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
			(value) => (value < 2147483647 && value >= 0) || "El número no es válido",
		],
		headersTable: FactoryHeader.get("contract"),
		dataTable: [],
		dialogControl: false,
		totalDataTable: 0,
		totalDataTableControl: 0,
		modeEdit: false,
		showDetail: true,
		fieldsFilter: [],
		fieldsFilterControl: [],
		radioOptions: {
			group: "comptometer",
			options: [
				{
					value: "weight",
					label: "PESOS",
				},
				{
					value: "comptometer",
					label: "CONTOMETRO",
				},
			],
		},
		dialogDelete: false,
		dataItem: new ContractModel(),
		dataItemDefault: new ContractModel(),
		dataItemDetail: new ContractModelDetail(),
		dataUserType: AuthorizationRepository.getExtraDataLocalUser(),
		dataUser: AuthorizationRepository.getLocalUser(),
		dialogDonwloadRecordConformity: false,
		dialogUploadDocuments: false,
		dialogAddEdit: false,
		dialogDeleteDoc: false,
		dialogDeleteFile: false,
		fileType: "",
		offsetDataTable: 0,
		offsetDataTableControl: 0,
		itemsPage: [],
		valid: false,
		showPagination: false,
		showPaginationControl: false,
		loadingData: false,
		listSelected: [],
		companies: [],
		loadingBtn: false,
		menuRegisterExpirationDate: false,
		menuRegisterExpeditionDate: false,
		menuRegisterExpeditionDateReal: false,
		menuRegisterExpirationDateReal: false,
		operacionesE: [],
		carriersE: [],
		itemsControl: [],
		headersControl: FactoryHeader.get("control"),
		loadingControl: false,
		loadingCarriers: false,
		btnsRight: [],
		btnsRightContract: [],
		itemsPageControl: [],
		flagExcese: false,
		productList: [],
		dialogUploadProgram: false,
		fileInput: {
			show: true,
			label: "ELEGIR UN ARCHIVO",
			required: true,
			multiple: false,
			rule: [(v) => !!v || "Este campo es requerido"],
			accept: ".xls, .xlsx",
			value: null,
		},
		fileInputDoc: {
			show: true,
			label: "ELEGIR UN ARCHIVO",
			required: true,
			multiple: false,
			rule: [(v) => !!v || "Este campo es requerido"],
			accept: ".pdf, .jpg, .jpeg, .png",
			value: null,
		},
		dialogShowErrros: false,
		listErrors: [],
		dialogConfirmAction: false,
		subtitleModal: {
			value1: "¿SEGURO DE REALIZAR ESTA ACCION ?",
		},
		shipmentDocumentID: -1,
		ordering: "",
		dialogClosedContract: false,
		textFieldAreaClosedContract: {
			show: true,
			label: "Indique el motivo de Cierre de Contrato",
			value: "",
		},
		dialogDocConformed: false,
		headContractInformation: {
			number: "",
			range_contract: "",
			volume_contract: "",
			amount_contract: "",
		},
		dataDocConformed: {
			description: "",
			process: "",
			contract: "",
			real_date_start: "",
			real_date_end: "",
			transported_volume: null,
			paid_amount: null,
			company_unit: "",
			body_text: null,
			contract_id: null,
			company_unit_id: null,
			file: null,
			file_path: "",
		},
		dataDocConformedDefault: {
			description: "",
			process: "",
			contract: "",
			real_date_start: "",
			real_date_end: "",
			transported_volume: null,
			paid_amount: null,
			company_unit: "",
			contract_id: null,
			company_unit_id: null,
			file: null,
			file_path: "",
		},
		company_units: [],
		customToolbar: [["bold", "italic", "underline"]],
		recordConformityPdf: "",
		record_conformity_signed: null,
		contract_file: [],
		tdr_file: [],
		report_file: [],
		another_file: [],
		contract_file_path: [],
		tdr_file_path: [],
		report_file_path: [],
		another_file_path: [],
		dialogUploadFile: false,
		deleteDocumentKey: null,
		uploadDocumentKey: null,
		tabsFilterList: [],
		// Opciones de campo Estado dentro de Filtro
		listEstadoContract: [
			{ pk: "done", name: "COMPLETOS & VENCIDOS" },
		],
		// Opciones de campo Tipo de Contrato dentro de filtro
		listContractType: [
			{ pk: "direct", name: "CONTRATO DIRECTO" },
			{ pk: "contingency", name: "CONTRATO DE CONTINGENCIA" },
		],
		radioGroup: 'direct',
		item_commercial_section: ["Option A", "Option B", "Option C", "Option D", "Option E"]
	}),
	created() {
		// Control de campos para formulario de filtro
		// valores pasados a filterForm
		(this.fieldsFilterControl = [
			{
				type: "datepickerclear",
				label: "RANGO DE FECHAS",
				value: null,
				range: true,
				menu: false,
				disabled: false,
				onClickclear: () => {
					this.fieldsFilterControl[1].disabled = false;
				},
				onClick: () => {
					this.fieldsFilterControl[1].disabled = true;
				},
			},
			{
				type: "monthpicker",
				label: "RANGO DE MESES",
				value: null,
				range: true,
				menu: false,
				disabled: false,
				onClickclear: () => {
					this.fieldsFilterControl[0].disabled = false;
				},
				onClick: () => {
					this.fieldsFilterControl[0].disabled = true;
				},
			},
		]),
		// Campos de filtro
			(this.fieldsFilter = [
				{
					type: "text-field",
					label: "BUSCAR",
					value: "",
				},
				{
					type: "combobox",
					label: "EMPRESA CLIENTE",
					value: "",
					items: [],
					loading: false,
					show: true,
					multiple: true,
					change: (params) => {
						if (params !== null && params !== undefined) {
							this.getExtraDataOperationByClient(params);
						} else {
							this.getExtraDataOperationByClient("");
						}
						this.fieldsFilter[2].value = "";
						this.fieldsFilter[3].value = "";
					},
				},
				{
					type: "combobox",
					label: "OPERACIÓN",
					value: "",
					items: [],
					loading: false,
					show: true,
					multiple: true,
					change: (params) => {
						if (params !== null && params !== undefined) {
							this.getExtraDataByOperationCarrier(params, true);
						} else {
							this.getExtraDataByOperationCarrier("", true);
						}
						this.fieldsFilter[3].value = "";
					},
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
					type: "combobox",
					label: "ESTADO",
					value: "",
					items: this.listEstadoContract,
					show: false,
				},
				{
					type: "combobox",
					label: "TIPO DE CONTRATO",
					value: { pk: "direct", name: "Contrato Directo" },
					items: this.listContractType,
					show: false,
				},

			]);
		this.btnsRight = [
			{
				icon: "mdi-note-plus",
				description: "ACTA DE CONFORMIDAD DE SERVICIO",
				loading: false,
				action: (params) => {
					this.dataItem = JSON.parse(JSON.stringify(params[0]));
					this.fieldsFilterControl[0].value = [this.dataItem.expedition_date, this.dataItem.expiration_date];
					this.getContractDetailToClosed(this.dataItem.pk);
				},
				show: true,
				ruleActivate: (data) => data.length === 1 && data[0].state === "completed",
			},
			{
				icon: "mdi-file-arrow-up-down",
				description: "SUBIR DOCUMENTO",
				loading: false,
				action: (params) => {
					this.dataItem = JSON.parse(JSON.stringify(params[0]));
					this.dialogUploadDocuments = true;
					this.getContractFiles()
				},
				show: true,
				ruleActivate: (data) => data.length === 1,
			},
			{
				icon: "mdi-lock",
				description: "CIERRE DE CONTRATO",
				action: (params) => {
					this.dataItem = JSON.parse(JSON.stringify(params[0]));
					this.dialogClosedContract = true;
				},
				show: this.dataUser.user.company.type !== "carrier",
				ruleActivate: (data) =>
					data.length === 1 && data[0].state_contract !== "VENCIDO" && data[0].state !== "completed",
			},
			{
				icon: "mdi-shopping-music",
				description: "CONTROL DE EJECUCIÓN",
				action: (params) => {
					this.dataItem = JSON.parse(JSON.stringify(params[0]));
					// this.fieldsFilterControl[0].value = [this.dataItem.expedition_date, this.dataItem.expiration_date];
					this.dialogControl = true;
					this.getControlContract(this.ordering);
				},
				show: true,
				ruleActivate: (data) => data.length === 1,
			},
			{
				icon: "mdi-pencil",
				description: "Editar",
				action: (params) => {
					this.modeEdit = true;
					this.dialogAddEdit = true;
					this.dataItem = JSON.parse(JSON.stringify(params[0]));
					// Permite seleccionar el radio button con su valor correspondiente
					if (this.dataItem.type_contract === "DIRECTO") {
            this.radioGroup = 'direct';
          } else{
            this.radioGroup = 'contingency';
          } 
				},
				show: AuthorizationRepository.getLocalUser().user_permissions.includes(
					"authentication.management-edit_contract",
				),
				ruleActivate: (data) => data.length === 1,
			},
			{
				icon: "mdi-plus",
				description: "AGREGAR",
				action: () => {
					this.close();
					this.modeEdit = false;
					this.dataItem.is_active = true;
					this.dialogAddEdit = true;
				},
				show: AuthorizationRepository.getLocalUser().user_permissions.includes(
					"authentication.management-create_contract",
				),
				ruleActivate: () => true,
			},
			{
				icon: "mdi-delete",
				description: "Eliminar",
				action: (params) => {
					this.dialogDelete = true;
					this.dataItem = JSON.parse(JSON.stringify(params[0]));
				},
				show: AuthorizationRepository.getLocalUser().user_permissions.includes(
					"authentication.management-delete_contract",
				),
				ruleActivate: (data) => data.length === 1,
			},
			{
				icon: "mdi-file-pdf-box",
				color: "red",
				description: "GENERAR PDF",
				action: () => {
					this.btnsRight[6].loading = true;
					ContractRepository.getContracts(
						"",
						"",
						this.fieldsFilter[0].value,
						this.fieldsFilter[1].value,
						this.fieldsFilter[2].value,
						this.fieldsFilter[3].value,
						null,
						null,
						null,
						null,
						null,
						"carrier_service",
						"pdf",
					)
						.then(({ data }) => {
							createURL(`Reporte_de_Contrato`, data, "pdf");
							this.$emit("NotificationSuccess", "");
						})
						.catch(() => {
							this.$emit("NotificationError", "No se encontrarón resultados");
						})
						.finally(() => {
							this.btnsRight[6].loading = false;
						});
				},
				show: true,
				loading: false,
				ruleActivate: () => true,
			},
		];
		this.btnsRightContract = [
			// control para crear íconos en cabecera de control ejecución
			// Ruta nombre de íconos https://vuetifyjs.com/en/features/icon-fonts/#material-design-icons
			{
				icon: "mdi-file-plus",
				color: "red",
				description: "SUBIR DOCUMENTO",
				action: (params) => {
					this.uploadDocumentKey = JSON.parse(JSON.stringify(params[0].pk));
					this.dialogUploadFile = true;
				},
				show: true,
				ruleActivate: (data) => data.length === 1 && data[0].file_path === null,
			},
			{
				icon: "mdi-upload",
				color: "blue",
				description: "SUBIR PROGRAMACIÓN",
				action: () => {
					this.dialogUploadProgram = true;
				},
				show: true,
				ruleActivate: () => true,
			},
			{
				icon: "mdi-arrow-collapse-down",
				description: "HACER GUIA DESCARGABLE",
				action: (params) => {
					this.dialogConfirmAction = true;
					this.shipmentDocumentID = params[0].shipment_document_id;
				},
				show: true,
				ruleActivate: (data) => data.length === 1 && !isNullBlankUndefined(data[0].shipment_document_id),
			},
			{
				icon: "mdi-download",
				description: "Generar Reporte de Liquidaciones",
				action: () => {
					this.btnsRightContract[2].loading = true;
					ShiptmentRepository.reportLiquidation(
						this.fieldsFilterControl[0].value,
						this.dataItem.company,
						this.dataItem.operation.map((item) => {
							return item.pk;
						}),
						null,
						this.ordering,
					)
						.then(({ data }) => {
							createURL(`Reporte_de_Liquidaciones`, data, "xlsx");
							this.$emit("NotificationSuccess", "");
						})
						.catch(() => {
							this.$emit("NotificationError", "No se encontrarón resultados");
						})
						.finally(() => {
							this.btnsRightContract[2].loading = false;
						});
				},
				show: AuthorizationRepository.getLocalUser().user_permissions.includes(
					"authentication.guides-view_liquidation_load_web",
				),
				loading: false,
				ruleActivate: () => true,
			},
			{
				icon: "mdi-file-excel-box",
				color: "green",
				description: "GENERAR EXCEL",
				action: () => {
					this.btnsRightContract[3].loading = true;
					ContractRepository.getControlContract(
						"",
						"",
						this.dataItem.number,
						this.fieldsFilterControl[0].value,
						this.fieldsFilterControl[1].value,
						"xlsx",
						this.ordering,
					)
						.then(({ data }) => {
							createURL(`Reporte_de_Control_de_contrato`, data, "xlsx");
							this.$emit("NotificationSuccess", "");
						})
						.catch(() => {
							this.$emit("NotificationError", "No se encontrarón resultados");
						})
						.finally(() => {
							this.btnsRightContract[3].loading = false;
						});
				},
				show: true,
				loading: false,
				ruleActivate: () => true,
			},
			{
				icon: "mdi-file-pdf-box",
				color: "red",
				description: "GENERAR PDF",
				action: () => {
					this.btnsRightContract[4].loading = true;
					ContractRepository.getControlContract(
						"",
						"",
						this.dataItem.number,
						this.fieldsFilterControl[0].value,
						this.fieldsFilterControl[1].value,
						"pdf",
						this.ordering,
					)
						.then(({ data }) => {
							createURL(`Reporte_de_Control_de_contrato`, data, "pdf");
							this.$emit("NotificationSuccess", "");
						})
						.catch(() => {
							this.$emit("NotificationError", "No se encontrarón resultados");
						})
						.finally(() => {
							this.btnsRightContract[4].loading = false;
						});
				},
				show: true,
				loading: false,
				ruleActivate: () => true,
			},
		];
		// Pestañas de filtros de la cabecera de Listado de contratos de transporte
		this.tabsFilterList = [
			{
				name: "CONTRATACIÓN DIRECTA",
				action: () => {
					this.fieldsFilter[4].value = ''
					this.fieldsFilter[5].show = false;
					this.fieldsFilter[5].value = { pk: "direct", name: "Contrato Directo" };
					// Desactiva header Tipo de Contrato
					this.headersTable[2].show = false;
					this.getData();
				},
			},
			{
				name: "CONTRATACIÓN DIRECTA EXTRAORDINARIA",
				action: () => {
					this.fieldsFilter[4].value = ''
					this.fieldsFilter[5].show = false;
					this.fieldsFilter[5].value = { pk: "contingency", name: "Contrato de Contingencia" };
					// Desactiva header Tipo de Contrato
					this.headersTable[2].show = false;
					this.getData();
				},
			},
			{
				name: "CULMINADOS",
				action: () => {
					this.fieldsFilter[5].value = ''
					this.fieldsFilter[4].show = false;
					this.fieldsFilter[4].value = { pk: "done", name: "Completado" };
					// Activa header Tipo de Contrato
					this.headersTable[2].show = true;
					this.getData();
				},
			},
		];
		this.getData();
		this.getExtraData();
		this.getExtraDataCompanies();
		this.getCompanyUnit(AuthorizationRepository.getLocalUser().user.company.id);
	},
	methods: {
		getExtraDataCompanies: async function () {
			const responseCompanies = await CompanyRepository.listCompaniesAuthUser();
			this.fieldsFilter[1].items = responseCompanies.data;
			if (responseCompanies.data.length === 1) {
				this.fieldsFilter[1].show = false;
			}
		},
		getProducts: async function (operation, listOperation) {
			const response = await OperationRepository.getListOperationsProductMuliple(operation, listOperation);
			this.productList = response.data.map((item) => {
				return item.product.name;
			});
			this.productList = [...new Set(this.productList)];
		},
		// Obtains the operations of the indicated client company
		getExtraDataOperationByClient: async function (client) { //.name
			this.fieldsFilter[2].loading = true;
			let operationByClientArray=[];
			for (let i=0; i<client.length; i++){
				operationByClientArray.push(client[i].name)
			}
			const responseOperation = await OperationRepository.getOperationsList(operationByClientArray.join());
			this.fieldsFilter[2].items = responseOperation.data;
			this.fieldsFilter[2].loading = false;
		},
		getContractDetailToClosed: async function (pk) {
			try {
				this.btnsRight[0].loading = true;
				const response = await ContractRepository.getDetailContracts(pk, this.fieldsFilterControl[0].value);
				let amount_acum_calcule = numeral(response.data.summary.accumulated_amount).format("0,0.00");
				let amount_contract_calcule_format_summary = numeral(response.data.amount).format("0,0.00");
				let e = {
					amount_acum_calcule_format_summary: amount_acum_calcule,
					amount_contract_calcule_format_summary: amount_contract_calcule_format_summary,
				};
				response.data = Object.assign(response.data, e);
				const responseRecord = await ContractRepository.getRecordConformity(pk);
				this.dataItemDetail = JSON.parse(JSON.stringify(response.data));
				if (!isNullBlankUndefined(responseRecord.data)) {
					if (responseRecord.data.state === "posted") {
						this.btnsRight[0].loading = false;
						this.dialogDonwloadRecordConformity = true;
						return;
					}
					this.dataDocConformed = JSON.parse(JSON.stringify(responseRecord.data));
				}
				this.headContractInformation = {
					volume_contract: this.volumeAcumulate + " gL",
					amount_contract: "S/ " + this.dataItemDetail.amount_contract_calcule_format_summary,
					number: "# " + this.dataItemDetail.number,
					range_contract: this.dataItemDetail.expedition_date + "/" + this.dataItemDetail.expiration_date,
				};
				// This solution works on Chrome, Safari, Firefox, Opera, IE11 and Edge.
				ContractRepository.getRecordConformityPdf(pk).then(({ data }) => {
					let newBlob = new Blob([data], { type: "application/pdf" });
					if (window.navigator && window.navigator.msSaveOrOpenBlob) {
						window.navigator.msSaveOrOpenBlob(data);
						return;
					}
					this.recordConformityPdf = window.URL.createObjectURL(newBlob);
				});
				this.dialogDocConformed = true;
			} catch {
				this.$emit("NotificationInfo", "LOS DATOS DEL CONTRATO ESTAN INCOMPLETO");
			}
			this.btnsRight[0].loading = false;
		},
		getContractDetail: async function (pk) {
			if (!isNullBlankUndefined(this.dataItem.operation) && this.dataItem.operation.length > 0) {
				let lisAux = this.dataItem.operation.map((item) => {
					return item.pk;
				});
				this.getProducts(null, lisAux);
			}
			
			const response = await ContractRepository.getDetailContracts(
				pk,
				this.fieldsFilterControl[0].value,
				this.fieldsFilterControl[1].value
				);
				
			let amount_acum_calcule = numeral(response.data.summary.accumulated_amount).format("0,0.00");
			let amount_contract_calcule_format_summary = numeral(response.data.amount).format("0,0.00");

			let e = {
				amount_acum_calcule_format_summary: amount_acum_calcule,
				amount_contract_calcule_format_summary: amount_contract_calcule_format_summary,
			};
			response.data = Object.assign(response.data, e);
			this.dataItemDetail = JSON.parse(JSON.stringify(response.data));
			if (this.dataItemDetail.summary.contract_advance > 100) {
				this.flagExcese = true;
				this.$emit("NotificationInfo", "ESTE CONTRATO FIGURA CON EXCESOS");
			} else if (
				this.dataItemDetail.summary.contract_advance > 75 &&
				this.dataItemDetail.summary.contract_advance < 100
			) {
				this.flagExcese = false;
				this.$emit("NotificationInfo", "ESTE CONTRATO TIENE UN AVANCE MAYOR AL 75%");
			} else {
				this.flagExcese = false;
			}
		},
		getDataFiles: async function () {
			this.loadingData = true;
			try {
				const response = await ContractRepository.getDetailContracts(this.dataItem.pk, null);
				this.dataItem.file_path = response.data.file_path;
				this.dataItem.order_request_path = response.data.order_request_path;
				this.dataItem.tdr_path = response.data.tdr_path;
				this.dataItem.report_path = response.data.report_path;
			} catch (e) {
				console.log(e);
			} finally {
				this.loadingData = false;
			}
		},
		getData: async function () {
			this.loadingData = true;
			try {
				const response = await ContractRepository.getContracts(
					this.$store.state.limitDataTable,
					this.offsetDataTable,
					this.fieldsFilter[0].value,
					this.fieldsFilter[1].value,
					this.fieldsFilter[2].value,
					this.fieldsFilter[3].value,
					this.fieldsFilter[4].value, // filtro de estado
					this.fieldsFilter[5].value, // filtro de tipo de contrato (direct - Contingency)
          null,
					null,
					null,
					// null,
					// null,
					"carrier_service",
				);
				this.dataTable = [];
				for (let i = 0; i < response.data.results.length; i++) {
					let state_contract = "";
					let diffDaysAvailable = moment(response.data.results[i].expedition_date).diff(moment(), "days", true);
					// if (diffDaysAvailable <= -1) {  //before if (diffDaysAvailable <= 0)
					// 	state_contract = "VIGENTE";
					// }
					// if (diffDaysAvailable >= 0) { //before >=1
					// 	state_contract = "REGISTRADO";
					// }
					if (response.data.results[i].execution.contract_advance >= 75) {
						state_contract = "POR COMPLETAR";
					}

					let diffDays = moment(response.data.results[i].expiration_date).diff(moment(), "days") + 1;
					if (diffDays <= 0) { 
						diffDays = "VENCIDO";
						// state_contract = "VENCIDO";
					}
					if (response.data.results[i].closed_amount && response.data.results[i].closed_date){
						if(response.data.results[i].accumulated_amount_format >= response.data.results[i].amount_format || diffDays === "VENCIDO"){
							state_contract = "VENCIDO"
						} else {
								if(diffDaysAvailable >= 0){
									state_contract = "REGISTRADO"
								} else {
									state_contract = "VIGENTE"
								}
						}
					} else if(response.data.results[i].closed_date){
							if(diffDays === "VENCIDO"){
								state_contract = "VENCIDO"
							} else {
								if(diffDaysAvailable >= 0){
									state_contract = "REGISTRADO"
								} else {
									state_contract = "VIGENTE"
								}
							}
					} else {
							if(response.data.results[i].accumulated_amount_format >= response.data.results[i].amount_format){
								state_contract = "VENCIDO"
							} else {
								if(diffDaysAvailable >= 0){
									state_contract = "REGISTRADO"
								} else {
									state_contract = "VIGENTE"
								}
							}
					}

					if (response.data.results[i].state === "completed") {
						state_contract = "COMPLETO";
					}
					// Actualiza nombre de type_contract a Diecto o contingencia
					let contract_type = ''

          if (response.data.results[i].type_contract === 'direct'){
            contract_type = 'DIRECTO'
          } else {
            contract_type = 'CONTINGENCIA'
          }
					let amount_calcule = numeral(response.data.results[i].amount).format("0,0.00");
					let accumulated_amount_format_calcule = numeral(response.data.results[i].execution.accumulated_amount).format(
						"0,0.00",
					);
					let balance_calcule = numeral(
						Number.parseFloat(response.data.results[i].amount) -
							Number.parseFloat(response.data.results[i].execution.accumulated_amount),
					).format("0,0.00");
					if (
						Number.parseFloat(response.data.results[i].amount) -
							Number.parseFloat(response.data.results[i].execution.accumulated_amount) <=
						0
					) {
						balance_calcule = "SIN SALDO";
					}
					let e = {
						days_expiration_date: diffDays,
						amount_format: "S/" + amount_calcule,
						accumulated_amount_format: "S/" + accumulated_amount_format_calcule,
						number_contract: response.data.results[i].number,
						state_contract: state_contract,
						salde_format: balance_calcule === "SIN SALDO" ? balance_calcule : "S/" + balance_calcule,
						type_contract: contract_type
					};
					response.data.results[i] = Object.assign(response.data.results[i], e);
					this.dataTable.push(response.data.results[i]);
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
			}
		},
		methodPageSize(data) {
			this.offsetDataTable = data.start - 1;
			this.getData();
		},
		methodPageSizeControl(data) {
			this.offsetDataTableControl = data.start - 1;
			this.getControlContract(this.ordering);
		},
		save: async function () {
			if (this.$refs.formView.validate()) {
				this.loadingData = true;
				try {
					this.dataItem.operation_id = [];
					for (let i = 0; i < this.dataItem.operation.length; i++) {
						if (isObject(this.dataItem.operation[i])) {
							this.dataItem.operation_id.push(this.dataItem.operation[i].pk);
						} else {
							this.dataItem.operation_id.push(this.dataItem.operation[i]);
						}
					}
					if (isObject(this.dataItem.company)) {
						this.dataItem.company_id = this.dataItem.company.pk;
					} else {
						this.dataItem.company_id = this.dataItem.company;
					}
					if (isNullBlankUndefined(this.dataItem.state)) {
						delete this.dataItem.state;
					}
					/* Se crea esta condicional porque cuando se crea contrato, en algunos casos cuando sale el mensaje de error 
            y se selecciona un solo motivo de cierre, se guardan ambos como true
          */
          if (this.dataItem.closed_date && this.dataItem.closed_amount){ // Cuando ambos son seleccionados
            this.dataItem.closed_date = true
            this.dataItem.closed_amount = true
          } else if (this.dataItem.closed_amount){ // Si Cierre por monto es true
            this.dataItem.closed_date = false
          } else if (this.dataItem.closed_date) { // Si cierre por fecha es true
            this.dataItem.closed_amount = false
          } else {                                // Cuando no se selecciona ninguna opción, se debe guardar ambos en true
            this.dataItem.closed_date = true
            this.dataItem.closed_amount = true
          }
					// Envia el valor de tipo de contrato por contingencia o directo
					if (this.radioGroup === 'direct') {
						this.dataItem.type_contract = "direct";
					} else {
						this.dataItem.type_contract = "contingency";
					}
					this.dataItem.type = "carrier_service";
					if (!this.modeEdit) {
						await ContractRepository.postContracts(this.dataItem);
					} else {
						await ContractRepository.updateContracts(this.dataItem, this.dataItem.pk);
					}
					this.$emit("NotificationSuccess", "");
					this.$refs.tableCompanyContract.cleanSelected();
					this.getData();
					this.close();
				} catch (error) {
					try {
						this.$emit("NotificationError", error.response.data.message);
					} catch {
						this.$emit("NotificationError", "");
					}
				} finally {
					this.loadingData = false;
				}
			} else {
				this.$refs.formView.validate(true);
			}
		},
		close() {
			this.dialogAddEdit = false;
			this.dialogDelete = false;
			this.$nextTick(() => {
				this.modoEdit = false;
				this.dataItem = Object.assign({}, this.dataItemDefault);
				this.recordConformityPdf = "";
				if (this.$refs.formView !== null && this.$refs.formView !== undefined) this.$refs.formView.reset();
			});
		},
		closeRecordConformity() {
			this.dialogDocConformed = false;
			this.$nextTick(() => {
				this.dataDocConformed = Object.assign({}, this.dataDocConformedDefault);
				if (this.$refs.formViewGenerateActe !== null && this.$refs.formViewGenerateActe !== undefined)
					this.$refs.formViewGenerateActe.reset();
			});
		},
		deleteDoc: async function () {
			this.loadingBtn = true;
			await ContractRepository.deleteContracts(this.dataItem.pk);
			this.loadingBtn = false;
			this.close();
			this.getData();
		},
		getExtraData: async function () {
			const responseOperation = await OperationRepository.getOperationsList();
			this.fieldsFilter[2].items = responseOperation.data;
			this.operacionesE = responseOperation.data;
			if (this.fieldsFilter[2].items.length === 1) {
				this.flagOnlyOneOperation = true;
				this.fieldsFilter[2].show = false;
				this.getExtraDataByOperationCarrier(this.fieldsFilter[2].items[0].pk, true);
			} else {
				this.getExtraDataByOperationCarrier("", true);
			}
		},
		getControlContract: async function (ordering) {
			if (isNullUndefined(ordering)) {
				return;
			}
			this.ordering = ordering;
			this.getContractDetail(this.dataItem.pk);
			this.loadingControl = true;
			const response = await ContractRepository.getControlContract(
				11,
				this.offsetDataTableControl,
				this.dataItem.number,
				this.fieldsFilterControl[0].value,
				this.fieldsFilterControl[1].value,
				"json",
				this.ordering,
			);
			this.itemsControl = [];
			for (let i = 0; i < response.data.results.length; i++) {
				let e = {
					volume_format: numeral(response.data.results[i].volume).format("0,0.00"),
					volume_type: response.data.results[i].charge_60 ? "60°" : "OBS",
					amount_format: "S/" + numeral(response.data.results[i].amount).format("0,0.00"),
					accumulated_amount_format: "S/" + numeral(response.data.results[i].accumulated_amount).format("0,0.00"),
					precio: isNullBlankUndefined(response.data.results[i].freight)
						? "-"
						: "S/" + response.data.results[i].freight,
					//Asignar la ruta del documento a itemsControl
					show_document_image_available: response.data.results[i].file_path,
					shipment_document_number_in_contract: response.data.results[i].shipment_document,
				};
				response.data.results[i] = Object.assign(response.data.results[i], e);
				this.itemsControl.push(response.data.results[i]);
			}
			this.totalDataTableControl = response.data.count;
			this.itemsPageControl = [];
			for (let i = 0; i < Math.ceil(this.totalDataTableControl / 11); i++) {
				this.itemsPageControl.push(i + 1);
			}
			this.loadingControl = false;
			this.showPaginationControl = true;
		},
		submitContractDocument: async function () {
			try {
				this.loadingData = true;
				let formData = new FormData();
				formData.append("file", this.fileInputDoc.value);
				await ContractRepository.updateControlcontract(formData, this.uploadDocumentKey);
				this.dialogUploadFile = false;
				this.$emit("NotificationSuccess", "");
				this.fileInputDoc.value = null;
			} catch (error) {
				this.showErrorsAysncHttp(error);
			} finally {
				this.getControlContract(this.ordering);
				this.loadingData = false;
			}
		},
		deleteDocument(key) {
			this.dialogDeleteFile = true;
			this.deleteDocumentKey = key;
		},
		deleteContractDocument: async function () {
			try {
				this.loadingData = true;
				let formData = new FormData();
				formData.append("file", "");
				await ContractRepository.updateControlcontract(formData, this.deleteDocumentKey);
				this.dialogDeleteFile = false;
				this.$emit("NotificationSuccess", "");
			} catch (error) {
				this.showErrorsAysncHttp(error);
			} finally {
				this.getControlContract(this.ordering);
				this.loadingData = false;
			}
		},
		getExtraDataOperationsByCarrier: async function (carrier) {
			if (isNullBlankUndefined(carrier)) {
				return;
			}
			this.loadingCarriers = true;
			this.dataItem.operation = [];
			const response = await OperationRepository.getCompaniesOperationByCarrier(carrier.pk);
			this.operacionesE = response.data;
			this.loadingCarriers = false;
		},
		getExtraDataByOperationCarrier: async function (operation, changeFilter) {
			this.loadingCarriers = true;
			this.dataItem.company = "";
			if (changeFilter) {
				this.fieldsFilter[3].loading = true;
				this.fieldsFilter[3].items = [];
			}
			let operationCarrierArray=[]
			for(let i=0; i<operation.length; i++){
				operationCarrierArray.push(operation[i].pk)
			}
			const responseCompaniCarrier = await OperationRepository.getCompaniesCarrierbyOperation(operationCarrierArray.join());
			this.carriersE = [];
			for (let i = 0; i < responseCompaniCarrier.data.length; i++) {
				this.carriersE.push({
					pk: responseCompaniCarrier.data[i].carrier.pk,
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
				this.fieldsFilter[3].loading = false;
				this.fieldsFilter[3].show = !(this.fieldsFilter[3].items.length === 1 && this.flagOnlyOneOperation);
			}
			this.loadingCarriers = false;
		},
		submitUploadProgram: async function () {
			this.loadingControl = true;
			let formData = new FormData();
			formData.append("file", this.fileInput.value);
			try {
				await GuiaRemisionRepository.postFileProgramContract(formData, this.dataItem.pk, this.radioOptions.group);
				this.dialogUploadProgram = false;
				this.$emit("NotificationSuccess", "");
				this.fileInput.value = null;
				this.getData();
				this.getControlContract(this.ordering);
			} catch (error) {
				this.showErrorsAysncHttp(error);
			} finally {
				this.getData();
				this.loadingControl = false;
			}
		},
		submitChangeState: async function () {
			try {
				await GuiaRemisionRepository.patch(this.shipmentDocumentID, { state: "ready" });
				this.dialogConfirmAction = false;
				this.$emit("NotificationSuccess", "");
			} catch {
				this.$emit("NotificationError", "");
			} finally {
				this.getControlContract(this.ordering);
				this.$refs.tableControlContract.cleanSelected();
			}
		},
		showErrorsAysncHttp(error) {
			try {
				this.listErrors = [];
				if (!isNullBlankUndefined(error.response.data) && !isNullBlankUndefined(error.response.data.message)) {
					if (error.response.data.code === 1) {
						if (!isNullBlankUndefined(error.response.data.message.wrong_format)) {
							this.$emit("NotificationError", error.response.data.message.wrong_format);
						} else {
							this.$emit("NotificationError", "Se encontro un error de formato");
						}
					} else if (error.response.data.code === 2) {
						if (!isNullBlankUndefined(error.response.data.message.no_data)) {
							let detailError1 = [];
							detailError1.push(error.response.data.message.no_data);
							this.listErrors.push({
								text: "Sin Datos",
								icon: "mdi-radiobox-blank",
								detail: detailError1,
							});
						}
						if (!isNullBlankUndefined(error.response.data.message.not_found)) {
							let detailError2 = [];
							detailError2.push(error.response.data.message.not_found);
							this.listErrors.push({
								text: "No encontrados",
								icon: "mdi-magnify",
								detail: detailError2,
							});
						}
						if (!isNullBlankUndefined(error.response.data.message.repeated_data)) {
							let detailError3 = [];
							detailError3.push(error.response.data.message.repeated_data);
							this.listErrors.push({
								text: "Datos Repetidos",
								icon: "mdi-reply-all",
								detail: detailError3,
							});
						}
						if (!isNullBlankUndefined(error.response.data.message.wrong_format)) {
							let detailErrorWR = [];
							detailErrorWR.push(error.response.data.message.wrong_format);
							this.listErrors.push({
								text: "Formato incorrecto",
								icon: "mdi-format-text",
								detail: detailErrorWR,
							});
						}
						if (!isNullBlankUndefined(error.response.data.message.error_line)) {
							let detailError4 = [];
							detailError4.push(error.response.data.message.error_line);
							this.listErrors.push({
								text: "Otros errores de línea",
								icon: "mdi-alert-box",
								detail: detailError4,
							});
						}
						this.dialogShowErrros = true;
						this.$emit("NotificationWarning", "Incidencias encontradas - revise el resumen de carga");
					}
				}
			} catch {
				this.$emit("NotificationError", "");
			}
		},
		changeState(state) {
			if (state === "posted") {
				return "REGISTRADO";
			} else if (state === "in_progress") {
				return "EN PROGRESO";
			} else if (state === "suspended") {
				return "SUSPENDIDO";
			} else if (state === "completed") {
				return "COMPLETADO";
			}
		},
		getCompanyUnit: async function (company) {
			const response = await CompanyRepository.listCompanyUnits(company);
			this.company_units = response.data;
		},
		downloadRecordConformity: async function (pk) {
			const response = await ContractRepository.getRecordConformityPdf(pk);
			createURL(`Acta_Conformidad_Contrato`, response.data, "pdf");
		},
		updatePreviewRecordConformity: async function () {
			this.loadingData = true;
			let dataRequest = {
				body_text: this.dataDocConformed.body_text,
				description: this.dataDocConformed.description,
				process: this.dataDocConformed.process,
				paid_amount: this.dataDocConformed.paid_amount,
			};
			await ContractRepository.updateRecordConformity(this.dataItem.pk, dataRequest);
			// This solution works on Chrome, Safari, Firefox, Opera, IE11 and Edge.
			ContractRepository.getRecordConformityPdf(this.dataItem.pk).then(({ data }) => {
				let newBlob = new Blob([data], { type: "application/pdf" });
				if (window.navigator && window.navigator.msSaveOrOpenBlob) {
					window.navigator.msSaveOrOpenBlob(data);
					return;
				}
				this.recordConformityPdf = window.URL.createObjectURL(newBlob);
			});
			this.$emit("NotificationSuccess", "");
			this.loadingData = false;
		},
		saveRecordConformity: async function () {
			if (this.$refs.formViewGenerateActe.validate()) {
				this.loadingData = true;
				try {
					let dataRequest = new FormData();
					dataRequest.append("body_text", this.dataDocConformed.body_text);
					dataRequest.append("description", this.dataDocConformed.description);
					dataRequest.append("process", this.dataDocConformed.process);
					dataRequest.append("paid_amount", this.dataDocConformed.paid_amount);
					dataRequest.append("state", "posted");
					if (!isNullBlankUndefined(this.dataDocConformed.file)) {
						dataRequest.append("file", this.dataDocConformed.file);
					}
					await ContractRepository.updateRecordConformity(this.dataItem.pk, dataRequest);
					await this.downloadRecordConformity(this.dataItem.pk);
					this.$emit("NotificationSuccess", "");
					this.close();
					this.closeRecordConformity();
					this.$refs.tableCompanyContract.cleanSelected();
					this.getData();
				} catch (error) {
					try {
						this.$emit("NotificationError", error.response.data.message);
					} catch {
						this.$emit("NotificationError", "");
					}
				} finally {
					this.loadingData = false;
				}
			} else {
				this.$refs.formViewGenerateActe.validate(true);
			}
		},
		uploadVisaRecordConformity: async function () {
			this.loadingData = true;
			try {
				let formData = new FormData();
				formData.append("record_conformity_signed", this.record_conformity_signed);
				await ContractRepository.updateContracts(formData, this.dataItem.pk);
				this.getData();
				this.$refs.tableCompanyContract.cleanSelected();
				this.$emit("NotificationSuccess", "");
				this.dialogDonwloadRecordConformity = false;
				this.record_conformity_signed = null;
				this.close();
				this.closeRecordConformity();
			} catch (error) {
				this.$emit("NotificationError", error.response.data.message);
			} finally {
				this.loadingData = false;
			}
		},
		uploadContractFiles: async function () {
			this.loadingData = true;
			try {
				let formData = new FormData();
					//another file
				if(this.another_file.length > 0 ){
					//send another file
					for (let i = 0; i < this.another_file.length; i++) {
						formData.append("contract_id", this.dataItem.pk);
						formData.append("file", this.another_file[i]);
						await ContractRepository.postAnotherFile(formData);
					}
				}
				//Send Contract
				if (this.contract_file.length > 0 ){
					// Send Contract file data
					for (let i = 0; i < this.contract_file.length; i++) {
						formData.append("contract_id", this.dataItem.pk);
						formData.append("file", this.contract_file[i]);
						await ContractRepository.postContractFile(formData);
					}
				}	
				//Send TDR
				if (this.tdr_file.length > 0 ) {
					// Send TDR File data
					for (let i = 0; i < this.tdr_file.length; i++) {
						formData.append("contract_id", this.dataItem.pk);
						formData.append("file", this.tdr_file[i]);
						await ContractRepository.postTdrtFile(formData);
					}
				}
				//Send REPORT
				if(this.report_file.length > 0 ) {
					// Send Report File Data
					for (let i = 0; i < this.report_file.length; i++) {
						formData.append("contract_id", this.dataItem.pk);
						formData.append("file", this.report_file[i]);
						await ContractRepository.postReportFile(formData);
					}
				}
				
				// else {
				// 	return this.$emit("NotificationError", "FALTA CARGAR DOCUMENTOS (CONTRATO, TDR, INFORME)");	
				// }
				this.getData();
				this.$refs.tableCompanyContract.cleanSelected();
				this.$emit("NotificationSuccess", "");
				this.dialogUploadDocuments = false;
				this.contract_file_path = [];
				this.tdr_file_path = [];
				this.report_file_path = [];
				this.another_file_path = [];
				this.contract_file = [];
				this.tdr_file = [];
				this.report_file = [];
				this.another_file = [];
			
				this.close();
			} catch (error) {
				this.$emit("NotificationError", error.response.data.message);
			} finally {
				this.loadingData = false;
			}
		},
		getContractFiles: async function () {
			this.loadingData = true;
			try {
				const contractResponse = await ContractRepository.getContractDetail(this.dataItem.pk);
				const tdrResponse = await ContractRepository.getTdrDetail(this.dataItem.pk);
				const reportResponse = await ContractRepository.getReportPathDetail(this.dataItem.pk);
				const anotherFileResponse = await ContractRepository.getAnotherFileDetail(this.dataItem.pk);
				for (let i = 0; i < contractResponse.data.length; i++) {
					this.contract_file_path.push(contractResponse.data[i])
				}

				for (let i = 0; i < tdrResponse.data.length; i++) {
					this.tdr_file_path.push(tdrResponse.data[i])
				}
				for (let i = 0; i < reportResponse.data.length; i++) {
					this.report_file_path.push(reportResponse.data[i])
				}
				for (let i = 0; i < anotherFileResponse.data.length; i++) {
					this.another_file_path.push(anotherFileResponse.data[i])
				}
			} catch (e) {
				console.log(e);
			} finally {
				this.loadingData = false;
			}
		},
		seeFile: async function (index, type) {
			let path = "";

			if (type === "tdr") {
				path = this.tdr_file_path[index].file_path
			} else if (type === "report") {
				path = this.report_file_path[index].file_path
			}else if (type === "anotherFile") {
				path = this.another_file_path[index].file_path
			} else {
				path = this.contract_file_path[index].file_path;
			}
			if (!isNullBlankUndefined(path)) {
				window.open(path);
			} else {
				this.$emit("NotificationInfo", "Archivo no encontrado");
			}
		},
		deleteDocFile: async function (index, fileType) {
			this.loadingBtn = true;
			if(fileType === "contract"){
				await ContractRepository.deleteContractFile(index);
			} else if (fileType === "tdr"){
				await ContractRepository.deleteTdrFile(index);
			} else if (fileType === "report") {
				await ContractRepository.deleteReportFile(index);
			} else {
				await ContractRepository.deleteAnotherFile(index);
			}

			this.loadingBtn = false;
			this.dialogDeleteDoc = false;
			// Clear all inputs
			this.contract_file = []
			this.order_request_file = []
			this.tdr_file = []
			this.report_file = []
			this.another_file = []

			this.contract_file_path = []
			this.order_request_file_path = []
			this.tdr_file_path = []
			this.report_file_path = []
			this.another_file_path = []
			// this.dialogUploadDocuments = true;
			this.getContractFiles();
		},
		submitClosedContract: async function () {
			this.loadingData = true;
			this.dialogClosedContract = false;
			try {
				await ContractRepository.updateContracts(
					{
						state: "completed",
						finalization_date: moment().format("YYYY-MM-DD"),
						finalization_reason: this.textFieldAreaClosedContract.value,
					},
					this.dataItem.pk,
				);
				this.getData();
				this.$refs.tableCompanyContract.cleanSelected();
				this.$emit("NotificationSuccess", "OPERACION EXITOSA, POR FAVOR REVISE EL ACTA DE CONFORMIDAD DE CIERRE");
			} catch (error) {
				this.$emit("NotificationError", error.response.data.message);
			} finally {
				this.loadingData = false;
				this.textFieldAreaClosedContract.value = "";
			}
		},
		// Se activa al evento click recibido de TableViewLayout
		// Cambia el valor de disabled en fieldsFilterControl
		changeDisabled() {
			this.fieldsFilterControl[1].disabled = false;
			this.fieldsFilterControl[0].disabled = false;
		},
		removeContractChips(index) {
			this.contract_file.splice(index, 1);
		},
		removeTdrChips(index) {
			this.tdr_file.splice(index, 1);
		},
		removeReportChips(index) {
			this.report_file.splice(index, 1);
		},
		removeAnotherChips(index) {
			this.another_file.splice(index, 1);
		},
	},
	filters: {
		uppercase: function(value) {
			if (!value) return ''
      return value.toUpperCase();
    }
	}
};
</script>

<style scoped>
@import "AdminContractStyles.css";
</style>

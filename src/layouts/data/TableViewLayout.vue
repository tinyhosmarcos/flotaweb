<template>
	<v-container fluid class="down-top-padding">
		<v-row class="pa-0 ma-0">
			<v-col cols="12" md="12" class="pa-0 ma-0">
				<v-card>
					<v-card-title> {{ titlePage }} </v-card-title>
					<v-toolbar v-if="tabsFilterList != null" dense flat>
						<v-tabs v-if="tabValueFilter != null" v-model="tabValueFilter" show-arrows>
							<v-tab v-for="(tab, index) in tabsFilterList" :key="'tab' + tab + index" @click="tab.action()">
								{{ tab.name }}
							</v-tab>
						</v-tabs>
						<v-tabs v-else show-arrows>
							<v-tab v-for="(tab, index) in tabsFilterList" :key="'tab' + tab + index" @click="tab.action()">
								{{ tab.name }}
							</v-tab>
						</v-tabs>
					</v-toolbar>
					<v-divider></v-divider>
					<v-toolbar dense flat>
						<v-tooltip bottom>
							<template v-slot:activator="{ on, attrs }">
								<v-btn
									v-if="showBtnRefresh"
									icon
									v-bind="attrs"
									v-on="on"
									@click="
										methodFilter(ordering);
										cleanSelected();
									"
								>
									<v-icon>mdi-refresh</v-icon>
								</v-btn>
							</template>
							<span>REFRESCAR</span>
						</v-tooltip>
						<v-menu v-model="showFilter" :close-on-content-click="false" :nudge-width="250" offset-x>
							<template #activator="menu">
								<v-tooltip bottom>
									<template #activator="tooltip">
										<v-btn v-if="showBtnFilter" icon v-on="{ ...menu.on, ...tooltip.on }">
											<v-icon>mdi-filter-outline</v-icon>
										</v-btn>
									</template>
									<span>FILTROS</span>
								</v-tooltip>
							</template>
							<!-- Línea 55 recibe evento click de FilterForm -->
							<filter-form
								:fields-filter="fieldsFilter"
								@submitFilter="methodFilter(ordering)"
								@hideFilter="showFilter = false"
								@resetFilter="resetMethod()"
								@clickDisabled="disabledMethod()" 
							/>
						</v-menu>
						<v-spacer></v-spacer>
						<v-tooltip v-for="(btnRight, index) in btnsRight" :key="'btnRightkey' + index" bottom>
							<template v-slot:activator="{ on, attrs }">
								<v-btn
									v-show="btnRight.show"
									v-bind="attrs"
									v-on="on"
									icon
									:disabled="!btnRight.ruleActivate(selected)"
									@click="btnRight.action(selected)"
									:color="btnRight.color"
									:loading="btnRight.loading"
								>
									<v-icon>{{ btnRight.icon }}</v-icon>
								</v-btn>
							</template>
							<span>{{ btnRight.description.toUpperCase() }}</span>
						</v-tooltip>
						<v-tooltip bottom>
							<template v-slot:activator="{ on, attrs }">
								<v-btn
									v-if="showBtnExpand"
									icon
									v-bind="attrs"
									v-on="on"
									@click="
										setViewExpandTable(!expandViewTable);
										focus = !focus;
									"
								>
									<v-icon v-if="focus">mdi-arrow-expand</v-icon>
									<v-icon v-else>mdi-arrow-collapse</v-icon>
								</v-btn>
							</template>
							<span v-if="focus">ENFOCAR</span>
							<span v-else>DESENFOCAR</span>
						</v-tooltip>
						<v-menu :close-on-content-click="false">
							<template #activator="menu">
								<v-tooltip bottom>
									<template #activator="tooltip">
										<v-btn v-if="showBtnConfig" icon v-on="{ ...menu.on, ...tooltip.on }">
											<v-icon>mdi-cog</v-icon>
										</v-btn>
									</template>
									<span>AJUSTES</span>
								</v-tooltip>
							</template>
							<v-card>
								<v-list>
									<v-list-item>
										<v-list-item-content>
											<v-list-item-title>AJUSTES</v-list-item-title>
										</v-list-item-content>
										<v-list-item-action>
											<v-btn icon>
												<v-icon>mdi-cog</v-icon>
											</v-btn>
										</v-list-item-action>
									</v-list-item>
								</v-list>
								<v-divider />
								<v-list>
									<v-list-item>
										<v-list-item-action>
											<v-switch v-model="singleSelect" color="primary" @change="cleanSelected()" />
										</v-list-item-action>
										<v-list-item-title>SELECCIÓN SIMPLE</v-list-item-title>
									</v-list-item>
									<v-divider />
									<v-list-item-group
										v-model="columnValue"
										class="overflow-y-auto"
										multiple
										max-height="300"
										style="height: 300px"
									>
										<template v-for="(item, i) in headersTable">
											<v-divider v-if="!item" :key="`divider-${i}`" />
											<v-list-item v-else :key="`itemcolumns-${i}`" :value="item">
												<template v-slot:default="{ active }">
													<v-list-item-content>
														<v-list-item-title v-text="item.text" />
													</v-list-item-content>
													<v-list-item-action>
														<v-checkbox v-model="item.show" :input-value="active" color="primary accent-4" />
													</v-list-item-action>
												</template>
											</v-list-item>
										</template>
									</v-list-item-group>
								</v-list>
							</v-card>
						</v-menu>
					</v-toolbar>
					<v-divider />
					<v-data-table
						v-model="selected"
						:headers="headers0"
						:items="dataTable"
						:single-select="singleSelect"
						:items-per-page="limitData"
						:loading="loadingData"
						:options.sync="options"
						:show-select="showSelect"
						:show-expand="showExpandRow"
						:item-key="itemKeyTable"
						class="elevation-0"
						multi-sort
						hide-default-footer
					>
						<template v-slot:[`item.number`]="{ item }">
							<v-chip :color="getColor(item)"> # {{ item.number }} </v-chip>
						</template>
						<template v-slot:[`item.number_contract`]="{ item }">
							<v-chip :color="getColorContract(item.state_contract)"> # {{ item.number_contract }} </v-chip>
						</template>
						<template v-slot:[`item.operation`]="{ item }">
							<span v-if="isArray(item.operation)">
								<span v-for="(op, indx) in item.operation" :key="indx + 'das'">
									{{ op.name }}
								</span>
							</span>
							<span v-else-if="isObject(item.operation)">{{ item.operation.name }}</span>
							<span v-else>{{ item.operation }}</span>
						</template>
						<template v-slot:[`item.item.check_list`]="{ item }">
							<v-chip :color="getColorLNC(item.state)"> # {{ item.item.check_list }} </v-chip>
						</template>
						<template v-slot:[`item.state`]="{ item }">
							<v-chip :color="getColor(item)" label>{{ updateNameState(item.state) }}</v-chip>
						</template>
						<template v-slot:[`item.get_state`]="{ item }">
							<v-chip :color="getColor(item)" label>{{ item.get_state }}</v-chip>
						</template>
						<template v-slot:[`item.tycket_type`]="{ item }">
							<v-chip label>{{ item.tycket_type }}</v-chip>
						</template>
						<template v-slot:[`item.shipment_document_number_in_contract`]="{ item }">
							<v-chip label v-if="item.subcarrier !== null && item.subcarrier !== undefined && item.subcarrier !== ''">
								<span :title="item.subcarrier">{{ item.shipment_document_number_in_contract }}</span>
							</v-chip>
							<v-chip v-else label :color="getColorContractControlGuide(item)">{{
								item.shipment_document_number_in_contract
							}}</v-chip>
						</template>
						<template v-slot:[`item.company_shipment.party`]="{ item }">
							<span
								v-if="item.subcarrier !== null && item.subcarrier !== undefined && item.subcarrier !== ''"
								:title="'SUBCONTRATADA: ' + item.subcarrier"
								>{{ item.company_shipment.party }}</span
							>
							<span v-else>{{ item.company_shipment.party }}</span>
						</template>
						<template v-slot:[`item.shipment_company`]="{ item }">
							<span
								v-if="item.subcarrier !== null && item.subcarrier !== undefined && item.subcarrier !== ''"
								:title="'SUBCONTRATADA: ' + item.subcarrier"
								>{{ item.shipment_company }}</span
							>
							<span v-else>{{ item.shipment_company }}</span>
						</template>
						<template v-slot:[`item.driver.party.identifiers[0]`]="{ item }">
							<span v-if="item.driver.party.identifiers[0] !== undefined">
								({{ item.driver.party.identifiers[0].identifier.code }})
								{{ item.driver.party.identifiers[0].identifier_number }}
							</span>
							<span v-else>
								<v-icon> mdi-minus </v-icon>
							</span>
						</template>
						<template v-slot:[`item.customer`]="{ item }">
							<v-icon v-if="item.customer === true"> mdi-check </v-icon>
							<span v-else>
								<v-icon v-if="typeof item.customer === 'boolean'"> mdi-close-circle-outline </v-icon>
								<span v-else>
									{{ item.customer }}
								</span>
							</span>
						</template>
						<template v-slot:[`item.service_provider`]="{ item }">
							<v-icon v-if="item.service_provider === true"> mdi-check </v-icon>
							<span v-else>
								<v-icon v-if="typeof item.service_provider === 'boolean'"> mdi-close-circle-outline </v-icon>
								<span v-else>
									{{ item.service_provider }}
								</span>
							</span>
						</template>
						<template v-slot:[`item.carrier`]="{ item }">
							<v-icon v-if="item.carrier === true"> mdi-check </v-icon>
							<span v-else>
								<v-icon v-if="typeof item.carrier === 'boolean'"> mdi-close-circle-outline </v-icon>
								<span v-else>
									{{ item.carrier }}
								</span>
							</span>
						</template>
						<template v-slot:[`item.party.identifiers[0]`]="{ item }">
							<span v-if="item.party.identifiers !== null && item.party.identifiers[0] !== undefined">
								({{ item.party.identifiers[0].identifier.code }}) {{ item.party.identifiers[0].identifier_number }}
							</span>
							<span v-else>
								<v-icon> mdi-minus </v-icon>
							</span>
						</template>
						<template v-slot:[`item.relieve`]="{ item }">
							<span v-if="item.relieve !== null && item.relieve !== undefined">
								{{ item.relieve.reliever }}
							</span>
							<span v-else>
								<v-icon> mdi-minus </v-icon>
							</span>
						</template>
						<template v-slot:[`item.party_identifiers[0]`]="{ item }">
							<span v-if="item.party_identifiers !== null && item.party_identifiers[0] !== undefined">
								({{ item.party_identifiers[0].identifier.code }}) {{ item.party_identifiers[0].identifier_number }}
							</span>
							<span v-else>
								<v-icon> mdi-minus </v-icon>
							</span>
						</template>
						<template v-slot:[`item.user.is_superuser`]="{ item }">
							<v-icon v-if="item.user !== null && item.user.is_superuser === true"> mdi-check </v-icon>
							<v-icon v-else> mdi-close-circle-outline </v-icon>
						</template>
						<template v-slot:[`item.user.is_staff`]="{ item }">
							<v-icon v-if="item.user !== null && item.user.is_staff === true"> mdi-check </v-icon>
							<v-icon v-else> mdi-close-circle-outline </v-icon>
						</template>
						<template v-slot:[`item.is_active`]="{ item }">
							<v-icon v-if="item.is_active === true"> mdi-check </v-icon>
							<v-icon v-else> mdi-close-circle-outline </v-icon>
						</template>
						<template v-slot:[`item.has_ticket`]="{ item }">
							<v-icon v-if="item.has_ticket === true"> mdi-check </v-icon>
							<v-icon v-else> mdi-close-circle-outline </v-icon>
						</template>
						<template v-slot:[`item.has_worksheet`]="{ item }">
							<v-icon v-if="item.has_worksheet === true"> mdi-check </v-icon>
							<v-icon v-else> mdi-close-circle-outline </v-icon>
						</template>
						<template v-slot:[`item.total_capacity`]="{ item }">
							<span v-if="item.total_capacity !== null && item.total_capacity !== undefined">{{
								formatInTemplate(item.total_capacity)
							}}</span>
							<span v-else>-</span>
						</template>
						<template v-slot:[`item.created`]="{ item }">
							<span v-if="item.created !== null && item.created !== undefined">{{
								item.created.substring(0, 10) + " " + item.created.substring(11, 19)
							}}</span>
							<span v-else>-</span>
						</template>
						<template v-slot:[`item.generation_date`]="{ item }">
							<span v-if="item.generation_date !== null && item.generation_date !== undefined">{{
								item.generation_date.substring(0, 10) + " " + item.generation_date.substring(11, 19)
							}}</span>
							<span v-else>-</span>
						</template>
						<template v-slot:[`item.updated`]="{ item }">
							<span v-if="item.updated !== null && item.updated !== undefined">{{
								item.updated.substring(0, 10) + " " + item.updated.substring(11, 19)
							}}</span>
							<span v-else>-</span>
						</template>
						<template v-slot:[`item.rol`]="{ item }">
							<span v-if="item.rol === 'supervisor'">
								<v-chip color="red" label dark>{{ item.name }} (SUPERVISOR)</v-chip>
							</span>
							<span v-else-if="item.rol === 'driver'">
								<v-chip color="second" label dark>{{ item.name }} (CONDUCTOR)</v-chip>
							</span>
							<span v-else-if="item.rol === 'operator'">
								<v-chip color="third" label dark>{{ item.name }} (OPERADOR)</v-chip>
							</span>
						</template>
						<template v-slot:[`item.methodology`]="{ item }">
							<v-chip v-if="item.methodology === 'weight'" label>PESOS</v-chip>
							<v-chip v-else-if="item.methodology === 'measuring_tape'" label>WINCHA</v-chip>
							<v-chip v-else-if="item.methodology === 'grounded_tank'" label>TANQUE A TIERRA</v-chip>
							<v-chip v-else label>CONTÓMETRO</v-chip>
						</template>
						<template v-slot:[`item.employee`]="{ item }">
							<span v-if="item.employee !== undefined && item.employee.position === 'supervisor'">
								<v-chip color="red" label dark>{{ item.employee.ticketer_name }} (SUPERVISOR)</v-chip>
							</span>
							<span v-else-if="item.employee !== undefined && item.employee.position === 'driver'">
								<v-chip color="second" label dark>{{ item.employee.ticketer_name }} (CONDUCTOR)</v-chip>
							</span>
							<span v-else-if="item.employee !== undefined && item.employee.position === 'operator'">
								<v-chip color="third" label dark>{{ item.employee.ticketer_name }} (OPERADOR)</v-chip>
							</span>
						</template>
						<template v-slot:[`item.tycket_type`]="{ item }">
							<span v-if="item.tycket_type === 'licence'">
								<v-chip label dark> LICENCIA </v-chip>
							</span>
							<span v-else-if="item.tycket_type === 'holiday'">
								<v-chip label dark>VACACIONES</v-chip>
							</span>
							<span v-else-if="item.tycket_type === 'training'">
								<v-chip label dark>CAPACITACIONES</v-chip>
							</span>
							<span v-else-if="item.tycket_type === 'medical_licence'">
								<v-chip label dark>DESCANSO MÉDICO</v-chip>
							</span>
						</template>
						<template v-slot:[`item.scheduler`]="{ item }">
							<span
								v-if="
									item.scheduler !== null &&
									item.scheduler !== undefined &&
									item.scheduler.supervisor !== null &&
									item.scheduler.supervisor !== undefined
								"
							>
								<v-chip color="red" label dark>{{ item.scheduler.supervisor.name }} (SUPERVISOR)</v-chip>
							</span>
							<span
								v-else-if="
									item.scheduler !== null &&
									item.scheduler !== undefined &&
									item.scheduler.driver !== null &&
									item.scheduler.driver !== undefined
								"
							>
								<v-chip color="second" label dark>{{ item.scheduler.driver.party.name }} (CONDUCTOR)</v-chip>
							</span>
							<span
								v-else-if="
									item.scheduler !== null &&
									item.scheduler !== undefined &&
									item.scheduler.driver !== null &&
									item.scheduler.operator !== undefined
								"
							>
								<v-chip color="third" label dark>{{ item.scheduler.operator.name }} (OPERADOR)</v-chip>
							</span>
						</template>
						<template v-slot:expanded-item="{ headers, item }">
							<td :colspan="headers.length" style="padding-top: 1rem">
								<v-list-item v-for="(ballot, i) in item.ballots" :key="ballot + i">
									<v-list-item-content>
										<v-list-item-title>BOLETA: # {{ ballot.number }}</v-list-item-title>
										<v-list-item-subtitle>UBICACIÓN DE GRIFO: {{ ballot.location_tap }}</v-list-item-subtitle>
										<v-list-item-subtitle
											>VOLUMEN DESCARGADO: {{ formatInTemplate(ballot.uncharged_volume) }} gL</v-list-item-subtitle
										>
										<v-list-item-subtitle>FECHA DE BOLETA: {{ ballot.receipt_ballot_date }}</v-list-item-subtitle>
										<v-list-item-subtitle v-if="ballot.state === 'accepted'">
											<v-chip label :color="getColor(ballot)">ESTADO DE BOLETA: ACEPTADA</v-chip>
										</v-list-item-subtitle>
										<v-list-item-subtitle v-if="ballot.state === 'reviewed'">
											<v-chip label :color="getColor(ballot)">ESTADO DE BOLETA: REVISADA</v-chip>
										</v-list-item-subtitle>
										<v-list-item-subtitle v-if="ballot.state === 'validated'">
											<v-chip label :color="getColor(ballot)">ESTADO DE BOLETA: VALIDADA</v-chip>
										</v-list-item-subtitle>
									</v-list-item-content>
								</v-list-item>
								<v-list-item v-for="(subplanning, i) in item.subplannings" :key="subplanning + i">
									<v-list-item-content>
										<v-list-item-subtitle>EMPRESA: {{ subplanning.company.name }}</v-list-item-subtitle>
										<v-list-item-subtitle># DE UNIDADES: {{ subplanning.number_vehicles }}</v-list-item-subtitle>
										<v-list-item-subtitle>ASIGNADAS POR: {{ subplanning.created_by }}</v-list-item-subtitle>
										<v-list-item-subtitle>MODIFICADA POR: {{ subplanning.updated_by }}</v-list-item-subtitle>
									</v-list-item-content>
									<v-btn
										icon
										height="40px"
										right
										width="40px"
										small
										color="primary"
										@click="emitEvent(subplanning, item)"
									>
										<v-icon>mdi-pencil</v-icon>
									</v-btn>
								</v-list-item>
							</td>
						</template>
						<!--Actualiza botton de contratos de transporte  -->
						<!-- Control ejecución columna Documento Subido -->
						<template v-slot:[`item.show_document_image_available`]="{ item }">
							<v-btn
								v-if="item.show_document_image_available !== null"
								icon
								:href="item.show_document_image_available"
								target="_blank"
							>
								<v-icon color="blue"> mdi-image </v-icon>
							</v-btn>
							<v-icon color="red" v-else> mdi-close-circle-outline </v-icon>
							<v-icon color="red" v-if="item.show_document_image_available !== null" @click="emitDeleteDoc(item.pk)">
								mdi-delete
							</v-icon>
						</template>
					</v-data-table>
					<v-row class="pl-0 pt-0 pr-3 pb-0 mt-0 mb-0" style="border-top: solid #f0f0f0 1px; bottom: 0">
						<span v-if="$vuetify.breakpoint.mdAndUp" class="pl-10 pt-2" />
						<v-spacer />
						<pagination
							v-if="showPagination"
							style="bottom: 0; height: 50px"
							class="ma-0 pa-0"
							:items-page="itemsPage"
							:row-limit="limitData"
							:length-data="totalData"
							@slicePage="pageSizeChange"
						/>
					</v-row>
				</v-card>
			</v-col>
		</v-row>
	</v-container>
</template>

<script>
import { mapState, mapMutations } from "vuex";
import { isNullBlankUndefined, isNullUndefined } from "../../util/reviewData";
import numeral from "numeral";

export default {
	name: "TableViewLayout",
	components: {
		Pagination: () => import("./Pagination.vue"),
		FilterForm: () => import("./FilterForm.vue"),
	},
	props: {
		headersTable: {
			type: Array,
			default: null,
		},
		loadingData: {
			type: Boolean,
			default: false,
		},
		dataTable: {
			type: Array,
			default: null,
		},
		totalData: {
			type: Number,
			default: 0,
		},
		limitData: {
			type: Number,
			default: 0,
		},
		showPagination: {
			type: Boolean,
			default: false,
		},
		btnsLeft: {
			type: Array,
			default: null,
		},
		btnsRight: {
			type: Array,
			default: null,
		},
		fieldsFilter: {
			type: Array,
			default: null,
		},
		itemsPage: {
			type: Array,
			default: null,
		},
		tabsFilterList: {
			type: Array,
			default: null,
		},
		showTabs: {
			type: Boolean,
			default: false,
		},
		showBtnFilter: {
			type: Boolean,
			default: false,
		},
		showBtnRefresh: {
			type: Boolean,
			default: false,
		},
		showBtnExpand: {
			type: Boolean,
			default: false,
		},
		showSelect: {
			type: Boolean,
			default: true,
		},
		showExpandRow: {
			type: Boolean,
			default: false,
		},
		showBtnConfig: {
			type: Boolean,
			default: false,
		},
		titlePage: {
			type: String,
			default: "",
		},
		methodFilter: {
			type: Function,
		},
		itemKeyTable: {
			type: String,
			default: "id",
		},
		tabValueFilterProp: {
			type: Number,
			default: null,
		},
	},
	data() {
		return {
			showFilter: false,
			selected: [],
			singleSelect: true,
			focus: true,
			columnValue: "",
			tabValueFilter: 0,
			options: {},
			ordering: "",
		};
	},
	watch: {
		options: {
			handler() {
				this.ordering = "";
				for (let i = 0; i < this.options.sortBy.length; i++) {
					if (this.options.sortDesc[i]) {
						this.ordering = this.ordering + "-";
					}
					this.ordering = this.ordering + "*" + this.options.sortBy[i] + "*";
					if (i !== this.options.sortBy.length - 1) {
						this.ordering = this.ordering + ",";
					}
				}
				if (!isNullUndefined(this.ordering)) {
					this.methodFilter(this.ordering);
				}
			},
			deep: true,
		},
	},
	created() {
		this.tabValueFilter = this.tabValueFilterProp;
	},
	computed: {
		...mapState(["expandViewTable"]),
		headers0() {
			if (this.headersTable !== null) return this.headersTable.filter((header) => header.show === true);
			else return this.headersTable;
		},
	},
	methods: {
		...mapMutations({
			setViewExpandTable: "SET_VIEW_EXPAND_TABLE",
		}),
		pageNumberChange(pageIndex) {
			this.$emit("pageNumberChange", pageIndex);
		},
		pageSizeChange(pageSize) {
			this.$emit("pageSizeChange", pageSize);
		},
		emitEvent(subItem, item) {
			this.$emit("editItem", {
				subItem: subItem,
				item: item,
			});
		},
		emitDeleteDoc(key) {
			this.$emit("deleteFile", key);
		},

		getColorContractControlGuide(item) {
			if (!isNullBlankUndefined(item.shipment_document_id)) {
				return "orange accent-1";
			}
			return "#C5CAE9";
		},
		getColor(item) {
			if (item.state === undefined) {
				if (item.get_state === "Por Descargar") return "pink lighten-4";
				else if (item.get_state === "En Progreso") return "indigo lighten-4";
				else if (item.get_state === "Rechazado") return "red accent-1";
				else if (item.get_state === "Completado") return "green lighten-3";
				else if (item.get_state === "Validado") return "green lighten-3";
				else if (item.get_state === "Aceptado") return "cyan lighten-3";
				else if (item.get_state === "Por Validar") return "cyan lighten-3";
				else if (item.get_state === "Aceptado con Observaciones") return "orange accent-1";
				return;
			}
			if (item.state === "Registrado" || item.state === "posted") return "blue lighten-3";
			else if (item.state === "Validado" || item.state === "confirmed") return "green lighten-3";
			else if (item.state === "Pendiente") return "";
			else if (item.state === "Por Vencer") return "orange accent-1";
			else if (item.state === "Vencido") return "red accent-1";
			else if (item.state === "Levantado" || item.state === "completed") return "blue lighten-3";
			else if (item.state === "accepted") return "cyan lighten-3";
			else if (item.state === "Aceptado") return "green lighten-3";
			else if (item.state === "Rechazado") return "red lighten-3";
			else if (item.state === "Ampliado") return "indigo lighten-3";
			else if (item.state === "validated") return "green lighten-3";
			else if (item.state === "on_progress") return "indigo lighten-4";
			else if (item.state === "register_petro") return "orange accent-1";
			else if (item.state === "draft") return "";
			else if (item.state === "under_review") return "blue lighten-3";
			else if (item.state === "attended") return "blue lighten-3";
			else if (item.state === "rejected") return "red accent-1";
			else if (item.state === "to_attend") return "indigo lighten-3";
			else if (item.state === "assigned") return "red lighten-4";
			else if (item.state === "expired") return "orange lighten-4";
			else if (item.state === "won") return "green lighten-3";
			else if (item.state === "lost") return "red lighten-3";

			else return "orange accent-1";
		},
		getColorLNC(state) {
			if (state === "Levantado") return "blue lighten-3";
			else if (state === "Pendiente") return "";
			else if (state === "Por Vencer") return "orange accent-1";
			else if (state === "Aceptado") return "green lighten-3";
			else if (state === "Vencido") return "red accent-1";
			else if (state === "Ampliado") return "indigo lighten-3";
			else return "orange accent-1";
		},
		getColorContract(state_contract) {
			if (state_contract === "VENCIDO") return "red accent-1";
			else if (state_contract === "VIGENTE") return "blue lighten-3";
			else if (state_contract === "POR COMPLETAR") return "orange accent-1";
			else if (state_contract === "COMPLETO") return "green lighten-3";
			else return "";
		},
		updateNameState(state) {
			if (state === "draft") return "BORRADOR";
			else if (state === "posted") return "REGISTRADO";
			else if (state === "confirmed") return "CONFIRMADO";
			else if (state === "under_review") return "EN REVISION";
			else if (state === "rejected") return "RECHAZADO";
			else if (state === "to_attend") return "POR ATENDER";
			else if (state === "assigned") return "ASIGNADO";
			else if (state === "to_confirm") return "POR CONFIRMAR";
			else if (state === "on_progress") return "EN PROGRESO";
			else if (state === "completed") return "COMPLETADO";
			else if (state === "attended") return "ATENDIDO";
			else if (state === "expired") return "VENCIDO";
			else if (state === "won") return "GANADO";
			else if (state === "lost") return "PERDIDO";

			// else if (state === "attended") {
			// 	//let todayDate = new Date();
			// 	let diffDays = moment(finalization_date).diff(moment(), "days") + 1;
			// 	if (closure_type === "won") return "GANADO";
			// 	else if (closure_type === "lost") return "PERDIDO";
			// 	else if (diffDays <= 0) return "VENCIDO";
			// 	else return "ATENDIDO";
			// } 
			else return state;
		},
		cleanSelected() {
			this.selected = [];
		},
		isArray(value) {
			return Object.prototype.toString.call(value) === "[object Array]";
		},
		isObject(val) {
			if (val === null) {
				return false;
			}
			return typeof val === "function" || typeof val === "object";
		},
		resetMethod() {
			this.$emit("resetFilter", true);
		},
		formatInTemplate(value) {
			if (isNullBlankUndefined(value)) return "0";
			return numeral(value).format("0,0.00");
		},
		// Envia evento Click a AdminContract
		disabledMethod(){
			this.$emit("disabledClear", true);
		}
	},
};
</script>
<style>
.v-data-table > .v-data-table__wrapper > table > tbody > tr > td,
.v-data-table > .v-data-table__wrapper > table > thead > tr > td,
.v-data-table > .v-data-table__wrapper > table > tfoot > tr > td {
	font-weight: 70 !important;
	font-size: small !important;
}
::-webkit-scrollbar {
	width: 9px;
	height: 9px;
}
::-webkit-scrollbar-thumb {
	background: #ccc;
	border-radius: 4px;
}
::-webkit-scrollbar-thumb:hover {
	background: #b3b3b3;
	box-shadow: 0 0 2px 1px rgba(0, 0, 0, 0.2);
}
::-webkit-scrollbar-thumb:active {
	background-color: #999999;
}
::-webkit-scrollbar-track {
	background: #e1e1e1;
	border-radius: 4px;
}
::-webkit-scrollbar-track:hover,
::-webkit-scrollbar-track:active {
	background: #d4d4d4;
}
</style>

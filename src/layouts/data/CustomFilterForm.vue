<template>
  <v-menu
      v-model="showFilter"
      :close-on-content-click="false"
      :nudge-width="250"
      offset-x
  >
    <template #activator="menu">
      <v-tooltip bottom>
        <template #activator="tooltip">
          <v-btn
              icon
              v-on="{ ...menu.on, ...tooltip.on }"
          >
            <v-icon>mdi-filter-outline</v-icon>
          </v-btn>
        </template>
        <span>FILTROS</span>
      </v-tooltip>
    </template>
    <v-card>
      <v-list>
        <v-list-item>
          <v-list-item-content>
            <v-list-item-title> FILTROS </v-list-item-title>
            <v-list-item-subtitle>
              GENERA GRÁFICOS Y TABLAS ACORDE AL TIEMPO
            </v-list-item-subtitle>
          </v-list-item-content>
          <v-list-item-action>
            <v-btn class="primary--text" icon>
              <v-icon>mdi-filter-outline</v-icon>
            </v-btn>
          </v-list-item-action>
        </v-list-item>
      </v-list>
      <v-divider class="mb-3" />
      <v-form ref="form" v-model="valid" lazy-validation @submit.prevent>
        <v-row class="ma-0 pa-0">
          <v-col
              v-for="k in Math.ceil(fieldsFilter.length / 6)"
              :key="k + 'cols'"
              cols="12"
              :md="Math.ceil(12 / Math.ceil(fieldsFilter.length / 6))"
              :lg="Math.ceil(12 / Math.ceil(fieldsFilter.length / 6))"
              class="ma-0 pa-0"
          >
            <v-row
                v-for="(f, index) in fieldsFilter"
                :key="index+'formfilterkey'"
                class="pa-0 ma-0"
            >
              <v-text-field
                  v-if="
                  f.type === 'text-field' && index < 6 * k && index >= 6 * (k - 1)
                "
                  v-model="f.value"
                  :rules="f.rule"
                  :label="f.label"
                  :required="f.required"
                  class="mx-3"
                  dense
                  outlined
                  clearable
                  @keyup.enter="
                  methodFilter(fieldsFilter);
                  hideFilter();
                "
              />
              <v-combobox
                  v-if="
                  f.type === 'combobox' &&
                  f.show &&
                  index < 6 * k &&
                  index >= 6 * (k - 1) &&
                  f.change !== null &&
                  f.change !== undefined
                "
                  v-model="f.value"
                  :items="f.items"
                  item-text="name"
                  item-value="pk"
                  :rules="f.rule"
                  :label="f.label"
                  :loading="f.loading"
                  :required="f.required"
                  class="mx-3"
                  dense
                  clearable
                  outlined
                  @change="f.change(f.value)"
              />
              <v-select
                  v-if="
                  f.type === 'v-select' &&
                  index < 6 * k &&
                  index >= 6 * (k - 1) &&
                  (f.change === null ||
                  f.change === undefined)
                "
                  v-model="f.value"
                  :items="f.items"
                  item-text="name"
                  item-value="pk"
                  :rules="f.rule"
                  :disabled="f.disabled"
                  :label="f.label"
                  :loading="f.loading"
                  :required="f.required"
                  class="mx-3"
                  dense
                  clearable
                  :multiple="f.multiple"
                  outlined
              />
              <v-select
                  v-if="
                  f.type === 'v-select' &&
                  index < 6 * k &&
                  index >= 6 * (k - 1) &&
                  f.change !== null &&
                  f.change !== undefined
                "
                  v-model="f.value"
                  :items="f.items"
                  item-text="name"
                  return-object
                  item-value="pk"
                  :rules="f.rule"
                  :label="f.label"
                  :disabled="f.disabled"
                  :loading="f.loading"
                  :required="f.required"
                  class="mx-3"
                  dense
                  clearable
                  outlined
                  @change="f.change(f.value)"
              />
              <v-combobox
                  v-if="
                  f.type === 'combobox' &&
                  f.show &&
                  index < 6 * k &&
                  index >= 6 * (k - 1) &&
                  (f.change == null || f.change === undefined)
                "
                  v-model="f.value"
                  :items="f.items"
                  item-text="name"
                  item-value="pk"
                  :loading="f.loading"
                  :rules="f.rule"
                  :label="f.label"
                  :required="f.required"
                  class="mx-3"
                  dense
                  clearable
                  outlined
              />
              <v-checkbox
                  v-if="
                  f.type === 'checkbox' && index < 6 * k && index >= 6 * (k - 1)
                "
                  v-model="f.value"
                  :label="f.label"
                  class="mx-3"
                  outlined
              />
              <v-menu
                  v-if="
                  f.type === 'datepicker' && index < 6 * k && index >= 6 * (k - 1)
                "
                  v-model="f.menu"
                  :close-on-content-click="false"
                  transition="scale-transition"
                  offset-y
                  min-width="auto"
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-text-field
                      v-model="f.value"
                      :label="f.label"
                      readonly
                      dense
                      v-bind="attrs"
                      :rules="f.rule"
                      outlined
                      :required="f.required"
                      class="mx-3"
                      v-on="on"
                  />
                </template>
                <v-date-picker
                    v-model="f.value"
                    color="primary"
                    no-title
                    :max="f.max"
                    :range="f.range"
                    scrollable
                >
                  <v-spacer />
                  <v-btn text color="primary" @click="f.menu = false">
                    OK
                  </v-btn>
                </v-date-picker>
              </v-menu>
              <v-menu
                  v-if="
                  f.type === 'timepicker' && index < 6 * k && index >= 6 * (k - 1)
                "
                  v-model="f.menu"
                  :close-on-content-click="false"
                  :nudge-right="40"
                  transition="scale-transition"
                  offset-y
                  max-width="290px"
                  min-width="290px"
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-text-field
                      v-model="f.value"
                      :label="f.label"
                      readonly
                      clearable
                      dense
                      outlined
                      :rules="f.rule"
                      :required="f.required"
                      class="mx-3"
                      v-bind="attrs"
                      v-on="on"
                  />
                </template>
                <v-time-picker
                    v-model="f.value"
                    color="primary"
                    full-width
                    @click:minute="f.menu = false"
                />
              </v-menu>
            </v-row>
          </v-col>
        </v-row>
      </v-form>
      <v-card-actions>
        <v-spacer />
        <v-btn text @click="hideFilter()">
          Cancelar
        </v-btn>
        <v-btn
            :disabled="!valid"
            color="primary"
            class="mx-1"
            type="submit"
            @click="
            methodFilter(fieldsFilter);
            hideFilter();
          "
        >
          Filtrar
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-menu>
</template>

<script>
export default {
  name: "CustomFilterForm",
  props: {
    fieldsFilter: {
      type: Array,
      default: null,
    },
  },
  data: () => ({
    valid: false,
    showFilter: false
  }),
  methods: {
    methodFilter() {
      this.$emit("submitFilter", true)
    },
    hideFilter(){
      this.showFilter = false
    },
    cleanForm(){
      this.$refs.form.reset()
    }
  },
};
</script>

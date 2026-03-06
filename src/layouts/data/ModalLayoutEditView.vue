<template>
  <v-card>
    <v-form ref="form" v-model="valid" lazy-validation @submit.prevent>
      <v-row v-for="(fcolum, index0) in fields" class="ma-0 pa-0" :key="index0 + 'field'">
        <v-col
          v-for="(k, index) in fcolum.columnsfield"
          :key="index + 'columnsfield'+ index0"
          cols="12"
          :md="Math.ceil(12 / Math.ceil(fcolum.columnsfield.length))"
          :lg="Math.ceil(12 / Math.ceil(fcolum.columnsfield.length))"
          class="ma-0 pa-0"
        >
          <v-card
            v-for="(group, index2) in k.groups"
            :key="index2 + 'columnsfield-group' + index+ index0"
            elevation="1"
            class="ma-2"
          >
            <v-card-subtitle v-if="!checkdata(group.titleGroup)">
              {{ group.titleGroup }}
            </v-card-subtitle>
            <v-row
              v-for="(frow, index3) in group.fieldsRows"
              :key="index3 + 'fieldsrow' + index2 + index+ index0"
              class="pa-0 ma-0"
            >
              <v-row
                v-for="(f, index4) in frow.columnsfieldInRow"
                :key="index4 + 'fieldsrowinColumns' + index2 + index + index3+ index0"
                class="pa-0 ma-0"
              >
                <v-text-field
                  v-if="f.type === 'text-field'"
                  v-model="f.value"
                  :rules="f.rule"
                  :label="f.label"
                  :required="f.required"
                  class="mx-3"
                  dense
                  outlined
                  @keyup.enter="
                    submit(fields);
                    cancel();
                  "
                />
                <v-select
                  v-if="
                    f.type === 'combobox' &&
                    f.show &&
                    f.change != null &&
                    f.change !== undefined
                  "
                  v-model="f.value"
                  :items="f.items"
                  item-text="name"
                  item-value="pk"
                  :rules="f.rule"
                  :label="f.label"
                  :required="f.required"
                  class="mx-3"
                  dense
                  outlined
                  @change="f.change(f.value)"
                />
                <v-select
                  v-if="
                    f.type === 'combobox' &&
                    f.show &&
                    (f.change == null || f.change === undefined)
                  "
                  v-model="f.value"
                  :items="f.items"
                  item-text="name"
                  item-value="pk"
                  :rules="f.rule"
                  :label="f.label"
                  :required="f.required"
                  class="mx-3"
                  dense
                  outlined
                />
                <v-checkbox
                  v-if="f.type === 'checkbox'"
                  v-model="f.value"
                  :label="f.label"
                  class="mx-3"
                  outlined
                />
                <v-menu
                  v-if="f.type === 'datepicker'"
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
                      clearable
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
                  v-if="f.type === 'timepicker'"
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
            </v-row>
          </v-card>
        </v-col>
      </v-row>
    </v-form>
  </v-card>
</template>

<script>
import { isNullBlankUndefined } from "../../util/reviewData.js";
export default {
  name: "ModalLayoutEditView",
  props: {
    fields: {
      type: Array,
      default: null,
    },
  },
  data: () => ({
    checkdata: isNullBlankUndefined,
    valid: false,
  }),
  methods: {
    submit() {
      this.$emit("submitFilter", true);
    },
    cancel() {
      this.$emit("cancel", true);
    },
  },
};
</script>

<template>
  <v-dialog v-model="dialog" persistent max-width="600px">
    <v-card>
      <v-list>
        <v-list-item>
          <v-list-item-content>
            <v-list-item-title> {{ titleModal }} </v-list-item-title>
            <v-list-item-subtitle v-if="subtitleModal != null && subtitleModal.value1!==undefined && subtitleModal.value1!==''" class="pt-2 pb-2">{{subtitleModal.value1}}</v-list-item-subtitle>
            <v-list-item-subtitle v-if="subtitleModal != null && subtitleModal.value2!==undefined && subtitleModal.value2!==''" class="pt-2 pb-2">{{subtitleModal.value2}}</v-list-item-subtitle>
            <v-list-item-subtitle v-if="subtitleModal != null && subtitleModal.value3!==undefined && subtitleModal.value3!==''" class="pt-2 pb-2">{{subtitleModal.value3}}</v-list-item-subtitle>
          </v-list-item-content>
          <v-list-item-action>
            <v-btn class="primary--text" icon>
              <v-icon>{{ iconModal }}</v-icon>
            </v-btn>
          </v-list-item-action>
        </v-list-item>
      </v-list>
      <v-divider class="mb-3" />
      <v-form ref="formActionImage" v-model="valid" lazy-validation @submit.prevent>
        <v-row class="ma-0 pa-0">
          <v-col cols="12" class="ma-0 pa-0">
            <v-row class="mx-3">
              <v-combobox
                v-if="selectedField !== null && selectedField.show &&
                selectedField.change !== null &&
                selectedField.change !== undefined"
                v-model="selectedField.value"
                :rules="selectedField.rule"
                :label="selectedField.label"
                :required="selectedField.required"
                :items="selectedField.items"
                item-value="pk"
                item-text="name"
                return-object
                dense
                outlined
                @change="selectedField.change(selectedField.value)"
              />
              <v-combobox
                v-if="
                  selectedField !== null && selectedField.show &&
                  (selectedField.change == null || selectedField.change === undefined)
                "
                v-model="selectedField.value"
                :rules="selectedField.rule"
                :label="selectedField.label"
                :required="selectedField.required"
                :items="selectedField.items"
                item-value="pk"
                item-text="name"
                return-object
                dense
                outlined
              />
            </v-row>
            <v-row class="mx-3">
              <v-text-field
                v-if="textField !== null && textField.show"
                v-model="textField.value"
                :rules="textField.rule"
                :label="textField.label"
                :required="textField.required"
                dense
                outlined
              />
            </v-row>
            <v-row>
              <v-textarea
                  v-if="textFieldArea !== null && textFieldArea.show"
                  v-model="textFieldArea.value"
                  :rules="textFieldArea.rule"
                  class="mx-3"
                  :label="textFieldArea.label"
                  :required="textFieldArea.required"
                  dense
                  outlined
              />
            </v-row>
            <v-row>
              <v-file-input
                v-if="fileInput !== null && fileInput.show &&
                  (!fileInput.multiple||fileInput.multiple===null||fileInput.multiple===undefined||fileInput.multiple==='')
                "
                v-model="fileInput.value"
                :label="fileInput.label"
                show-size
                class="mx-3"
                :accept="fileInput.accept"
                :rules="fileInput.rule"
                :required="fileInput.required"
                dense
                outlined
                truncate-length="20"
              />
              <v-file-input
                  v-if="fileInput !== null && fileInput.show && fileInput.multiple"
                  v-model="fileInput.value"
                  :label="fileInput.label"
                  show-size
                  multiple
                  :accept="fileInput.accept"
                  :rules="fileInput.rule"
                  :required="fileInput.required"
                  dense
                  outlined
                  truncate-length="20"
              />
            </v-row>
            <v-row class="mx-3">
              <v-menu
                v-if="dateInput !== null && dateInput.show"
                v-model="dateInput.menu"
                :close-on-content-click="false"
                transition="scale-transition"
                offset-y
                max-width="290px"
                min-width="auto"
              >
                <template v-slot:activator="{ on, attrs }">
                  <v-text-field
                    v-model="dateInput.value"
                    :label="dateInput.label"
                    clearable
                    persistent-hint
                    outlined
                    readonly
                    :rules="dateInput.rule"
                    :required="dateInput.required"
                    v-bind="attrs"
                    v-on="on"
                  />
                </template>
                <v-date-picker
                  v-model="dateInput.value"
                  no-title
                  @input="dateInput.menu = false"
                />
              </v-menu>
            </v-row>
            <v-row v-if="radioOptions" class="px-3 d-flex flex-row-reverse">
              <v-radio-group v-model="radioOptions.group" row>
                <v-radio
                    v-for="(op,indx) in radioOptions.options"
                    :key="indx +'radioUM'"
                    :value="op.value"
                    class="mx-3"
                    :label="op.label"
                    color="primary"
                />
              </v-radio-group>
            </v-row>
          </v-col>
        </v-row>
      </v-form>
      <v-card-actions v-if="showActions">
        <v-spacer />
        <v-btn text @click="cancel()"> Cancelar </v-btn>
        <v-btn
            v-if="auxButton!==null"
            :color="auxButton.color"
            dark
            :loading="auxButton.loading"
            @click="auxButton.action()"
        >
          <v-icon left> {{auxButton.icon}} </v-icon>
          {{auxButton.label}}
        </v-btn>
        <v-btn
          :disabled="!valid"
          color="primary"
          class="mx-1"
          :loading="loading"
          type="submit"
          @click="
            methodSubmit();
          "
        >
          {{ textAction }}
        </v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<script>
export default {
  name: "ModalActionImage",
  props: {
    dialog: {
      type: Boolean,
      default: false,
    },
    titleModal: {
      type: String,
      default: '',
    },
    subtitleModal: {
      type: Object,
      default: null,
    },
    iconModal: {
      type: String,
      default: 'mdi-more',
    },
    textAction: {
      type: String,
      default: 'Guardar',
    },
    textField: {
      type: Object,
      default: null,
    },
    textFieldArea: {
      type: Object,
      default: null,
    },
    selectedField: {
      type: Object,
      default: null,
    },
    fileInput: {
      type: Object,
      default: null,
    },
    showActions: {
      type: Boolean,
      default: true,
    },
    dateInput: {      
      type: Object,
      default: null,
    },
    radioOptions: {
      type: Object,
      default: null,
    },
    loading: {
      type: Boolean,
      default: false,
    },
    auxButton: {
      type: Object,
      default: null,
    }
  },
  data: () => ({
    valid: false,
    rule: [(v) => !!v || 'Este campo es requerido'],
  }),
  mounted () {
    this.innerValue = this.value
  },
  methods: {
    methodSubmit () {
      if (this.$refs.formActionImage.validate()) {
        this.$emit("submit", true);
      } else {
        this.$refs.formActionImage.validate(true)
      }
    },
    cancel () {
      this.$emit("cancel", true);
    },
  },
};
</script>

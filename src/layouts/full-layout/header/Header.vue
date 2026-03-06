<template>
  <v-app-bar app clipped-left clipped-right color="primary" dark>
    <v-toolbar-title class="align-center d-flex">
      <span
        class="logo-text ml-10 mr-10"
        :class="`${showLogo ? '' : 'hidelogo'}`"
      >
        UP WORK
      </span>
    </v-toolbar-title>
    <div @click="showhideLogo">
      <v-app-bar-nav-icon
        @click="
          $vuetify.breakpoint.smAndDown
            ? setSidebarDrawer(!Sidebar_drawer)
            : $emit('input', !value)
        "
      />
    </div>
    <!--v-btn dark icon class="mr-1 d-sm-block d-none" @click="searchbox">
      <v-icon>mdi-magnify</v-icon>
    </v-btn-->
    <div v-if="showSearch" class="searchinput primary">
      <template>
        <v-autocomplete
          v-model="searchSide"
          placeholder="BUSCAR Y PRESIONAR ENTER"
          class="mt-3 mb-0"
          append-icon="mdi-close"
          @click:append="searchbox"
          :items="sideAlternativeList"
          hide-no-data
          hide-selected
          item-text="name"
          item-value="route"
          @keyup.enter="goToPage"
        />
      </template>
    </div>
    <v-spacer />
    <!--v-btn
        :loading="loadingData"
        v-if="dataUser1.user.is_staff || dataUser1.user_group.includes('staff') || dataUser1.user.is_superuser" dark icon class="mr-2" @click="dialogUploadProgram = true">
      <v-badge color="green" dot>
        <v-icon>mdi-upload</v-icon>
      </v-badge>
    </v-btn-->
    <modal-action-image
        :dialog="dialogUploadProgram"
        :title-modal="'SUBIR PROGRAMACIÓN'"
        :icon-modal="'mdi-upload'"
        :file-input="fileInput"
        :text-action="'SUBIR PROGRAMACIÓN'"
        :show-actions="true"
        @cancel="
        dialogUploadProgram = false;
        fileInput.value = null;
      "
        @submit="submitUploadProgram"
    />
    <v-menu
        bottom
        left
        offset-y
        origin="top right"
        transition="scale-transition"
    >
      <template v-slot:activator="{ on }">
        <v-btn dark icon v-on="on" class="mr-2">
          <v-badge color="red" dot>
            <v-icon>mdi-file-document</v-icon>
          </v-badge>
        </v-btn>
      </template>
      <v-list>
        <h4 class="px-5 py-3 pt-2 font-weight-medium title">MANUALES DE USUARIO</h4>
        <v-divider />
        <v-list-item v-for="(item, i) in manuals" :key="i">
          <v-list-item-title>
            <div class="d-flex align-center py-3">
              <div class>
                <v-btn
                    class="mr-3"
                    depressed
                    fab
                    small
                    dark
                    :color="item.color"
                    :href="item.href"
                    target="_blank"
                >
                  <v-icon dark>{{ item.icon }}</v-icon>
                </v-btn>
              </div>
              <div>
                <h4 class="font-weight-medium">{{ item.title }}</h4>
                <span class="text--secondary caption descpart d-block text-truncate">
                  {{ item.desc }}
                </span>
                <small class="text--secondary">{{ item.sub_desc }}</small>
              </div>
            </div>
          </v-list-item-title>
          <v-list-item-action>
            <v-btn icon :to="item.href" target="_blank">
              <v-icon color="grey">mdi-eye</v-icon>
            </v-btn>
          </v-list-item-action>
        </v-list-item>
      </v-list>
    </v-menu>

    <v-menu
      bottom
      left
      offset-y
      origin="top right"
      transition="scale-transition"
    >
      <template v-slot:activator="{ on }">
        <v-btn dark icon v-on="on" class="mr-2">
          <v-badge color="red" dot>
            <v-icon>mdi-cellphone</v-icon>
          </v-badge>
        </v-btn>
      </template>

      <v-list>
        <h4 class="px-5 pt-2 py-3 font-weight-medium">APLICACIONES MÓVILES</h4>
        <v-divider></v-divider>
        <v-list-item v-for="(item, i) in apps_mobile" :key="i">
            <v-list-item-avatar>
              <v-icon
                  class="green lighten-1"
                  dark
              >
                mdi-android
              </v-icon>
            </v-list-item-avatar>
            <v-list-item-title>
              <div class="d-flex align-center py-3">
                <div>
                  <h4 class="font-weight-medium">{{ item.title }}</h4>
                  <span class="text--secondary caption descpart d-block text-truncate">
                  VERSIÓN: {{item.version}}
                </span>
                </div>
              </div>
            </v-list-item-title>
            <v-list-item-action>
              <v-btn icon download :href="item.href" target="_blank">
                <v-icon color="grey">mdi-download</v-icon>
              </v-btn>
            </v-list-item-action>
        </v-list-item>
      </v-list>
    </v-menu>
    <v-menu
      bottom
      left
      offset-y
      origin="top right"
      transition="scale-transition"
    >
      <template v-slot:activator="{ on }">
        <v-btn dark icon v-on="on" class="mr-1">
          <v-icon>mdi-account</v-icon>
        </v-btn>
      </template>

      <v-list>
        <v-list-item id="profile" @click="&quot;d&quot;;">
          <v-list-item-title v-text="'DATOS DE USUARIO'" />
        </v-list-item>
        <v-divider class="mb-2 mt-2" />
        <v-list-item id="settings" @click="&quot;d&quot;;">
          <v-list-item-title v-text="'PREFERENCIAS'" />
        </v-list-item>
        <v-divider class="mb-2 mt-2" />
        <v-list-item @click="logout()">
          <v-list-item-title v-text="'CERRAR SESIÓN'" />
        </v-list-item>
        <v-menu
          v-model="menu"
          :close-on-content-click="false"
          activator="#settings"
          bottom
          content-class="v-settings"
          left
          nudge-left="8"
          offset-x
          origin="top right"
          transition="scale-transition"
        >
          <v-card class="text-center mb-0" width="300">
            <v-card-text>
              <strong class="mb-3 d-inline-block"> COLORES </strong>
              <v-item-group v-model="themecolor">
                <v-item
                  v-for="tcolor in themecolors"
                  :key="tcolor"
                  :value="tcolor"
                  class="mt-2"
                >
                  <template v-slot="{ active, toggle }">
                    <v-avatar
                      :class="active && 'v-settings__item--active'"
                      :color="tcolor"
                      class="v-settings__item mr-2"
                      size="25"
                      @click="toggle"
                      @click.stop="changePrefence(false)"
                    />
                  </template>
                </v-item>
              </v-item-group>
              <v-divider class="my-4 primary" />
              <v-row align="center" no-gutters>
                <v-col cols="auto"> MODO OSCURO </v-col>
                <v-spacer />
                <v-col cols="auto">
                  <v-switch
                    v-model="$vuetify.theme.dark"
                    class="ma-0 pa-0"
                    color="primary"
                    hide-details
                    @change="changePrefence(false)"
                  />
                </v-col>
              </v-row>
              <v-divider class="my-4 primary" />
              <v-row align="center" no-gutters>
                <v-col cols="auto"> TAMAÑO DE PÁGINA </v-col>
              </v-row>
              <v-slider
                  class="mt-10"
                  v-model="sizePage"
                  thumb-label="always"
                  max="30"
                  min="0"
                  @change="changePrefence(true)"
              />
            </v-card-text>
          </v-card>
        </v-menu>        
        <v-menu
          v-model="menuProfile"
          :close-on-content-click="false"
          activator="#profile"
          bottom
          content-class="v-profile"
          left
          nudge-left="8"
          offset-x
          origin="top right"
          transition="scale-transition"
        >
          <v-card class="text-center mb-0" width="300">
            <v-list>
              <v-list-item>
                <v-list-item-avatar>
                  <img src="../../../assets/escudo-1.png" width="250"/>
                </v-list-item-avatar>

                <v-list-item-content>
                  <v-list-item-title>{{ toUpperDataAsync(dataUser2.fullname) }}</v-list-item-title>
                  <v-list-item-subtitle style="font-size: 12px;">{{ toUpperDataAsync(dataUser1.user.company.name) }}</v-list-item-subtitle>
                </v-list-item-content>

                <v-list-item-action>
                  <v-btn icon>
                    <v-icon>mdi-account-circle</v-icon>
                  </v-btn>
                </v-list-item-action>
              </v-list-item>
            </v-list>
              <v-divider class="primary" />
            <v-card-text>
              <strong class="mb-3 d-inline-block"> DATOS DE USUARIO </strong>
              <v-row align="center" no-gutters>
                <v-col cols="auto"> CORREO: {{ toUpperDataAsync(dataUser1.user.email) }}</v-col>
              </v-row>
              <v-row align="center" no-gutters>
                <v-col cols="auto"> USUARIO: {{ toUpperDataAsync(dataUser1.user.username) }}</v-col>
              </v-row>
              <v-row align="center" no-gutters class="mt-2">
                <v-btn
                  text
                  class="mb-0"
                  color="primary"
                  @click="show2factorConfig=!show2factorConfig"
                >
                  CONFIGURACIÓN 2 FACTOR
                </v-btn>
              </v-row>
              <v-row v-if="show2factorConfig">
                <vue-qrcode style="margin:auto;" :value="qrData" :options="{ width: 250 }"></vue-qrcode>
                <div class="input-wrapper">
                <PincodeInput
                  v-model="code"
                  :length="6"
                  placeholder="0"
                />
                <v-btn
                  class="mt-2"
                  :disabled="!verifyPin()"
                  @click="changeConfig2Factor()"
                  color="primary"
                >
                  CAMBIAR CONFIGURACIÓN
                </v-btn>
              </div>
              </v-row>
            </v-card-text>
          </v-card>
        </v-menu>
      </v-list>
    </v-menu>
  </v-app-bar>
</template>
<script>
// Utilities
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import { mapState, mapMutations } from "vuex";
import SidebarItems from "../sidebar/SidebarItems.js";
import {isNullBlankUndefined} from "../../../util/reviewData";
const AuthorizationRepository = RepositoryFactory.get("authentication");
const GuiaRemisionRepository = RepositoryFactory.get("guiaRemision");
const CheckListRepository = RepositoryFactory.get("checklist");
const OperationRepository = RepositoryFactory.get("operation");

export default {
  name: "Header",
  components: {
    VueQrcode: () => import("@chenfengyuan/vue-qrcode"),
    PincodeInput: () => import("vue-pincode-input"),
    ModalActionImage: () => import("../../data/ModalActionImage.vue"),
  },
  props: {
    value: {
      type: Boolean,
      default: false,
    },
  },
  data: () => ({
    show2factorConfig: false,
    sizePage: 8,
    showLogo: true,
    ruleNumber: [
      (value) => Number.isInteger(Number(value)) || "Este campo debe ser un número",
      (value) => value < 2147483647 || "El número es muy grande",
    ],
    dialogUploadProgram: false,
    code: '',
    showSearch: false,
    qrData: 'a',
    manuals: [
      {
        title: "UPWORK DOCUMENTACIÓN",
        color: "error",
        icon: "mdi-file-cloud",
        desc: "MANUAL DE USUARIO",
        sub_desc: "ACTUALIZADO EL: 23032022",
        href: "/web/manual-web"
      },
    ],
    apps_mobile: [],
    routesAvailable: SidebarItems,
    userprofile: [{ title: "CERRAR SESIÓN" }],
    themecolor: "#D60B14",
    themecolors: ["#D60B14", "#0087CC", "#07A471"],
    searchSide: '',
    menu: false,
    menuProfile: false,
    saveImage: "",
    configColor: {
      color: "",
      dark: "",
      sidebarbackground: "",
    },
    href() {
      return undefined;
    },
    dataUser1: '',
    dataUser2: '',
    dataUser3: '',
    sideAlternativeList : [
      {
        name: 'DashBoard Checklist',
        route: 'dash/dash-checklist'
      },
      {
        name: 'Listado Checklist',
        route: 'checklist/listado-checklist'
      },
      {
        name: 'No Conformidades',
        route: 'checklist/no-conformidades'
      },
    ],
    loadingData: false,
    fileInput: {
      show: true,
      label: "ELEGIR UN ARCHIVO",
      required: true,
      rule: [(v) => !!v || "Este campo es requerido"],
      accept: ".xls, .xlsx",
      value: null,
    },
  }),

  computed: {
    ...mapState(["Sidebar_drawer"]),
    /*btntext() {
      return this.dataItem3 === null || this.dataItem3 === undefined || this.dataItem3.is_tfa_active === false
        ? "ACTIVAR 2 FACTOR"
        : "DESACTIVAR 2 FACTOR";
    },*/
  },
  created() {
    this.dataUser1 = AuthorizationRepository.getLocalUser()
    this.dataUser2 = AuthorizationRepository.getExtraDataLocalUser()
    this.dataUser3 = AuthorizationRepository.getLocalTFactor()
    this.getQR(this.dataUser1.user.id)
    this.apps_mobile = []
    this.getApplicationMobile();
    let dataPreference = JSON.parse(AuthorizationRepository.getLocalPreference());
    if (!isNullBlankUndefined(dataPreference)){
      this.themecolor = dataPreference.themecolor
      this.$vuetify.theme.dark = dataPreference.theme
      this.sizePage = dataPreference.sizePage
    }
  },
  watch: {
    themecolor(val) {
      (this.$vuetify.theme.themes[this.isDark ? "dark" : "light"].primary = val),
        (this.$vuetify.theme.themes[this.isLight ? "light" : "dark"].primary = val);
    },
    setSidebarColor(val) {
      this.$store.commit("SET_SIDEBAR_COLOR", val);
    },
  },
  methods: {
    ...mapMutations({
      setSidebarDrawer: "SET_SIDEBAR_DRAWER",
      setPageSize: "SET_PAGE_SIZE"
    }),
    changePrefence(page){
      if(page){
        this.setPageSize(this.sizePage)
      }
      localStorage.setItem('user-preferences', JSON.stringify({
        themecolor: this.themecolor,
        theme: this.$vuetify.theme.dark,
        sizePage: this.sizePage
      }))
    },
    showhideLogo: function () {
      this.showLogo = !this.showLogo;
    },
    routesAvailableMethod () {
      let aux = []
      for (let i = 0; i< this.routesAvailable.length; i++){
        aux.push(this.routesAvailable[i].title)
      }
      return aux
    },
    searchbox: function () {
      this.showSearch = !this.showSearch;
    },
    logout() {
      sessionStorage.clear();
      localStorage.removeItem("user");
      localStorage.removeItem("user-extra");
      localStorage.removeItem("user-permission");
      localStorage.removeItem("set-tfa");
      localStorage.removeItem("contractCarrier");
      localStorage.removeItem("contractServices");
      this.$router.replace({ path: "/" });
      AuthorizationRepository.userCache();
    },
    goToPage(){
      if (this.$router.currentRoute.path.split('/').pop() !== this.searchSide) {
        this.$router.replace(this.searchSide)
      }
    },
    getQR: async function (dataUser3) {
      const responseQR = await AuthorizationRepository.QRCODE(dataUser3)
      this.qrData = responseQR.data.raw_qr_code
    },
    getApplicationMobile: async function () {
      if( this.dataUser1.user_permissions.includes('authentication.checklist-enter_checklist_app')) {
        const response = await CheckListRepository.getAPKMobile()
        let finalData = response.data.filter((item)=>{
          return item.is_active;
        })
        if (finalData.length>0) {
          this.apps_mobile.push({
            title: "UP-CHECKLIST",
            href: finalData[0].file,
            version: finalData[0].version,
          })
        }
      }
      if(!isNullBlankUndefined(this.dataUser1.operator.id)||this.dataUser1.user.is_superuser) {
        const response = await OperationRepository.getAPKMobile()
        let finalData = response.data.filter((item)=>{
          return item.is_active;
        })
        if (finalData.length>0) {
          this.apps_mobile.push({
            title: "UP-OPERACIONES",
            href: finalData[0].file,
            version: finalData[0].version,
          })
        }
      }
    },
    changeConfig2Factor: async function () {
      try {
        const response = await AuthorizationRepository.setTFactor({ pin:this.code})
        this.dataItem3 = {
          is_tfa_active: true,
          user_id: this.dataUser1.user.id,
        }
        localStorage.setItem('set-tfa', JSON.stringify(this.dataItem3))
        this.$emit('NotificationSuccess', response.data.message)
        this.menuProfile = false
      } catch(error) {
        this.$emit('NotificationError', error.response.data.message)
      }
    },
    verifyPin() {
      if (this.code === null ){
        return false
      }
      return this.code.length === 6;
    },
    submitUploadProgram: async function () {
      this.loadingData = true;
      let formData = new FormData();
      formData.append("file", this.fileInput.value);
      try {
        await GuiaRemisionRepository.postFileProgram(formData);
        this.dialogUploadProgram = false;
        this.$emit("NotificationSuccess", "");
        this.fileInput.value = null;
      } catch (error) {
        console.log(error)
      } finally {
         this.loadingData = false;
      }
    },
    toUpperDataAsync(data){
      if(data===null||data===undefined||data===''){
        return data;
      } else {
        return data.toUpperCase();
      }
    }
  },
};
</script>

<style lang="scss">
.hidelogo {
  display: none;
}
.searchinput {
  position: absolute;
  width: 100%;
  margin: 0;
  left: 0;
  z-index: 10;
  padding: 0 15px;
}
.descpart {
  max-width: 220px;
}
.input-wrapper{
  text-align: center;
}
</style>

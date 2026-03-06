import Vue from "vue";
import App from "./App.vue";
import vuetify from "./plugins/vuetify";
import router from "./router";
import store from "./store/store";
import Vuebar from "vuebar";
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import 'leaflet-geosearch/dist/geosearch.css'
import VueGeolocation from 'vue-browser-geolocation'
import VueMask from "v-mask";  
import MaskedInput from 'vue-text-mask';
import "./plugins/base";
//import * as Sentry from "@sentry/vue";
import VueSkycons from "vue-skycons";

Vue.use(VueGeolocation)
Vue.use(VueMask)  
Vue.component('masked-input', MaskedInput);

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: require('leaflet/dist/images/marker-icon-2x.png'),
  iconUrl: require('leaflet/dist/images/marker-icon.png'),
  shadowUrl: require('leaflet/dist/images/marker-shadow.png'),
})
Vue.use(VueSkycons, {
  color: "#1e88e5",
});
Vue.config.productionTip = false;
Vue.use(Vuebar);

/*Sentry.init({
  Vue,
  dsn: "https://2c6745143f484551b94a8971158d760f@o966499.ingest.sentry.io/6073077",
  environment: process.env.VUE_APP_ENV,
  tracesSampleRate: 1.0,
});*/

new Vue({
  vuetify,
  store,
  router,
  render: (h) => h(App),
}).$mount("#app");

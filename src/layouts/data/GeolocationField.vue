<template>
  <v-dialog
      v-model="menuMap"
      top
      :close-on-content-click="false"
      width="600"
  >
    <template v-slot:activator="{ on, attrs }">
      <v-text-field
          v-model="location"
          :label="labelGeo"
          dense
          v-bind="attrs"
          outlined
          readonly
          v-on="on"
          @click="openLocationGps(); showMapaWithTimer()"
      />
    </template>
    <l-map
        v-if="mapShow"
        :zoom="zoom"
        :center="center"
        :options="mapOptions"
        style="height: 400px; width: 600px; background:white;"
    >
      <l-tile-layer
          :url="url"
          :attribution="attribution"
      />
      <v-geosearch :options="geosearchOptions2" />
      <l-marker
          :key="marker.id"
          :lat-lng="marker.position"
          :visible="marker.visible"
          :draggable="marker.draggable&&editableGeo"
          @drag="logPosition"
      />
    </l-map>
    <v-container style="background:white">
      <v-row class="mt-3">
        <v-col
            cols="12"
            lg="6"
            md="6"
            sm="12"
            class="pl-7 pr-7"
        >
          <v-row>
            <v-text-field
                v-model="marker.position.lat"
                label="Lat"
                dense
                style="font-size:13px;"
                type="number"
                class="mr-2"
                :disabled="loadingBrowserLocation||!editableGeo"
            />
          </v-row>
          <v-row>
            <v-text-field
                v-model="marker.position.lng"
                label="Lng"
                dense
                style="font-size:13px;"
                type="number"
                :disabled="loadingBrowserLocation||!editableGeo"
            />
          </v-row>
        </v-col>
        <v-col
            cols="12"
            lg="6"
            md="6"
            sm="12"
            class="mr-0"
        >
          <v-row class="pr-5 pb-5 ml-2">
            <v-btn
                :loading="loadingBrowserLocation"
                small
                :disabled="!editableGeo"
                style="width:100%;"
                @click="getLocationGps()"
            >
              MI UBICACIÓN
              <v-icon
                  right
                  dark
              >
                mdi-map-marker
              </v-icon>
            </v-btn>
          </v-row>
          <v-row class="pr-2 mb-2 d-flex flex-row-reverse">
            <v-btn
                :loading="loadingBrowserLocation"
                color="primary"
                text
                small
                class="mr-2"
                @click="menuMap=false"
            >
              {{ editableGeo?'CANCELAR':'CERRAR' }}
            </v-btn>
            <v-btn
                :loading="loadingBrowserLocation"
                :disabled="!editableGeo"
                color="primary"
                small
                @click="confirmLocation()"
            >
              CONFIRMAR
            </v-btn>
          </v-row>
        </v-col>
      </v-row>
    </v-container>
  </v-dialog>
</template>

<script>
import {latLng} from "leaflet";
import {OpenStreetMapProvider} from "leaflet-geosearch";
import VGeosearch from "vue2-leaflet-geosearch";
import 'leaflet/dist/leaflet.css'
import {LMap, LMarker, LTileLayer} from "vue2-leaflet";
import {isNullBlankUndefined} from "../../util/reviewData";

export default {
  name: "GeolocationField",
  props: {
    labelGeo: {
      type: String,
      default: 'GEOLOCALIZACIÓN',
    },
    location: {
      type: Array,
      default: null
    },
    editableGeo: {
      type: Boolean,
      default: true
    }
  },
  components: {
    VGeosearch,
    LMap,
    LTileLayer,
    LMarker,
  },
  data: () => ({
    menuMap: false,
    zoom: 16,
    mapShow: false,
    center: latLng(-12.0471763, -77.09298526131937),
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors',
    currentZoom: 16,
    currentCenter: latLng(-12.0471763, -97.09298526131937),
    showParagraph: false,
    mapOptions: {
      zoomSnap: 0.5,
    },
    showMap: true,
    staticAnchor: [5, 5],
    iconSize: 5,
    marker: {
      id: 'm1',
      position: { lat: -12.0471763, lng: -77.09298526131937 },
      draggable: true,
      visible: true,
    },
    geosearchOptions2: {
      provider: new OpenStreetMapProvider(),
      showMarker: false,
      showPopup: false,
      maxMarkers: 10000000,
      retainZoomLevel: true,
      animateZoom: false,
      autoClose: true,
      searchLabel: 'BUSCAR',
      keepResult: false,
      updateMap: true,
    },
    loadingBrowserLocation: false,
  }),
  created() {
    this.geosearchOptions2.popupFormat = (({ result })=>{
      this.marker.position.lat = result.y
      this.marker.position.lng = result.x
      this.centerUpdate(latLng(Number(result.y), Number(result.x)))
    });
  },
  methods:{
    centerUpdate (center) {
      this.currentCenter = center
      this.center = center
    },
    logPosition: function (e) {
      this.marker.position.lat = e.latlng.lat
      this.marker.position.lng = e.latlng.lng
    },
    showMapaWithTimer () {
      setTimeout(() => {
        this.mapShow = true
      }, 100)
    },
    openLocationGps(){
      if(isNullBlankUndefined(this.location)){
        this.getLocationGps()
        return;
      }
      if(this.location.length !== 2){
        this.getLocationGps()
        return
      }
      if(isNullBlankUndefined(this.location[0])
          ||isNullBlankUndefined(this.location[1])){
        this.getLocationGps()
        return
      }
      this.marker.position = {
        lat: this.location[0],
        lng: this.location[1],
      }
      this.centerUpdate(latLng(Number(this.marker.position.lat), Number(this.marker.position.lng)))
    },
    getLocationGps () {
      this.loadingBrowserLocation = true
      const options = {
        enableHighAccuracy: false,
        timeout: Infinity,
        maximumAge: 0,
      }
      this.$getLocation(options).then(coordinates => {
        this.loadingBrowserLocation = false
        this.marker.position = {
          lat: coordinates.lat,
          lng: coordinates.lng,
        }
        this.centerUpdate(latLng(Number(this.marker.position.lat), Number(this.marker.position.lng)))
      })
    },
    confirmLocation () {
      this.menuMap = false
      if (this.location === null) {
        this.$emit("confirm", []);
        return
      }
      this.$emit("confirm", [this.marker.position.lat,this.marker.position.lng]);
    },
  }
}
</script>

<style scoped>

</style>
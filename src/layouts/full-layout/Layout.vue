<template>
  <v-app id="inspire">
    <Header v-if="!expandViewTable" v-model="expandOnHover"
        @NotificationSuccess="showSnackbarSuccess"
        @NotificationWarning="showSnackbarWarning"
        @NotificationError="showSnackbarError"
        @NotificationInfo="showSnackbarInfo">
    </Header>
    <v-main>
      <!--v-tabs v-if="!expandViewTable" fixed-tabs>
        <v-tab to="/checklist/listado-checklist">
          Chekslist
          <v-btn icon class="ml-2">
            <v-icon x-small>mdi-close</v-icon>
          </v-btn>
        </v-tab>
        <v-tab to="/boletas/boletas-descarga">
          Boletas
          <v-btn icon class="ml-2">
            <v-icon x-small>mdi-close</v-icon>
          </v-btn>
        </v-tab>
      </v-tabs-->
      <v-container fluid class="page-wrapper">
        <router-view 
          @NotificationSuccess="showSnackbarSuccess"
          @NotificationWarning="showSnackbarWarning"
          @NotificationError="showSnackbarError"
          @NotificationInfo="showSnackbarInfo"
        />
      </v-container>

      <!--v-btn bottom color="success" dark fab fixed right  @click.stop="testMessage()">
        <v-icon>mdi-cog</v-icon>
      </v-btn-->
      <!--v-tabs centered="centered" grow v-model="activeTab">
        <v-tab v-for="tab of tabs" :key="tab.id" :id="tab.id" :to="tab.route" exact>
          <v-icon>{{ tab.icon }}</v-icon>
        </v-tab>

        <v-tabs-items v-model="activeTab" @change="updateRouter($event)">
          <v-tab-item v-for="tab of tabs" :key="tab.id" :value="tab.route" class="tab_content">
            <router-view v-show="tab.route === activeTab"
                         @NotificationSuccess="showSnackbarSuccess"
                         @NotificationWarning="showSnackbarWarning"
                         @NotificationError="showSnackbarError"
                         @NotificationInfo="showSnackbarInfo"
            />
          </v-tab-item>
        </v-tabs-items>
      </v-tabs-->
      <!--v-tabs v-model="activeTab">
        <v-tab key="tab-1" to="/checklist/listado-checklist" ripple>
          Checklist
        </v-tab>
        <v-tab key="tab-2" to="/boletas/boletas-descarga" ripple>
          Boletas
        </v-tab>

        <v-tab-item id="/checklist/listado-checklist">
          <v-container fluid class="page-wrapper">
            <router-view
              @NotificationSuccess="showSnackbarSuccess"
              @NotificationWarning="showSnackbarWarning"
              @NotificationError="showSnackbarError"
              @NotificationInfo="showSnackbarInfo"
            />
          </v-container>
        </v-tab-item>
        <v-tab-item id="/boletas/boletas-descarga">
          <router-view v-if="activeTab === '/boletas/boletas-descarga'" />
        </v-tab-item>
      </v-tabs-->
    </v-main>
    <Sidebar
      v-if="!expandViewTable"
      :expand-on-hover.sync="expandOnHover"
    />
    <v-snackbar v-model="showSnackbar" :timeout="4000" left shaped bottom>
      <v-icon left>{{icon}}</v-icon> {{message}}
      <template v-slot:action="{ attrs }">
        <v-btn :color="color" text v-bind="attrs" @click="showSnackbar = false">
          CERRAR
        </v-btn>
      </template>
    </v-snackbar>
    <!--Customizer v-model="expandOnHover"></Customizer-->
    <!--Footer></Footer-->
  </v-app>
</template>

<script>
import { mapState, mapMutations } from "vuex";
import RepositoryFactory from "../../repositories/factory/RepositoryFactory";
import { getWebSocketCheckList, getWebSocketBallot } from "../../repositories/clients/websocket";

const AuthorizationRepository = RepositoryFactory.get("authentication");
export default {
  name: "Layout",
  beforeRouteEnter(to, from, next) {
    if (
      AuthorizationRepository.getLocalUser() !== null &&
      AuthorizationRepository.getLocalUser().token !== undefined
    ) {
      next();
    } else {
      next("login");
    }
  },
  components: {
    Header: () => import("./header/Header.vue"),
    Sidebar: () => import("./sidebar/Sidebar.vue")
  },

  props: {
    source: String,
  },
  data: () => ({
    expandOnHover: false,
    showSnackbar: false,
    icon: 'mdi-check',
    color: 'green',
    message: '',
    connection: null,
    connection2: null,
    activeTab: '',
    tabs: [
      {id: 'checklist', icon: 'mdi-account', route: '/checklist/listado-checklist'},
      {id: 'boletas', icon: 'mdi-account-group', route: '/boletas/boletas-descarga'},
      {id: 'guias', icon: 'mdi-cogs', route: '/guias/guias-remision'},
    ]
  }),
  computed: {
    ...mapState(["Customizer_drawer", "expandViewTable"]),
  },
  created() {
    this.showNotification()
    this.socketConnect()
    this.socketConnection2()
  },
  /*watch: {
    '$store.state.expandViewTable': function() {
      this.expandOnHover = true
    }
  },*/
  methods: {
    updateRouter(tab) {
      this.$router.push(tab)
    },
    ...mapMutations({
      setCustomizerDrawer: "SET_CUSTOMIZER_DRAWER",
      setViewExpandTable: "SET_VIEW_EXPAND_TABLE",
    }),
    showSnackbarSuccess(_message){
      this.showSnackbar = true
      this.icon = 'mdi-check'
      this.color = 'green'
      if (_message !== '') {
        this.message = _message
      } else {
        this.message = 'OPERACIÓN EXITOSA'
      }
    },
    showSnackbarError(_message){
      this.showSnackbar = true
      this.icon = 'mdi-alert-circle'
      this.color = 'red'
      if (_message !== '') {
        this.message = _message
      } else {
        this.message = 'LO SENTIMOS, ENCONTRAMOS UN ERROR'
      }
    },
    showSnackbarWarning(_message){
      this.showSnackbar = true
      this.icon = 'mdi-alert'
      this.color = 'orange'
      this.message = _message
    },
    showSnackbarInfo(_message){
      this.showSnackbar = true
      this.icon = 'mdi-information'
      this.color = 'blue'
      this.message = _message
    },
    showNotification() {
      if (Notification.permission !== 'denied'){
        Notification.requestPermission().then((permission) => {
          console.log('Notificaciones',permission)
        })
      }
    },
    socketConnect () {
      this.connection = getWebSocketCheckList()
      this.connection.onopen = function () {}
      this.connection.onmessage = function (event) {
        try {
          let message = JSON.parse(event.data)
          if (message.type === 'checklist_created') {
            new Notification("UP-WORK",{
              body: "Nuevo checklist creado: " + message.checklist + ", creado por: " + message.user,
              icon: 'https://museo.petroperu.com.pe/wp-content/uploads/2021/06/logo.png'
            })
          }
        } catch (e) {
          console.log(e)
        }
      }
      this.connection.onclose = function () {
        setTimeout(this.socketConnect, 5000)
      }
    },
    socketConnection2 (){
      this.connection2 = getWebSocketBallot()
      this.connection2.onopen = function () {}
      this.connection2.onmessage = function (event) {
        try {
          let message = JSON.parse(event.data)
          if (message.type === 'ballot_created') {
            new Notification("UP-WORK",{
              body: "Nueva boleta registrada: " + message.ballot + ", creado por: " + message.user,
              icon: 'https://museo.petroperu.com.pe/wp-content/uploads/2021/06/logo.png'
            })
          }
        } catch (e) {
          console.log(e)
        }
      }
      this.connection2.onclose = function () {
        setTimeout(this.socketConnect, 5000)
      }
    }
  },
};
</script>

<style>
</style>
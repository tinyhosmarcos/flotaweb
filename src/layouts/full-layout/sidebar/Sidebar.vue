<template>
  <v-navigation-drawer
    v-model="Sidebar_drawer"
    :dark="SidebarColor !== 'white'"
    :color="SidebarColor"
    mobile-breakpoint="960"
    clipped
    :right="$vuetify.rtl"
    mini-variant-width="70"
    :expand-on-hover="expandOnHover"
    app
    id="main-sidebar"
    v-bar
  >
    <v-list-item v-if="expandOnHover" two-line>
      <v-list-item-avatar>
        <img src="../../../assets/escudo-1.png" />
      </v-list-item-avatar>
      <v-list-item-content>
        <v-list-item-title>{{ toUpperDataAsync(dataUser2.fullname) }}</v-list-item-title>
        <v-list-item-subtitle style="font-size: 12px;">{{dataUser1.user.company.name}}</v-list-item-subtitle>
      </v-list-item-content>
    </v-list-item>
    <div v-else class="d-flex flex-column justify-space-between align-center">
      <img src="../../../assets/escudo-1.png" class="mt-5 mb-5" width="120"/>
      <v-list-item-content style="text-align:center;">
        <v-list-item-title>{{ toUpperDataAsync(dataUser2.fullname) }}</v-list-item-title>
        <v-list-item-subtitle style="font-size: 12px;">{{dataUser1.user.company.name}}</v-list-item-subtitle>
      </v-list-item-content>
    </div>
    <v-divider></v-divider>
    <v-list expand nav class="mt-1">
      <template v-for="(item, i) in items">
        <v-row v-if="item.header && item.show" :key="item.header + i" align="center">
          <v-col cols="12">
            <v-subheader v-if="item.header" class="d-block text-truncate">{{ item.header }}</v-subheader>
          </v-col>
        </v-row>
        <BaseItemGroup v-else-if="item.children && item.show" :key="`group-${i}`" :item="item" />
        <BaseItem v-else-if="item.show" :key="`item-${i}`" :item="item" />
      </template>
    </v-list>
  </v-navigation-drawer>
</template>
<script>
import RepositoryFactory from "../../../repositories/factory/RepositoryFactory.js";
import { mapState } from "vuex";
import SidebarItems from "./SidebarItems";
import BaseItem from "../../../components/commonComponents/BaseItem";
import BaseItemGroup from "../../../components/commonComponents/BaseItemGroup";
const AuthorizationRepository = RepositoryFactory.get("authentication");
export default {
  name: "Sidebar",
  props: {
    expandOnHover: {
      type: Boolean,
      default: false
    }
  },
  components: {
    BaseItem,
    BaseItemGroup
  },
  data: () => ({
    items: SidebarItems,
    dataUser1: '',
    dataUser2: '',
  }),
  computed: {
    ...mapState(["SidebarColor", "SidebarBg"]),
    Sidebar_drawer: {
      get() {
        return this.$store.state.Sidebar_drawer;
      },
      set(val) {
        this.$store.commit("SET_SIDEBAR_DRAWER", val);
      }
    }
  },
  watch: {
    "$vuetify.breakpoint.smAndDown"(val) {
      this.$emit("update:expandOnHover", !val);
    }
  },
  created() {    
    this.dataUser1 = AuthorizationRepository.getLocalUser()
    this.dataUser2 = AuthorizationRepository.getExtraDataLocalUser()
  },
  methods: {
    toUpperDataAsync(data){
      if(data===null||data===undefined||data===''){
        return data;
      } else {
        return data.toUpperCase();
      }
    }
  }
};
</script>
<style lang="scss">
#main-sidebar{
  box-shadow:1px 0 20px rgba(0,0,0,.08);
  -webkit-box-shadow:1px 0 20px rgba(0,0,0,.08);
  .v-navigation-drawer__border{
    display: none;
  }
  .v-list {
    padding: 8px 15px;
  }
  .v-list-item{
      &__icon--text,
      &__icon:first-child{
        justify-content: center;
        text-align: center;
        width: 20px;
        
      }
  }
  .profile-bg{
    background:url('../../../assets/escudo-1.png') no-repeat;
    .v-avatar{
      padding:45px 0;
    }
  }
}
</style>
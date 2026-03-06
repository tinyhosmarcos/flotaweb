import Vue from 'vue'
import Vuex from 'vuex'
import RepositoryFactory from "../repositories/factory/RepositoryFactory";

Vue.use(Vuex)

export default new Vuex.Store({
    state: {
        Sidebar_drawer: null,
        Customizer_drawer: false,
        SidebarColor: 'white',
        SidebarBg: '',
        expandViewTable: false,
        limitDataTable: JSON.parse(RepositoryFactory.get('authentication').getLocalPreference()) !== null
            ? JSON.parse(RepositoryFactory.get('authentication').getLocalPreference()).sizePage : 8,
    },
    mutations: {
        SET_SIDEBAR_DRAWER(state, payload) {
            state.Sidebar_drawer = payload
        },
        SET_CUSTOMIZER_DRAWER(state, payload) {
            state.Customizer_drawer = payload
        },
        SET_SIDEBAR_COLOR(state, payload) {
            state.SidebarColor = payload
        },
        SET_VIEW_EXPAND_TABLE(state, payload) {
            state.expandViewTable = payload
        },
        SET_PAGE_SIZE(state, payload) {
            state.limitDataTable = payload
        },
    },
    actions: {
    },
    getters: {
    }
})
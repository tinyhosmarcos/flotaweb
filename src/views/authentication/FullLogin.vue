<template>
  <v-row>
    <v-col cols="12" lg="7" xl="6" class="info d-none d-md-flex align-center justify-center container__left">
      <v-container>
        <div class="pa-10">
          <v-row justify="center">
            <v-col cols="8" xl="5">
            </v-col>
          </v-row>
        </div>
      </v-container>
    </v-col>
    <v-col cols="12" lg="5" xl="6" class="d-flex align-center">
      <v-container>
        <div class="pa-7 pa-sm-12">
          <v-row>
            <v-col v-if="stage==='first'" cols="12" lg="9" xl="6">
              <img src="@/assets/escudo-1.png" width="40"/>
              <h2 class="font-weight-bold mt-4" style="color: #D60B14">INICIAR SESIÓN</h2>
              <v-form ref="form" v-model="valid" lazy-validation>
                <v-text-field
                  v-model="data_send.username"
                  :rules="requieredRules"
                  label="NOMBRE DE USUARIO"
                  class="mt-4"
                  required
                  outlined
                  @keyup.enter="submit"
                />
                <v-text-field
                  v-model="data_send.password"
                  autocomplete="new-password"
                  counter
                  :rules="requieredRules"
                  label="CONTRASEÑA"
                  required
                  outlined
                  :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                  :type="show1 ? 'text' : 'password'"
                  @click:append="() => (show1 = !show1)"
                  @keyup.enter="submit"
                />
                <v-btn
                  :disabled="!valid"
                  :loading="loading"
                  color="primary"
                  block
                  class="mr-4"
                  submit
                  @click="submit"
                >
                  INICIAR SESIÓN
                </v-btn>
              </v-form>
            </v-col>
            <v-col v-if="stage==='qr'&&qrData!==''" cols="12" lg="9" xl="6">
              <img src="@/assets/escudo-1.png" width="40"/>
              <h2 class="font-weight-bold mt-4" style="color: #D60B14">AUTENTICACIÓN EN 2 PASOS</h2>
              <h4 class="font-weight-bold mt-4" style="color: #D60B14; margin-bottom: 2rem">INGRESA EL PIN DE AUTENTICACIÓN (6 DÍGITOS) </h4>
              <!--vue-qrcode :value="qrData" :options="{ width: 300 }"></vue-qrcode-->
              <div class="input-wrapper">
                <PincodeInput
                  v-model="code"
                  :length="6"
                  placeholder="0"
                />
              </div>
                <v-btn
                  :disabled="!verifyPin()"
                  :loading="loading"
                  color="primary"
                  block
                  class="mr-4 mt-3"
                  submit
                  @click="submitOu2()"
                >
                  INGRESAR
                </v-btn>
                <v-btn
                  :disabled="loading"
                  block
                  class="mr-4 mt-3"
                  submit
                  @click="stage='first'; code=''; qrcode=''"
                >
                  ATRAS
                </v-btn>
            </v-col>
              <v-snackbar v-model="showSnackbar" :timeout="4000" left shaped bottom>
                <v-icon left>{{icon}}</v-icon> {{message}}
                <template v-slot:action="{ attrs }">
                  <v-btn :color="color" text v-bind="attrs" @click="showSnackbar = false">
                    CERRAR
                  </v-btn>
                </template>
              </v-snackbar>
          </v-row>
        </div>
      </v-container>
    </v-col>
  </v-row>
</template>

<script>
import RepositoryFactory from '../../repositories/factory/RepositoryFactory.js'
import { setAuthorization } from '../../util/helpers'
import PincodeInput from 'vue-pincode-input';
const AuthorizationRepository = RepositoryFactory.get('authentication')
const ContractRepository = RepositoryFactory.get("contract");
export default {
  name: "FullLogin",
  components: {
    PincodeInput,
  },
  data: () => ({
    data_send: {
      username: '',
      password: '',
    },
    value_password_1: String,
    valid: true,
    password: "",
    show1: false,
    requieredRules: [
      v => !!v || "ESTE CAMPO ES REQUERIDO",
    ],
    passwordRules: [
      v => !!v || "CONTRASEÑA ES REQUIRIDA",
      v => (v && v.length <= 6) || "LA CONTRASEÑA DEBE TENER MAS DE 6 CARACTERES"
    ],
    checkbox: false,
    loading: false,
    showSnackbar: false,
    icon: '',
    color: '',
    message: '',
    stage: 'first',
    qrData: '',
    code: '',
    user_id: '',
    is_tfa_active: false,
  }),
  beforeRouteEnter (to, from, next) {
    if (AuthorizationRepository.getLocalUser() !== null && 
      AuthorizationRepository.getLocalUser().token !== undefined &&
      AuthorizationRepository.getLocalUser().user_permissions !== null &&
      AuthorizationRepository.getLocalUser().user_permissions !== undefined) {
      if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.checklist-view_checklist_web')) {
        next('/checklist/')
      } else if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.receipts-view_receipt_web')) {
        next('/boletas/')
      } else if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.guides-view_guide_web')) {
        next('/guias/')
      } else if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.schedule-view_schedule_web')) {
        next('/tareo/')
      } else if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.security-view_user_panel')) {
        next('/admin/')
      } else if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.management-view_management_web')) {
        next('/documents/')
      } else if (AuthorizationRepository.getLocalUser().user_permissions.includes('authentication.dashboard-view_dashboard')) {
        next('/dash/')
      } else {
        if (AuthorizationRepository.getLocalUser().user.is_superuser||AuthorizationRepository.getLocalUser().user.is_staff){
          next('/admin/')
        } else {
          next()
        }
      }
    } else {
      next()
    }
  },
  methods: {
    submit: async function () {
      this.$refs.form.validate();
      if (this.$refs.form.validate(true)) {
        this.loading = true
        try {
          const response = await AuthorizationRepository.loginOut2FirstStage(this.data_send)
          if (response.data.token !== undefined) {
            localStorage.setItem('user', JSON.stringify(response.data))
            setAuthorization(AuthorizationRepository.getLocalUser().token)
            const responseCurrentUser = await AuthorizationRepository.getCurrentUserProfile()
            localStorage.setItem('user-extra', JSON.stringify(responseCurrentUser.data))
            const responseUserPermission = await AuthorizationRepository.getUserPermission()
            localStorage.setItem('user-permission', JSON.stringify(responseUserPermission.data[0]))
            const contractResponse = await Promise.all([ContractRepository.getDataContractByCarrier(response.data.user.company.id), 
                                                        ContractRepository.getDataContractByService(response.data.user.company.id)])
            localStorage.setItem("contractCarrier", contractResponse[0].data.length)
            localStorage.setItem("contractServices", contractResponse[1].data.length)
            if (response.data.user_permissions.includes('authentication.checklist-view_checklist_web')) {
              this.$router.push({ path: '/checklist/' })
            } else if (response.data.user_permissions.includes('authentication.receipts-view_receipt_web')) {
              this.$router.push({ path: '/boletas/' })
            } else if (response.data.user_permissions.includes('authentication.guides-view_guide_web')) {
              this.$router.push({ path: '/guias/' })
            } else if (response.data.user_permissions.includes('authentication.schedule-view_schedule_web')) {
              this.$router.push({ path: '/tareo/' })
            } else if (response.data.user_permissions.includes('authentication.security-view_user_panel')) {
              this.$router.push({ path: '/admin/' })
            } else if (response.data.user_permissions.includes('authentication.management-view_management_web')) {
              this.$router.push({ path: '/documents/' })
            } else if (response.data.user_permissions.includes('authentication.quotation-view_quotation_web')) {
              this.$router.push({ path: '/request/' })
            } else if (response.data.user_permissions.includes('authentication.dashboard-view_dashboard')) {
              this.$router.push({ path: '/dash/' })
            } else {
              if (response.data.user.is_superuser||response.data.user.is_staff){
                this.$router.push({ path: '/admin/' })
              } else {
                this.showSnackbarError("ESTE USUARIO NO TIENE PERMISOS DE ACCESO A LOS PANELS DE ADMINISTRACIÓN")
              }
            }
          } else {
            this.user_id = response.data.user_id
            this.is_tfa_active = response.data.is_tfa_active
            localStorage.setItem('set-tfa', JSON.stringify(response.data))
            this.stage = 'qr'
            const responseQR = await AuthorizationRepository.QRCODE(this.user_id)
            this.qrData = responseQR.data.raw_qr_code
          }
        } catch (error) {
          this.showSnackbarError('')
        } finally {
          this.loading = false
        }
      }
    },
    submitOu2: async function () {
      this.loading = true
      try {
        const response = await AuthorizationRepository.loginOut2SecondStage({ pin: this.code }, this.user_id)
        localStorage.setItem('user', JSON.stringify(response.data))
        setAuthorization(AuthorizationRepository.getLocalUser().token)
        const responseCurrentUser = await AuthorizationRepository.getCurrentUserProfile()
        localStorage.setItem('user-extra', JSON.stringify(responseCurrentUser.data))
        const responseUserPermission = await AuthorizationRepository.getUserPermission()
        localStorage.setItem('user-permission', JSON.stringify(responseUserPermission.data[0]))
        if (response.data.user_permissions.includes('authentication.checklist-view_checklist_web')) {
          this.$router.push({ path: '/checklist/' })
        } else if (response.data.user_permissions.includes('authentication.receipts-view_receipt_web')) {
          this.$router.push({ path: '/boletas/' })
        } else if (response.data.user_permissions.includes('authentication.guides-view_guide_web')) {
          this.$router.push({ path: '/guias/' })
        } else if (response.data.user_permissions.includes('authentication.schedule-view_schedule_web')) {
          this.$router.push({ path: '/tareo/' })
        } else if (response.data.user_permissions.includes('authentication.security-view_user_panel')) {
          this.$router.push({ path: '/admin/' })
        } else if (response.data.user_permissions.includes('authentication.management-view_management_web')) {
          this.$router.push({ path: '/documents/' })
        } else if (response.data.user_permissions.includes('authentication.management-view_management_web')) {
          this.$router.push({ path: '/documents/' })
        } else if (response.data.user_permissions.includes('authentication.quotation-view_quotation_web')) {
          this.$router.push({ path: '/request/' })
        } else {
          if (response.data.user.is_superuser||response.data.user.is_staff){
            this.$router.push({ path: '/admin/' })
          } else {
            this.showSnackbarError("ESTE USUARIO NO TIENE PERMISOS DE ACCESO A LOS PANELS DE ADMINISTRACIÓN")
          }
        }
      } catch (error) {
        this.showSnackbarError(error.response.data.message)
      } finally {
        this.loading = false
      }
    },
    showSnackbarSuccess(){
      this.showSnackbar = true
      this.icon = 'mdi-check'
      this.color = 'green'
      this.message = 'INICIO EXITOSO ! .. ESPERE UN MOMENTO POR FAVOR'
    },
    showSnackbarError(_message){
      this.showSnackbar = true
      this.icon = 'mdi-alert-circle'
      this.color = 'red'
      if (_message === '') {
        this.message = 'ERROR DE CREDENCIALES O EL USUARIO NO ESTA AUTORIZADO';
      } else {
       this.message = _message;
      }
    },
    verifyPin() {
      if (this.code === null ){
        return false
      }
      return this.code.length === 6;
    }
  }
};
</script>
<style>
.container__left {
    background-image: url("https://media-exp1.licdn.com/dms/image/C4D1BAQH4FdVQcl-FWQ/company-background_10000/0/1609702700290?e=2159024400&v=beta&t=3iHo2Q2_Tb8IRBPOp2GhCffcDXm5e_PopHWGHIorcxI");
    background: url("https://media-exp1.licdn.com/dms/image/C4D1BAQH4FdVQcl-FWQ/company-background_10000/0/1609702700290?e=2159024400&v=beta&t=3iHo2Q2_Tb8IRBPOp2GhCffcDXm5e_PopHWGHIorcxI"), linear-gradient(135deg, rgba(1, 23, 41, 1) 0%, rgba(1, 23, 41, 0.25) 90%);
    background-size: cover;
    background-repeat: no-repeat;
}
.input-wrapper{
  text-align: center;
  margin-top: 2rem;
}
</style>

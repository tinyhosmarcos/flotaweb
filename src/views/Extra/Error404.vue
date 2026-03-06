<template>
  <div class="mainbox">
    <div class="err">4</div>
    <i class="far fa-question-circle fa-spin"></i>
    <div class="err2">4</div>
    <div class="msg">
      Página no encontrada, es posible que fuera removida o puesta en mantenimiento
      <p>Regrese al <a href="/">inicio</a> en caso sea necesario.</p>
      <p> Si este error persiste pulse en el siguiente <a href="#" @click="logout">enlace</a> para cerrar la sesión.</p>
    </div>
  </div>
</template>

<script src="https://kit.fontawesome.com/4b9ba14b0f.js" crossorigin="anonymous"></script>
<script>
  import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
  const AuthorizationRepository = RepositoryFactory.get("authentication");
  export default { 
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
    name: 'Error404',
    methods:{
      logout() {
        sessionStorage.clear();
        localStorage.removeItem("user");
        localStorage.removeItem("user-extra");
        localStorage.removeItem("user-permission");
        localStorage.removeItem("set-tfa");
        this.$router.replace({ path: "/" });
        AuthorizationRepository.userCache();
      },
    }
  }
</script>

<style>

.mainbox {
  margin: auto;
  height: 600px;
  width: 600px;
  position: relative;
}

  .err {
    color: #971010;
    font-family: 'Nunito Sans', sans-serif;
    font-size: 11rem;
    position:absolute;
    left: 20%;
    top: 8%;
  }

.far {
  position: absolute;
  font-size: 8.5rem;
  left: 42%;
  top: 15%;
    color: #971010;
}

 .err2 {
    color: #971010;
    font-family: 'Nunito Sans', sans-serif;
    font-size: 11rem;
    position:absolute;
    left: 68%;
    top: 8%;
  }

.msg {
    text-align: center;
    font-family: 'Nunito Sans', sans-serif;
    font-size: 1.6rem;
    position:absolute;
    left: 16%;
    top: 45%;
    width: 75%;
  }

a {
  text-decoration: none;
  color: white;
}

a:hover {
  text-decoration: underline;
}
</style>
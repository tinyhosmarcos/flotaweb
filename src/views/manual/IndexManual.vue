<template>
  <v-app id="inspire">
    <v-navigation-drawer
        v-model="drawer"
        app
    >
      <v-sheet
          color="grey lighten-4"
          class="pa-4"
      >
        <v-avatar>
          <v-img src="../../assets/escudo-1.png"/>
        </v-avatar>

        <div>UP WORK MANUAL</div>
      </v-sheet>
      <v-divider></v-divider>
      <v-list>
        <v-list-item
            v-for="[key, text, level] in links"
            :key="key"
            link
        >
          <v-list-item-content @click.prevent="goSection(key)">
            <v-list-item-title v-if="level==='level-1'" >{{ text }}</v-list-item-title>
            <v-list-item-title v-if="level==='level-2'" style="margin-left: 15px; font-size: 12px">{{ text }}</v-list-item-title>
          </v-list-item-content>
        </v-list-item>
      </v-list>
    </v-navigation-drawer>

    <v-main>
      <v-container>
        <v-card class="px-2">
          <section class="section mx-5" ref="generalidades" >
                <br>
                <b style="font-size: 23px">GENERALIDADES</b>
                <br>
                <br>
                Para el ingreso a la aplicación, se deben ingresar las credenciales de acceso (usuario y contraseña).
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="600"
                      alt="Inicio de sesion"
                      src="../../assets/manual_image/web/login.png"
                  />
                </div>
                Una vez ingresado a la página, esta mostrará diferentes secciones dependiendo de los permisos que tenga el usuario.
              <br>
              <br>
                <b ref="ConsideracionesGenerales">CONSIDERACIONES GENERALES</b>
              <br>
              <br>
                Las consideraciones generales son características UI que contiene la WEB y pueden ser vistas por todos los usuarios.
                En la parte superior derecha, podremos visualizar un botón con versiones de aplicativos móviles para android. Estos podrán ser descargados
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="300"
                    alt="Aplicaciones"
                    src="../../assets/manual_image/web/apps.png"
                />
              </div>
                A su derecha se muestra un menú para ver datos del usuario, preferencias y cerrar sesión.
              <br>
              <br>
                <b ref="datauser">DATOS DE USUARIO</b>
              <br>
              <br>
                En datos de usuario podremos ver, el correo del usuario y el nombre del usuario en sesión (considerar de que estos datos se muestran en Mayúsculas por una convención en la WEB). También desde esta vista podremos configurar un acceso 2 factor. Es decir por 2 pasos (se necesitará el Autenticador de Google - Apps en Google Play para poder utilizarlo)
              <br>

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Datos de usuario"
                    src="../../assets/manual_image/web/datauser.png"
                />
              </div>
                La modalidad es la siguiente:
              <br><br>
                <ol>
                  <li>El usuario escanea el código QR con el aplicativo “Autenticador” .</li>
                  <li>El autenticador muestran un PIN de 6 dígitos</li>
                  <li>Se ingresan los 6 dígitos en la web</li>
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="300"
                        alt="PIN"
                        src="../../assets/manual_image/web/pin.png"
                    />
                  </div>
                  <li>Se pulsa CAMBIAR CONFIGURACIÓN (Si se desea cancelar la versión 2 factor, se ejecuta el mismo procedimiento desde el paso 2)</li>
                </ol>
              <br>
               <b ref="preferences">PREFERENCIAS</b>
              <br>
              <br>
                La sección de preferencias podrá cambiar el modo de visibilidad UI, cambiar a modo oscuro y cambios los colores
              <br>
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="300"
                      alt="Colores"
                      src="../../assets/manual_image/web/colors.png"
                  />
                </div>
              <br>
                Una muestra de la configuración es la siguiente:
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="500"
                      alt="Modo oscuro"
                      src="../../assets/manual_image/web/dark.png"
                  />
                </div>
                <b ref="settingsnav">AJUSTES DE TABLA Y NAVEGACIÓN</b>
              <br>
              <br>
                El boton de navegación de los diferentes módulos se podrá visualizar a la izquierda desde ahora SIDEBAR
                <br><br>
                Las opciones de configuración en tablas se muestran en la parte superior derecha de la tabla.
                <br><br>
              <ul>
                <li>ENFOQUE: Muestra en pantalla completa la Tabla, permite visualizar más datos</li>
                <li>AJUSTES: Permite ocultar o mostrar columnas en la tabla.</li>
                <li>ACTUALIZAR: Refresca los datos de la tabla</li>
                <li>FILTROS: Permite hacer consultas específicas de datos</li>
              </ul>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Configuración de tabla"
                    src="../../assets/manual_image/web/tabla_config.png"
                />
              </div>
              <b ref="pagination">PAGINACIÓN DE TABLA</b>
                <br><br>
                La paginación permite visualizar entre diferentes secciones de datos:
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="300"
                    alt="Paginación"
                    src="../../assets/manual_image/web/paginacion.png"
                />
              </div>
            </section>
          <section v-if="User.user_permissions.includes('authentication.security-view_user_panel')" class="section mx-5" ref="userscompany" >
            <br>
            <b style="font-size: 23px">USUARIOS Y EMPRESAS</b>
            <br>
            <br>
            <b ref="user">USUARIOS</b>
            <br>
            <br>
            (OJO: En la imagen se ocultaron los registros para guardar la confidencialidad)
            <br>

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Usuarios"
                  src="../../assets/manual_image/web/users.png"
              />
            </div>
            <br>
            La sección de usuarios, permite registrar nuevos usuarios, editarlos y asignarles permisos.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Opciones usuarios"
                  src="../../assets/manual_image/web/options_table_user.png"
              />
            </div>
            <br>
            Al pulsar Agregar se apertura un formulario para ingresar los datos del usuario, este formulario pide ingresar:

            <ul>
              <li>Nombre completo</li>
              <li>Correo electrónico</li>
              <li>Contraseña</li>
              <li>Tipo de Personal (Super Usuario o Personal de PetroPeru)</li>
              <li>Datos del empleado: Documento de identificación, Empresa, Funciones (Oficinista, Supervisor, Inspector, Operador, Conductor)</li>
            </ul>
            <br>
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Formulario usuarios 1"
                  src="../../assets/manual_image/web/form_user.png"
              />
            </div>
            Considerar que por cada tipo de empleado a excepción del oficinista, se podrán ingresar las Operaciones en las cuales trabaja el empleado
            <br>
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Formulario usuarios 2"
                  src="../../assets/manual_image/web/form_user_operations.png"
              />
            </div>
            <br>
            <b ref="permission">ASIGNACION DE PERMISOS</b>
            <br>
            <br>
            La ventana de permisos mostrará los permisos asignados al usuario a la derecha y los permisos disponibles a la izquierda.
            <br>
            Es necesario señalar que en esta lista sólo aparecerán aquellos permisos que no han sido considerados en los grupos a los cuales ya podría pertenecer el usuario. Es decir que si el usuario es un supervisor, tendrá por defecto todos los permisos de ese rol y no aparecerán en esta lista. Esta lista sólo con para PERMISOS ADICIONALES.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Permisos"
                  src="../../assets/manual_image/web/permisos.png"
              />
            </div>
            Los permisos podrán moverse de un lado a otro, usando las opciones de flechas del centro
            <br>
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="300"
                  alt="Permisos opciones"
                  src="../../assets/manual_image/web/permisos_options.png"
              />
            </div>
            El botón Guardar, almacena el cambio.
            <br>
            <br>
            <b ref="roles">ROLES</b>
            <br>
            <br>
            La sección de roles, muestra aquellas configuraciones de permisos pre-configuradas
            <br>
            Roles
            <br>
            Las opciones disponibles: Permisos del grupo, usuarios del grupo mostrará al seleccionar un Rol un listado de sus respectivos registros.

            <br>
            <br>
            <b ref="company">EMPRESAS</b>
            <br>
            <br>
            La sección de empresas permite agregar y editar empresas, asignarlas a Operaciones y configurar en el caso de que sean empresas de transporte el precio de fletes según sea el producto que registren.
            <br>
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Empresas"
                  src="../../assets/manual_image/web/empresas.png"
              />
            </div>
            <br>
            Para agregar empresas utilizamos el siguiente formulario, donde se ingresa el documento de identificación, el nombre de la empresa y el tipo de empresa (TRANSPORTISTA, CLIENTE).
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="500"
                  alt="Formulario Empresa"
                  src="../../assets/manual_image/web/form_empresa.png"
              />
            </div>
          </section>
          <section v-if="User.user_permissions.includes('authentication.management-view_management_web')" class="section mx-5" ref="mantenimiento" >
              <br>
              <b style="font-size: 23px">MANTENIMIENTO</b>
              <br>
              <br>
              <b ref="documentary">GESTIÓN DOCUMENTARIA</b>
              <br>
              <br>
              En gestión documentaria podremos registrar datos sobre :
              <br>
              <br>
              <ul>
                <li>Operaciones</li>
                <li>Unidades</li>
                <li>Conductores</li>
                <li>Tractos</li>
                <li>Cisternas</li>
                <li>Productos</li>
                <li>Regímenes</li>
                <li>Carga de datos</li>
              </ul>
              <br>

              <b ref="operations">OPERACIONES</b>
              <br>
              <br>
              En operaciones se podrá Agregar, Editar, Configurar detalles de la operación y configurar la variación permisible en base a periodos de vigencia

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Operaciones"
                    src="../../assets/manual_image/web/operaciones.png"
                />
              </div>
              <br>
              Para agregar una nueva empresa es necesario ingresar por el formulario el Nombre y Empresa cliente.

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Formulario Operaciones"
                    src="../../assets/manual_image/web/form_operation.png"
                />
              </div>
              <br>
              Desde la vista DETALLE DE LA OPERACIÓN podremos buscar a los empleados asignados a la operaciones, así como también podremos agregar conductores, unidades, supervisores, inspectores y operadores.

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Formulario Operaciones"
                    src="../../assets/manual_image/web/detail_operation.png"
                />
              </div>
              <br>
              En el caso de los conductores,supervisores y operadores es necesario indicar que se debe contar con un régimen para agregarlos a las operaciones.

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Formulario empleado"
                    src="../../assets/manual_image/web/form_employe_operation.png"
                />
              </div>
              <br>
              Las metodologías de carga/descarga de combustible que soporta cada operación pueden ser configuradas desde este panel, siendo requerido elegir
              una metodología por defecto, que será seleccionada predeterminadamente al crear una guía de remisión. 
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="700"
                    alt="Metodología de operación"
                    src="../../assets/manual_image/web/metodologia_operacion.png"
                />
              </div>
              <br>
              Las operaciones también soportan una configuración de variación permisible, estos valores se manejan por vigencias, así que los registros que coincidan con fechas actuales resaltan a la vista del usuario. En otro caso serán utilizados para hacer cálculos de variación en los reportes de cargas volumétricas.

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Variacion"
                    src="../../assets/manual_image/web/variation.png"
                />
              </div>
              <br>
              Para el registro de una variación permisible se debe indicar el producto, el valor de la variación permisible, y el rango de fechas para la vigencia.

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Variacion formulario"
                    src="../../assets/manual_image/web/form_variation.png"
                />
              </div>
              <br>
              <br>
              <b ref="units">UNIDADES DE TRANSPORTE</b>
              <br>
              <br>
              Desde esta ruta podremos agregar, editar y enlazar las unidades a operaciones
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="700"
                    alt="Unidades"
                    src="../../assets/manual_image/web/unidades.png"
                />
              </div>
              <br>
              Los datos necesarios para registrar una unidad de transporte son la EMPRESA, la PLACA del tracto y las CISTERNAS.
              <br>
              Es necesario indicar que en cisternas solo aparecerán cisternas disponibles es decir que no hayan sido agregadas a ningúna otra unidad. Ademas sera necesario primero seleccionar la empresa de transporte

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Unidades formulario 1"
                    src="../../assets/manual_image/web/form_unidades.png"
                />
              </div>
              <br>
              El enlace a las operaciones es múltiple, esto quiere decir que podre agregar una unidad a varias operaciones y solo será necesario seleccionar la operación

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Unidades formulario 2"
                    src="../../assets/manual_image/web/form_unidades_2.png"
                />
              </div>
              <br>
              <br>
              <b ref="drivers">CONDUCTORES</b>
              <br>
              <br>
              La dinámica para gestionar conductores es similar al caso anterior. Las opciones son las mismas: Agregar, Editar, Enlazar a Operación.

              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Formulario conducto a operacion"
                    src="../../assets/manual_image/web/form_driver.png"
                />
              </div>
              <br>
              Considerar que para el caso de enlaces operaciones es necesario señalar el régimen de trabajo del conductor.
              <br>
              <br>
              <b ref="tractos">TRACTOS</b>
              <br>
              <br>
              Solo se permite la visualización de las placas individuales.
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Formulario tractos"
                    src="../../assets/manual_image/web/form_tractos.png"
                />
              </div>
              <br>
              <b ref="cistern">CISTERNAS</b>
              <br>
              <br>
              Para la gestión de cisternas, desde esta vista podremos agregar, editar y configurar compartimientos de las mismas.
              <br>

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Listado cisternas"
                    src="../../assets/manual_image/web/list_cisternas.png"
                />
              </div>
              <br>
              Para agregar, es necesario indicar la placa del cisterna y la empresa de transportes. Además se indicará un estado de activado o desactivado para indicar su disponibilidad.
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Formulario cisternas"
                    src="../../assets/manual_image/web/form_cisternas.png"
                />
              </div>
              <br>
              Para la creación de compartimentos, bastará con indicar un identificador de hasta máximo 4 dígitos y la cantidad de galonaje que se soporta, estas capacidades se sumarán para mostrar en la tabla finalmente su capacidad máxima.
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Formulario compartimientos"
                    src="../../assets/manual_image/web/form_compartimientos.png"
                />
              </div>
            </section>
          <section v-if="User.user_permissions.includes('authentication.checklist-view_checklist_web')||User.user_permissions.includes('authentication.checklist-view_noncompliance_web')" class="mx-5 section" ref="checklist">
              <br>
              <b style="font-size: 23px">CHECKLIST</b>
              <br>
              <br>
              Las opciones que tendra el usuario en el panel de checklist y no conformidades dependeran de su rol y como el administrador disponga.
              <br><br>
              <b ref="panelchecklist">PANEL DE CHECKLIST</b>
              <br><br>
              Para el panel de checklist, las opciones disponibles son:
              <br>
              <br>
              <ul>
                <li>Detalle de checklist: Permite visualizar el estado de sus items, asi como las imagenes de cisternas y tractos</li>
                <li>Editar Checklist: Editar el checklist, considerando que sus itemns pueden cambiar igualmente de estados a: Conforme: Estado correcto,
                  No conforme: Con no conformidades, No aplica: No se evalua
                </li>
                <li>Validar Checklist: Accion propia de una supervisor, quien da conformidad del registro del checklist (considerar que un registro solo puede validarse una vez)</li>
                <li>Descargar reporte individual de checklist: Genera un pdf con informacion a detalle del checklist y sus no conformidades si las tuviera</li>
                <li>Descargar reportes Pdf Excel de checklist: Genera un reporte en forma de listado de todos los checklist.</li>
              </ul>
              <br>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="900"
                    alt="Panel"
                    src="../../assets/manual_image/web/checklist.png"
                />
              </div>

              El procedimiento para poder activar cualquiera de las opciones es seleccionar un registro y las opciones que tengamos disponibles se
              activaran.
              <br>

              Debe notarse que el estado de los checklist se colorea, siendo Celete (Registrado) y Verde (Validado)
              <br><br>
              <b ref="detailchecklist">DETALLE DE CHECKLIST</b>
              <br><br>
              Al dar click en la opcion de detalle se aperturara una ventana emergente que mostrara en la parte superior podremos ver el numero de checklist.
              Esta ventana la podremos cerrar con el boton (X) a la derecha superior.
              <br>
              <ul>
                <li>En el cuerpo de checklist, encontraremos datos generales del conductor y la unidad en la parte superior</li>
                <li>A continuacion veremos algunos datos de auditoria, que muestran quienes fueron los usuarios que crearon el checklist, asi como si lo validaron o editaron.</li>
                <li>En la parte inferior observaremos todos los itemns (podremos movernos entros los tipos usando los botones de izquierda y derecha), clasificados en:
                  <ul>
                    <li>Documentos del conductor</li>
                    <li>Documentos de la unidad</li>
                    <li>Revision del tracto</li>
                    <li>Revision de la cisterna</li>
                    <li>Kit antiderramante de la cisterna</li>
                    <li>Equipos de proteccion personal</li>
                    <li>Sumnistros y/o elementos de la limpieza</li>
                    <li>Verificación de llantas</li>
                    <li>Finalmente se mostraran 2 botones para visualizar las fotos de cisterna o tracto si esque estuvieran registradas.</li>
                  </ul>
                </li>
              </ul>

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Detalle"
                    src="../../assets/manual_image/web/detalle_checklist.png"
                />
              </div>

              Para visualizar las imagenes, el aplicativo mostrara en primera pantalla la imagen, la cual contendra su fecha y hora, asi como un boton para cerrar la vista de fotos

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Fotos"
                    src="../../assets/manual_image/web/photos_checklist.png"
                />
              </div>
              (Esta es solo una imagen referencial)
              <div v-if="User.user_permissions.includes('authentication.checklist-edit_checklist')">
                <br><br>
                <b ref="editchecklist">EDITAR DE CHECKLIST</b>
                <br><br>

                Este boton da la posibilidad al usuarios de editar el registro del checklist, la interfas es igual a la de detalle pero la opcion solo se habilita
                a los usuarios que tienen los permisos activos de edición
                <br>
                El panel mostrara ahora datos editables, para cambiar la información. Con la excepcion de los datos de auditoria que son registrados
                automaticamente por el sistema.
                <br>
                En la parte inferior igualmente se tendran habilitados algunos botones de edicion por item
                <br>
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="800"
                      alt="Editar"
                      src="../../assets/manual_image/web/editar_checklist.png"
                  />
                </div>
                Para la edición de los items, pulsaremos en estos botones y se mos abrira una segunda ventana emergente. La cual en un formulario simple
                nos preguntara por el estado del item, observaciones, archivos de imagen opcional y fecha de vencimiento. Considerar que se creara una No Conformidad si es que se marca algun item en estado no conforme
                <br>
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="500"
                      alt="Editar item"
                      src="../../assets/manual_image/web/edit_item_checklist.png"
                  />
                </div>
              </div>
              <div v-if="User.user_permissions.includes('authentication.checklist-validate_checklist')">
                <br><br>
                <b ref="validchecklist">VALIDAR DE CHECKLIST</b>
                <br><br>
                Esta opcion puede ser utilizada de forma multiple, el panel de confirmacion mostrara la cantidad e cheklist que fueron seleccionados para validación
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="600"
                      alt="Validar"
                      src="../../assets/manual_image/web/validar_checklist.png"
                  />
                </div>
              </div>
              <div v-if="User.user_permissions.includes('authentication.checklist-export_report')">
                <br><br>
                <b ref="reportchecklist">REPORTES</b>
                <br><br>
                <ul>
                  <li>Para descargar un reporte indivual es necesario que estemos seleccionando un solo registro, en otro caso el boton aparecer desactivado.</li>
                  <li>Para los reportes de pdf y excel generales, bastara con pulsar cualquier el boton para iniciar la descarga. Este reporte respetara los filtros de busqueda del panel</li>
                </ul>
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="800"
                      alt="Reportes"
                      src="../../assets/manual_image/web/descargar_checklist.png"
                  />
                </div>
              </div>
              <div v-if="User.user_permissions.includes('authentication.checklist-view_noncompliance_web')">
                <br><br>
                <b ref="nocompliance">PANEL NO CONFORMIDADES</b>
                <br><br>
                Para el panel de no conformidades, las opciones disponibles son:
                <br>
                <ul>
                  <li>Detalle de no conformidad: Mostrara los datos de la unidad donde se registro la no conformidad, la seccion correspondiente, detalle del item y datos de auditoria</li>
                  <li>Levantar: Marca una no conformidad como levantada, puede ingresarse un comentario en caso sea necesario</li>
                  <li>Ampliar: Extiende el tiempo de la fecha de vencimiento hasta 3 dias, solo pueden ampliarse hasta 2 veces.</li>
                  <li>Aceptar/rechazar: Mostrará una ventana para aceptar o rechazar el levantamiento de la no conformidad seleccionado.</li>
                  <li>Historial: Mostrará una ventana con el historial de los levantamientos de no conformidades aceptados y rechazados.</li>
                  <li>Descargar Reportes: Versiones pdf y excel del listado de no conformidades (puede combinarse con los filtros del panel)</li>
                </ul>
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="900"
                      alt="Panel no conformidad"
                      src="../../assets/manual_image/web/no_conformidad_aceptacion_web.png"
                  />
                </div>
                Los registros estan clasificados segun estados, los cuales son:
                <ul>
                  <li>Pendiente: Registrado y sin revisión</li>
                  <li>Levantado: Se ha levantado la no conformidad, el item pasa a ser conforme</li>
                  <li>Por vencer: Restan pocos dias para vencer.</li>
                  <li>Vencido: El tiempo para levantar la no conformidad se ha vencido</li>
                  <li>Ampliado: Se ha ingresado un tiempo por ampliación</li>
                  <li>Aceptado: Se ha aceptado el levantamiento de la no conformidad</li>
                </ul>
                <br><br>
                <b ref="detailnocompliance">DETALLE DE NO CONFORMIDAD</b>
                <br><br>
                Al pulsar el boton de detalle se aperturara una ventana emergente con la siguiente informacion:
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="700"
                      alt="Panel no conformidad detalle"
                      src="../../assets/manual_image/web/no_conformidad_detalle_web.png"
                  />
                </div>
                <ul>
                  <li>En la parte superior notaremos los datos generales de la no conformidad.</li>
                  <li>A continuacion estaran los datos por levantamiento de observación (Esta seccion solo aparecera si el checklist fue cambiado a estado levntado)</li>
                  <li>Finalmente tendremos los datos de auditoria junto con imagenes (Las imagenes solo apareceran si en el registros previo se ingresaron)</li>
                </ul>
                <div v-if="User.user_permissions.includes('authentication.checklist-raise_obs_noncompliance')">
                  <br><br>
                  <b ref="levantarnocompliance">LEVANTAR NO CONFORMIDAD</b>
                  <br><br>
                  Para levantar una no conformidad es necesario ingresar un comentario, indicando como se levanto la no conformidad, opcionalmente se puede
                  subir una imagen.
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="600"
                        alt="Levantar"
                        src="../../assets/manual_image/web/lev_nc_web.png"
                    />
                  </div>
                  Al pulsar el boton de "LEVANTAR OBSERVACIÓN" la no conformidad pasara a estado LEVANTADO
                </div>
                <div v-if="User.user_permissions.includes('authentication.checklist-extend_noncompliance')">
                  <br><br>
                  <b ref="ampliarnocompliance">AMPLIAR NO CONFORMIDAD</b>
                  <br><br>
                  Para ampliar una no conformidad es necesario ingresar un motivo de ampliación, el sistema mostrara la proxima fecha a vencimiento como ayuda
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="600"
                        alt="Ampliar"
                        src="../../assets/manual_image/web/amp_nc_web.png"
                    />
                  </div>
                  Al pulsar el boton de "AMPLIAR" la NC cambiara sus fechas de vencimiento con 3 dias mas de plazo y se marcara el item como ampliado. Un ejemplo del
                  caso en web se muestra a continuación:
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="800"
                        alt="Ampliar"
                        src="../../assets/manual_image/web/ejem_amp.png"
                    />
                  </div>
                  <br>
                </div>
              </div>
            </section>
          <section class="section mx-5" v-if="User.user_permissions.includes('authentication.receipts-view_receipt_web')" ref="boletas">
            <br>
            <b style="font-size: 23px">BOLETAS DE RECEPCIÓN</b>
            <br>
            <br>
            Las opciones que tendra el usuario en el panel de boletas dependeran de su rol y como el administrador disponga.
            <br>
            <br>
            <b ref="panel_boletas">PANEL DE BOLETAS</b>
            <br>
            <br>
            Para el panel de boletas, las opciones disponibles son:

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/boletas_web.png"
              />
            </div>
            <br>
            <br>
            <b ref="detail_boletas">DETALLE DE BOLETA</b>
            <br>
            <br>
            Muestra datos generales de la guias de remision de la boleta, datos de auditoria y de los compartimientos de la cisterna de la boleta
            Entre los datos de compartimientos, podremos ver:

            <ul>
              <li>El numero de precintos</li>
              <li>La inspeccion de seguridad</li>
              <li>Y el contometro.</li>
            </ul>

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/boletas_detalle_web.png"
              />
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-validate_receipt')
                  ||User.user_permissions.includes('authentication.receipts-accept_receipt')||User.user_permissions.includes('authentication.receipts-check_receipt')">
              <br>
              <br>
              <b ref="change_state_boletas">CAMBIAR ESTADOS DE BOLETA</b>
              <br>
              <br>
              Permite cambiar el estado de un conjunto de boletas masivamente, si es necesario tambien se puede ingresar un comentario. Los estados validos son que puden ser accedidos por el usuario son:
              <br>
              <ul>
                <li v-if="User.user_permissions.includes('authentication.receipts-validate_receipt')">Validada</li>
                <li v-if="User.user_permissions.includes('authentication.receipts-accept_receipt')">Aceptada</li>
                <li v-if="User.user_permissions.includes('authentication.receipts-check_receipt')">Revisada</li>
              </ul>

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="Cambiar estados"
                    src="../../assets/manual_image/web/boletas_cambiar_estado_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-accept_receipt')">
              <br>
              <br>
              <b ref="aceptar_boletas">ACEPTAR BOLETA</b>
              <br>
              <br>
              Cambia el estado de una boleta a ACEPTAR, al cambiar el estado tambien el color cambia a un azul claro de ACEPTADO
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Aceptar"
                    src="../../assets/manual_image/web/boletas_ejem_acp_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-export_report')">
              <br>
              <br>
              <b ref="descargar_boletas">DESCARGAR BOLETA</b>
              <br>
              <br>
              Genera un pdf con una boleta de recepción en digital, esta opción es individual por boleta.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Descargar"
                    src="../../assets/manual_image/web/boletas_descargar_boleta_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-reopen_receipt')">
              <br>
              <br>
              <b ref="reaperturar_boletas">RE-APERTURAR BOLETA</b>
              <br>
              <br>
              Retorna una boleta a su estado "VALIDADO" y habilita la boleta para edición.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Re aperturar"
                    src="../../assets/manual_image/web/boletas_reaperturar_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-edit_receipt')">
              <br>
              <br>
              <b ref="editar_boletas">EDITAR BOLETA</b>
              <br>
              <br>
              En la edicion considerar lo siguiente:
              <br>
              <ul>
                <li>Una boleta solo permite la edicion de los datos de sus compartimientos</li>
                <li>Una boleta solo puede editarse si ha sido re aperturada. Podremos verificar esta condicion rapidamente al verificar que los botones de acciones esten habilitados o en su contraparte deshabilitados, es decir que notaremos que no podran activarse:
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="600"
                        alt="Editar"
                        src="../../assets/manual_image/web/boletas_can_edit_web.png"
                    />
                  </div>
                </li>
              </ul>
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Editar"
                    src="../../assets/manual_image/web/boletas_can_edit_web.png"
                />
              </div>
              En caso de que la re apertura si este activa, entonces podremos visualizar la siguiente ventana al intentar editar un compartimiento:
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Editar compartimiento"
                    src="../../assets/manual_image/web/boletas_edit_compartimiento_web.png"
                />
              </div>
              A partir de aqui los datos son todos numericos y el sistema calculara automaticamente los valores del volumen parcial, volumen parcial remanente y el volumen total.
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-upload_image_receipt')">
              <br>
              <br>
              <b ref="files_boletas">VISUALIZAR/SUBIR ARCHIVOS E IMAGENES</b>
              <br>
              <br>
              En caso se quiera subir una version de la boleta de forma fisica, o un archivo auxiliar podremos usar cualquier de estas dos opciones.
              Los botones mostraran un cuadro de dialogo para subir el archivo o imagen en caso no se haya subiado alguno previamente, asi mismo mostrara o bien el archivo o imagen
              si ya se tiene una registrada

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Archivos"
                    src="../../assets/manual_image/web/boletas_files_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-create_receipt')">
              <br>
              <br>
              <b ref="create_boletas">CREAR BOLETAS</b>
              <br>
              <br>
              Al pulsar la opcion de crear una boleta se nos aperturara la siguiente ventana, para la cual tendremos
              que (1) Seleccionar la operacion, (2) Seleccionar la guia de remision, (3) el sistema mostrara
              los datos de la guia de remision, en caso de que la guia no este disponible el sistema mostrara
              un alerta diciendo de que no se han encontrado datos.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="crear"
                    src="../../assets/manual_image/web/boletas_crear_boleta_web.png"
                />
              </div>
              Para completar el registro es necesario completar algunos datos en los compartimientos, por lo que pulsaremos el
              boton azul a la izquierda inferior. Esto abrira una ventana emergente para dar conformidad de los precintos, la seguridad el contometro y el valor de los volumenes.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="crear comp"
                    src="../../assets/manual_image/web/boletas_crear_compartimiento_web.png"
                />
              </div>
              En caso de que el registro no tenga señales de alerta el proceso estaria concluido, la boleta se registrara y aparecera una notificación de exito
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="400"
                    alt="crear comp"
                    src="../../assets/manual_image/web/boletas_succes_crear_web.png"
                />
              </div>
              En otros casos es posible que el sistema identifique valores de volumenes pendientes, por lo que preguntara por si se quiere REGISTRAR UNA NUEVA BOLETA para esa descarga.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Confirm"
                    src="../../assets/manual_image/web/boletas_confirm_create_web.png"
                />
              </div>
              * Si es que se presiona NO se cierra la guía de remisión, y pasa de EN PROGRESO a POR VALIDAR. Por otro lado, como cada vez que se crea una guía se crea una boleta en estado borrador, por lo que esta boleta ahora pasa al estado VALIDADO
              <br>
              * Si es que se presiona SI (se van a crear más boletas para esa guía), la guía sigue EN PROGRESO, y ahora se crea una nueva boleta en el estado BORRADOR, pero la boleta que ya estaba creada por la guía, pasa a la estado VALIDADO
            </div>
            <div v-if="User.user_permissions.includes('authentication.receipts-view_volumetric_load_web')">
              <br>
              <br>
              <b ref="report_volumetric">REPORTE DE CARGAS VOLUMÉTRICAS</b>
              <br>
              <br>
              Un reporte de cargas volumetricas mostrara los valores de volumen cargado y descargado por guias, su variacion permisible, variacion excedida y un subtotal.
              Podra visualizarse ademas el detalle de las boletas de sus guias.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="900"
                    alt="report"
                    src="../../assets/manual_image/web/reporte_cargas.png"
                />
              </div>
              Este reporte puede ser exportado compartiendo los filtros que imponga el usuario por ejemplo, si quisieramos saber de aquellas guias que
              tienen una variación permisible excedida podriamos aperturar el siguiente filtro:
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="report"
                    src="../../assets/manual_image/web/reporte_cargas_filtro_excedido.png"
                />
              </div>

              En caso del reporte de pdf, se proporciona una leyenda para leer las columnas

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="900"
                    alt="report"
                    src="../../assets/manual_image/web/reporte_cargas_pdf.png"
                />
              </div>
            </div>
          </section>
          <section class="section mx-5" v-if="User.user_permissions.includes('authentication.guides-view_guide_web')" ref="guias">
            <br>
            <b style="font-size: 23px">GUIAS DE REMISIÓN</b>
            <br>
            <br>

            Las opciones que tendra el usuario en el panel de guias dependeran de su rol y como el administrador disponga.
            <br>
            <br>
            <b ref="panel_guides">PANEL DE GUIAS</b>
            <br>
            <br>
            Para el panel de guias, las opciones disponibles son:
            <br>
            <ul>
              <li>Detalle: Mostrara los datos la guia, y seguimiento de auditoria.</li>
              <li>Cancelar: Cambia a estado rechazado.</li>
              <li>Ver o subir Imagen: Agregar una imagen.</li>
              <li>Cambiar estados: Cambiar masivamente entre 3 estados</li>
              <li>Subir programación: Carga guias por excel</li>
              <li>Descargar Reportes: Versiones pdf y excel del listado de no conformidades (puede convinarse con los filtros del panel)</li>
            </ul>
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/guide_web.png"
              />
            </div>
            El panel habilitara las opciones cuando se seleccione una guia, considerar que los estados de guia varian entre (POR DESCARGAR, EN PROGRESO, COMPLETADA, RECHAZADA)
            <br>
            <br>
            <b ref="detail_guides">DETALLE DE GUIA DE REMISIÓN</b>
            <br>
            <br>
            * La opcion esta disponible para todas las guias, y muestra en una ventana emergente, datos correspondientes a la guia de forma general y datos de auditoria.
            <br>
            * La seccion de razón de rechazo solo mostrara informacion en caso la guia sea (CANCELADA/RECHAZADA)
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="800"
                  alt="detalle"
                  src="../../assets/manual_image/web/guide_detalle_web.png"
              />
            </div>
            <div v-if="User.user_permissions.includes('authentication.guides-cancel_guide')">
              <br>
              <br>
              <b ref="rechazar_guides">RECHAZAR GUIA DE REMISIÓN</b>
              <br>
              <br>

              Rechazar o cancelar una guia de remisión aperturara un cuadro de dialogo, preguntando por la razón de rechazo, esta acción cambiara el estado
              de la guia para evitar el seguimiento de volumen que señale la misma

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="cancelar"
                    src="../../assets/manual_image/web/guide_cancel_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.guides-upload_image_guide_web')">
              <br>
              <br>
              <b ref="image_guides">IMAGEN DE GUIA DE REMISIÓN</b>
              <br>
              <br>
              Esta opcional permite la carga de un archivo imagen a la guia de remisión, en caso no se tenga registrada una imagen previamente se aperturara
              un cuadro de dialogo pidiendo que seleccionemos una imagen. En caso ya se tenga una imagen aperturar una vista de la imagen misma.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="imagen"
                    src="../../assets/manual_image/web/guide_image_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.guides-change_guide_state')">
              <br>
              <br>
              <b ref="change_state_guides">CAMBIAR ESTADO</b>
              <br>
              <br>
              Esta opcional puede ser usada hasta masivamente, y permite cambiar el estado de las guias hasta en 3 formas:
              <br>
              <ul>
                <li>POR DESCARGAR</li>
                <li>EN PROGRESO</li>
                <li>COMPLETADA</li>
              </ul>
              <br>
              Basta con seleccionar el conjunto de guias que queremos editar, seleccionar el estado y posteriormente vemos la actualización

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="status"
                    src="../../assets/manual_image/web/guide_status_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.guides-upload_guide_web')">
              <br>
              <br>
              <b ref="upload_program">SUBIR PROGRAMACIÓN</b>
              <br>
              <br>
              Esta opcion permite la creación de guias bajo un archivo excel, el cual se llama PROGRAMACIÓN, de esta manera se puede indicar en las misma
              la cantidad de volumen de carga y el encargado de llevar a cabo el transporte de dicho volumen bajo un vehiculo como corresponde.
              <br>
              Para poder utilizar esta función se necesita de un formato.
              <br>
              Las cabeceras del excel detallan la informacion que debe llevar cada linea, pero incluso en caso de existir incidencias, el sistema
              respondera con un mensaje indicando las lineas que necesitan modificación.
              <br>
              Igualmente de ser exitoso el registro, podremos ver las guias cargadas en el aplicativo en un estado POR DESCARGAR

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="1000"
                    alt="status"
                    src="../../assets/manual_image/web/guide_excel_web.png"
                />
              </div>
              <br>
            </div>
          </section>
          <section class="sectuib mx-5" v-if="User.user_permissions.includes('authentication.program-view_program_web')" ref="programs">
            <br>
            <b style="font-size: 23px">PROGRAMACIONES</b>
            <br>
            <br>
            Las opciones que tendra el usuario en el panel de programaciones dependeran de su rol y como el administrador disponga.
            <br>
            <br>
            <b ref="view_program">PANEL DE PROGRAMACIONES</b>
            <br>
            <br>
            Desde esta seccion podremos visualiza las programaciones (COMPLETADAS, EN PROGRESO Y CONFIRMADAS).
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/program_panel.png"
              />
            </div>
            Esta a disposicion un boton para visualizar el detalle de la programación. Este mostrara el detalle con las guias (solo en modo visualización).<br>
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/program_detail.png"
              />
            </div>
            Adicionalmente tenemos la opcion de descargar un reporte Excel, combinandolo con los filtros actuales.
            <div v-if="User.user_permissions.includes('authentication.program-create_program_web')">
              <br>
              <br>
              <b ref="create_program">CREAR PROGRAMACIÓN</b>
              <br>
              <br>
              Una programación se crea a partir de una ASIGNACIÓN y permanece en BORRADOR hasta que se complete su registro, para crear debemos : <br>
              <br>
              <ul>
                <li>Seleccionar una asignacion
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="800"
                        alt="Panel"
                        src="../../assets/manual_image/web/program_create.png"
                    />
                  </div>
                </li>
                <li>El sistema preguntara por el numero de unidades que se programaran, pueden ser las mismas o podemos señalar
                  alguna adicional
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="600"
                        alt="Panel"
                        src="../../assets/manual_image/web/program_how_units_program.png"
                    />
                  </div>
                </li>
                <li>Cuando la pre configuracion este completa se creara automaticamente un borrador con la cantidad de registros por unidad indicado
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="800"
                        alt="Panel"
                        src="../../assets/manual_image/web/program_create_draft.png"
                    />
                  </div>
                </li>
                <li>Lo que corresponde al responsable es señalar el conductor y unidad de transporte para cada registro</li>
                <li>Para cada unidad debe señalarse el compartimiento y producto que seran usados. En caso de que se señale un diferente
                  tipo de producto el sistema creara otro registro con los mismos conductores y unidades.</li>
              </ul><br>
              Considerar de que el sistema lanzara algunos mensajes de advertencia en caso seleccionemos Unidades o conductores que figuran
              aun en otras guias de remision. Como tambien cuando la unidad no ha registrado checklist de pre-carga.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel"
                    src="../../assets/manual_image/web/program_update_draft.png"
                />
              </div>
              <br>
              Al terminar de registrar (Enviarla a POR CONFIRMAR) todas las unidades y conductores podra pulsarse en registrar. Este eliminara el borrador actual y cualquier
              otro que este relacionado a la asignación seleccionada.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel"
                    src="../../assets/manual_image/web/program_register_confirm.png"
                />
              </div>
              <br>
            </div>
            <div v-if="User.user_permissions.includes('authentication.program-confirm_program_web')">
              <br>
              <br>
              <b ref="confirm_program">CONFIRMAR PROGRAMACIÓN</b>
              <br>
              <br>
              En la sección de confirmación el usuario debera asignar el SCOP(valor numerico de 11 digitos) y Número de Orden/Pedido.
              <br>
              Tambien estan disponibles las opciones para Editar el conductor y la unidad de transporte, sin embargo
              para poder confirmar el registro TODOS LOS DATOS DEBEN ESTAR COMPLETOS.
              <br>
              Al terminar de registrar (Enviarla a REGISTRO DE GUIAS) todas las unidades, conductores, datos de scop y orden/pedido podra pulsarse en registrar.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel"
                    src="../../assets/manual_image/web/program_register_to_guides.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.program-confirm_program_web')">
              <br>
              <br>
              <b ref="register_guides">REGISTRAR GUIAS</b>
              <br>
              <br>
              En la sección de registro de GUIAS el personal asigna el numero de guia de remision correspondiente a cada registro
              asi como el volumen a ser cargado por cada compartimiento, por defecto estos se crean a observada considerando la capacidad
              del cisterna como volumen por defecto, sin embargo puede ser modificado.
              <br>
              Tambien estan disponibles las opciones para Editar el conductor y la unidad de transporte, sin embargo
              para poder confirmar el registro TODOS LOS DATOS DEBEN ESTAR COMPLETOS.
              <br>
              Al terminar de registrar (Enviarla a PROGRAMACIONES COMPLETAS) todas las unidades, conductores, datos de scop, numero de guias, volumen y orden/pedido podra pulsarse en registrar.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel"
                    src="../../assets/manual_image/web/program_register_completed.png"
                />
              </div>
            </div>
          </section>
          <section class="sectuib mx-5" v-if="User.user_permissions.includes('authentication.planning-view_planning_web')" ref="plannings">
            <br>
            <b style="font-size: 23px">PLANIFICACIONES</b>
            <br>
            <br>
            <b ref="plannings_panel">REGISTROS</b>
            <br>
            <br>
            En el panel de planificaciones, se podra visualizar los distintos requerimientos del cliente.
            <br>
            Se tiene a disposicion el descable de un reporte y detalle de las respectivas asignaciones a
            cada empresa de transporte.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/planning_panel.png"
              />
            </div>
            <div v-if="User.user_permissions.includes('authentication.planning-create_planning')">
              <br>
              <br>
              <b ref="plannings_create">CREAR PLANIFICACIONES</b>
              <br>
              <br>
              Para crear planificaciones, debemos pulsar en el boton de (+), el cual abrira una ventana emergente que
              preguntara por la OPERACION, las RUTAS y el rango de fechas para las que se requiere el volumen.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel"
                    src="../../assets/manual_image/web/planning_create_config.png"
                />
              </div>
              NOTA: En caso de que ya exista alguna planificación creara para ese rango de fechas, saltara un mensaje de alerta.
              <br><br>
              A continuacion podran verse los registros de planificacion agrupados por rutas. El usuario es encargado de
              llenar el VOLUMEN, y el sistema estima una cantidad de unidades para cada cumplir con el requerimiento. El sistema considera
              de que pueda detener y retomar esta tarea en cualquier momento.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="700"
                    alt="Panel"
                    src="../../assets/manual_image/web/planning_draft.png"
                />
              </div>
              <br>
              Al cumplir con el registro de todos los volumenes, se podra pulsar en REGISTRAR para terminar de enviar el requerimiento.
              <br>
              Como herramientas adicionales tenemos la opcion de cambiar el nombre del BORRADOR asi como eliminarlo.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel"
                    src="../../assets/manual_image/web/planning_draft_options.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.planning-create_sub_planning')">
              <br>
              <br>
              <b ref="plannings_create_asign">CREAR ASIGNACIONES</b>
              <br>
              <br>
              Para crear una asignación debemos realizar lo siguiente:
              <br>
              <ul>
                <li>Primero seleccionar un registro de planificación previamente.
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="700"
                        alt="Panel"
                        src="../../assets/manual_image/web/planning_select_to_asign.png"
                    />
                  </div>
                </li>
                <li>Luego el sistema preguntara por la correspondiente EMPRESA DE TRANSPORTE (por defecto homologadas) y la cantidad de unidades a asignar
                  <div class="my-5 d-flex flex-column justify-space-between align-center">
                    <v-img
                        width="500"
                        alt="Panel"
                        src="../../assets/manual_image/web/planning_create_asign.png"
                    />
                  </div>
                </li>
                <li>El sistema notificara en los casos en los que el requerimiento ya se cumpla o tambien cuando se pase o falten unidades para cumplirlo</li>
              </ul>
              <br>
            </div>
          </section>
          <section class="sectuib mx-5" v-if="User.user_permissions.includes('authentication.management-view_contract_web')" ref="contract">
            <br>
            <b style="font-size: 23px">CONTRATOS</b>
            <br>
            <br>
            En el panel de contratos, se podra visualizar el avance porcertual partiendo de un monto base (monto contractual),
            este avance se calcula en base al flete y volumen movilizado por cada guia de remision que pertenezca al contrato.
            <br> Esta vista tambien muestra en formato de colores ROJO(Contratos vencidos), VERDE(Contratos vigentes), AMARILLO (contratos por vencer).
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/contract_panel.png"
              />
            </div>
            <br>
            <b ref="contract_create">CREAR CONTRATO</b>
            <br>
            <br>
            Para crear un contrato es necesario indicar su numero identificador, el monto contractual, la operacion, el contratista (empresa de transporte),
            y las fechas de emision y vencimiento. Al pulsar en registrar el sistema revisara la base de datos de las guias para mostrar
            un historial de avance, de la misma manera por cada guia nueva que se registre se incrementara el avance.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="500"
                  alt="Panel"
                  src="../../assets/manual_image/web/contract_create.png"
              />
            </div>
            <br>
            <br>
            <b ref="contract_edit">EDITAR CONTRATO</b>
            <br>
            <br>
            Se puede editar cualquier dato del contrato y el sistema recalculara todos los datos.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="500"
                  alt="Panel"
                  src="../../assets/manual_image/web/contract_edit.png"
              />
            </div>
            <br>
            <br>
            <b ref="contract_delete">ELIMINAR CONTRATO</b>
            <br>
            <br>
            Se puede eliminar un contrato, sin embargo tendra que volverse a crear en caso se quieran recuperar sus registros de avance.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="500"
                  alt="Panel"
                  src="../../assets/manual_image/web/contract_delete.png"
              />
            </div>
            <br>
            <br>
            <b ref="contract_control">CONTROL DE EJECUCION DE CONTRATO</b>
            <br>
            <br>
            Esta pantalla muestra el avance del contrato en formato de porcentaje, asi mismo mostrara detalle del monto acumulado y el saldo restante.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel"
                  src="../../assets/manual_image/web/contract_control.png"
              />
            </div>
            Los registros de avance son acumulados, partiendo desde el valor 0% hasta el acumulado que llegue a tener. Tambien en estos registros
            se muestra la guia de remision.
            <br>
            Adicionalmente tenemos la opcion de descargar reportes de este avance en formato excel y pdf.
            <br>
            <br>
            <template v-if="User.user_permissions.includes('authentication.guides-view_liquidation_load_web')">
            <b ref="liquidation_report">REPORTE DE LIQUIDACIONES</b>
            <br>
            <br>
            En el panel del control de ejecución de contratos, se puede descargar el reporte de liquidaciones perteneciente a la operación y empresa
            a la que pertenece el contrato seleccionado. El reporte incluye información sobre los montos de subtotal y total calculado por cada guía
            de remisión del contrato. 
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="350"
                  alt="Botón reporte de liquidación"
                  src="../../assets/manual_image/web/reporte_liquidaciones.png"
              />
            </div>
            </template>
          </section>
          <section class="section mx-5" v-if="User.user_permissions.includes('authentication.schedule-view_schedule_web')" ref="tareo">
            <br>
            <b style="font-size: 23px">TAREO</b>
            <br>
            <br>
            El panel de configuración de Tareo trabaja con 5 secciones, las cuales son:
            <br>
            <ul>
              <li>Disponibles: Muestra los conductores libres de programación pero listos para asumir el rol</li>
              <li>Programados: Aquellos conductores que segun su regimen ya cuenta con una programación</li>
              <li>Trabajando: Muestra los conductores que segun su regimen y el dia de visualizacion de datos figuran como trabajando</li>
              <li>En descanso: Muestra los conductores que segun su regimen y el dia de visualizacion de datos figuran como descansando</li>
              <li>Incidencias: Muestra los conductores a los que le registraron alguna incidencia</li>
            </ul>
            <br>
            <b ref="available_panel">PANEL DE DISPONIBLES</b>
            <br>
            <br>

            Muestra los conductores libres de programación pero listos para asumir el rol. Considerar que la visualización de estos empleados
            se hace por filtros de operación.
            <br>

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="800"
                  alt="Panel"
                  src="../../assets/manual_image/web/tareo_disponibles_web.png"
              />
            </div>

            <div v-if="User.user_permissions.includes('authentication.tareo-create_program')">
              <br>
              <b ref="program_create_tareo">PROGRAMAR</b>
              <br>
              <br>
              Para programar un grupo de trabajadores, basta con (1) seleccionar el grupo, (2) ingresar una fecha de inicio, (3) pulsar en registrar

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel"
                    src="../../assets/manual_image/web/tareo_crear_programa_web.png"
                />
              </div>

              Luego de ello los trabajadores podremos visualizarlos en la seccion de programados

            </div>

            <br>
            <b ref="program_panel">PANEL DE PROGRAMADOS</b>
            <br>
            <br>

            Este muestra aquellos conductores que segun su regimen ya cuenta con una programación.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="800"
                  alt="Panel"
                  src="../../assets/manual_image/web/tareo_programa_web.png"
              />
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-create_license')">
              <br>
              <b ref="create_ticket">CREAR INCIDENCIA</b>
              <br>
              <br>
              Desde este panel es posible crear el registro de alguna incidencia en el trabajador que necesite de alguna licencia, esto podemos hacerlo
              desde la opcion CREAR LICENCIA, esta mostrara una ventana emergente para registrar el tipo ya sea:
              <br>
              <ul>
                <li>Licencia</li>
                <li>Capacitaciones</li>
                <li>Descanso médico</li>
                <li>Vacaciones</li>
              </ul>
              <br>
              como tambien el rango de tiempo de la licencia.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Panel"
                    src="../../assets/manual_image/web/tareo_crear_incidencia_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-remove_program')">
              <br>
              <b ref="retirar">RETIRAR</b>
              <br>
              <br>
              En caso sea necesario sacar a un trabajador de la programación y dejarlo nuevamente en la vista de disponibles, usaremos esta opción, sin embargo
              el sistema pedira que se confirme dicha accion

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_retirar_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-view_history_program')">
              <br>
              <br>
              <b ref="history">HISTORIAL</b>
              <br>
              <br>
              Todos los registros de programacion generados en el tiempo podran verse en la seccion de HISTORIAL DE PROGRAMACIONES, incluso los registros
              de trabajadores retirados

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_historial_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-export_report')">
              <br>
              <br>
              <b ref="report_work">REPORTE DE TRABAJO</b>
              <br>
              <br>

              Para generar correctamente el reporte, se sugieren los siguentes pasos:
              <br>
              <ul>
                <li>Habilitar los filtros hasta el nivel de empresas</li>
                <li>En la ventana para generar el reporte, ingresar un rango de tiempo para el conteo.</li>
                <li>Descargar el reporte.</li>
                <li>Hacer la revisión del mismo.</li>
              </ul>

              <br>
              Se notara que si no se seleccionan filtros de empresa, el reporte generara una visualizacion a nivel de operación.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="800"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_reporte_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-relieve_program')">
              <br>
              <br>
              <b ref="relevar_trabajador">RELEVAR TRABAJADOR</b>
              <br>
              <br>
              La opción de relevo solo se habilta si el registro del tareo esta a un previo periodo de 3 dias de terminar. Por trabajador podremos visualizar
              que otros trabajadores disponibles podrian relevarlo, el panel emergente mostrara una lista de trabajadores y una fecha para confirmar
              la programación respectiva

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_relevar_web.png"
                />
              </div>
            </div>
            <br>
            <br>
            <b ref="panel_working">PANEL DE TRABAJANDO</b>
            <br>
            <br>

            En este panel podremos visualizar a los conductores que segun su regimen y el dia de visualizacion de datos figuran como trabajando.
            El principal aspectos de este panel, es que tendremos una opcion para visualizar si el registro de trabajo del dia tiene un checking, asi
            mismo podremos crear estos checkings diariamente.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="800"
                  alt="Panel program"
                  src="../../assets/manual_image/web/tareo_trabajando_web.png"
              />
            </div>

            <div v-if="User.user_permissions.includes('authentication.tareo-create_worksheet_working')">
              <br>
              <br>
              <b ref="create_checking_working">CREAR CHECKING-TRABAJO</b>
              <br>
              <br>
              Esta opción solo se habilitara parar registro que no tengan un checking registrado para el dia de visualización. Considerando ello, al pulsar
              en la opción de checking se nos mostrara un cuadro emergente que guardara el checking como trabajo y pedira confirmar la fecha de registro.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_checking_trabajo_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-view_worksheet')">
              <br>
              <br>
              <b ref="diary_detail_working">DETALLE DIARIO-TRABAJO</b>
              <br>
              <br>
              Para revisar el historial de checkings del trabajador acompañado de su fecha de registro.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_detalle_diario_web.png"
                />
              </div>
            </div>
            <br>
            <br>
            <b ref="panel_descansando">PANEL DE DESCANSANDO</b>
            <br>
            <br>
            En este panel podremos visualizar a los conductores que segun su regimen y el dia de visualizacion de datos figuran como descansando.
            El principal aspectos de este panel, es que tendremos una opcion para visualizar si el registro de descanso del dia tiene un checking, asi
            mismo podremos crear estos checkings diariamente.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="800"
                  alt="Panel program"
                  src="../../assets/manual_image/web/tareo_descanso_web.png"
              />
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-create_worksheet_sleep')">
              <br>
              <br>
              <b ref="create_checking_descanso">CREAR CHECKING-DESCANSO</b>
              <br>
              <br>
              Esta opción solo se habilitara parar registro que no tengan un checking registrado para el dia de visualización. Considerando ello, al pulsar
              en la opción de checking se nos mostrara un cuadro emergente que guardara el checking como descanso y pedira confirmar la fecha de registro.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="700"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_descanso_checking_web.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-view_worksheet')">
              <br>
              <br>
              <b ref="diary_detail_descanso">DETALLE DIARIO-DESCANSO</b>
              <br>
              <br>
              Para revisar el historial de checkings del trabajador acompañado de su fecha de registro.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_detalle_diario_web.png"
                />
              </div>
            </div>

            <br>
            <br>
            <b ref="panel_ticket">PANEL DE INCIDENCIAS</b>
            <br>
            <br>
            En este panel se muestra los conductores a los que le registraron alguna incidencia


            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="900"
                  alt="Panel program"
                  src="../../assets/manual_image/web/tareo_incidencias_web.png"
              />
            </div>

            <div v-if="User.user_permissions.includes('authentication.tareo-create_worksheet_license')">
              <br>
              <br>
              <b ref="create_checking_ticket">CREAR CHECKING-INCIDENCIA</b>
              <br>
              <br>
              Esta opción solo se habilitara parar registro que no tengan un checking registrado para el dia de visualización. Considerando ello, al pulsar
              en la opción de checking se nos mostrara un cuadro emergente que guardara el checking como INCIDENCIA SEGUN EL TIPO y pedira confirmar la fecha de registro.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_incidencias_checking_web.png"
                />
              </div>
            </div>

            <div v-if="User.user_permissions.includes('authentication.tareo-view_worksheet')">
              <br>
              <br>
              <b ref="diary_detail_ticket">DETALLE DIARIO-INCIDENCIA</b>
              <br>
              <br>
              Para revisar el historial de checkings del trabajador acompañado de su fecha de registro.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_detalle_diario_web.png"
                />
              </div>
            </div>

            <div v-if="User.user_permissions.includes('authentication.tareo-edit_working_break')">
              <br>
              <br>
              <b ref="romper_working">ROMPER TRABAJO</b>
              <br>
              <br>
              Esta opcion, enviara al trabajador actual a tiempo de descanso, directamente. Terminando su periodo de trabajo actual.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_romper_trabajo.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-edit_resting_variation')">
              <br>
              <br>
              <b ref="romper_descanso">ROMPER DESCANSO</b>
              <br>
              <br>
              Esta opcion, enviara al trabajador actual a disponible nuevamente. Terminando su periodo de descanso actual
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_romper_descanso.png"
                />
              </div>
            </div>
            <div v-if="User.user_permissions.includes('authentication.tareo-edit_date_system')">
              <br>
              <br>
              <b ref="change_date_system">CAMBIAR DE FECHA DE SISTEMA</b>
              <br>
              <br>
              Esta opcion (conocida tambien como fecha de visualización) es para visualizar el estado de trabajo en TAREO, podemos cambiar la fecha de visualización. Por defecto se considera la fecha del dia actual.
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="500"
                    alt="Panel program"
                    src="../../assets/manual_image/web/tareo_date_system.png"
                />
              </div>

            </div>
          </section>
          <section class="section mx-5" ref="apk_checklist" v-if="User.user_permissions.includes('authentication.checklist-enter_checklist_app')">
            <br>
            <b style="font-size: 23px">APLICATIVO CHECKLIST</b>
            <br>
            <br>

            La primera pantalla en ser visualizada al iniciar sesión en el aplicativo será la de **INICIO DE SESIÓN**.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Inicio de sesion"
                  src="../../assets/manual_image/checklist_mob/login_checklist_mob.png"
              />
            </div>

            Para ingresar a la aplicación como usuario debería contar con un par contraseña - nombre de usuario, proporcionado por mi administrador. Una vez ingresados mis credenciales pulsar el “Botón de Inicio de Sesión” para empezar la carga de datos (el periodo de carga puede tomar alrededor de 1-2 minutos dependiendo de su conexión a internet).
            <br>
            Cuando todos los datos terminen de cargar y dependiendo y de los permisos que tengamos como usuarios podremos ver la pantalla de bienvenida de la aplicación:

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="450"
                  alt="Pantalla de inicio"
                  src="../../assets/manual_image/checklist_mob/home_checklist_mob.png"
              />
            </div>

            Como sugiere la imagen, las opciones disponibles para todos los usuarios serán:
            <br>
            <ul>
              <li>
                Más opciones: Herramientas para el control del aplicativo
                <ul>
                  <li>Actualizar datos: Vuelve a actualizar los datos del aplicativo trayendo los datos más actuales disponibles, solo disponible cuando existe conexión a Internet.</li>
                  <li>Descargar última versión: Descarga la última versión del aplicativo disponible en un formato .apk, al terminar la descarga limpia la sesión del usuario preparandose para instalar la nueva versión.</li>
                  <li>Cerrar sesión: Termina la sesión del usuario y me retorna a la pantalla principal.</li>
                </ul>
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="300"
                      alt="Mas opciones"
                      src="../../assets/manual_image/checklist_mob/more_options_checklist_mob.png"
                  />
                </div>
              </li>
              <li>
                Información de Usuario: Muestra el nombre del usuario en sesión y la empresa de transporte a la que pertenece.
                <div class="my-5 d-flex flex-column justify-space-between align-center">
                  <v-img
                      width="300"
                      alt="Información de usuario"
                      src="../../assets/manual_image/checklist_mob/info_user_checklist_mob.png"
                  />
                </div>
              </li>
            </ul>

            Cualquiera de estas podría estar oculta según decida mi administrador.
            <div v-if="User.user_permissions.includes('authentication.checklist-create_checklist')">
              <br>
              <br>
              <b ref="create_checklist_mob">PARA CREAR UN CHECKLIST</b>
              <br>
              <br>

              Para este proceso utilizamos el siguiente formulario:

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="450"
                    alt="Formulario"
                    src="../../assets/manual_image/checklist_mob/form_checklist_mob.png"
                />
              </div>

              Se pulsa el Botón Crear Checklist: Apertura un nuevo formulario para registrar un checklist.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="300"
                    alt="Crear"
                    src="../../assets/manual_image/checklist_mob/btn_create_checklist_mob.png"
                />
              </div>
              Los tipo de checklist que pueden ser registrados son : PRE CARGA, CARGA e INSPECCIÓN.<br>

              Sin embargo el tipo de INSPECCIÓN estará solo disponible para administradores.<br>

              Para llenar el formulario se recomienda iniciar desde la parte superior.
              Esto porque es necesario seleccionar previamente algunos datos para que carguen otros.<br>

              Los datos se cargarán dependiendo del usuario y como el administrador disponga.<br>

              Al terminar de crear los datos básicos del checklist se mostrará una nueva pantalla
              para validar el estado de los ítems de cada checklist como CONFORME, NO CONFORME o NO APLICA y agregar una FOTO en caso sea necesario.<br>

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="600"
                    alt="Detalle de Checklist"
                    src="../../assets/manual_image/checklist_mob/detail_checklist_mob.png"
                />
              </div>

              Cuando el proceso de validación termine, el aplicativo pedirá una firma, para identificar al personal y se enviará al servidor para ser registrado con un NÚMERO.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="250"
                    alt="Detalle de Checklist"
                    src="../../assets/manual_image/checklist_mob/finish_checklist_mob.png"
                />
              </div>

              El proceso de envío puede ser automático cuando se está conectado a internet o podría mantenerse en espera hasta que se encuentre alguna red disponible.
              </div>
            <br>
            <br>
            <b ref="list_checklist_mob">PARA VER CHECKLISTS DISNPONIBLES</b>
            <br>
            <br>
            Se pula el Botón Ver Checklist: Muestra un listado de todos los checklist disponibles.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="300"
                  alt="Listar"
                  src="../../assets/manual_image/checklist_mob/btn_list_checklist_mob.png"
              />
            </div>
            Al ingresar a esta opción podremos visualizar los checklist disponibles que tenga el usuario según el administrador disponga.<br>

            Al pulsar en el botón “Filtros” podremos visualizarlos según: “EMPRESA DE TRANSPORTE”, “OPERACIÓN”, “INSPECTOR”, “SUPERVISOR” o “CONDUCTOR”.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="800"
                  alt="Lista de Checklist"
                  src="../../assets/manual_image/checklist_mob/list_filter_mob.png"
              />
            </div>
            <br>
            Al pulsar sobre un checklist se nos habilitarán más opciones con las cuales podremos:
            <br>
            <ul>
              <li>DESCARGAR: Descarga un reporte individual del checklist</li>
              <li>EDITAR: Modificar el estado de sus ítems.</li>
              <li>VISUALIZAR: Ver el detalle del checklist y estado de sus ítems</li>
              <li>VALIDAR: Cambiar el estado de un Checklist de Registrado o Validado</li>
            </ul>

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Opciones de Checklist"
                  src="../../assets/manual_image/checklist_mob/options_checklist.png"
              />
            </div>

            <div v-if="User.user_permissions.includes('authentication.checklist-raise_obs_noncompliance')">
              <br>
              <b ref="list_obs_mob">PARA LEVANTAR NO CONFORMIDADES</b>
              <br>
              <br>
              Se pulsa el Botón Levantamiento de Observaciones: Muestra un listado de las observaciones generadas en los checklist.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="300"
                    alt="Levantar"
                    src="../../assets/manual_image/checklist_mob/btn_lev_obs_mob.png"
                />
              </div>

              La sincronización de no conformidades, funciona con Internet. Cada registro puede expandirse para mostrar las no conformidades. En rojo se podrán ver las vencidas y en verde las LEVANTADAS y sin color las PENDIENTES.

              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="250"
                    alt="Listado de Observaciones"
                    src="../../assets/manual_image/checklist_mob/list_mob_lev.png"
                />
              </div>
              Para levantar las no conformidades PENDIENTES, solo es necesario pulsar en el ítem y aparecerá una pantalla para el levantamiento. Se ingresará una foto y un comentario según se vea conveniente y luego guardado con “OK”. En ese momento solo bastará con sincronizar nuevamente y podremos visualizar el Ítem levantado
              <div class="my-5 d-flex flex-column justify-space-between align-center">
                <v-img
                    width="250"
                    alt="Listado de Observaciones"
                    src="../../assets/manual_image/checklist_mob/lev_obs_item_mob.png"
                />
              </div>
            </div>
          </section>
          <section class="section mx-5" ref="apk_boletas" v-if="User.operator.id!==null||User.user.is_superuser">
            <br>
            <b style="font-size: 23px">APLICATIVO BOLETAS</b>
            <br>
            <br>
            La primera pantalla en ser visualizada al iniciar sesión en el aplicativo será la de **INICIO DE SESIÓN**.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="600"
                  alt="Inicio de sesion"
                  src="../../assets/manual_image/checklist_mob/login_checklist_mob.png"
              />
            </div>

            Para ingresar a la aplicación como usuario debería contar con un par contraseña - nombre de usuario, proporcionado por mi
            administrador. Una vez ingresados mis credenciales pulsar el “Botón de Inicio de Sesión” para empezar la carga de
            datos (el periodo de carga puede tomar alrededor de 1-2 minutos dependiendo de su conexión a internet).
            <br>
            Cuando todos los datos terminen de cargar y dependiendo y de los permisos que tengamos como usuarios podremos
            ver la pantalla de bienvenida de la aplicación:
            <br>
            <br>
            <b>PANTALLA DE BIENVENIDA</b>
            <br>
            <br>

            La primera pantalla que se visualizara al terminar de carga datos, sera la de guias de remisión.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="300"
                  alt="Principal"
                  src="../../assets/manual_image/ballot/home.jpeg"
              />
            </div>

            Desde esta pantalla podremos filtrar las guias, y seleccionarlas para poder crear una boleta de recepción.

            <br>
            <br>
            <b>FILTRAR</b>
            <br>
            <br>

            Para filtrar debemos pulsar en el boton FILTROS y se nos abrira un cuadro emergente, para seleccionar el tipo de filtro a aplicar,
            entre estas opciones tendremos:

            <ul>
              <li>Empresa de transporte</li>
              <li>Tractos</li>
              <li>Conductor</li>
              <li>Estado de guia</li>
              <li>Operacion</li>
            </ul>

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Filtros"
                  src="../../assets/manual_image/ballot/filter_home.jpeg"
              />
            </div>
            <br>
            <br>
            <b>MAS OPCIONES</b>
            <br>
            <br>

            Entre algunas opciones adicionales tenemos la de actualizar (pide que los datos del aplicativo se recarguen), salir (cierra la sesion del usuario).

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Mas opciones"
                  src="../../assets/manual_image/ballot/more_options.jpeg"
              />
            </div>

            <br>
            <br>
            <b ref="create_ballot_mob">CREAR BOLETA</b>
            <br>
            <br>

            Al pulsar un item de guia, se nos abrira un cuadro de dialogo preguntado por si estamos seguros de continuar con la creación de una boleta

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Pregunta"
                  src="../../assets/manual_image/ballot/pre_create.jpeg"
              />
            </div>

            <br>
            <br>
            <b><i>FORMULARIO DE BOLETAS</i></b>
            <br>
            <br>

            Para crear una boleta es necesario ingresar una serie de datos que iremos registrando paso a paso. Al terminar de ingresar estos datos,
            podria pulsar en el boton rojo de check para guardar la boleta. En caso falte algun dato el aplicativo se lo informara.

            <br>
            <br>
            <b><i>DATOS GENERALES</i></b>
            <br>
            <br>

            En esta seccion tendremos que ingresar: La fecha de recepción y el punto de recepción. El resto de datos ya estara registrado y no
            podremos editarlos.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Datos"
                  src="../../assets/manual_image/ballot/form_1_general_data.jpeg"
              />
            </div>

            Para ingresar la fecha de recepción, pulsaremos en el espacio en blanco, encima de la descripcion del dato requerido y se nos abrira
            un calendario para poder selecionar la fecha. Por defecto señalara el dia actual. Al terminar pulsar en ACEPTAR.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Calendario"
                  src="../../assets/manual_image/ballot/calendar.jpeg"
              />
            </div>

            Para ingresar el punto de recepción, pulsaremos en el espacio en blanco, encima de la descripcion del dato requerido y se nos abrira un cuadro
            emergente para poder seleccionar el punto, al terminar pulsar en OK.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Punto"
                  src="../../assets/manual_image/ballot/selec_point.jpeg"
              />
            </div>
            <br>
            <br>
            <b><i>COMPARTIMIENTOS</i></b>
            <br>
            <br>
            Es habitual encontrarse con un solo registro pero para mas compartimientos el siguente procedimiento sera igual. Al pulsar
            en la flecha al lado del nombre del compartimiento se nos abrira un segundo formulario con 3 pasos:

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Compartimientos"
                  src="../../assets/manual_image/ballot/form_2_compartiment.jpeg"
              />
            </div>

            * Nro de precintos: Para indicar la hora inicial de recepcion, la caja de valvulas y el manhole

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Compartimientos 1"
                  src="../../assets/manual_image/ballot/1_compartiment.jpeg"
              />
            </div>

            * La inspección de seguridad: Donde el trabajador indica el estado de la tapa manhole, el esado de valvulas y verifica si el manhole esta sin
            manchas al igual que la plataforma

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Compartimientos 2"
                  src="../../assets/manual_image/ballot/2_compartiment.jpeg"
              />
            </div>

            * Contómetro: Seccion donde ya se indican las lecturas iniciales y finales

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Compartimientos 3"
                  src="../../assets/manual_image/ballot/3_compartiment.jpeg"
              />
            </div>
            <br>
            <br>
            <b><i>CONTROL</i></b>
            <br>
            <br>
            La seccion de control es para indicar el estado del cisterna en turno, la prueba de agua, el control remanente y el NRO TRANSACCIÓN.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Control"
                  src="../../assets/manual_image/ballot/form_3_control.jpeg"
              />
            </div>
            <br>
            <br>
            <b><i>EVIDENCIA FOTOGRÁFICA</i></b>
            <br>
            <br>
            Deben ingresarse 1 foto para la unidad de transporte, y otra al contometro. Considerar que por cada foto se tomara datos de la ubicacion
            en la que se encuentra el dispositivo celular que toma la foto.
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Control"
                  src="../../assets/manual_image/ballot/form_4_photo.jpeg"
              />
            </div>
            Para tomar una foto debe pulsar en el boton rojo grande: "TOMAR FOTO". La camara del aplicativo cuenta con algunas opciones para personzalizar la foto y hasta usar la camara de selfie.

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Camera"
                  src="../../assets/manual_image/ballot/camera.jpeg"
              />
            </div>
            <br>
            <br>
            <b ref="create_guides_mob">PENDIENTES</b>
            <br>
            <br>
            Al pulsar en Pendientes se muestra la información de las guías de remisión pertenecientes a las programaciones previamente creadas en la web. 
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Pendiente guías"
                  src="../../assets/manual_image/web/pendientes_boletas_mob.jpg"
              />
            </div>
            Al presionar la guías de remisión, se completan los datos del número de guías y del volumen de carga, de acorde a la metodología a la que
            pertenece la operación de la guía. 
            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Pendiente guías"
                  src="../../assets/manual_image/web/creacion_guia_mob.jpg"
              />
            </div>
            <br>
            <br>
            <b ref="list_ballots_mob">BOLETAS DE RECEPCIÓN</b>
            <br>
            <br>
            El listado de boletas se encontrara al costado de la de guias. Y podra tambien ser filtrada. Cada item ademas podra mostrar detalle de la boleta
            si se pulsa en las flechas rojas

            <div class="my-5 d-flex flex-column justify-space-between align-center">
              <v-img
                  width="250"
                  alt="Camera"
                  src="../../assets/manual_image/ballot/ballot_list.jpeg"
              />
            </div>
          </section>
        </v-card>
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
import RepositoryFactory from "../../repositories/factory/RepositoryFactory.js";
import {isNullBlankUndefined} from "../../util/reviewData";
const AuthorizationRepository = RepositoryFactory.get("authentication");
export default {
  beforeRouteEnter(to, from, next) {
    if (AuthorizationRepository.getLocalUser() === null ||
        AuthorizationRepository.getLocalUser().user_permissions === undefined) {
      sessionStorage.clear();
      localStorage.removeItem("user");
      localStorage.removeItem("user-extra");
      localStorage.removeItem("user-permission");
      localStorage.removeItem("set-tfa");
      next('/');
    }
    next();
  },
  name: "IndexManual",
  data: () => ({
    drawer: null,
    links: [],
    User: null
  }),
  methods: {
    goSection(value) {
        const top = this.$refs[(value)].offsetTop;
        window.scrollTo({
          top: top,
          left: 0,
          behavior: 'auto'
        });
    },
  },
  created() {
    this.User = AuthorizationRepository.getLocalUser();
    this.links = [
      ['generalidades', 'Generalidades', 'level-1', true],
      ['ConsideracionesGenerales', 'Consideraciones Generales', 'level-2',true],
      ['datauser', 'Datos de Usuario', 'level-2',true],
      ['preferences', 'Preferencias', 'level-2',true],
      ['settingsnav', 'Ajustes de tabla', 'level-2',true],
      ['pagination', 'Paginación de tabla', 'level-2',true],
      ['userscompany', 'Usuarios y Empresas', 'level-1', this.User.user_permissions.includes('authentication.security-view_user_panel')],
      ['user', 'Usuarios', 'level-2', this.User.user_permissions.includes('authentication.security-view_user_panel')],
      ['permission', 'Asignar permisos', 'level-2', this.User.user_permissions.includes('authentication.security-view_user_panel')],
      ['roles', 'Roles', 'level-2', this.User.user_permissions.includes('authentication.security-view_user_panel')],
      ['company', 'Empresas', 'level-2', this.User.user_permissions.includes('authentication.security-view_user_panel')],
      ['mantenimiento', 'Mantenimiento', 'level-1', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['documentary', 'Gestion documentaria', 'level-2', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['operations', 'Operaciones', 'level-2', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['units', 'Unidades de transporte', 'level-2', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['drivers', 'Conductores', 'level-2', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['tractos', 'Tractos', 'level-2', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['cistern', 'Cisternas', 'level-2', this.User.user_permissions.includes('authentication.management-view_management_web')],
      ['checklist', 'Checklist', 'level-1', this.User.user_permissions.includes('authentication.checklist-view_checklist_web')||this.User.user_permissions.includes('authentication.checklist-view_noncompliance_web')],
      ['panelchecklist', 'Panel Checklist', 'level-2', this.User.user_permissions.includes('authentication.checklist-view_checklist_web')],
      ['detailchecklist', 'Detalle Checklist', 'level-2', this.User.user_permissions.includes('authentication.checklist-view_checklist_web')],
      ['editchecklist', 'Editar Checklist', 'level-2', this.User.user_permissions.includes('authentication.checklist-edit_checklist')],
      ['validchecklist', 'Validar Checklist', 'level-2', this.User.user_permissions.includes('authentication.checklist-validate_checklist')],
      ['reportchecklist', 'Reportes', 'level-2', this.User.user_permissions.includes('authentication.checklist-export_report')],
      ['nocompliance', 'Panel no conformidades', 'level-2', this.User.user_permissions.includes('authentication.checklist-view_noncompliance_web')],
      ['detailnocompliance', 'Detalle no conformidad', 'level-2', this.User.user_permissions.includes('authentication.checklist-view_noncompliance_web')],
      ['levantarnocompliance', 'Levantar no conformidad', 'level-2', this.User.user_permissions.includes('authentication.checklist-raise_obs_noncompliance')],
      ['ampliarnocompliance', 'Ampliar no conformidad', 'level-2', this.User.user_permissions.includes('authentication.checklist-extend_noncompliance')],
      ['boletas', 'Boletas de Recepción', 'level-1',this.User.user_permissions.includes('authentication.receipts-view_receipt_web')],
      ['panel_boletas', 'Panel de boletas', 'level-2',this.User.user_permissions.includes('authentication.receipts-view_receipt_web')],
      ['detail_boletas', 'Detalle de boleta', 'level-2',this.User.user_permissions.includes('authentication.receipts-view_receipt_web')],
      ['change_state_boletas', 'Cambiar estados', 'level-2',this.User.user_permissions.includes('authentication.receipts-validate_receipt')||this.User.user_permissions.includes('authentication.receipts-accept_receipt')||this.User.user_permissions.includes('authentication.receipts-check_receipt')],
      ['descargar_boletas', 'Descargar boleta', 'level-2',this.User.user_permissions.includes('authentication.receipts-export_report')],
      ['editar_boletas', 'Editar boleta', 'level-2',this.User.user_permissions.includes('authentication.receipts-edit_receipt')],
      ['files_boletas', 'Subir/Ver archivos', 'level-2',this.User.user_permissions.includes('authentication.receipts-upload_image_receipt')],
      ['create_boletas', 'Crear boletas', 'level-2',this.User.user_permissions.includes('authentication.receipts-create_receipt')],
      ['report_volumetric', 'Reporte cargas volumétricas', 'level-2',this.User.user_permissions.includes('authentication.receipts-view_volumetric_load_web')],
      ['guias', 'Guias de Remisión', 'level-1',this.User.user_permissions.includes('authentication.guides-view_guide_web')],
      ['panel_guides', 'Panel de guias', 'level-2',this.User.user_permissions.includes('authentication.guides-view_guide_web')],
      ['detail_guides', 'Detalle de guia', 'level-2',this.User.user_permissions.includes('authentication.guides-view_guide_web')],
      ['rechazar_guides', 'Rechazar guia', 'level-2',this.User.user_permissions.includes('authentication.guides-cancel_guide')],
      ['image_guides', 'Imagenes en guia', 'level-2',this.User.user_permissions.includes('authentication.guides-upload_image_guide_web')],
      ['change_state_guides', 'Cambiar estado en guias', 'level-2',this.User.user_permissions.includes('authentication.guides-change_guide_state')],
      ['upload_program', 'Subir programación', 'level-2',this.User.user_permissions.includes('authentication.guides-upload_guide_web')],
      ['programs', 'Programaciones', 'level-1',this.User.user_permissions.includes('authentication.program-view_program_web')],
      ['view_program', 'Panel de programaciones', 'level-2',this.User.user_permissions.includes('authentication.program-view_program_web')],
      ['create_program', 'Crear programación', 'level-2',this.User.user_permissions.includes('authentication.program-create_program_web')],
      ['confirm_program', 'Confirmar programación', 'level-2',this.User.user_permissions.includes('authentication.program-confirm_program_web')],
      ['register_guides', 'Registrar Guias', 'level-2',this.User.user_permissions.includes('authentication.program-create_guide_program_web')],
      ['plannings', 'Planificaciones', 'level-1',this.User.user_permissions.includes('authentication.planning-view_planning_web')],
      ['plannings_panel', 'Registros de planificaciones', 'level-2',this.User.user_permissions.includes('authentication.planning-view_planning_web')],
      ['plannings_create', 'Crear planificaciones', 'level-2',this.User.user_permissions.includes('authentication.planning-create_planning')],
      ['plannings_create_asign', 'Crear asignaciones', 'level-2',this.User.user_permissions.includes('authentication.planning-create_sub_planning')],
      ['contract', 'Gestion de contratos', 'level-1',this.User.user_permissions.includes('authentication.management-view_contract_web')],
      ['contract_create', 'Crear contrato', 'level-2',this.User.user_permissions.includes('authentication.management-view_contract_web')],
      ['contract_edit', 'Editar contrato', 'level-2',this.User.user_permissions.includes('authentication.management-view_contract_web')],
      ['contract_delete', 'Eliminar contrato', 'level-2',this.User.user_permissions.includes('authentication.management-view_contract_web')],
      ['contract_control', 'Control de ejecución', 'level-2',this.User.user_permissions.includes('authentication.management-view_contract_web')],
      ['liquidation_report', 'Reporte de liquidaciones', 'level-2',this.User.user_permissions.includes('authentication.guides-view_liquidation_load_web')],
      ['tareo', 'Tareo', 'level-1',this.User.user_permissions.includes('authentication.schedule-view_schedule_web')],
      ['available_panel', 'Panel disponibles', 'level-2',this.User.user_permissions.includes('authentication.schedule-view_schedule_web')],
      ['program_create_tareo', 'Programar', 'level-2',this.User.user_permissions.includes('authentication.tareo-create_program')],
      ['program_panel', 'Panel de programados', 'level-2',this.User.user_permissions.includes('authentication.schedule-view_schedule_web')],
      ['create_ticket', 'Crear incidencia', 'level-2',this.User.user_permissions.includes('authentication.tareo-create_license')],
      ['retirar', 'Retirar', 'level-2',this.User.user_permissions.includes('authentication.tareo-remove_program')],
      ['history', 'Historial', 'level-2',this.User.user_permissions.includes('authentication.tareo-view_history_program')],
      ['report_work', 'Reporte de trabajo', 'level-2',this.User.user_permissions.includes('authentication.tareo-export_report')],
      ['relevar_trabajador', 'Relevar trabajador', 'level-2',this.User.user_permissions.includes('authentication.tareo-relieve_program')],
      ['panel_working', 'Panel de trabajando', 'level-2',this.User.user_permissions.includes('authentication.schedule-view_schedule_web')],
      ['create_checking_working', 'Checking de trabajo', 'level-2',this.User.user_permissions.includes('authentication.tareo-create_worksheet_working')],
      ['diary_detail_working', 'Detalle diario de trabajo', 'level-2',this.User.user_permissions.includes('authentication.tareo-view_worksheet')],
      ['panel_descansando', 'Panel de descanso', 'level-2',this.User.user_permissions.includes('authentication.schedule-view_schedule_web')],
      ['create_checking_descanso', 'Checking de descanso', 'level-2',this.User.user_permissions.includes('authentication.tareo-create_worksheet_sleep')],
      ['diary_detail_descanso', 'Detalle diario de descanso', 'level-2',this.User.user_permissions.includes('authentication.tareo-view_worksheet')],
      ['panel_ticket', 'Panel de incidencias', 'level-2',this.User.user_permissions.includes('authentication.schedule-view_schedule_web')],
      ['create_checking_ticket', 'Checking de incidencia', 'level-2',this.User.user_permissions.includes('authentication.tareo-create_worksheet_license')],
      ['diary_detail_ticket', 'Detalle diario de incidencia', 'level-2',this.User.user_permissions.includes('authentication.tareo-view_worksheet')],
      ['romper_working', 'Romper trabajo', 'level-2',this.User.user_permissions.includes('authentication.tareo-edit_working_break')],
      ['romper_descanso', 'Romper descanso', 'level-2',this.User.user_permissions.includes('authentication.tareo-edit_resting_variation')],
      ['change_date_system', 'Cambiar Fecha de Sistema', 'level-2',this.User.user_permissions.includes('authentication.tareo-edit_date_system')],
      ['apk_checklist', 'APK checklist', 'level-1',this.User.user_permissions.includes('authentication.checklist-enter_checklist_app')],
      ['create_checklist_mob', 'Crear checklist', 'level-2',this.User.user_permissions.includes('authentication.checklist-create_checklist')],
      ['list_checklist_mob', 'APK listar checklist', 'level-2',this.User.user_permissions.includes('authentication.checklist-enter_checklist_app')],
      ['list_obs_mob', 'APK levantar no conformidad', 'level-2',this.User.user_permissions.includes('authentication.checklist-enter_checklist_app')&&this.User.user_permissions.includes('authentication.checklist-raise_obs_noncompliance')],
      ['apk_boletas', 'APK BOLETAS', 'level-1', !isNullBlankUndefined(this.User.operator.id)||this.User.user.is_superuser],
      ['create_ballot_mob', 'Crear boletas', 'level-2',!isNullBlankUndefined(this.User.operator.id)||this.User.user.is_superuser],
      ['list_ballots_mob', 'Boletas listado', 'level-2',!isNullBlankUndefined(this.User.operator.id)||this.User.user.is_superuser],
    ]
    this.links = this.links.filter((link)=>{
      return link[3];
    })
  }
}
</script>

<style scoped>

</style>
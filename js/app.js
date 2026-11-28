
document.addEventListener("DOMContentLoaded", function () {

    console.log("Take Care: JavaScript cargado correctamente");

    // ==========================================
    // CONFIGURACIÓN GENERAL
    // ==========================================

    const API_URL = "https://take-care-of-your-mind-health.onrender.com/api";

    const secciones = document.querySelectorAll("main section");
    const botonesNavegacion = document.querySelectorAll("[data-seccion]");
    const botonesEmociones = document.querySelectorAll(".emotion");

    const formularioCuenta = document.getElementById("formularioCuenta");
    const btnRecuperarContrasena = document.getElementById("btnRecuperarContrasena");
    const formularioSesion = document.getElementById("formularioSesion");
    const formularioRecuperacion = document.getElementById("formularioRecuperacion");
    const correoRecuperacion = document.getElementById("correoRecuperacion");
    const mensajeRecuperacion = document.getElementById("mensajeRecuperacion");
    const formularioNuevaContrasena = document.getElementById("formularioNuevaContrasena");
    const parametrosURL = new URLSearchParams(window.location.search);
    const tokenRecuperacion = parametrosURL.get("token");

    const formularioRegistro = document.getElementById("formularioRegistro");

    const usuarioRegistro = document.getElementById("usuarioRegistro");
    const contrasenaRegistro = document.getElementById("contrasenaRegistro");
    const usuarioSesion = document.getElementById("usuarioSesion");
    const contrasenaSesion = document.getElementById("contrasenaSesion");

    const comentario = document.getElementById("comentario");
    const contador = document.getElementById("contadorCaracteres");
    const historial = document.getElementById("listaHistorial");

    const botonCerrarSesion = document.getElementById("btnCerrarSesion");
    const botonAdministracion = document.getElementById("btnAdministracion");

    const mensaje = document.getElementById("mensaje");
    const mensajeCuenta = document.getElementById("mensajeCuenta");
    const mensajeSesion = document.getElementById("mensajeSesion");

    let emocionSeleccionada = "";
    let usuarioActual = "";
    let rolActual = "";

    // ==========================================
    // ELEMENTOS DE ADMINISTRACIÓN
    // ==========================================

    const formularioBuscarUsuarios =
        document.getElementById("formBuscarUsuarios");

    const buscarUsuarioAdmin =
        document.getElementById("buscarUsuarioAdmin");

    const tablaUsuariosAdmin =
        document.getElementById("tablaUsuariosAdmin");

    const mensajeAdministracion =
        document.getElementById("mensajeAdministracion");

    const mensajeBusquedaAdmin =
        document.getElementById("mensajeBusquedaAdmin");

    const btnMostrarTodosUsuarios =
        document.getElementById("btnMostrarTodosUsuarios");

    const adminTotalUsuarios =
        document.getElementById("adminTotalUsuarios");

    const adminUsuariosActivos =
        document.getElementById("adminUsuariosActivos");

    const adminUsuariosDesactivados =
        document.getElementById("adminUsuariosDesactivados");

    const adminTotalAdministradores =
        document.getElementById("adminTotalAdministradores");

    // ==========================================
    // CONTROL DE INACTIVIDAD
    // ==========================================

    const avisoInactividad = document.getElementById("avisoInactividad");
    const btnContinuarSesion = document.getElementById("btnContinuarSesion");
    const contadorInactividad = document.getElementById("contadorInactividad");

    let temporizadorAviso = null;
    let temporizadorCierre = null;
    let ultimoPingServidor = 0;
    let cuentaRegresiva = 60;

    // ==========================================
    // FUNCIONES DE CONTROL DE INACTIVIDAD
    // ==========================================

    function limpiarTemporizadoresInactividad() {
        clearTimeout(temporizadorAviso);
        clearInterval(temporizadorCierre);
        temporizadorAviso = null;
        temporizadorCierre = null;
    }

    function ocultarAvisoInactividad() {
        if (avisoInactividad) {
            avisoInactividad.classList.add("hidden");
        }

        clearInterval(temporizadorCierre);
        temporizadorCierre = null;
    }

    function iniciarControlInactividad() {
        limpiarTemporizadoresInactividad();
        ocultarAvisoInactividad();

        if (!usuarioActual) {
            return;
        }

        temporizadorAviso = setTimeout(function () {
            mostrarAvisoInactividad();
        }, 4 * 60 * 1000);
    }

    function mostrarAvisoInactividad() {
        if (!usuarioActual || !avisoInactividad) {
            return;
        }

        avisoInactividad.classList.remove("hidden");

        cuentaRegresiva = 60;

        if (contadorInactividad) {
            contadorInactividad.textContent =
                "La sesión se cerrará en " + cuentaRegresiva + " segundos.";
        }

        temporizadorCierre = setInterval(function () {
            cuentaRegresiva--;

            if (contadorInactividad) {
                contadorInactividad.textContent =
                    "La sesión se cerrará en " + cuentaRegresiva + " segundos.";
            }

            if (cuentaRegresiva <= 0) {
                finalizarSesion(
                    "Tu sesión se cerró por inactividad.",
                    true
                );
            }
        }, 1000);
    }

    // ==========================================
    // RENOVAR SESIÓN EN EL SERVIDOR
    // ==========================================

    async function renovarSesionServidor() {
        try {
            const respuesta = await fetch(`${API_URL}/auth/mantener-sesion`, {
                method: "POST",
                credentials: "include"
            });

            return respuesta.ok;
        } catch (error) {
            console.error("No se pudo comprobar la sesión:", error);
            return false;
        }
    }

    // ==========================================
    // REGISTRAR ACTIVIDAD DEL USUARIO
    // ==========================================

    async function registrarActividad() {
        if (!usuarioActual || (avisoInactividad &&
            !avisoInactividad.classList.contains("hidden"))) {
            return;
        }

        iniciarControlInactividad();

        if (Date.now() - ultimoPingServidor >= 60000) {
            const sesionActiva = await renovarSesionServidor();

            if (!sesionActiva) {
                finalizarSesion(
                    "Tu sesión expiró. Inicia sesión nuevamente.",
                    false
                );
                return;
            }

            ultimoPingServidor = Date.now();
        }
    }

    // ==========================================
    // CERRAR SESIÓN DEL USUARIO
    // ==========================================

    async function finalizarSesion(mensajeCierre, avisarServidor = true) {
        limpiarTemporizadoresInactividad();
        ocultarAvisoInactividad();

        if (avisarServidor) {
            try {
                await fetch(`${API_URL}/auth/logout`, {
                    method: "POST",
                    credentials: "include"
                });
            } catch (error) {
                console.error("No se pudo cerrar la sesión:", error);
            }
        }

        usuarioActual = "";
        rolActual = "";
        emocionSeleccionada = "";

        actualizarAccesoAdministracion();
        limpiarPanelAdministracion();

        if (botonCerrarSesion) {
            botonCerrarSesion.hidden = true;
        }

        botonesEmociones.forEach(function (boton) {
            boton.classList.remove("selected");
        });

        if (formularioRegistro) {
            formularioRegistro.reset();
        }

        if (contador) {
            contador.textContent = "0/250";
        }

        if (historial) {
            historial.replaceChildren();
        }

        mostrarSeccion("inicio");
        mostrarMensaje(mensaje, mensajeCierre, "success");
    }

    // ==========================================
    // BOTÓN PARA CONTINUAR LA SESIÓN
    // ==========================================

    if (btnContinuarSesion) {
        btnContinuarSesion.addEventListener("click", async function () {
            btnContinuarSesion.disabled = true;
            btnContinuarSesion.textContent = "Comprobando sesión...";

            const sesionActiva = await renovarSesionServidor();

            btnContinuarSesion.disabled = false;
            btnContinuarSesion.textContent = "Seguir conectada";

            if (sesionActiva) {
                ocultarAvisoInactividad();
                ultimoPingServidor = Date.now();
                iniciarControlInactividad();
            } else {
                finalizarSesion(
                    "Tu sesión expiró. Inicia sesión nuevamente.",
                    false
                );
            }
        });
    }

    // ==========================================
    // DETECTAR ACTIVIDAD DEL USUARIO
    // ==========================================

    ["pointerdown", "keydown", "touchstart", "scroll"].forEach(function (evento) {
        document.addEventListener(evento, registrarActividad, {
            passive: true
        });
    });

    // ==========================================
    // MENSAJES
    // ==========================================

    function mostrarMensaje(elemento, texto, tipo) {
        if (!elemento) return;

        elemento.textContent = texto;
        elemento.className = "message " + tipo;
    }

    function limpiarMensaje(elemento) {
        if (!elemento) return;

        elemento.textContent = "";
        elemento.className = "message";
    }

    // ==========================================
    // CONEXIÓN CON EL SERVIDOR
    // ==========================================

    async function enviarSolicitud(url, datos) {

        const respuesta = await fetch(url, {
            method: "POST",
            credentials: "include",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(datos)
        });

        let resultado = {};

        try {
            resultado = await respuesta.json();
        } catch (error) {
            resultado = {};
        }

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje || "No fue posible completar la solicitud."
            );
        }

        return resultado;
    }

    // ==========================================
    // ADMINISTRACIÓN: SOLICITUDES
    // ==========================================

    async function solicitudAdmin(url, opciones = {}) {

        const respuesta = await fetch(url, {
            ...opciones,
            credentials: "include",
            headers: {
                ...(opciones.headers || {})
            }
        });

        let resultado = {};

        try {
            resultado = await respuesta.json();
        } catch (error) {
            resultado = {};
        }

        if (!respuesta.ok) {
            throw new Error(
                resultado.mensaje ||
                "No fue posible completar la operación administrativa."
            );
        }

        return resultado;
    }

    function mostrarMensajeAdmin(texto, tipo = "success") {
        mostrarMensaje(mensajeAdministracion, texto, tipo);
    }

    // ==========================================
    // ADMINISTRACIÓN: LIMPIAR PANEL
    // ==========================================

    function limpiarPanelAdministracion() {

        if (tablaUsuariosAdmin) {
            tablaUsuariosAdmin.replaceChildren();
        }

        limpiarMensaje(mensajeAdministracion);
        limpiarMensaje(mensajeBusquedaAdmin);

        if (adminTotalUsuarios) {
            adminTotalUsuarios.textContent = "0";
        }

        if (adminUsuariosActivos) {
            adminUsuariosActivos.textContent = "0";
        }

        if (adminUsuariosDesactivados) {
            adminUsuariosDesactivados.textContent = "0";
        }

        if (adminTotalAdministradores) {
            adminTotalAdministradores.textContent = "0";
        }

        if (buscarUsuarioAdmin) {
            buscarUsuarioAdmin.value = "";
        }
    }

    // ==========================================
    // ADMINISTRACIÓN: ESTADÍSTICAS
    // ==========================================

    async function cargarEstadisticasAdmin() {

        if (rolActual !== "ADMIN" || !usuarioActual) {
            return;
        }

        try {

            const datos = await solicitudAdmin(
                API_URL + "/admin/estadisticas"
            );

            if (adminTotalUsuarios) {
                adminTotalUsuarios.textContent =
                    datos.totalUsuarios ?? 0;
            }

            if (adminUsuariosActivos) {
                adminUsuariosActivos.textContent =
                    datos.usuariosActivos ?? 0;
            }

            if (adminUsuariosDesactivados) {
                adminUsuariosDesactivados.textContent =
                    datos.usuariosDesactivados ?? 0;
            }

            if (adminTotalAdministradores) {
                adminTotalAdministradores.textContent =
                    datos.administradores ?? 0;
            }

        } catch (error) {

            console.error("Error al cargar estadísticas:", error);
            mostrarMensajeAdmin(error.message, "error");

        }
    }

    // ==========================================
    // ADMINISTRACIÓN: CREAR CELDAS
    // ==========================================

    function crearCelda(texto) {

        const celda = document.createElement("td");
        celda.textContent = texto ?? "";

        return celda;
    }

    // ==========================================
    // ADMINISTRACIÓN: LISTAR USUARIOS
    // ==========================================

    async function cargarUsuariosAdmin(
        url = API_URL + "/admin/usuarios"
    ) {

        if (!tablaUsuariosAdmin) return;

        if (rolActual !== "ADMIN" || !usuarioActual) {
            return;
        }

        tablaUsuariosAdmin.replaceChildren();

        const filaCarga = document.createElement("tr");
        const celdaCarga = document.createElement("td");

        celdaCarga.colSpan = 6;
        celdaCarga.textContent = "Cargando usuarios...";

        filaCarga.appendChild(celdaCarga);
        tablaUsuariosAdmin.appendChild(filaCarga);

        try {

            const usuarios = await solicitudAdmin(url);

            tablaUsuariosAdmin.replaceChildren();

            if (!Array.isArray(usuarios) || usuarios.length === 0) {

                const fila = document.createElement("tr");
                const celda = document.createElement("td");

                celda.colSpan = 6;
                celda.textContent = "No se encontraron usuarios.";

                fila.appendChild(celda);
                tablaUsuariosAdmin.appendChild(fila);

                return;
            }

            usuarios.forEach(function (usuario) {

                const fila = document.createElement("tr");

                fila.appendChild(crearCelda(usuario.id));
                fila.appendChild(crearCelda(usuario.usuario));
                fila.appendChild(crearCelda(usuario.correo || "No registrado"));
                fila.appendChild(crearCelda(usuario.rol));

                fila.appendChild(
                    crearCelda(usuario.activo ? "Activo" : "Desactivado")
                );

                const celdaAcciones = document.createElement("td");
                const botonAccion = document.createElement("button");

                botonAccion.type = "button";

                const esMiCuenta =
                    usuario.usuario === usuarioActual;

                const esAdministrador =
                    String(usuario.rol).toUpperCase() === "ADMIN";

                if (usuario.activo) {

                    botonAccion.textContent = "Desactivar";

                    botonAccion.disabled =
                        esMiCuenta || esAdministrador;

                    botonAccion.addEventListener("click", function () {
                        cambiarEstadoUsuario(
                            usuario.id,
                            "desactivar",
                            usuario.usuario
                        );
                    });

                    if (esMiCuenta) {
                        botonAccion.title =
                            "No puedes desactivar tu propia cuenta.";
                    } else if (esAdministrador) {
                        botonAccion.title =
                            "Las cuentas administradoras están protegidas.";
                    }

                } else {

                    botonAccion.textContent = "Activar";

                    botonAccion.addEventListener("click", function () {
                        cambiarEstadoUsuario(
                            usuario.id,
                            "activar",
                            usuario.usuario
                        );
                    });

                }

                celdaAcciones.appendChild(botonAccion);
                fila.appendChild(celdaAcciones);

                tablaUsuariosAdmin.appendChild(fila);

            });

        } catch (error) {

            console.error("Error al cargar usuarios:", error);

            tablaUsuariosAdmin.replaceChildren();

            const fila = document.createElement("tr");
            const celda = document.createElement("td");

            celda.colSpan = 6;
            celda.textContent =
                "No fue posible cargar los usuarios.";

            fila.appendChild(celda);
            tablaUsuariosAdmin.appendChild(fila);

            mostrarMensajeAdmin(error.message, "error");

        }
    }

    // ==========================================
    // ADMINISTRACIÓN: ACTIVAR O DESACTIVAR
    // ==========================================

    async function cambiarEstadoUsuario(id, accion, nombreUsuario) {

        if (rolActual !== "ADMIN" || !usuarioActual) {
            mostrarMensajeAdmin(
                "No tienes permisos para realizar esta acción.",
                "error"
            );
            return;
        }

        const confirmacion = accion === "desactivar"
            ? "¿Deseas desactivar la cuenta de " + nombreUsuario + "?"
            : "¿Deseas reactivar la cuenta de " + nombreUsuario + "?";

        if (!window.confirm(confirmacion)) {
            return;
        }

        try {

            const resultado = await solicitudAdmin(
                API_URL + "/admin/usuarios/" + id + "/" + accion,
                {
                    method: "PUT"
                }
            );

            mostrarMensajeAdmin(
                resultado.mensaje || "Operación realizada correctamente.",
                "success"
            );

            await Promise.all([
                cargarEstadisticasAdmin(),
                cargarUsuariosAdmin()
            ]);

        } catch (error) {

            mostrarMensajeAdmin(error.message, "error");

        }
    }

    // ==========================================
    // ADMINISTRACIÓN: BUSCAR USUARIOS
    // ==========================================

    if (formularioBuscarUsuarios) {

        formularioBuscarUsuarios.addEventListener(
            "submit",
            async function (evento) {

                evento.preventDefault();

                if (rolActual !== "ADMIN" || !usuarioActual) {
                    return;
                }

                const termino = buscarUsuarioAdmin.value.trim();

                if (!termino) {

                    mostrarMensaje(
                        mensajeBusquedaAdmin,
                        "Escribe un usuario o correo para buscar.",
                        "error"
                    );

                    return;
                }

                limpiarMensaje(mensajeBusquedaAdmin);

                await cargarUsuariosAdmin(
                    API_URL + "/admin/usuarios/buscar?termino=" +
                    encodeURIComponent(termino)
                );

            }
        );

    }

    // ==========================================
    // ADMINISTRACIÓN: MOSTRAR TODOS
    // ==========================================

    if (btnMostrarTodosUsuarios) {

        btnMostrarTodosUsuarios.addEventListener(
            "click",
            async function () {

                if (rolActual !== "ADMIN" || !usuarioActual) {
                    return;
                }

                if (buscarUsuarioAdmin) {
                    buscarUsuarioAdmin.value = "";
                }

                limpiarMensaje(mensajeBusquedaAdmin);

                await cargarUsuariosAdmin();

            }
        );

    }

    // ==========================================
    // ADMINISTRACIÓN: CARGAR PANEL
    // ==========================================

    async function mostrarPanelAdministracion() {

        if (rolActual !== "ADMIN" || !usuarioActual) {
            return;
        }

        limpiarMensaje(mensajeBusquedaAdmin);
        limpiarMensaje(mensajeAdministracion);

        if (buscarUsuarioAdmin) {
            buscarUsuarioAdmin.value = "";
        }

        await Promise.all([
            cargarEstadisticasAdmin(),
            cargarUsuariosAdmin()
        ]);
    }

    // ==========================================
    // NAVEGACIÓN ENTRE SECCIONES
    // ==========================================

    function actualizarAccesoAdministracion() {
        if (botonAdministracion) {
            botonAdministracion.hidden =
                !usuarioActual || rolActual !== "ADMIN";
        }
    }

    function mostrarSeccion(id) {

        const seccionesPrivadas = [
            "registro",
            "historial",
            "actividades",
            "recursos",
            "recordatorios",
            "perfil",
            "ajustes"
        ];

        if (seccionesPrivadas.includes(id) && !usuarioActual) {
            alert("Debes iniciar sesión para acceder a esta sección.");
            id = "inicio";
        }

        if (id === "administracion" &&
            (!usuarioActual || rolActual !== "ADMIN")) {
            alert("No tienes permisos para acceder a esta sección.");
            id = "inicio";
        }

        secciones.forEach(function (seccion) {
            seccion.classList.toggle("hidden", seccion.id !== id);
        });

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });

        if (id === "historial" && usuarioActual) {
            mostrarHistorial();
        }

        if (id === "perfil" && usuarioActual) {
            mostrarPerfil();
        }

        if (id === "recordatorios" && usuarioActual) {
            cargarRecordatorio();
        }

        if (id === "ajustes") {
            actualizarEstadoNotificaciones();
        }

        if (id === "administracion" && usuarioActual && rolActual === "ADMIN") {
            mostrarPanelAdministracion();
        }
    }

    botonesNavegacion.forEach(function (boton) {
        boton.addEventListener("click", function () {
            const seccion = boton.dataset.seccion;
            mostrarSeccion(seccion);
        });
    });

    // ==========================================
    // BOTÓN RECUPERAR CONTRASEÑA
    // ==========================================

    if (btnRecuperarContrasena) {
        btnRecuperarContrasena.addEventListener("click", function () {
            mostrarSeccion("recuperarContrasena");
        });
    }

    // ==========================================
    // RECUPERAR CONTRASEÑA
    // ==========================================

    if (formularioRecuperacion) {

        formularioRecuperacion.addEventListener("submit", async function (event) {

            event.preventDefault();

            if (!correoRecuperacion || !mensajeRecuperacion) {
                return;
            }

            mensajeRecuperacion.className = "message";
            mensajeRecuperacion.style.display = "block";
            mensajeRecuperacion.textContent = "Enviando solicitud...";

            try {

                await enviarSolicitud(
                    `${API_URL}/auth/recuperar`,
                    {
                        correo: correoRecuperacion.value.trim()
                    }
                );

                mensajeRecuperacion.className = "message success";
                mensajeRecuperacion.textContent =
                    "Si el correo está registrado, recibirás instrucciones para recuperar tu contraseña.";

                formularioRecuperacion.reset();

            } catch (error) {

                mensajeRecuperacion.className = "message error";
                mensajeRecuperacion.textContent =
                    "No fue posible procesar la solicitud. Inténtalo más tarde.";

            }

        });

    }

    // ==========================================
    // RESTABLECER CONTRASEÑA
    // ==========================================

    if (formularioNuevaContrasena) {

        formularioNuevaContrasena.addEventListener("submit", async function (event) {

            event.preventDefault();

            const campoContrasena =
                document.getElementById("contrasenaNueva");

            const campoConfirmacion =
                document.getElementById("confirmarContrasena");

            const mensajeNueva =
                document.getElementById("mensajeNuevaContrasena");

            if (!campoContrasena || !campoConfirmacion || !mensajeNueva) {
                return;
            }

            const contrasena = campoContrasena.value;
            const confirmar = campoConfirmacion.value;

            mensajeNueva.className = "message";
            mensajeNueva.style.display = "block";

            if (contrasena !== confirmar) {
                mensajeNueva.className = "message error";
                mensajeNueva.textContent = "Las contraseñas no coinciden.";
                return;
            }

            if (contrasena.length < 8 || contrasena.length > 72) {
                mensajeNueva.className = "message error";
                mensajeNueva.textContent =
                    "La contraseña debe tener entre 8 y 72 caracteres.";
                return;
            }

            if (!tokenRecuperacion) {
                mensajeNueva.className = "message error";
                mensajeNueva.textContent =
                    "El enlace de recuperación no es válido o ya no está disponible.";
                return;
            }

            mensajeNueva.textContent = "Actualizando contraseña...";

            try {

                const resultado = await enviarSolicitud(
                    `${API_URL}/auth/restablecer`,
                    {
                        token: tokenRecuperacion,
                        contrasena: contrasena
                    }
                );

                mensajeNueva.className = "message success";
                mensajeNueva.textContent =
                    resultado.mensaje || "Tu contraseña se actualizó correctamente.";

                formularioNuevaContrasena.reset();

                window.history.replaceState(
                    {},
                    document.title,
                    window.location.pathname
                );

            } catch (error) {

                mensajeNueva.className = "message error";
                mensajeNueva.textContent =
                    error.message && error.message.includes("Failed to fetch")
                        ? "No se pudo conectar con el servidor. Inténtalo nuevamente."
                        : (error.message || "No fue posible actualizar la contraseña. El enlace puede haber expirado.");
            }

        });

    }

    // ==========================================
    // CREAR CUENTA
    // ==========================================

    if (formularioCuenta) {

        formularioCuenta.addEventListener("submit", async function (evento) {

            evento.preventDefault();
            limpiarMensaje(mensajeCuenta);

            const usuario = usuarioRegistro.value.trim();
            const contrasena = contrasenaRegistro.value;
            const correo = document.getElementById("correoRegistro").value.trim();

            if (!usuario || !correo || !contrasena) {
                mostrarMensaje(
                    mensajeCuenta,
                    "Completa el usuario, el correo y la contraseña.",
                    "error"
                );
                return;
            }

            if (contrasena.length < 8 || contrasena.length > 72) {
                mostrarMensaje(
                    mensajeCuenta,
                    "La contraseña debe tener entre 8 y 72 caracteres.",
                    "error"
                );
                return;
            }

            try {

                const resultado = await enviarSolicitud(
                    API_URL + "/auth/registro",
                    {
                        usuario: usuario,
                        correo: correo,
                        contrasena: contrasena
                    }
                );

                mostrarMensaje(
                    mensajeCuenta,
                    resultado.mensaje || "Cuenta creada correctamente.",
                    "success"
                );

                formularioCuenta.reset();

            } catch (error) {

                mostrarMensaje(
                    mensajeCuenta,
                    error.message.includes("Failed to fetch")
                        ? "No se pudo conectar con el servidor. Inténtalo nuevamente."
                        : error.message,
                    "error"
                );

            }

        });

    }

    // ==========================================
    // INICIAR SESIÓN
    // ==========================================

    if (formularioSesion) {

        formularioSesion.addEventListener("submit", async function (evento) {

            evento.preventDefault();
            limpiarMensaje(mensajeSesion);

            const usuario = usuarioSesion.value.trim();
            const contrasena = contrasenaSesion.value;

            if (!usuario || !contrasena) {
                mostrarMensaje(
                    mensajeSesion,
                    "Ingresa tu usuario y contraseña.",
                    "error"
                );
                return;
            }

            try {

                const resultado = await enviarSolicitud(
                    API_URL + "/auth/login",
                    {
                        usuario: usuario,
                        contrasena: contrasena
                    }
                );

                usuarioActual = resultado.usuario || usuario;
                rolActual = (resultado.rol || "USUARIO").toUpperCase();

                actualizarAccesoAdministracion();

                ultimoPingServidor = Date.now();
                iniciarControlInactividad();

                if (botonCerrarSesion) {
                    botonCerrarSesion.hidden = false;
                }

                mostrarMensaje(
                    mensajeSesion,
                    resultado.mensaje || "Inicio de sesión correcto.",
                    "success"
                );

                formularioSesion.reset();

                mostrarPerfil();
                cargarRecordatorio();

                mostrarSeccion("registro");

            } catch (error) {

                mostrarMensaje(
                    mensajeSesion,
                    error.message.includes("Failed to fetch")
                        ? "No se pudo conectar con el servidor. Inténtalo nuevamente."
                        : error.message,
                    "error"
                );

            }

        });

    }

    // ==========================================
    // CERRAR SESIÓN
    // ==========================================

    if (botonCerrarSesion) {

        botonCerrarSesion.addEventListener("click", function () {

            finalizarSesion(
                "Sesión cerrada correctamente.",
                true
            );

        });

    }

    // ==========================================
    // SELECCIÓN DE EMOCIONES
    // ==========================================

    botonesEmociones.forEach(function (boton) {

        boton.addEventListener("click", function () {

            botonesEmociones.forEach(function (otroBoton) {
                otroBoton.classList.remove("selected");
            });

            boton.classList.add("selected");

            emocionSeleccionada = boton.dataset.emocion;

            limpiarMensaje(mensaje);

        });

    });

    // ==========================================
    // FECHA ACTUAL
    // ==========================================

    function obtenerFechaActual() {

        const hoy = new Date();

        const anio = hoy.getFullYear();
        const mes = String(hoy.getMonth() + 1).padStart(2, "0");
        const dia = String(hoy.getDate()).padStart(2, "0");

        return anio + "-" + mes + "-" + dia;
    }

    // ==========================================
    // CONTADOR DE CARACTERES
    // ==========================================

    if (comentario && contador) {

        comentario.addEventListener("input", function () {
            contador.textContent = comentario.value.length + "/250";
        });

    }

    // ==========================================
    // GUARDAR REGISTRO EMOCIONAL
    // ==========================================

    if (formularioRegistro) {

        formularioRegistro.addEventListener("submit", async function (evento) {

            evento.preventDefault();
            limpiarMensaje(mensaje);

            if (!usuarioActual) {

                mostrarMensaje(
                    mensaje,
                    "Para guardar un registro, primero inicia sesión.",
                    "error"
                );

                mostrarSeccion("iniciarSesion");
                return;
            }

            const textoComentario = comentario.value.trim();

            const errorValidacion = validarRegistro(
                emocionSeleccionada,
                textoComentario
            );

            if (errorValidacion) {

                mostrarMensaje(
                    mensaje,
                    errorValidacion,
                    "error"
                );

                return;
            }

            try {

                const respuesta = await fetch(API_URL + "/registros", {

                    method: "POST",
                    credentials: "include",

                    headers: {
                        "Content-Type": "application/json"
                    },

                    body: JSON.stringify({

                        nombreUsuario: usuarioActual,
                        fecha: obtenerFechaActual(),
                        estadoAnimo: emocionSeleccionada,
                        comentario: textoComentario

                    })

                });

                let resultado = {};

                try {
                    resultado = await respuesta.json();
                } catch (error) {
                    resultado = {};
                }

                if (!respuesta.ok) {
                    throw new Error(
                        resultado.mensaje || "No se pudo guardar el registro."
                    );
                }

                mostrarMensaje(
                    mensaje,
                    "¡Tu registro emocional se guardó en el servidor!",
                    "success"
                );

                formularioRegistro.reset();
                emocionSeleccionada = "";

                botonesEmociones.forEach(function (boton) {
                    boton.classList.remove("selected");
                });

                if (contador) {
                    contador.textContent = "0/250";
                }

                await mostrarHistorial();

            } catch (error) {

                mostrarMensaje(
                    mensaje,
                    error.message.includes("Failed to fetch")
                        ? "No se pudo conectar con el servidor. Inténtalo nuevamente."
                        : error.message,
                    "error"
                );

            }

        });

    }

    // ==========================================
    // CONSULTAR HISTORIAL EMOCIONAL
    // ==========================================

    async function mostrarHistorial() {

        if (!historial) return;

        historial.replaceChildren();

        if (!usuarioActual) {

            const texto = document.createElement("p");
            texto.textContent =
                "Inicia sesión para consultar tu historial.";

            historial.appendChild(texto);
            return;
        }

        try {

            const respuesta = await fetch(
                API_URL + "/registros/" + encodeURIComponent(usuarioActual),
                {
                    credentials: "include"
                }
            );

            if (!respuesta.ok) {
                throw new Error("No fue posible consultar el historial.");
            }

            const registros = await respuesta.json();

            if (!Array.isArray(registros) || registros.length === 0) {

                const texto = document.createElement("p");
                texto.textContent =
                    "Todavía no tienes registros emocionales.";

                historial.appendChild(texto);
                return;
            }

            registros.forEach(function (registro) {

                const tarjeta = document.createElement("article");
                tarjeta.className = "record";

                const fecha = document.createElement("p");
                fecha.textContent = "Fecha: " + registro.fecha;

                const emocion = document.createElement("p");
                emocion.textContent =
                    "Estado de ánimo: " + registro.estadoAnimo;

                const detalle = document.createElement("p");
                detalle.textContent = registro.comentario || "";

                tarjeta.append(fecha, emocion, detalle);
                historial.appendChild(tarjeta);

            });

        } catch (error) {

            const texto = document.createElement("p");

            texto.textContent =
                "No se pudo cargar el historial. Comprueba que el servidor esté funcionando.";

            historial.appendChild(texto);

        }

    }

    // ==========================================
    // DESCARGAR REPORTE DE HISTORIAL EN PDF
    // ==========================================

    const btnDescargarPDF =
        document.getElementById("btnDescargarPDF");

    const mensajePDF =
        document.getElementById("mensajePDF");

    if (btnDescargarPDF) {

        btnDescargarPDF.addEventListener("click", async function () {

            if (!usuarioActual) {
                if (mensajePDF) {
                    mensajePDF.textContent =
                        "Debes iniciar sesión para descargar tu reporte.";
                }
                return;
            }

            if (!window.jspdf || !window.jspdf.jsPDF) {
                if (mensajePDF) {
                    mensajePDF.textContent =
                        "No se pudo cargar la herramienta para generar el PDF.";
                }
                return;
            }

            btnDescargarPDF.disabled = true;

            if (mensajePDF) {
                mensajePDF.textContent = "Generando tu reporte...";
            }

            try {

                const respuesta = await fetch(
                    API_URL + "/registros/" + encodeURIComponent(usuarioActual),
                    {
                        credentials: "include"
                    }
                );

                if (!respuesta.ok) {
                    throw new Error("No se pudieron consultar los registros.");
                }

                const registros = await respuesta.json();

                if (!Array.isArray(registros) || registros.length === 0) {
                    if (mensajePDF) {
                        mensajePDF.textContent =
                            "No tienes registros emocionales para generar el reporte.";
                    }
                    return;
                }

                const { jsPDF } = window.jspdf;
                const pdf = new jsPDF();

                let posicionY = 20;

                pdf.setFont("helvetica", "bold");
                pdf.setFontSize(18);
                pdf.text("Take Care Of Your Mind Health", 15, posicionY);

                posicionY += 10;

                pdf.setFontSize(14);
                pdf.text("Reporte de historial emocional", 15, posicionY);

                posicionY += 10;

                pdf.setFont("helvetica", "normal");
                pdf.setFontSize(10);

                pdf.text("Usuario: " + usuarioActual, 15, posicionY);
                posicionY += 7;

                pdf.text(
                    "Fecha de generación: " +
                    new Date().toLocaleDateString("es-CO"),
                    15,
                    posicionY
                );

                posicionY += 12;

                function agregarTexto(texto, negrita = false) {

                    pdf.setFont(
                        "helvetica",
                        negrita ? "bold" : "normal"
                    );

                    const lineas = pdf.splitTextToSize(
                        String(texto),
                        180
                    );

                    if (posicionY + lineas.length * 6 > 280) {
                        pdf.addPage();
                        posicionY = 20;
                    }

                    pdf.text(lineas, 15, posicionY);
                    posicionY += lineas.length * 6;
                }

                registros.forEach(function (registro, indice) {

                    agregarTexto("Registro " + (indice + 1), true);

                    agregarTexto("Fecha: " + (registro.fecha || "No disponible"));

                    agregarTexto(
                        "Estado de ánimo: " +
                        (registro.estadoAnimo || "No disponible")
                    );

                    agregarTexto(
                        "Comentario: " +
                        (registro.comentario || "Sin comentario")
                    );

                    posicionY += 6;

                    if (posicionY > 275 && indice < registros.length - 1) {
                        pdf.addPage();
                        posicionY = 20;
                    }

                });

                const nombreArchivo =
                    usuarioActual.replace(/[^a-zA-Z0-9_-]/g, "_");

                pdf.save("reporte-emocional-" + nombreArchivo + ".pdf");

                if (mensajePDF) {
                    mensajePDF.textContent =
                        "Tu reporte PDF se ha generado correctamente.";
                }

            } catch (error) {

                console.error("Error al generar el PDF:", error);

                if (mensajePDF) {
                    mensajePDF.textContent =
                        "No fue posible generar el reporte. Inténtalo nuevamente.";
                }

            } finally {

                btnDescargarPDF.disabled = false;

            }

        });

    }

    // ==========================================
    // ACTIVIDAD DE RESPIRACIÓN
    // ==========================================

    const btnIniciarRespiracion =
        document.getElementById("btnIniciarRespiracion");

    const btnDetenerRespiracion =
        document.getElementById("btnDetenerRespiracion");

    const instruccionRespiracion =
        document.getElementById("instruccionRespiracion");

    const tiempoFase =
        document.getElementById("tiempoFase");

    const tiempoRestante =
        document.getElementById("tiempoRestante");

    const circuloRespiracion =
        document.getElementById("circuloRespiracion");

    const mensajeRespiracion =
        document.getElementById("mensajeRespiracion");

    let temporizadorRespiracion = null;
    let tiempoTotalRespiracion = 60;
    let segundoFase = 0;
    let faseRespiracion = "inhalar";

    function detenerRespiracion(texto) {

        if (temporizadorRespiracion !== null) {
            clearInterval(temporizadorRespiracion);
            temporizadorRespiracion = null;
        }

        if (btnIniciarRespiracion) {
            btnIniciarRespiracion.disabled = false;
        }

        if (instruccionRespiracion) {
            instruccionRespiracion.textContent = "¿Empezamos?";
        }

        if (tiempoFase) {
            tiempoFase.textContent =
                "Cuando quieras, puedes volver a intentarlo.";
        }

        if (circuloRespiracion) {
            circuloRespiracion.classList.remove("respirando");
        }

        if (mensajeRespiracion) {
            mensajeRespiracion.textContent = texto;
        }

    }

    function actualizarFaseRespiracion() {

        if (faseRespiracion === "inhalar") {

            instruccionRespiracion.textContent = "Inhala suavemente";

            tiempoFase.textContent =
                "Inspira durante 4 segundos, sin forzar.";

            circuloRespiracion.classList.add("respirando");

        } else {

            instruccionRespiracion.textContent = "Exhala suavemente";

            tiempoFase.textContent =
                "Suelta el aire durante 4 segundos.";

            circuloRespiracion.classList.remove("respirando");

        }

    }

    if (
        btnIniciarRespiracion &&
        btnDetenerRespiracion &&
        instruccionRespiracion &&
        tiempoFase &&
        tiempoRestante &&
        circuloRespiracion &&
        mensajeRespiracion
    ) {

        btnIniciarRespiracion.addEventListener("click", function () {

            if (temporizadorRespiracion !== null) return;

            tiempoTotalRespiracion = 60;
            segundoFase = 0;
            faseRespiracion = "inhalar";

            tiempoRestante.textContent = tiempoTotalRespiracion;
            mensajeRespiracion.textContent = "";

            btnIniciarRespiracion.disabled = true;

            actualizarFaseRespiracion();

            temporizadorRespiracion = setInterval(function () {

                tiempoTotalRespiracion--;
                segundoFase++;

                tiempoRestante.textContent = tiempoTotalRespiracion;

                if (segundoFase >= 4) {

                    segundoFase = 0;

                    faseRespiracion =
                        faseRespiracion === "inhalar"
                            ? "exhalar"
                            : "inhalar";

                    actualizarFaseRespiracion();

                }

                if (tiempoTotalRespiracion <= 0) {

                    detenerRespiracion(
                        "¡Actividad finalizada! Tómate un momento para notar cómo te sientes."
                    );

                    tiempoRestante.textContent = "0";

                    instruccionRespiracion.textContent = "¡Muy bien!";

                    tiempoFase.textContent =
                        "Has completado el minuto de respiración.";

                }

            }, 1000);

        });

        btnDetenerRespiracion.addEventListener("click", function () {

            detenerRespiracion(
                "Actividad detenida. Puedes retomarla cuando quieras."
            );

            tiempoTotalRespiracion = 60;
            tiempoRestante.textContent = "60";

        });

    }

    // ==========================================
    // GUARDAR Y CONSULTAR REFLEXIONES
    // ==========================================

    const btnGuardarReflexion =
        document.getElementById("btnGuardarReflexion");

    const reflexionActividad =
        document.getElementById("reflexionActividad");

    const mensajeReflexion =
        document.getElementById("mensajeReflexion");

    const btnVerReflexiones =
        document.getElementById("btnVerReflexiones");

    const listaReflexiones =
        document.getElementById("listaReflexiones");

    const btnOcultarReflexiones =
        document.getElementById("btnOcultarReflexiones");

    if (btnOcultarReflexiones) {

        btnOcultarReflexiones.addEventListener("click", function () {

            if (listaReflexiones) {
                listaReflexiones.hidden = true;
            }

            btnOcultarReflexiones.hidden = true;

        });

    }

    if (btnVerReflexiones) {

        btnVerReflexiones.addEventListener("click", async function () {

            if (!usuarioActual) {

                listaReflexiones.textContent =
                    "Debes iniciar sesión para consultar tus reflexiones.";

                return;
            }

            listaReflexiones.hidden = false;
            btnOcultarReflexiones.hidden = false;
            btnVerReflexiones.disabled = true;

            listaReflexiones.textContent = "Cargando tus reflexiones...";

            try {

                const respuesta = await fetch(
                    API_URL + "/reflexiones/" + encodeURIComponent(usuarioActual),
                    {
                        credentials: "include"
                    }
                );

                if (!respuesta.ok) {
                    throw new Error(
                        "No se pudieron consultar las reflexiones."
                    );
                }

                const reflexiones = await respuesta.json();

                listaReflexiones.replaceChildren();

                if (!Array.isArray(reflexiones) || reflexiones.length === 0) {
                    listaReflexiones.textContent =
                        "Todavía no tienes reflexiones guardadas.";
                    return;
                }

                reflexiones.forEach(function (reflexion) {

                    const tarjeta = document.createElement("article");
                    tarjeta.className = "resource";

                    const titulo = document.createElement("h4");
                    titulo.textContent = "Mi reflexión";

                    const contenido = document.createElement("p");
                    contenido.textContent = reflexion.contenido;

                    const fecha = document.createElement("small");

                    fecha.textContent = reflexion.fecha
                        ? "Fecha: " + new Date(reflexion.fecha).toLocaleString()
                        : "Fecha no disponible";

                    tarjeta.append(titulo, contenido, fecha);
                    listaReflexiones.appendChild(tarjeta);

                });

            } catch (error) {

                console.error("Error al consultar reflexiones:", error);

                listaReflexiones.textContent =
                    "No se pudieron cargar las reflexiones. Verifica que el servidor esté funcionando.";

            } finally {

                btnVerReflexiones.disabled = false;

            }

        });

    }

    if (btnGuardarReflexion) {

        btnGuardarReflexion.addEventListener("click", async function () {

            if (!usuarioActual) {

                mensajeReflexion.textContent =
                    "Inicia sesión para guardar tu reflexión.";

                return;
            }

            const contenido = reflexionActividad.value.trim();

            if (!contenido) {

                mensajeReflexion.textContent =
                    "Escribe una reflexión antes de continuar.";

                return;
            }

            if (contenido.length > 250) {

                mensajeReflexion.textContent =
                    "La reflexión no puede superar los 250 caracteres.";

                return;
            }

            btnGuardarReflexion.disabled = true;
            mensajeReflexion.textContent = "Guardando reflexión...";

            try {

                const respuesta = await fetch(
                    API_URL + "/reflexiones",
                    {
                        method: "POST",
                        credentials: "include",

                        headers: {
                            "Content-Type": "application/json"
                        },

                        body: JSON.stringify({
                            nombreUsuario: usuarioActual,
                            contenido: contenido
                        })
                    }
                );

                let resultado = {};

                try {
                    resultado = await respuesta.json();
                } catch (error) {
                    resultado = {};
                }

                if (!respuesta.ok) {
                    throw new Error(
                        resultado.mensaje || "No se pudo guardar la reflexión."
                    );
                }

                mensajeReflexion.textContent =
                    "¡Tu reflexión se guardó correctamente! 💗";

                reflexionActividad.value = "";

            } catch (error) {

                console.error("Error al guardar la reflexión:", error);

                mensajeReflexion.textContent =
                    "No se pudo guardar. Verifica que el backend esté funcionando.";

            } finally {

                btnGuardarReflexion.disabled = false;

            }

        });

    }

    // ==========================================
    // MOMENTO DE TRANQUILIDAD
    // ==========================================

    const opcionesTranquilidad = document.querySelectorAll(
        'input[name="actividadTranquila"]'
    );

    const mensajeTranquilidad =
        document.getElementById("mensajeTranquilidad");

    opcionesTranquilidad.forEach(function (opcion) {

        opcion.addEventListener("change", function () {

            if (mensajeTranquilidad) {
                mensajeTranquilidad.textContent =
                    "Elegiste: " + opcion.value +
                    ". ¡Reserva unos minutos para disfrutarlo!";
            }

        });

    });

    // ==========================================
    // MI PERFIL
    // ==========================================

    const perfilUsuario =
        document.getElementById("perfilUsuario");

    const mensajePerfil =
        document.getElementById("mensajePerfil");

    function mostrarPerfil() {

        if (!perfilUsuario) return;

        if (usuarioActual) {

            perfilUsuario.value = usuarioActual;

            if (mensajePerfil) {
                mensajePerfil.textContent =
                    "Tu sesión está iniciada correctamente.";
            }

        } else {

            perfilUsuario.value = "";

            if (mensajePerfil) {
                mensajePerfil.textContent =
                    "Inicia sesión para consultar tu perfil.";
            }

        }

    }

    // ==========================================
    // RECORDATORIOS
    // ==========================================

    const horaRecordatorio =
        document.getElementById("horaRecordatorio");

    const activarRecordatorio =
        document.getElementById("activarRecordatorio");

    const btnGuardarRecordatorio =
        document.getElementById("btnGuardarRecordatorio");

    const mensajeRecordatorio =
        document.getElementById("mensajeRecordatorio");

    const CLAVE_RECORDATORIO = "takeCareRecordatorio_";

    function obtenerClaveRecordatorio() {
        return CLAVE_RECORDATORIO + usuarioActual;
    }

    function cargarRecordatorio() {

        if (!usuarioActual || !horaRecordatorio || !activarRecordatorio) {
            return;
        }

        const guardado = localStorage.getItem(
            obtenerClaveRecordatorio()
        );

        if (guardado) {

            try {

                const datos = JSON.parse(guardado);

                horaRecordatorio.value = datos.hora || "";
                activarRecordatorio.checked = datos.activo === true;

                mensajeRecordatorio.textContent = datos.activo
                    ? "Tu recordatorio está activado."
                    : "Tu recordatorio está desactivado.";

            } catch (error) {

                horaRecordatorio.value = "";
                activarRecordatorio.checked = false;

            }

        } else {

            horaRecordatorio.value = "";
            activarRecordatorio.checked = false;

            mensajeRecordatorio.textContent =
                "Todavía no has configurado un recordatorio.";

        }

    }

    if (btnGuardarRecordatorio) {

        btnGuardarRecordatorio.addEventListener("click", function () {

            if (!usuarioActual) {

                mensajeRecordatorio.textContent =
                    "Debes iniciar sesión para guardar un recordatorio.";

                return;
            }

            const hora = horaRecordatorio.value;

            if (!hora) {

                mensajeRecordatorio.textContent =
                    "Selecciona una hora para tu recordatorio.";

                return;
            }

            const datos = {
                hora: hora,
                activo: activarRecordatorio.checked
            };

            localStorage.setItem(
                obtenerClaveRecordatorio(),
                JSON.stringify(datos)
            );

            mensajeRecordatorio.textContent = datos.activo
                ? "¡Tu recordatorio quedó activado correctamente!"
                : "Tu recordatorio quedó guardado y desactivado.";

        });

    }

    // ==========================================
    // COMPROBAR RECORDATORIOS
    // ==========================================

    function comprobarRecordatorios() {

        if (!usuarioActual) return;

        const guardado = localStorage.getItem(
            obtenerClaveRecordatorio()
        );

        if (!guardado) return;

        try {

            const datos = JSON.parse(guardado);

            if (!datos.activo || !datos.hora) return;

            const ahora = new Date();

            const horaActual =
                String(ahora.getHours()).padStart(2, "0") +
                ":" +
                String(ahora.getMinutes()).padStart(2, "0");

            const fechaActual = obtenerFechaActual();

            const claveUltimoAviso =
                "takeCareUltimoAviso_" + usuarioActual;

            const ultimoAviso =
                localStorage.getItem(claveUltimoAviso);

            if (
                horaActual === datos.hora &&
                ultimoAviso !== fechaActual
            ) {

                localStorage.setItem(
                    claveUltimoAviso,
                    fechaActual
                );

                if (
                    "Notification" in window &&
                    Notification.permission === "granted"
                ) {

                    new Notification("Take Care Of Your Mind Health", {
                        body: "Tienes un recordatorio de Take Care. 💗"
                    });

                }

                if (mensajeRecordatorio) {
                    mensajeRecordatorio.textContent =
                        "¡Llegó la hora de tu recordatorio! 💗";
                }

            }

        } catch (error) {

            console.error(
                "No se pudo comprobar el recordatorio:",
                error
            );

        }

    }

    setInterval(comprobarRecordatorios, 15000);

    // ==========================================
    // AJUSTES Y NOTIFICACIONES
    // ==========================================

    const btnPermitirNotificaciones =
        document.getElementById("btnPermitirNotificaciones");

    const estadoNotificaciones =
        document.getElementById("estadoNotificaciones");

    function actualizarEstadoNotificaciones() {

        if (!estadoNotificaciones) return;

        if (!("Notification" in window)) {

            estadoNotificaciones.textContent =
                "Este navegador no permite utilizar notificaciones.";

            return;
        }

        if (Notification.permission === "granted") {

            estadoNotificaciones.textContent =
                "Las notificaciones están permitidas.";

        } else if (Notification.permission === "denied") {

            estadoNotificaciones.textContent =
                "Las notificaciones están bloqueadas. Puedes revisar los permisos del sitio en tu navegador.";

        } else {

            estadoNotificaciones.textContent =
                "Todavía no has concedido permiso para recibir notificaciones.";

        }

    }

    if (btnPermitirNotificaciones) {

        btnPermitirNotificaciones.addEventListener(
            "click",
            async function () {

                if (!("Notification" in window)) {

                    estadoNotificaciones.textContent =
                        "Tu navegador no admite notificaciones.";

                    return;
                }

                try {

                    const permiso =
                        await Notification.requestPermission();

                    actualizarEstadoNotificaciones();

                    if (permiso === "granted") {

                        estadoNotificaciones.textContent =
                            "¡Permiso concedido! Ya puedes recibir notificaciones.";

                    }

                } catch (error) {

                    estadoNotificaciones.textContent =
                        "No fue posible solicitar el permiso de notificaciones.";

                }

            }
        );

    }

    // ==========================================
    // INICIAR APLICACIÓN
    // ==========================================

    actualizarAccesoAdministracion();

    limpiarPanelAdministracion();

    if (tokenRecuperacion) {
        mostrarSeccion("nuevaContrasena");
    } else {
        mostrarSeccion("inicio");
    }

    actualizarEstadoNotificaciones();

});

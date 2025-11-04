document.addEventListener("DOMContentLoaded", async () => {
    const usuario = JSON.parse(localStorage.getItem("usuarioSesion"));
    const mensaje = document.getElementById("mensaje");

    if (!usuario || !usuario.correo || !usuario.celular) {
        mensaje.textContent = "No has iniciado sesión. Redirigiendo...";
        setTimeout(() => window.location.href = "InicioSesion.html", 2000);
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/usuario", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                correo: usuario.correo,
                celular: usuario.celular
            })
        });

        const data = await response.json();

        if (!response.ok || !data.usuario) {
            mensaje.textContent = data.mensaje || "No se pudo cargar la información.";
            return;
        }

        document.getElementById("nombre").textContent = data.usuario.nombre;
        document.getElementById("correo").textContent = data.usuario.correo;
        document.getElementById("cedula").textContent = data.usuario.cedula;
        document.getElementById("celular").textContent = data.usuario.celular;
        document.getElementById("ciudad").textContent = data.usuario.ciudad;
    } catch (error) {
        console.error(error);
        mensaje.textContent = "Error al conectar con el servidor.";
    }

    document.getElementById("cerrarSesion").addEventListener("click", () => {
        localStorage.removeItem("usuarioSesion");
        window.location.href = "InicioSesion.html";
    });
});

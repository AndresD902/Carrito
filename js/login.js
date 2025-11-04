document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("loginForm");
    const mensaje = document.getElementById("mensaje");

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const correo = document.getElementById("email").value.trim();
        const celular = document.getElementById("telefono").value.trim();

        if (!correo || !celular) {
            mensaje.textContent = "Por favor, completa todos los campos.";
            return;
        }

        try {
            const response = await fetch("http://localhost:3000/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ correo, celular })
            });

            const data = await response.json();

            if (!response.ok) {
                mensaje.textContent = data.mensaje || "Error al iniciar sesión.";
                return;
            }

            localStorage.setItem("usuarioSesion", JSON.stringify(data.usuario));

            // Espera y redirige
            setTimeout(() => {
                window.location.href = "Usuario.html";
            }, 100);

        } catch (error) {
            console.error("Error al conectar con el servidor:", error);
            mensaje.textContent = "No se pudo conectar con el servidor. Asegúrate de tener 'node server.js' activo.";
        }
    });
});

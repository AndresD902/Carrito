document.addEventListener("DOMContentLoaded", function () {
    const ciudades = [
        "Bogotá", "Medellín", "Cali", "Barranquilla", "Cartagena",
        "Cúcuta", "Bucaramanga", "Pereira", "Santa Marta", "Manizales",
        "Neiva", "Armenia", "Pasto", "Villavicencio", "Popayán",
        "Tunja", "Montería", "Ibagué"
    ];

    const ciudadSelect = document.getElementById("ciudad");
    ciudades.forEach(ciudad => {
        let option = document.createElement("option");
        option.value = ciudad;
        option.textContent = ciudad;
        ciudadSelect.appendChild(option);
    });

    document.getElementById("registroForm").addEventListener("submit", function (event) {
        event.preventDefault();

        const nombre = document.getElementById("nombre").value.trim();
        const cedula = document.getElementById("cedula").value.trim();
        const correo = document.getElementById("correo").value.trim();
        const celular = document.getElementById("celular").value.trim();
        const ciudad = ciudadSelect.value;

        if (!nombre || !cedula || !correo || !celular || !ciudad) {
            mostrarMensaje("Por favor, completa todos los campos.", "red");
            return;
        }

        if (!/^\d+$/.test(cedula)) {
            mostrarMensaje("La cédula solo debe contener números.", "red");
            return;
        }

        if (!/\S+@\S+\.\S+/.test(correo)) {
            mostrarMensaje("Correo inválido. Usa un formato correcto.", "red");
            return;
        }

        if (!/^\d{10}$/.test(celular)) {
            mostrarMensaje("El celular debe tener 10 dígitos.", "red");
            return;
        }

        // Enviar datos al servidor
        fetch('http://localhost:3000/api/registrar', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ nombre, cedula, correo, celular, ciudad })
        })
        .then(response => response.json())
        .then(data => {
            if (data.mensaje === "Usuario registrado exitosamente.") {
                mostrarMensaje(data.mensaje, "green");
                document.getElementById("registroForm").reset();
            } else {
                mostrarMensaje(data.mensaje, "red");
            }
        })
        .catch(error => {
            console.error("Error al registrar:", error);
            mostrarMensaje("Error al conectar con el servidor.", "red");
        });
    });
});

function mostrarMensaje(texto, color) {
    const mensaje = document.getElementById("mensaje");
    mensaje.textContent = texto;
    mensaje.style.color = color;
}


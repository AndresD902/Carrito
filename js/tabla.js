document.addEventListener("DOMContentLoaded", function() {
    const usuarios = [
        { nombre: "Juan Pérez",cedula: "123456789", correo: "juan@example.com", celular: "3001234567", ciudad: "Bogotá" },
        { nombre: "María Gómez",cedula: "987654321", correo: "maria@example.com", celular: "3107654321", ciudad: "Medellín" },
        { nombre: "Carlos Ramírez",cedula: "456789123", correo: "carlos@example.com", celular: "3209876543", ciudad: "Cali" }
    ];

    const tablaUsuarios = document.getElementById("tablaUsuarios");

    function cargarUsuarios() {
        tablaUsuarios.innerHTML = "";
        usuarios.forEach((usuario, index) => {
            let fila = document.createElement("tr");
            fila.innerHTML = `
                <td>${usuario.nombre}</td>
                <td>${usuario.cedula}</td>
                <td>${usuario.correo}</td>
                <td>${usuario.celular}</td>
                <td>${usuario.ciudad}</td>
                <td><button onclick="eliminarUsuario(${index})">Eliminar</button></td>
            `;
            tablaUsuarios.appendChild(fila);
        });
    }

    window.eliminarUsuario = function(index) {
        usuarios.splice(index, 1);
        cargarUsuarios();
    };

    cargarUsuarios();
});

// Filtrar usuarios en la tabla
function filtrarTabla() {
    let filtro = document.getElementById("busqueda").value.toLowerCase();
    let filas = document.querySelectorAll("#tablaUsuarios tr");

    filas.forEach(fila => {
        let texto = fila.textContent.toLowerCase();
        fila.style.display = texto.includes(filtro) ? "" : "none";
    });
}

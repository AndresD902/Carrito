// ==============================
// Cargar productos al iniciar
// ==============================
document.addEventListener("DOMContentLoaded", () => {
    cargarProductos();
});

async function cargarProductos() {
    try {
        const response = await fetch("http://localhost:3000/api/productos");
        const productos = await response.json();

        const tabla = document.getElementById("tablaProductos");
        tabla.innerHTML = "";

        productos.forEach(producto => {
            const fila = document.createElement("tr");
            fila.innerHTML = `
                <td>${producto.ID}</td>
                <td>${producto.Nombre}</td>
                <td>$${producto.Precio.toFixed(2)}</td>
                <td>${producto.Cantidad}</td>
                <td><button onclick="abrirEdicion(${producto.ID}, '${producto.Nombre}', ${producto.Precio}, ${producto.Cantidad})">Editar</button></td>
            `;
            tabla.appendChild(fila);
        });
    } catch (error) {
        console.error("Error al cargar productos:", error);
    }
}

// ==============================
// Modal de agregar producto
// ==============================

function cerrarModalAgregar() {
    document.getElementById("modalAgregar").style.display = "none";
}


function mostrarFormularioAgregar() {
    document.getElementById("modalAgregar").style.display = "block";

    fetch("http://localhost:3000/api/imagenes")
        .then(res => res.json())
        .then(imagenes => {
            const select = document.getElementById("nuevaImagenURL");
            select.innerHTML = "";

            imagenes.forEach(nombre => {
                const option = document.createElement("option");
                option.value = nombre; // Solo el nombre
                option.textContent = nombre;
                select.appendChild(option);
            });
        })
        .catch(error => {
            console.error("Error al cargar imágenes:", error);
        });
}

async function agregarProducto() {
    const nombre = document.getElementById("nuevoNombre").value.trim();
    const precio = parseFloat(document.getElementById("nuevoPrecio").value);
    const cantidad = parseInt(document.getElementById("nuevaCantidad").value);
    
    let imagenNombre = document.getElementById("nuevaImagenURL").value.trim();
    let imagenURL = `../img/${imagenNombre}`;

    if (!nombre || isNaN(precio) || isNaN(cantidad) || !imagenNombre) {
        alert("Por favor completa todos los campos.");
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/api/productos", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nombre, precio, cantidad, imagenURL })
        });

        const data = await response.json();
        alert(data.mensaje);

        cerrarModalAgregar();
        cargarProductos();

    } catch (error) {
        console.error("Error al agregar producto:", error);
        alert("Error al agregar producto.");
    }
}


// ==============================
// Modal de edición
// ==============================

function abrirEdicion(id, nombre, precio, cantidad) {
    document.getElementById("editID").value = id;
    document.getElementById("editNombre").value = nombre;
    document.getElementById("editPrecio").value = precio;
    document.getElementById("editCantidad").value = cantidad;
    document.getElementById("modalEdicion").style.display = "block";
}

function cerrarModalEdicion() {
    document.getElementById("modalEdicion").style.display = "none";
}

async function guardarEdicion() {
    const id = document.getElementById("editID").value;
    const nombre = document.getElementById("editNombre").value.trim();
    const precio = parseFloat(document.getElementById("editPrecio").value);
    const cantidad = parseInt(document.getElementById("editCantidad").value);

    if (!nombre || isNaN(precio) || isNaN(cantidad)) {
        alert("Por favor completa todos los campos correctamente.");
        return;
    }

    try {
        const response = await fetch(`http://localhost:3000/api/productos/${id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ nombre, precio, cantidad })
        });

        const data = await response.json();
        alert(data.mensaje);

        cerrarModalEdicion();
        cargarProductos();

    } catch (error) {
        console.error("Error al editar producto:", error);
        alert("Error al editar producto.");
    }
}

// ==============================
// Filtro de búsqueda
// ==============================

function filtrarTabla() {
    const filtro = document.getElementById("busqueda").value.toLowerCase();
    const filas = document.querySelectorAll("#tablaProductos tr");

    filas.forEach(fila => {
        const texto = fila.textContent.toLowerCase();
        fila.style.display = texto.includes(filtro) ? "" : "none";
    });
}


let carrito = JSON.parse(sessionStorage.getItem("carrito")) || []; // Cargamos el carrito desde sessionStorage

// Cuando un producto es agregado al carrito
document.querySelectorAll(".btn-agregar").forEach(btn => {
  btn.addEventListener("click", () => {
    const producto = btn.closest(".producto");
    const nombre = producto.querySelector("h2").textContent;
    const precioTexto = producto.querySelector("p").textContent;
    const precio = parseInt(precioTexto.replace(/\D/g, ""));
    const inputCantidad = producto.querySelector("input[type='number']");
    const cantidad = parseInt(inputCantidad.value);

    const existente = carrito.find(item => item.nombre === nombre);
    if (existente) {
      existente.cantidad += cantidad;
    } else {
      carrito.push({ nombre, precio, cantidad });
    }

    // Guardamos el carrito en sessionStorage
    sessionStorage.setItem("carrito", JSON.stringify(carrito));

    actualizarContador();
  });
});

function actualizarContador() {
  const total = carrito.reduce((sum, item) => sum + item.cantidad, 0);
  const contador = document.getElementById("contador-carrito");
  if (contador) contador.textContent = total;
}

function mostrarCarrito() {
  const modal = document.getElementById("modal-carrito");
  const contenido = document.getElementById("contenido-carrito");
  contenido.innerHTML = "";

  if (carrito.length === 0) {
    contenido.innerHTML = '<p class="carrito-vacio">El carrito está vacío.</p>';
  } else {
    carrito.forEach(item => {
      const div = document.createElement("div");
      div.innerHTML = `
        <strong>${item.nombre}</strong><br>
        Cantidad: ${item.cantidad}<br>
        Subtotal: $${item.precio * item.cantidad}<hr>
      `;
      contenido.appendChild(div);
    });
  }

  modal.style.display = "block";
}

function cerrarCarrito() {
  document.getElementById("modal-carrito").style.display = "none";
}

// Cierra el modal al hacer clic fuera del contenido
window.onclick = function (event) {
  const modal = document.getElementById("modal-carrito");
  if (event.target === modal) {
    cerrarCarrito();
  }
};

function IrFactura() {
  sessionStorage.setItem("carrito", JSON.stringify(carrito)); // Guardamos el carrito antes de ir a la factura
  window.location.href = "factura.html";
}

window.onload = actualizarContador;

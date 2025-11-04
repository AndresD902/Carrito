function CargarProductosDesdeCarrito() {
  const productos = JSON.parse(sessionStorage.getItem("carrito") || "[]");
  const tabla = document.getElementById("tabla-productos");

  tabla.innerHTML = ""; // Limpiar antes de cargar

  productos.forEach((producto, index) => {
    const fila = document.createElement("tr");

    fila.innerHTML = `
      <td>${producto.nombre}</td>
      <td><span class="precio">${producto.precio}</span></td>
      <td><input type="number" value="${producto.cantidad}" min="1" class="cantidad" data-index="${index}"></td>
      <td class="subtotal">0</td>
      <td><button class="eliminarBtn" data-index="${index}">Eliminar</button></td>
    `;

    tabla.appendChild(fila);
  });

  asignarEventos();
  actualizarTotales();
}

function actualizarTotales() {
  const filas = document.querySelectorAll("#tabla-productos tr");
  let subtotal = 0;

  const carrito = JSON.parse(sessionStorage.getItem("carrito") || "[]");

  filas.forEach(fila => {
    const index = parseInt(fila.querySelector(".cantidad").dataset.index);
    const precio = parseFloat(fila.querySelector(".precio").textContent);
    const cantidad = parseInt(fila.querySelector(".cantidad").value) || 0;

    const totalProducto = precio * cantidad;
    fila.querySelector(".subtotal").textContent = totalProducto.toFixed(2);
    subtotal += totalProducto;

    if (carrito[index]) carrito[index].cantidad = cantidad;
  });

  sessionStorage.setItem("carrito", JSON.stringify(carrito));

  const iva = subtotal * 0.19;
  const total = subtotal + iva;

  document.getElementById("subtotal").textContent = subtotal.toFixed(2);
  document.getElementById("iva").textContent = iva.toFixed(2);
  document.getElementById("total").textContent = total.toFixed(2);
}

function asignarEventos() {
  document.querySelectorAll(".cantidad").forEach(input => {
    input.addEventListener("input", actualizarTotales);
  });

  document.querySelectorAll(".eliminarBtn").forEach(btn => {
    btn.addEventListener("click", function () {
      const index = parseInt(this.dataset.index);
      const carrito = JSON.parse(sessionStorage.getItem("carrito") || "[]");
      carrito.splice(index, 1);
      sessionStorage.setItem("carrito", JSON.stringify(carrito));
      CargarProductosDesdeCarrito();
    });
  });
}

document.getElementById("pagarBtn").addEventListener("click", function () {
  const carrito = JSON.parse(sessionStorage.getItem("carrito") || "[]");
  const mensaje = document.getElementById("mensajePago");

  if (carrito.length === 0) {
    mensaje.innerText = "❌ No hay productos seleccionados.";
    mensaje.style.color = "red";
    return;
  }

  // Validar sesión activa
  const usuarioSesion = JSON.parse(localStorage.getItem("usuarioSesion"));
  if (!usuarioSesion || !usuarioSesion.correo || !usuarioSesion.celular) {
    mensaje.innerText = "❌ Debes iniciar sesión para registrar la factura.";
    mensaje.style.color = "red";
    return;
  }

  // Enviar datos al backend
  fetch("http://localhost:3000/api/factura", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      correo: usuarioSesion.correo,
      celular: usuarioSesion.celular,
      carrito: carrito
    })
  })
  .then(res => res.json())
  .then(data => {
    console.log("Factura registrada:", data);
  
    sessionStorage.removeItem("carrito");
  
    document.getElementById("tabla-productos").innerHTML = "";
    document.getElementById("subtotal").textContent = "0";
    document.getElementById("iva").textContent = "0";
    document.getElementById("total").textContent = "0";
  
    mensaje.innerText = `✅ Pago exitoso. Código de factura: #${data.facturaID}`;
    mensaje.style.color = "green";
  })
  .catch(err => {
    console.error("Error al guardar factura:", err);
    mensaje.innerText = "❌ Error al guardar la factura.";
    mensaje.style.color = "red";
  });
});


window.addEventListener("DOMContentLoaded", CargarProductosDesdeCarrito);

document.getElementById("descargarPDF").addEventListener("click", () => {
  const facturaElement = document.querySelector(".contenedor"); // Puedes ajustar el selector si es necesario
  const opt = {
    margin: 0.5,
    filename: `Factura_Liliana_${new Date().toISOString().slice(0,10)}.pdf`,
    image: { type: "jpeg", quality: 0.98 },
    html2canvas: { scale: 2 },
    jsPDF: { unit: "in", format: "letter", orientation: "portrait" }
  };

  html2pdf().set(opt).from(facturaElement).save();
});

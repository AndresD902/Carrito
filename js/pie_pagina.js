window.addEventListener("scroll", function() {
    let footer = document.querySelector("footer");
    let scrollTop = window.scrollY; // Cuánto ha bajado el usuario
    let windowHeight = window.innerHeight; // Altura visible del navegador
    let documentHeight = document.documentElement.scrollHeight; // Altura total de la página

    if (scrollTop + windowHeight >= documentHeight) {
        // Usuario llegó al final
        footer.classList.add("show");
    } else {
        // Aún no ha llegado al final
        footer.classList.remove("show");
    }
});
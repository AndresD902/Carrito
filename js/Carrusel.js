document.addEventListener('DOMContentLoaded', () => {
    const carrusel = document.querySelector('.carrusel-contenido');
    const items = document.querySelectorAll('.carrusel-item');
    const prevBtn = document.querySelector('.carrusel-prev');
    const nextBtn = document.querySelector('.carrusel-next');
    let index = 0;

    function showSlide(n) {
        if (n >= items.length) index = 0;
        if (n < 0) index = items.length - 1;
        carrusel.style.transform = `translateX(${-index * 100}%)`;
    }

    function nextSlide() {
        index++;
        showSlide(index);
    }

    function prevSlide() {
        index--;
        showSlide(index);
    }

    nextBtn.addEventListener('click', nextSlide);
    prevBtn.addEventListener('click', prevSlide);

    showSlide(index);
});





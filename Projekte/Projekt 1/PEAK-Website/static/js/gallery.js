document.addEventListener("DOMContentLoaded", () => {
	const carouselEl = document.getElementById("bootstrap-gallery-carousel");
	const carousel = new bootstrap.Carousel(carouselEl, {
		interval: 2000,
		wrap: false,
	});

	const slides = document.querySelectorAll(".carousel-item");
	slides.forEach((slide) => {
		lightGallery(slide, {
			plugins: [lgThumbnail],
			selector: ".lg-item",
		});
	});
});

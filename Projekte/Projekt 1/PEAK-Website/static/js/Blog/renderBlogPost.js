import { blogPostData } from "./blogContent.js";
import { blockquote } from "./blockquote.js";
import { text } from "./text.js";

function renderBlogPost(blogPostData) {
	// Nav
	const blogPostNavCurrent = document.getElementById("blog-post-nav-current");
	blogPostNavCurrent.innerHTML = blogPostData.shortTitle;

	// Blog Details
	const blogDetailsContainerMainImage = document.getElementById(
		"blog-details-container-main-img",
	);
	blogDetailsContainerMainImage.src =
		"static/img/blog/2025-05-28/playmobil_workers_002.jpeg";

	const blogDetailsTitel = document.getElementById("blog-details-titel");
	blogDetailsTitel.textContent = blogPostData.title;

	const blogDetailsAuthor = document.getElementById("blog-details-author");
	blogDetailsAuthor.textContent = blogPostData.author;

	const blogDetailsDate = document.getElementById("blog-details-date");
	const dateObj = new Date(blogPostData.date);

	blogDetailsDate.setAttribute("datetime", dateObj.toISOString().split("T")[0]);

	const options = { year: "numeric", month: "long", day: "numeric" };
	blogDetailsDate.textContent = dateObj.toLocaleDateString("en-US", options);

	// Blog Content
	const blogContent = document.getElementById("blog-content");

	for (const { type, content } of blogPostData.body) {
		if (type === "text") {
			const paragraphs = text(content);
			for (const p of paragraphs) {
				blogContent.appendChild(p);
			}
		}
		if (type === "blockquote") {
			const blogPostBlockquote = blockquote(content);
			blogContent.appendChild(blogPostBlockquote);
		}
	}

	// Photo gallery
	const photoTour = document.getElementById("photo-tour");

	if ("images" in blogPostData) {
		const carousel = document.getElementById("carousel");

		blogPostData.images.forEach((imgSrc, index) => {
			const photo = document.createElement("img");
			photo.src = imgSrc;

			if (index === 0) {
				const carouselActive = document.createElement("div");
				carouselActive.classList = "carousel-item active";
				carouselActive.appendChild(photo);
				carousel.appendChild(carouselActive);
			} else {
				const carouselNonActive = document.createElement("div");
				carouselNonActive.classList = "carousel-item";
				carouselNonActive.appendChild(photo);
				carousel.appendChild(carouselNonActive);
			}
		});
	} else {
		photoTour.style.display = "none";
	}

	// Video
	if ("video" in blogPostData) {
		const videoElement = document.getElementById("blog-video");
		const sourceElement = document.getElementById("video-source");
		console.log("Video-URL:", blogPostData.video);
		sourceElement.src = blogPostData.video;

		sourceElement.type = "video/mp4";
		videoElement.load();
	}

	// Author Details
	const authorDetailsImg = document.getElementById("author-details-img");
	authorDetailsImg.src = "";

	const authorName = document.getElementById("author-name");
	authorName.textContent = blogPostData.author;

	const authorDescription = document.getElementById("author-description");
	authorDescription.textContent = blogPostData.authorDescription;
}

document.addEventListener("DOMContentLoaded", () => {
	const blogIndex = localStorage.getItem("blogIndex") || "0";
	renderBlogPost(blogPostData[blogIndex]);
});

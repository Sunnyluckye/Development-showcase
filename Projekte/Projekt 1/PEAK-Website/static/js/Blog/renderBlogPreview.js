import { blogPostData } from "./blogContent.js";

const reversed = blogPostData.reverse();

function blogPreview(reversed, limit) {
	const postsToRender = limit ? reversed.slice(0, limit) : reversed;

	postsToRender.forEach((element) => {
		renderBlogPreview(element, limit);
	});
}

function renderBlogPreview(element, limit) {
	const blogPostPreview = document.getElementById("blog-posts");

	if (!blogPostPreview) {
		console.error("The element with ID 'blog-posts' was not found.");
		return;
	}

	const container = document.createElement("div");
	container.className = "col-lg-4 post";
	container.dataset.title = element.shortTitle;  // set the search titel for the blog

	const articleAbschnitt = document.createElement("article");

	const picDiv = document.createElement("div");
	picDiv.className = "post-img";

	// Dynamically set the image from previewPic
	const picture = document.createElement("img");
	picture.src = element.previewPic; // Use element.previewPic from the data
	picture.className = "img-fluid";

	const überschrift = document.createElement("p");
	überschrift.className = "post-category";
	überschrift.textContent = element.thema; // Use 'thema' from the data

	const linkContainer = document.createElement("h2");
	linkContainer.className = "title";

	// Use shortTitle or title from the data
	const link = document.createElement("a");
	link.href = "/blog-details";
	link.onclick = () => {
		localStorage.setItem("blogIndex", element.blogIndex); // Set the blogIndex dynamically
	};

	link.textContent = element.shortTitle; // Use 'shortTitle' from the data

	const blogPreviewMeta = document.createElement("div");
	blogPreviewMeta.className = "d-flex align-items-center";

	const metaItems = document.createElement("div");
	metaItems.className = "post-meta";

	const metaAutor = document.createElement("p");
	metaAutor.className = "post-author";
	metaAutor.textContent = element.author; // Use 'author' from the data

	const metaDatum = document.createElement("p");
	metaDatum.className = "post-date";
	metaDatum.textContent = element.date; // Use 'date' from the data

	blogPostPreview.appendChild(container);
	container.appendChild(articleAbschnitt);
	articleAbschnitt.appendChild(picDiv);
	picDiv.appendChild(picture);
	articleAbschnitt.appendChild(überschrift);
	articleAbschnitt.appendChild(linkContainer);
	linkContainer.appendChild(link);
	articleAbschnitt.appendChild(blogPreviewMeta);
	blogPreviewMeta.appendChild(metaItems);
	metaItems.appendChild(metaAutor);
	metaItems.appendChild(metaDatum);
}

document.addEventListener("DOMContentLoaded", () => {
	const blogIndex = localStorage.getItem("blogIndex") || "0";

	const currentPage = window.location.pathname;

	if (currentPage === "/") {
		blogPreview(reversed, 3);
	} else if (currentPage === "/blog") {
		blogPreview(reversed, 30);
	} else {
		console.error("Unknown page.");
	}
});

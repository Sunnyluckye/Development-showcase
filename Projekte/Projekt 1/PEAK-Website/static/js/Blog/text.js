export function text(textContent) {
	return textContent.map((textItem) => {
		const blogContentText = document.createElement("p");
		blogContentText.innerHTML = textItem;
		return blogContentText;
	});
}

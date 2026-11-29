export function blockquote(content) {
	const blogPostBlockquote = document.createElement("blockquote");

	const blogPostBlockquoteList = document.createElement("ul");
	blogPostBlockquote.appendChild(blogPostBlockquoteList);

	for (const contentElement of content) {
		const blogContentBlock = document.createElement("li");
		blogContentBlock.textContent = contentElement;
		blogPostBlockquoteList.appendChild(blogContentBlock);
	}
	return blogPostBlockquote;
}

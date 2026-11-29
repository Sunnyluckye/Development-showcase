const searchInput = document.getElementById('searchInput');
const blogPosts = document.getElementById('blog-posts');

searchInput.addEventListener('input', function() {
  const searchQuery = searchInput.value.toLowerCase();

  const posts = blogPosts.getElementsByClassName('post');
  
  Array.from(posts).forEach(post => {
    const title = post.getAttribute('data-title').toLowerCase();

    if (title.includes(searchQuery)) {
      post.style.display = 'block'; 
    } else {
      post.style.display = 'none'; 
    }
  });
});
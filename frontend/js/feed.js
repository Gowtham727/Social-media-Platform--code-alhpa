document.addEventListener('DOMContentLoaded', () => {
    const feedContainer = document.getElementById('feed-container');
    const postBtn = document.getElementById('btn-post');
    const postContent = document.getElementById('post-content');

    const currentUser = JSON.parse(localStorage.getItem('user'));

    async function loadFeed() {
        if (!feedContainer) return;
        try {
            const posts = await api.getFeed();
            feedContainer.innerHTML = '';
            posts.forEach(post => {
                feedContainer.appendChild(createPostElement(post));
            });
        } catch (err) {
            console.error(err);
        }
    }

    function createPostElement(post) {
        const div = document.createElement('div');
        div.className = 'post glass-container';
        div.innerHTML = `
            <div class="post-header">
                <a href="profile.html?id=${post.user_id}" class="post-author">${post.username}</a>
                <span class="post-date">${new Date(post.created_at).toLocaleString()}</span>
            </div>
            <div class="post-content">${post.content}</div>
            <div class="post-actions">
                <button class="action-btn" onclick="toggleLike(${post.id})">
                    ❤️ <span id="like-count-${post.id}">${post.like_count || 0}</span>
                </button>
                <button class="action-btn" onclick="toggleComments(${post.id})">💬 Comment</button>
            </div>
            <div class="comments-section" id="comments-${post.id}">
                <div id="comments-list-${post.id}"></div>
                <div style="display:flex; gap:8px; margin-top:8px;">
                    <input type="text" id="comment-input-${post.id}" placeholder="Write a comment..." style="margin-bottom:0;">
                    <button onclick="postComment(${post.id})">Send</button>
                </div>
            </div>
        `;
        return div;
    }

    if (postBtn) {
        postBtn.addEventListener('click', async () => {
            const content = postContent.value.trim();
            if (!content) return;
            try {
                await api.createPost(content);
                postContent.value = '';
                loadFeed();
            } catch (err) {
                alert(err.message);
            }
        });
    }

    window.toggleLike = async (postId) => {
        try {
            await api.likePost(postId);
            loadFeed(); // Reload feed to update like counts
        } catch (err) {
            alert(err.message);
        }
    };

    window.toggleComments = async (postId) => {
        const commentsSection = document.getElementById(`comments-${postId}`);
        if (commentsSection.style.display === 'block') {
            commentsSection.style.display = 'none';
        } else {
            commentsSection.style.display = 'block';
            await loadComments(postId);
        }
    };

    window.loadComments = async (postId) => {
        const list = document.getElementById(`comments-list-${postId}`);
        try {
            const comments = await api.getComments(postId);
            list.innerHTML = comments.map(c => `
                <div class="comment">
                    <span class="author">${c.username}</span> ${c.content}
                </div>
            `).join('');
        } catch (err) {
            console.error(err);
        }
    };

    window.postComment = async (postId) => {
        const input = document.getElementById(`comment-input-${postId}`);
        const content = input.value.trim();
        if (!content) return;
        try {
            await api.addComment(postId, content);
            input.value = '';
            await loadComments(postId);
        } catch (err) {
            alert(err.message);
        }
    };

    loadFeed();
});

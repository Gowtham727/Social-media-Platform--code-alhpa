document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    let userId = urlParams.get('id');
    const currentUser = JSON.parse(localStorage.getItem('user'));
    
    if (!userId && currentUser) {
        userId = currentUser.id;
    }

    if (!userId) {
        window.location.href = 'index.html';
        return;
    }

    const usernameEl = document.getElementById('profile-username');
    const bioEl = document.getElementById('profile-bio');
    const followersEl = document.getElementById('profile-followers');
    const followingEl = document.getElementById('profile-following');
    const followBtn = document.getElementById('btn-follow');
    const postsContainer = document.getElementById('profile-posts-container');

    async function loadProfile() {
        try {
            const data = await api.getProfile(userId);
            const user = data.user;
            
            usernameEl.textContent = user.username;
            bioEl.textContent = user.bio || 'No bio yet.';
            followersEl.textContent = data.followers;
            followingEl.textContent = data.following;

            if (currentUser && currentUser.id !== user.id) {
                followBtn.style.display = 'inline-block';
                followBtn.onclick = async () => {
                    try {
                        await api.followUser(user.id);
                        loadProfile();
                    } catch (err) {
                        alert(err.message);
                    }
                };
            }

            postsContainer.innerHTML = data.posts.length ? '' : '<p style="color: var(--text-secondary); text-align:center;">No posts yet.</p>';
            
            data.posts.forEach(post => {
                postsContainer.appendChild(createPostElement(post, user.username));
            });

        } catch (err) {
            console.error(err);
            usernameEl.textContent = 'User not found';
        }
    }

    function createPostElement(post, authorName) {
        const div = document.createElement('div');
        div.className = 'post glass-container';
        div.innerHTML = `
            <div class="post-header">
                <span class="post-author">${authorName}</span>
                <span class="post-date">${new Date(post.created_at).toLocaleString()}</span>
            </div>
            <div class="post-content">${post.content}</div>
        `;
        return div;
    }

    loadProfile();
});

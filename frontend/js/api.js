const API_BASE_URL = 'http://localhost:3000/api';

const api = {
    request: async (endpoint, method = 'GET', body = null) => {
        const token = localStorage.getItem('token');
        const headers = {
            'Content-Type': 'application/json',
        };
        
        if (token) {
            headers['Authorization'] = `Bearer ${token}`;
        }

        const config = {
            method,
            headers,
        };

        if (body) {
            config.body = JSON.stringify(body);
        }

        const response = await fetch(`${API_BASE_URL}${endpoint}`, config);
        const data = await response.json();
        
        if (!response.ok) {
            throw new Error(data.msg || 'API Error');
        }
        
        return data;
    },

    login: (email, password) => api.request('/auth/login', 'POST', { email, password }),
    register: (username, email, password) => api.request('/auth/register', 'POST', { username, email, password }),
    
    getFeed: () => api.request('/posts'),
    createPost: (content) => api.request('/posts', 'POST', { content }),
    likePost: (id) => api.request(`/posts/${id}/like`, 'POST'),
    
    getComments: (id) => api.request(`/posts/${id}/comments`),
    addComment: (id, content) => api.request(`/posts/${id}/comments`, 'POST', { content }),

    getProfile: (id) => api.request(`/users/${id}`),
    followUser: (id) => api.request(`/users/${id}/follow`, 'POST'),
};

function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token && !window.location.pathname.includes('login.html') && !window.location.pathname.includes('register.html')) {
        window.location.href = 'login.html';
    }
}

// Global logout handler
document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    
    const logoutBtn = document.getElementById('nav-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = 'login.html';
        });
    }

    const profileNav = document.getElementById('nav-profile');
    if (profileNav) {
        const user = JSON.parse(localStorage.getItem('user'));
        if (user) {
            profileNav.href = `profile.html?id=${user.id}`;
        }
    }
});

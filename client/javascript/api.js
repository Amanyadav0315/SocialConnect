// Minimal API helper to communicate with the new backend
(function () {
  const API_BASE = window.API_BASE || 'http://localhost:4000';
  function getToken() { try { return localStorage.getItem('token'); } catch (_) { return null; } }
  function setToken(t) { try { localStorage.setItem('token', t); } catch (_) {} }

  async function request(path, options) {
    const headers = options && options.headers ? options.headers : {};
    const token = getToken();
    const merged = Object.assign({}, options, {
      headers: Object.assign({}, headers, token ? { 'Authorization': 'Bearer ' + token } : {})
    });
    const res = await fetch(API_BASE + path, merged);
    if (!res.ok) {
      let errMsg = 'Request failed';
      try { const data = await res.json(); errMsg = data.error || errMsg; } catch (_) {}
      throw new Error(errMsg);
    }
    return res.json();
  }

  window.API = {
    login: (email, password) => request('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    }).then((data) => { if (data.token) setToken(data.token); return data; }),

    register: (payload) => request('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).then((data) => { if (data.token) setToken(data.token); return data; }),

    me: () => request('/api/profile/me', { method: 'GET' }),
    updateMe: (payload) => request('/api/profile/me', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }),

    posts: () => request('/api/posts', { method: 'GET' }),
    createPost: (content, file) => {
      const form = new FormData();
      form.append('content', content || '');
      if (file) form.append('image', file);
      return fetch(API_BASE + '/api/posts', {
        method: 'POST',
        headers: Object.assign({}, getToken() ? { 'Authorization': 'Bearer ' + getToken() } : {}),
        body: form
      }).then(async (res) => { if (!res.ok) { const t = await res.text(); throw new Error(t); } return res.json(); });
    },

    react: (postId, type) => request('/api/posts/' + postId + '/reaction', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type })
    })
  };
})();



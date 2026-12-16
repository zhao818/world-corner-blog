/* 数学派对：后端 /api/math-pk/v1/* 客户端（双轨 SSO + 匿名游客令牌 + 增量轮询） */
(function (root) {
  'use strict';

  var API_BASE = 'https://site.worldcorner.xyz/api/math-pk/v1';
  var GUEST_KEY = 'wc_math_pk_guest_v1';

  function loadGuest() {
    try {
      var raw = root.localStorage.getItem(GUEST_KEY);
      if (!raw) return null;
      var obj = JSON.parse(raw);
      if (obj && obj.token && Number(obj.expiresAt) > Date.now() + 60000) return obj;
    } catch (_) {}
    return null;
  }

  function saveGuest(obj) {
    try {
      root.localStorage.setItem(GUEST_KEY, JSON.stringify(obj));
    } catch (_) {}
  }

  function getAuthHeaders() {
    var headers = {};
    var ssoToken = '';
    try {
      ssoToken = (root.WorldCornerAuth && root.WorldCornerAuth.getToken())
        || root.localStorage.getItem('wc_user_token_v1') || '';
    } catch (_) {}
    if (ssoToken) {
      headers.Authorization = 'Bearer ' + ssoToken;
    }
    var g = loadGuest();
    if (g && g.token) {
      headers['X-Math-Guest'] = g.token;
      if (!headers.Authorization) {
        headers.Authorization = 'Bearer ' + g.token;
      }
    }
    return headers;
  }

  async function req(path, opts) {
    opts = opts || {};
    var headers = Object.assign({}, getAuthHeaders(), opts.headers || {});
    if (opts.body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    var res = await fetch(API_BASE + path, {
      method: opts.method || 'GET',
      headers: headers,
      credentials: 'include',
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined
    });
    if (res.status === 304) {
      return { notModified: true, status: 304 };
    }
    var data = await res.json().catch(function () { return {}; });
    if (!res.ok) {
      var err = new Error(data.error || ('请求失败 (' + res.status + ')'));
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  async function ensureActor() {
    var auth = root.WorldCornerAuth;
    if (auth && typeof auth.getCurrentUser === 'function') {
      var u = auth.getCurrentUser();
      if (u && u.id) {
        return { isGuest: false, user: u, nickname: u.nickname || '数学冒险者' };
      }
    }
    var g = loadGuest();
    if (g) return { isGuest: true, guest: g, nickname: g.nickname };
    var created = await req('/guest-session', { method: 'POST', body: {} });
    saveGuest(created);
    return { isGuest: true, guest: created, nickname: created.nickname };
  }

  root.MathPartyAPI = {
    API_BASE: API_BASE,
    ensureActor: ensureActor,
    createRoom: function (payload) {
      return ensureActor().then(function () {
        return req('/rooms', { method: 'POST', body: payload });
      });
    },
    joinRoom: function (code, payload) {
      return ensureActor().then(function () {
        return req('/rooms/' + encodeURIComponent(code) + '/join', { method: 'POST', body: payload || {} });
      });
    },
    setReady: function (roomId, ready) {
      return req('/rooms/' + encodeURIComponent(roomId) + '/ready', { method: 'POST', body: { ready: !!ready } });
    },
    startRoom: function (roomId) {
      return req('/rooms/' + encodeURIComponent(roomId) + '/start', { method: 'POST', body: {} });
    },
    pollState: function (roomId, sinceVersion) {
      var q = sinceVersion != null ? ('?sinceVersion=' + encodeURIComponent(sinceVersion)) : '';
      return req('/rooms/' + encodeURIComponent(roomId) + '/state' + q, { method: 'GET' });
    },
    submitAnswer: function (roomId, payload) {
      return req('/rooms/' + encodeURIComponent(roomId) + '/answer', { method: 'POST', body: payload });
    },
    finishRoom: function (roomId) {
      return req('/rooms/' + encodeURIComponent(roomId) + '/finish', { method: 'POST', body: {} });
    },
    uploadGhost: function (payload) {
      return ensureActor().then(function () {
        return req('/ghosts', { method: 'POST', body: payload });
      });
    },
    fetchGhost: function (ghostId) {
      return req('/ghosts/' + encodeURIComponent(ghostId), { method: 'GET' });
    },
    fetchLeaderboard: function (ladder) {
      return req('/leaderboard?ladder=' + encodeURIComponent(ladder || '1v1'), { method: 'GET' });
    }
  };
})(typeof window !== 'undefined' ? window : globalThis);

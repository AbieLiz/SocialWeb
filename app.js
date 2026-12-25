(() => {
  'use strict';
  const STORAGE_KEY = 'miniSocialMedia.posts.v1';
  const $ = (id) => document.getElementById(id);
  const els = {
    postList: $('postList'), postCount: $('postCount'), search: $('searchInput'), empty: $('emptyState'), detail: $('postDetail'),
    username: $('username'), avatar: $('avatar'), timestamp: $('timestamp'), postText: $('postText'), likeBtn: $('likeBtn'), likeCount: $('likeCount'),
    editBtn: $('editBtn'), deleteBtn: $('deleteBtn'), commentCount: $('commentCount'), commentList: $('commentList'), commentForm: $('commentForm'),
    commentInput: $('commentInput'), commentError: $('commentError'), postForm: $('postForm'), postInput: $('postInput'), charCount: $('charCount'),
    composerHeading: $('composerHeading'), publishBtn: $('publishBtn'), cancelEdit: $('cancelEditBtn'), postError: $('postError'), toast: $('toast'),
    fileInput: $('fileInput'), installBtn: $('installBtn')
  };
  let posts = loadStoredPosts();
  let selectedId = posts[0]?.id ?? null;
  let editingId = null;
  let installPrompt = null;
  let toastTimer;

  function uid() { return globalThis.crypto?.randomUUID?.() ?? `p-${Date.now()}-${Math.random().toString(16).slice(2)}`; }
  function nowIso() { return new Date().toISOString(); }
  function safeDate(value) {
    const date = value ? new Date(value) : new Date();
    return Number.isNaN(date.getTime()) ? new Date() : date;
  }
  function normalizePost(raw) {
    if (!raw || typeof raw.text !== 'string') return null;
    return {
      id: String(raw.id || raw.publishId || uid()), text: raw.text.slice(0, 280),
      likes: Math.max(0, Number.parseInt(raw.likes, 10) || 0), createdAt: raw.createdAt || raw.timestamp || nowIso(),
      comments: Array.isArray(raw.comments) ? raw.comments.filter(c => c && typeof c.text === 'string').map(c => ({ id: String(c.id || uid()), text: c.text.slice(0, 280), timestamp: c.timestamp || nowIso() })) : []
    };
  }
  function loadStoredPosts() {
    try {
      const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return (Array.isArray(data) ? data : [data]).map(normalizePost).filter(Boolean);
    } catch { return []; }
  }
  function persist() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(posts)); }
    catch { showToast('Speichern nicht möglich. Prüfe den Speicherplatz deines Browsers.'); }
  }
  function selectedPost() { return posts.find(p => p.id === selectedId) || null; }
  function formatDate(value) { return new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeStyle: 'short' }).format(safeDate(value)); }
  function showToast(message) {
    els.toast.textContent = message; els.toast.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2600);
  }
  function render() {
    const query = els.search.value.trim().toLocaleLowerCase('de-DE');
    const visible = posts.filter(p => p.text.toLocaleLowerCase('de-DE').includes(query));
    els.postCount.textContent = String(posts.length);
    els.postList.replaceChildren();
    if (!visible.length) {
      const empty = document.createElement('p'); empty.className = 'empty-feed';
      empty.textContent = posts.length ? 'Keine passenden Beiträge gefunden.' : 'Noch keine Beiträge. Erstelle deinen ersten Post!';
      els.postList.append(empty);
    } else {
      visible.forEach(post => {
        const button = document.createElement('button'); button.type = 'button'; button.className = `feed-item${post.id === selectedId ? ' active' : ''}`;
        const title = document.createElement('strong'); title.textContent = 'Dein Beitrag';
        const text = document.createElement('p'); text.textContent = post.text.replace(/\s+/g, ' ');
        const meta = document.createElement('small'); meta.textContent = `${formatDate(post.createdAt)} · ${post.likes} Likes`;
        button.append(title, text, meta); button.addEventListener('click', () => { selectedId = post.id; cancelEditing(false); render(); });
        els.postList.append(button);
      });
    }
    const post = selectedPost();
    els.empty.hidden = Boolean(post); els.detail.hidden = !post;
    if (post) {
      els.username.textContent = 'Benutzername'; els.avatar.textContent = 'M';
      els.timestamp.textContent = formatDate(post.createdAt); els.postText.textContent = post.text;
      els.likeCount.textContent = `${post.likes} Likes`;
      els.commentCount.textContent = `${post.comments.length} Kommentare`;
      els.commentList.replaceChildren();
      if (!post.comments.length) { const p = document.createElement('p'); p.className = 'no-comments'; p.textContent = 'Noch keine Kommentare. Sei der Erste!'; els.commentList.append(p); }
      post.comments.forEach(comment => {
        const item = document.createElement('div'); item.className = 'comment';
        const text = document.createElement('p'); text.textContent = comment.text;
        const time = document.createElement('time'); time.textContent = formatDate(comment.timestamp);
        item.append(text, time); els.commentList.append(item);
      });
    }
  }
  function updateCounter() { els.charCount.textContent = `${els.postInput.value.length} / 280`; }
  function cancelEditing(clear = true) {
    editingId = null; els.composerHeading.textContent = 'Neuen Beitrag erstellen';
    els.publishBtn.innerHTML = 'Veröffentlichen <span aria-hidden="true">↗</span>';
    els.cancelEdit.hidden = true; els.postError.textContent = '';
    if (clear) els.postInput.value = ''; updateCounter();
  }
  function beginEdit() {
    const post = selectedPost(); if (!post) return;
    editingId = post.id; els.postInput.value = post.text; els.composerHeading.textContent = 'Beitrag bearbeiten';
    els.publishBtn.textContent = 'Änderungen speichern'; els.cancelEdit.hidden = false; updateCounter();
    $('composer').scrollIntoView({ behavior: 'smooth', block: 'center' }); els.postInput.focus();
  }

  els.postForm.addEventListener('submit', event => {
    event.preventDefault(); const text = els.postInput.value.trim();
    if (!text) { els.postError.textContent = 'Der Beitrag darf nicht leer sein.'; return; }
    if (text.length > 280) { els.postError.textContent = 'Der Beitrag darf höchstens 280 Zeichen enthalten.'; return; }
    if (editingId) { const post = posts.find(p => p.id === editingId); if (post) post.text = text; selectedId = editingId; showToast('Beitrag aktualisiert.'); }
    else { const post = { id: uid(), text, likes: 0, createdAt: nowIso(), comments: [] }; posts.unshift(post); selectedId = post.id; showToast('Dein Beitrag wurde veröffentlicht.'); }
    persist(); cancelEditing(); render();
  });
  els.postInput.addEventListener('input', updateCounter);
  els.cancelEdit.addEventListener('click', () => cancelEditing());
  $('firstPostBtn').addEventListener('click', () => { $('composer').scrollIntoView({ behavior: 'smooth' }); els.postInput.focus(); });
  els.likeBtn.addEventListener('click', () => { const post = selectedPost(); if (!post) return; post.likes += 1; persist(); render(); });
  els.editBtn.addEventListener('click', beginEdit);
  els.deleteBtn.addEventListener('click', () => {
    const post = selectedPost(); if (!post) return;
    if (!confirm('Möchtest du diesen Beitrag wirklich löschen?')) return;
    posts = posts.filter(p => p.id !== post.id); selectedId = posts[0]?.id ?? null; cancelEditing(); persist(); render(); showToast('Beitrag gelöscht.');
  });
  els.commentForm.addEventListener('submit', event => {
    event.preventDefault(); const post = selectedPost(); if (!post) return;
    const text = els.commentInput.value.trim();
    if (!text) { els.commentError.textContent = 'Der Kommentar darf nicht leer sein.'; return; }
    post.comments.push({ id: uid(), text, timestamp: nowIso() }); els.commentInput.value = ''; els.commentError.textContent = '';
    persist(); render(); showToast('Kommentar hinzugefügt.');
  });
  els.search.addEventListener('input', render);
  $('exportBtn').addEventListener('click', () => {
    const blob = new Blob([JSON.stringify(posts, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob); const link = document.createElement('a');
    link.href = url; link.download = `mini-social-media-${new Date().toISOString().slice(0,10)}.json`; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000); showToast('JSON-Datei wurde exportiert.');
  });
  $('importBtn').addEventListener('click', () => els.fileInput.click());
  els.fileInput.addEventListener('change', async () => {
    const file = els.fileInput.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()); const imported = (Array.isArray(parsed) ? parsed : [parsed]).map(normalizePost).filter(Boolean);
      if (!imported.length) throw new Error('Keine gültigen Beiträge gefunden.');
      posts = [...imported, ...posts]; selectedId = imported[0].id; persist(); render(); showToast(`${imported.length} Beitrag/Beiträge geladen.`);
    } catch (error) { showToast(error.message === 'Keine gültigen Beiträge gefunden.' ? error.message : 'Die JSON-Datei konnte nicht gelesen werden.'); }
    finally { els.fileInput.value = ''; }
  });
  window.addEventListener('beforeinstallprompt', event => { event.preventDefault(); installPrompt = event; els.installBtn.hidden = false; });
  els.installBtn.addEventListener('click', async () => {
    if (!installPrompt) return; installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; els.installBtn.hidden = true;
  });
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => {}));
  }
  render(); updateCounter();
})();

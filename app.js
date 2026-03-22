'use strict';

/* ================================================================
   NOCTIS.DEV — APP.JS
   Galerie photos · To-Do · Blog · Projets · Admin
================================================================ */

// ── STORAGE ──────────────────────────────────────────────────
const get = (k, d) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } };
const set = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(e) { console.warn('Storage full', e); } };

// ── STATE ─────────────────────────────────────────────────────
let profil = get('profil3', {
  name: 'NoctisX2', role: 'Développeur Full-Stack & Designer',
  desc: 'Je code des trucs incroyables sur le web. Entre design et performance, je fais les deux !',
  status: 'Dispo pour missions!',
  skills: ['React ⚛️', 'Node.js 🟢', 'Design UI 🎨', 'TypeScript 💙'],
  stats: ['5+', '42', '99%', '∞'],
  email: 'noctis@example.com', github: 'https://github.com/',
  linkedin: 'https://linkedin.com/', twitter: '@NoctisX2',
  accent: '#FFE033', darkMode: false, anims: true
});

// Photos stored as { id, dataUrl, caption, cat, date, size }
let photos = get('photos3', []);

let todos = get('todos3', [
  { id: 1, text: 'Finir le portfolio cartoon', done: false, priority: 'urgent', cat: 'projet', date: Date.now() - 86400000 },
  { id: 2, text: 'Écrire un article sur React 19', done: false, priority: 'high', cat: 'work', date: Date.now() - 3600000 },
  { id: 3, text: 'Réviser les CSS Grid', done: true, priority: 'medium', cat: 'work', date: Date.now() - 7200000 },
  { id: 4, text: 'Faire les courses', done: false, priority: 'low', cat: 'perso', date: Date.now() },
]);

let articles = get('articles3', [
  { id: 1, emoji: '🚀', cat: 'Tech', date: '15 mars 2026', title: 'React 19 : ce qui change tout', summary: 'React 19 débarque avec les Server Components, les Actions et une meilleure gestion du state.', content: '## La grande révolution\n\nReact 19 est là, et c\'est un sacré changement.\n\n## Les Server Components\n\nPlusieurs composants peuvent maintenant s\'exécuter côté serveur, réduisant le bundle JS envoyé au client.\n\n## Les Actions\n\nFini le `handleSubmit` artisanal. Les Actions gèrent nativement les mutations via `useActionState`.\n\n## Conclusion\n\nReact 19 représente la maturité du framework.', readTime: 5, tags: ['react', 'javascript', 'frontend'] },
  { id: 2, emoji: '🎨', cat: 'Design', date: '8 mars 2026', title: 'Le Néo-Brutalisme : tendance ou révolution ?', summary: 'Les contours épais, les ombres décalées et les couleurs saturées envahissent le web.', content: '## Qu\'est-ce que le néo-brutalisme ?\n\nÀ mi-chemin entre le brutalisme architectural des années 60 et le design numérique moderne.\n\n## Ses caractéristiques\n\nBorders épaisses, box-shadows décalées, polices condensées, couleurs primaires.\n\n## Pourquoi ça marche\n\nDans un monde de glassmorphism, le néo-brutalisme tranche. Il est mémorable et unique.\n\n## Les limites\n\nAttention à l\'accessibilité — les contrastes peuvent être trop forts.', readTime: 4, tags: ['design', 'css', 'ui'] },
  { id: 3, emoji: '⚡', cat: 'Performance', date: '1 mars 2026', title: 'Core Web Vitals 2026 : le guide ultime', summary: 'INP remplace FID, l\'IA de Google s\'affine. Voici les stratégies pour un score parfait.', content: '## L\'état des CWV en 2026\n\nGoogle a continué d\'affiner ses métriques. L\'INP est maintenant bien établi.\n\n## LCP — toujours roi\n\nVisez moins de 2,5 secondes. Preload des images hero, formats AVIF/WebP.\n\n## INP — le nouveau défi\n\nL\'INP mesure la réactivité globale. Évitez les Long Tasks sur le main thread.\n\n## Stratégie globale\n\nUtilisez Lighthouse en CI et CrUX pour les données réelles.', readTime: 6, tags: ['performance', 'seo', 'google'] },
]);

let projets = get('projets3', [
  { id: 1, emoji: '🛒', nom: 'ShopFast', desc: 'E-commerce ultra-rapide avec Next.js 14, Stripe et animations Framer Motion.', techs: ['Next.js', 'Stripe', 'Prisma', 'Tailwind'], github: '#', live: '#', color: 'yellow' },
  { id: 2, emoji: '🎮', nom: 'GameTracker', desc: 'Suivez votre progression dans vos jeux avec stats et classements.', techs: ['React', 'Node.js', 'MongoDB', 'Socket.io'], github: '#', live: '#', color: 'blue' },
  { id: 3, emoji: '🧠', nom: 'FlashLearn', desc: 'App de mémorisation par flashcards avec algorithme de répétition espacée.', techs: ['Vue.js', 'Firebase', 'PWA'], github: '#', live: '#', color: 'green' },
]);

let todoFilter = 'all', todoSort = 'priority';
let blogCatFilter = 'all', blogSearch = '';
let galCatFilter = 'all', galleryView = 'grid';
let currentLbIndex = 0;
let filteredPhotos = [];
let adminLogged = false;

// ── CUSTOM CURSOR ─────────────────────────────────────────────
const cursorEl = document.getElementById('cursor');
const trailEl = document.getElementById('cursorTrail');
document.addEventListener('mousemove', e => {
  if (cursorEl) { cursorEl.style.left = e.clientX + 'px'; cursorEl.style.top = e.clientY + 'px'; }
  setTimeout(() => { if (trailEl) { trailEl.style.left = e.clientX + 'px'; trailEl.style.top = e.clientY + 'px'; } }, 80);
});
document.addEventListener('mousedown', () => cursorEl && (cursorEl.style.transform = 'translate(-50%,-50%) scale(0.7)'));
document.addEventListener('mouseup', () => cursorEl && (cursorEl.style.transform = 'translate(-50%,-50%) scale(1)'));
document.addEventListener('mouseover', e => {
  if (e.target.matches('a,button,.blog-card,.projet-card,.photo-card,.contact-card')) {
    if (cursorEl) { cursorEl.style.width = '36px'; cursorEl.style.height = '36px'; cursorEl.style.background = 'var(--pink)'; }
  }
});
document.addEventListener('mouseout', e => {
  if (e.target.matches('a,button,.blog-card,.projet-card,.photo-card,.contact-card')) {
    if (cursorEl) { cursorEl.style.width = '20px'; cursorEl.style.height = '20px'; cursorEl.style.background = 'var(--yellow)'; }
  }
});

// ── STARS ─────────────────────────────────────────────────────
function initStars() {
  const c = document.getElementById('bgStars'); if (!c) return;
  const chars = ['★','✦','◆','●','✿','❋','✸'];
  for (let i = 0; i < 25; i++) {
    const s = document.createElement('div'); s.className = 'star';
    s.textContent = chars[Math.floor(Math.random() * chars.length)];
    s.style.cssText = `left:${Math.random()*100}%;top:${Math.random()*100}%;font-size:${0.5+Math.random()*1.2}rem;animation-duration:${8+Math.random()*15}s;animation-delay:${-Math.random()*20}s`;
    c.appendChild(s);
  }
}

// ── EYE TRACKING ──────────────────────────────────────────────
function initEyeTracking() {
  document.addEventListener('mousemove', e => {
    ['eyeLeft','eyeRight'].forEach(id => {
      const eye = document.getElementById(id); if (!eye) return;
      const p = eye.querySelector('.pupil'); if (!p) return;
      const r = eye.getBoundingClientRect();
      const angle = Math.atan2(e.clientY - (r.top+r.height/2), e.clientX - (r.left+r.width/2));
      const dist = Math.min(8, Math.hypot(e.clientX-(r.left+r.width/2), e.clientY-(r.top+r.height/2))/10);
      p.style.transform = `translate(${Math.cos(angle)*dist}px,${Math.sin(angle)*dist}px)`;
    });
  });
}

// ── NAV ───────────────────────────────────────────────────────
function toggleMenu() { document.getElementById('navLinks').classList.toggle('open'); }
function initNavHighlight() {
  const links = document.querySelectorAll('.nav-link');
  const ids = ['accueil','galerie','todo','blog','projets','contact'];
  window.addEventListener('scroll', () => {
    let cur = 'accueil';
    ids.forEach(id => { const el = document.getElementById(id); if (el && window.scrollY >= el.offsetTop - 200) cur = id; });
    links.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + cur));
  });
}

// ── CONFETTI ──────────────────────────────────────────────────
function launchConfetti(n = 40) {
  const colors = ['#FFE033','#FF6B9D','#4FC3F7','#69F0AE','#CE93D8','#FFB74D'];
  const c = document.getElementById('confettiContainer');
  for (let i = 0; i < n; i++) {
    const p = document.createElement('div'); p.className = 'confetti-piece';
    p.style.cssText = `left:${Math.random()*100}vw;top:-20px;background:${colors[i%colors.length]};width:${6+Math.random()*10}px;height:${6+Math.random()*10}px;border-radius:${Math.random()>.5?'50%':'2px'};animation-duration:${1.5+Math.random()*2}s;animation-delay:${Math.random()*0.5}s`;
    c.appendChild(p);
    setTimeout(() => p.remove(), 4000);
  }
}

// ── TOAST ─────────────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.add('hidden'), 3000);
}

// ── PROFIL ────────────────────────────────────────────────────
function applyProfil() {
  const setText = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = v; };
  setText('heroName', profil.name); setText('heroDesc', profil.desc);
  setText('heroTag', profil.role); setText('statusText', profil.status);
  setText('footerName', profil.name); setText('emailTxt', profil.email);
  setText('twitterTxt', profil.twitter);
  for (let i = 1; i <= 4; i++) {
    setText('skill' + i, profil.skills[i-1] || '');
    setText('stat' + i, profil.stats[i-1] || '');
  }
  const ce = document.getElementById('contactEmail'); if (ce) ce.href = 'mailto:' + profil.email;
  const gh = document.getElementById('contactGithub'); if (gh) gh.href = profil.github;
  const li = document.getElementById('contactLinkedin'); if (li) li.href = profil.linkedin;
  const tw = document.getElementById('contactTwitter'); if (tw) tw.href = 'https://twitter.com/' + profil.twitter.replace('@','');
  document.documentElement.style.setProperty('--yellow', profil.accent || '#FFE033');
  document.body.classList.toggle('dark-mode', !!profil.darkMode);
}

// ══════════════════════════════════════════════════════════════
//  GALERIE PHOTOS
// ══════════════════════════════════════════════════════════════
function savePhotos() { set('photos3', photos); }

// Drag & drop
function onDragOver(e) { e.preventDefault(); document.getElementById('galleryDropZone').classList.add('drag-over'); }
function onDragLeave(e) { document.getElementById('galleryDropZone').classList.remove('drag-over'); }
function onDrop(e) {
  e.preventDefault();
  document.getElementById('galleryDropZone').classList.remove('drag-over');
  handlePhotoUpload(e.dataTransfer.files);
}

function handlePhotoUpload(files) {
  if (!files || !files.length) return;
  const fileArr = Array.from(files).filter(f => f.type.startsWith('image/'));
  if (!fileArr.length) { showToast('⚠️ Seules les images sont acceptées !'); return; }

  const defaultCat = (document.getElementById('defaultPhotoCat')?.value.trim()) || 'Général';
  let loaded = 0;
  const progress = showUploadProgress(fileArr.length);

  fileArr.forEach(file => {
    const reader = new FileReader();
    reader.onload = e => {
      photos.push({
        id: Date.now() + Math.random(),
        dataUrl: e.target.result,
        caption: '',
        cat: defaultCat,
        date: new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }),
        size: file.size
      });
      loaded++;
      updateUploadProgress(progress, loaded, fileArr.length);
      if (loaded === fileArr.length) {
        savePhotos();
        renderGallery();
        updateGalleryFilters();
        refreshAdminPhotoList();
        refreshAdminStats();
        hideUploadProgress(progress);
        showToast(`📸 ${loaded} photo(s) ajoutée(s) !`);
        launchConfetti(20);
      }
    };
    reader.readAsDataURL(file);
  });

  // Reset input
  const inp = document.getElementById('photoInput');
  if (inp) inp.value = '';
  const ainp = document.getElementById('adminPhotoInput');
  if (ainp) ainp.value = '';
}

// Upload progress indicator
function showUploadProgress(total) {
  const el = document.createElement('div');
  el.className = 'upload-progress';
  el.innerHTML = `<div>📤 Chargement... <span class="up-count">0/${total}</span></div><div class="up-bar"><div class="up-bar-inner" style="width:0%"></div></div>`;
  document.body.appendChild(el);
  return el;
}
function updateUploadProgress(el, n, total) {
  if (!el) return;
  el.querySelector('.up-count').textContent = `${n}/${total}`;
  el.querySelector('.up-bar-inner').style.width = (n/total*100) + '%';
}
function hideUploadProgress(el) { if (el) setTimeout(() => el.remove(), 600); }

// Gallery rendering
function getFilteredPhotos() {
  return galCatFilter === 'all' ? photos : photos.filter(p => p.cat === galCatFilter);
}

function renderGallery() {
  filteredPhotos = getFilteredPhotos();
  const grid = document.getElementById('galleryGrid');
  const empty = document.getElementById('galleryEmpty');
  const count = document.getElementById('galleryCount');
  if (count) count.textContent = filteredPhotos.length + ' photo(s)';
  if (!filteredPhotos.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
    return;
  }
  if (empty) empty.style.display = 'none';
  grid.innerHTML = filteredPhotos.map((p, i) => `
    <div class="photo-card" style="animation-delay:${i*0.05}s" onclick="openLightbox(${i})">
      <img src="${p.dataUrl}" alt="${escHtml(p.caption || p.cat)}" loading="lazy">
      <span class="photo-cat-badge">${escHtml(p.cat)}</span>
      <div class="photo-overlay">
        ${p.caption ? `<div class="photo-caption-display">${escHtml(p.caption)}</div>` : ''}
        <div class="photo-overlay-btns">
          <button class="photo-overlay-btn" onclick="event.stopPropagation();openLightbox(${i})">🔍 Voir</button>
          <button class="photo-overlay-btn del" onclick="event.stopPropagation();deletePhoto(${p.id})">🗑</button>
        </div>
      </div>
    </div>
  `).join('');
}

function updateGalleryFilters() {
  const cats = ['all', ...new Set(photos.map(p => p.cat))];
  const container = document.getElementById('galleryFilters');
  if (!container) return;
  container.innerHTML = cats.map(c => `
    <button class="filter-tag ${c === galCatFilter ? 'active' : ''}" onclick="setGalCat('${escHtml(c)}',this)">
      ${c === 'all' ? '🌍 Tout' : escHtml(c)}
    </button>
  `).join('');
}

function setGalCat(cat, btn) {
  galCatFilter = cat;
  document.querySelectorAll('#galleryFilters .filter-tag').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  renderGallery();
}

function setGalleryView(view, btn) {
  galleryView = view;
  document.querySelectorAll('.view-btn').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const grid = document.getElementById('galleryGrid');
  if (grid) grid.setAttribute('data-view', view);
}

function deletePhoto(id) {
  photos = photos.filter(p => p.id !== id);
  savePhotos(); renderGallery(); updateGalleryFilters(); refreshAdminPhotoList(); refreshAdminStats();
  showToast('🗑️ Photo supprimée');
}

function clearAllPhotos() {
  if (!confirm('Vider toute la galerie ? Cette action est irréversible !')) return;
  photos = [];
  savePhotos(); renderGallery(); updateGalleryFilters(); refreshAdminPhotoList(); refreshAdminStats();
  galCatFilter = 'all';
  showToast('🗑️ Galerie vidée');
}

// ── LIGHTBOX ──────────────────────────────────────────────────
function openLightbox(index) {
  filteredPhotos = getFilteredPhotos();
  currentLbIndex = index;
  renderLightbox();
  showEl('lightbox');
  document.body.style.overflow = 'hidden';
}

function renderLightbox() {
  const p = filteredPhotos[currentLbIndex];
  if (!p) return;
  document.getElementById('lbImg').src = p.dataUrl;
  document.getElementById('lbCaption').value = p.caption || '';
  document.getElementById('lbCat').textContent = p.cat;
  document.getElementById('lbCounter').textContent = `${currentLbIndex + 1} / ${filteredPhotos.length}`;
}

function lightboxNav(dir) {
  currentLbIndex = (currentLbIndex + dir + filteredPhotos.length) % filteredPhotos.length;
  renderLightbox();
}

function closeLightbox() {
  hideEl('lightbox');
  document.body.style.overflow = '';
}

function saveCaption() {
  const p = filteredPhotos[currentLbIndex];
  if (!p) return;
  const caption = document.getElementById('lbCaption').value;
  const orig = photos.find(ph => ph.id === p.id);
  if (orig) { orig.caption = caption; savePhotos(); renderGallery(); }
}

function deleteCurrentPhoto() {
  const p = filteredPhotos[currentLbIndex];
  if (!p) return;
  closeLightbox();
  deletePhoto(p.id);
}

// Keyboard nav for lightbox
document.addEventListener('keydown', e => {
  if (document.getElementById('lightbox').classList.contains('hidden')) return;
  if (e.key === 'ArrowLeft') lightboxNav(-1);
  if (e.key === 'ArrowRight') lightboxNav(1);
  if (e.key === 'Escape') closeLightbox();
});

// ══════════════════════════════════════════════════════════════
//  TO-DO
// ══════════════════════════════════════════════════════════════
function saveTodos() { set('todos3', todos); }

function addTodo() {
  const text = document.getElementById('todoInput').value.trim();
  if (!text) { showToast('⚠️ Entrez une tâche !'); return; }
  todos.unshift({ id: Date.now(), text, done: false, priority: document.getElementById('todoPriority').value, cat: document.getElementById('todoCategory').value, date: Date.now() });
  saveTodos(); renderTodos();
  document.getElementById('todoInput').value = '';
  showToast('✅ Tâche ajoutée !'); launchConfetti(15);
}

function toggleTodo(id) {
  const t = todos.find(t => t.id === id); if (!t) return;
  t.done = !t.done; saveTodos(); renderTodos();
  if (t.done) { showToast('🎉 Tâche terminée !'); launchConfetti(20); }
}

function deleteTodo(id) { todos = todos.filter(t => t.id !== id); saveTodos(); renderTodos(); showToast('🗑️ Supprimée'); }
function filterTodos(f, btn) { todoFilter = f; document.querySelectorAll('.filter-tag').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderTodos(); }
function sortTodos(s, btn) { todoSort = s; document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active')); btn.classList.add('active'); renderTodos(); }
function clearCompleted() { todos = todos.filter(t => !t.done); saveTodos(); renderTodos(); showToast('🧹 Tâches terminées effacées !'); }
function exportTodos() {
  const blob = new Blob([todos.map(t => `[${t.done?'✓':' '}] [${t.priority}] ${t.text}`).join('\n')], {type:'text/plain'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'taches.txt'; a.click();
}

const PRIO_ORDER = { urgent:0, high:1, medium:2, low:3 };
function renderTodos() {
  let list = [...todos];
  if (todoFilter === 'done') list = list.filter(t => t.done);
  else if (todoFilter === 'pending') list = list.filter(t => !t.done);
  if (todoSort === 'priority') list.sort((a,b) => PRIO_ORDER[a.priority]-PRIO_ORDER[b.priority]);
  else if (todoSort === 'date') list.sort((a,b) => b.date-a.date);
  else list.sort((a,b) => a.text.localeCompare(b.text));
  const catLabels = { work:'💼 Travail', perso:'🏠 Perso', projet:'🚀 Projet', autre:'📌 Autre' };
  const prioLabels = { urgent:'🔴 Urgent', high:'🟠 Haute', medium:'🟡 Moy.', low:'🟢 Faible' };
  document.getElementById('todoList').innerHTML = list.map(t => `
    <li class="todo-item ${t.done?'done':''}">
      <button class="todo-check-btn ${t.done?'checked':''}" onclick="toggleTodo(${t.id})">${t.done?'✓':''}</button>
      <span class="todo-text">${escHtml(t.text)}</span>
      <span class="todo-cat-badge cat-${t.cat}">${catLabels[t.cat]||t.cat}</span>
      <span class="prio-badge prio-${t.priority}">${prioLabels[t.priority]}</span>
      <button class="todo-del" onclick="deleteTodo(${t.id})">🗑</button>
    </li>`).join('') || '<li style="padding:2rem;text-align:center;opacity:0.5;font-weight:700">Aucune tâche ici !</li>';
  updateTodoStats();
}

function updateTodoStats() {
  const total = todos.length, done = todos.filter(t=>t.done).length;
  const pct = total ? Math.round(done/total*100) : 0;
  const bar = document.getElementById('todoProgressBar'); if (bar) bar.style.width = pct+'%';
  const ptxt = document.getElementById('todoProgressText'); if (ptxt) ptxt.textContent = pct+'%';
  const stxt = document.getElementById('todoStats'); if (stxt) stxt.textContent = `${done}/${total} terminées`;
  const circ = document.getElementById('donutCircle'); if (circ) circ.style.strokeDashoffset = 283-(283*pct/100);
  const dtxt = document.getElementById('donutText'); if (dtxt) dtxt.textContent = pct+'%';
  const moods = [{max:0,face:'😴',label:'Rien de fait !'},{max:25,face:'😐',label:'Tout juste...'},{max:50,face:'🙂',label:'Pas mal !'},{max:75,face:'😄',label:'Super productif !'},{max:100,face:'🤩',label:'LÉGENDAIRE !!!'}];
  const mood = moods.find(m=>pct<=m.max)||moods[moods.length-1];
  const mf=document.getElementById('moodFace'); if(mf)mf.textContent=mood.face;
  const ml=document.getElementById('moodLabel'); if(ml)ml.textContent=mood.label;
  const cats = { work:{label:'💼 Travail',color:'var(--blue)'}, perso:{label:'🏠 Perso',color:'var(--purple)'}, projet:{label:'🚀 Projet',color:'var(--orange)'}, autre:{label:'📌 Autre',color:'var(--bg2)'} };
  const cs = document.getElementById('todoCatStats');
  if (cs) cs.innerHTML = Object.entries(cats).map(([k,{label,color}])=>{
    const cnt=todos.filter(t=>t.cat===k).length, p=total?Math.round(cnt/total*100):0;
    return `<div class="cat-stat-row"><span>${label}</span><span>${cnt}</span></div><div class="cat-bar" style="width:${p}%;background:${color};border:1.5px solid var(--border)"></div>`;
  }).join('');
}

// ══════════════════════════════════════════════════════════════
//  BLOG
// ══════════════════════════════════════════════════════════════
function saveArticles() { set('articles3', articles); }
function searchBlog(q) { blogSearch = q.toLowerCase(); renderBlog(); }

function renderBlog() {
  const cats = ['all', ...new Set(articles.map(a=>a.cat))];
  const cf = document.getElementById('blogCatFilters');
  if (cf && cf.children.length === 0) {
    cf.innerHTML = cats.map(c=>`<button class="blog-cat-btn ${c===blogCatFilter?'active':''}" onclick="setBlogCat('${c}',this)">${c==='all'?'🌍 Tout':c}</button>`).join('');
  }
  let list = [...articles];
  if (blogCatFilter !== 'all') list = list.filter(a=>a.cat===blogCatFilter);
  if (blogSearch) list = list.filter(a=>a.title.toLowerCase().includes(blogSearch)||a.summary.toLowerCase().includes(blogSearch));
  const grid = document.getElementById('blogGrid'), empty = document.getElementById('blogEmpty');
  if (!list.length) { grid.innerHTML=''; showEl('blogEmpty'); return; }
  hideEl('blogEmpty');
  const colors = {Tech:'#4FC3F7',Design:'#FF6B9D',Performance:'#69F0AE',IA:'#CE93D8',default:'#FFE033'};
  grid.innerHTML = list.map((a,i)=>`
    <div class="blog-card" onclick="openArticle(${a.id})" style="animation-delay:${i*0.08}s">
      <div class="bc-cover" style="background:${colors[a.cat]||colors.default}"><span>${a.emoji}</span></div>
      <div class="bc-body">
        <div class="bc-cat">${escHtml(a.cat)}</div>
        <h3 class="bc-title">${escHtml(a.title)}</h3>
        <p class="bc-summary">${escHtml(a.summary)}</p>
        <div class="bc-tags">${(a.tags||[]).map(t=>`<span class="bc-tag">#${escHtml(t)}</span>`).join('')}</div>
      </div>
      <div class="bc-footer"><span>${a.date}</span><span class="bc-readtime">⏱ ${a.readTime||3} min</span><span class="bc-read">LIRE →</span></div>
    </div>`).join('');
}

function setBlogCat(cat, btn) {
  blogCatFilter = cat;
  document.querySelectorAll('.blog-cat-btn').forEach(b=>b.classList.remove('active'));
  if(btn) btn.classList.add('active');
  renderBlog();
}

function openArticle(id) {
  const a = articles.find(a=>a.id===id); if(!a) return;
  document.getElementById('articleContent').innerHTML = `
    <div class="art-cover-modal">${a.emoji}</div>
    <div class="art-cat-modal">${escHtml(a.cat)}</div>
    <h1 class="art-title-modal">${escHtml(a.title)}</h1>
    <div class="art-meta-modal">
      <span>📅 ${a.date}</span><span>⏱ ${a.readTime||3} min</span>
      <div class="art-tags-modal">${(a.tags||[]).map(t=>`<span class="art-tag">#${t}</span>`).join('')}</div>
    </div>
    <div class="article-body">${parseMarkdown(a.content)}</div>`;
  showEl('articleModal'); document.body.style.overflow='hidden';
}
function closeArticle() { hideEl('articleModal'); document.body.style.overflow=''; }

function parseMarkdown(text) {
  return text.split('\n').map(line=>{
    if(line.startsWith('## ')) return `<h2>${line.slice(3)}</h2>`;
    if(line.startsWith('### ')) return `<h3>${line.slice(4)}</h3>`;
    if(line.startsWith('# ')) return `<h2>${line.slice(2)}</h2>`;
    if(!line.trim()) return '';
    line = line.replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>').replace(/\*([^*]+)\*/g,'<em>$1</em>');
    return `<p>${line}</p>`;
  }).join('');
}

// ══════════════════════════════════════════════════════════════
//  PROJETS
// ══════════════════════════════════════════════════════════════
function saveProjets() { set('projets3', projets); }
function renderProjets() {
  const colorMap = {yellow:'var(--yellow)',blue:'var(--blue)',pink:'var(--pink)',green:'var(--green)',purple:'var(--purple)'};
  document.getElementById('projetsGrid').innerHTML = projets.map((p,i)=>`
    <div class="projet-card" style="animation-delay:${i*0.1}s">
      <div class="pc-header" style="background:${colorMap[p.color]||'var(--yellow)'}">
        <div class="pc-emoji">${p.emoji}</div><div class="pc-name">${escHtml(p.nom)}</div>
      </div>
      <div class="pc-body">
        <p class="pc-desc">${escHtml(p.desc)}</p>
        <div class="pc-techs">${(p.techs||[]).map(t=>`<span class="pc-tech">${escHtml(t)}</span>`).join('')}</div>
      </div>
      <div class="pc-footer">
        ${p.github?`<a href="${p.github}" target="_blank" class="btn-cartoon btn-sm" style="background:var(--text);color:var(--yellow)">🐙 Code</a>`:''}
        ${p.live?`<a href="${p.live}" target="_blank" class="btn-cartoon btn-yellow btn-sm">🌍 Live</a>`:''}
      </div>
    </div>`).join('');
}

function submitContact(e) {
  e.preventDefault(); showToast('🚀 Message envoyé ! On se revient très vite !'); launchConfetti(30); e.target.reset();
}

// ══════════════════════════════════════════════════════════════
//  ADMIN
// ══════════════════════════════════════════════════════════════
function openAdmin() { showEl('adminPanel'); document.body.style.overflow='hidden'; loadAdminFields(); }
function closeAdmin() { hideEl('adminPanel'); document.body.style.overflow=''; }

function checkAdmin() {
  if (document.getElementById('adminPassword').value === get('adminPwd3','admin123')) {
    adminLogged = true; hideEl('adminLogin'); showEl('adminContent');
    loadAdminFields(); renderAdminArticleList(); renderAdminProjetList(); refreshAdminStats(); refreshAdminPhotoList();
  } else { showToast('❌ Mot de passe incorrect !'); document.getElementById('adminPassword').value=''; }
}

function logoutAdmin() { adminLogged=false; showEl('adminLogin'); hideEl('adminContent'); document.getElementById('adminPassword').value=''; }

function loadAdminFields() {
  if(!adminLogged) return;
  const sv=(id,v)=>{const el=document.getElementById(id);if(el)el.value=v??'';};
  sv('aName',profil.name); sv('aRole',profil.role); sv('aDesc',profil.desc); sv('aStatus',profil.status);
  for(let i=1;i<=4;i++){sv('aSkill'+i,profil.skills[i-1]||'');sv('aStat'+i,profil.stats[i-1]||'');}
  sv('aEmail',profil.email); sv('aGithub',profil.github); sv('aLinkedin',profil.linkedin); sv('aTwitter',profil.twitter);
  const dm=document.getElementById('darkModeToggle');if(dm)dm.checked=profil.darkMode;
  const at=document.getElementById('animToggle');if(at)at.checked=profil.anims!==false;
}

function saveProfil() {
  const gv=id=>{const el=document.getElementById(id);return el?el.value:'';};
  profil.name=gv('aName')||profil.name; profil.role=gv('aRole')||profil.role;
  profil.desc=gv('aDesc')||profil.desc; profil.status=gv('aStatus')||profil.status;
  profil.skills=[1,2,3,4].map(i=>gv('aSkill'+i)||profil.skills[i-1]);
  profil.stats=[1,2,3,4].map(i=>gv('aStat'+i)||profil.stats[i-1]);
  profil.email=gv('aEmail')||profil.email; profil.github=gv('aGithub')||profil.github;
  profil.linkedin=gv('aLinkedin')||profil.linkedin; profil.twitter=gv('aTwitter')||profil.twitter;
  set('profil3',profil); applyProfil(); showToast('✅ Profil sauvegardé !'); launchConfetti(20);
}

function refreshAdminPhotoList() {
  const el = document.getElementById('adminPhotoList'); if(!el) return;
  const gasTotal = document.getElementById('gasTotal'); if(gasTotal) gasTotal.textContent = photos.length;
  const gasCats = document.getElementById('gasCats');
  if(gasCats) gasCats.textContent = new Set(photos.map(p=>p.cat)).size;
  const recent = photos.slice(-12).reverse();
  el.innerHTML = recent.map(p=>`
    <div class="admin-thumb">
      <img src="${p.dataUrl}" alt="">
      <button class="admin-thumb-del" onclick="deletePhoto(${p.id})">✕</button>
    </div>`).join('');
}

// Blog admin
let newArtVisible=false;
function toggleNewArticle() {
  newArtVisible=!newArtVisible;
  document.getElementById('newArticleForm').classList.toggle('hidden',!newArtVisible);
  if(newArtVisible)['artTitle','artCat','artSummary','artContent','artEmoji','artReadTime','artTags'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
}

function saveArticle() {
  const gv=id=>document.getElementById(id)?.value.trim()||'';
  const title=gv('artTitle'),content=gv('artContent');
  if(!title||!content){showToast('⚠️ Titre et contenu requis !');return;}
  articles.unshift({id:Date.now(),emoji:gv('artEmoji')||'📝',cat:gv('artCat')||'Divers',
    date:new Date().toLocaleDateString('fr-FR',{day:'numeric',month:'long',year:'numeric'}),
    title,summary:gv('artSummary'),content,readTime:parseInt(gv('artReadTime'))||3,
    tags:gv('artTags').split(',').map(t=>t.trim()).filter(Boolean)});
  saveArticles(); renderBlog(); renderAdminArticleList(); toggleNewArticle();
  showToast('📝 Article publié !'); launchConfetti(25); refreshAdminStats();
}

function deleteArticle(id) {
  if(!confirm('Supprimer cet article ?'))return;
  articles=articles.filter(a=>a.id!==id);
  saveArticles(); renderBlog(); renderAdminArticleList(); refreshAdminStats();
  showToast('🗑️ Article supprimé');
}

function renderAdminArticleList() {
  const list=document.getElementById('adminArticleList'); if(!list) return;
  list.innerHTML=articles.map(a=>`<li class="admin-list-item"><span>${a.emoji}</span><span>${escHtml(a.title)}</span><button onclick="deleteArticle(${a.id})">🗑️</button></li>`).join('')||'<li style="opacity:0.5;font-size:0.85rem;padding:0.5rem">Aucun article</li>';
}

// Projets admin
let newProjVisible=false;
function toggleNewProjet() {
  newProjVisible=!newProjVisible;
  document.getElementById('newProjetForm').classList.toggle('hidden',!newProjVisible);
}

function saveProjet() {
  const gv=id=>document.getElementById(id)?.value.trim()||'';
  const nom=gv('projNom'); if(!nom){showToast('⚠️ Nom requis !');return;}
  projets.unshift({id:Date.now(),emoji:gv('projEmoji')||'🚀',nom,desc:gv('projDesc'),
    techs:gv('projTechs').split(',').map(t=>t.trim()).filter(Boolean),
    github:gv('projGithub'),live:gv('projLive'),color:gv('projColor')||'yellow'});
  saveProjets(); renderProjets(); renderAdminProjetList(); toggleNewProjet();
  showToast('🚀 Projet ajouté !'); refreshAdminStats();
}

function deleteProjet(id) {
  if(!confirm('Supprimer ce projet ?'))return;
  projets=projets.filter(p=>p.id!==id);
  saveProjets(); renderProjets(); renderAdminProjetList(); refreshAdminStats();
  showToast('🗑️ Projet supprimé');
}

function renderAdminProjetList() {
  const list=document.getElementById('adminProjetList'); if(!list) return;
  list.innerHTML=projets.map(p=>`<li class="admin-list-item"><span>${p.emoji}</span><span>${escHtml(p.nom)}</span><button onclick="deleteProjet(${p.id})">🗑️</button></li>`).join('')||'<li style="opacity:0.5;font-size:0.85rem;padding:0.5rem">Aucun projet</li>';
}

function showAdminTab(name, btn) {
  document.querySelectorAll('.atab-content').forEach(el=>el.classList.add('hidden'));
  document.querySelectorAll('.atab').forEach(b=>b.classList.remove('active'));
  const tab=document.getElementById('tab-'+name); if(tab) tab.classList.remove('hidden');
  btn.classList.add('active');
  if(name==='blog-admin') renderAdminArticleList();
  if(name==='projets-admin') renderAdminProjetList();
  if(name==='stats') refreshAdminStats();
  if(name==='galerie-admin') refreshAdminPhotoList();
}

function refreshAdminStats() {
  const done=todos.filter(t=>t.done).length;
  const setText=(id,v)=>{const el=document.getElementById(id);if(el)el.textContent=v;};
  setText('asPhotos',photos.length);
  setText('asTodos',todos.length);
  setText('asArticles',articles.length);
  setText('asDone',todos.length?Math.round(done/todos.length*100)+'%':'0%');
}

// Apparence
function setAccent(color) {
  profil.accent=color; document.documentElement.style.setProperty('--yellow',color);
  showToast('🎨 Couleur changée !');
}
function toggleDarkMode() { profil.darkMode=document.getElementById('darkModeToggle').checked; document.body.classList.toggle('dark-mode',profil.darkMode); }
function toggleAnims() { profil.anims=document.getElementById('animToggle').checked; }
function saveApparence() { set('profil3',profil); showToast('🎨 Apparence sauvegardée !'); }

// Sécurité
function changePwd() {
  const gv=id=>document.getElementById(id)?.value||'';
  const old=gv('oldPwd'),nw=gv('newPwd'),conf=gv('confirmPwd');
  const stored=get('adminPwd3','admin123');
  const msg=document.getElementById('pwdMsg'); msg.className='form-msg';
  if(old!==stored){msg.textContent='❌ Ancien mot de passe incorrect !';msg.classList.add('error');return;}
  if(nw.length<4){msg.textContent='❌ Trop court (min 4 caractères) !';msg.classList.add('error');return;}
  if(nw!==conf){msg.textContent='❌ Les mots de passe ne correspondent pas !';msg.classList.add('error');return;}
  set('adminPwd3',nw);
  msg.textContent='✅ Mot de passe changé !';msg.classList.add('success');
  ['oldPwd','newPwd','confirmPwd'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
}

function exportAllData() {
  const data={profil,todos,articles,projets,photosCount:photos.length,exportDate:new Date().toISOString()};
  const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='noctis-data.json';a.click();
  showToast('📤 Données exportées !');
}

// ── HELPERS ───────────────────────────────────────────────────
const showEl=id=>{const el=document.getElementById(id);if(el)el.classList.remove('hidden');};
const hideEl=id=>{const el=document.getElementById(id);if(el)el.classList.add('hidden');};
const escHtml=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

// ── SCROLL ANIMATIONS ─────────────────────────────────────────
function initScrollAnimations() {
  const obs=new IntersectionObserver(entries=>{
    entries.forEach(e=>{if(e.isIntersecting){e.target.style.opacity='1';e.target.style.transform='translateY(0) rotate(0)';}});
  },{threshold:0.1});
  document.querySelectorAll('.blog-card,.projet-card,.photo-card').forEach(el=>{
    el.style.opacity='0';el.style.transform='translateY(30px) rotate(-2deg)';
    el.style.transition='opacity 0.5s,transform 0.5s cubic-bezier(.34,1.56,.64,1)';
    obs.observe(el);
  });
}

// ── INIT ──────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  applyProfil();
  renderGallery();
  updateGalleryFilters();
  renderTodos();
  renderBlog();
  renderProjets();
  initNavHighlight();
  initStars();
  initEyeTracking();
  setTimeout(initScrollAnimations, 100);
});

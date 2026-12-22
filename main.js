(function () {
  document.documentElement.classList.add('js');

  // ---------- Compétences (icônes dans img/tech) ----------
  const SKILLS = [
    ['skills.languages', [['javascript', 'JavaScript'], ['typescript', 'TypeScript'], ['php', 'PHP'], ['sql', 'SQL'], ['html', 'HTML'], ['css', 'CSS']]],
    ['skills.front', [['react', 'React'], ['nextjs', 'Next.js'], ['tailwind', 'Tailwind']]],
    ['skills.mobile', [['react-native', 'React Native'], ['expo', 'Expo'], ['tailwind', 'NativeWind']]],
    ['skills.back', [['nodejs', 'Node.js'], ['express', 'Express'], ['prisma', 'Prisma'], ['symfony', 'Symfony']]],
    ['skills.data', [['postgresql', 'PostgreSQL'], ['mysql', 'MySQL'], ['supabase', 'Supabase']]],
    ['skills.tests', [['jest', 'Jest'], ['vitest', 'Vitest'], [null, 'TDD']]],
    ['skills.tools', [['git', 'Git'], ['github-actions', 'GitHub Actions'], ['docker', 'Docker'], ['figma', 'Figma']]],
    ['skills.methods', [['scrum', 'Scrum'], ['kanban', 'Kanban'], ['merise', 'Merise'], ['uml', 'UML']]]
  ];
  const skillsBox = document.getElementById('skills');
  skillsBox.innerHTML = SKILLS.map(([key, items]) =>
    `<div class="skill-group reveal"><h3 data-i18n="${key}">${FR_EXTRA[key]}</h3><div class="skill-list">` +
    items.map(([icon, name]) =>
      `<span class="skill">${icon ? `<img src="img/tech/${icon}.png" alt="" loading="lazy">` : ''}${name}</span>`).join('') +
    '</div></div>').join('');

  // ---------- Français / anglais ----------
  const nodes = [...document.querySelectorAll('[data-i18n]')];
  const fr = new Map(nodes.map(n => [n, n.innerHTML]));
  const t = key => (document.documentElement.lang === 'en' ? EN[key] : FR_EXTRA[key]) || key;
  const CV = { fr: 'docs/CV-Suzon-Robin.pdf', en: 'docs/CV-Suzon-Robin-EN.pdf' };
  const titles = { fr: document.title, en: 'Suzon Robin · Web & mobile developer' };

  function setLang(lang) {
    document.documentElement.lang = lang;
    nodes.forEach(n => { n.innerHTML = lang === 'en' && EN[n.dataset.i18n] ? EN[n.dataset.i18n] : fr.get(n); });
    document.title = titles[lang];
    document.querySelectorAll('a[download]').forEach(link => { link.href = CV[lang]; });
    document.querySelector('.lang').setAttribute('aria-label', lang === 'en' ? 'Passer en français' : 'Switch to English');
    try { localStorage.setItem('lang', lang); } catch (e) { /* navigation privée */ }
  }
  let saved = null;
  try { saved = localStorage.getItem('lang'); } catch (e) { /* rien */ }
  const start = new URLSearchParams(location.search).get('lang') || saved || (navigator.language.startsWith('fr') ? 'fr' : 'en');
  if (start === 'en') setLang('en');
  document.querySelector('.lang').addEventListener('click', () =>
    setLang(document.documentElement.lang === 'en' ? 'fr' : 'en'));

  // ---------- Affiché dans le navigateur du portfolio Windows 98 ----------
  // GitHub, LinkedIn et les stores refusent de s'ouvrir dans un cadre : on passe par un nouvel onglet
  if (window.self !== window.top) {
    document.querySelectorAll('a[href^="http"]').forEach(link => { link.target = '_blank'; link.rel = 'noopener'; });
  }

  // ---------- Barre du haut et apparitions ----------
  const nav = document.querySelector('.nav');
  const onScroll = () => nav.classList.toggle('scrolled', scrollY > 10);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); }
    }), { threshold: .12 });
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  } else {
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
  }

  // ---------- Formulaire (Formspree) ----------
  const FORMSPREE_ID = 'xppraprq';
  const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const form = document.getElementById('contact-form');
  const status = form.querySelector('.form-status');
  const say = (key, kind) => { status.textContent = t(key); status.className = 'form-status ' + (kind || ''); };

  form.addEventListener('submit', async e => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    if (!data.name.trim() || !data.message.trim() || !EMAIL.test(data.email.trim())) return say('form.invalid', 'error');
    const button = form.querySelector('button');
    button.disabled = true;
    say('form.sending');
    try {
      const res = await fetch('https://formspree.io/f/' + FORMSPREE_ID, {
        method: 'POST',
        headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!res.ok) throw new Error(res.status);
      form.reset();
      say('form.ok', 'ok');
    } catch (err) {
      say('form.error', 'error');
    } finally {
      button.disabled = false;
    }
  });
})();

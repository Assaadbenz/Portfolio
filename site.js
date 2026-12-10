// Portfolio — petits comportements : thème, copie de l'email, lien de navigation actif.

(function () {
  const root = document.documentElement;
  const toggle = document.getElementById('theme-toggle');
  const toast = document.querySelector('.toast');

  function showToast(message) {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove('show'), 2200);
  }

  // Thème clair / sombre (le thème initial est posé dans le <head>)
  function renderToggle() {
    if (!toggle) return;
    const dark = root.getAttribute('data-theme') === 'dark';
    toggle.innerHTML = `<svg class="icon" aria-hidden="true"><use href="#i-${dark ? 'sun' : 'moon'}"/></svg>`;
    toggle.setAttribute('aria-label', dark ? 'Passer au thème clair' : 'Passer au thème sombre');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#111830' : '#eef0eb');
  }

  if (toggle) {
    renderToggle();
    toggle.addEventListener('click', () => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
      renderToggle();
    });
  }

  // Copier l'adresse email
  document.querySelectorAll('[data-copy]').forEach((button) => {
    button.addEventListener('click', async () => {
      const value = button.getAttribute('data-copy');
      try {
        await navigator.clipboard.writeText(value);
      } catch {
        const input = document.createElement('input');
        input.value = value;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        input.remove();
      }
      button.textContent = 'Copié';
      showToast('Adresse copiée');
      setTimeout(() => { button.textContent = 'Copier'; }, 2000);
    });
  });

  // Lien de navigation correspondant à la section visible
  const links = [...document.querySelectorAll('.nav a[href^="#"]')];
  const sections = links
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sections.length) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        links.forEach((link) => {
          const active = link.getAttribute('href') === `#${entry.target.id}`;
          if (active) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    sections.forEach((section) => observer.observe(section));
    // Retour en haut de page (présentation) : aucun lien actif
    const intro = document.getElementById('a-propos');
    if (intro) observer.observe(intro);
  }
})();

// CV : bouton d'impression et ouverture directe via ?print=true
(function () {
  document.querySelectorAll('[data-print]').forEach((button) => {
    button.addEventListener('click', () => window.print());
  });
  if (new URLSearchParams(location.search).get('print') === 'true') {
    const go = () => setTimeout(() => window.print(), 300);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
    else window.addEventListener('load', go);
  }
})();

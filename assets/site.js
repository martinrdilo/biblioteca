// Lo mínimo del sitio exportado, sin servidor: el estante en pantallas angostas, el índice
// de la clase que sigue al scroll, el tamaño del texto y la barra `/` de la búsqueda.
(() => {
  const narrow = window.matchMedia('(max-width: 980px)');

  // El estante se guarda de 980px para abajo: el botón lo trae encima de la página, el velo
  // y Escape lo cierran, y mientras está guardado no recibe foco (inert).
  const rail = document.getElementById('rail');
  const railToggle = document.querySelector('[data-rail-toggle]');
  const railClose = document.querySelector('[data-rail-close]');
  const railScrim = document.querySelector('[data-rail-scrim]');

  const stashRail = (stash) => {
    if (!rail) return;
    if (stash) rail.setAttribute('inert', '');
    else rail.removeAttribute('inert');
  };

  const setRail = (open) => {
    document.body.classList.toggle('rail-open', open);
    if (railToggle) railToggle.setAttribute('aria-expanded', String(open));
    if (railScrim) railScrim.hidden = !open;
    stashRail(narrow.matches && !open);
    if (open) railClose?.focus();
    else railToggle?.focus();
  };

  if (rail && railToggle) {
    stashRail(narrow.matches);
    railToggle.addEventListener('click', () => setRail(!document.body.classList.contains('rail-open')));
    railClose?.addEventListener('click', () => setRail(false));
    railScrim?.addEventListener('click', () => setRail(false));
    narrow.addEventListener('change', () => {
      document.body.classList.remove('rail-open');
      if (railScrim) railScrim.hidden = true;
      railToggle.setAttribute('aria-expanded', 'false');
      stashRail(narrow.matches);
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && document.body.classList.contains('rail-open')) setRail(false);
    });
    rail.addEventListener('click', (event) => {
      if (!event.target.closest('a')) return;
      document.body.classList.remove('rail-open');
      if (railScrim) railScrim.hidden = true;
      stashRail(narrow.matches);
    });
  }

  // El índice de la clase: la sección que se está leyendo queda marcada.
  const toc = document.querySelector('[data-toc]');
  if (toc && 'IntersectionObserver' in window) {
    const links = new Map(
      Array.from(toc.querySelectorAll('[data-toc-target]'))
        .map((link) => [link.dataset.tocTarget, link])
    );
    const headings = Array.from(document.querySelectorAll('#doc [id]'))
      .filter((node) => links.has(node.id));
    const seen = new Set();
    const mark = (id) => {
      for (const link of links.values()) link.removeAttribute('aria-current');
      links.get(id)?.setAttribute('aria-current', 'true');
    };
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) seen.add(entry.target.id);
        else seen.delete(entry.target.id);
      }
      const visible = headings.map((node) => node.id).filter((id) => seen.has(id));
      if (visible.length) mark(visible[visible.length - 1]);
    }, { rootMargin: '-10% 0px -70% 0px' });
    headings.forEach((node) => observer.observe(node));
  }

  // Tamaño del texto: se recuerda entre clases y solo cambia el cuerpo de la lectura.
  const sizeKey = 'thub-text-size';
  const sizeButtons = Array.from(document.querySelectorAll('[data-text-size]'));
  if (sizeButtons.length) {
    const applySize = (size) => {
      document.documentElement.dataset.textSize = size;
      for (const button of sizeButtons) {
        button.setAttribute('aria-pressed', String(button.dataset.textSize === size));
      }
    };
    let stored = 'normal';
    try { stored = localStorage.getItem(sizeKey) || 'normal'; } catch (error) { /* sin storage */ }
    applySize(['small', 'normal', 'large'].includes(stored) ? stored : 'normal');
    for (const button of sizeButtons) {
      button.addEventListener('click', () => {
        applySize(button.dataset.textSize);
        try { localStorage.setItem(sizeKey, button.dataset.textSize); } catch (error) { /* sin storage */ }
      });
    }
  }

  // `/` enfoca el campo de búsqueda de la página; nunca se dispara mientras alguien escribe.
  document.addEventListener('keydown', (event) => {
    if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
    const active = document.activeElement;
    if (active && (['INPUT', 'TEXTAREA', 'SELECT'].includes(active.tagName) || active.isContentEditable)) {
      return;
    }
    const input = document.querySelector('[data-search-input]')
      || document.querySelector('[data-header-search]');
    if (!input) return;
    event.preventDefault();
    input.focus();
    input.select();
  });

  // La barra de búsqueda del buscador limpia su campo con `Esc`, como la biblioteca.
  const field = document.getElementById('q');
  if (field) {
    field.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (field.value) {
        field.value = '';
        // El buscador escucha `input`: así vuelve a la invitación al vaciar el campo.
        field.dispatchEvent(new Event('input', { bubbles: true }));
        event.preventDefault();
      } else {
        field.blur();
      }
    });
  }
})();

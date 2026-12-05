// El buscador del sitio exportado: busca en el navegador, sin servidor y sin dependencias.
// El índice vive en `assets/indice.js` (window.INDICE): un script, no JSON, porque una página
// abierta desde el disco (file://) puede cargar scripts pero no pedir archivos con fetch.
// Los resultados aparecen mientras se escribe, desde MIN_LETTERS letras.
(() => {
  const box = document.querySelector('[data-search-results]');
  const input = document.querySelector('[data-search-input]');
  if (!box || !input) return;

  const MIN_LETTERS = 3;
  const MAX_SHOWN = 60;
  const WAIT_MS = 120;

  const form = document.querySelector('[data-search-form]');
  const hideWhileSearching = document.querySelectorAll('[data-search-hide]');
  // La invitación que trae la página, para volver a ella cuando se borra la consulta.
  const invite = Array.from(box.childNodes, (node) => node.cloneNode(true));

  const MARKS = /[\u0300-\u036f]/g;
  const fold = (text) => text.normalize('NFD').replace(MARKS, '').toLowerCase();

  let terms = [];
  let query = '';

  const message = (text) => {
    const note = document.createElement('p');
    note.className = 'empty';
    note.textContent = text;
    box.replaceChildren(note);
  };

  // Plegar cambia los largos (una «é» son dos caracteres, una «ß» puede ser tres): el mapa
  // lleva cada índice del texto plegado a su carácter del texto original.
  const foldWithMap = (text) => {
    let folded = '';
    const map = [];
    for (let index = 0; index < text.length; index += 1) {
      const piece = fold(text[index]);
      for (let at = 0; at < piece.length; at += 1) map.push(index);
      folded += piece;
    }
    return { folded, map };
  };

  // Los tramos del texto (en índices originales) que hay que resaltar, sin solaparse.
  const matches = (text) => {
    const { folded, map } = foldWithMap(text);
    const found = [];
    for (const term of terms) {
      let at = folded.indexOf(term);
      while (at >= 0) {
        found.push([map[at], map[at + term.length - 1] + 1]);
        at = folded.indexOf(term, at + term.length);
      }
    }
    found.sort((one, other) => one[0] - other[0]);
    const merged = [];
    for (const range of found) {
      const last = merged[merged.length - 1];
      if (last && range[0] <= last[1]) last[1] = Math.max(last[1], range[1]);
      else merged.push([range[0], range[1]]);
    }
    return merged;
  };

  const marked = (text) => {
    const fragment = document.createDocumentFragment();
    let cursor = 0;
    for (const [start, end] of matches(text)) {
      if (start > cursor) fragment.append(text.slice(cursor, start));
      const mark = document.createElement('mark');
      mark.textContent = text.slice(start, end);
      fragment.append(mark);
      cursor = end;
    }
    if (cursor < text.length) fragment.append(text.slice(cursor));
    return fragment;
  };

  // El fragmento: una ventana de texto alrededor de la primera coincidencia, con todas
  // las palabras de la consulta resaltadas.
  const appendSnippet = (paragraph, text) => {
    const { folded, map } = foldWithMap(text);
    let at = -1;
    for (const term of terms) {
      const index = folded.indexOf(term);
      if (index >= 0 && (at < 0 || index < at)) at = index;
    }
    const center = at >= 0 ? map[at] : 0;
    const from = Math.max(0, center - 90);
    const to = Math.min(text.length, center + 190);
    if (from > 0) paragraph.append('… ');
    paragraph.append(marked(text.slice(from, to)));
    if (to < text.length) paragraph.append(' …');
  };

  const path = (entry) => {
    const line = document.createElement('p');
    line.className = 'path';
    const kind = document.createElement('span');
    kind.className = 'k';
    kind.textContent = 'clase';
    line.append(kind, ' ', entry.coleccion || '');
    if (entry.modulo) {
      const arrow = document.createElement('span');
      arrow.setAttribute('aria-hidden', 'true');
      arrow.textContent = '›';
      const module = document.createElement('span');
      module.textContent = entry.modulo;
      line.append(' ', arrow, ' ', module);
    }
    return line;
  };

  // Las URLs del índice son relativas a la raíz del sitio; esta página puede estar más
  // adentro, así que se resuelven contra la carpeta del propio índice.
  const siteRoot = new URL('..', new URL(box.dataset.indexSrc || 'assets/indice.js', document.baseURI));

  const card = (entry) => {
    const article = document.createElement('article');
    article.className = 'hitrow';
    const title = document.createElement('h3');
    const link = document.createElement('a');
    link.className = 'hitrow__title';
    link.href = new URL(entry.url, siteRoot).href;
    link.textContent = entry.titulo;
    title.append(link);
    const snippet = document.createElement('p');
    snippet.className = 'hitrow__snippet';
    appendSnippet(snippet, entry.texto || '');
    article.append(path(entry), title, snippet);
    return article;
  };

  const render = (hits) => {
    if (!hits.length) {
      message(`Nada coincide con “${query}”. Probá con menos palabras, o sin acentos.`);
      return;
    }
    const section = document.createElement('section');
    section.className = 'res';
    section.setAttribute('aria-label', 'Resultados');
    const heading = document.createElement('h2');
    const hint = document.createElement('span');
    hint.textContent = 'título, colección · módulo y un fragmento';
    heading.textContent = `${hits.length} clase${hits.length === 1 ? '' : 's'} `;
    heading.append(hint);
    const list = document.createElement('div');
    list.className = 'res__list';
    list.append(...hits.slice(0, MAX_SHOWN).map(card));
    section.append(heading, list);
    if (hits.length > MAX_SHOWN) {
      const more = document.createElement('p');
      more.className = 'res__more';
      more.textContent = `Se muestran las primeras ${MAX_SHOWN}: sumá otra palabra para afinar.`;
      section.append(more);
    }
    box.replaceChildren(section);
  };

  // El texto de cada clase se pliega una sola vez, no en cada tecla.
  let folded = null;
  const prepared = () => {
    if (!folded && Array.isArray(window.INDICE)) {
      folded = window.INDICE.map((entry) => ({
        entry,
        haystack: fold([entry.titulo, entry.coleccion, entry.modulo, entry.texto].join(' ')),
        title: fold(entry.titulo || ''),
      }));
    }
    return folded;
  };

  // El índice pesa megas: si la página no lo trajo, se pide la primera vez que hace falta.
  let loading = null;
  const loadIndex = () => {
    if (Array.isArray(window.INDICE)) return Promise.resolve();
    if (!loading) {
      loading = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = box.dataset.indexSrc || 'assets/indice.js';
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('indice'));
        document.head.append(script);
      });
    }
    return loading;
  };

  const showing = (active) => {
    hideWhileSearching.forEach((node) => { node.hidden = active; });
  };

  // La consulta queda en la dirección, así se puede compartir o volver atrás.
  const remember = (value) => {
    const url = new URL(window.location.href);
    if (value) url.searchParams.set('q', value);
    else url.searchParams.delete('q');
    window.history.replaceState(null, '', url);
  };

  const run = async () => {
    query = input.value.trim();
    terms = Array.from(new Set(fold(query).split(/\s+/).filter(Boolean)));
    const letters = terms.join('').length;
    if (letters < MIN_LETTERS) {
      remember('');
      showing(false);
      box.replaceChildren(...invite.map((node) => node.cloneNode(true)));
      return;
    }
    showing(true);
    try {
      await loadIndex();
    } catch (error) {
      message('No se pudo cargar el índice de búsqueda (assets/indice.js). Volvé a exportar el sitio.');
      return;
    }
    const entries = prepared();
    if (!entries) {
      message('No se pudo cargar el índice de búsqueda (assets/indice.js). Volvé a exportar el sitio.');
      return;
    }
    if (input.value.trim() !== query) return; // llegó otra tecla mientras cargaba
    const hits = entries
      .filter((item) => terms.every((term) => item.haystack.includes(term)))
      // Primero las clases que lo nombran en el título; después, el orden de la biblioteca.
      .map((item, order) => ({ item, order, inTitle: terms.every((term) => item.title.includes(term)) }))
      .sort((one, other) => (other.inTitle - one.inTitle) || (one.order - other.order))
      .map(({ item }) => item.entry);
    render(hits);
    remember(query);
  };

  let timer = null;
  input.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(run, WAIT_MS);
  });
  // Los resultados ya están a la vista: Enter no recarga la página.
  if (form) form.addEventListener('submit', (event) => event.preventDefault());

  const initial = (new URLSearchParams(window.location.search).get('q') || '').trim();
  if (initial) {
    input.value = initial;
    run();
  }
})();

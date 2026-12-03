(function () {
  const listEl = document.getElementById('project-list');
  const detailEl = document.getElementById('detail');
  const searchEl = document.getElementById('search');
  const sidebar = document.getElementById('sidebar');
  let projects = [];

  async function load(file, optional) {
    try {
      const res = await fetch(file);
      if (!res.ok) throw new Error(res.status);
      return await res.json();
    } catch (e) {
      if (!optional) throw e;
      return [];
    }
  }

  const id = p => p.owner + '/' + p.name;

  function render() {
    const q = searchEl.value.trim().toLowerCase();
    const shown = projects.filter(p => id(p).toLowerCase().includes(q));
    const groups = [
      ['GitHub projects', shown.filter(p => p.location !== 'laptop')],
      ['Other laptop', shown.filter(p => p.location === 'laptop')]
    ];
    listEl.innerHTML = '';
    const current = decodeURIComponent(location.hash.slice(1));
    for (const [title, items] of groups) {
      const h = document.createElement('div');
      h.className = 'group';
      h.textContent = title + ' (' + items.length + ')';
      listEl.appendChild(h);
      if (!items.length) {
        const e = document.createElement('div');
        e.className = 'empty';
        e.textContent = title === 'Other laptop'
          ? 'None connected yet' : 'No matches';
        listEl.appendChild(e);
      }
      for (const p of items) {
        const b = document.createElement('button');
        b.className = 'item' + (id(p) === current ? ' active' : '');
        const n = document.createElement('span');
        n.textContent = p.name;
        const v = document.createElement('span');
        v.className = 'badge';
        v.textContent = p.visibility;
        b.append(n, v);
        b.onclick = () => { location.hash = encodeURIComponent(id(p)); sidebar.classList.remove('open'); };
        listEl.appendChild(b);
      }
    }
  }

  function field(dl, label, value) {
    const dt = document.createElement('dt'); dt.textContent = label;
    const dd = document.createElement('dd'); dd.textContent = value;
    dl.append(dt, dd);
  }

  function showDetail() {
    const current = decodeURIComponent(location.hash.slice(1));
    const p = projects.find(x => id(x) === current);
    detailEl.innerHTML = '';
    const card = document.createElement('div');
    card.className = 'card';
    if (!p) {
      card.innerHTML = '<h1>Select a project</h1><div class="sub">Pick one from the list on the left.</div>';
    } else {
      const h = document.createElement('h1'); h.textContent = p.name;
      const s = document.createElement('div'); s.className = 'sub'; s.textContent = p.owner;
      const dl = document.createElement('dl');
      field(dl, 'Visibility', p.visibility);
      field(dl, 'Last pushed', p.pushed_at);
      field(dl, 'Location', p.location === 'laptop' ? 'Other laptop' : 'GitHub');
      card.append(h, s, dl);
      if (p.url) {
        const a = document.createElement('a');
        a.className = 'btn'; a.href = p.url; a.target = '_blank'; a.rel = 'noopener';
        a.textContent = 'Open on GitHub';
        card.append(a);
      }
    }
    detailEl.appendChild(card);
  }

  function refresh() { render(); showDetail(); }

  document.getElementById('menu').onclick = () => sidebar.classList.toggle('open');
  searchEl.oninput = render;
  window.onhashchange = refresh;

  Promise.all([load('projects.json', false), load('projects.local.json', true)])
    .then(([a, b]) => {
      projects = a.concat(b).sort((x, y) => y.pushed_at.localeCompare(x.pushed_at));
      refresh();
    })
    .catch(() => {
      detailEl.innerHTML = '<div class="card"><h1>Could not load projects</h1>' +
        '<div class="sub">Serve this folder over HTTP: <code>python3 -m http.server 8000</code></div></div>';
    });
})();

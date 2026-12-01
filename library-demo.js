export function mount(root) {
  let role = 'Member';
  let days = 0;
  let query = '';
  let category = 'All';
  let loans = [];
  const seed = () => [
    ['The Pragmatic Programmer', 'Software'], ['Clean Code', 'Software'],
    ['Design of Everyday Things', 'Design'], ['Computer Networks', 'Engineering'],
    ['Database System Concepts', 'Engineering'], ['The Linux Command Line', 'Systems'],
    ['Algorithms Unlocked', 'Algorithms'], ['Thinking in Systems', 'Systems']
  ].map(([title, kind], id) => ({ id, title, category: kind, available: true }));
  const esc = (value) => String(value).replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' })[character]);
  const today = () => new Date(Date.now() + days * 86400000);
  const formatDate = (date) => date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  let books = seed();

  const render = () => {
    const active = root.contains(document.activeElement) ? document.activeElement : null;
    const activeId = active?.id || '';
    const activeKind = active?.dataset.borrow ? 'borrow' : active?.dataset.return ? 'return' : active?.dataset.remove ? 'remove' : '';
    const activeValue = activeKind ? active.dataset[activeKind] : '';
    const list = books.filter((book) => book.title.toLowerCase().includes(query.toLowerCase()) && (category === 'All' || book.category === category));
    const categories = ['All', ...new Set(books.map((book) => book.category))];
    const overdue = loans.filter((loan) => today() > loan.due);
    const loanList = (entries, heading) => `<section class="loan-panel"><h3>${heading}</h3>${entries.length ? `<ul>${entries.map((loan) => {
      const lateDays = Math.max(0, Math.ceil((today() - loan.due) / 86400000));
      return `<li><b>${esc(loan.title)}</b> · Due ${formatDate(loan.due)} · ${lateDays ? `Overdue by ${lateDays} days · sample fine ৳${lateDays * 10}` : `Due in ${Math.ceil((loan.due - today()) / 86400000)} days`} <button class="loan-return" type="button" data-return="${loan.id}">${role === 'Member' ? 'Return' : 'Mark returned'}</button></li>`;
    }).join('')}</ul>` : '<p>None in this sample session.</p>'}</section>`;

    root.innerHTML = `<p class="eyebrow">Library workflow</p><h2 id="library-title">Library management</h2><p class="prototype-label">Interactive prototype with sample data · Prototype of the concept</p><p class="demo-disclaimer">This prototype demonstrates standard catalog and loan flows. It is not a deployed system and does not assert the real project feature set.</p><div class="demo-toolbar"><label>Role <select id="l-role"><option>Member</option><option>Librarian</option></select></label><label>Search <input id="l-search" value="${esc(query)}"></label><label>Category <select id="l-category">${categories.map((name) => `<option ${category === name ? 'selected' : ''}>${esc(name)}</option>`).join('')}</select></label><button class="button button-secondary" id="l-days" type="button">Simulate +10 days</button><button class="button button-secondary" id="l-reset" type="button">Reset</button></div>${role === 'Librarian' ? '<form class="add-book" id="l-add"><label>Title <input name="title" required maxlength="70"></label><label>Category <input name="category" value="General" required maxlength="30"></label><button class="button button-primary">Add book</button></form>' : ''}<div class="library-grid" aria-live="polite">${list.map((book) => `<article class="book-card"><span class="property-chip">${esc(book.category)}</span><h3>${esc(book.title)}</h3><p>${book.available ? 'Available' : 'On loan'}</p>${role === 'Member' && book.available ? `<button class="button button-primary" type="button" data-borrow="${book.id}">Borrow</button>` : ''}${role === 'Librarian' ? `<button class="button button-secondary" type="button" data-remove="${book.id}">Remove</button>` : ''}</article>`).join('') || '<p>No books match this search.</p>'}</div>${role === 'Member' ? loanList(loans, 'My loans') : loanList(overdue, 'Overdue loans')} ${role === 'Librarian' ? loanList(loans.filter((loan) => !overdue.includes(loan)), 'Current loans') : ''}`;

    root.querySelector('#l-role').value = role;
    root.querySelector('#l-role').onchange = (event) => { role = event.target.value; render(); };
    root.querySelector('#l-search').oninput = (event) => { query = event.target.value; const position = event.target.selectionStart; render(); const input = root.querySelector('#l-search'); input.focus(); input.setSelectionRange(position, position); };
    root.querySelector('#l-category').onchange = (event) => { category = event.target.value; render(); };
    root.querySelector('#l-days').onclick = () => { days += 10; render(); };
    root.querySelector('#l-reset').onclick = () => { role = 'Member'; days = 0; query = ''; category = 'All'; loans = []; books = seed(); render(); };
    root.querySelectorAll('[data-borrow]').forEach((button) => button.onclick = () => {
      const book = books.find((item) => item.id === Number(button.dataset.borrow));
      if (!book || !book.available) return;
      book.available = false;
      const due = new Date(today()); due.setDate(due.getDate() + 14);
      loans.push({ id: book.id, title: book.title, due }); render();
    });
    root.querySelectorAll('[data-return]').forEach((button) => button.onclick = () => {
      const id = Number(button.dataset.return), book = books.find((item) => item.id === id);
      if (book) book.available = true;
      loans = loans.filter((loan) => loan.id !== id); render();
    });
    root.querySelectorAll('[data-remove]').forEach((button) => button.onclick = () => {
      const id = Number(button.dataset.remove); books = books.filter((book) => book.id !== id); render();
    });
    const form = root.querySelector('#l-add');
    if (form) form.onsubmit = (event) => {
      event.preventDefault(); const values = new FormData(form);
      books.push({ id: Date.now(), title: values.get('title').trim(), category: values.get('category').trim(), available: true }); render();
    };
    const selector = activeId ? `#${activeId}` : activeKind ? `[data-${activeKind}="${activeValue}"]` : '';
    const restore = selector ? root.querySelector(selector) : null;
    (restore || (activeKind === 'borrow' ? root.querySelector('[data-borrow]') : null))?.focus({ preventScroll: true });
  };

  render();
}

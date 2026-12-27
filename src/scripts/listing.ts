import {
  countFor,
  matches,
  normalise,
  type Entry,
  type Filters,
} from '../lib/filter';

const listing = document.querySelector<HTMLElement>('[data-listing]')!;
const field = listing.querySelector<HTMLInputElement>('#q');
if (field) start(field);

function start(field: HTMLInputElement) {
  const find = <T extends HTMLElement>(selector: string) =>
    listing.querySelector<T>(selector)!;
  const count = find('[data-count]');
  const none = find('[data-none]');
  const pageNav = find('[data-pages]');
  const pageLabel = find('[data-page-label]');
  const newer = find<HTMLButtonElement>('[data-step="-1"]');
  const older = find<HTMLButtonElement>('[data-step="1"]');
  const chips = [...listing.querySelectorAll<HTMLElement>('[data-group]')];
  const perPage = Number(listing.dataset.perPage);

  const rows = [...listing.querySelectorAll<HTMLElement>('li[data-slug]')];
  const entries: Entry[] = rows.map((row) => ({
    hardware: (row.dataset.hardware ?? '').split(' '),
    tags: (row.dataset.tags ?? '').split(' '),
    text: normalise(row.textContent),
  }));

  const state = { q: '', hardware: '', tag: '', page: 1 };

  function readAddress() {
    const params = new URLSearchParams(location.search);
    const known = (group: 'hardware' | 'tag') => {
      const value = params.get(group) ?? '';
      const exists = chips.some(
        ({ dataset }) => dataset.group === group && dataset.value === value,
      );
      return exists ? value : '';
    };
    state.q = params.get('q') ?? '';
    state.hardware = known('hardware');
    state.tag = known('tag');
    state.page = Number(params.get('page')) || 1;
    field.value = state.q;
  }

  function writeAddress(method: 'pushState' | 'replaceState') {
    const params = new URLSearchParams();
    if (state.q.trim()) params.set('q', state.q.trim());
    if (state.hardware) params.set('hardware', state.hardware);
    if (state.tag) params.set('tag', state.tag);
    if (state.page > 1) params.set('page', String(state.page));
    const query = params.toString();
    history[method](null, '', location.pathname + (query && `?${query}`));
  }

  function draw() {
    const filters: Filters = { ...state, q: state.q.trim() };
    const found = rows.filter((_, index) => matches(entries[index], filters));
    const pages = Math.max(1, Math.ceil(found.length / perPage));
    state.page = Math.min(Math.max(1, Math.trunc(state.page)), pages);

    const visible = new Set(
      found.slice((state.page - 1) * perPage, state.page * perPage),
    );
    for (const row of rows) row.hidden = !visible.has(row);

    for (const chip of chips) {
      const group = chip.dataset.group as 'hardware' | 'tag';
      const value = chip.dataset.value!;
      const total = countFor(entries, filters, { [group]: value });
      chip.setAttribute('aria-pressed', String(state[group] === value));
      chip.querySelector('.n')!.textContent = String(total);
      chip.toggleAttribute('data-empty', total === 0);
    }

    const label = `${found.length} ${found.length === 1 ? 'article' : 'articles'}`;
    if (count.textContent.trim() !== label) count.textContent = label;
    none.hidden = found.length > 0;
    pageNav.hidden = pages < 2;
    pageLabel.textContent = `Page ${state.page} of ${pages}`;
    newer.disabled = state.page === 1;
    older.disabled = state.page === pages;
  }

  // The full text is loaded only when someone searches. Until it arrives, or if
  // it cannot, the search covers what is visible in the list.
  let loading: Promise<void> | undefined;
  const loadText = () =>
    (loading ??= fetch('/search.json')
      .then((response) => response.json())
      .then((texts: Record<string, string>) => {
        rows.forEach((row, index) => {
          entries[index].text += ` ${texts[row.dataset.slug!] ?? ''}`;
        });
        draw();
      })
      .catch(() => {
        loading = undefined;
      }));

  field.addEventListener('focus', loadText, { once: true });
  field.addEventListener('input', () => {
    loadText();
    state.q = field.value;
    state.page = 1;
    draw();
    writeAddress('replaceState');
  });

  for (const chip of chips)
    chip.addEventListener('click', () => {
      const group = chip.dataset.group as 'hardware' | 'tag';
      const value = chip.dataset.value!;
      state[group] = state[group] === value ? '' : value;
      state.page = 1;
      draw();
      writeAddress('pushState');
    });

  for (const button of [newer, older])
    button.addEventListener('click', () => {
      state.page += Number(button.dataset.step);
      draw();
      writeAddress('pushState');
      count.focus({ preventScroll: true });
      count.scrollIntoView();
    });

  window.addEventListener('popstate', () => {
    readAddress();
    draw();
  });

  // The search button in the header leads to /articles#q.
  const focusIfAsked = () => {
    if (location.hash === '#q') field.focus();
  };
  window.addEventListener('hashchange', focusIfAsked);

  readAddress();
  if (state.q) loadText();
  draw();
  focusIfAsked();
}

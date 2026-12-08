// The browser part of the API reference: tabs, copy, search, the section being read, the sign-up link and the
// language (titan-ops features/public-site/design.md#api-reference). The page reads without it.
import { boot } from './language.js';

function wireBoxes() {
  for (const box of document.querySelectorAll('[data-box]')) {
    const tabs = [...box.querySelectorAll('[data-tab]')];
    const panes = [...box.querySelectorAll('[data-pane]')];
    const show = (index) => {
      panes.forEach((pane, position) => { pane.hidden = position !== index; });
      tabs.forEach((tab, position) => { tab.setAttribute('aria-pressed', String(position === index)); });
    };
    tabs.forEach((tab, index) => tab.addEventListener('click', () => show(index)));
    show(0);

    const copy = box.querySelector('[data-copy]');
    const label = copy.textContent;
    copy.addEventListener('click', async () => {
      const pane = panes.find((candidate) => !candidate.hidden);
      try {
        await navigator.clipboard.writeText(pane.textContent);
        copy.textContent = copy.dataset.done;
      } catch {
        copy.textContent = copy.dataset.failed;
      }
      setTimeout(() => { copy.textContent = label; }, 1500);
    });
    copy.hidden = false;
  }
}

function wireSearch() {
  const input = document.querySelector('[data-search]');
  const empty = document.querySelector('[data-no-match]');
  const groups = [...document.querySelectorAll('[data-menu] details')];
  input.addEventListener('input', () => {
    input.parentElement.scrollTop = 0;
    const wanted = input.value.trim().toLowerCase();
    let found = 0;
    for (const group of groups) {
      let inGroup = 0;
      for (const link of group.querySelectorAll('a')) {
        const section = document.getElementById(link.hash.slice(1));
        const hit = wanted === '' || section.textContent.toLowerCase().includes(wanted);
        link.hidden = !hit;
        if (hit) inGroup += 1;
      }
      group.hidden = inGroup === 0;
      if (wanted !== '') group.open = true;
      found += inGroup;
    }
    empty.hidden = found > 0;
  });
}

// The menu is longer than the window: keep the mark inside it, below the search box, without moving the page.
function reveal(menu, link) {
  if (link.hidden || !link.closest('details').open) return;
  const view = menu.getBoundingClientRect();
  const item = link.getBoundingClientRect();
  // 10px: the shadow of the search box covers that much below it.
  const top = menu.querySelector('[data-search]').getBoundingClientRect().bottom + 10;
  if (item.top < top) menu.scrollTop += item.top - top;
  else if (item.bottom > view.bottom) menu.scrollTop += item.bottom - view.bottom;
}

function wireScrollSpy() {
  const menu = document.querySelector('[data-menu]');
  const links = new Map([...document.querySelectorAll('[data-menu] a')].map((link) => [link.hash.slice(1), link]));
  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      for (const link of links.values()) link.removeAttribute('aria-current');
      links.get(entry.target.id).setAttribute('aria-current', 'true');
      reveal(menu, links.get(entry.target.id));
    }
  }, { rootMargin: '0px 0px -75% 0px' });
  for (const id of links.keys()) observer.observe(document.getElementById(id));
}

async function wireSignup() {
  try {
    const response = await fetch('/config.json');
    if (response.status !== 200) return;
    const config = await response.json();
    if (typeof config.portalUrl !== 'string' || !config.portalUrl.startsWith('http')) return;
    for (const link of document.querySelectorAll('[data-signup]')) link.setAttribute('href', config.portalUrl);
  } catch {
    // The link keeps pointing at the docs.
  }
}

boot();
wireBoxes();
wireSearch();
wireScrollSpy();
wireSignup();

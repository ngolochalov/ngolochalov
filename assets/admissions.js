const menu = document.querySelector('.menu');
const nav = document.getElementById('sections');
menu.hidden = false;
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('focusin', event => {
  if (!nav.contains(event.target) && !menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
matchMedia('(max-width: 960px)').addEventListener('change', () => setMenu(false));

// Keep both calendars and all departments available without scripting.
function wireSelection(selector, update) {
  const group = document.querySelector(selector);
  const buttons = [...group.querySelectorAll('button')];
  function choose(active) {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(button === active));
    }
    update(active);
  }
  for (const button of buttons) button.addEventListener('click', () => choose(button));
  group.hidden = false;
  choose(buttons[0]);
}

const calendars = ['budget', 'paid'].map(id => document.getElementById(id));
wireSelection('.switch', active => {
  for (const panel of calendars) {
    panel.querySelector('h4').hidden = true;
    panel.hidden = panel.id !== active.getAttribute('aria-controls');
  }
});
const programs = document.querySelectorAll('.catalog details');
wireSelection('.filters', active => {
  const category = active.dataset.filter;
  for (const program of programs) {
    program.hidden = category !== 'all' && category !== program.dataset.group;
  }
});

function revealSection() {
  const section = document.getElementById(location.hash.slice(1));
  if (section instanceof HTMLDetailsElement) section.open = true;
  if (calendars.includes(section)) {
    document.querySelector(`.switch [aria-controls="${section.id}"]`).click();
    document.getElementById('dates').scrollIntoView();
  }
}
window.addEventListener('hashchange', revealSection);
revealSection();

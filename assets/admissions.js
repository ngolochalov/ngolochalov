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
matchMedia('(max-width: 1099px)').addEventListener('change', () => setMenu(false));

// Keep both calendars and all departments available without scripting.
function wireSelection(selector, update, initial) {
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
  choose(initial || buttons[0]);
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

const planButtons = [...document.querySelectorAll('[data-plan]')];
const answers = [...document.querySelectorAll('#plan-answer article')];
const initialPlan = new URLSearchParams(location.search).get('plan');
wireSelection('.plans-list', active => {
  const index = planButtons.indexOf(active);
  answers.forEach((card, i) => {card.hidden = i !== index;});
}, planButtons.find(button => button.dataset.plan === initialPlan) || planButtons[1]);

// The PDF, slide deck and earlier site all link directly to individual sections.
function revealSection(hash) {
  const section = document.getElementById(hash.slice(1));
  if (!section) return;
  let target = section;
  if (calendars.includes(section)) {
    document.querySelector('.switch [aria-controls="' + section.id + '"]').click();
    target = document.getElementById('dates');
  }
  if (section.id === 'scores') target = document.getElementById('achievements');
  if (section.id === 'admission') target = document.getElementById('apply');
  if (target instanceof HTMLDetailsElement) target.open = true;
  if (target !== section || target instanceof HTMLDetailsElement) target.scrollIntoView();
}
window.addEventListener('hashchange', () => revealSection(location.hash));
document.addEventListener('click', event => {
  const jump = event.target.closest('a[href^="#"]');
  if (jump && jump.hash === location.hash) revealSection(jump.hash);
});
revealSection(location.hash);

const dialog = document.querySelector('dialog');
if (dialog.showModal) {
  for (const link of document.querySelectorAll('.qr')) {
    link.addEventListener('click', event => {
      event.preventDefault();
      dialog.showModal();
    });
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close();
  });
}

const links = [...nav.querySelectorAll('a')];
const destinations = links.map(link => document.getElementById(link.hash.slice(1)));
let active = -1;
function markCurrent() {
  let index = 0;
  const marker = Math.min(220, window.innerHeight * 0.3);
  destinations.forEach((section, i) => {
    if (section.getBoundingClientRect().top <= marker) index = i;
  });
  if (window.innerHeight + scrollY >= document.documentElement.scrollHeight - 4) index = links.length - 1;
  if (index !== active) {
    if (active >= 0) links[active].removeAttribute('aria-current');
    links[index].setAttribute('aria-current', 'location');
    active = index;
  }
}
window.addEventListener('scroll', markCurrent, {passive:true});
window.addEventListener('resize', markCurrent);
markCurrent();

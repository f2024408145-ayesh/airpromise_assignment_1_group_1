// Example air bill
const BASELINE = 0.90, TARGET = 40, FEE = 4000;
const ratio = document.getElementById('ratio');
function updateBill() {
  const now = Number(ratio.value);
  const reduction = Math.floor((1 - now / BASELINE) * 100 + 1e-9); // round down: never bill on a rounded-up figure
  const met = reduction >= TARGET;
  document.getElementById('ratio-out').textContent = now.toFixed(2);
  document.getElementById('reduction').textContent = reduction + '%';
  document.getElementById('due').textContent = met ? 'PKR ' + FEE.toLocaleString('en-US') : 'PKR 0';
  const verdict = document.getElementById('verdict');
  verdict.textContent = met ? 'Target met. This month is billed.' : 'Target missed. This month is free.';
  verdict.classList.toggle('miss', !met);
}
ratio.addEventListener('input', updateBill);
updateBill();

// Innovation tabs (click and arrow keys)
const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab) {
  tabs.forEach(t => {
    const on = t === tab;
    t.setAttribute('aria-selected', on);
    t.tabIndex = on ? 0 : -1;
    document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
  });
}
tabs.forEach((tab, i) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', e => {
    const next = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (next === undefined) return;
    e.preventDefault();
    const target = tabs[(next + tabs.length) % tabs.length];
    selectTab(target);
    target.focus();
  });
});

// Waitlist validation (nothing is sent or stored)
const form = document.getElementById('form');
const status = document.getElementById('status');
const rules = {
  name: v => v.trim().length >= 2 ? '' : 'Enter your name (at least 2 letters).',
  school: v => v.trim().length >= 2 ? '' : 'Enter the school name.',
  role: v => v ? '' : 'Choose your role.',
  rooms: v => /^\d+$/.test(v) && +v >= 1 && +v <= 200 ? '' : 'Enter a whole number from 1 to 200.',
  phone: v => /^(\+92|0)3\d{9}$/.test(v.replace(/[\s-]/g, '')) ? '' : 'Enter a Pakistani mobile number, like 0300 1234567.',
  email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? '' : 'Enter an email like name@example.com.',
  consent: (v, el) => el.checked ? '' : 'Tick the box so we can contact you.'
};
function check(id) {
  const el = document.getElementById(id);
  const message = rules[id](el.value, el);
  document.getElementById(id + '-error').textContent = message;
  el.setAttribute('aria-invalid', Boolean(message));
  el.setAttribute('aria-describedby', id + '-error');
  return !message;
}
Object.keys(rules).forEach(id => {
  const el = document.getElementById(id);
  const recheck = () => { status.textContent = ''; if (el.getAttribute('aria-invalid') === 'true') check(id); };
  el.addEventListener('input', recheck);
  el.addEventListener('change', recheck);
});
form.addEventListener('submit', e => {
  e.preventDefault();
  const bad = Object.keys(rules).filter(id => !check(id));
  if (bad.length) {
    status.textContent = '';
    document.getElementById(bad[0]).focus();
    return;
  }
  form.reset();
  status.textContent = 'All details are valid. This prototype does not send or save them.';
});

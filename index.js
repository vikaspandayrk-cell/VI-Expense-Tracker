const byId = id => document.getElementById(id);
const form = byId('form'), list = byId('list'), filter = byId('filter-category');
const amount = byId('amount'), description = byId('text'), chart = byId('expenseChart');
const notice = byId('notice');
const dollars = cents => (cents / 100).toLocaleString('en-US', {style:'currency',currency:'USD'});
const key = 'transactions';
let rows = [], canSave = true;
try {
  const data = JSON.parse(localStorage.getItem(key) || '[]');
  if (!Array.isArray(data) || data.some(t => !t || !Number.isFinite(t.amount) || typeof t.text !== 'string')) throw Error();
  rows = data;
} catch {
  canSave = false;
  notice.textContent = 'Could not read saved data. New entries will stay in this tab only.';
}

byId('currentDate').textContent = new Date().toLocaleDateString('en-US', {dateStyle:'full'});

function save() {
  if (canSave) try { localStorage.setItem(key, JSON.stringify(rows)); }
  catch { notice.textContent = 'Storage unavailable. Changes are temporary.'; }
  render();
}
function render() {
  list.replaceChildren();
  let income = 0, expenses = 0;
  for (const row of rows) {
    const cents = Math.round(row.amount * 100);
    if (cents > 0) income += cents;
    else expenses -= cents;
    if (filter.value !== 'all' && filter.value !== row.category) continue;
    const li = document.createElement('li');
    li.className = cents < 0 ? 'minus' : 'plus';
    const details = document.createElement('div');
    details.className = 'details';
    const title = document.createElement('strong');
    title.textContent = row.text;
    const meta = document.createElement('span');
    meta.className = 'date-label';
    meta.textContent = row.date + ' · ' + row.category;
    details.append(title, meta);
    const cost = document.createElement('div');
    cost.textContent = (cents > 0 ? '+' : '') + dollars(cents);
    const del = document.createElement('button');
    del.className = 'delete-btn';
    del.textContent = 'Delete';
    del.setAttribute('aria-label','Delete ' + row.text);
    del.onclick = () => { rows = rows.filter(t => t !== row); save(); };
    cost.append(del);
    li.append(details, cost);
    list.prepend(li);
  }
  byId('balance').textContent = dollars(income - expenses);
  byId('money-plus').textContent = '+' + dollars(income);
  byId('money-minus').textContent = '-' + dollars(expenses);
  const ratio = 100 * income / (income + expenses);
  chart.style.background = income + expenses ? 'conic-gradient(var(--success) '+ratio+'%, var(--danger) 0)' : '#334155';
  chart.setAttribute('aria-label', 'Income ' + dollars(income) + ', expenses ' + dollars(expenses));
}
form.onsubmit = event => {
  event.preventDefault();
  const value = amount.valueAsNumber;
  if (!description.value.trim()) return description.focus();
  if (!Number.isFinite(value) || Math.round(value*100) === 0) {
    amount.setCustomValidity('Enter a non-zero amount.');
    amount.reportValidity();
    return;
  }
  rows.push({id: Date.now(), text:description.value.trim(), amount:value, category:byId('category').value, date:new Date().toLocaleDateString()});
  if (filter.value !== byId('category').value) filter.value = 'all';
  save();
  description.value = amount.value = '';
  description.focus();
};
amount.oninput = () => amount.setCustomValidity('');
filter.onchange = render;
render();

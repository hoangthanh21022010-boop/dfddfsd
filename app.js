const $ = (id) => document.getElementById(id);
let games = [];
let selected = '';
let activeTab = 'latest';
const fmt = (value) => value ? new Date(value).toLocaleString('vi-VN') : '—';
const pretty = (value) => JSON.stringify(value ?? null, null, 2);
async function api(path) {
  const response = await fetch(path, { headers: { accept: 'application/json' }, cache: 'no-store' });
  if (!response.ok) throw new Error(`HTTP ${response.status} · ${path}`);
  return response.json();
}
function statusLabel(status) {
  if (status === 'streaming') return 'Đang stream';
  if (status === 'starting') return 'Đang khởi động';
  if (status === 'stopped') return 'Đã dừng';
  if (status === 'error') return 'Lỗi';
  return status || 'Chưa có trạng thái';
}
function renderGames() {
  $('games').innerHTML = games.map(g => `<tr><td><span class="game-name">${escapeHtml(g.name)}</span></td><td><span class="key">${escapeHtml(g.key)}</span></td><td><span class="status ${g.status === 'streaming' ? 'streaming' : g.error ? 'error' : ''}">${escapeHtml(statusLabel(g.status))}</span></td><td>${Number(g.messages || 0).toLocaleString('vi-VN')}</td><td>${fmt(g.lastDataAt)}</td><td><button class="open-detail" data-game="${escapeHtml(g.key)}">Xem JSON ↗</button></td></tr>`).join('') || '<tr><td colspan="6" class="empty">Chưa có game nào.</td></tr>';
  $('games').querySelectorAll('[data-game]').forEach(btn => btn.addEventListener('click', () => selectGame(btn.dataset.game)));
  const select = $('game-select');
  const previous = selected || select.value;
  select.innerHTML = '<option value="">Chọn game</option>' + games.map(g => `<option value="${escapeHtml(g.key)}">${escapeHtml(g.name)}</option>`).join('');
  if (games.some(g => g.key === previous)) select.value = previous;
}
function escapeHtml(value) { return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
async function loadDetail() {
  if (!selected) { $('json-view').textContent = 'Chọn một game để xem dữ liệu JSON.'; return; }
  $('detail-title').textContent = games.find(g => g.key === selected)?.name || selected;
  $('json-view').textContent = 'Đang tải…';
  try { const result = await api(`/games/${encodeURIComponent(selected)}/${activeTab}${activeTab === 'history' || activeTab === 'results' ? '?limit=100' : ''}`); $('json-view').textContent = pretty(result); }
  catch (error) { $('json-view').textContent = error.message; }
}
async function selectGame(key) { selected = key; $('game-select').value = key; await loadDetail(); }
async function refresh() {
  $('system-status').textContent = 'Đang cập nhật…';
  try {
    const health = await api('/health'); games = health.games || [];
    $('total-games').textContent = games.length;
    $('streaming').textContent = games.filter(g => g.status === 'streaming').length;
    $('messages').textContent = games.reduce((sum, g) => sum + Number(g.messages || 0), 0).toLocaleString('vi-VN');
    $('storage').textContent = health.storageError ? 'Lỗi' : 'OK';
    $('storage-note').textContent = health.storageError || 'Không ghi nhận lỗi lưu trữ';
    $('system-status').textContent = health.storageError ? 'Có cảnh báo lưu trữ' : 'API đang hoạt động';
    $('updated').textContent = `Cập nhật ${new Date().toLocaleTimeString('vi-VN')}`;
    renderGames();
    if (selected) await loadDetail();
  } catch (error) { $('system-status').textContent = `Mất kết nối: ${error.message}`; }
}
$('refresh').addEventListener('click', refresh);
$('game-select').addEventListener('change', e => selectGame(e.target.value));
document.querySelectorAll('[data-tab]').forEach(button => button.addEventListener('click', () => {
  activeTab = button.dataset.tab;
  document.querySelectorAll('[data-tab]').forEach(x => x.classList.toggle('active', x === button));
  loadDetail();
}));
document.querySelectorAll('[data-copy]').forEach(button => button.addEventListener('click', async () => {
  const key = selected || 'tai-xiu';
  const path = button.dataset.copy.replace('{key}', key);
  const full = location.origin + path;
  try { await navigator.clipboard.writeText(full); button.textContent = 'Đã copy'; setTimeout(() => button.textContent = 'Copy', 1200); }
  catch { window.prompt('Sao chép endpoint:', full); }
}));
$('clock').textContent = new Date().toLocaleDateString('vi-VN');
refresh();
setInterval(refresh, 10000);

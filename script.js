const API_URL = 'https://api.holyworld.me/v1/events';

const SOURCES = [
  { url: 'https://hw-proxy.gibadullinismail.workers.dev/?url=', encode: true }
];

const LOOT_MAP = {
  'SHIP': { title: '🚢 Таинственный корабль', desc: 'Игроки открывают бочки в трюме, используя отмычки у капитана.', loot: ['Отмычки', 'Пиратский клад', 'Ресурсы'], tips: 'Секретная отмычка имеет случайную редкость.', details: 'Редкости: Обычный, Зажиточный, Роскошный.' },
  'CARGO': { title: '📦 Таинственный груз', desc: 'Груз падает с неба в виде шалкеров.', loot: ['Мирный', 'Взрывной', 'Смертельный'], tips: 'Лутать только в броне.', details: 'Смертельный — самый прибыльный.' },
  'FLOWER': { title: '🌸 Цветочная поляна', desc: 'Локация, где появляются цветы. Нужны ножницы.', loot: ['Ценные предметы', 'Ресурсы'], tips: 'Ножницы выдает NPC.', details: 'Цветы появляются случайно.' },
  'CONTAINER': { title: '🗃️ Контейнер', desc: 'Шалкеровый ящик (/container).', loot: ['Предметы', 'Ресурсы', 'Валюта'], tips: 'Можно купить личный.', details: 'Лут улучшается каждый день.' },
  'MINE': { title: '⛏️ Смертельная шахта', desc: 'Область с обсидианом и обломками.', loot: ['Ресурсы', 'Обломки'], tips: 'Кирка перемещается.', details: 'Запрещен эндер-жемчуг.' },
  'PACKAGE': { title: '📦 Посылка', desc: 'Награда за онлайн.', loot: ['1 уровень', '2 уровень', '3 уровень', 'Аирдроп'], tips: '10 секунд на лутание.', details: 'Обычные сбрасываются.' },
  'TYPO': { title: '🧪 Опытный Тыпо', desc: 'Собирай пузырьки.', loot: ['Опыт', 'Сундук'], tips: 'В невидимости не работает.', details: 'Длится 25-45 минут.' },
  'TREASURE': { title: '💰 Сокровищница', desc: 'Структура с сундуками.', loot: ['Материалы', 'Талисманы'], tips: 'Взрывай блок привата.', details: 'Ищи с компасом.' },
  'CUBE': { title: '🎲 Кубик', desc: 'Легендарный куб.', loot: ['Легендарные предметы'], tips: 'Беги первым.', details: 'Редкое событие.' }
};

const el = { 
  status: document.getElementById('status'), 
  list: document.getElementById('list'), 
  search: document.getElementById('search'), 
  refresh: document.getElementById('refresh'),
  wikiList: document.getElementById('wikiList'),
  rangeFilters: document.getElementById('rangeFilters')
};

let allData = {}, filterText = '', currentRange = 'all';
let knownEvents = new Set(); // Хранилище уже известных ивентов

function setStatus(text, isError = false) {
  el.status.textContent = text;
  el.status.className = 'status' + (isError ? ' error' : '');
}

async function fetchWithTimeout(url, timeout = 5000) {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal, cache: 'no-store' });
    clearTimeout(id);
    return response;
  } catch (error) {
    clearTimeout(id);
    throw error;
  }
}

async function fetchWithFallback() {
  for (let i = 0; i < SOURCES.length; i++) {
    const source = SOURCES[i];
    const target = source.encode ? source.url + encodeURIComponent(API_URL) : source.url;
    try {
      const res = await fetchWithTimeout(target, 5000);
      if (res.ok) return await res.json();
    } catch (e) {}
  }
  throw new Error('Не удалось загрузить данные.');
}

// Функция проверки новых ивентов
function checkForNewEvents(newData) {
  const currentEvents = new Set();
  let newEventNames = [];

  // Собираем все текущие ивенты
  for (const server in newData) {
    newData[server].forEach(ev => {
      // Уникальный ключ: название сервера + уникальный ID ивента
      const uniqueId = `${server}_${ev.instanceId}`;
      currentEvents.add(uniqueId);

      // Если такого ивента не было в прошлый раз — он новый
      if (!knownEvents.has(uniqueId)) {
        const name = ev.metadata?.displayName || ev.id || 'Ивент';
        newEventNames.push(`${name} (${server})`);
      }
    });
  }

  // Обновляем список известных ивентов
  knownEvents = currentEvents;

  // Если есть новые ивенты, показываем пуш
  if (newEventNames.length > 0 && Notification.permission === 'granted') {
    new Notification('HolyWorld: Новый ивент!', {
      body: newEventNames.join('\n'),
      icon: 'https://wiki.holyworld.me/favicon.ico'
    });
    document.title = `(${newEventNames.length}) HolyWorld Ивенты`;
    setTimeout(() => { document.title = 'HolyWorld Ивенты'; }, 5000);
  }
}

async function loadEvents() {
  setStatus('Загрузка...');
  el.refresh.disabled = true;
  try {
    const newData = await fetchWithFallback();
    checkForNewEvents(newData); // Проверяем на новинки
    allData = newData;
    render();
    const total = Object.values(allData).reduce((a, b) => a + b.length, 0);
    setStatus(`Обновлено: ${new Date().toLocaleTimeString()} · Ивентов: ${total}`);
  } catch (e) {
    setStatus('Ошибка: ' + e.message, true);
  } finally {
    el.refresh.disabled = false;
  }
}

function getRareClass(rare) {
  if (!rare) return 'rare-common';
  const r = rare.toLowerCase();
  if (r.includes('legend') || r.includes('roskoshni') || r.includes('légend')) return 'rare-legendary';
  if (r.includes('epic') || r.includes('mystic') || r.includes('эпик')) return 'rare-epic';
  if (r.includes('rare') || r.includes('redk') || r.includes('редк')) return 'rare-rare';
  return 'rare-common';
}

function getEventType(apiId, displayName) {
  const id = String(apiId || '').toLowerCase();
  const name = String(displayName || '').toLowerCase();

  if (id.includes('ship') || name.includes('корабл')) return 'SHIP';
  if (id.includes('cargo') || name.includes('груз')) return 'CARGO';
  if (id.includes('flower') || name.includes('цвет') || name.includes('полян')) return 'FLOWER';
  if (id.includes('container') || name.includes('контейнер')) return 'CONTAINER';
  if (id.includes('mine') || name.includes('шахт')) return 'MINE';
  if (id.includes('package') || name.includes('посылк')) return 'PACKAGE';
  if (id.includes('typo') || name.includes('тыпо')) return 'TYPO';
  if (id.includes('treasure') || name.includes('сокровищ')) return 'TREASURE';
  if (id.includes('cube') || name.includes('куб')) return 'CUBE';

  return 'UNKNOWN';
}

function isServerInRange(serverName, range) {
  if (range === 'all') return true;
  
  const match = serverName.match(/_(\d+)$/);
  if (!match) return false;

  const serverNum = parseInt(match[1], 10);

  if (range === '1-7') return serverNum >= 1 && serverNum <= 7;
  if (range === '8-17') return serverNum >= 8 && serverNum <= 17;
  if (range === '18-24') return serverNum >= 18 && serverNum <= 24;
  if (range === '25-30') return serverNum >= 25 && serverNum <= 30;

  return true;
}

function render() {
  el.list.innerHTML = '';
  const servers = Object.keys(allData).sort();
  let shownServers = 0;
  
  for (const server of servers) {
    if (!isServerInRange(server, currentRange)) continue;

    const events = (allData[server] || []).filter(ev => {
      const name = ev.metadata?.displayName || ev.id || '';
      if (filterText && !name.toLowerCase().includes(filterText)) return false;
      return true;
    });
    
    if (events.length === 0) continue;
    shownServers++;
    
    const card = document.createElement('div');
    card.className = 'server-card';
    card.style.animationDelay = (shownServers * 0.03) + 's';
    
    const header = document.createElement('div');
    header.className = 'card-header';
    header.innerHTML = `<span>${server}</span><span class="badge">${events.length}</span>`;
    
    const eventsList = document.createElement('div');
    eventsList.className = 'events-list';
    
    events.forEach(ev => {
      const name = ev.metadata?.displayName || ev.id || 'Ивент';
      const rare = ev.metadata?.rare || '';
      const rareClass = getRareClass(rare);
      
      const btn = document.createElement('button');
      btn.className = 'event-btn';
      btn.innerHTML = `<span class="name">${escapeHtml(name)}</span>
        ${rare ? `<span class="rare-tag ${rareClass}">${escapeHtml(rare.replace(/_/g, ' '))}</span>` : ''}`;
        
      const details = document.createElement('div');
      details.className = 'details-box';
      details.style.display = 'none';
      
      const type = getEventType(ev.id, name);
      const info = LOOT_MAP[type];
      
      if (info) {
        let html = `<h4>${escapeHtml(info.title)}</h4><p>${escapeHtml(info.desc)}</p>`;
        html += `<h4>Возможный лут</h4><ul>${info.loot.map(l => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`;
        details.innerHTML = html;
      } else {
        details.innerHTML = `<p>Информация о луте пока недоступна. (ID: <b>${escapeHtml(ev.id)}</b>)</p>`;
      }
      
      btn.onclick = () => {
        eventsList.querySelectorAll('.details-box').forEach(d => { if (d !== details) d.style.display = 'none'; });
        eventsList.querySelectorAll('.event-btn').forEach(b => { if (b !== btn) b.classList.remove('active'); });
        const isHidden = details.style.display === 'none';
        details.style.display = isHidden ? 'block' : 'none';
        btn.classList.toggle('active', isHidden);
      };
      
      eventsList.appendChild(btn);
      eventsList.appendChild(details);
    });
    
    card.appendChild(header);
    card.appendChild(eventsList);
    el.list.appendChild(card);
  }
  
  if (shownServers === 0) {
    el.list.innerHTML = `<div class="empty">Ивентов в этом диапазоне сейчас нет.</div>`;
  }
}

function renderWiki() {
  el.wikiList.innerHTML = '';
  Object.values(LOOT_MAP).forEach(item => {
    const card = document.createElement('div');
    card.className = 'wiki-card';
    let html = `<h3>${escapeHtml(item.title)}</h3><p>${escapeHtml(item.desc)}</p><h4>📜 Что можно получить:</h4><ul>${item.loot.map(l => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`;
    if (item.details) html += `<h4>⚙️ Механика:</h4><p style="font-size: 13px; color: #999;">${escapeHtml(item.details)}</p>`;
    if (item.tips) html += `<div class="tips">💡 <b>Совет:</b> ${escapeHtml(item.tips)}</div>`;
    card.innerHTML = html;
    el.wikiList.appendChild(card);
  });
}

function escapeHtml(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.onclick = (e) => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    e.target.classList.add('active');
    document.getElementById('tab-' + e.target.dataset.tab).classList.add('active');
  };
});

el.refresh.onclick = loadEvents;
el.search.oninput = (e) => { filterText = e.target.value.trim().toLowerCase(); render(); };

if (el.rangeFilters) {
  el.rangeFilters.addEventListener('click', (e) => {
    if (!e.target.classList.contains('filter-btn')) return;
    el.rangeFilters.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    currentRange = e.target.dataset.range;
    render();
  });
}

if ("Notification" in window && Notification.permission === "default") {
    Notification.requestPermission();
}

loadEvents();
renderWiki();
setInterval(loadEvents, 60000);

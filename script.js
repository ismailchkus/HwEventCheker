const API_URL = 'https://api.holyworld.me/v1/events';

const SOURCES = [
  { url: 'https://hw-proxy.gibadullinismail.workers.dev/?url=', encode: true }
];

// МАКСИМАЛЬНО ПОДРОБНАЯ БАЗА ЗНАНИЙ (ОЧИЩЕНА ОТ ССЫЛОК)
const LOOT_MAP = {
  'SHIP': {
    title: '🚢 Таинственный корабль',
    desc: 'Серверный ивент, где игроки открывают бочки в трюме корабля, используя отмычки у капитана. Чем выше редкость корабля, тем быстрее капитан спавнит отмычки и тем лучше лут.',
    loot: [
      'Пиратский клад (открывается 4 Уникальными отмычками) — наиболее ценные награды',
      'Различные ценные предметы и ресурсы из бочек (зависит от редкости отмычки)',
      'Сами отмычки (Обычная, Редкая, Секретная, Уникальная) — можно сейвить и продавать на аукционе'
    ],
    tips: 'Секретная отмычка имеет случайную редкость, которую узнаешь только открыв бочку. Отмычки можно копить и открывать, когда онлайн высокий — это не зависит от онлайна.',
    details: 'Редкости корабля: Обычный, Зажиточный, Роскошный. Пиратский клад находится в задней части корабля.'
  },
  'CARGO': {
    title: '📦 Таинственный груз',
    desc: 'Груз падает с неба в виде шалкеров. Игроки борются за них, чтобы забрать ценные ресурсы. Ценность лута напрямую зависит от типа груза.',
    loot: [
      'Мирный: базовые ресурсы (PvP отключено в радиусе, отмеченном синими блоками)',
      'Взрывной: средний лут, но при открытии происходит взрыв, наносящий урон и отбрасывающий',
      'Смертельный: наиболее редкие и ценные предметы, но хранилища находятся в яме, выход только через паркур'
    ],
    tips: 'Лутать груз только в зачарованной броне и с большим запасом золотых яблок. Вокруг спавнятся блоки лавы и магмы. У вас есть 10 секунд, чтобы забрать лут первым.',
    details: 'Тип груза влияет на риск. Смертельный — самый прибыльный, но и самый опасный.'
  },
  'FLOWER': {
    title: '🌸 Цветочная поляна',
    desc: 'Локация с большим деревом в центре, где периодически появляются специальные цветы. Для сбора требуются особые ножницы, которые выдает NPC на ивенте.',
    loot: [
      'Случайные ценные предметы из пула ивента',
      'Ресурсы',
      'Особые награды (зависит от фазы ивента)'
    ],
    tips: 'Обычные инструменты не работают с ивентовыми цветами. Каждый собранный цветок дает случайную награду из пула ценных предметов.',
    details: 'Цветы появляются через случайные интервалы. Количество и типы цветов варьируются.'
  },
  'CONTAINER': {
    title: '🗃️ Контейнер',
    desc: 'Структура в мире, представляющая собой шалкеровый ящик с механикой работы контейнера из /container. Можно купить личный контейнер, который откроете только вы.',
    loot: [
      'Кастомные предметы',
      'Редкие ресурсы',
      'Игровая валюта (монеты, сапфиры, коины)',
      'Взрывчатые вещества (C4, динамит)',
      'Зачарованные предметы'
    ],
    tips: 'С каждым днем вайпа лут в контейнерах становится лучше. Можно купить личный контейнер на сайте сервера и открыть через /container.',
    details: 'Альтернативное открытие контейнеров доступно каждому игроку.'
  },
  'MINE': {
    title: '⛏️ Смертельная шахта',
    desc: 'Область в земле, доверху заполненная блоками обсидиана, плачущего обсидиана и древних обломков. Ломая эти блоки, вы получаете ценный лут.',
    loot: [
      'Ценные ресурсы за блоки',
      'Древние обломки (маленький шанс)',
      'Возможны негативные эффекты'
    ],
    tips: 'Будьте осторожны: при вскапывании кирка перемещается в другой слот инвентаря. На ивенте запрещены Эндер-жемчуг и плоды хоруса.',
    details: 'Отличный способ разбогатеть, но с риском для жизни.'
  },
  'PACKAGE': {
    title: '📦 Посылка',
    desc: 'Награда за время вашего онлайна (включая AFK). Чем дольше играете, тем чаще получаете посылки. Можно накопить и открыть в любой момент.',
    loot: [
      '1 уровень (всем): обычные предметы',
      '2 уровень (от доната Ultra): улучшенный лут',
      '3 уровень (от доната Platinum): редкие предметы',
      'Аирдроп: лучший лут (сохраняется после вайпа)'
    ],
    tips: 'После появления сундука у вас есть 10 секунд, чтобы забрать лут только вам. Если никто не открыл сундук за 5 минут, он исчезает, а лут выпадает на землю.',
    details: 'Накопленные обычные посылки сбрасываются каждый вайп, а аирдропы сохраняются.'
  },
  'TYPO': {
    title: '🧪 Опытный Тыпо',
    desc: 'Собирай пузырьки опыта, следуя за NPC по имени Тыпо. Человек с пузырьком в радиусе 15 блоков каждую секунду получает 5 очков опыта. Если пузырьков 2 — 10 очков, 3 — 15 и т.д.',
    loot: [
      'Опыт (до 275 уровней при соло-фарме)',
      'Сундук с ценным лутом после исчезновения Тыпо'
    ],
    tips: 'Лутать опыт в невидимости не получится — игрок подсвечивается. Время существования ивента — 25-45 минут.',
    details: 'Количество опыта не зависит от онлайна. Пузырьки нельзя сейвить (в отличие от отмычек).'
  },
  'TREASURE': {
    title: '💰 Сокровищница',
    desc: 'Особая структура, где блок региона охраняет сундуки с ценным лутом. Для доступа нужно уничтожить блок привата динамитом (Якорь — С4 или Разрывной волной, Магнетит — любым динамитом).',
    loot: [
      'Редкие материалы',
      'Кастомные предметы',
      'Сферы и талисманы',
      'Взрывчатые вещества'
    ],
    tips: 'Сокровищницы генерируются случайно по миру. Ищи с помощью специального компаса. Лут не зависит от онлайна.',
    details: 'Существует 8+ видов сокровищниц. Чем сложнее вскрытие, тем ценнее содержимое.'
  },
  'CUBE': {
    title: '🎲 Кубик (Таинственный куб)',
    desc: 'Редкое событие, при котором на сервере появляется легендарный куб. При его активации или разрушении выпадают ценные награды.',
    loot: [
      'Легендарные предметы',
      'Случайные ценные награды',
      'Тыковки (во время Хэллоуинского вайпа)'
    ],
    tips: 'Если увидел куб — беги к нему первым, за него часто идут ожесточенные бои.',
    details: 'Точный список лута не раскрывается администрацией, но он относится к категории легендарных.'
  }
};

const el = { 
  status: document.getElementById('status'), 
  list: document.getElementById('list'), 
  search: document.getElementById('search'), 
  serverFilter: document.getElementById('serverFilter'), 
  refresh: document.getElementById('refresh'),
  eventFilters: document.getElementById('eventFilters'),
  modeFilters: document.getElementById('modeFilters'),
  wikiList: document.getElementById('wikiList')
};

let allData = {}, filterText = '', filterServer = '', filterEventType = 'all', filterMode = 'all';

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
    } catch (e) {
      console.warn(`Источник ${i + 1} не ответил.`);
    }
  }
  throw new Error('Не удалось загрузить данные.');
}

async function loadEvents() {
  setStatus('Загрузка...');
  el.refresh.disabled = true;
  try {
    allData = await fetchWithFallback();
    updateServerFilter();
    render();
    const total = Object.values(allData).reduce((a, b) => a + b.length, 0);
    setStatus(`Обновлено: ${new Date().toLocaleTimeString()} · Ивентов: ${total}`);
  } catch (e) {
    setStatus('Ошибка: ' + e.message, true);
  } finally {
    el.refresh.disabled = false;
  }
}

function updateServerFilter() {
  const current = el.serverFilter.value;
  const servers = Object.keys(allData).sort();
  el.serverFilter.innerHTML = '<option value="">Все серверы</option>' + 
    servers.map(s => `<option value="${s}">${s}</option>`).join('');
  if (servers.includes(current)) el.serverFilter.value = current;
}

function getRareClass(rare) {
  if (!rare) return 'rare-common';
  const r = rare.toLowerCase();
  if (r.includes('legend') || r.includes('ship_roskoshni') || r.includes('légend')) return 'rare-legendary';
  if (r.includes('epic') || r.includes('mystic') || r.includes('эпик')) return 'rare-epic';
  if (r.includes('rare') || r.includes('redk') || r.includes('редк')) return 'rare-rare';
  return 'rare-common';
}

function getEventType(apiId, displayName) {
  const id = (apiId || '').toLowerCase().trim();
  const name = (displayName || '').toLowerCase().trim();
  if (id.includes('ship') || name.includes('корабл')) return 'SHIP';
  if (id.includes('cargo') || name.includes('груз')) return 'CARGO';
  if (id.includes('flower') || name.includes('цвет') || name.includes('полян')) return 'FLOWER';
  if (id.includes('container') || name.includes('контейнер')) return 'CONTAINER';
  if (id.includes('mine') || name.includes('шахт')) return 'MINE';
  if (id.includes('package') || name.includes('посылк')) return 'PACKAGE';
  if (id.includes('typo') || name.includes('тыпо')) return 'TYPO';
  if (id.includes('treasure') || name.includes('сокровищ')) return 'TREASURE';
  if (id.includes('cube') || name.includes('куб')) return 'CUBE';
  return null;
}

function getServerMode(serverName) {
  const s = (serverName || '').toLowerCase();
  if (s.includes('solo')) return 'solo';
  if (s.includes('duo')) return 'duo';
  if (s.includes('trio')) return 'trio';
  if (s.includes('clan')) return 'clan';
  return 'other';
}

function render() {
  el.list.innerHTML = '';
  const servers = Object.keys(allData).sort();
  let shownServers = 0;
  
  for (const server of servers) {
    if (filterServer && server !== filterServer) continue;
    if (filterMode !== 'all' && getServerMode(server) !== filterMode) continue;
    
    const events = (allData[server] || []).filter(ev => {
      const name = ev.metadata?.displayName || ev.id || '';
      if (filterText && !name.toLowerCase().includes(filterText)) return false;
      if (filterEventType !== 'all' && getEventType(ev.id, name) !== filterEventType) return false;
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
      const info = type ? LOOT_MAP[type] : null;
      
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
    el.list.innerHTML = '<div class="empty">Ивенты не найдены. Попробуй изменить фильтр.</div>';
  }
}

function renderWiki() {
  el.wikiList.innerHTML = '';
  Object.values(LOOT_MAP).forEach(item => {
    const card = document.createElement('div');
    card.className = 'wiki-card';
    
    let html = `<h3>${escapeHtml(item.title)}</h3>`;
    html += `<p>${escapeHtml(item.desc)}</p>`;
    
    html += `<h4>📜 Что можно получить (полный список):</h4>`;
    html += `<ul>${item.loot.map(l => `<li>${escapeHtml(l)}</li>`).join('')}</ul>`;
    
    if (item.details) {
      html += `<h4>⚙️ Механика и детали:</h4>`;
      html += `<p style="font-size: 13px; color: #999;">${escapeHtml(item.details)}</p>`;
    }
    
    if (item.tips) {
      html += `<div class="tips">💡 <b>Совет:</b> ${escapeHtml(item.tips)}</div>`;
    }
    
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
el.serverFilter.onchange = (e) => { filterServer = e.target.value; render(); };

el.eventFilters.addEventListener('click', (e) => {
  if (!e.target.classList.contains('filter-btn')) return;
  el.eventFilters.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  e.target.classList.add('active');
  filterEventType = e.target.dataset.filter;
  render();
});

el.modeFilters.addEventListener('click', (e) => {
  if (!e.target.classList.contains('filter-btn')) return;
  el.modeFilters.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
  e.target.classList.add('active');
  filterMode = e.target.dataset.mode;
  render();
});

loadEvents();
renderWiki();
setInterval(loadEvents, 60000);

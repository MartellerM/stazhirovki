const budgets=[
  {name:'Продукты',icon:'◒',cls:'food',spent:28400,limit:40000},
  {name:'Дом и квартира',icon:'⌂',cls:'home',spent:37100,limit:45000},
  {name:'Транспорт',icon:'⌁',cls:'transport',spent:12600,limit:18000},
  {name:'Рестораны',icon:'♨',cls:'fun',spent:23000,limit:20000}
];
let operations=[
  {name:'Перекрёсток',cat:'Продукты',date:'Сегодня, 09:42',account:'Основная карта',amount:-3480,source:'Банк',cls:'food',icon:'◒'},
  {name:'Зарплата',cat:'Доход',date:'15 ноября',account:'Основная карта',amount:185000,source:'1С',cls:'income',icon:'↙'},
  {name:'Яндекс Go',cat:'Транспорт',date:'14 ноября',account:'Основная карта',amount:-1260,source:'Бот',cls:'transport',icon:'⌁'},
  {name:'Кофемания',cat:'Рестораны',date:'13 ноября',account:'Основная карта',amount:-4850,source:'AI',cls:'fun',icon:'♨'},
  {name:'ЖКХ',cat:'Дом',date:'10 ноября',account:'Основная карта',amount:-9150,source:'1С',cls:'home',icon:'⌂'},
  {name:'Подарок',cat:'Доход',date:'8 ноября',account:'Наличные',amount:5000,source:'AI',cls:'income',icon:'↙'},
  {name:'Лента',cat:'Продукты',date:'6 ноября',account:'Основная карта',amount:-7240,source:'Импорт',cls:'food',icon:'◒'},
  {name:'Кино',cat:'Развлечения',date:'2 ноября',account:'Основная карта',amount:-1900,source:'Бот',cls:'fun',icon:'◇'}
];
const money=n=>new Intl.NumberFormat('ru-RU').format(Math.abs(n))+' ₽';
function renderBudgets(){
  document.querySelector('#budget-list').innerHTML=budgets.map(b=>`<div class="budget-row"><div class="label"><span class="category-icon ${b.cls}">${b.icon}</span><b>${b.name}</b></div><div class="values">${money(b.spent)} из ${money(b.limit)}</div><div class="progress ${b.spent>b.limit?'over':''}"><span style="width:${Math.min(100,b.spent/b.limit*100)}%"></span></div></div>`).join('');
  document.querySelector('#budget-detail').innerHTML=budgets.map(b=>`<div class="budget-detail-row ${b.spent>b.limit?'over':''}"><div class="label"><span class="category-icon ${b.cls}">${b.icon}</span> <b>${b.name}</b></div><div class="meter"><span style="width:${Math.min(100,b.spent/b.limit*100)}%"></span></div><span>${money(b.spent)}</span><b>${Math.round(b.spent/b.limit*100)}%</b></div>`).join('');
}
function transactionHtml(o){return `<div class="transaction"><span class="category-icon ${o.cls}">${o.icon}</span><div><b>${o.name}</b><small>${o.date} · ${o.cat}</small></div><strong class="${o.amount>0?'in':''}">${o.amount>0?'+':'−'}${money(o.amount)}</strong></div>`}
function renderOperations(filter='all',search=''){
  document.querySelector('#recent-list').innerHTML=operations.slice(0,4).map(transactionHtml).join('');
  const list=operations.filter(o=>(filter==='all'||o.cat===filter)&&o.name.toLowerCase().includes(search.toLowerCase()));
  document.querySelector('#operations-table').innerHTML=`<div class="data-row header"><span>Операция</span><span>Счёт</span><span>Источник</span><span>Сумма</span></div>`+list.map(o=>`<div class="data-row"><div class="operation-name"><span class="category-icon ${o.cls}">${o.icon}</span><div><b>${o.name}</b><small>${o.date} · ${o.cat}</small></div></div><span>${o.account}</span><span class="source">${o.source}</span><strong class="${o.amount>0?'good':''}">${o.amount>0?'+':'−'}${money(o.amount)}</strong></div>`).join('');
}
renderBudgets();renderOperations();
async function loadSystemStatus(){
  try{const [ai,onec]=await Promise.all([fetch('/api/status').then(r=>r.json()),fetch('/api/1c/status').then(r=>r.json())]);
    document.querySelector('#ai-status').textContent=ai.configured?'YandexGPT подключён · работает без VPN':'Демо-режим · добавьте ключ YandexGPT';
    document.querySelector('#onec-status').textContent=onec.connected?'1С подключена':'Демо-база 1С';
    document.querySelector('#onec-detail').textContent=onec.connected?(onec.base||'HTTP-сервис отвечает'):'Укажите адрес HTTP-сервиса';
  }catch(e){document.querySelector('#ai-status').textContent='Автономный режим';document.querySelector('#onec-status').textContent='Демо-база 1С';document.querySelector('#onec-detail').textContent='Сервер недоступен'}
}
loadSystemStatus();
const titles={overview:['17 ноября 2026','Доброе утро, Анна'],operations:['ЕДИНАЯ БАЗА 1С','Операции семьи'],budget:['НОЯБРЬ 2026','План и факт'],import:['БАНКОВСКИЕ ДАННЫЕ','Импорт выписки'],assistant:['БЕЗОПАСНЫЙ TOOL CALLING','AI-помощник']};
function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));document.querySelectorAll('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.view===id));document.querySelector('#eyebrow').textContent=titles[id][0];document.querySelector('#page-title').textContent=titles[id][1];if(innerWidth<651)scrollTo({top:0,behavior:'smooth'})}
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));document.querySelectorAll('[data-view-jump]').forEach(b=>b.onclick=()=>showView(b.dataset.viewJump));document.querySelector('[data-view-link]').onclick=e=>{e.preventDefault();showView('overview')};
const backdrop=document.querySelector('#modal-backdrop'),opModal=document.querySelector('#operation-modal'),confirmModal=document.querySelector('#confirm-modal');
function openModal(which){backdrop.classList.remove('hidden');opModal.classList.toggle('hidden',which!=='operation');confirmModal.classList.toggle('hidden',which!=='confirm')}
function closeModal(){backdrop.classList.add('hidden')}
document.querySelector('#quick-add').onclick=()=>openModal('operation');document.querySelectorAll('[data-close]').forEach(b=>b.onclick=closeModal);backdrop.onclick=e=>{if(e.target===backdrop)closeModal()};
function toast(title,text){const t=document.querySelector('#toast');document.querySelector('#toast-title').textContent=title;document.querySelector('#toast-text').textContent=text;t.classList.remove('hidden');setTimeout(()=>t.classList.add('hidden'),3200)}
document.querySelector('#operation-form').onsubmit=e=>{e.preventDefault();const amount=Number(document.querySelector('#new-amount').value.replace(',','.'));if(!amount)return;const cat=document.querySelector('#new-category').value,comment=document.querySelector('#new-comment').value||cat;operations.unshift({name:comment,cat,date:'Только что',account:'Основная карта',amount:-amount,source:'1С',cls:cat==='Продукты'?'food':cat==='Транспорт'?'transport':cat==='Дом'?'home':'fun',icon:cat==='Продукты'?'◒':cat==='Транспорт'?'⌁':cat==='Дом'?'⌂':'♨'});renderOperations();closeModal();e.target.reset();toast('Операция сохранена','Документ расхода создан в 1С')};
document.querySelector('#mask-balance').onclick=()=>{const el=document.querySelector('.balance'),masked=el.textContent.includes('••');el.textContent=masked?money(Number(el.dataset.money)):'••• ••• ₽'};
document.querySelector('#operation-search').oninput=e=>renderOperations(document.querySelector('#operation-filter').value,e.target.value);document.querySelector('#operation-filter').onchange=e=>renderOperations(e.target.value,document.querySelector('#operation-search').value);
document.querySelector('#demo-import').onclick=showImport;document.querySelector('#statement-file').onchange=showImport;
function showImport(){document.querySelector('#import-preview').classList.remove('hidden');document.querySelector('#import-table').innerHTML=`<div class="data-row header"><span>Операция</span><span>Категория</span><span>Статус</span><span>Сумма</span></div><div class="data-row"><b>Азбука вкуса</b><span>Продукты</span><span class="source">Новая</span><strong>−4 890 ₽</strong></div><div class="data-row"><b>Яндекс Go</b><span>Транспорт</span><span class="source">Совпадение</span><strong>−1 260 ₽</strong></div><div class="data-row"><b>Аптека 36.6</b><span>Здоровье</span><span class="source">Новая</span><strong>−2 140 ₽</strong></div><div class="data-row"><b>Проценты на остаток</b><span>Доход</span><span class="source">Новая</span><strong class="good">+1 120 ₽</strong></div>`;setTimeout(()=>document.querySelector('#import-preview').scrollIntoView({behavior:'smooth'}),50)}
document.querySelector('#confirm-import').onclick=()=>{operations.unshift({name:'Азбука вкуса',cat:'Продукты',date:'Только что',account:'Основная карта',amount:-4890,source:'Импорт',cls:'food',icon:'◒'});renderOperations();document.querySelector('#import-preview').classList.add('hidden');toast('Выписка загружена','3 операции созданы, 1 сопоставлена')};
document.querySelector('#edit-limits').onclick=()=>toast('Режим настройки','Лимиты доступны для редактирования в 1С');document.querySelector('#notification').onclick=()=>toast('Новых уведомлений нет','Все обязательные платежи учтены');
const chat=document.querySelector('#chat');
function addMessage(text,type='ai',extra=''){const d=document.createElement('div');d.className='message '+type;d.innerHTML=`<div class="bubble">${text}${extra}</div><time>${new Date().toLocaleTimeString('ru-RU',{hour:'2-digit',minute:'2-digit'})}</time>`;chat.append(d);chat.scrollTop=chat.scrollHeight}
async function respond(q){
  const typing=document.createElement('div');typing.className='message ai';typing.innerHTML='<div class="bubble">YandexGPT анализирует данные 1С…</div>';chat.append(typing);chat.scrollTop=chat.scrollHeight;
  try{
    const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),15000);
    const response=await fetch('/api/chat',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({message:q}),signal:controller.signal});clearTimeout(timer);
    if(!response.ok)throw new Error('AI unavailable');
    const data=await response.json();
    typing.remove();
    const tool=data.tool?`<div class="tool-call">Инструмент 1С: ${data.tool}</div>`:'';
    const action=data.action==='prepare_expense'?`<div class="action-preview"><div><b>Такси · 2 300 ₽</b><span>Сегодня · Основная карта</span></div><button class="primary" onclick="openModal('confirm')">Проверить</button></div>`:'';
    addMessage(tool+data.answer+action);
  }catch(error){typing.remove();const low=q.toLowerCase();let answer='За ноябрь Мария и Анна получили <b>214 000 ₽</b> и потратили <b>126 550 ₽</b>.';if(low.includes('ресторан')||low.includes('превыш'))answer='На рестораны запланировано <b>20 000 ₽</b>, потрачено <b>23 000 ₽</b>. Превышение — <b>3 000 ₽</b>.';if(low.includes('остан')||low.includes('платеж'))answer='После запланированных платежей останется <b>152 300 ₽</b>.';addMessage('<div class="tool-call">Автономный ответ из демо-базы 1С</div>'+answer)}
}
function sendChat(text){if(!text.trim())return;addMessage(text,'user');respond(text)}
document.querySelector('#chat-form').onsubmit=e=>{e.preventDefault();const i=document.querySelector('#chat-text');sendChat(i.value);i.value=''};document.querySelectorAll('#suggestions button').forEach(b=>b.onclick=()=>sendChat(b.textContent));
document.querySelector('#voice-btn').onclick=e=>{e.currentTarget.textContent='◍';toast('Голос распознан','«Запиши расход 2300 рублей на такси»');setTimeout(()=>{e.currentTarget.textContent='◉';sendChat('Запиши расход 2300 рублей на такси')},900)};
document.querySelector('#clear-chat').onclick=()=>{chat.innerHTML='';addMessage('История очищена. Чем помочь с семейным бюджетом?')};
document.querySelector('#ai-confirm').onclick=()=>{operations.unshift({name:'Яндекс Go',cat:'Транспорт',date:'Только что',account:'Основная карта',amount:-2300,source:'AI',cls:'transport',icon:'⌁'});renderOperations();closeModal();addMessage('Готово. Документ расхода №000009 на 2 300 ₽ создан в 1С. Баланс и отчёт план-факт обновлены.');toast('Подтверждено','Расход 2 300 ₽ создан в 1С')};
document.querySelectorAll('.segmented button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.segmented button').forEach(x=>x.classList.remove('active'));b.classList.add('active')});

const KEY = 'cat-internships-v1';
const $ = (s) => document.querySelector(s);
const dialog = $('#internshipDialog');
const form = $('#internshipForm');
let items = JSON.parse(localStorage.getItem(KEY) || '[]');

function save(){ localStorage.setItem(KEY, JSON.stringify(items)); render(); }
function parseDate(value){ return new Date(value + 'T12:00:00'); }
function formatDate(value){ return parseDate(value).toLocaleDateString('ru-RU',{day:'numeric',month:'long',year:'numeric'}); }
function daysUntil(value){ return Math.ceil((parseDate(value)-new Date())/86400000); }
function statusText(item){
  if(item.done) return 'Завершена';
  const days=daysUntil(item.startDate);
  if(days>1) return `Через ${days} дн.`;
  if(days===1) return 'Завтра';
  if(days===0) return 'Сегодня';
  return 'Идёт сейчас';
}
function render(){
  const q=$('#search').value.trim().toLowerCase(), filter=$('#filter').value;
  const shown=items.filter(i=>(filter==='all'||(filter==='done')===i.done)&&(!q||`${i.title} ${i.place} ${i.notes}`.toLowerCase().includes(q))).sort((a,b)=>a.startDate.localeCompare(b.startDate));
  const list=$('#internshipList'); list.innerHTML='';
  shown.forEach(item=>{
    const card=$('#cardTemplate').content.firstElementChild.cloneNode(true);
    card.classList.toggle('done',item.done); card.querySelector('.status').textContent=statusText(item);
    card.querySelector('h3').textContent=item.title; card.querySelector('.place').textContent=`📍 ${item.place}`;
    card.querySelector('.dates').textContent=`📅 ${formatDate(item.startDate)} — ${formatDate(item.endDate)}`;
    card.querySelector('.notes').textContent=item.notes||'Без заметок'; card.querySelector('.card-check input').checked=item.done;
    card.querySelector('.card-check input').addEventListener('change',e=>{item.done=e.target.checked;save()});
    card.querySelector('.edit').addEventListener('click',()=>openEditor(item));
    card.querySelector('.delete').addEventListener('click',()=>{if(confirm(`Удалить «${item.title}»?`)){items=items.filter(i=>i.id!==item.id);save()}});
    list.append(card);
  });
  $('#emptyState').classList.toggle('hidden',shown.length>0); $('#internshipList').classList.toggle('hidden',shown.length===0);
  $('#totalCount').textContent=items.length; $('#doneCount').textContent=items.filter(i=>i.done).length; $('#upcomingCount').textContent=items.filter(i=>!i.done).length;
}
function openEditor(item){
  form.reset(); $('#dateError').textContent=''; $('#editId').value=item?.id||''; $('#formTitle').textContent=item?'Редактировать':'Добавить стажировку';
  if(item){['title','place','startDate','endDate','notes','done'].forEach(k=>$('#'+k)[k==='done'?'checked':'value']=item[k]);}
  dialog.showModal(); setTimeout(()=>$('#title').focus(),50);
}
form.addEventListener('submit',e=>{
  e.preventDefault(); if($('#endDate').value < $('#startDate').value){$('#dateError').textContent='Дата окончания не может быть раньше даты начала 🐾';return;}
  const data={id:$('#editId').value||crypto.randomUUID(),title:$('#title').value.trim(),place:$('#place').value.trim(),startDate:$('#startDate').value,endDate:$('#endDate').value,notes:$('#notes').value.trim(),done:$('#done').checked};
  const index=items.findIndex(i=>i.id===data.id); if(index>=0) items[index]=data; else items.push(data); save(); dialog.close();
});
$('#openForm').addEventListener('click',()=>openEditor()); $('#closeForm').addEventListener('click',()=>dialog.close()); $('#cancelForm').addEventListener('click',()=>dialog.close());
$('#search').addEventListener('input',render); $('#filter').addEventListener('change',render); dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
render();

const $=id=>document.getElementById(id);
function network(){ $('network').textContent=navigator.onLine?'В сети':'Вы офлайн'; }
window.addEventListener('online',network);window.addEventListener('offline',network);network();
let promptEvent;
window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();promptEvent=event;$('install').hidden=false;
});
$('install').onclick=async()=>{
  const event=promptEvent;if(!event)return;
  promptEvent=null;$('install').hidden=true;await event.prompt();await event.userChoice;
};
window.addEventListener('appinstalled',()=>{promptEvent=null;$('install').hidden=true;});
function element(tag,text){
  const el=document.createElement(tag);el.textContent=text;return el;
}
async function load(kind){
  const stamp=$(kind+'Time');
  try{
    const response=await fetch('/api/'+kind);
    if(!response.ok)throw Error('Данные недоступны');
    const data=await response.json();
    stamp.textContent='Ответ сервера: '+new Date(data.serverTime||data.updatedAt).toLocaleTimeString('ru-RU');
    const entries=data.items.map(item=>{
      if(kind==='tips')return element('li',item.text);
      const article=document.createElement('article');
      article.append(element('small',item.category),element('h3',item.title),element('p',item.summary));return article;
    });
    $(kind).replaceChildren(...entries);
  }catch{stamp.textContent='Не удалось получить данные. Попробуйте снова при подключении.';}
}
async function refresh(){
  $('refresh').disabled=true;
  try{await Promise.all([load('news'),load('tips')]);}finally{$('refresh').disabled=false;}
}
$('refresh').onclick=refresh;
async function start(){
  try{
    if(!('serviceWorker' in navigator))throw Error();
    $('worker').textContent='Регистрация Service Worker…';
    await navigator.serviceWorker.register('/sw.js');
    await navigator.serviceWorker.ready;
    if(!navigator.serviceWorker.controller) await new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true}));
    $('worker').textContent='Service Worker активен';
  }catch{$('worker').textContent='Service Worker недоступен';}
  await refresh();
}
start();


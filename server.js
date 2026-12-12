const express = require('express');
const path = require('node:path');
const app = express();
const news = [
  ['Интерфейсы','Как читать дерево доступности','Проверяем, какие имена и роли браузер передаёт программе экранного доступа.'],
  ['Браузеры','Жизненный цикл фонового обработчика','Разбираем установку, активацию и обработку запросов на примере дайджеста.'],
  ['Данные','Почему время ответа важнее времени клика','Метка сервера помогает отличить свежую подборку от сохранённой копии.'],
  ['Интерфейсы','Работа с клавиатуры','Проверяем порядок фокуса и доступность элементов управления без мыши.'],
  ['Сеть','Что происходит при потере связи','Смотрим, какие запросы обслуживает локальный кэш приложения.'],
  ['Данные','Обновление справочника в фоне','Возвращаем сохранённые советы сразу и запрашиваем следующую версию.']
].map(([category,title,summary],i)=>({id:i+1,category,title,summary}));
const tips = ['Проверяйте область действия worker в Application → Service Workers.','Сверяйте время ответа API до и после отключения сети.','Для фоновой записи в кэш продлевайте обработку события через waitUntil.','Меняйте версию кэша при обновлении оболочки приложения.'];
app.get('/api/news',(_,res)=>res.set('Cache-Control','no-store').json({items:news,serverTime:new Date().toISOString()}));
app.get('/api/tips',(_,res)=>setTimeout(()=>res.set('Cache-Control','no-store').json({
  items:tips.map((text,i)=>({id:i+1,text})),updatedAt:new Date().toISOString()
}),700));
app.use(express.static(path.join(__dirname,'public')));
const port=process.env.PORT || 3000;
app.listen(port,()=>console.log('http://localhost:'+port));


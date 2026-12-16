/* ---------- данные ---------- */
const WEAP=[
 {id:'pistol',name:'Пистолет',ic:'🔫',dmg:18,rate:.28,mag:12,rel:1,spread:.03,n:1,speed:32,life:.8,max:Infinity,price:0},
 {id:'rifle',name:'Автомат',ic:'⚔️',dmg:13,rate:.1,mag:30,rel:1.6,spread:.08,n:1,speed:36,life:.8,max:180,price:200},
 {id:'shotgun',name:'Дробовик',ic:'💥',dmg:11,rate:.75,mag:6,rel:1.8,spread:.24,n:8,speed:30,life:.33,max:54,price:260},
 {id:'sniper',name:'Снайперка',ic:'🎯',dmg:110,rate:1,mag:5,rel:2,spread:0,n:1,speed:70,life:.7,max:35,price:360,pierce:6},
 {id:'flamer',name:'Огнемёт',ic:'🔥',dmg:5,rate:.05,mag:80,rel:2.2,spread:.22,n:1,speed:14,life:.42,max:400,price:420,pierce:99,flame:1}
];
const CARDS=[
 ['dmg','💪','Крепкий порох','+20% урона',8,s=>s.dmg+=.2],
 ['hp','❤️','Толстый картон','+25 к здоровью и лечение',6,s=>{s.maxhp+=25;P.hp=Math.min(s.maxhp,P.hp+50);}],
 ['spd','👟','Быстрые ноги','+10% скорости',4,s=>s.speed*=1.1],
 ['rico','↩️','Рикошет','Пули отскакивают на 1 раз больше',3,s=>s.bounce++],
 ['vamp','🧛','Вампиризм','+2 здоровья за убийство',4,s=>s.vamp+=2],
 ['multi','✌️','Двойной выстрел','+1 пуля за выстрел',2,s=>s.multi++],
 ['crit','⭐','Меткий глаз','+12% шанс крита (×2,5)',5,s=>s.crit+=.12],
 ['mag','🧲','Магнит','Монеты летят издалека',3,s=>s.magnet+=2.5],
 ['rel','🔄','Ловкие руки','Перезарядка на 25% быстрее',3,s=>s.reload*=.75],
 ['drone','🛩️','Дрон-помощник','Самолётик стреляет сам',3,s=>s.drone++],
 ['rate','⚡','Скорострел','+15% темпа стрельбы',4,s=>s.rate*=.87],
 ['pier','🏹','Бронебойные','Пуля пробивает +1 врага',3,s=>s.pierce++],
 ['arm','🛡️','Бронежилет','−12% получаемого урона',4,s=>s.armor*=.88],
 ['boom','🧨','Разрывные пули','+10% шанс взрыва',3,s=>s.boom+=.1],
 ['dash','💨','Уклонист','Рывок восстанавливается на 30% быстрее',3,s=>s.dash*=.7],
 ['greed','💰','Жадность','+30% монет',3,s=>s.greed+=.3],
 ['regen','🌿','Второе дыхание','+1 здоровье в секунду',3,s=>s.regen++],
 ['nade','💣','Гренадёр','+2 гранаты и радиус взрыва +20%',3,s=>{s.nadeR*=1.2;P.nades=Math.min(8,P.nades+2);}],
 ['clip','📦','Большой магазин','+30% патронов в магазине',3,s=>s.clip+=.3],
 ['ice','❄️','Клей','Пули замедляют врагов',1,s=>s.ice=1]
];
const FOES={
 inf:{hp:40,spd:2.9,r:.55,h:1.9,cost:1,coin:6,range:9},
 runner:{hp:28,spd:5.2,r:.5,h:1.7,cost:1,coin:6},
 shield:{hp:80,spd:2.2,r:.65,h:2,cost:2,coin:12},
 sniper:{hp:35,spd:2.4,r:.55,h:1.9,cost:2,coin:12,range:17},
 bomber:{hp:30,spd:4.2,r:.55,h:1.8,cost:2,coin:9},
 medic:{hp:45,spd:2.8,r:.55,h:1.85,cost:2,coin:14},
 grenadier:{hp:55,spd:2.5,r:.55,h:1.9,cost:2,coin:12},
 gunner:{hp:150,spd:1.7,r:.75,h:2.3,cost:4,coin:22},
 ninja:{hp:55,spd:4.3,r:.5,h:1.85,cost:3,coin:16},
 engineer:{hp:60,spd:2.6,r:.55,h:1.9,cost:3,coin:18},
 splitter:{hp:120,spd:2.3,r:.8,h:2.3,cost:3,coin:14},
 mini:{hp:16,spd:5,r:.35,h:1.1,cost:1,coin:3},
 turret:{hp:90,spd:0,r:.6,h:1.6,cost:0,coin:10},
 tank:{hp:1800,spd:1.7,r:1.5,h:3,w:4.2,cost:0,coin:200,boss:'Танк «Коробка»'},
 general:{hp:3200,spd:2.7,r:1,h:3.4,cost:0,coin:300,boss:'Генерал Ножницы'},
 heli:{hp:4200,spd:4,r:1.4,h:3.2,w:4.5,cost:0,coin:400,boss:'Вертолёт «Степлер»',fly:1},
 shredder:{hp:7000,spd:2.4,r:1.5,h:4.6,w:4.6,cost:0,coin:600,boss:'ВЕЛИКИЙ ШРЕДЕР'}
};

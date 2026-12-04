[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float offset=5; float now=500; string info=""; string nowStr=""; string ans="";
new UI { type = slider; label = "Минут после 8:20, когда мы пришли"; variable = offset; min = 0; max = 65; step = 1; default = 5 }
draw Text { name = "col0"; pos = (-5.35,3.8); text = "Отправление"; size = 0.78 }
draw Text { name = "col1"; pos = (0,3.8); text = "В пути"; size = 0.78 }
draw Text { name = "col2"; pos = (5.35,3.8); text = "Прибытие"; size = 0.78 }
draw Text { name = "a0"; pos = (-5.35,2.1); text = "8:35"; size = 0.88 }
draw Text { name = "a1"; pos = (0,2.1); text = "40 мин"; size = 0.88 }
draw Text { name = "a2"; pos = (5.35,2.1); text = "9:15"; size = 0.88 }
draw Text { name = "b0"; pos = (-5.35,0.6); text = "9:00"; size = 0.88 }
draw Text { name = "b1"; pos = (0,0.6); text = "10 мин"; size = 0.88 }
draw Text { name = "b2"; pos = (5.35,0.6); text = "9:10"; size = 0.88 }
draw Text { name = "c0"; pos = (-5.35,-0.9); text = "9:18"; size = 0.88 }
draw Text { name = "c1"; pos = (0,-0.9); text = "12 мин"; size = 0.88 }
draw Text { name = "c2"; pos = (5.35,-0.9); text = "9:30"; size = 0.88 }
draw Text { name = "nowLabel"; pos = (0,-2.8); text = "На остановке в " + nowStr; size = 0.8 }
draw Text { name = "pick"; pos = (0,-4); text = ans; size = 0.72 }
new Point { name = "last"; pos = (5.35,0.6); active = false; dynamic = false; collision = false }
new Circle { name = "mark"; center = "last"; radius = 0.6; color = #16a34a; dynamic = false; interact = false }
Update {
 now = 500 + offset;
 float hour = floor(now/60);
 float minNow = now - hour*60;
 string minStr = format(minNow,0);
 if(minNow < 10){minStr="0"+minStr;}
 nowStr=format(hour,0)+":"+minStr;
 mark.active=true;
 if(now <= 540){
   last.pos.y=0.6; ans="Раньше всех: 9:00 → 9:10.";
   if(now <= 515){ans=ans+" Первый приходит в 9:15.";}
 }
 if(now > 540 && now <= 558){last.pos.y=-0.9;ans="Остался рейс 9:18 → 9:30.";}
 if(now > 558){mark.active=false;ans="Все три рейса уже ушли.";}
 info = "На остановке в "+nowStr+". "+ans;
}
]

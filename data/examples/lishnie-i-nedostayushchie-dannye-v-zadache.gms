[
description = "{info}"
field width = 17; field height = 10;
camera type = fixed;
float n=3;float mode=1;string info="";string note="";string price="";string qty="";
new UI {type=slider; label="Сколько тетрадей"; variable=n; min=1; max=8; step=1; default=3}
new UI {type=button; label="Показать цену из прайс-листа"; action="mode=1"}
new UI {type=button; label="В прайсе нет цены"; action="mode=0"}
draw Text {name="known"; pos=(0,3.3); text=qty; size=0.86}
draw Text {name="color"; pos=(0,1.9); text="Цвет: синий"; size=0.82; color=#2563eb}
draw Text {name="price"; pos=(0,0.3); text=price; size=0.94}
draw Text {name="reason"; pos=(0,-1.7); text=note; size=0.68}
new Point {name="A"; pos=(-3,-0.5); active=false; collision=false; dynamic=false}
new Point {name="B"; pos=(3,-0.5); active=false; collision=false; dynamic=false}
new Line {name="marker"; pos=(A,B); color=#16a34a; thickness=4}
Update {
 qty="Количество: "+format(n,0);
 price="Цена: 20 ₽";
 note="Стоимость: "+format(n,0)+" × 20 = "+format(20*n,0)+" ₽.";
 info="Количество: "+format(n,0)+". "+note+" Для вопроса о стоимости цвет не нужен.";
 marker.active=mode>0;
 if(mode == 0){
  price="Цена: нет данных";
  note="При цене 20 ₽ заплатили бы "+format(20*n,0)+" ₽, при 30 ₽ — "+format(30*n,0)+" ₽.";
  info="Цены нет: точную стоимость узнать нельзя. "+note+" Цвет не заменяет цену.";
 }
}
]

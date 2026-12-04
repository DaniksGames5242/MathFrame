[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float price=30; float qty=4; float mode=0; float oldQ=-1; string info=""; string pText=""; string sText="";
new UI {type=slider; label="Сколько тетрадей"; variable=qty; min=1; max=8; step=1; default=4}
new UI {type=slider; label="Цена одной тетради, ₽"; variable=price; min=10; max=50; step=5; default=30}
new UI {type=button; label="Найти стоимость"; action="mode=0"}
new UI {type=button; label="Найти цену одной"; action="mode=1"}
new UI {type=button; label="Найти количество"; action="mode=2"}
draw Graph {name="notebooks"; graph="g"; nodeRadius=9; labels=true; interactive=false}
draw Text {name="caption"; pos=(0,3.55); text=pText; size=0.85}
draw Text {name="calculation"; pos=(0,-3.9); text=sText; size=0.9}
Update {
 float sum=price*qty;
 if(oldQ!=qty){
  g=newGraph(); repeat(qty){
     float row=floor(i/4);float col=i-4*row;
     addNode(g,"book"+format(i,0),[-4.8+3.2*col,1.2-1.6*row],"▤");
  }
  oldQ=qty;
 }
 pText="Тетрадей: "+format(qty,0)+"; по "+format(price,0)+" ₽ каждая.";
 sText="Стоимость: "+format(qty,0)+" × "+format(price,0)+" = "+format(sum,0)+" ₽.";
 if(mode == 1){sText="Цена одной: "+format(sum,0)+" : "+format(qty,0)+" = "+format(price,0)+" ₽.";}
 if(mode == 2){sText="Количество: "+format(sum,0)+" : "+format(price,0)+" = "+format(qty,0)+" тетрадей.";}
 info=pText+" "+sText;
}
]

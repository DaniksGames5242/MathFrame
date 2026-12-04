[
description = "{info}"
field width = 17; field height = 11; camera type = fixed;
float t=1;float c=2;float k=30;string info="";string ton="";string cent="";string unit="";string caption="";
new UI {type=slider; label="Тонн"; variable=t; min=0; max=5; step=1; default=1}
new UI {type=slider; label="Центнеров"; variable=c; min=0; max=9; step=1; default=2}
new UI {type=slider; label="Килограммов"; variable=k; min=0; max=99; step=1; default=30}
draw Text {name="t"; pos=(-4.8,2.4); text="Тонны"; color=#16a34a; size=0.83}
draw Text {name="c"; pos=(0,2.4); text="Центнеры"; color=#2563eb; size=0.83}
draw Text {name="k"; pos=(4.8,2.4); text="Килограммы"; color=#ea580c; size=0.83}
draw Text {name="tv"; pos=(-4.8,0.6); text=ton; size=0.82}
draw Text {name="cv"; pos=(0,0.6); text=cent; size=0.82}
draw Text {name="kv"; pos=(4.8,0.6); text=unit; size=0.82}
draw Text {name="total"; pos=(0,-2.4); text=caption; size=1}
Update{
 float sum=1000*t+100*c+k;
 ton=format(t,0)+" т → "+format(t*1000,0)+" кг";
 cent=format(c,0)+" ц → "+format(c*100,0)+" кг";
 unit=format(k,0)+" кг";
 caption="Итого "+format(sum,0)+" кг";
 info=ton+". "+cent+". "+unit+". "+format(t*1000,0)+" + "+format(c*100,0)+" + "+format(k,0)+" = "+format(sum,0)+" кг.";
}
]

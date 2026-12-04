[
description = "{info}"
field width = 17; field height = 10; camera type = fixed;
float a=650;float b=500;string info="";string caption="";
new UI {type=slider; label="Первый пакет, г"; variable=a; min=0; max=900; step=50; default=650}
new UI {type=slider; label="Второй пакет, г"; variable=b; min=0; max=900; step=50; default=500}
new Point {name="axisA"; pos=(-6,0.2); active=false; collision=false; dynamic=false}
new Point {name="axisB"; pos=(6,0.2); active=false; collision=false; dynamic=false}
new Point {name="markA"; pos=(0,0.18); active=false; collision=false; dynamic=false}
new Point {name="markB"; pos=(0,1.9); active=false; collision=false; dynamic=false}
new Point {name="start"; pos=(-6,1.2); active=false; collision=false; dynamic=false}
new Point {name="join"; pos=(0,1.2); active=false; collision=false; dynamic=false}
new Point {name="end"; pos=(0.9,1.2); active=false; collision=false; dynamic=false}
new Line {name="axis"; pos=(axisA,axisB); color=#334155; thickness=3}
new Line {name="marker"; pos=(markA,markB); color=#334155; thickness=3}
new Line {name="wholeKg"; pos=(start,join); color=#16a34a; thickness=9}
new Line {name="grams"; pos=(join,end); color=#2563eb; thickness=9}
draw Text {name="zero"; pos=(-6,-0.75); text="0 г"; size=0.8}
draw Text {name="threshold"; pos=(0,-0.75); text="1000 г = 1 кг"; size=0.8}
draw Text {name="caption"; pos=(0,-3); text=caption; size=0.86}
Update{
 float sum=a+b;float kg=floor(sum/1000);float rest=sum-1000*kg;
 join.pos.x=-6+6*kg;end.pos.x=-6+0.006*sum;
 wholeKg.active=kg>0;grams.active=rest>0;
 caption=format(sum,0)+" г = "+format(kg,0)+" кг "+format(rest,0)+" г";
 info="Массы пакетов: "+format(a,0)+" + "+format(b,0)+" = "+format(sum,0)+" г. "+caption+".";
}
]

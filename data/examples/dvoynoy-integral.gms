[
description="{info}"
field width=13; field height=8; camera type=fixed;
string info=""; int n=1; int high=0;
new UI {type=button;label="Нижние углы";action="high = 0"}
new UI {type=button;label="Верхние углы";action="high = 1"}
new UI {type=button;label="Сетка 1 × 1";action="n = 1"}
new UI {type=button;label="Сетка 2 × 2";action="n = 2"}
new UI {type=button;label="Сетка 4 × 4";action="n = 4"}
new Point { name="A"; pos=(-4,-2); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(0; 0)") }
new Point { name="B"; pos=(4,-2); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(2; 0)") }
new Point { name="C"; pos=(4,2); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(2; 1)") }
new Point { name="D"; pos=(-4,2); dynamic=false; collision=false; color=#94a3b8; active=true; text=true("(0; 1)") }
new Line { name="border0"; pos=(A,B); interact=false; color=#64748b; thickness=2; active=true }
new Line { name="border1"; pos=(B,C); interact=false; color=#64748b; thickness=2; active=true }
new Line { name="border2"; pos=(C,D); interact=false; color=#64748b; thickness=2; active=true }
new Line { name="border3"; pos=(D,A); interact=false; color=#64748b; thickness=2; active=true }
new Point { name="grid21A"; pos=(0.0,-2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid21B"; pos=(0.0,2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid21C"; pos=(-4,0.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid21D"; pos=(4,0.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Line { name="mesh210"; pos=(grid21A,grid21B); interact=false; color=#cbd5e1; thickness=2; active=n == 2 }
new Line { name="mesh211"; pos=(grid21C,grid21D); interact=false; color=#cbd5e1; thickness=2; active=n == 2 }
new Point { name="grid41A"; pos=(-2.0,-2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid41B"; pos=(-2.0,2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid41C"; pos=(-4,-1.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid41D"; pos=(4,-1.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Line { name="mesh410"; pos=(grid41A,grid41B); interact=false; color=#cbd5e1; thickness=2; active=n == 4 }
new Line { name="mesh411"; pos=(grid41C,grid41D); interact=false; color=#cbd5e1; thickness=2; active=n == 4 }
new Point { name="grid42A"; pos=(0.0,-2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid42B"; pos=(0.0,2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid42C"; pos=(-4,0.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid42D"; pos=(4,0.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Line { name="mesh420"; pos=(grid42A,grid42B); interact=false; color=#cbd5e1; thickness=2; active=n == 4 }
new Line { name="mesh421"; pos=(grid42C,grid42D); interact=false; color=#cbd5e1; thickness=2; active=n == 4 }
new Point { name="grid43A"; pos=(2.0,-2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid43B"; pos=(2.0,2); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid43C"; pos=(-4,1.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Point { name="grid43D"; pos=(4,1.0); dynamic=false; collision=false; color=#94a3b8; active=false }
new Line { name="mesh430"; pos=(grid43A,grid43B); interact=false; color=#cbd5e1; thickness=2; active=n == 4 }
new Line { name="mesh431"; pos=(grid43C,grid43D); interact=false; color=#cbd5e1; thickness=2; active=n == 4 }
new Point { name="s1000"; pos=(-4.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 1 && high == 0; size=0.8 }
new Point { name="s1001"; pos=(4.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 1 && high == 1; size=0.8 }
new Point { name="s2000"; pos=(-4.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 2 && high == 0; size=0.8 }
new Point { name="s2001"; pos=(0.0,0.0); dynamic=false; collision=false; color=#ea580c; active=n == 2 && high == 1; size=0.8 }
new Point { name="s2010"; pos=(-4.0,0.0); dynamic=false; collision=false; color=#2563eb; active=n == 2 && high == 0; size=0.8 }
new Point { name="s2011"; pos=(0.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 2 && high == 1; size=0.8 }
new Point { name="s2100"; pos=(0.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 2 && high == 0; size=0.8 }
new Point { name="s2101"; pos=(4.0,0.0); dynamic=false; collision=false; color=#ea580c; active=n == 2 && high == 1; size=0.8 }
new Point { name="s2110"; pos=(0.0,0.0); dynamic=false; collision=false; color=#2563eb; active=n == 2 && high == 0; size=0.8 }
new Point { name="s2111"; pos=(4.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 2 && high == 1; size=0.8 }
new Point { name="s4000"; pos=(-4.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4001"; pos=(-2.0,-1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4010"; pos=(-4.0,-1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4011"; pos=(-2.0,0.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4020"; pos=(-4.0,0.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4021"; pos=(-2.0,1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4030"; pos=(-4.0,1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4031"; pos=(-2.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4100"; pos=(-2.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4101"; pos=(0.0,-1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4110"; pos=(-2.0,-1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4111"; pos=(0.0,0.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4120"; pos=(-2.0,0.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4121"; pos=(0.0,1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4130"; pos=(-2.0,1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4131"; pos=(0.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4200"; pos=(0.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4201"; pos=(2.0,-1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4210"; pos=(0.0,-1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4211"; pos=(2.0,0.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4220"; pos=(0.0,0.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4221"; pos=(2.0,1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4230"; pos=(0.0,1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4231"; pos=(2.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4300"; pos=(2.0,-2.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4301"; pos=(4.0,-1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4310"; pos=(2.0,-1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4311"; pos=(4.0,0.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4320"; pos=(2.0,0.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4321"; pos=(4.0,1.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }
new Point { name="s4330"; pos=(2.0,1.0); dynamic=false; collision=false; color=#2563eb; active=n == 4 && high == 0; size=0.8 }
new Point { name="s4331"; pos=(4.0,2.0); dynamic=false; collision=false; color=#ea580c; active=n == 4 && high == 1; size=0.8 }

Update {
  float area=2/(n*n);
  float w=0; float total=0;
  repeat(16){
    if(i<n*n){
      float ix=i%n; float iy=floor(i/n);
      w=1+2*(ix+high)/n+(iy+high)/n;
      total=total+area*w;
    }
  }
  string kind="нижняя";
  if(high==1){kind="верхняя";}
  info="Сетка "+format(n,0)+" × "+format(n,0)+". Площадь ячейки "+format(area,3)+". Выбрана "+kind+" сумма: "+format(total,3)+". Точный интеграл 5; разность по модулю "+format(abs(5-total),3)+".";
}
]

[
description="{info}"
field width=13;field height=9;camera type=fixed;
string info="";int n=1;int high=0;
new UI {type=button;label="Нижние слои";action="high=0"}
new UI {type=button;label="Верхние слои";action="high=1"}
new UI {type=button;label="1 слой";action="n=1"}
new UI {type=button;label="2 слоя";action="n=2"}
new UI {type=button;label="4 слоя";action="n=4"}
new Point {name="box00";pos=(-4.0,-3.0);active=true;dynamic=false;collision=false;text=true("O");color=#64748b}
new Point {name="box01";pos=(1.2,-2.0);active=true;dynamic=false;collision=false;text=true("x = 2");color=#64748b}
new Point {name="box02";pos=(2.6,-0.9);active=true;dynamic=false;collision=false;color=#64748b}
new Point {name="box03";pos=(-2.6,-1.9);active=true;dynamic=false;collision=false;text=true("y = 1");color=#64748b}
new Point {name="box20";pos=(-4.0,0.6);active=true;dynamic=false;collision=false;text=true("z = 2");color=#64748b}
new Point {name="box21";pos=(1.2,1.6);active=true;dynamic=false;collision=false;color=#64748b}
new Point {name="box22";pos=(2.6,2.7);active=true;dynamic=false;collision=false;color=#64748b}
new Point {name="box23";pos=(-2.6,1.7);active=true;dynamic=false;collision=false;color=#64748b}
new Line {name="edge00";pos=(box00,box01);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge01";pos=(box01,box02);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge02";pos=(box02,box03);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge03";pos=(box03,box00);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge20";pos=(box20,box21);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge21";pos=(box21,box22);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge22";pos=(box22,box23);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="edge23";pos=(box23,box20);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="up0";pos=(box00,box20);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="up1";pos=(box01,box21);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="up2";pos=(box02,box22);active=true;interact=false;color=#64748b;thickness=3}
new Line {name="up3";pos=(box03,box23);active=true;interact=false;color=#64748b;thickness=3}
new Point {name="g10";pos=(-4.0,-2.1);active=false;dynamic=false;collision=false}
new Point {name="g11";pos=(1.2,-1.1);active=false;dynamic=false;collision=false}
new Point {name="g12";pos=(2.6,0.0);active=false;dynamic=false;collision=false}
new Point {name="g13";pos=(-2.6,-1.0);active=false;dynamic=false;collision=false}
new Line {name="grid10";pos=(g10,g11);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid11";pos=(g11,g12);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid12";pos=(g12,g13);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid13";pos=(g13,g10);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Point {name="g20";pos=(-4.0,-1.2);active=false;dynamic=false;collision=false}
new Point {name="g21";pos=(1.2,-0.2);active=false;dynamic=false;collision=false}
new Point {name="g22";pos=(2.6,0.9);active=false;dynamic=false;collision=false}
new Point {name="g23";pos=(-2.6,-0.1);active=false;dynamic=false;collision=false}
new Line {name="grid20";pos=(g20,g21);active=n > 1;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid21";pos=(g21,g22);active=n > 1;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid22";pos=(g22,g23);active=n > 1;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid23";pos=(g23,g20);active=n > 1;interact=false;color=#94a3b8;thickness=3}
new Point {name="g30";pos=(-4.0,-0.3);active=false;dynamic=false;collision=false}
new Point {name="g31";pos=(1.2,0.7);active=false;dynamic=false;collision=false}
new Point {name="g32";pos=(2.6,1.8);active=false;dynamic=false;collision=false}
new Point {name="g33";pos=(-2.6,0.8);active=false;dynamic=false;collision=false}
new Line {name="grid30";pos=(g30,g31);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid31";pos=(g31,g32);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid32";pos=(g32,g33);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Line {name="grid33";pos=(g33,g30);active=n == 4;interact=false;color=#94a3b8;thickness=3}
new Point {name="s100";pos=(-0.7,-1.95);active=n == 1 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s110";pos=(-0.7,1.65);active=n == 1 && high == 1;dynamic=false;collision=false;color=#ea580c}
new Point {name="s200";pos=(-0.7,-1.95);active=n == 2 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s201";pos=(-0.7,-0.15);active=n == 2 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s210";pos=(-0.7,-0.15);active=n == 2 && high == 1;dynamic=false;collision=false;color=#ea580c}
new Point {name="s211";pos=(-0.7,1.65);active=n == 2 && high == 1;dynamic=false;collision=false;color=#ea580c}
new Point {name="s400";pos=(-0.7,-1.95);active=n == 4 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s401";pos=(-0.7,-1.05);active=n == 4 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s402";pos=(-0.7,-0.15);active=n == 4 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s403";pos=(-0.7,0.75);active=n == 4 && high == 0;dynamic=false;collision=false;color=#2563eb}
new Point {name="s410";pos=(-0.7,-1.05);active=n == 4 && high == 1;dynamic=false;collision=false;color=#ea580c}
new Point {name="s411";pos=(-0.7,-0.15);active=n == 4 && high == 1;dynamic=false;collision=false;color=#ea580c}
new Point {name="s412";pos=(-0.7,0.75);active=n == 4 && high == 1;dynamic=false;collision=false;color=#ea580c}
new Point {name="s413";pos=(-0.7,1.65);active=n == 4 && high == 1;dynamic=false;collision=false;color=#ea580c}

Update{
 float v=4/n;float total=0;
 repeat(4){if(i<n){float z=2*(i+high)/n;total=total+v*(1+z);}}
 string tag="нижняя";
 if(high==1){tag="верхняя";}
 info="Слоёв "+format(n,0)+"; объём слоя "+format(v,2)+". Выбрана "+tag+" сумма "+format(total,2)+". Точная масса 8, а объём тела 4.";
}
]

const PLANES=[
 {id:"a320",name:"Airbus A320ceo",body:"n",span:34.1,len:37.6,diam:3.95,h:1.05,mtow:78,seats:"150–180",eng:[2,2.0,"CFM56-5B или IAE V2500"],spd:830,burn:2.5,range:6100,dih:5,flex:.02,fin:6.3,hs:6.2,tip:"небольшие гребни на концах крыла"},
 {id:"a20n",name:"Airbus A320neo",body:"n",span:35.8,len:37.6,diam:3.95,h:1.05,mtow:79,seats:"165–194",eng:[2,2.4,"CFM LEAP-1A или PW1100G"],spd:830,burn:2.2,range:6300,dih:5,flex:.02,fin:6.3,hs:6.2,tip:"шарклеты, загнутые вверх"},
 {id:"a21n",name:"Airbus A321neo",body:"n",span:35.8,len:44.5,diam:3.95,h:1.05,mtow:97,seats:"180–220",eng:[2,2.4,"CFM LEAP-1A или PW1100G"],spd:830,burn:2.6,range:7400,dih:5,flex:.02,fin:6.3,hs:6.2,tip:"шарклеты, загнутые вверх"},
 {id:"a223",name:"Airbus A220-300",body:"n",span:35.1,len:38.7,diam:3.7,h:1.0,mtow:70.9,seats:"120–150",eng:[2,2.0,"PW1500G"],spd:830,burn:1.9,range:6300,dih:5,flex:.04,fin:6.5,hs:6.0,tip:"плавно загнутый вверх конец крыла"},
 {id:"b738",name:"Boeing 737-800",body:"n",span:35.8,len:39.5,diam:3.76,h:1.08,mtow:79,seats:"160–189",eng:[2,1.9,"CFM56-7B"],spd:840,burn:2.5,range:5400,dih:6,flex:.02,fin:6.0,hs:7.2,tip:"винглеты Blended Winglet"},
 {id:"b38m",name:"Boeing 737 MAX 8",body:"n",span:35.9,len:39.5,diam:3.76,h:1.08,mtow:82.2,seats:"162–210",eng:[2,2.1,"CFM LEAP-1B"],spd:840,burn:2.2,range:6500,dih:6,flex:.03,fin:6.0,hs:7.2,tip:"раздвоенный винглет AT"},
 {id:"e190",name:"Embraer 190",body:"r",span:28.7,len:36.2,diam:3.0,h:1.1,mtow:51.8,seats:"96–114",eng:[2,1.5,"GE CF34-10E"],spd:820,burn:1.8,range:4500,dih:5,flex:.02,fin:5.8,hs:5.0,tip:"винглеты"},
 {id:"e290",name:"Embraer E190-E2",body:"r",span:33.7,len:36.3,diam:3.0,h:1.1,mtow:56.4,seats:"97–114",eng:[2,2.0,"PW1900G"],spd:830,burn:1.6,range:5300,dih:5,flex:.05,fin:5.8,hs:5.0,tip:"без винглета, удлинённое крыло"},
 {id:"b763",name:"Boeing 767-300ER",body:"w",span:47.6,len:54.9,diam:5.03,h:1.08,mtow:186.9,seats:"218–269",eng:[2,2.7,"GE CF6-80C2 или PW4000"],spd:850,burn:4.8,range:11000,dih:6,flex:.03,fin:8.5,hs:9.3,tip:"винглеты (не на всех самолётах)"},
 {id:"b788",name:"Boeing 787-8",body:"w",span:60.1,len:56.7,diam:5.77,h:1.03,mtow:228,seats:"около 240",eng:[2,3.0,"GEnx-1B или Trent 1000"],spd:900,burn:5.0,range:13500,dih:6,flex:.13,fin:9.0,hs:9.5,tip:"скошенная законцовка (raked)"},
 {id:"b789",name:"Boeing 787-9",body:"w",span:60.1,len:62.8,diam:5.77,h:1.03,mtow:254,seats:"около 290",eng:[2,3.0,"GEnx-1B или Trent 1000"],spd:900,burn:5.6,range:14000,dih:6,flex:.13,fin:9.0,hs:9.5,tip:"скошенная законцовка (raked)"},
 {id:"a333",name:"Airbus A330-300",body:"w",span:60.3,len:63.7,diam:5.64,h:1.0,mtow:242,seats:"277–300",eng:[2,2.9,"CF6-80E, Trent 700 или PW4000"],spd:870,burn:5.7,range:11750,dih:5.5,flex:.04,fin:9.0,hs:9.7,tip:"винглеты"},
 {id:"a359",name:"Airbus A350-900",body:"w",span:64.75,len:66.8,diam:5.96,h:1.02,mtow:283,seats:"300–350",eng:[2,3.3,"Rolls-Royce Trent XWB"],spd:900,burn:5.8,range:15000,dih:6,flex:.09,fin:9.5,hs:9.8,tip:"изогнутая законцовка, похожая на параболическую"},
 {id:"b77w",name:"Boeing 777-300ER",body:"w",span:64.8,len:73.9,diam:6.2,h:1.0,mtow:351.5,seats:"350–396",eng:[2,3.9,"GE90-115B"],spd:900,burn:7.5,range:13650,dih:6,flex:.04,fin:9.5,hs:10.7,tip:"скошенная законцовка (raked)"},
 {id:"a388",name:"Airbus A380",body:"w",span:79.75,len:72.7,diam:7.14,h:1.18,mtow:575,seats:"500–600",eng:[4,3.2,"Trent 900 или GP7200"],spd:900,burn:11.0,range:14800,dih:5.6,flex:.04,fin:12,hs:15,tip:"гребни на концах крыла"},
 {id:"b748",name:"Boeing 747-8",body:"w",span:68.4,len:76.3,diam:6.5,h:1.15,mtow:448,seats:"410–467",eng:[4,3.0,"GEnx-2B"],spd:920,burn:10.0,range:14300,dih:7,flex:.05,fin:10.5,hs:11,tip:"скошенная законцовка (raked)"}];
const BODY={n:"Узкофюзеляжные",r:"Региональные",w:"Широкофюзеляжные"};
const C={NQZ:["Астана",51.02,71.47],ALA:["Алматы",43.35,77.04],CIT:["Шымкент",42.36,69.48],SCO:["Актау",43.86,51.09],GUW:["Атырау",47.12,51.82],AKX:["Актобе",50.25,57.21],KGF:["Караганда",49.67,73.33],UKK:["Усть-Каменогорск",50.04,82.49],PWQ:["Павлодар",52.20,77.07],KZO:["Кызылорда",44.71,65.59],URA:["Уральск",51.15,51.54],HSA:["Туркестан",43.32,68.24],KSN:["Костанай",53.21,63.55],DMB:["Тараз",42.85,71.30],PLX:["Семей",50.35,80.23],PPK:["Петропавловск",54.77,69.18],
 SVO:["Москва",55.97,37.41],LED:["Санкт-Петербург",59.80,30.26],OVB:["Новосибирск",55.01,82.65],TAS:["Ташкент",41.26,69.28],FRU:["Бишкек",43.06,74.48],TBS:["Тбилиси",41.67,44.95],GYD:["Баку",40.47,50.05],
 IST:["Стамбул",41.26,28.74],AYT:["Анталья",36.90,30.80],FRA:["Франкфурт",50.03,8.57],MUC:["Мюнхен",48.35,11.79],VIE:["Вена",48.11,16.57],AMS:["Амстердам",52.31,4.76],CDG:["Париж",49.01,2.55],LHR:["Лондон",51.47,-0.45],
 DXB:["Дубай",25.25,55.36],DOH:["Доха",25.27,51.61],SSH:["Шарм-эль-Шейх",27.98,34.39],
 PEK:["Пекин",40.08,116.58],PVG:["Шанхай",31.14,121.81],URC:["Урумчи",43.91,87.47],ICN:["Сеул",37.46,126.44],NRT:["Токио",35.77,140.39],DEL:["Дели",28.56,77.10],BKK:["Бангкок",13.69,100.75],HKT:["Пхукет",8.11,98.32],MLE:["Мале",4.19,73.53],SIN:["Сингапур",1.36,103.99],
 JFK:["Нью-Йорк",40.64,-73.78],LAX:["Лос-Анджелес",33.94,-118.41],SYD:["Сидней",-33.95,151.18]};
const RG=[
 ["По Казахстану",["NQZ-ALA","NQZ-CIT","NQZ-SCO","NQZ-GUW","NQZ-AKX","NQZ-UKK","NQZ-KZO","NQZ-URA","NQZ-HSA","NQZ-KSN","NQZ-PPK","ALA-SCO","ALA-GUW","ALA-AKX","ALA-KGF","ALA-UKK","ALA-PWQ","ALA-KZO","ALA-URA","ALA-KSN","ALA-PLX","ALA-DMB","CIT-SCO","SCO-GUW"]],
 ["Соседние страны",["NQZ-SVO","NQZ-LED","NQZ-OVB","NQZ-TAS","NQZ-TBS","NQZ-GYD","ALA-SVO","ALA-TAS","ALA-FRU","ALA-TBS","ALA-GYD","ALA-URC"]],
 ["Европа и Турция",["NQZ-IST","NQZ-FRA","NQZ-VIE","NQZ-LHR","ALA-IST","ALA-AYT","ALA-FRA","ALA-MUC","ALA-AMS","ALA-CDG","ALA-LHR"]],
 ["Азия и Ближний Восток",["NQZ-DXB","ALA-DXB","ALA-DOH","ALA-SSH","NQZ-PEK","ALA-PEK","ALA-PVG","ALA-ICN","ALA-NRT","ALA-DEL","ALA-BKK","ALA-HKT","ALA-MLE","ALA-SIN"]],
 ["Самые длинные (для сравнения)",["ALA-JFK","LHR-JFK","DXB-LAX","SIN-JFK","LHR-SYD","DOH-SYD"]]];
const rad=d=>d*Math.PI/180;
const dist=(a,b)=>{const[,la1,lo1]=C[a],[,la2,lo2]=C[b];const h=Math.sin(rad(la2-la1)/2)**2+Math.cos(rad(la1))*Math.cos(rad(la2))*Math.sin(rad(lo2-lo1)/2)**2;return Math.round(12742*Math.asin(Math.sqrt(h)))};
const ROUTES=[];RG.forEach(([g,l])=>l.forEach(k=>{const[a,b]=k.split("-");ROUTES.push({g,a:C[a][0],b:C[b][0],ca:a,cb:b,km:dist(a,b)})}));

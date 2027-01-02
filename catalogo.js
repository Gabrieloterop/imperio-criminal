'use strict';
// Mantener los índices previos permite cargar partidas de la primera edición.
const caracteres=['Ambición','Carisma','Astucia','Agresividad','Disciplina','Manipulación','Empatía','Avaricia','Espíritu aventurero','Reserva','Curiosidad','Prudencia','Independencia','Paciencia','Impulsividad','Perfeccionismo','Optimismo','Competitividad','Generosidad','Creatividad'];
const perfiles=[[5,0,20],[0,1,0],[3,5,13],[1,0,17],[2,4,5],[4,0,1],[0,4,2],[3,0,15],[1,5,6],[4,0,16],[2,3,11],[5,1,19],[2,0,8],[5,4,27],[1,3,4],[2,5,24],[0,3,26],[3,1,12],[0,5,29],[2,1,31]];
const vehiclePrice=[0,900,3600,4300,100,5900,9800,16800,27000,185000],vehicleSpace=[0,7,28,70,4,120,330,160,400,600],boxes=[2,5,15,40,4,60,160,80,200,300];
const familiesGoods=['Básicos','Alimentos','Bebidas','Cuidado y salud','Ropa','Ferretería','Construcción','Hogar','Electrónica','Repuestos','Campo','Papelería','Juguetes y deporte','Accesorios','Limpieza','Restringidas'];
const categories=[
 ['Arroz|Harina|Queso|Huevos|Carne|Pasta|Aceite|Sal|Azúcar|Lentejas',.75,1,5],
 ['Agua mineral|Soda|Limonada|Malta|Gaseosa|Leche|Cacao|Té|Jugo de naranja|Yerba mate',.55,1,8],
 ['Jabón|Champú|Dentífrico|Gasas|Vendas|Algodón|Desodorante|Crema|Termómetro|Cepillo dental',1.3,1,0],
 ['Pantalón|Blusa|Chaqueta|Sandalias|Medias|Sombrero|Falda|Vestido|Traje|Uniforme',5,2,0],
 ['Martillo|Llave inglesa|Pala|Serrucho|Alicate|Clavos|Taladro|Tornillos|Destornillador|Cuerda',3,2,0],
 ['Cemento|Arena|Grava|Madera|Baldosas|Pintura|Ladrillos|Tubería|Tejas|Yeso',4,5,0],
 ['Mesa|Silla|Sofá|Colchón|Ventilador|Nevera|Licuadora|Lámpara|Olla|Sábanas',19,6,0],
 ['Equipo de sonido|Walkman|Calculadora|VHS|Teléfono fijo|Reloj digital|Pilas|Cámara|Tocadiscos|Antena',13,3,0],
 ['Neumáticos|Bujías|Correas|Frenos|Batería|Filtros|Espejos|Parabrisas|Faros|Amortiguadores',10,4,0],
 ['Semillas|Fardos|Maíz|Papas|Cebollas|Tomates|Plátanos|Piña|Coco|Calabaza',.9,2,6],
 ['Cuadernos|Lápices|Libros|Revistas|Periódicos|Sobres|Cartas|Mapas|Diccionario|Carpetas',.7,1,0],
 ['Muñeca|Pelota|Raqueta|Guante|Patines|Canicas|Dominó|Ajedrez|Cometa|Camión de juguete',2.4,2,0],
 ['Gafas|Carteras|Collares|Aretes|Pulseras|Mochilas|Cinturones|Bolsos|Anillos|Paraguas',4,1,0],
 ['Escoba|Detergente|Esponjas|Paños|Balde|Cepillos|Desinfectante|Cera|Trapeador|Servilletas',.8,2,0]
];
const effects=['Fatiga','Aislamiento','Crisis de salud','Conflictos','Ausentismo'];
function expandCatalog(){

 domains.push('Profesiones','Sociedad');
 skills.push('Medicina','Construcción','Marketing','Derecho','Agricultura','Diplomacia','Puntería','Creatividad');
 affinities.push(2,0,3,2,5,3,5,2);talents.push('Especialista','Inventiva');flaws.push('Inconstancia','Apatía');
 traits.push('empático','agresivo','astuto','disciplinado','generoso','carismático','aventurero','impulsivo','paciente','perfeccionista','optimista','creativo','competitivo','avaricioso');
 cars.push('Bicicleta','Furgoneta','Camión','Autobús','Lancha de carga','Avión privado');
 rooms.push('Baño','Gimnasio','Biblioteca','Lavandería','Sala de juegos','Consultorio','Tienda','Bóveda');
 for(const [z,sk,min,list] of [
 [0,12,0,'Vendedor ambulante|Repartidor de diarios|Florista|Guía turístico'],
 [4,10,1,'Auxiliar de cocina|Panadero|Cocinero|Pastelero|Chef'],
 [3,25,0,'Obrero|Pintor|Albañil|Carpintero|Electricista|Maestro de obras'],
 [3,9,3,'Taxista|Chofer de autobús|Camionero|Capitán|Piloto'],
 [1,13,1,'Dependiente|Comprador|Comerciante|Corredor inmobiliario'],
 [4,17,2,'Vigilante|Escolta|Guardia de seguridad|Jefe de seguridad'],
 [2,24,6,'Paramédico|Enfermero|Farmacéutico|Médico|Cirujano'],
 [2,11,3,'Tutor|Instructor|Profesor|Investigador|Director escolar'],
 [2,15,3,'Secretario|Auditor|Contador|Gerente financiero'],
 [2,27,5,'Funcionario|Inspector|Abogado|Fiscal|Juez'],
 [3,28,0,'Jornalero|Agricultor|Ganadero|Agrónomo'],
 [4,31,1,'Músico|Actor|Locutor|Presentador|Periodista'],
 [3,8,1,'Aprendiz de taller|Soldador|Tornero|Supervisor industrial'],
 [2,11,8,'Técnico de redes|Diseñador web|Gestor de tienda digital|Desarrollador móvil']
 ])list.split('|').forEach((name,i)=>{let req=min+i*2;jobs.push([name,req,11+req*3+i,6+Math.min(2,i)]);jobPlaces.push(z);jobSkill.push(sk)});
 let additions=['Baño público','Fuente de agua','Farmacia','Granja','Constructora','Empresa de seguridad','Emisora','Videoclub','Discoteca','Escuela de música','Plaza de abastos','Consultorio','Astillero','Aeródromo','Gasolinera','Mueblería','Imprenta','Club deportivo','Establo','Fábrica de muebles','Cibercafé','Tienda digital','Estudio móvil','Centro de rehabilitación','Comedor nocturno'];
 additions.forEach((n,i)=>venues.push([n,[0,0,2,3,3,2,2,1,4,4,1,2,3,3,3,1,2,0,4,3,2,2,2,2,0][i],i<2||i>=23?0:i===8?16:6,i<2||i===8||i>=23?24:21,[16,16,16,6,6,27,8,14,3,18,19,16,23,23,23,6,8,17,34,6,18,19,18,16,16][i],i<2||i>=23?0:600+((i*791)%3100)]));
 venues.push(['Hospital General',2,0,24,16,0],['Comisaría',2,0,24,31,0])
 categories.forEach(([list,b,size,life],cat)=>list.split('|').forEach((name,i)=>products.push([name,amt(b*[1,1.2,1.5,1.4,2,3,1.7,.9,2.5,1.3][i]),size,life,0,cat+1])));
 'Nébula Eclipse Prisma Carmesí Bruma Aurora Vértigo Sirena Lumbre Quimera Índigo Nácar Ceniza Solsticio Umbral Loto Astral Áurea Cometa Espejismo Órbita'.split(' ').forEach((s,i)=>products.push([s,4+i%9,1,0,1,15]));
 products.push(['Tela',2,1,0,0,4],['Pescado',1.4,1,3,0,1]);
}
const jobYear=i=>[1995,2000,2005,2010][i-jobs.length+4]||1990;
const siteYear=i=>({62:1995,63:2005,64:2010})[i]||1990;
const namesDays=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
function createProfile(){
 let id=valOf('temper'),[good,bad,sk]=perfiles[id],a=g.sim;
 g.world.body={identidad:valOf('gender')?'Mujer':'Hombre',caracter:caracteres[id]};
 a.attr[affinities[sk]]+=2;a.attr[(affinities[sk]+3)%8]-=2;
 origin21();a.sk[sk]=10;a.tal=[good];a.bad=[bad];g.world.tree[0]=g.name+' · '+(valOf('gender')?'Fundadora':'Fundador');
}
function creationPanel(){
 return selectBox('origin21','Origen',origins21,0)+selectBox('level21','Dificultad',['Cinematográfica','Simulación','Realista'],1)+selectBox('gender','Personaje',['Hombre','Mujer'],0)+selectBox('temper','Personalidad',caracteres.map((s,i)=>s+' · +10 '+skills[perfiles[i][2]]),0)
}
const sexOf=p=>'Adela Ana Ángeles Beatriz Camila Carmen Catalina Clara Daniela Diana Dulce Elena Elisa Eva Flor Gloria Graciela Inés Isabel Laura Leonor Lola Lucía Mariela Marta Natalia Olga Paula Pilar Rosa Silvia Sofía Teresa Virginia Amalia Celia Rosario Luz Irene Paola Alba Alicia'.split(' ').includes(who(p))?'Mujer':/^Familiar/.test(p.name)&&p.id%2?'Mujer':'Hombre';
function upgradeLife(){
 const a=g.sim;
 if(a.sk.length===24)a.sk.push(...Array(8).fill(0));
 if(a.needs.length===7)a.needs.push(85,85);
 a.rep[6]??=0;a.rep[7]??=0;
 if(!g.v2){
 g.v2={plan:defaultPlan(0),resume:0,alerts:[],report:null,food:35,rest:24,reserve:0,mode:g.auto?2:0,template:0,category:0,filter:0,layer:0,credit:55,record:0,evidence:0,press:0,conduct:0,prior:g.wanted,prices:1,jobCity:g.city,miles:0,fuel:100,wear:0,goal:0,career:0,subs:[0,0,0],inflation:2,insurance:0,flashes:[],subsidiaries:[],horses:[],repeat:[],hospital:0,pauses:[true,true,true],tax:6};
 if(g.world.body.identidad==='Sin especificar')g.world.body.identidad='Hombre';
 }
 let v=g.v2;check(Array.isArray(v.plan)&&v.plan.length<=100&&v.plan.every(x=>Number.isInteger(x.at)&&x.at>=0&&x.at<1440&&Number.isInteger(x.kind)&&acts[x.kind]&&Number.isInteger(x.days)&&x.days>0&&x.days<=127)&&Array.isArray(v.alerts)&&Array.isArray(v.repeat)&&Number.isFinite(v.prices)&&v.prices>0,'La agenda de la copia está dañada.');
 for(let [c,r] of g.local.entries()){
 r.blocks??=districts.map((_,z)=>({wealth:30+((c*13+z*19)%50),use:4+z,damage:0,aid:0,pressure:0,school:42+(z*7),infra:40+c*5,disorder:0}));
 }
 if(!v.applicants){v.applicants=true;for(let c=0;c<6;c++)newApplicant(c,true)}
 check(g.local.every(r=>Array.isArray(r.blocks)&&r.blocks.length===6&&r.blocks.every(b=>['wealth','use','infra','damage','disorder','school','aid','pressure'].every(k=>Number.isFinite(b[k])))),'Indicadores de ciudad inválidos.');
 check(!v.running||(Number.isSafeInteger(v.running.left)&&v.running.left>0&&v.running.left<=1800&&Number.isSafeInteger(v.running.k)&&acts[v.running.k]&&Number.isFinite(v.running.cost)&&v.running.cost>=0&&Number.isInteger(v.running.travel)&&v.running.travel>=0&&v.running.travel<=v.running.left),'Actividad guardada incompatible.');
 check(v.repeat.every(x=>products[x.id]&&!products[x.id][4]&&g.world.shops[x.shop]&&Number.isInteger(x.n)&&x.n>0&&Number.isFinite(x.price)&&x.price>0),'Contrato incompatible.');
 check(g.people.every(p=>!p.employee||(!p.crew&&Number.isFinite(p.employee.wage)&&p.employee.wage>0&&(p.employee.site===-1||g.assets[p.employee.site]))),'Contrato laboral incompatible.');
 init21();g.people.forEach(p=>{person(p);p.sex??=sexOf(p);p.rel.gratitud??=0;p.rel.interes??=Math.floor(p.debt/2)});
}
function newApplicant(c,street=false){
 let i=g.people.length,p=backgroundApplicant(i,c);
 if(street){p.cash=0;p.home='Sin vivienda';p.job='Sin empleo'}
 p.candidate=true;g.people.push(person(p));p.salary=0;p.sex=sexOf(p);return p
}
function backgroundApplicant(id,city){
 return {id,city,name:choice(firsts,id*17)+' '+choice(lasts,id*29),born:day()-7300-id%31*365,job:'Sin empleo',home:'pensión',cash:12,trait:choice(traits,id),like:choice(likes,id),goal:choice(goals,id),bond:0,love:0,crew:false,weapon:0,last:-1,memo:''}
}

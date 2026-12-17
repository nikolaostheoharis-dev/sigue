/* Sigue – content. All exercises and sentences written for this app.
   Spanish: neutral Latin American (tú + ustedes, no vosotros). Spain-only words are shown in small text with "ES". */
/* Format of a word: [article, word, plural, English, Spain word, example with **word**, translation, type] */
const PICS={"llave":"🔑","bicicleta":"🚲","metro":"🚇","estación":"🚉","boleto":"🎫","niña":"👧","departamento":"🏢","cuarto":"🛋️","cocina":"🍳","desayuno":"🥐","trabajo":"💼","cita":"📅","cuenta":"🧾","médico":"🧑‍⚕️","farmacia":"💊","hospital":"🏥","supermercado":"🛒","pan":"🥖","queso":"🧀","carro":"🚗","tren":"🚆","ciudad":"🏙️","país":"🗺️","familia":"👨‍👩‍👧","niño":"🧒","semana":"🗓️","reloj":"🕰️","paraguas":"☂️","bolso":"👜","celular":"📱","ventana":"🪟","puerta":"🚪","silla":"🪑","cuchara":"🥄","cuchillo":"🔪","vaso":"🥛","hermano":"👬","hermana":"👭","botella":"🍾","computadora":"💻",
 "mesa":"<svg width=\"60%\" height=\"60%\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><path d=\"M2 9h20M5 9v11M19 9v11M3 9l2-3h14l2 3\"/></svg>",
 "refrigerador":"<svg width=\"60%\" height=\"60%\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.8\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><rect x=\"6\" y=\"2\" width=\"12\" height=\"20\" rx=\"2\"/><path d=\"M6 10h12M9 5v2M9 13v3\"/></svg>",
 "fin de semana":"<b style=\"font-size:11px;font-family:Inter,sans-serif;letter-spacing:-.02em\">sá·do</b>"};
const VPICS={"vivir":"🏠","aprender":"📚","trabajar":"💼","manejar":"🚗","dormir":"😴","comer":"🍽️","hablar":"🗣️","leer":"📖","ir":"🚶","levantarse":"⏰","comprar":"🛒","llamar":"📞","tomar":"🤲","ser":"🙋","tener":"🫴","poder":"💪","querer":"🎯","venir":"👋","estar":"📍"};
const WORDS_BASE = [
 ['la','llave','llaves','key',null,'No encuentro mi **llave**.','I can\'t find my key.'],
 ['la','bicicleta','bicicletas','bicycle',null,'Voy al trabajo en **bicicleta**.','I ride my bike to work.'],
 ['el','metro','metros','underground, subway',null,'El **metro** pasa cada cinco minutos.','The subway comes every five minutes.'],
 ['la','estación','estaciones','station',null,'Nos vemos en la **estación**.','We\'ll meet at the station.'],
 ['el','boleto','boletos','ticket','el billete','¿Ya tienes el **boleto**?','Do you already have the ticket?'],
 ['la','niña','niñas','girl',null,'La **niña** juega en el parque.','The girl is playing in the park.'],
 ['el','departamento','departamentos','apartment','el piso','Nuestro **departamento** tiene tres cuartos.','Our apartment has three rooms.'],
 ['el','cuarto','cuartos','room, bedroom','la habitación','El **cuarto** es muy luminoso.','The room is very bright.'],
 ['la','mesa','mesas','table',null,'La comida está en la **mesa**.','The food is on the table.'],
 ['la','cocina','cocinas','kitchen',null,'Cocinamos juntos en la **cocina**.','We cook together in the kitchen.'],
 ['el','desayuno','desayunos','breakfast',null,'En el **desayuno** como pan con queso.','For breakfast I eat bread with cheese.'],
 ['el','refrigerador','refrigeradores','fridge','la nevera','La leche está en el **refrigerador**.','The milk is in the fridge.'],
 ['el','trabajo','trabajos','work, job',null,'Después del **trabajo** voy al supermercado.','After work I go to the supermarket.'],
 ['la','cita','citas','appointment, date',null,'Mañana tengo una **cita** con el médico.','I have a doctor\'s appointment tomorrow.'],
 ['la','cuenta','cuentas','bill, check',null,'La **cuenta**, por favor.','The check, please.'],
 ['el','médico','médicos','doctor',null,'El **médico** dice que tengo que dormir más.','The doctor says I have to sleep more.'],
 ['la','farmacia','farmacias','pharmacy',null,'La **farmacia** está a la vuelta de la esquina.','The pharmacy is just around the corner.'],
 ['el','hospital','hospitales','hospital',null,'El **hospital** está al lado del parque.','The hospital is next to the park.'],
 ['el','supermercado','supermercados','supermarket',null,'El **supermercado** cierra a las diez.','The supermarket closes at ten.'],
 ['el','pan','panes','bread',null,'Compro **pan** todas las mañanas.','I buy bread every morning.'],
 ['el','queso','quesos','cheese',null,'El **queso** de Suiza es muy bueno.','The cheese from Switzerland is very good.'],
 ['el','carro','carros','car','el coche','Nuestro **carro** está en el garaje.','Our car is in the garage.'],
 ['el','tren','trenes','train',null,'El **tren** a Cusco sale a las seis.','The train to Cusco leaves at six.'],
 ['la','ciudad','ciudades','city',null,'Bogotá es una **ciudad** muy grande.','Bogotá is a very big city.'],
 ['el','país','países','country',null,'Grecia es un **país** muy bonito.','Greece is a very beautiful country.'],
 ['la','familia','familias','family',null,'Mi **familia** vive en Atenas.','My family lives in Athens.'],
 ['el','hermano','hermanos','brother',null,'Mi **hermano** es mayor que yo.','My brother is older than me.'],
 ['la','hermana','hermanas','sister',null,'Mi **hermana** trabaja en un banco.','My sister works in a bank.'],
 ['el','niño','niños','child, boy',null,'El **niño** ya está dormido.','The child is already asleep.'],
 ['la','semana','semanas','week',null,'La próxima **semana** estoy de vacaciones.','Next week I\'m on vacation.'],
 ['el','fin de semana','fines de semana','weekend',null,'¿Qué haces el **fin de semana**?','What are you doing at the weekend?'],
 ['el','reloj','relojes','clock, watch',null,'El **reloj** de la pared no funciona.','The clock on the wall isn\'t working.'],
 ['el','paraguas','paraguas','umbrella',null,'¡Lleva un **paraguas**!','Take an umbrella!'],
 ['el','bolso','bolsos','bag, handbag',null,'Mi **bolso** pesa demasiado.','My bag is too heavy.'],
 ['el','celular','celulares','mobile phone','el móvil','Mi **celular** no tiene batería.','My phone is dead.'],
 ['la','ventana','ventanas','window',null,'Cierra la **ventana**, por favor.','Please close the window.'],
 ['la','puerta','puertas','door',null,'La **puerta** está abierta.','The door is open.'],
 ['la','silla','sillas','chair',null,'La **silla** es muy cómoda.','The chair is very comfortable.'],
 ['el','vaso','vasos','glass',null,'Un **vaso** de agua, por favor.','A glass of water, please.'],
 ['la','botella','botellas','bottle',null,'La **botella** está vacía.','The bottle is empty.'],
 ['la','cuchara','cucharas','spoon',null,'Necesito una **cuchara** para la sopa.','I need a spoon for the soup.'],
 ['el','cuchillo','cuchillos','knife',null,'El **cuchillo** está muy afilado.','The knife is very sharp.'],
 ['la','computadora','computadoras','computer','el ordenador','Mi **computadora** es muy lenta.','My computer is very slow.']
];

function ruleFor(n){
 const w=n.w;
 if(w==='agua') return '<b>agua</b> is feminine (el agua fría), but takes <b>el</b> because it starts with a stressed <b>a-</b>.';
 if(/(ción|sión|dad|tad|tud|umbre)$/.test(w)) return 'Words ending in <b>-ción, -sión, -dad, -tad, -tud, -umbre</b> are always <b>la</b>.';
 if(/(aje|or|ón)$/.test(w)&&n.a==='el') return 'Words ending in <b>-aje, -or</b> and most in <b>-ón</b> are <b>el</b> (but: la flor, la canción).';
 if(/^(día|mapa|problema|idioma|sofá|planeta|tema|programa|clima|sistema)$/.test(w)) return 'An exception: ends in -a but is <b>el</b>. Many words in <b>-ma</b> (el problema, el idioma) come from Greek and are el.';
 if(/^(mano|foto|moto|radio)$/.test(w)) return 'An exception: ends in -o but is <b>la</b> (la mano, la foto, la moto).';
 if(/a$/.test(w)&&n.a==='la') return 'Most nouns ending in <b>-a</b> are <b>la</b>.';
 if(/o$/.test(w)&&n.a==='el') return 'Most nouns ending in <b>-o</b> are <b>el</b>.';
 if(/ez$/.test(w)&&n.a==='la') return 'Words ending in <b>-ez</b> are usually <b>la</b>.';
 return 'No reliable rule for this ending: learn it as one unit, <b>'+n.a+' '+w+'</b>.';
}

// persons: yo, tú, él/ella/usted, nosotros, ellos/ellas/ustedes (Latin America: ustedes for every plural "you")
const P=['yo','tú','él/ella/usted','nosotros','ellos/ustedes'];
const SAYP=['yo','tú','él','nosotros','ellos'];
// regular forms: R('habl','ar') → present, pretérito, imperfecto
function R(st,c){
 if(c==='ar')return{pr:[st+'o',st+'as',st+'a',st+'amos',st+'an'],pf:[st+'é',st+'aste',st+'ó',st+'amos',st+'aron'],pt:[st+'aba',st+'abas',st+'aba',st+'ábamos',st+'aban']};
 if(c==='er')return{pr:[st+'o',st+'es',st+'e',st+'emos',st+'en'],pf:[st+'í',st+'iste',st+'ió',st+'imos',st+'ieron'],pt:[st+'ía',st+'ías',st+'ía',st+'íamos',st+'ían']};
 return{pr:[st+'o',st+'es',st+'e',st+'imos',st+'en'],pf:[st+'í',st+'iste',st+'ió',st+'imos',st+'ieron'],pt:[st+'ía',st+'ías',st+'ía',st+'íamos',st+'ían']}}
const L=s=>s.split(',');
// V(verb, English, unit, tag, forms, pretérito regular|irregular, examples [presente, pretérito, imperfecto], note)
const V=(v,en,kap,tag,f,aux,ex,note)=>({v,en,kap,tag,pr:f.pr,pf:f.pf,pt:f.pt,aux,ex,note});
const F=(pr,pf,pt)=>({pr:L(pr),pf:L(pf),pt:L(pt)});
const VERBS=[
 V('vivir','to live',2,'regular -ir',R('viv','ir'),'regular',[['**Vivimos** en Basilea desde hace tres años.','We have lived in Basel for three years.'],['Mi abuela **vivió** muchos años en Atenas.','My grandmother lived in Athens for many years.'],['De niño **vivía** cerca del mar.','As a child I lived near the sea.']]),
 V('aprender','to learn',2,'regular -er',R('aprend','er'),'regular',[['¿**Aprendes** español todas las noches?','Do you learn Spanish every evening?'],['Hoy **aprendimos** diez palabras nuevas.','Today we learned ten new words.'],['En la escuela **aprendía** inglés.','At school I was learning English.']]),
 V('trabajar','to work',2,'regular -ar',R('trabaj','ar'),'regular',[['Mi esposa **trabaja** en una empresa grande.','My wife works at a big company.'],['Ayer **trabajé** hasta las ocho.','Yesterday I worked until eight.'],['Antes **trabajaba** en Grecia.','I used to work in Greece.']]),
 V('ser','to be (who/what)',3,'irregular',F('soy,eres,es,somos,son','fui,fuiste,fue,fuimos,fueron','era,eras,era,éramos,eran'),'irregular',[['**Soy** de Grecia, pero vivo en Suiza.','I\'m from Greece, but I live in Switzerland.'],['La fiesta **fue** increíble.','The party was incredible.'],['Mi papá **era** profesor.','My dad was a teacher.']]),
 V('estar','to be (where/how)',3,'irregular',F('estoy,estás,está,estamos,están','estuve,estuviste,estuvo,estuvimos,estuvieron','estaba,estabas,estaba,estábamos,estaban'),'irregular',[['¿**Estás** en casa esta noche?','Are you at home tonight?'],['El año pasado **estuvimos** en Lima.','Last year we were in Lima.'],['Cuando llegué, todos **estaban** cansados.','When I arrived, everyone was tired.']]),
 V('tener','to have',4,'irregular yo: tengo',F('tengo,tienes,tiene,tenemos,tienen','tuve,tuviste,tuvo,tuvimos,tuvieron','tenía,tenías,tenía,teníamos,tenían'),'irregular',[['¿**Tienes** tiempo mañana?','Do you have time tomorrow?'],['Ayer **tuve** dolor de cabeza.','Yesterday I had a headache.'],['No **teníamos** tiempo para desayunar.','We had no time for breakfast.']]),
 V('ir','to go',4,'irregular',F('voy,vas,va,vamos,van','fui,fuiste,fue,fuimos,fueron','iba,ibas,iba,íbamos,iban'),'irregular',[['El sábado **vamos** al cine.','On Saturday we\'re going to the cinema.'],['El verano pasado **fuimos** a Cartagena.','Last summer we went to Cartagena.'],['De niño **iba** a la escuela en bicicleta.','As a child I rode my bike to school.']]),
 V('manejar','to drive',2,'regular -ar',R('manej','ar'),'regular',[['¡**Manejas** muy rápido!','You drive very fast!'],['**Manejamos** de Santiago a Valparaíso.','We drove from Santiago to Valparaíso.'],['Mi papá **manejaba** un taxi.','My dad used to drive a taxi.']],'In Spain: conducir.'),
 V('dormir','to sleep',5,'o → ue',F('duermo,duermes,duerme,dormimos,duermen','dormí,dormiste,durmió,dormimos,durmieron','dormía,dormías,dormía,dormíamos,dormían'),'irregular',[['El bebé ya **duerme**.','The baby is already asleep.'],['¿**Dormiste** bien?','Did you sleep well?'],['En vacaciones **dormíamos** hasta las diez.','On vacation we used to sleep until ten.']],'Pretérito: o → u only with él and ellos (durmió, durmieron).'),
 V('comer','to eat',2,'regular -er',R('com','er'),'regular',[['¿Qué **comes** en el desayuno?','What do you eat for breakfast?'],['**Comimos** pescado en el restaurante.','We ate fish at the restaurant.'],['Él **comía** todos los días en la cafetería.','He ate in the cafeteria every day.']]),
 V('hablar','to speak',2,'regular -ar',R('habl','ar'),'regular',[['¿**Hablas** griego?','Do you speak Greek?'],['**Hablé** con el dueño del departamento.','I spoke to the owner of the apartment.'],['Ella **hablaba** muy despacio.','She spoke very slowly.']]),
 V('leer','to read',2,'regular -er',F('leo,lees,lee,leemos,leen','leí,leíste,leyó,leímos,leyeron','leía,leías,leía,leíamos,leían'),'regular',[['Él **lee** el periódico todas las mañanas.','He reads the newspaper every morning.'],['¿Ya **leíste** el libro?','Have you read the book yet?'],['De niño **leía** muchos cómics.','As a child I read lots of comics.']],'Regular endings, but i → y between vowels: leyó, leyeron.'),
 V('tomar','to take, to drink',2,'regular -ar',R('tom','ar'),'regular',[['¿**Tomas** un café?','Will you have a coffee?'],['**Tomé** el bus de las siete.','I took the seven o\'clock bus.'],['Siempre **tomábamos** té en la tarde.','We always drank tea in the afternoon.']],'In Spain people often say coger for "to take" (a bus). In much of Latin America avoid coger.'),
 V('venir','to come',4,'irregular yo: vengo',F('vengo,vienes,viene,venimos,vienen','vine,viniste,vino,vinimos,vinieron','venía,venías,venía,veníamos,venían'),'irregular',[['¿De dónde **vienes**?','Where are you coming from?'],['El técnico **vino** muy tarde.','The technician came very late.'],['Mis amigos siempre **venían** los domingos.','My friends always came on Sundays.']]),
 V('poder','can, to be able to',5,'o → ue',F('puedo,puedes,puede,podemos,pueden','pude,pudiste,pudo,pudimos,pudieron','podía,podías,podía,podíamos,podían'),'irregular',[['¿Me **puedes** ayudar, por favor?','Can you help me, please?'],['Lamentablemente no **pude** venir.','Unfortunately I couldn\'t come.'],['Antes **podía** nadar muy bien.','I used to be able to swim very well.']]),
 V('querer','to want, to love',5,'e → ie',F('quiero,quieres,quiere,queremos,quieren','quise,quisiste,quiso,quisimos,quisieron','quería,querías,quería,queríamos,querían'),'irregular',[['¿**Quieres** venir al cine con nosotros?','Do you want to come to the cinema with us?'],['**Quise** llamarte, pero no tenía señal.','I tried to call you, but I had no signal.'],['De niña **quería** ser médica.','As a girl she wanted to be a doctor.']]),
 V('levantarse','to get up',8,'reflexive',F('me levanto,te levantas,se levanta,nos levantamos,se levantan','me levanté,te levantaste,se levantó,nos levantamos,se levantaron','me levantaba,te levantabas,se levantaba,nos levantábamos,se levantaban'),'regular',[['**Me levanto** todos los días a las seis.','I get up at six every day.'],['Hoy **me levanté** tarde.','Today I got up late.'],['Los domingos **nos levantábamos** a las diez.','On Sundays we used to get up at ten.']]),
 V('comprar','to buy',2,'regular -ar',R('compr','ar'),'regular',[['¿Dónde **compras** la fruta?','Where do you buy fruit?'],['**Compramos** todo en el supermercado.','We bought everything at the supermarket.'],['Ella **compraba** el pan en la panadería de la esquina.','She used to buy bread at the corner bakery.']]),
 V('llamar','to call (phone)',2,'regular -ar',R('llam','ar'),'regular',[['Te **llamo** esta noche.','I\'ll call you tonight.'],['¿Ya **llamaste** al médico?','Have you called the doctor yet?'],['Él **llamaba** a su mamá todos los domingos.','He called his mother every Sunday.']])
];

const AUXWHY={regular:'Regular pretérito: <b>-ar</b> → é, aste, ó, amos, aron; <b>-er/-ir</b> → í, iste, ió, imos, ieron. Small spelling changes (llegué, busqué, leyó) still count as regular.',
 irregular:'Irregular pretérito: a new stem and endings without accents (tuve, hice, estuve, pude), or a vowel change with él/ellos (durmió, pidió). Learn these as a set.'};

// Grammar units. The app follows these units, A1 → B1.
const CHAPTERS=[
 {k:1,t:'Pronombres personales',sub:'yo, tú, usted, ellos…',
  rule:'Singular: <b>yo, tú, él / ella</b>. Plural: <b>nosotros, ellos / ellas</b>. Formal "you": <b>usted</b> (plural: <b>ustedes</b>). In Latin America <b>ustedes</b> is the only plural "you", for friends too. Spanish often drops the pronoun: <b>Hablo</b> español = I speak Spanish.',
  ex:[{m:'mc',q:'Ella es Ana. ___ es de Bogotá.',o:['Él','Ella','Usted'],a:'Ella',why:'Ana is a woman → ella.',en:'This is Ana. She\'s from Bogotá.',spoil:true},
      {m:'mc',q:'Señor Pérez, ¿___ es de Lima?',o:['tú','usted','él'],a:'usted',why:'Señor Pérez is formal → usted.',en:'Mr Pérez, are you from Lima?'},
      {m:'mc',q:'Pablo y Lucía, ¿dónde viven ___?',o:['ustedes','ellos','nosotros'],a:'ustedes',why:'Talking to two people in Latin America → ustedes, even friends.',en:'Pablo and Lucía, where do you live?'},
      {m:'type',q:'María y yo vivimos en Lima. → ___ vivimos en Lima.',h:'María and I',a:['nosotros','nosotras'],why:'María y yo → nosotros.',en:'María and I live in Lima. → We live in Lima.',spoil:true},
      {m:'mc',q:'Mis hermanas viven en Atenas. ___ son muy simpáticas.',o:['Ellas','Ellos','Ustedes'],a:'Ellas',why:'Only women → ellas.',en:'My sisters live in Athens. They are very nice.',spoil:true},
      {m:'type',q:'¿Hablas inglés? – Sí, ___ hablo inglés.',h:'I',a:['yo'],why:'yo = I. (You can also just say: Sí, hablo inglés.)',en:'Do you speak English? – Yes, I speak English.',spoil:true}]},
 {k:2,t:'Presente: verbos regulares',sub:'-ar, -er, -ir',
  rule:'Stem + ending. <b>-ar</b>: habl<b>o</b>, habl<b>as</b>, habl<b>a</b>, habl<b>amos</b>, habl<b>an</b>. <b>-er</b>: com<b>o</b>, com<b>es</b>, com<b>e</b>, com<b>emos</b>, com<b>en</b>. <b>-ir</b>: like -er, except viv<b>imos</b>.',
  ex:[{m:'mc',q:'¿Dónde ___ tú?',h:'vivir',o:['vivo','vives','vive','viven'],a:'vives',why:'tú → -es (-ir verbs like -er).',en:'Where do you live?',spoil:true},
      {m:'type',q:'Nosotros ___ en una empresa suiza.',h:'trabajar',a:['trabajamos'],why:'nosotros → -amos.',en:'We work at a Swiss company.',spoil:true},
      {m:'mc',q:'Ella ___ en un banco.',h:'trabajar',o:['trabajo','trabaja','trabajas'],a:'trabaja',why:'ella → -a.',en:'She works in a bank.'},
      {m:'type',q:'Yo ___ español todos los días.',h:'estudiar',a:['estudio'],why:'yo → -o.',en:'I study Spanish every day.',spoil:true},
      {m:'mc',q:'Nosotros ___ en Medellín.',h:'vivir',o:['vivemos','vivimos','viven'],a:'vivimos',why:'-ir verbs: nosotros → -imos.',en:'We live in Medellín.',spoil:true},
      {m:'type',q:'¿Ustedes ___ carne?',h:'comer',a:['comen'],why:'ustedes → -en (same as ellos).',en:'Do you (all) eat meat?',spoil:true}]},
 {k:3,t:'Ser y estar',sub:'two verbs for "to be"',
  rule:'<b>ser</b> (soy, eres, es, somos, son): who or what something is: origin, job, character, time. <b>estar</b> (estoy, estás, está, estamos, están): where something is, and how someone feels right now. Tip: <b>¿Cómo estás?</b> vs <b>¿Cómo eres?</b>',
  ex:[{m:'mc',q:'Yo ___ de Grecia.',o:['soy','estoy','es'],a:'soy',why:'Origin → ser.',en:'I\'m from Greece.',spoil:true},
      {m:'mc',q:'Hoy ___ muy cansado.',o:['estoy','soy','está'],a:'estoy',why:'How you feel now → estar.',en:'Today I\'m very tired.',spoil:true},
      {m:'type',q:'La farmacia ___ al lado del banco.',h:'ser / estar',a:['está'],why:'Location → estar: está.',en:'The pharmacy is next to the bank.',spoil:true},
      {m:'mc',q:'Mi hermana ___ médica.',o:['es','está','son'],a:'es',why:'Job → ser.',en:'My sister is a doctor.',spoil:true},
      {m:'type',q:'¿Cómo ___ tú? – Bien, gracias.',h:'ser / estar',a:['estás'],why:'How are you (right now)? → estás.',en:'How are you? – Fine, thanks.',spoil:true},
      {m:'mc',q:'Nosotros ___ muy contentos con el departamento.',o:['estamos','somos','están'],a:'estamos',why:'A feeling → estar.',en:'We are very happy with the apartment.',spoil:true}]},
 {k:4,t:'Verbos irregulares',sub:'tener, ir, hacer, venir…',
  rule:'Many common verbs are irregular. <b>yo</b> forms in <b>-go</b>: ten<b>go</b>, ha<b>go</b>, ven<b>go</b>, sal<b>go</b>, pon<b>go</b>, di<b>go</b>. <b>ir</b>: voy, vas, va, vamos, van. Also: <b>sé</b> (saber), <b>conozco</b> (conocer), <b>doy</b> (dar), <b>veo</b> (ver).',
  ex:[{m:'mc',q:'Yo ___ dos hijos.',h:'tener',o:['teno','tengo','tienes'],a:'tengo',why:'tener → yo tengo.',en:'I have two children.',spoil:true},
      {m:'type',q:'¿Adónde ___ tú el sábado?',h:'ir',a:['vas'],why:'ir → tú vas.',en:'Where are you going on Saturday?',spoil:true},
      {m:'mc',q:'¿Qué ___ ustedes el fin de semana?',h:'hacer',o:['hacen','hacemos','hagan'],a:'hacen',why:'ustedes hacen.',en:'What are you (all) doing at the weekend?',spoil:true},
      {m:'type',q:'Yo no ___ dónde está la estación.',h:'saber',a:['sé'],why:'saber → yo sé (with an accent).',en:'I don\'t know where the station is.',spoil:true},
      {m:'mc',q:'Yo ___ de casa a las siete.',h:'salir',o:['salo','salgo','sale'],a:'salgo',why:'salir → yo salgo.',en:'I leave home at seven.',spoil:true},
      {m:'type',q:'Nosotros ___ al supermercado.',h:'ir',a:['vamos'],why:'ir → nosotros vamos.',en:'We are going to the supermarket.',spoil:true}]},
 {k:5,t:'Verbos con cambio de raíz',sub:'e → ie, o → ue, e → i',
  rule:'The stem vowel changes in all forms <b>except nosotros</b>: qu<b>ie</b>ro, qu<b>ie</b>res… but <b>queremos</b>. p<b>ue</b>do, d<b>ue</b>rmo, v<b>ue</b>lvo (o → ue). p<b>i</b>do, s<b>i</b>rvo (e → i). <b>jugar</b>: j<b>ue</b>go.',
  ex:[{m:'mc',q:'¿___ un café?',h:'querer, tú',o:['Queres','Quieres','Quieren'],a:'Quieres',why:'e → ie: tú quieres.',en:'Do you want a coffee?',spoil:true},
      {m:'type',q:'Yo no ___ venir mañana.',h:'poder',a:['puedo'],why:'o → ue: yo puedo.',en:'I can\'t come tomorrow.',spoil:true},
      {m:'mc',q:'Nosotros ___ a las diez.',h:'volver',o:['vuelvemos','volvemos','vuelven'],a:'volvemos',why:'nosotros keeps the original vowel: volvemos.',en:'We come back at ten.',spoil:true},
      {m:'type',q:'El bebé ___ mucho.',h:'dormir',a:['duerme'],why:'o → ue: duerme.',en:'The baby sleeps a lot.',spoil:true},
      {m:'mc',q:'En el restaurante siempre ___ pescado.',h:'pedir, yo',o:['pedo','pido','pide'],a:'pido',why:'e → i: yo pido.',en:'At the restaurant I always order fish.',spoil:true},
      {m:'type',q:'Los niños ___ fútbol en el parque.',h:'jugar',a:['juegan'],why:'jugar: u → ue: juegan.',en:'The children play football in the park.',spoil:true}]},
 {k:6,t:'Género y plural',sub:'el/la, los/las, un/una',
  rule:'Nouns are masculine (<b>el</b>, <b>un</b>) or feminine (<b>la</b>, <b>una</b>). Most in <b>-o</b> are el, most in <b>-a</b> are la. Plural: <b>los / las</b>. Add <b>-s</b> after a vowel (casa → casas), <b>-es</b> after a consonant (ciudad → ciudades). <b>z → ces</b>: lápiz → lápices.',
  ex:[{m:'mc',q:'___ problema es grave.',o:['El','La','Los'],a:'El',why:'problema ends in -a but is masculine: el problema.',en:'The problem is serious.'},
      {m:'type',q:'una ciudad → dos ___',h:'plural',a:['ciudades'],why:'Consonant → -es: ciudades.',en:'one city → two cities',spoil:true},
      {m:'mc',q:'___ mano',o:['el','la','los'],a:'la',why:'An exception: la mano.',en:'the hand'},
      {m:'type',q:'el lápiz → los ___',h:'plural',a:['lápices'],why:'z → ces: lápices.',en:'the pencil → the pencils',spoil:true},
      {m:'mc',q:'Tengo ___ pregunta.',o:['un','una','unos'],a:'una',why:'la pregunta → una pregunta.',en:'I have a question.'},
      {m:'mc',q:'___ canciones son muy bonitas.',o:['Las','Los','La'],a:'Las',why:'la canción → las canciones.',en:'The songs are very beautiful.'}]},
 {k:7,t:'Gustar',sub:'me gusta, me gustan',
  rule:'The thing you like is the subject: <b>me gusta</b> el café (one thing), <b>me gustan</b> los perros (plural). With a verb: me gusta <b>bailar</b>. Pronouns: <b>me, te, le, nos, les</b>. To be clear: <b>a ella le</b> gusta.',
  ex:[{m:'mc',q:'Me ___ el café colombiano.',o:['gusta','gustan','gusto'],a:'gusta',why:'One thing → gusta.',en:'I like Colombian coffee.',spoil:true},
      {m:'mc',q:'¿Te ___ las empanadas?',o:['gusta','gustan','gustas'],a:'gustan',why:'Plural → gustan.',en:'Do you like empanadas?',spoil:true},
      {m:'type',q:'A nosotros ___ gusta viajar.',h:'pronoun',a:['nos'],why:'a nosotros → nos.',en:'We like travelling.',spoil:true},
      {m:'mc',q:'A mi papá ___ gusta el fútbol.',o:['le','les','lo'],a:'le',why:'One person (he) → le.',en:'My dad likes football.',spoil:true},
      {m:'type',q:'Me ___ bailar salsa.',h:'gustar',a:['gusta'],why:'With a verb (bailar) → gusta.',en:'I like dancing salsa.',spoil:true},
      {m:'mc',q:'A mis hijos ___ gustan los animales.',o:['le','les','nos'],a:'les',why:'Several people (they) → les.',en:'My children like animals.',spoil:true}]},
 {k:8,t:'Verbos reflexivos',sub:'me levanto, te duchas…',
  rule:'The pronoun goes <b>before</b> the verb: <b>me</b> levanto, <b>te</b> levantas, <b>se</b> levanta, <b>nos</b> levantamos, <b>se</b> levantan. With an infinitive it can go on the end: Tengo que levantar<b>me</b> temprano.',
  ex:[{m:'mc',q:'Yo ___ levanto a las seis.',o:['me','te','se'],a:'me',why:'yo → me.',en:'I get up at six.'},
      {m:'type',q:'¿A qué hora ___ acuestas?',h:'pronoun',a:['te'],why:'tú → te.',en:'What time do you go to bed?',spoil:true},
      {m:'mc',q:'Nosotros ___ duchamos por la mañana.',o:['nos','se','me'],a:'nos',why:'nosotros → nos.',en:'We shower in the morning.'},
      {m:'type',q:'¿Cómo ___ llama tu hermana?',h:'pronoun',a:['se'],why:'ella → se.',en:'What\'s your sister\'s name?',spoil:true},
      {m:'mc',q:'Mañana tengo que ___ temprano.',o:['levantarme','me levantar','levanto me'],a:'levantarme',why:'With an infinitive the pronoun goes on the end: levantarme.',en:'Tomorrow I have to get up early.',spoil:true},
      {m:'mc',q:'Which sentence is correct?',o:['Me llamo Nick.','Yo llamo me Nick.','Llamo me Nick.'],a:'Me llamo Nick.',why:'Pronoun before the verb: me llamo.',one:true,en:'My name is Nick.'}]},
 {k:9,t:'Ir a, tener que, poder',sub:'verb + infinitive',
  rule:'<b>ir a</b> + infinitive = going to (the future you\'ll use most in Latin America): <b>Voy a</b> llamar. <b>tener que</b> + infinitive = have to: <b>Tengo que</b> trabajar. <b>poder</b> + infinitive = can: <b>Puedo</b> venir. The second verb stays in the infinitive.',
  ex:[{m:'mc',q:'Mañana ___ llover.',o:['va a','va','vas a'],a:'va a',why:'ir a + infinitive: va a llover.',en:'It\'s going to rain tomorrow.',spoil:true},
      {m:'type',q:'Hoy ___ que trabajar hasta tarde.',h:'tener, yo',a:['tengo'],why:'tener que → tengo que.',en:'Today I have to work late.',spoil:true},
      {m:'mc',q:'Nosotros ___ visitar Machu Picchu.',o:['vamos a','vamos','van a'],a:'vamos a',why:'nosotros vamos a + infinitive.',en:'We are going to visit Machu Picchu.',spoil:true},
      {m:'type',q:'¿___ abrir la ventana, por favor?',h:'poder, usted',a:['puede'],why:'usted puede.',en:'Could you open the window, please?',spoil:true},
      {m:'mc',q:'Which sentence is correct?',o:['Tengo que comprar pan.','Tengo comprar pan.','Tengo que compro pan.'],a:'Tengo que comprar pan.',why:'tener que + infinitive.',one:true,en:'I have to buy bread.'},
      {m:'mc',q:'¿Qué ___ hacer este fin de semana?',h:'ir a, tú',o:['vas a','vas','va a'],a:'vas a',why:'tú vas a + infinitive.',en:'What are you going to do this weekend?',spoil:true}]}
];
const SECTIONS=[['A1 · Basics',1,8],['A2 · Past and everyday life',9,16],['B1 · More complex Spanish',17,24]];

// Problem pairs: ser/estar, por/para, pretérito/imperfecto
const CASES=[
 ['Mi hermano ___ ingeniero.','ser o estar',['es','está'],'es','ser','Job → ser.','My brother is an engineer.'],
 ['¿Dónde ___ el baño?','ser o estar',['es','está'],'está','estar','Location → estar.','Where is the bathroom?'],
 ['Hoy ___ muy cansada.','ser o estar',['soy','estoy'],'estoy','estar','A state right now → estar.','I\'m very tired today.'],
 ['Nosotros ___ de Grecia.','ser o estar',['somos','estamos'],'somos','ser','Origin → ser.','We\'re from Greece.'],
 ['La sopa ___ fría.','ser o estar',['es','está'],'está','estar','The soup has gone cold (a state) → estar.','The soup is cold.'],
 ['___ las ocho de la noche.','ser o estar',['Son','Están'],'Son','ser','Time → ser: son las ocho.','It\'s eight in the evening.'],
 ['Mi abuela ___ muy simpática.','ser o estar',['es','está'],'es','ser','Character → ser.','My grandmother is very nice.'],
 ['La fiesta ___ en mi casa.','ser o estar',['es','está'],'es','ser','An event takes place → ser (la fiesta es en…).','The party is at my house.'],
 ['El café ___ listo.','ser o estar',['es','está'],'está','estar','estar listo = to be ready.','The coffee is ready.'],
 ['Este regalo es ___ ti.','por o para',['por','para'],'para','para','Recipient → para.','This present is for you.'],
 ['Gracias ___ tu ayuda.','por o para',['por','para'],'por','por','Thanks for… → gracias por.','Thanks for your help.'],
 ['Estudio español ___ viajar a Colombia.','por o para',['por','para'],'para','para','Purpose (in order to) → para.','I study Spanish to travel to Colombia.'],
 ['Caminamos ___ el parque.','por o para',['por','para'],'por','por','Through / around a place → por.','We walk through the park.'],
 ['Te llamo ___ la noche.','por o para',['por','para'],'por','por','Part of the day → por la mañana / tarde / noche.','I\'ll call you in the evening.'],
 ['Necesito el informe ___ el lunes.','por o para',['por','para'],'para','para','Deadline → para.','I need the report by Monday.'],
 ['Pagué cien soles ___ los zapatos.','por o para',['por','para'],'por','por','Exchange / price → por.','I paid a hundred soles for the shoes.'],
 ['Salimos ___ Lima mañana.','por o para',['por','para'],'para','para','Destination → para.','We leave for Lima tomorrow.'],
 ['Ayer ___ al cine con Ana.','pretérito o imperfecto',['fui','iba'],'fui','pret','One finished event (ayer) → pretérito.','Yesterday I went to the cinema with Ana.'],
 ['De niño ___ al parque todos los días.','pretérito o imperfecto',['fui','iba'],'iba','imp','A habit in the past (todos los días) → imperfecto.','As a child I went to the park every day.'],
 ['___ las diez cuando llegaste.','pretérito o imperfecto',['Fueron','Eran'],'Eran','imp','Time in the past → imperfecto: eran las diez.','It was ten o\'clock when you arrived.'],
 ['Mientras cocinaba, ___ el teléfono.','pretérito o imperfecto',['sonó','sonaba'],'sonó','pret','A sudden event interrupts → pretérito.','While I was cooking, the phone rang.'],
 ['La casa ___ grande y tenía un jardín.','pretérito o imperfecto',['fue','era'],'era','imp','Description in the past → imperfecto.','The house was big and had a garden.'],
 ['En 2019 ___ a Buenos Aires.','pretérito o imperfecto',['viajamos','viajábamos'],'viajamos','pret','One trip, finished → pretérito.','In 2019 we travelled to Buenos Aires.'],
 ['Cuando era joven, ___ muy rápido.','pretérito o imperfecto',['corrí','corría'],'corría','imp','What you were like / used to do → imperfecto.','When I was young, I ran very fast.']
].map(([q,base,o,a,cs,why,en],i)=>({id:i,q,base,o,a,cs,why,en}));

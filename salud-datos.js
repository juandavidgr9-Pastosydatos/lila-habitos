// Ciclo menstrual: información general. Fuentes en FUENTES.
const FASES={
men:{n:"Menstruación",c:"#F5B8CB",d:"#8E2F52",
 q:"El útero elimina el revestimiento que preparó. Estrógeno y progesterona están en su punto más bajo.",
 s:["Cólicos en el vientre, la espalda o los muslos","Cansancio o mal sueño los primeros días","Las molestias premenstruales suelen ir cediendo"],
 r:["Calor local (bolsa tibia o baño) y movimiento suave: ambos ayudan con los cólicos","Comidas con hierro (carnes, lentejas, espinaca) junto con vitamina C (guayaba, naranja)","Cambia el tampón cada 4 a 8 horas, nunca más de 8, y usa la menor absorción que te sirva","Puedes entrenar normal si te sientes bien; si no, baja la intensidad"],
 a:["Primer y último día de sangrado","Cantidad: productos usados y cada cuánto los cambias","Coágulos y su tamaño","Dolor de 0 a 10 y si te impidió hacer algo","Qué tomaste para el dolor y si funcionó"]},
fol:{n:"Folicular",c:"#BFE3D0",d:"#1F6048",
 q:"El estrógeno sube mientras un folículo del ovario madura y el revestimiento del útero se reconstruye.",
 s:["Muchas mujeres notan más energía y mejor ánimo","Flujo escaso o pegajoso al comienzo, más cremoso después"],
 r:["Buen momento para subir repeticiones o estrenar un ejercicio, si tu energía acompaña","Aprovecha la concentración para lo más difícil: escribir y hablar en inglés","Sigue reponiendo hierro si el sangrado fue fuerte"],
 a:["Energía y ánimo, para comparar con la fase lútea","Cualquier manchado después de terminado el periodo","Cambios en el flujo vaginal"]},
ovu:{n:"Ovulación (estimada)",c:"#FBE0A3",d:"#6E4E00",
 q:"Una subida de la hormona LH hace que el ovario libere un óvulo. La fecha es un cálculo, no una medición.",
 s:["Flujo más resbaloso y transparente, como clara de huevo","A veces un dolor leve a un solo lado","Después sube un poco la temperatura basal"],
 r:["Es la ventana de mayor probabilidad de embarazo: los 5 días previos y el día de ovular","Si buscas o quieres evitar un embarazo, no dependas solo de esta app"],
 a:["Tipo de flujo","Dolor a un lado: cuál y cuánto duró","Temperatura al despertar, antes de levantarte","Prueba de ovulación, si usas"]},
lut:{n:"Lútea",c:"#CDBBF0",d:"#4B3585",
 q:"Sube la progesterona. Si no hay embarazo, las hormonas caen al final y llega el siguiente periodo.",
 s:["Senos sensibles, hinchazón, antojos, granitos","Irritabilidad, tristeza o sueño más liviano","Más del 90 % de las mujeres dice tener algún síntoma premenstrual"],
 r:["Ejercicio regular y dormir bien ayudan con los síntomas premenstruales","Si te sientan mal, baja la sal, la cafeína y el alcohol estos días","Alista lo que usas en el periodo y anota cuándo empezó el malestar"],
 a:["Síntomas premenstruales y qué día empezaron","Ánimo: si afecta tu trabajo, estudio o relaciones","Horas de sueño","Manchado antes de la fecha"]},
ret:{n:"Retraso",c:"#E4DDF0",d:"#4A4360",
 q:"Ya pasó la fecha estimada. Variar unos días entre ciclos es normal.",
 s:["Estrés, viajes, enfermedad, cambios de peso y ejercicio muy intenso pueden mover la fecha"],
 r:["Si hay posibilidad de embarazo, una prueba casera es confiable desde el día del retraso; si sale negativa y no llega, repítela en una semana"],
 a:["Cambios recientes: viajes, estrés, medicinas","Resultado de la prueba, si te la haces","Cualquier manchado"]},
hor:{n:"Con anticonceptivo hormonal",c:"#CDBBF0",d:"#4B3585",
 q:"Muchos métodos hormonales frenan la ovulación, así que las fases naturales no se aplican. Aquí se registran sangrado y síntomas.",
 s:["Sangrado más ligero o irregular, sobre todo los primeros meses"],
 r:["Toma o cambia el método a la hora y fecha indicadas","Consulta si el sangrado irregular sigue después de varios meses"],
 a:["Días de sangrado o manchado","Dosis olvidadas","Dolor de cabeza, ánimo y otros cambios"]}
};
const SINTOMAS=["Cólicos","Dolor de espalda","Dolor de cabeza","Senos sensibles","Hinchazón","Náuseas","Diarrea","Estreñimiento","Granitos","Antojos","Cansancio","Insomnio","Mareo o debilidad","Desmayo","Fiebre","Brote en la piel","Dolor a un lado","Dolor al orinar","Mal olor o picazón"];
const ANIMOS=["Tranquilidad","Alegría","Energía alta","Irritable","Ansiedad","Tristeza","Llanto fácil","Sin concentración","Sin esperanza"];
const FUENTES=[
["Office on Women's Health (EE. UU.)","https://womenshealth.gov/menstrual-cycle/your-menstrual-cycle"],
["CDC: sangrado menstrual abundante","https://www.cdc.gov/female-blood-disorders/about/heavy-menstrual-bleeding.html"],
["Alberta Health: ciclo menstrual normal","https://myhealth.alberta.ca/Health/Pages/conditions.aspx?hwid=tn9930"],
["Ciclo y rendimiento físico (Sports Medicine, 2020)","https://pmc.ncbi.nlm.nih.gov/articles/PMC7497427/"],
["Ciclo y ejercicio de fuerza (Frontiers, 2023)","https://pmc.ncbi.nlm.nih.gov/articles/PMC10076834"]];

// Ejercicio en casa con bandas y mancuernas de 5 kg
const CARGAS=["5 kg","2 × 5 kg","Banda suave","Banda media","Banda fuerte","Sin peso"];
const EJ={
sen:{n:"Sentadilla con mancuerna al pecho",s:3,r:12,c:"5 kg",h:"Mancuerna vertical pegada al pecho, pies al ancho de los hombros. Baja como si te sentaras y empuja con todo el pie.",o:"Rodillas en la dirección de los pies.",p:"Baja en 4 segundos y haz pausa de 2 abajo."},
pue:{n:"Puente de glúteo con banda",s:3,r:15,c:"Banda media",h:"Boca arriba, banda sobre las rodillas. Sube la cadera apretando glúteos, 2 segundos arriba.",o:"No arquees la espalda baja.",p:"Hazlo a una pierna."},
rum:{n:"Peso muerto rumano",s:3,r:12,c:"2 × 5 kg",h:"Rodillas apenas dobladas. Lleva la cadera atrás y baja las mancuernas pegadas a las piernas hasta sentir los muslos por detrás.",o:"Espalda recta todo el tiempo.",p:"Pasa a una sola pierna."},
lat:{n:"Caminata lateral con banda",s:3,r:12,c:"Banda media",h:"Banda sobre las rodillas, media sentadilla. Da 12 pasos a cada lado sin juntar los pies.",o:"Que la banda no pierda tensión.",p:"Baja la banda a los tobillos."},
tal:{n:"Elevación de talones",s:3,r:15,c:"2 × 5 kg",h:"De pie, sube los talones, pausa arriba y baja despacio.",o:"No te balancees.",p:"Una pierna a la vez, en un escalón."},
pla:{n:"Plancha (segundos)",s:3,r:30,c:"Sin peso",h:"Antebrazos en el piso, cuerpo en línea. Aprieta abdomen y glúteos y respira.",o:"No dejes caer la cadera.",p:"Suma 10 segundos o toca hombros."},
rem:{n:"Remo con mancuerna",s:3,r:12,c:"5 kg",h:"Apoya una mano en una silla, espalda recta. Lleva el codo hacia la cadera. Cada brazo.",o:"No gires el tronco.",p:"Pausa de 3 segundos arriba."},
pec:{n:"Press de pecho en el piso",s:3,r:12,c:"2 × 5 kg",h:"Boca arriba, codos a 45°. Empuja las mancuernas al techo y baja lento.",o:"Muñecas rectas.",p:"Baja en 4 segundos o cambia a flexiones."},
abr:{n:"Apertura de banda",s:3,r:15,c:"Banda suave",h:"Brazos al frente, separa la banda hasta el pecho juntando las escápulas.",o:"Hombros lejos de las orejas.",p:"Usa la banda siguiente."},
hom:{n:"Press de hombros",s:3,r:10,c:"2 × 5 kg",h:"Mancuernas a la altura de los hombros. Empuja arriba y baja con control.",o:"No arquees la espalda.",p:"Hazlo en posición de rodilla al piso."},
cur:{n:"Curl de bíceps",s:3,r:12,c:"2 × 5 kg",h:"Codos pegados al cuerpo, sube y baja sin impulso.",o:"El codo no se mueve hacia adelante.",p:"Baja en 4 segundos."},
tri:{n:"Tríceps con banda",s:3,r:15,c:"Banda media",h:"Ancla la banda arriba de una puerta cerrada y firme. Estira los codos hacia abajo.",o:"Revisa que el anclaje no se suelte.",p:"Usa la banda siguiente."},
zan:{n:"Zancada hacia atrás",s:3,r:10,c:"2 × 5 kg",h:"Paso largo atrás, baja la rodilla cerca del piso y vuelve. Cada pierna.",o:"El peso va en el pie de adelante.",p:"Eleva el pie de atrás en una silla baja."},
reb:{n:"Remo sentada con banda",s:3,r:15,c:"Banda fuerte",h:"Piernas estiradas, banda en los pies. Tira hacia el ombligo juntando escápulas.",o:"No te eches para atrás.",p:"Pausa de 3 segundos atrás."},
fle:{n:"Flexión con manos en mesa firme",s:3,r:10,c:"Sin peso",h:"Cuerpo en línea, baja el pecho hacia el borde y empuja.",o:"Que la mesa no se deslice.",p:"Usa un apoyo cada vez más bajo."},
una:{n:"Peso muerto a una pierna",s:3,r:10,c:"5 kg",h:"Inclínate desde la cadera con una pierna atrás. Apóyate en la pared si hace falta.",o:"Cadera mirando al piso.",p:"Sin apoyo y con 2 mancuernas."},
bir:{n:"Bird dog",s:3,r:10,c:"Sin peso",h:"En cuatro puntos, estira brazo y pierna contrarios 2 segundos.",o:"La cadera no rota.",p:"Agrega banda del pie a la mano."},
mar:{n:"Marcha con mancuernas (pasos)",s:3,r:30,c:"2 × 5 kg",h:"Mancuernas a los lados, marcha subiendo rodillas, abdomen firme.",o:"No te inclines a un lado.",p:"Lleva peso en un solo lado."},
gat:{n:"Gato y camello",s:2,r:10,c:"Sin peso",h:"En cuatro puntos, redondea y hunde la espalda al ritmo de la respiración.",o:"Sin dolor.",p:"Más lento."},
pus:{n:"Puente suave sin peso",s:2,r:12,c:"Sin peso",h:"Sube la cadera despacio y baja vértebra por vértebra.",o:"Movimiento cómodo.",p:"Pausa arriba."},
cad:{n:"Estiramiento de cadera (segundos)",s:2,r:30,c:"Sin peso",h:"Una rodilla al piso, lleva la cadera adelante. Cada lado.",o:"No arquees la espalda.",p:"Sube el brazo del mismo lado."},
nin:{n:"Postura del niño (segundos)",s:2,r:45,c:"Sin peso",h:"Siéntate en los talones, frente al piso y brazos adelante. Respira por la nariz.",o:"Pon un cojín si molesta.",p:"Camina las manos a cada lado."}
};
const RUTINAS={
A:{n:"Piernas y glúteos",m:35,e:["sen","pue","rum","lat","tal","pla"]},
B:{n:"Espalda, pecho y brazos",m:35,e:["rem","pec","abr","hom","cur","tri"]},
C:{n:"Cuerpo completo",m:35,e:["zan","reb","fle","una","bir","mar"]},
S:{n:"Suave y movilidad",m:15,e:["gat","pus","cad","nin","bir"]}
};
const KU=[
["ku1","Confirmar la fecha límite de mi programa de PhD (varios cierran entre diciembre y enero)"],
["ku2","Escribirle al posible asesor o asesora"],
["ku3","Separar fecha de TOEFL, IELTS o PTE"],
["ku4","Pedir cartas de recomendación"],
["ku5","Statement of purpose terminado y corregido"],
["ku6","Títulos y notas traducidos"],
["ku7","Aplicación enviada y pagada"],
["ku8","I-20 y cita de visa F-1"]];

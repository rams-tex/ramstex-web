// GENERADO por scripts/asistente-buscador.mjs a partir de index.html: no editar a mano.
let D = null, ITEMS = [];
function isM(c){return c.indexOf("m-")===0;}
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
var GENL={H:"Hombre",M:"Mujer",U:"Unisex",N:"Niños",B:"Bebés"};
var COLW={black:["negro","negro"],noir:["negro","negro"],white:["blanco","blanco"],blanc:["blanco","blanco"],navy:["marino","marino"],red:["rojo","rojo"],rouge:["rojo","rojo"],
  blue:["azul","azul"],royal:["azul royal","royal"],sky:["azul cielo","cielo"],grey:["gris","gris"],gray:["gris","gris"],heather:["gris jaspeado","jaspeado"],ash:["gris ceniza","ceniza"],
  burgundy:["burdeos","burdeos"],maroon:["granate","granate"],green:["verde","verde"],bottle:["verde botella","botella"],khaki:["caqui","caqui"],kaki:["caqui","caqui"],sand:["arena","arena"],
  natural:["natural","natural"],ecru:["crudo","crudo"],ivory:["marfil","marfil"],cream:["crema","crema"],pink:["rosa","rosa"],rose:["rosa","rosa"],orange:["naranja","naranja"],
  yellow:["amarillo","amarillo"],purple:["morado","morado"],violet:["violeta","violeta"],lilac:["lila","lila"],lavender:["lavanda","lavanda"],brown:["marrón","marrón"],olive:["oliva","oliva"],
  lime:["lima","lima"],mint:["menta","menta"],turquoise:["turquesa","turquesa"],aqua:["aguamarina","aguamarina"],aquamarine:["aguamarina","aguamarina"],fuchsia:["fucsia","fucsia"],
  charcoal:["gris antracita","antracita"],anthracite:["antracita","antracita"],graphite:["grafito","grafito"],silver:["plata","plata"],gold:["dorado","dorado"],golden:["dorado","dorado"],
  wine:["vino","vino"],cherry:["cereza","cereza"],mustard:["mostaza","mostaza"],petrol:["azul petróleo","petróleo"],denim:["azul denim","denim"],forest:["verde bosque","bosque"],
  army:["verde militar","militar"],military:["verde militar","militar"],stone:["piedra","piedra"],raspberry:["frambuesa","frambuesa"],sapphire:["zafiro","zafiro"],emerald:["esmeralda","esmeralda"],
  ocean:["azul océano","océano"],chocolate:["chocolate","chocolate"],coffee:["café","café"],caramel:["caramelo","caramelo"],peach:["melocotón","melocotón"],salmon:["salmón","salmón"],
  lemon:["limón","limón"],apple:["verde manzana","manzana"],plum:["ciruela","ciruela"],brick:["ladrillo","ladrillo"],cobalt:["azul cobalto","cobalto"],indigo:["índigo","índigo"],
  steel:["acero","acero"],ice:["hielo","hielo"],snow:["blanco nieve","nieve"],midnight:["azul noche","noche"],night:["noche","noche"],sea:["mar","mar"],pearl:["perla","perla"],
  terracotta:["terracota","terracota"],bronze:["bronce","bronce"],camo:["camuflaje","camuflaje"],camouflage:["camuflaje","camuflaje"],teal:["verde azulado","azulado"],
  beige:["beige","beige"],camel:["camel","camel"],coral:["coral","coral"],magenta:["magenta","magenta"],taupe:["topo","topo"],
  light:["claro","claro"],dark:["oscuro","oscuro"],pale:["pálido","pálido"],deep:["intenso","intenso"],bright:["vivo","vivo"],vivid:["vivo","vivo"],soft:["suave","suave"],
  dusty:["empolvado","empolvado"],antique:["antiguo","antiguo"],vintage:["vintage","vintage"],washed:["lavado","lavado"],melange:["jaspeado","jaspeado"],marl:["jaspeado","jaspeado"],mid:["medio","medio"],medium:["medio","medio"],
  neon:["flúor","flúor"],fluo:["flúor","flúor"],fluor:["flúor","flúor"],fluorescent:["flúor","flúor"],french:["francés","francés"],burnt:["tostado","tostado"],electric:["eléctrico","eléctrico"],
  stripes:["a rayas","a rayas"],striped:["a rayas","a rayas"],hivis:["alta visibilidad","alta visibilidad"]};
var COLP={"off white":"Blanco roto","offwhite":"Blanco roto","snowwhite":"Blanco nieve","navy blue":"Azul marino","heather grey":"Gris jaspeado","heather gray":"Gris jaspeado","sport grey":"Gris deportivo","sports grey":"Gris deportivo"};
/* palabras que ya son españolas: el nombre se deja tal cual */
var COLSP=/(^|\s)(negro|blanco|azul|gris|verde|rojo|marino|amarillo|naranja|morado|marrón|marron|burdeos|granate|oscuro|claro|jaspeado|crudo|botella|plomo|turquesa|caqui|celeste|fucsia|cielo|helecho|antracita|ebano|ébano|roseton|borgoña|medio|profundo|purpura|púrpura|vivo|pálido|piedra|arena|violeta|carbón|menta|limón|bosque|manzana|camuflaje|crema|mezcla|lavado|hueso|militar|vigoré|luz|noche|neón)(\s|$)/;
var COLMOD=/^(light|dark|pale|deep|bright|vivid|soft|dusty|antique|vintage|washed|melange|marl|mid|medium|neon|fluo|fluor|fluorescent|french|burnt|electric|stripes|striped|hivis)$/;
var COLSEC=/^(heather|royal|sky|bottle|ash|apple|snow|midnight|night|sea|ocean|forest|army|military|petrol|denim|cobalt|stone|ice|steel|pearl|lemon|cherry|wine|mint|lime|sand)$/;
var COLC={};
function colES(name){
  name=String(name==null?"":name); if(COLC[name]!==undefined) return COLC[name];
  var parts=name.split("/"), tr=parts.map(function(part){
    var p=part.trim(), low=p.toLowerCase().replace(/\bhi[\s.-]*vi[sz]\b/g,"hivis").replace(/-/g," ").replace(/\s+/g," ");
    if(!p) return p; if(COLP[low]) return COLP[low]; if(COLSP.test(low)) return p;
    var tk=p.replace(/\bhi[\s.-]*vi[sz]\b/ig,"hivis").replace(/-/g," ").split(/\s+/), lt=tk.map(function(t){return t.toLowerCase();});
    /* el color principal es el último color conocido; los que suelen acompañar ("Heather", "Royal", "Sky"…) solo cuentan si no hay otro */
    var h=-1, h2=-1; for(var i=lt.length-1;i>=0;i--){if(COLW[lt[i]]&&!COLMOD.test(lt[i])){if(!COLSEC.test(lt[i])){h=i;break;}if(h2<0)h2=i;}}
    if(h<0) h=h2;
    if(h<0) return p; /* sin un color conocido: el nombre del proveedor */
    for(var a=h+1;a<lt.length;a++){if(!COLW[lt[a]]) return p;} /* "Apple Blossom": no se entiende, se deja */
    var known=[], unk=[];
    for(var j=h-1;j>=0;j--){if(COLW[lt[j]])known.push(COLW[lt[j]][1]);}
    for(j=0;j<h;j++){if(!COLW[lt[j]])unk.push(tk[j]);}
    var after=[]; for(j=h+1;j<tk.length;j++) after.push(COLW[lt[j]]?COLW[lt[j]][1]:tk[j]);
    var r=[COLW[lt[h]][0]].concat(known,unk,after).join(" ");
    return r.charAt(0).toUpperCase()+r.slice(1);
  });
  var out=tr.some(function(t,i){return t!==parts[i].trim();})?tr.join("/"):name; /* nada traducido: tal cual */
  return COLC[name]=out;
}
var STOP={de:1,del:1,con:1,para:1,la:1,el:1,los:1,las:1,y:1,en:1,un:1,una:1,a:1,por:1};
var SYN={hoodie:["capucha"],hoody:["capucha"],tshirt:["camiseta"],playera:["camiseta"],remera:["camiseta"],cap:["gorra"],beanie:["gorro"],tote:["bolsa"],bag:["bolsa"],bolso:["bolsa"],backpack:["mochila"],chubasquero:["impermeable","chubasquero","cortavientos","lluvia"],cazadora:["chaqueta","cazadora"],abrigo:["chaqueta","parka","abrigo"],plumifero:["acolchad","plumifero"],polar:["polar"],sueter:["jersey"],mandil:["delantal"],short:["short","bermuda"],bermuda:["bermuda","short"],nino:["nino","infantil"],nina:["nino","infantil"],infantil:["nino","infantil"],kids:["nino","infantil"],bebe:["bebe"],chica:["mujer"],chico:["hombre"],eco:["ecologic"],ecologica:["ecologic"],ecologico:["ecologic"],organico:["ecologic","organic"],sostenible:["ecologic"],reciclado:["reciclad","ecologic"],tecnica:["tecnic","deport","sport"],deporte:["deport","sport","tecnic"],deportiva:["deport","sport","tecnic"],running:["deport","sport","running"],trabajo:["trabajo","work","laboral"],hosteleria:["delantal","hosteleria","cocina","camarero"],cocina:["cocina","delantal"],zapatilla:["zapat","calzado"],calcetin:["calcetin"]};
function stemW(w){if(w.length>5&&/es$/.test(w))return w.slice(0,-2);if(w.length>3&&/s$/.test(w))return w.slice(0,-1);return w;}
/* ---------- Búsqueda: un solo motor para el catálogo y el buscador del inicio ----------
   Entiende frases como «camiseta roja», «sudadera negra con capucha» o «botella acero»:
   - colores en español (rojo/roja/rojos…), con su grupo de color (Rojo incluye granate, cereza…) y matices («azul marino», «gris oscuro»);
   - corte, manga, cuello, capucha y para quién (oversize, entallada, manga larga, mujer…), con los datos de cada prenda;
   - materiales (acero, bambú, corcho, algodón…), según la composición;
   - el resto, palabras del nombre y del tipo de producto (con sinónimos y singular/plural).
   Puntuación: primero el tipo de producto (la palabra con la que empieza el nombre o el tipo: «taza» antes que «calentador de tazas»),
   después el color, los atributos y el material; a igualdad, el orden recomendado del catálogo. */
var QCOL={blanco:["Blanco",["blanc","white","snow","nieve"]],negro:["Negro",["negr","black","noir"]],rojo:["Rojo",["roj","red","rouge"]],
  azul:["Azul",["azul","blue"]],verde:["Verde",["verde","green"]],gris:["Gris",["gris","grey","gray"]],amarillo:["Amarillo",["amarill","yellow"]],
  naranja:["Naranja",["naranja","orange"]],rosa:["Rosa",["rosa","pink"]],morado:["Violeta",["morad","violet","purple","purpura","lila","lilac"]],
  violeta:["Violeta",["violet","purple","morad"]],lila:["Violeta",["lila","lilac","lavand","lavender"]],marron:["Marrón",["marron","brown","chocolate","camel","cafe"]],
  beige:["Beige",["beige","arena","sand","crudo","ecru","natural","hueso","stone"]],crudo:["Beige",["crudo","ecru","natural","off white","blanco roto"]],
  marino:["",["marino","navy"]],burdeos:["",["burdeos","burgundy","granate","maroon","wine","vino"]],granate:["",["granate","maroon","burdeos","burgundy"]],
  celeste:["",["celeste","cielo","sky","light blue","azul claro","baby blue"]],turquesa:["",["turquesa","turquoise","aqua"]],fucsia:["",["fucsia","fuchsia"]],
  caqui:["",["caqui","khaki","kaki","militar","army","oliva","olive"]],kaki:["",["caqui","khaki","kaki"]],dorado:["",["dorado","oro","gold"]],
  plateado:["",["plata","plateado","silver"]],plata:["",["plata","plateado","silver"]],transparente:["",["transparente","transp","clear","frost"]],
  antracita:["",["antracita","anthracite","charcoal","gris oscuro","dark grey"]],multicolor:["Multicolor",["multicolor","surtido","assorted"]]};
/* matices que acompañan a un color: «azul marino», «gris oscuro», «verde botella» */
var QMOD={marino:["marino","navy"],claro:["claro","light","pale","sky","cielo","celeste","baby","pastel"],oscuro:["oscuro","dark","deep","antracita","charcoal","navy","marino"],
  royal:["royal"],cielo:["cielo","sky","celeste"],celeste:["celeste","cielo","sky"],botella:["botella","bottle"],militar:["militar","army","caqui","khaki"],
  fluor:["fluor","neon","fluo"],fluorescente:["fluor","neon","fluo"],neon:["fluor","neon","fluo"],jaspeado:["jaspeado","heather","melange","marl"],roto:["roto","off white","offwhite"],
  vigore:["vigore"],electrico:["electrico","electric"],intenso:["intenso","deep","bright"]};
var QHEX={marino:"#1B2A4A",burdeos:"#6D1230",granate:"#6D1230",celeste:"#8EC5E8",turquesa:"#1FB5B0",fucsia:"#D81B7E",caqui:"#7C7A4F",kaki:"#7C7A4F",dorado:"#D4A72C",
  plateado:"#C0C0C0",plata:"#C0C0C0",transparente:"#E8EEF0",antracita:"#3A3D40",crudo:"#EFE6D2",lila:"#B9A2D6",royal:"#1F4DB5",cielo:"#8EC5E8",botella:"#0B4F2E",militar:"#5A6140"};
/* atributos con datos propios de cada prenda (si no los tiene, vale que lo diga el nombre) */
var QKID=["nino","infantil","kids","junior"], QECO=["ecologic","organic","reciclad","sostenible","ecorresponsable"];
var QATT={oversize:["ft","Oversize / amplio","oversize","oversize"],oversized:["ft","Oversize / amplio","oversize","oversize"],amplio:["ft","Oversize / amplio","oversize","amplio"],
  ancho:["ft","Oversize / amplio","oversize","ancho"],holgado:["ft","Oversize / amplio","oversize","holgad"],boxy:["ft","Oversize / amplio","oversize","boxy"],
  entallado:["ft","Entallado / slim","entallada","entallad"],slim:["ft","Entallado / slim","entallada","slim"],ajustado:["ft","Entallado / slim","entallada","ajustad"],
  fitted:["ft","Entallado / slim","entallada","fitted"],recto:["ft","Regular / recto","corte recto","recto"],
  capucha:["h","","con capucha",["capucha","hood"]],hoodie:["h","","con capucha",["capucha","hood"]],hoody:["h","","con capucha",["capucha","hood"]],capuchon:["h","","con capucha",["capuch","hood"]],
  cremallera:["cu","Cuello con cremallera","con cremallera","cremallera"],pico:["cu","Cuello de pico","cuello de pico","pico"],redondo:["cu","Cuello redondo","cuello redondo","redond"],
  tirantes:["m","Sin mangas","de tirantes","tirante"],
  hombre:["g","H","de hombre","hombre"],caballero:["g","H","de hombre","hombre"],chico:["g","H","de hombre","hombre"],mujer:["g","M","de mujer","mujer"],senora:["g","M","de mujer","mujer"],
  chica:["g","M","de mujer","mujer"],dama:["g","M","de mujer","mujer"],unisex:["g","U","unisex","unisex"],nino:["g","N","infantil",QKID],nina:["g","N","infantil",QKID],
  infantil:["g","N","infantil",QKID],kids:["g","N","infantil",QKID],junior:["g","N","infantil",QKID],bebe:["g","B","de bebé",["bebe","baby"]],
  eco:["e","","ecológico",QECO],ecologico:["e","","ecológico",QECO],organico:["e","","ecológico",QECO],sostenible:["e","","ecológico",QECO],reciclado:["e","","reciclado",["reciclad","rpet","recycl"]],ecorresponsable:["e","","ecológico",QECO]};
var QPHR={"manga corta":["m","Manga corta","de manga corta","manga corta"],"manga larga":["m","Manga larga","de manga larga","manga larga"],"sin manga":["m","Sin mangas","sin mangas","sin manga"],
  "cuello pico":["cu","Cuello de pico","cuello de pico","pico"],"cuello redondo":["cu","Cuello redondo","cuello redondo","redond"],"cuello alto":["cu","Cuello alto","cuello alto","cuello alto"],
  "sin etiqueta":["l","","sin etiqueta","sin etiqueta"],"talla grand":["x","","tallas grandes","tallas grandes"]};
/* materiales: los de la composición (it.mt, de scripts/catalogo-construir.mjs) o que lo diga el nombre */
var QMAT={acero:["acero",["acero","inox"]],inox:["acero",["acero","inox"]],inoxidable:["acero",["acero","inox"]],aluminio:["aluminio",["alumini"]],bambu:["bambu",["bambu"]],
  corcho:["corcho",["corcho"]],cristal:["cristal",["cristal","vidrio"]],vidrio:["cristal",["vidrio","cristal"]],ceramica:["ceramica",["ceramic","porcelan"]],porcelana:["ceramica",["porcelan","ceramic"]],
  madera:["madera",["madera"]],algodon:["algodon",["algodon"]],yute:["yute",["yute"]],papel:["papel",["papel"]],carton:["papel",["carton"]],kraft:["papel",["kraft"]],
  cuero:["cuero",["cuero","piel"]],polipiel:["cuero",["polipiel"]],silicona:["silicona",["silicon"]],plastico:["plastico",["plastic"]],poliester:["poliester",["poliester"]],
  lino:["lino",["lino"]],lana:["lana",["lana"]],trigo:["trigo",["trigo"]],metal:["metal",["metal"]],metalico:["metal",["metal"]],rpet:["reciclado",["rpet","reciclad"]]};
/* usos y sectores: «hostelería», «deporte», «trabajo», «evento»… Encaja si el producto tiene ese uso (it.u), es de esas
   categorías o tipos, o lo dice su texto; dentro, primero los productos típicos de ese uso (delantales para hostelería…) */
var QUSE={}, QUSEL=[
  [["deporte","deportivo","deportiva","sport","running","runner","tecnico","tecnica","gimnasio","gym","futbol","padel","equipo","equipacion","fitness","atletismo","ciclismo"],"de deporte",["Deporte y equipos"],["m-dep"],["camisetas deportiv","deport"],["deport","sport","tecnic","running","rugby","futbol","fitness"],["camiseta","pantalon","malla","short","chandal","sudadera","bidon"]],
  [["hosteleria","hostelero","camarero","camarera","cocina","cocinero","cocinera","chef","restaurante","restauracion","bar","cafeteria","sala"],"de hostelería",["Hostelería y restauración"],[],["delantal","bata","tunica","mesa"],["delantal","hosteleria","cocin","camarer","chef","sommelier","mandil","casaca"],["delantal","casaca","chaquetilla","mandil","bata","tunica","camisa","pantalon","gorro"]],
  [["trabajo","laboral","obra","obras","taller","industrial","seguridad","work","workwear","uniforme","uniformes","mecanico","limpieza"],"de trabajo",["Ropa de trabajo y seguridad","Empresas y uniformes"],["trabajo","calzado"],["batas","monos","peto","calzado de seguridad","calzado de trabajo"],["trabajo","work","laboral","seguridad","multibolsillo","alta visibilidad"],["chaqueta","pantalon","chaleco","mono","bata","peto","polo","camiseta","camisa","sudadera","delantal"]],
  [["visibilidad","reflectante","reflectantes","hivis"],"de alta visibilidad",[],[],["bandas reflectantes"],["alta visibilidad","reflect","hivis","fluor"],[]],
  [["evento","eventos","feria","ferias","fiesta","fiestas","congreso","congresos","festival","boda","bodas","despedida"],"para eventos",["Eventos y merchandising"],["m-eve"],["lanyard","pulsera","abanico","articulos fiesta"],["evento","feria","fiesta","congreso","festival"],["lanyard","pulsera","abanico","camiseta","gorra","bolsa"]],
  [["regalo","regalos","detalle","detalles","obsequio","gift"],"regalos",[],["m-hog","m-nav","m-tec"],["gifts","packaging","set"],["regalo","gift","set"],["set","caja","llavero","taza","botella","bidon","termo","altavoz","bateria","libreta"]],
  [["empresa","empresas","corporativo","corporativa","oficina","negocio"],"para empresas",["Empresas y uniformes"],["m-esc","m-tec","m-hog","m-taz"],["oficina y negocios"],["empresa","oficina","negocio"],[]],
  [["verano","playa","piscina","sol","camping"],"de verano",["Viaje, playa y camping"],["m-ver"],["verano","bano","toalla","gafas de sol"],["verano","playa","piscina","sol"],[]],
  [["invierno","frio","lluvia","nieve","abrigo"],"de invierno",[],["m-inv"],["gorros","bufanda","guantes","chubasquero","paraguas","polar"],["invierno","polar","termic","lluvia","impermeable","acolchad","forro"],[]],
  [["colegio","colegios","escuela","escolar","universidad","universitario","clase"],"para colegios",["Colegios y universidades"],["m-esc"],[],["colegio","escolar","universi","infantil"],[]],
  [["navidad","navideno","navidena","christmas"],"de Navidad",["Navidad"],["m-nav"],["navidad"],["navid","christmas"],[]],
  [["salud","belleza","spa","clinica","sanitario","sanidad"],"de salud y belleza",["Salud y belleza"],[],["sanitario","salud","cuidado personal"],["sanitari","salud","belleza","spa","clinica"],["bata","tunica","pijama","toalla"]]];
QUSEL.forEach(function(u){u[0].forEach(function(w){QUSE[w]=u;});});
var WI=null;
/* productos que se buscan con otra palabra */
var SYN2={botella:["botella","bidon"],bidon:["bidon","botella"],boli:["boligrafo"],lapiz:["lapiz","lapic"],cuaderno:["libreta","cuaderno"],agenda:["agenda","libreta"],
  mug:["taza"],vaso:["vaso"],termo:["termo"],sudadera:["sudadera"],jersey:["jersey"],camisa:["camisa"],cantimplora:["bidon","botella"],power:["power","bateria"],powerbank:["bateria","power"],
  chaleco:["chaleco"],forro:["forro","polar"],mochila:["mochila"],llavero:["llavero"],paraguas:["paraguas"],delantal:["delantal"],toalla:["toalla"],lanyard:["lanyard"],
  pendrive:["memoria","usb"],usb:["usb","memoria"],altavoz:["altavoz","altavoces"],auriculares:["auricular"]};
function qGen(w){return /[a-z]{3}a$/.test(w)?w.slice(0,-1)+"o":w;} /* roja → rojo, blanca → blanco */
function qBase(w){var s=stemW(w); if(/[^aeiou]e$/.test(s)&&!QCOL[s]&&QCOL[s.slice(0,-1)]) s=s.slice(0,-1); return s;} /* marrones → marron, grises → gris */
function qCol(w){var s=qBase(w); return QCOL[w]?w:QCOL[s]?s:QCOL[qGen(s)]?qGen(s):"";}
function qModW(w){var s=qBase(w); return QMOD[w]?w:QMOD[s]?s:QMOD[qGen(s)]?qGen(s):"";}
function qAttW(w){var s=qBase(w); return QATT[w]?w:QATT[s]?s:QATT[qGen(s)]?qGen(s):"";}
var QID=0;
function qParse(q){
  var raw=norm(q).split(/[^a-z0-9ñ]+/).filter(Boolean), P={id:++QID,q:q,toks:[],col:[],att:[],mat:[],use:[],ref:norm(q).replace(/\s+/g,"")};
  for(var i=0;i<raw.length;i++){
    var w=raw[i], ph=null;
    if(i+1<raw.length) ph=QPHR[stemW(w)+" "+stemW(raw[i+1])]||null;
    if(ph){P.att.push({a:ph,w:w+" "+raw[i+1]});i++;continue;}
    if(STOP[w]) continue;
    var c=qCol(w);
    if(c){
      var t={k:c,g:QCOL[c][0],al:QCOL[c][1],mods:[],w:[w]};
      while(i+1<raw.length){var m=qModW(raw[i+1]); if(!m) break; if(m==="marino"&&c!=="azul") break; t.mods.push(m); t.w.push(raw[i+1]); i++;}
      P.col.push(t); continue;
    }
    var mo=qModW(w); if(mo&&(mo==="marino")){P.col.push({k:mo,g:"",al:QMOD[mo],mods:[],w:[w]});continue;}
    var a=qAttW(w); if(a){P.att.push({a:QATT[a],w:w});continue;}
    if(w==="alta"&&raw[i+1]&&/^visib/.test(raw[i+1])){P.use.push({u:QUSE.visibilidad,w:"alta visibilidad"});i++;continue;}
    if(w==="ropa"&&raw[i+1]==="de"&&raw[i+2]&&QUSE[qBase(raw[i+2])]){i++;continue;} /* «ropa de trabajo» = trabajo */
    var us=QUSE[w]||QUSE[qBase(w)]; if(us&&(raw.length===1||!/^(bar|sol|sala|clase|equipo|detalle|abrigo)$/.test(w))){P.use.push({u:us,w:w});continue;} /* palabras con otro sentido: solo si van solas */
    var mt=QMAT[w]||QMAT[qBase(w)]||QMAT[qGen(qBase(w))]; if(mt){P.mat.push({m:mt,w:w});continue;}
    var b=stemW(w), v=[b], fb=qGen(b)!==b?[qGen(b)]:[];
    var sy=[]; (SYN2[w]||SYN2[b]||SYN[w]||SYN[b]||[]).forEach(function(x){if(v.indexOf(x)<0&&sy.indexOf(x)<0) sy.push(x);});
    P.toks.push({w:w,v:v,sy:sy,fb:fb});
  }
  P.n=P.toks.length+P.col.length+P.att.length+P.mat.length+P.use.length;
  return P;
}
/* Índice de cada producto (una vez): palabras del nombre, del tipo y de todo el texto, separadas por espacios */
function qWords(s){return " "+norm(s).replace(/[^a-z0-9ñ]+/g," ").trim()+" ";}
function qIdx(it){
  if(it.qw) return;
  var nm=norm(it.n), dash=nm.split(/\s[-–]\s/);
  it.qw=qWords(it.n); it.qh=" "+dash.map(function(p){return qWords(p).trim().split(" ")[0];}).join(" ")+" ";
  var sb=qWords(D.subs[it.s]||""); it.qs=sb; it.qsh=" "+sb.trim().split(" ")[0]+" ";
  it.qt=qWords(it.t+" "+(it.mt||""));
}
function qHas(sp,v){return sp.indexOf(" "+v)>=0;} /* palabra que empieza por v */
function qColK(it,ci){var k=it.k[ci]; if(!k._q) k._q=qWords(colES(k[0])+" "+k[0]); return k._q;}
var DOMI=null;
function qColScore(it,t){
  if(!DOMI){DOMI={}; D.doms.forEach(function(n,i){DOMI[n]=i;});}
  var g=t.g?DOMI[t.g]:-1, best=-1, bs=0;
  for(var i=0;i<it.k.length;i++){
    var k=it.k[i], kw=qColK(it,i), s=0;
    var nameHit=t.al.some(function(a){return qHas(kw,a);});
    var grp=g>=0&&k[2]?(k[2][0]===g?2:(k[2].indexOf(g)>=0?1:0)):0;
    if(t.mods.length){
      var mh=t.mods.every(function(m){return QMOD[m].some(function(a){return qHas(kw,a);});});
      if(!mh) continue;
      s=(nameHit||grp||!t.g)?34:0; if(!s) continue; if(grp===2) s+=2;
    } else {
      s=nameHit?(grp?32:28):grp===2?22:grp===1?14:0;
    }
    if(s&&k[3]) s+=1; /* mejor si hay foto de ese color */
    if(s>bs){bs=s;best=i;}
  }
  return [bs,best];
}
/* ¿Encaja y cuánto? (se guarda por búsqueda: el catálogo lo pregunta muchas veces al contar los filtros) */
function qEval(it,P){
  if(it._qp===P.id) return it._q;
  qIdx(it);
  var r={ok:false,s:0,ci:-1,hit:[]}; it._qp=P.id; it._q=r;
  var ex=P.ref.length>=3&&(norm(it.r)===P.ref||(it.v||[]).some(function(v){return norm(v)===P.ref;}));
  if(ex){r.ok=true;r.s=1000;r.ex=true;return r;}
  var s=0, i, j;
  for(i=0;i<P.toks.length;i++){
    var tk=P.toks[i], best=0, all=tk.v.concat(tk.sy);
    for(j=0;j<all.length;j++){
      var v=all[j], syn=j>=tk.v.length, x=0;
      if(qHas(it.qh,v)) x=60; else if(qHas(it.qw,v)) x=22;
      if(qHas(it.qsh,v)) x+=30; else if(qHas(it.qs,v)) x+=12;
      if(!x&&qHas(it.qt,v)) x=8;
      if(!x&&it.t.indexOf(v)>=0) x=2; /* como antes: también dentro de otra palabra */
      if(syn) x*=.85;
      if(x>best){best=x; if(x>=22&&!syn) r.hit.push(v);}
    }
    for(j=0;!best&&j<tk.fb.length;j++){if(qHas(it.qw,tk.fb[j])||qHas(it.qs,tk.fb[j]))best=10;else if(qHas(it.qt,tk.fb[j]))best=4;} /* «orgánica» → «orgánico» */
    if(!best) return r;
    if(best<4) r.weak=true; /* solo dentro de otra palabra («taza» en «mostaza»): el catálogo lo cuenta, como antes; el inicio no */
    s+=best;
  }
  for(i=0;i<P.col.length;i++){
    var cs=qColScore(it,P.col[i]);
    if(!cs[0]){ if(P.col[i].w.every(function(w){return qHas(it.qt,qBase(w));})) cs=[8,-1]; else return r; }
    s+=cs[0]; if(i===0) r.ci=cs[1];
  }
  for(i=0;i<P.att.length;i++){
    var a=P.att[i].a, f=a[0], val=a[1], ok=0;
    if(f==="h") ok=(it.f.indexOf("h")>=0||it.cu==="Con capucha")?24:0;
    else if(f==="l"||f==="x"||f==="e") ok=it.f.indexOf(f)>=0?24:0;
    else if(f==="g") ok=it.g.indexOf(val)>=0?16:((val==="H"||val==="M")&&it.g.indexOf("U")>=0?9:0);
    else ok=it[f]===val?24:0;
    if(!ok&&[].concat(a[3]).some(function(x){return qHas(it.qt,x);})) ok=14;
    if(!ok) return r;
    if([].concat(a[3]).some(function(x){return qHas(it.qw,x);})) ok+=8; /* lo dice el nombre: «Camiseta niño» antes que una de adulto con tallas de niño */
    s+=ok;
  }
  for(i=0;i<P.mat.length;i++){
    var m=P.mat[i].m, ms=(" "+(it.mt||"")+" ").indexOf(" "+m[0]+" ")>=0?22:0;
    if(m[1].some(function(x){return qHas(it.qw,x);})) ms=Math.max(ms,24);
    else if(!ms&&m[1].some(function(x){return qHas(it.qt,x);})) ms=10;
    if(!ms) return r;
    s+=ms;
  }
  for(i=0;i<P.use.length;i++){
    var U=P.use[i].u, us2=0;
    if(!WI){WI={}; D.world.forEach(function(n,x){WI[n]=x;});}
    if(U[2].some(function(n){return it.u.indexOf(WI[n])>=0;})) us2=18;
    if(U[3].indexOf(it.c)>=0) us2=Math.max(us2,16);
    if(U[4].some(function(x){return qHas(it.qs,x);})) us2=Math.max(us2,20);
    if(!us2&&U[5].some(function(x){return qHas(it.qt,x);})) us2=12;
    if(!us2) return r;
    if(!P.toks.length&&U[6].some(function(x){return qHas(it.qh,x);})) us2+=24; /* sin producto concreto: primero lo típico de ese uso */
    if(!P.toks.length&&U[5].some(function(x){return qHas(it.qw,x);})) us2+=10;
    s+=us2;
  }
  r.ok=true; r.s=s; return r;
}
/* Resultados ordenados (sec: "cat", "merch" o "" para los dos) */
function qRank(P,sec){
  var out=[];
  ITEMS.forEach(function(it){ if(sec&&isM(it.c)!==(sec==="merch")) return; var r=qEval(it,P); if(r.ok) out.push(it); });
  out.sort(function(a,b){return b._q.s-a._q.s||(sec?a.ix-b.ix:a.cr-b.cr||a.ix-b.ix);});
  return out;
}
export function prep(cat){ D = cat; ITEMS = D.items; const CR = {};
  ITEMS.forEach(function(it,i){ it.ix=i; const g=it.g.split("").map(function(x){return GENL[x];}).join(" "); it.cr=(CR[it.c]=(CR[it.c]||0)+1);
    it.t=norm([it.r,(it.v||[]).join(" "),it.n,D.subs[it.s],it.st,g,it.k.map(function(k){return k[0]+" "+colES(k[0]);}).join(" "),
      it.f.indexOf("e")>=0?"ecologica organica reciclada sostenible":"",it.f.indexOf("h")>=0?"capucha":"",it.f.indexOf("l")>=0?"sin etiqueta":"",
      it.u.map(function(u){return D.world[u];}).join(" ")].join(" ")); });
  return D; }
export function buscar(q, sec){ const P = qParse(q); if(!P.n) return []; return qRank(P, sec||"").filter(function(it){return !it._q.weak;}).map(function(it){return {it:it, ci:it._q.ci};}); }
export function buscarSinColor(q, sec){ const P = qParse(q); P.col = []; P.n = P.toks.length + P.att.length + P.mat.length + P.use.length; if(!P.n) return []; return qRank(P, sec||"").filter(function(it){return !it._q.weak;}).map(function(it){return it.r;}); }
export { colES, norm, GENL, isM };

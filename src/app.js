// =====================================================================
//  CONFIGURACIÓN · completá con los datos de tu proyecto Supabase
//  (Supabase > Project Settings > API). Si quedan vacíos, la web
//  funciona en MODO PRUEBA con datos de ejemplo guardados en el navegador.
// =====================================================================
const CONFIG = {
  SUPABASE_URL: 'https://bhgmcqpjrlbsuaptfois.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJoZ21jcXBqcmxic3VhcHRmb2lzIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njg5Mjc4MjAsImV4cCI6MjA4NDUwMzgyMH0.AirGptESBl2C3rDyWJgU5cCMEe3dQT9lLo1_sdQgPcQ',
  TERMINOS_VERSION: '2026-12',
  GOOGLE: false,                // pasar a true cuando Google esté activado en Supabase
  // La comisión de Bien Hecho (% por trabajo) se edita desde Administración > Ajustes
  VAPID_PUBLICA: 'BMNbOit0-KjipIDt7q8sv3uktIqVgQAVcGAhZTpvS_a_IClINj3KhSRxN0zBHogkg0CrBJwpaH8PAUQ1ZvuCsWs',
  PRECIO_DESTACADO: 2500,       // $ por 7 días (Market)
  // Plan Premium (vecinos, emprendedores y profesionales)
  PREMIUM_PRECIO: '$40.000', PREMIUM_MONTO: 40000,  // por mes
  LIMITE_GRATIS: 5,             // publicaciones activas en el plan gratis
  FOTOS_GRATIS: 3, FOTOS_PREMIUM: 10,
  DIAS_VIGENCIA: 30,            // las publicaciones gratis duran 30 días
  MAX_DESTACADAS: 2,            // destacadas a la vez con Premium
  FOTOS_PRO_GRATIS: 1, FOTOS_PRO_PREMIUM: 8,
  WHATSAPP_ADMIN: '',           // ej: 5491122334455
  ALIAS_COBRO: 'countrymarket.mp',
};
// ?demo=1 abre la versión de prueba con usuarios de ejemplo (para mostrarla sin crear cuentas)
const DEMO = !CONFIG.SUPABASE_URL || !CONFIG.SUPABASE_ANON_KEY || new URLSearchParams(location.search).has('demo');
const NOMBRE = 'Country Market';

const CATEGORIAS = [
  {id:'comida', label:'Comida casera', icon:'🥐', para:'producto'},
  {id:'ropa', label:'Ropa y accesorios', icon:'👕', para:'producto'},
  {id:'hogar', label:'Hogar y deco', icon:'🕯️', para:'producto'},
  {id:'plantas', label:'Plantas', icon:'🪴', para:'producto'},
  {id:'chicos', label:'Bebés y chicos', icon:'🧸', para:'producto'},
  {id:'deportes', label:'Deportes', icon:'🎾', para:'producto'},
  {id:'tecno', label:'Tecnología', icon:'💻', para:'producto'},
  {id:'otros', label:'Otros', icon:'📦', para:'producto'},
  {id:'clases', label:'Clases', icon:'🏸', para:'servicio'},
  {id:'mascotas', label:'Mascotas', icon:'🐕', para:'servicio'},
  {id:'belleza', label:'Belleza y bienestar', icon:'💅', para:'servicio'},
  {id:'eventos', label:'Eventos y fiestas', icon:'🎉', para:'servicio'},
];
const RUBROS = [
  {id:'electricista', label:'Electricista', icon:'⚡'},
  {id:'plomero', label:'Plomero', icon:'🚰'},
  {id:'gasista', label:'Gasista', icon:'🔥'},
  {id:'piletero', label:'Piletero', icon:'🏊'},
  {id:'jardinero', label:'Jardinero', icon:'🌳'},
  {id:'pintor', label:'Pintor', icon:'🎨'},
  {id:'aire', label:'Aire acondicionado', icon:'❄️'},
  {id:'limpieza', label:'Limpieza', icon:'🧽'},
  {id:'cerrajero', label:'Cerrajero', icon:'🔑'},
  {id:'carpintero', label:'Carpintero', icon:'🪚'},
  {id:'fletes', label:'Fletes', icon:'🚚'},
  {id:'techista', label:'Techos', icon:'🏠'},
];
const UNIDADES = ['por clase','por hora','por sesión','por mes','por servicio'];
const cat = id => CATEGORIAS.find(c => c.id === id) || CATEGORIAS[7];
const rubro = id => RUBROS.find(r => r.id === id) || {id, label: id, icon:'🛠️'};
const foto = id => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=70`;
const HERO = 'https://images.unsplash.com/photo-1636301587190-88cbb412fea0?auto=format&fit=crop&w=1800&q=70';
const CONF_BASE = {comision_pct: 8, primer_gratis: true, dias_gracia: 7, dias_confirmacion: 3};
const cfg = () => ({...CONF_BASE, ...(typeof S !== 'undefined' && S.config || {})});
const pct = () => Number(cfg().comision_pct).toLocaleString('es-AR');
const comisionDe = (monto, c = cfg()) => Math.round(Number(monto || 0) * Number(c.comision_pct) / 100);
const publicado = t => t.estado === 'confirmado' && !t.disputa && (t.comision_pagada || !(Number(t.comision) > 0));
const montoT = t => Number(t.monto_final || t.monto || 0);

// ---------- utilidades ----------
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pesos = n => '$' + Number(n || 0).toLocaleString('es-AR', {maximumFractionDigits: 0});
const fecha = d => new Date(d).toLocaleDateString('es-AR', {day:'numeric', month:'short'});
const fechaLarga = d => new Date(d + (String(d).length === 10 ? 'T12:00:00' : '')).toLocaleDateString('es-AR', {weekday:'long', day:'numeric', month:'long'});
const inicial = s => (String(s || '?').trim()[0] || '?').toUpperCase();
const ymd = d => `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hoyLocal = () => ymd(new Date());
const esDestacado = p => p.destacado_hasta && new Date(p.destacado_hasta) > new Date();
const esPremium = pf => !!(pf?.premium_hasta && new Date(pf.premium_hasta) > new Date());
const yoPremium = () => esPremium(S.perfil);
const vencida = p => !esPremium(p.vendedor) && p.vence_at && new Date(p.vence_at) <= new Date();
const diasPara = d => Math.max(0, Math.ceil((new Date(d) - Date.now()) / 864e5));
const selloPremium = (txt = 'Premium') => `<span class="sello-prem">★ ${txt}</span>`;
const estrellas = n => '★★★★★'.slice(0, Math.round(n)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(n));
const nombreCorto = s => String(s || '').split(' ')[0];
function waLink(numero, texto){
  let n = String(numero || '').replace(/\D/g, '');
  if (!n) return null;
  if (n.startsWith('0')) n = n.slice(1);
  if (!n.startsWith('54')) n = '549' + n;
  return `https://wa.me/${n}?text=${encodeURIComponent(texto || '')}`;
}
const waCompartir = texto => `https://wa.me/?text=${encodeURIComponent(texto)}`;
function toast(msg){
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t); setTimeout(() => t.remove(), 2800);
}
async function achicarFoto(file, max = 1200){
  const img = await new Promise((ok, mal) => { const i = new Image(); i.onload = () => ok(i); i.onerror = mal; i.src = URL.createObjectURL(file); });
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return c;
}
const imgTag = (url, icono, alt = '') => url
  ? `<img src="${esc(url)}" alt="${esc(alt)}" loading="lazy" data-ic="${icono}">`
  : `<div class="ph">${icono}</div>`;
const fotosDe = p => (p.fotos && p.fotos.length ? p.fotos : (p.foto_url ? [p.foto_url] : []));
const imgProd = p => imgTag(fotosDe(p)[0], cat(p.categoria).icon, p.titulo);
function galeria(p){
  const f = fotosDe(p);
  if (f.length < 2) return imgProd(p);
  return `<div class="galeria" onscroll="this.nextElementSibling.querySelectorAll('i').forEach((d,i)=>d.classList.toggle('on',i===Math.round(this.scrollLeft/this.clientWidth)))">${f.map(u => imgTag(u, cat(p.categoria).icon, p.titulo)).join('')}</div><div class="puntos">${f.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>`;
}
async function fotosABlobs(archivos){
  return Promise.all([...archivos].slice(0, 6).map(f => achicarFoto(f, 1600).then(c => new Promise(r => c.toBlob(r, 'image/jpeg', 0.82)))));
}
const imgPro = p => imgTag((p.fotos && p.fotos[0]) || p.foto_url, rubro(p.rubro).icon, p.nombre);
const galeriaPro = p => galeria({ fotos: (p.fotos && p.fotos.length ? p.fotos : (p.foto_url ? [p.foto_url] : [])), categoria: 'otros', titulo: p.nombre });
const precioTxt = p => `${pesos(p.precio)}${p.tipo_item === 'servicio' && p.unidad ? ` <small>${esc(p.unidad)}</small>` : ''}`;

// Estadísticas de profesionales a partir de los trabajos (se usa en modo prueba)
function calcularStats(trabajos, c = cfg()){
  const st = {};
  const limite = Date.now() - c.dias_gracia * 864e5;
  trabajos.forEach(t => {
    const s = st[t.profesional_id] ??= {trabajos:0, suma:0, cantidad:0, barrios:{}, deuda:0, pausado:false, pedidos:0, esperando:0};
    if ((t.origen || 'app') === 'app' && t.estado !== 'cancelado') s.pedidos++;
    if (publicado(t)){
      s.trabajos++;
      (s.barrios[t.barrio_id] ??= new Set()).add(t.cliente_id);
      if (t.calificacion){ s.suma += t.calificacion; s.cantidad++; }
    }
    if (t.estado === 'confirmado' && !t.comision_pagada && t.comision > 0 && !t.disputa){
      s.deuda += Number(t.comision); if (t.calificacion) s.esperando++;
      if (new Date(t.confirmado_at).getTime() < limite) s.pausado = true;
    }
  });
  Object.values(st).forEach(s => { s.promedio = s.cantidad ? s.suma / s.cantidad : 0; s.barrios = Object.fromEntries(Object.entries(s.barrios).map(([k, v]) => [k, v.size])); });
  return st;
}

// =====================================================================
//  MODO PRUEBA (datos de ejemplo guardados en este navegador)
// =====================================================================
const CLAVE = 'country-market-demo-v3';
function semilla(){
  const dias = n => new Date(Date.now() + n * 864e5).toISOString();
  const db = { pid:1, oid:1, tid:1, gid:1, actual:null,
    barrios: [
      {id:1,nombre:'Nordelta',zona:'Tigre'},{id:2,nombre:'Villanueva',zona:'Tigre'},{id:3,nombre:'Santa Bárbara',zona:'Tigre'},
      {id:4,nombre:'Pilar del Este',zona:'Pilar'},{id:5,nombre:'Estancias del Pilar',zona:'Pilar'},{id:6,nombre:'Highland Park',zona:'Pilar'},
      {id:7,nombre:'Ayres del Pilar',zona:'Pilar'},{id:8,nombre:'Puertos',zona:'Escobar'},{id:9,nombre:'El Cantón',zona:'Escobar'},{id:10,nombre:'Haras Santa María',zona:'Escobar'},
    ],
    profiles: [], productos: [], pedidos: [], profesionales: [], trabajos: [],
  };
  const U = (id, nombre, barrio_id, lote, whatsapp, tipo = 'vecino', extra = {}) => db.profiles.push({id, email: id.slice(2) + '@prueba.com', nombre, barrio_id, lote, whatsapp, tipo, is_admin:false, created_at: dias(-90), ...extra});
  U('u-martin','Martín Gómez',4,'301','1155550104');
  U('u-sofi','Sofía Lagos',2,'57','1155550105');
  U('u-lucia','Lucía Ferreyra',1,'214','1155550101','emprendedor', {premium_hasta: dias(24)});
  U('u-caro','Carolina Paz',8,'88','1155550102','emprendedor');
  U('u-vale','Valentina Sosa',2,'140','1155550106','emprendedor');
  U('u-admin','Admin Country Market',1,'-','', 'vecino', {is_admin:true});
  // vecinos que ya contrataron profesionales (para reseñas y "casas de tu barrio")
  const vecinos = [['u-laura','Laura Pérez',4],['u-andres','Andrés Ruiz',4],['u-carla','Carla Moretti',4],['u-tomas','Tomás Ibarra',1],['u-ines','Inés Ocampo',1],['u-fede','Federico Lanz',2],['u-paula','Paula Rey',8],['u-gonza','Gonzalo Díaz',10],['u-mica','Micaela Torres',6],['u-juan','Juan Pablo Sanz',5]];
  vecinos.forEach(([id, n, b], i) => U(id, n, b, String(100 + i * 7), '11555502' + String(i).padStart(2, '0')));
  // profesionales de Bien Hecho
  const PRO = (id, nombre, barrio_id, rubroId, titulo, fotoId, zonas, precio_desde, descripcion, extra = {}) => {
    U(id, nombre, barrio_id, String(40 + db.profesionales.length * 3), '11555503' + String(db.profesionales.length).padStart(2, '0'));
    db.profesionales.push({id, rubro: rubroId, titulo, foto_url: foto(fotoId), zonas, precio_desde, descripcion, dni: String(20000000 + db.profesionales.length * 1234567), patente: ['AB 123 CD','AC 456 EF','AD 789 GH','AE 012 IJ','AF 345 KL','AG 678 MN','AH 901 OP','AI 234 QR','AJ 567 ST','AK 890 UV'][db.profesionales.length], vehiculo: ['Fiat Strada blanca','Renault Kangoo gris','Peugeot Partner roja','Toyota Hilux negra','VW Saveiro blanca','Citroën Berlingo azul','Ford Ranger gris','Fiat Fiorino blanca','Chevrolet S10 plata','Renault Master blanca'][db.profesionales.length], verificado: true, activo: true, created_at: dias(-120), ...extra});
  };
  PRO('u-lucas','Lucas Benítez',5,'electricista','Electricista matriculado','photo-1621905251189-08b45d6a269e',[4,5,6,7,8,9,10],25000,'Instalaciones, tableros, disyuntores y cortocircuitos. Matrícula vigente. Urgencias en el día.');
  PRO('u-diego','Diego Fernández',1,'electricista','Electricidad y domótica','photo-1758101755915-462eddc23f57',[1,2,3],30000,'Instalaciones eléctricas completas, iluminación LED y automatización del hogar.');
  PRO('u-ramon','Ramón Acosta',3,'plomero','Plomería y destapaciones','photo-1749532125405-70950966b0e5',[1,2,3,8],20000,'Pérdidas, termotanques, griferías y destapaciones con máquina.');
  PRO('u-pablo','Pablo Ríos',10,'piletero','Mantenimiento de piletas','photo-1557459325-b6733cbeae9c',[4,8,9,10],35000,'Limpieza semanal, control de cloro y pH, puesta a punto de temporada.');
  PRO('u-joaco','Joaquín Méndez',6,'jardinero','Jardinería y parquizado','photo-1622383563227-04401ab4e5ea',[4,5,6,7],28000,'Corte de pasto, poda, canteros y riego por aspersión.');
  PRO('u-hernan','Hernán Silva',4,'pintor','Pintura interior y exterior','photo-1717281234297-3def5ae3eee1',[1,2,4,5,6,7],60000,'Pintura de interiores, frentes, rejas y tratamiento de humedad. Presupuesto sin cargo.');
  PRO('u-sergio','Sergio Paredes',2,'aire','Climatización Norte','photo-1718203862467-c33159fdc504',[1,2,3,4,5,6,7,8,9,10],45000,'Instalación y service de aires acondicionados split. Carga de gas.');
  PRO('u-marta','Marta Giménez',1,'limpieza','Limpieza profunda de casas','photo-1758273238415-01ec03d9ef27',[1,2,3],32000,'Limpieza final de obra, mudanzas y limpieza profunda. Equipo de 3 personas.');
  PRO('u-gustavo','Gustavo Romero',8,'cerrajero','Cerrajería las 24 horas','photo-1759452003649-552896c8ed63',[4,5,8,9,10],18000,'Aperturas, cambio de combinación y cerraduras de seguridad.');
  PRO('u-nico','Nicolás Vera',7,'carpintero','Carpintería a medida','photo-1779031242515-205111711b23',[4,5,6,7],50000,'Muebles a medida, decks, pérgolas y arreglos de aberturas.');
  // trabajos ya realizados
  const resenas = ['Impecable, puntual y muy prolijo.','Excelente trabajo, lo recomiendo.','Resolvió rápido y a buen precio.','Muy buena atención, dejó todo limpio.','Cumplió con lo pactado. Volvería a llamarlo.','Muy profesional y amable.'];
  const T = (profesional_id, cliente_id, monto, diasAtras, calificacion, extra = {}) => {
    const c = db.profiles.find(p => p.id === cliente_id), pro = db.profesionales.find(p => p.id === profesional_id);
    const previos = db.trabajos.filter(t => t.profesional_id === profesional_id && t.estado === 'confirmado').length;
    const t = {id: db.tid++, grupo: db.gid++, cliente_id, profesional_id, rubro: pro.rubro, barrio_id: c.barrio_id, descripcion: 'Trabajo en la casa', fecha_deseada: dias(-diasAtras - 3).slice(0, 10), franja:'mañana', monto, monto_final: monto, origen:'app', disputa:false, mensaje:'', estado:'confirmado', pago: extra.pago || 'mano', comision: previos === 0 ? 0 : comisionDe(monto), comision_pagada: true, calificacion, resena: calificacion ? resenas[(db.tid + calificacion) % resenas.length] : '', created_at: dias(-diasAtras - 4), confirmado_at: dias(-diasAtras), ...extra};
    if (t.pago === 'app') t.comision_pagada = true;
    db.trabajos.push(t);
  };
  const clientes = ['u-laura','u-andres','u-carla','u-tomas','u-ines','u-fede','u-paula','u-gonza','u-mica','u-juan','u-sofi'];
  const plan = {'u-lucas':[45000,38000,120000,30000,52000,28000], 'u-diego':[60000,35000,48000], 'u-ramon':[25000,40000,22000,90000], 'u-pablo':[35000,35000,35000,70000,35000], 'u-joaco':[28000,30000,45000], 'u-hernan':[380000,150000], 'u-sergio':[95000,60000,48000], 'u-marta':[64000,32000], 'u-gustavo':[18000,25000,30000], 'u-nico':[220000]};
  Object.entries(plan).forEach(([pid, montos]) => {
    const pro = db.profesionales.find(p => p.id === pid);
    montos.forEach((m, i) => {
      const posibles = clientes.filter(cid => pro.zonas.includes(db.profiles.find(p => p.id === cid).barrio_id));
      const cid = posibles[(i * 3 + pid.length) % posibles.length] || clientes[i % clientes.length];
      T(pid, cid, m, 6 + i * 9, i === montos.length - 1 && montos.length > 2 ? 4 : 5);
    });
  });
  // Ramón tiene una comisión vencida: su perfil queda pausado
  const tr = db.trabajos.filter(t => t.profesional_id === 'u-ramon').at(-1); tr.comision_pagada = false; tr.confirmado_at = dias(-12);
  // Lucas debe la comisión de su último trabajo (todavía dentro de los 7 días)
  const tl = db.trabajos.filter(t => t.profesional_id === 'u-lucas')[0]; tl.comision_pagada = false; tl.confirmado_at = dias(-2); tl.comision = comisionDe(tl.monto);
  // Pedidos en curso para probar
  db.trabajos.push({id: db.tid++, grupo: db.gid, cliente_id:'u-martin', profesional_id:'u-lucas', rubro:'electricista', barrio_id:4, descripcion:'Salta la térmica cuando prendo el horno y el aire a la vez.', fecha_deseada: dias(2).slice(0,10), franja:'tarde', monto:45000, mensaje:'Puedo ir el jueves a la tarde. Incluye revisión del tablero y cambio de térmica.', estado:'presupuestado', pago:null, comision:0, comision_pagada:false, calificacion:null, resena:'', created_at: dias(-1), confirmado_at:null});
  db.trabajos.push({id: db.tid++, grupo: db.gid++, cliente_id:'u-martin', profesional_id:'u-diego', rubro:'electricista', barrio_id:4, descripcion:'Salta la térmica cuando prendo el horno y el aire a la vez.', fecha_deseada: dias(2).slice(0,10), franja:'tarde', monto:null, mensaje:'', estado:'solicitado', pago:null, comision:0, comision_pagada:false, calificacion:null, resena:'', created_at: dias(-1), confirmado_at:null});
  db.trabajos.push({id: db.tid++, grupo: db.gid++, cliente_id:'u-sofi', profesional_id:'u-lucas', rubro:'electricista', barrio_id:2, descripcion:'Instalar 4 luces LED en el quincho.', fecha_deseada: dias(3).slice(0,10), franja:'mañana', monto:null, mensaje:'', estado:'solicitado', pago:null, comision:0, comision_pagada:false, calificacion:null, resena:'', created_at: dias(0), confirmado_at:null});
  db.trabajos.push({id: db.tid++, grupo: db.gid++, cliente_id:'u-martin', profesional_id:'u-pablo', rubro:'piletero', barrio_id:4, descripcion:'Puesta a punto de la pileta para el verano.', fecha_deseada: dias(-1).slice(0,10), franja:'mañana', monto:70000, mensaje:'Incluye limpieza de fondo, filtro y productos.', estado:'terminado', monto_final:70000, pago:null, comision:0, comision_pagada:false, calificacion:null, resena:'', created_at: dias(-5), confirmado_at:null});

  // Market
  const P = (vendedor_id, tipo_item, titulo, precio, categoria, fotoId, descripcion, extra = {}) => {
    const v = db.profiles.find(x => x.id === vendedor_id);
    const creado = dias(-db.pid / 2);
    db.productos.push({id: db.pid++, vendedor_id, tipo_item, titulo, precio, unidad:'', categoria, descripcion, barrio_id: v.barrio_id, foto_url: foto(fotoId), fotos: [foto(fotoId)], estado:'activo', destacado_hasta:null, created_at: creado, subido_at: creado, vence_at: new Date(new Date(creado).getTime() + 30 * 864e5).toISOString(), vistas: 20 + (db.pid * 37) % 140, contactos: 1 + (db.pid * 7) % 12, ...extra});
  };
  P('u-lucia','producto','Torta Selva Negra',24000,'comida','photo-1606890737304-57a1ca8a5b62','Tres capas de bizcochuelo de chocolate, crema chantilly y cerezas. Para 12 porciones. Encargos con 48 h de anticipación.', {destacado_hasta: dias(5)});
  P('u-lucia','producto','Empanadas caseras x12',16500,'comida','photo-1769254870299-338bfd99aabd','Carne cortada a cuchillo, pollo o jamón y queso. Se entregan congeladas, listas para el horno.');
  P('u-lucia','producto','Pan de masa madre',7500,'comida','photo-1767065888377-e5ffb4e39645','Hogaza de 800 g con fermentación de 24 horas. Horneamos martes y viernes.');
  P('u-lucia','producto','Alfajores de dulce de leche x6',9000,'comida','photo-1517400847543-fd27a32c8d12','Masa sablée y mucho dulce de leche. Caja de 6 unidades.');
  P('u-caro','producto','Miel pura de campo 1 kg',8500,'comida','photo-1587049352851-8d4e89133924','Miel de nuestras colmenas en Escobar. Frasco de vidrio de 1 kg.');
  P('u-caro','producto','Velas de soja aromáticas',9500,'hogar','photo-1640095889747-2090ee12fa7d','Velas artesanales en frasco reutilizable. Aromas: lavanda, vainilla y limón.');
  P('u-caro','producto','Buzo de algodón frisado',32000,'ropa','photo-1556821840-3a63f95609a7','Talles S a XXL. Colores gris melange, negro y verde oliva.', {destacado_hasta: dias(3)});
  P('u-caro','producto','Plantas de interior en maceta',14000,'plantas','photo-1592150621744-aca64f48394a','Potus, monstera y ficus con maceta de cerámica blanca.');
  P('u-martin','producto','Bicicleta BMX rodado 20',85000,'chicos','photo-1577223438653-589ba8de2baf','Usada, en muy buen estado. Ideal para 8 a 12 años.');
  P('u-martin','producto','MacBook Pro 13" 2020',650000,'tecno','photo-1496181133206-80ce9b88a853','M1, 8 GB de RAM, 256 GB. Con cargador original. Batería al 89%.');
  P('u-sofi','producto','Mesa ratona de madera',120000,'hogar','photo-1581428982868-e410dd047a90','Madera maciza, 110 x 60 cm. Retirar por Villanueva.');
  P('u-sofi','producto','Cochecito de bebé',90000,'chicos','photo-1559135141-2bea6465fccf','Liviano, se pliega con una mano. Incluye cobertor para lluvia.');
  P('u-sofi','producto','Set de 4 paletas de pádel',110000,'deportes','photo-1658723826297-fe4d1b1e6600','Cuatro paletas con pelotas y bolso. Poco uso.');
  P('u-vale','servicio','Clases de yoga a domicilio',18000,'belleza','photo-1506126613408-eca07ce68773','Clases individuales o para dos personas en tu casa. Llevo los mats.', {unidad:'por clase'});
  P('u-vale','servicio','Manicura semipermanente',16000,'belleza','photo-1632345031435-8727f6897d53','Esmaltado semipermanente a domicilio. Dura 3 semanas.', {unidad:'por sesión'});
  P('u-vale','servicio','Clases de tenis para chicos',15000,'clases','photo-1595435742656-5272d0b3fa82','Clases grupales de 1 hora en las canchas del barrio. De 6 a 14 años.', {unidad:'por clase', destacado_hasta: dias(6)});
  P('u-caro','servicio','Paseo de perros',8000,'mascotas','photo-1494947665470-20322015e3a8','Paseos de 1 hora dentro del barrio, en grupos chicos.', {unidad:'por hora'});
  const PED = (producto_id, comprador_id, estado, diasAtras, extra = {}) => {
    const p = db.productos.find(x => x.id === producto_id);
    db.pedidos.push({id: db.oid++, producto_id, titulo: p.titulo, tipo_item: p.tipo_item, comprador_id, vendedor_id: p.vendedor_id, precio: p.precio, cantidad: 1, nota:'', fecha_turno:null, estado, calificacion:null, resena:'', entregado_at: estado === 'entregado' ? dias(-diasAtras + 1) : null, created_at: dias(-diasAtras), ...extra});
  };
  PED(6,'u-martin','entregado',6,{cantidad:2, calificacion:5, resena:'Hermosas y huelen increíble.'});
  PED(7,'u-sofi','entregado',4,{calificacion:4, resena:'Muy buena calidad.'});
  PED(1,'u-martin','entregado',5,{calificacion:5, resena:'¡La mejor torta!'});
  PED(16,'u-martin','entregado',3,{cantidad:4, calificacion:5, resena:'Mi hijo está feliz.'});
  PED(2,'u-sofi','pendiente',0,{nota:'Mitad carne, mitad pollo'});
  // Lucas (electricista) es profesional Premium; la MacBook de Martín venció (para probar "Renovar")
  db.profiles.find(p => p.id === 'u-lucas').premium_hasta = dias(18);
  const mac = db.productos.find(p => p.titulo.startsWith('MacBook')); if (mac) mac.vence_at = dias(-2);
  db.solicitudes = [{id: 1, user_id: 'u-sofi', estado: 'pendiente', created_at: dias(-1)}];
  return db;
}

function crearDemoApi(){
  let db;
  try { db = JSON.parse(localStorage.getItem(CLAVE)) || semilla(); } catch { db = semilla(); }
  const guardar = () => { try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch {} };
  guardar();
  const yo = () => db.profiles.find(p => p.id === db.actual) || null;
  const necesita = () => { if (!yo()) throw new Error('Tenés que ingresar'); return yo(); };
  const perfil = id => db.profiles.find(p => p.id === id);
  const conVendedor = p => ({...p, vendedor: perfil(p.vendedor_id), barrio: db.barrios.find(b => b.id === p.barrio_id)});
  const conPartes = o => ({...o, comprador: perfil(o.comprador_id), vendedor: perfil(o.vendedor_id)});
  const proPublico = p => { const u = perfil(p.id); const {dni, patente, vehiculo, ...pub} = p; return {...pub, nombre: u.nombre, barrio_id: u.barrio_id, premium_hasta: u.premium_hasta}; };
  const activosGratis = (uid, sin) => db.productos.filter(p => p.vendedor_id === uid && p.estado === 'activo' && new Date(p.vence_at) > new Date() && p.id !== sin).length;
  const conPartesT = t => ({...t, cliente: perfil(t.cliente_id), profesional: {...proPublico(db.profesionales.find(p => p.id === t.profesional_id)), whatsapp: perfil(t.profesional_id).whatsapp}});
  const trabajo = id => db.trabajos.find(t => t.id === id);
  const comisionDemo = (pid, monto, excluir, pago) => {
    const c = {...CONF_BASE, ...(db.config || {})};
    const previos = db.trabajos.filter(x => x.profesional_id === pid && x.estado === 'confirmado' && x.id !== excluir).length;
    let comision = c.primer_gratis && previos === 0 ? 0 : comisionDe(monto, c);
    if (esPremium(perfil(pid))) comision = Math.round(comision / 2);
    const pagada = pago === 'app' || comision === 0;
    return {comision, comision_pagada: pagada};
  };
  return {
    demo: true,
    reiniciar(){ try { localStorage.removeItem(CLAVE); } catch {} },
    demoUsuarios: () => ['u-martin','u-lucia','u-lucas','u-admin'].map(perfil),
    async sesion(){ return yo(); },
    async entrarDemo(id){ db.actual = id; guardar(); return yo(); },
    async usuarioSinPerfil(){ return null; },
    async borrarDemo(){ throw new Error('En el modo prueba usá "Reiniciar datos de prueba".'); },
    async registrar(d){
      if (db.profiles.some(p => p.email === d.email.toLowerCase())) throw new Error('Ese email ya está registrado');
      const p = {id:'u-' + Date.now(), email:d.email.toLowerCase(), nombre:d.nombre, barrio_id:Number(d.barrio_id), lote:d.lote, whatsapp:d.whatsapp, tipo:d.tipo === 'emprendedor' ? 'emprendedor' : 'vecino', is_admin:false, created_at:new Date().toISOString()};
      db.profiles.push(p); db.actual = p.id; guardar(); return {perfil: p};
    },
    async entrar(email){
      const p = db.profiles.find(x => x.email === email.toLowerCase());
      if (!p) throw new Error('En el modo prueba usá un usuario de ejemplo o registrate (podés inventar el email).');
      db.actual = p.id; guardar(); return p;
    },
    async salir(){ db.actual = null; guardar(); },
    async perfil(){ return yo(); },
    async guardarPerfil(c){ Object.assign(necesita(), c); guardar(); return yo(); },
    async barrios(){ return db.barrios; },
    // ---- Market ----
    async productos(){ return db.productos.filter(p => p.estado === 'activo').map(conVendedor).filter(p => !vencida(p)); },
    async contar(pid, tipo){ const p = db.productos.find(x => x.id === pid); if (p && p.vendedor_id !== db.actual){ p[tipo === 'vista' ? 'vistas' : 'contactos'] = (p[tipo === 'vista' ? 'vistas' : 'contactos'] || 0) + 1; guardar(); } },
    async contarPro(pid){ const p = db.profesionales.find(x => x.id === pid); if (p && p.id !== db.actual){ p.vistas = (p.vistas || 0) + 1; guardar(); } },
    async renovar(pid){
      const u = necesita(); const p = db.productos.find(x => x.id === pid && x.vendedor_id === u.id);
      if (!esPremium(u) && activosGratis(u.id, pid) >= CONFIG.LIMITE_GRATIS) throw new Error(`Llegaste al límite de ${CONFIG.LIMITE_GRATIS} publicaciones activas del plan gratis. Pasate a Premium para publicar sin límite.`);
      Object.assign(p, {estado:'activo', vence_at: new Date(Date.now() + CONFIG.DIAS_VIGENCIA * 864e5).toISOString(), subido_at: new Date().toISOString()}); guardar();
    },
    async subir(pid){
      const u = necesita(); const p = db.productos.find(x => x.id === pid && x.vendedor_id === u.id);
      if (!esPremium(u)) throw new Error('Subir al inicio es un beneficio de Premium');
      if (new Date(p.subido_at) > new Date(Date.now() - 864e5)) throw new Error('Ya la subiste hoy. Podés volver a subirla en 24 horas.');
      p.subido_at = new Date().toISOString(); guardar();
    },
    async destacarMio(pid, on){
      const u = necesita(); const p = db.productos.find(x => x.id === pid && x.vendedor_id === u.id);
      if (on){
        if (!esPremium(u)) throw new Error('Destacar publicaciones es un beneficio de Premium');
        if (db.productos.filter(x => x.vendedor_id === u.id && x.id !== pid && esDestacado(x)).length >= CONFIG.MAX_DESTACADAS) throw new Error(`Con Premium podés tener hasta ${CONFIG.MAX_DESTACADAS} publicaciones destacadas a la vez`);
        p.destacado_hasta = u.premium_hasta;
      } else p.destacado_hasta = null;
      guardar();
    },
    async pedirPremium(){ const u = necesita(); u.premium_hasta = new Date(Date.now() + 30 * 864e5).toISOString(); guardar(); },
    async miSolicitudPremium(){ return null; },
    async solicitudesPremium(){ return (db.solicitudes || []).filter(x => x.estado === 'pendiente').map(x => ({...x, perfil: perfil(x.user_id)})); },
    async activarPremium(uid, dias){
      const u = perfil(uid);
      u.premium_hasta = dias <= 0 ? null : new Date(Math.max(Date.now(), new Date(u.premium_hasta || 0).getTime()) + dias * 864e5).toISOString();
      if (dias <= 0) db.productos.filter(p => p.vendedor_id === uid).forEach(p => p.destacado_hasta = null);
      else (db.solicitudes || []).filter(x => x.user_id === uid && x.estado === 'pendiente').forEach(x => x.estado = 'activada');
      guardar(); return u.premium_hasta;
    },
    async descartarSolicitud(sid){ const x = (db.solicitudes || []).find(y => y.id === sid); if (x) x.estado = 'descartada'; guardar(); },
    async subirFotosPro(archivos){ return Promise.all([...archivos].map(f => achicarFoto(f, 700).then(c => c.toDataURL('image/jpeg', 0.75)))); },
    async ratingsMarket(){
      const r = {};
      db.pedidos.filter(o => o.calificacion).forEach(o => { r[o.vendedor_id] ??= {suma:0, cantidad:0}; r[o.vendedor_id].suma += o.calificacion; r[o.vendedor_id].cantidad++; });
      return Object.fromEntries(Object.entries(r).map(([k, v]) => [k, {promedio: v.suma / v.cantidad, cantidad: v.cantidad}]));
    },
    async resenasMarket(vid){
      return db.pedidos.filter(o => o.vendedor_id === vid && o.calificacion).sort((a, b) => b.entregado_at.localeCompare(a.entregado_at)).slice(0, 3)
        .map(o => ({calificacion:o.calificacion, resena:o.resena, titulo:o.titulo, autor: nombreCorto(perfil(o.comprador_id)?.nombre)}));
    },
    async misProductos(){ const u = necesita(); return db.productos.filter(p => p.vendedor_id === u.id).map(conVendedor); },
    async todosProductos(){ return db.productos.map(conVendedor); },
    async crearProducto(d, archivos = []){
      const u = necesita();
      if (!esPremium(u) && activosGratis(u.id) >= CONFIG.LIMITE_GRATIS) throw new Error(`Llegaste al límite de ${CONFIG.LIMITE_GRATIS} publicaciones activas del plan gratis. Pasate a Premium para publicar sin límite.`);
      if (!esPremium(u) && archivos.length > CONFIG.FOTOS_GRATIS) throw new Error(`El plan gratis permite ${CONFIG.FOTOS_GRATIS} fotos por publicación`);
      const fotos = await Promise.all([...archivos].slice(0, 6).map(f => achicarFoto(f, 700).then(c => c.toDataURL('image/jpeg', 0.75))));
      const ahora = new Date().toISOString();
      db.productos.unshift({id: db.pid++, vendedor_id: u.id, barrio_id: u.barrio_id, estado:'activo', destacado_hasta:null, created_at: ahora, subido_at: ahora, vence_at: new Date(Date.now() + CONFIG.DIAS_VIGENCIA * 864e5).toISOString(), vistas:0, contactos:0, foto_url: fotos[0] || null, fotos, ...d});
      guardar();
    },
    async editarProducto(id, c){
      const p = db.productos.find(x => x.id === id), u = perfil(p.vendedor_id);
      if (c.estado === 'activo' && p.estado !== 'activo' && !esPremium(u) && !yo()?.is_admin && activosGratis(u.id, id) >= CONFIG.LIMITE_GRATIS) throw new Error(`Llegaste al límite de ${CONFIG.LIMITE_GRATIS} publicaciones activas del plan gratis.`);
      Object.assign(p, c); guardar();
    },
    async borrarProducto(id){ db.productos = db.productos.filter(x => x.id !== id); guardar(); },
    async crearPedido(p, d){
      const u = necesita(); this.contar(p.id, 'contacto');
      if (p.vendedor_id === u.id) throw new Error('No podés comprar tu propia publicación');
      const o = {id: db.oid++, producto_id: p.id, titulo: p.titulo, tipo_item: p.tipo_item, comprador_id: u.id, vendedor_id: p.vendedor_id, precio: p.precio, cantidad: d.cantidad, nota: d.nota, fecha_turno: d.fecha_turno, estado:'pendiente', calificacion:null, resena:'', entregado_at:null, created_at:new Date().toISOString()};
      db.pedidos.unshift(o); guardar(); return conPartes(o);
    },
    async pedidosVendedor(){ const u = necesita(); return db.pedidos.filter(o => o.vendedor_id === u.id).map(conPartes); },
    async pedidosComprador(){ const u = necesita(); return db.pedidos.filter(o => o.comprador_id === u.id).map(conPartes); },
    async cambiarEstado(id, estado){ const o = db.pedidos.find(x => x.id === id); if (estado === 'entregado') o.entregado_at = new Date().toISOString(); o.estado = estado; guardar(); },
    async calificarPedido(id, n, txt){ const o = db.pedidos.find(x => x.id === id); o.calificacion = n; o.resena = txt; guardar(); },
    async contacto(uid){ return perfil(uid)?.whatsapp; },
    // ---- Bien Hecho ----
    async profesionales(){ return db.profesionales.filter(p => p.activo).map(proPublico); },
    async statsProfesionales(){ return calcularStats(db.trabajos, {...CONF_BASE, ...db.config}); },
    async config(){ return {...CONF_BASE, ...db.config}; },
    async guardarConfig(c){ db.config = {...db.config, ...c}; guardar(); },
    async guardarPush(){}, async borrarPush(){},
    async resenasPro(pid){
      return db.trabajos.filter(t => t.profesional_id === pid && t.calificacion && publicado(t)).sort((a, b) => b.confirmado_at.localeCompare(a.confirmado_at)).slice(0, 4)
        .map(t => ({calificacion:t.calificacion, resena:t.resena, autor: nombreCorto(perfil(t.cliente_id)?.nombre), barrio_id: t.barrio_id}));
    },
    async miProfesional(){ const u = yo(); return u ? db.profesionales.find(p => p.id === u.id) || null : null; },
    async guardarProfesional(d){
      const u = necesita(); const p = db.profesionales.find(x => x.id === u.id);
      if (p) Object.assign(p, d); else db.profesionales.push({id: u.id, verificado:false, activo:true, created_at:new Date().toISOString(), foto_url:null, ...d});
      guardar();
    },
    async crearSolicitud(d){
      const u = necesita();
      const grupo = db.gid++;
      d.profesional_ids.forEach(pid => {
        if (pid === u.id) return;
        db.trabajos.unshift({id: db.tid++, grupo, cliente_id: u.id, profesional_id: pid, rubro: d.rubro, barrio_id: u.barrio_id, descripcion: d.descripcion, fecha_deseada: d.fecha_deseada, franja: d.franja, monto:null, mensaje:'', estado:'solicitado', pago:null, comision:0, comision_pagada:false, calificacion:null, resena:'', created_at:new Date().toISOString(), confirmado_at:null});
      });
      guardar();
    },
    async trabajosCliente(){ const u = necesita(); return db.trabajos.filter(t => t.cliente_id === u.id).map(conPartesT); },
    async trabajosProfesional(){ const u = necesita(); return db.trabajos.filter(t => t.profesional_id === u.id).map(conPartesT); },
    async todosTrabajos(){ return db.trabajos.map(conPartesT); },
    async presupuestar(id, monto, mensaje){ Object.assign(trabajo(id), {monto, mensaje, estado:'presupuestado'}); guardar(); },
    async estadoTrabajo(id, estado){
      const t = trabajo(id); t.estado = estado;
      if (['aceptado','terminado'].includes(estado)) db.trabajos.filter(x => x.grupo === t.grupo && x.id !== t.id && ['solicitado','presupuestado'].includes(x.estado)).forEach(x => x.estado = 'descartado');
      guardar();
    },
    async terminarTrabajo(id, monto_final){ const t = trabajo(id); await this.estadoTrabajo(id, 'terminado'); t.monto_final = monto_final; guardar(); },
    async confirmarTrabajo(id, d){
      const t = trabajo(id);
      Object.assign(t, {estado:'confirmado', pago: d.pago, monto_final: d.monto_final, calificacion: d.calificacion, resena: d.resena || '', confirmado_at:new Date().toISOString()}, comisionDemo(t.profesional_id, d.monto_final, t.id, d.pago));
      db.trabajos.filter(x => x.grupo === t.grupo && x.id !== t.id && ['solicitado','presupuestado'].includes(x.estado)).forEach(x => x.estado = 'descartado');
      guardar(); return t;
    },
    async registrarTrabajo(pid, d){
      const u = necesita(); const pro = db.profesionales.find(p => p.id === pid);
      if (pid === u.id) throw new Error('No podés calificarte a vos mismo');
      if (db.trabajos.some(t => t.cliente_id === u.id && t.profesional_id === pid && t.origen === 'registro' && Date.now() - new Date(t.created_at) < 7 * 864e5)) throw new Error('Ya registraste un trabajo con este profesional esta semana');
      const ahora = new Date().toISOString();
      db.trabajos.unshift({id: db.tid++, grupo: db.gid++, cliente_id: u.id, profesional_id: pid, rubro: pro.rubro, barrio_id: u.barrio_id, descripcion: d.descripcion || 'Trabajo registrado por el vecino', fecha_deseada: ahora.slice(0, 10), franja:'cualquiera', monto: d.monto_final, monto_final: d.monto_final, mensaje:'', estado:'confirmado', pago: d.pago, calificacion: d.calificacion, resena: d.resena || '', origen:'registro', disputa:false, created_at: ahora, confirmado_at: ahora, ...comisionDemo(pid, d.monto_final, null, d.pago)});
      guardar();
    },
    async disputar(id, motivo){ Object.assign(trabajo(id), {disputa:true, disputa_motivo: motivo}); guardar(); },
    async resolverDisputa(id, anular){ const t = trabajo(id); if (anular) Object.assign(t, {estado:'anulado', comision:0}); else t.disputa = false; guardar(); },
    async calificarTrabajo(id, n, txt){ Object.assign(trabajo(id), {calificacion:n, resena:txt}); guardar(); },
    async fichaGuardia(id){
      const t = trabajo(id); const p = db.profesionales.find(x => x.id === t.profesional_id);
      return {nombre: perfil(p.id).nombre, dni: p.dni, patente: p.patente, vehiculo: p.vehiculo, rubro: p.rubro, titulo: p.titulo};
    },
    async pagarMisComisiones(){ const u = necesita(); db.trabajos.forEach(t => { if (t.profesional_id === u.id && t.estado === 'confirmado' && !t.disputa) t.comision_pagada = true; }); guardar(); },
    // ---- Admin ----
    async perfiles(){ return db.profiles; },
    async todosProfesionales(){ return db.profesionales.map(p => ({...p, nombre: perfil(p.id).nombre, whatsapp: perfil(p.id).whatsapp})); },
    async verificarPro(id, v){ db.profesionales.find(p => p.id === id).verificado = v; guardar(); },
    async comisionesPagadas(pid){ db.trabajos.forEach(t => { if (t.profesional_id === pid && t.estado === 'confirmado' && !t.disputa) t.comision_pagada = true; }); guardar(); },
  };
}

// =====================================================================
//  MODO REAL (Supabase)
// =====================================================================
async function crearSupabaseApi(){
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  const sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY);
  const traducir = m => /Invalid login/i.test(m) ? 'Email o contraseña incorrectos'
    : /already registered/i.test(m) ? 'Ese email ya está registrado'
    : /Password should/i.test(m) ? 'La contraseña tiene que tener al menos 6 caracteres'
    : /Email not confirmed/i.test(m) ? 'Confirmá tu email: te mandamos un link' : m;
  const ok = ({data, error}) => { if (error) throw new Error(traducir(error.message)); return data; };
  const SEL_PROD = '*, vendedor:cm_profiles!cm_productos_vendedor_id_fkey(id,nombre,tipo,premium_hasta), barrio:cm_barrios(id,nombre,zona)';
  const SEL_PED = '*, comprador:cm_profiles!cm_pedidos_comprador_id_fkey(id,nombre,whatsapp,lote,barrio_id), vendedor:cm_profiles!cm_pedidos_vendedor_id_fkey(id,nombre,whatsapp,tipo)';
  const PRO_COLS = 'id,rubro,titulo,descripcion,zonas,precio_desde,foto_url,fotos,verificado,activo,es_demo,vistas,created_at';
  const SEL_TRAB = `*, cliente:cm_profiles!cm_trabajos_cliente_id_fkey(id,nombre,whatsapp,lote,barrio_id), profesional:cm_profesionales!cm_trabajos_profesional_id_fkey(${PRO_COLS}, perfil:cm_profiles!cm_profesionales_id_fkey(nombre,whatsapp,barrio_id))`;
  const T = n => sb.from('cm_' + n);
  const fn = async (accion, datos = {}) => {
    const { data, error } = await sb.functions.invoke('cm-auth', { body: { accion, ...datos } });
    if (error){ let m = error.message; try { m = (await error.context.json()).error || m; } catch {} throw new Error(m); }
    if (data?.error) throw new Error(data.error);
    return data;
  };
  const subirFotos = async (archivos) => {
    const id = await uid(); const blobs = await fotosABlobs(archivos); const urls = [];
    for (const [i, blob] of blobs.entries()){
      const ruta = `${id}/${Date.now()}-${i}.jpg`;
      ok(await sb.storage.from('cm-fotos').upload(ruta, blob, { contentType: 'image/jpeg', cacheControl: '31536000' }));
      urls.push(sb.storage.from('cm-fotos').getPublicUrl(ruta).data.publicUrl);
    }
    return urls;
  };
  const aplanarT = t => ({...t, profesional: t.profesional ? {...t.profesional, nombre: t.profesional.perfil?.nombre, whatsapp: t.profesional.perfil?.whatsapp, barrio_id: t.profesional.perfil?.barrio_id} : null});
  const uid = async () => (await sb.auth.getUser()).data.user?.id;
  return {
    demo: false,
    async sesion(){ const { data } = await sb.auth.getSession(); return data.session ? await this.perfil() : null; },
    async google(){ ok(await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })); },
    async recuperar(email){ ok(await sb.auth.resetPasswordForEmail(email, { redirectTo: location.origin + location.pathname })); },
    async usuarioSinPerfil(){
      const u = (await sb.auth.getUser()).data.user; if (!u) return null;
      const p = ok(await T('profiles').select('id').eq('id', u.id).maybeSingle());
      return p ? null : { email: u.email, nombre: u.user_metadata?.full_name || u.user_metadata?.name || u.user_metadata?.nombre || '', avatar_url: u.user_metadata?.avatar_url || null, meta: u.user_metadata || {} };
    },
    async registrarPerfil(d){ return ok(await sb.rpc('cm_registrar_perfil', { d })); },
    async borrarDemo(){ return ok(await sb.rpc('cm_borrar_demo')); },
    async registrar(d){
      await fn('registro', { email: d.email, password: d.password, nombre: d.nombre });
      ok(await sb.auth.signInWithPassword({ email: d.email, password: d.password }));
      return { perfil: await this.registrarPerfil({ nombre: d.nombre, barrio_id: d.barrio_id, lote: d.lote, whatsapp: d.whatsapp, tipo: d.tipo, terminos_version: CONFIG.TERMINOS_VERSION }) };
    },
    async huellaActivar(){
      const { startRegistration } = await import('https://cdn.jsdelivr.net/npm/@simplewebauthn/browser@13/+esm');
      const o = await fn('huella_alta_opciones');
      const response = await startRegistration({ optionsJSON: o.options });
      await fn('huella_alta_verificar', { challenge_id: o.challenge_id, response, dispositivo: navigator.userAgent.slice(0, 80) });
    },
    async huellaEntrar(){
      const { startAuthentication } = await import('https://cdn.jsdelivr.net/npm/@simplewebauthn/browser@13/+esm');
      const o = await fn('huella_ingreso_opciones');
      const response = await startAuthentication({ optionsJSON: o.options });
      const r = await fn('huella_ingreso_verificar', { challenge_id: o.challenge_id, response });
      ok(await sb.auth.verifyOtp({ token_hash: r.token_hash, type: 'magiclink' }));
      return await this.perfil();
    },
    async _viejoRegistrar(d){
      const r = ok(await sb.auth.signUp({ email: d.email, password: d.password, options: { data: { nombre: d.nombre, barrio_id: String(d.barrio_id), lote: d.lote, whatsapp: d.whatsapp, tipo: d.tipo, terminos_version: CONFIG.TERMINOS_VERSION }, emailRedirectTo: location.origin + location.pathname } }));
      return { perfil: r.session ? await this.perfil() : null, confirmar: !r.session };
    },
    async entrar(email, password){ ok(await sb.auth.signInWithPassword({ email, password })); return await this.perfil(); },
    async salir(){ await sb.auth.signOut(); },
    async perfil(){
      const id = await uid(); if (!id) return null;
      const p = ok(await T('profiles').select('*').eq('id', id).maybeSingle());
      if (p) return p;
      const n = await this.usuarioSinPerfil();
      if (n?.meta?.barrio_id && n.meta.terminos_version) return await this.registrarPerfil({ ...n.meta, avatar_url: n.avatar_url });
      return null;
    },
    async guardarPerfil(c){ const id = await uid(); return ok(await T('profiles').update(c).eq('id', id).select().single()); },
    async barrios(){ return ok(await T('barrios').select('*').eq('activo', true).order('zona').order('nombre')); },
    async productos(){ return ok(await T('productos').select(SEL_PROD).eq('estado', 'activo').order('created_at', {ascending:false}).limit(600)); },
    async ratingsMarket(){ const r = ok(await sb.rpc('cm_ratings_vendedores')) || []; return Object.fromEntries(r.map(x => [x.vendedor_id, {promedio: Number(x.promedio), cantidad: x.cantidad}])); },
    async resenasMarket(vid){ return (ok(await sb.rpc('cm_resenas_vendedor', { vid })) || []).map(x => ({...x, autor: x.comprador})); },
    async misProductos(){ return ok(await T('productos').select(SEL_PROD).eq('vendedor_id', await uid()).order('created_at', {ascending:false})); },
    async todosProductos(){ return ok(await T('productos').select(SEL_PROD).order('created_at', {ascending:false}).limit(1000)); },
    async crearProducto(d, archivos = []){
      const id = await uid();
      const fotos = archivos.length ? await subirFotos(archivos) : [];
      ok(await T('productos').insert({ ...d, vendedor_id: id, foto_url: fotos[0] || null, fotos }));
    },
    async editarProducto(id, c){ ok(await T('productos').update(c).eq('id', id)); },
    async borrarProducto(id){ ok(await T('productos').delete().eq('id', id)); },
    async crearPedido(p, d){ const r = ok(await T('pedidos').insert({ producto_id: p.id, cantidad: d.cantidad, nota: d.nota, fecha_turno: d.fecha_turno, comprador_id: await uid(), vendedor_id: p.vendedor_id }).select(SEL_PED).single()); sb.rpc('cm_contar', { pid: p.id, tipo: 'contacto' }); return r; },
    async pedidosVendedor(){ return ok(await T('pedidos').select(SEL_PED).eq('vendedor_id', await uid()).order('created_at', {ascending:false})); },
    async pedidosComprador(){ return ok(await T('pedidos').select(SEL_PED).eq('comprador_id', await uid()).order('created_at', {ascending:false})); },
    async cambiarEstado(id, estado){ ok(await T('pedidos').update({ estado }).eq('id', id)); },
    async calificarPedido(id, n, txt){ ok(await T('pedidos').update({ calificacion: n, resena: txt }).eq('id', id)); },
    async contacto(id){ return ok(await T('profiles').select('whatsapp').eq('id', id).single())?.whatsapp; },
    async profesionales(){ return (ok(await T('profesionales').select(`${PRO_COLS}, perfil:cm_profiles!cm_profesionales_id_fkey(nombre,barrio_id,premium_hasta)`).eq('activo', true)) || []).map(p => ({...p, nombre: p.perfil?.nombre, barrio_id: p.perfil?.barrio_id, premium_hasta: p.perfil?.premium_hasta})); },
    async contar(pid, tipo){ await sb.rpc('cm_contar', { pid, tipo }); },
    async contarPro(pid){ await sb.rpc('cm_contar_pro', { pid }); },
    async renovar(pid){ ok(await sb.rpc('cm_renovar', { pid })); },
    async subir(pid){ ok(await sb.rpc('cm_subir', { pid })); },
    async destacarMio(pid, on){ ok(await T('productos').update({ destacado_hasta: on ? new Date(Date.now() + 864e5).toISOString() : null }).eq('id', pid)); },
    async pedirPremium(){ ok(await sb.rpc('cm_pedir_premium')); },
    async miSolicitudPremium(){ const id = await uid(); return id ? ok(await T('solicitudes_premium').select('*').eq('user_id', id).eq('estado', 'pendiente').maybeSingle()) : null; },
    async solicitudesPremium(){ return ok(await T('solicitudes_premium').select('*, perfil:cm_profiles!cm_solicitudes_premium_user_id_fkey(id,nombre,whatsapp,barrio_id,premium_hasta)').eq('estado', 'pendiente').order('created_at')) || []; },
    async activarPremium(uidp, dias){ return ok(await sb.rpc('cm_activar_premium', { uid: uidp, dias })); },
    async descartarSolicitud(sid){ ok(await sb.rpc('cm_descartar_solicitud', { sid })); },
    async subirFotosPro(archivos){ return archivos.length ? await subirFotos(archivos) : []; },
    async statsProfesionales(){ const r = ok(await sb.rpc('cm_stats_profesionales')) || []; return Object.fromEntries(r.map(x => [x.profesional_id, {trabajos: x.trabajos, promedio: Number(x.promedio || 0), cantidad: x.calificaciones, barrios: x.barrios || {}, deuda: Number(x.deuda || 0), pausado: x.pausado, pedidos: x.pedidos || 0, esperando: x.esperando || 0}])); },
    async config(){ return ok(await T('config').select('comision_pct,primer_gratis,dias_gracia,dias_confirmacion').eq('id', 1).maybeSingle()) || {}; },
    async guardarConfig(c){ ok(await T('config').update(c).eq('id', 1)); },
    async guardarPush(sub){ ok(await sb.rpc('cm_guardar_push', { sub })); },
    async borrarPush(ep){ await sb.rpc('cm_borrar_push', { ep }); },
    async resenasPro(pid){ return ok(await sb.rpc('cm_resenas_profesional', { pid })) || []; },
    async miProfesional(){ const id = await uid(); if (!id) return null; const r = ok(await T('profesionales').select(PRO_COLS).eq('id', id).maybeSingle()); if (!r) return null; const priv = ok(await sb.rpc('cm_mi_ficha_profesional')) || []; return {...r, ...(priv[0] || {})}; },
    async guardarProfesional(d){ const id = await uid(); ok(await T('profesionales').upsert({ ...d, id })); },
    async crearSolicitud(d){ const grupo = Date.now(); ok(await T('trabajos').insert(d.profesional_ids.map(pid => ({ grupo, profesional_id: pid, rubro: d.rubro, descripcion: d.descripcion, fecha_deseada: d.fecha_deseada, franja: d.franja })))); },
    async trabajosCliente(){ return (ok(await T('trabajos').select(SEL_TRAB).eq('cliente_id', await uid()).order('created_at', {ascending:false})) || []).map(aplanarT); },
    async trabajosProfesional(){ return (ok(await T('trabajos').select(SEL_TRAB).eq('profesional_id', await uid()).order('created_at', {ascending:false})) || []).map(aplanarT); },
    async todosTrabajos(){ return (ok(await T('trabajos').select(SEL_TRAB).order('created_at', {ascending:false}).limit(2000)) || []).map(aplanarT); },
    async presupuestar(id, monto, mensaje){ ok(await T('trabajos').update({ monto, mensaje, estado: 'presupuestado' }).eq('id', id)); },
    async estadoTrabajo(id, estado){ ok(await T('trabajos').update({ estado }).eq('id', id)); },
    async terminarTrabajo(id, monto_final){ ok(await T('trabajos').update({ estado: 'terminado', monto_final }).eq('id', id)); },
    async confirmarTrabajo(id, d){ return ok(await T('trabajos').update({ estado: 'confirmado', pago: d.pago, monto_final: d.monto_final, calificacion: d.calificacion, resena: d.resena || '' }).eq('id', id).select().single()); },
    async registrarTrabajo(pid, d){ ok(await sb.rpc('cm_registrar_trabajo', { pid, descripcion: d.descripcion || '', monto: d.monto_final, pago: d.pago, calificacion: d.calificacion, resena: d.resena || '' })); },
    async disputar(id, motivo){ ok(await T('trabajos').update({ disputa: true, disputa_motivo: motivo }).eq('id', id)); },
    async resolverDisputa(id, anular){ ok(await T('trabajos').update(anular ? { estado: 'anulado', comision: 0 } : { disputa: false }).eq('id', id)); },
    async calificarTrabajo(id, n, txt){ ok(await T('trabajos').update({ calificacion: n, resena: txt }).eq('id', id)); },
    async fichaGuardia(id){ const r = ok(await sb.rpc('cm_ficha_guardia', { tid: id })) || []; if (!r[0]) throw new Error('La ficha está disponible cuando aceptás el presupuesto'); return r[0]; },

    async perfiles(){ return ok(await T('profiles').select('*').order('created_at', {ascending:false})); },
    async todosProfesionales(){ return (ok(await T('profesionales').select(`${PRO_COLS}, perfil:cm_profiles!cm_profesionales_id_fkey(nombre,whatsapp)`)) || []).map(p => ({...p, nombre: p.perfil?.nombre, whatsapp: p.perfil?.whatsapp})); },
    async verificarPro(id, v){ ok(await T('profesionales').update({ verificado: v }).eq('id', id)); },
    async comisionesPagadas(pid){ ok(await T('trabajos').update({ comision_pagada: true }).eq('profesional_id', pid).eq('estado', 'confirmado').eq('comision_pagada', false).eq('disputa', false)); },
    onAuth(cb){ sb.auth.onAuthStateChange((_e, s) => cb(s)); },
  };
}

// =====================================================================
//  ESTADO
// =====================================================================
const S = { api:null, perfil:null, miPro:null, barrios:[], productos:[], pros:[], stats:{}, ratings:{},
  vista:'market', tab:'resumen', adminTab:'comisiones',
  f:{ q:'', zona:'', barrio:'', modo:'', cat:'', orden:'destacados' },
  bh:{ rubro:'', q:'', barrio:'' }, cache:{} };

const logoSVG = (s = 32, c = '#fff', a = '#F4B740') => `<svg width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true"><path d="M4 15 16 5l12 10" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 13.5V27h18V13.5" fill="none" stroke="${c}" stroke-width="2.6" stroke-linejoin="round"/><path d="M12 18h8l-1 6h-6z" fill="${a}"/><path d="M13.5 18v-1.5a2.5 2.5 0 0 1 5 0V18" fill="none" stroke="${a}" stroke-width="1.8"/></svg>`;
const bhSVG = (s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#173A2A"/><path d="m5.5 10.4 3 3 6-6.4" fill="none" stroke="#F4B740" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const barrioNombre = id => S.barrios.find(b => b.id === Number(id))?.nombre || '';
const zonas = () => [...new Set(S.barrios.map(b => b.zona))];
const stat = pid => S.stats[pid] || {trabajos:0, promedio:0, cantidad:0, barrios:{}, deuda:0, pausado:false, pedidos:0, esperando:0};
const miBarrio = () => S.perfil?.barrio_id || Number(S.bh.barrio) || null;
const casasEnBarrio = (pid, bid) => bid ? (stat(pid).barrios[bid] || 0) : 0;

async function recargarDatos(){
  S.config = await S.api.config().catch(() => ({}));
  [S.productos, S.pros, S.stats, S.ratings] = await Promise.all([S.api.productos(), S.api.profesionales(), S.api.statsProfesionales(), S.api.ratingsMarket()]);
  S.miPro = S.perfil ? await S.api.miProfesional() : null;
}

// =====================================================================
//  PANTALLAS
// =====================================================================
function render(){
  const v = S.vista;
  $('#app').innerHTML = `
    ${S.api.demo ? `<div class="demo-bar">Modo prueba: datos de ejemplo, no se cobra nada. <button data-a="reiniciar">Reiniciar datos</button></div>` : ''}
    <header class="top"><div class="wrap">
      <button class="logo" data-a="ir" data-v="market">${logoSVG()}<span>${NOMBRE}<small>Barrios de zona norte</small></span></button>
      <div class="spacer"></div>
      <div class="seccion-nav">
        <button class="${v==='market'?'on':''}" data-a="ir" data-v="market">Market</button>
        <button class="${v==='bienhecho'?'on':''}" data-a="ir" data-v="bienhecho">Bien Hecho</button>
      </div>
      <button class="navlink prem-nav" data-a="premium">${yoPremium() ? '★ Premium' : '★ Hacete Premium'}</button>
      ${S.perfil ? `<button class="navlink ${v==='panel'?'on':''}" data-a="ir" data-v="panel">Mi cuenta</button>` : ''}
      ${S.perfil?.is_admin ? `<button class="navlink ${v==='admin'?'on':''}" data-a="ir" data-v="admin">Admin</button>` : ''}
      ${S.perfil ? `<button class="btn sm desk" data-a="publicar">+ Publicar</button>` : `<button class="btn sm" data-a="login">Ingresar</button>`}
    </div></header>
    <main id="main"></main>
    <footer class="foot"><div class="wrap g">
      <div><b style="color:#fff">${NOMBRE}</b> · El mercado y los profesionales de tu barrio · Tigre, Pilar y Escobar</div>
      <div style="display:flex;gap:16px;flex-wrap:wrap"><button data-a="sumarme-pro">Soy profesional</button><button data-a="premium">Premium</button><button data-a="como-funciona">Cómo funciona</button><button data-a="terminos">Términos y condiciones</button><button data-a="privacidad">Privacidad</button>${S.api.demo ? '<button data-a="reiniciar">Reiniciar datos de prueba</button>' : ''}</div>
    </div></footer>
    <nav class="bottom">
      <button class="${v==='market'?'on':''}" data-a="ir" data-v="market"><span class="ic">⌂</span>Market</button>
      <button class="${v==='bienhecho'?'on':''}" data-a="ir" data-v="bienhecho"><span class="ic">✓</span>Bien Hecho</button>
      <button class="pub" data-a="publicar"><span class="ic">+</span>Publicar</button>
      ${S.perfil?.is_admin ? `<button class="${v==='admin'?'on':''}" data-a="ir" data-v="admin"><span class="ic">◎</span>Admin</button>` : ''}
      <button class="${v==='panel'?'on':''}" data-a="${S.perfil ? 'ir' : 'login'}" data-v="panel"><span class="ic">☺</span>${S.perfil ? 'Mi cuenta' : 'Ingresar'}</button>
    </nav>`;
  ({market: renderMarket, bienhecho: renderBienHecho, panel: renderPanel, admin: renderAdmin})[v]();
}

// ---------- Market ----------
function filtrarMarket(){
  const {q, zona, barrio, modo, cat: c, orden} = S.f;
  const t = q.trim().toLowerCase();
  const l = S.productos.filter(p =>
    (!t || `${p.titulo} ${p.descripcion} ${cat(p.categoria).label}`.toLowerCase().includes(t)) &&
    (!zona || p.barrio?.zona === zona) && (!barrio || p.barrio_id === Number(barrio)) &&
    (!modo || p.tipo_item === modo) && (!c || p.categoria === c));
  const porFecha = (a, b) => new Date(b.created_at) - new Date(a.created_at);
  if (orden === 'menor') return l.sort((a, b) => a.precio - b.precio);
  if (orden === 'mayor') return l.sort((a, b) => b.precio - a.precio);
  if (orden === 'nuevos') return l.sort(porFecha);
  const subido = (a, b) => new Date(b.subido_at || b.created_at) - new Date(a.subido_at || a.created_at);
  return l.sort((a, b) => (esDestacado(b) - esDestacado(a)) || (esPremium(b.vendedor) - esPremium(a.vendedor)) || subido(a, b));
}
function tarjeta(p){
  const r = S.ratings[p.vendedor_id];
  return `<button class="card" data-a="ver" data-id="${p.id}">
    <div class="foto">${imgProd(p)}
      ${esDestacado(p) ? '<span class="badge">Destacado</span>' : ''}
      ${p.tipo_item === 'servicio' ? '<span class="badge srv">Servicio</span>' : ''}
    </div>
    <div class="info">
      <span class="precio">${precioTxt(p)}</span>
      <span class="titulo">${esc(p.titulo)}</span>
      <span class="meta">${esc(p.barrio?.nombre || '')}${r ? ` · <span class="stars">★</span> ${r.promedio.toFixed(1)}` : ''}${esPremium(p.vendedor) ? ' · <span class="prem-txt">★ Premium</span>' : ''}</span>
    </div>
  </button>`;
}
function prosOrdenados(lista, bid){
  // Baja en el ranking quien recibe muchos pedidos pero casi no registra trabajos (posible arreglo por fuera)
  const flojo = p => { const s = stat(p.id); return s.pedidos >= 5 && s.trabajos / s.pedidos < 0.2 ? 1 : 0; };
  return lista.filter(p => !stat(p.id).pausado).sort((a, b) =>
    (esPremium(b) - esPremium(a)) || (flojo(a) - flojo(b)) || (casasEnBarrio(b.id, bid) - casasEnBarrio(a.id, bid)) || (stat(b.id).trabajos - stat(a.id).trabajos) || (stat(b.id).promedio - stat(a.id).promedio));
}
function bannerBienHecho(){
  const bid = miBarrio();
  const top = prosOrdenados(S.pros, bid).slice(0, 8);
  return `<div class="banner-bh">
    <div><span class="bh-logo">${bhSVG()} Bien Hecho</span><h3>¿Necesitás un electricista, plomero o piletero?</h3>
    <p>Profesionales recomendados por tus vecinos, con trabajos verificados. Pedí hasta 3 presupuestos gratis.</p></div>
    <div class="tira">${top.map(p => `<button class="mini-pro" data-a="ver-pro" data-id="${p.id}"><span class="ft">${imgPro(p)}</span><span><b style="display:block;font-size:14px">${esc(p.nombre)}</b><span class="meta">${rubro(p.rubro).label} · <span class="stars">★</span> ${stat(p.id).promedio.toFixed(1)}</span></span></button>`).join('')}</div>
    <button class="btn" data-a="ir" data-v="bienhecho">Ver profesionales</button>
  </div>`;
}
function renderMarket(){
  const f = S.f;
  const barriosZona = S.barrios.filter(b => !f.zona || b.zona === f.zona);
  const cats = CATEGORIAS.filter(c => !f.modo || c.para === f.modo);
  $('#main').innerHTML = `
    <section class="hero" style="--hero-img:url('${HERO}')"><div class="wrap">
      <h1>El mercado de tu barrio.</h1>
      <p>Comprá, vendé y descubrí lo que ofrecen tus vecinos en Tigre, Pilar y Escobar. Publicar es gratis.</p>
      <form class="buscador" data-f="buscar">
        <input name="q" placeholder="Tortas, bicis, clases de tenis…" value="${esc(f.q)}" aria-label="Buscar">
        <select name="zona" aria-label="Zona"><option value="">Todas las zonas</option>${zonas().map(z => `<option ${f.zona===z?'selected':''}>${esc(z)}</option>`).join('')}</select>
        <select name="barrio" aria-label="Barrio"><option value="">Todos los barrios</option>${barriosZona.map(b => `<option value="${b.id}" ${Number(f.barrio)===b.id?'selected':''}>${esc(b.nombre)}</option>`).join('')}</select>
        <button class="btn">Buscar</button>
      </form>
      <div class="stats"><div><b>${S.productos.length}</b>publicaciones</div><div><b>${S.pros.length}</b>profesionales</div><div><b>${S.barrios.length}</b>barrios</div></div>
    </div></section>
    <div class="wrap" id="resultados">
      <div class="modo">
        <button class="${f.modo==='producto'?'on':''}" data-a="modo" data-m="producto"><span class="ico">🛍</span><div>Productos<span>Comida, ropa, hogar, usados</span></div></button>
        <button class="${f.modo==='servicio'?'on':''}" data-a="modo" data-m="servicio"><span class="ico">🗓</span><div>Servicios<span>Clases, belleza, mascotas</span></div></button>
      </div>
      <div class="cats">
        <button class="chip ${!f.cat?'on':''}" data-a="cat" data-c="">Todo</button>
        ${cats.map(c => `<button class="chip ${f.cat===c.id?'on':''}" data-a="cat" data-c="${c.id}">${c.icon} ${c.label}</button>`).join('')}
      </div>
      <div class="filtros2">
        <select class="orden" data-a-change="orden" aria-label="Ordenar">
          ${[['destacados','Destacados primero'],['nuevos','Más nuevos'],['menor','Menor precio'],['mayor','Mayor precio']].map(([k,l]) => `<option value="${k}" ${f.orden===k?'selected':''}>${l}</option>`).join('')}
        </select>
        <span id="conteo"></span>
      </div>
      <div id="grilla"></div>
      ${bannerBienHecho()}
    </div>
    <section class="banda"><div class="wrap">
      <h2>Cómo funciona</h2>
      <div class="pasos">
        <div class="paso"><span class="n">1</span><div><b>Publicá gratis</b><p>Productos, usados o servicios, con foto y precio.</p></div></div>
        <div class="paso"><span class="n">2</span><div><b>Reservá</b><p>El vendedor recibe tu pedido en su panel.</p></div></div>
        <div class="paso"><span class="n">3</span><div><b>Coordiná por WhatsApp</b><p>Lo ves, lo pagás y lo retirás en el lote.</p></div></div>
        <div class="paso"><span class="n">4</span><div><b>Calificá</b><p>Las opiniones ayudan a otros vecinos a elegir.</p></div></div>
      </div>
    </div></section>`;
  pintarGrilla();
}
function pintarGrilla(){
  const lista = filtrarMarket();
  $('#conteo').textContent = `${lista.length} ${lista.length === 1 ? 'resultado' : 'resultados'}`;
  $('#grilla').innerHTML = lista.length ? `<div class="grid">${lista.map(tarjeta).join('')}</div>`
    : `<div class="vacio"><div class="big">🌿</div><p>No hay publicaciones con esos filtros todavía.</p><button class="btn" data-a="publicar">Publicar algo</button></div>`;
}

// ---------- Bien Hecho ----------
function tarjetaPro(p, bid){
  const s = stat(p.id), casas = casasEnBarrio(p.id, bid);
  return `<button class="pro" data-a="ver-pro" data-id="${p.id}">
    <div class="ft">${imgPro(p)}</div>
    <div class="dt">
      <span class="nm">${esc(p.nombre)} ${p.verificado ? `<span class="ver">✓ Verificado</span>` : ''}${esPremium(p) ? ' ' + selloPremium('Destacado') : ''}</span>
      <span class="meta">${rubro(p.rubro).icon} ${esc(p.titulo || rubro(p.rubro).label)}</span>
      <span class="meta">${s.cantidad ? `<span class="stars">${estrellas(s.promedio)}</span> ${s.promedio.toFixed(1)} · ` : ''}${s.trabajos} ${s.trabajos === 1 ? 'trabajo hecho' : 'trabajos hechos'}</span>
      ${casas ? `<span class="confianza">Trabajó en ${casas} ${casas === 1 ? 'casa' : 'casas'} de ${esc(barrioNombre(bid))}</span>` : ''}
      <span class="meta">Desde ${pesos(p.precio_desde)}</span>
    </div>
  </button>`;
}
function renderBienHecho(){
  const f = S.bh;
  const bid = miBarrio();
  const t = f.q.trim().toLowerCase();
  const lista = prosOrdenados(S.pros, bid).filter(p =>
    (!f.rubro || p.rubro === f.rubro) && (!bid || (p.zonas || []).includes(bid)) &&
    (!t || `${p.nombre} ${p.titulo} ${p.descripcion} ${rubro(p.rubro).label}`.toLowerCase().includes(t)));
  $('#main').innerHTML = `
    <section class="hero bh"><div class="wrap">
      <span class="bh-logo">${bhSVG()} Bien Hecho</span>
      <h1>Profesionales recomendados por tus vecinos.</h1>
      <p>Electricistas, plomeros, pileteros y más, con trabajos verificados en tu barrio. Pedí hasta 3 presupuestos gratis y compará.</p>
      <form class="buscador" data-f="buscar-bh">
        <input name="q" placeholder="¿Qué necesitás arreglar?" value="${esc(f.q)}" aria-label="Buscar profesional">
        ${S.perfil ? '' : `<select name="barrio" aria-label="Tu barrio"><option value="">Elegí tu barrio</option>${S.barrios.map(b => `<option value="${b.id}" ${Number(f.barrio)===b.id?'selected':''}>${esc(b.nombre)}</option>`).join('')}</select>`}
        <button class="btn">Buscar</button>
      </form>
    </div></section>
    <div class="wrap" id="resultados">
      <div class="rubros">
        <button class="rubro ${!f.rubro?'on':''}" data-a="rubro" data-r=""><span class="e">✨</span>Todos</button>
        ${RUBROS.map(r => `<button class="rubro ${f.rubro===r.id?'on':''}" data-a="rubro" data-r="${r.id}"><span class="e">${r.icon}</span>${r.label}</button>`).join('')}
      </div>
      <div class="filtros2"><span>${lista.length} ${lista.length === 1 ? 'profesional' : 'profesionales'}${bid ? ` que trabajan en ${esc(barrioNombre(bid))}` : ''}</span></div>
      ${lista.length ? `<div class="pros">${lista.map(p => tarjetaPro(p, bid)).join('')}</div>`
        : `<div class="vacio"><div class="big">🔧</div><p>Todavía no hay profesionales de ese rubro en tu zona.</p><button class="btn sec" data-a="sumarme-pro">¿Sos profesional? Sumate</button></div>`}
    </div>
    <section class="banda"><div class="wrap">
      <h2>Cómo funciona Bien Hecho</h2>
      <div class="pasos">
        <div class="paso"><span class="n">1</span><div><b>Pedí presupuestos</b><p>Contá qué necesitás y recibí hasta 3 presupuestos.</p></div></div>
        <div class="paso"><span class="n">2</span><div><b>Compará y elegí</b><p>Precio, opiniones y trabajos hechos en tu barrio.</p></div></div>
        <div class="paso"><span class="n">3</span><div><b>Ficha para la guardia</b><p>Nombre, DNI y patente listos para autorizar el ingreso.</p></div></div>
        <div class="paso"><span class="n">4</span><div><b>Confirmá y calificá</b><p>Cuando termina, confirmás el trabajo y lo calificás. Así tus vecinos saben a quién llamar.</p></div></div>
      </div>
    </div></section>
    <section class="emp"><div class="wrap g">
      <div>
        <h2>¿Sos profesional? Conseguí clientes en los barrios.</h2>
        <p>Sumarte es gratis. Recibís pedidos de presupuesto de vecinos de los barrios donde trabajás.</p>
        <ul><li>Tu perfil con opiniones y trabajos verificados</li><li>Presupuestos y agenda desde el celular</li><li>Cada trabajo confirmado te trae el próximo</li><li><b>Premium:</b> mitad de comisión, primero en tu rubro y en la portada (${CONFIG.PREMIUM_PRECIO}/mes)</li></ul>
        <button class="btn" data-a="sumarme-pro">Sumarme como profesional</button>
      </div>
      <div class="pcard"><b>${cfg().primer_gratis ? '1.er trabajo gratis' : `${pct()}% por trabajo`}</b><span>${cfg().primer_gratis ? `Después, el ${pct()}% de cada trabajo confirmado por el cliente.` : 'Solo pagás cuando el cliente confirma el trabajo.'}</span>
        <table class="tramos"><tr><td>Pedir presupuestos y cotizar</td><td style="color:#fff">Gratis</td></tr><tr><td>Trabajo confirmado</td><td style="color:#fff">${pct()}%</td></tr><tr><td>Con Premium</td><td style="color:#fff">${Number(cfg().comision_pct / 2).toLocaleString('es-AR')}%</td></tr></table>
        <span style="margin-top:8px">Al pagar la comisión, la calificación de tu cliente se publica en tu perfil y sumás posiciones en tu rubro.</span>
      </div>
    </div></section>`;
}

async function verPro(id){
  const p = S.pros.find(x => x.id === id); if (!p) return;
  const s = stat(p.id), bid = miBarrio(), casas = casasEnBarrio(p.id, bid);
  const propio = S.perfil?.id === p.id;
  const manana = new Date(Date.now() + 864e5);
  const otros = prosOrdenados(S.pros.filter(x => x.id !== p.id && x.rubro === p.rubro && (!bid || (x.zonas || []).includes(bid))), bid).slice(0, 2);
  abrirModal(`
    <div class="det-foto">${galeriaPro(p)}</div>
    <div class="cuerpo">
      <div class="meta">${rubro(p.rubro).icon} ${rubro(p.rubro).label} · Bien Hecho</div>
      <h3>${esc(p.nombre)} ${p.verificado ? '<span class="ver">✓ Verificado</span>' : ''}${esPremium(p) ? ' ' + selloPremium('Destacado') : ''}</h3>
      <div class="meta" style="font-size:15px">${esc(p.titulo || '')}</div>
      <div class="kpis" style="margin:14px 0">
        <div class="kpi"><div class="v">${s.cantidad ? s.promedio.toFixed(1) + ' ★' : '-'}</div><div class="l">${s.cantidad} opiniones</div></div>
        <div class="kpi"><div class="v">${s.trabajos}</div><div class="l">trabajos confirmados</div></div>
        ${bid ? `<div class="kpi"><div class="v">${casas}</div><div class="l">casas en ${esc(barrioNombre(bid))}</div></div>` : ''}
      </div>
      <p style="line-height:1.55">${esc(p.descripcion || '')}</p>
      <p class="meta">Trabaja en: ${(p.zonas || []).map(barrioNombre).filter(Boolean).join(', ')} · Desde ${pesos(p.precio_desde)}</p>
      <div class="resenas" id="resenas"></div>
      ${propio ? '<p class="nota">Este es tu perfil.</p>' : `
      <div class="plan-box" style="margin:6px 0 14px"><div><b>¿Ya trabajó en tu casa?</b><span>Registrá el trabajo y calificalo: ayudás a tus vecinos a elegir.</span></div><button class="btn sm sec" data-a="registrar-t" data-id="${p.id}">Registrar y calificar</button></div>
      <h3 style="font-size:20px;margin-top:8px">Pedir presupuesto</h3>
      <form class="form" data-f="solicitud" data-id="${p.id}">
        <label>¿Qué necesitás?<textarea name="descripcion" rows="3" required maxlength="500" placeholder="Ej: se corta la luz cuando prendo el aire y el horno a la vez"></textarea></label>
        <div class="fila">
          <label>Día preferido<input type="date" name="fecha" min="${ymd(manana)}" value="${ymd(manana)}" required></label>
          <label>Horario<select name="franja"><option value="mañana">Mañana</option><option value="tarde">Tarde</option><option value="cualquiera">Cualquiera</option></select></label>
        </div>
        ${otros.length ? `<label class="chk"><input type="checkbox" name="comparar" checked><span>Pedir también a ${otros.map(o => esc(nombreCorto(o.nombre))).join(' y ')} para comparar precios</span></label>` : ''}
        <button class="btn full">Pedir presupuesto gratis</button>
        <p class="nota">No pagás nada por pedir. Elegís el presupuesto que más te convenga.</p>
      </form>`}
    </div>`);
  S.cache.otrosPro = otros.map(o => o.id);
  if (!propio) S.api.contarPro(p.id).catch(() => {});
  try{
    const rs = await S.api.resenasPro(p.id);
    if (rs.length && $('#resenas')) $('#resenas').innerHTML = rs.map(x => `<div class="resena"><span class="stars">${estrellas(x.calificacion)}</span> <b>${esc(x.autor || '')}</b>${x.barrio_id ? ` · <span class="meta">${esc(barrioNombre(x.barrio_id))}</span>` : ''}<div>${esc(x.resena || '')}</div></div>`).join('');
  } catch {}
}

// ---------- Modales ----------
function abrirModal(html){
  $('#modal-root').innerHTML = `<div class="modal-bg" data-a="cerrar-fondo"><div class="modal" role="dialog" aria-modal="true"><button class="cerrar" data-a="cerrar" aria-label="Cerrar">✕</button>${html}</div></div>`;
}
const cerrarModal = () => { $('#modal-root').innerHTML = ''; };

async function verProducto(id){
  const p = S.productos.find(x => x.id === id) || S.cache.mios?.find(x => x.id === id);
  if (!p) return;
  const propio = S.perfil && p.vendedor_id === S.perfil.id;
  const srv = p.tipo_item === 'servicio';
  const r = S.ratings[p.vendedor_id];
  const manana = new Date(Date.now() + 864e5);
  abrirModal(`
    <div class="det-foto">${galeria(p)}</div>
    <div class="cuerpo">
      <div class="meta">${cat(p.categoria).icon} ${esc(cat(p.categoria).label)} · publicado el ${fecha(p.created_at)}</div>
      <h3>${esc(p.titulo)}</h3>
      <div class="precio" style="font-size:28px">${precioTxt(p)}</div>
      <p style="white-space:pre-line;line-height:1.55">${esc(p.descripcion || '')}</p>
      <div class="vend">
        <div class="avatar">${inicial(p.vendedor?.nombre)}</div>
        <div style="flex:1">
          <b>${esc(p.vendedor?.nombre || 'Vecino')}</b> ${esPremium(p.vendedor) ? selloPremium() : ''}
          <div class="meta">${p.vendedor?.tipo === 'emprendedor' ? 'Emprendedor' : 'Vecino'} · ${esc(p.barrio?.nombre || '')}</div>
          ${r ? `<div class="meta"><span class="stars">${estrellas(r.promedio)}</span> ${r.promedio.toFixed(1)} (${r.cantidad} ${r.cantidad === 1 ? 'venta calificada' : 'ventas calificadas'})</div>` : '<div class="meta">Todavía sin opiniones</div>'}
        </div>
      </div>
      <div class="resenas" id="resenas"></div>
      ${propio ? `<p class="nota">Esta es tu publicación.</p>` : `
      <form class="form" data-f="pedir" data-id="${p.id}">
        ${srv ? `<div class="fila">
          <label>Día<input type="date" name="dia" min="${ymd(manana)}" value="${ymd(manana)}" required></label>
          <label>Horario<select name="hora">${['09:00','10:00','11:00','12:00','14:00','15:00','16:00','17:00','18:00','19:00'].map(h => `<option>${h}</option>`).join('')}</select></label>
        </div>` : `<div class="fila">
          <label>Cantidad<input type="number" name="cantidad" min="1" max="99" value="1" required></label>
          <label>Total<input disabled value="${pesos(p.precio)}" id="total-ped"></label>
        </div>`}
        <label>Mensaje para ${esc(nombreCorto(p.vendedor?.nombre) || 'el vendedor')} <span class="ayuda">Opcional</span><textarea name="nota" rows="2" maxlength="300" placeholder="${srv ? 'Ej: somos dos personas' : 'Ej: lo paso a ver el sábado a la mañana'}"></textarea></label>
        <button class="btn full">${srv ? 'Pedir turno' : 'Reservar y coordinar'}</button>
        <p class="nota">Lo ves, lo pagás directo al vendedor y lo retirás. Comprar en el Market no tiene costo.</p>
      </form>`}
    </div>`);
  if (!propio) S.api.contar(p.id, 'vista').catch(() => {});
  const form = document.querySelector('[data-f="pedir"]');
  if (form?.cantidad) form.cantidad.addEventListener('input', e => { $('#total-ped').value = pesos(p.precio * (Number(e.target.value) || 1)); });
  try{
    const rs = await S.api.resenasMarket(p.vendedor_id);
    if (rs.length && $('#resenas')) $('#resenas').innerHTML = rs.map(x => `<div class="resena"><span class="stars">${estrellas(x.calificacion)}</span> <b>${esc(x.autor || '')}</b> · <span class="meta">${esc(x.titulo)}</span><div>${esc(x.resena || '')}</div></div>`).join('');
  } catch {}
}

async function pedir(form){
  if (!S.perfil){ abrirLogin('Para reservar, ingresá o creá tu cuenta (es gratis).'); return; }
  const p = S.productos.find(x => x.id === Number(form.dataset.id));
  const srv = p.tipo_item === 'servicio';
  const d = { cantidad: srv ? 1 : Math.max(1, Math.min(99, Number(form.cantidad.value) || 1)), nota: form.nota.value.trim(),
    fecha_turno: srv ? new Date(`${form.dia.value}T${form.hora.value}:00`).toISOString() : null };
  const btn = form.querySelector('button.btn'); btn.disabled = true;
  try{
    const o = await S.api.crearPedido(p, d);
    const tel = await S.api.contacto(p.vendedor_id);
    const msg = `¡Hola ${nombreCorto(p.vendedor?.nombre)}! Te ${srv ? 'pedí un turno' : 'reservé'} por ${NOMBRE}: ${o.cantidad} x ${p.titulo} (${pesos(o.precio * o.cantidad)}). ${o.nota || ''} Soy ${S.perfil.nombre}, ${barrioNombre(S.perfil.barrio_id)} lote ${S.perfil.lote}.`;
    const link = waLink(tel, msg);
    abrirModal(`<div class="cuerpo" style="text-align:center;padding-top:34px">
      <div style="font-size:52px">🤝</div>
      <h3>${srv ? '¡Turno pedido!' : '¡Reserva enviada!'}</h3>
      <p>${esc(p.vendedor?.nombre || 'El vendedor')} ya lo ve en su panel. Escribile para coordinar.</p>
      ${link ? `<p><a class="btn verde" href="${link}" target="_blank" rel="noopener">Abrir WhatsApp</a></p>` : ''}
      <button class="btn ghost" data-a="ir" data-v="panel" data-tab="compras">Ver mis compras</button>
    </div>`);
  } catch(e){ toast(e.message); btn.disabled = false; }
}

async function enviarSolicitud(form){
  if (!S.perfil){ abrirLogin('Para pedir presupuestos, ingresá o creá tu cuenta (es gratis).'); return; }
  const pid = form.dataset.id;
  const p = S.pros.find(x => x.id === pid);
  const ids = [pid, ...(form.comparar?.checked ? S.cache.otrosPro || [] : [])];
  const btn = form.querySelector('button.btn'); btn.disabled = true;
  try{
    await S.api.crearSolicitud({ rubro: p.rubro, profesional_ids: ids, descripcion: form.descripcion.value.trim(), fecha_deseada: form.fecha.value, franja: form.franja.value });
    abrirModal(`<div class="cuerpo" style="text-align:center;padding-top:34px">
      <div style="font-size:52px">📨</div>
      <h3>¡Pedido enviado a ${ids.length} ${ids.length === 1 ? 'profesional' : 'profesionales'}!</h3>
      <p>Te van a mandar su presupuesto. Los vas a ver juntos en "Mis pedidos" para comparar y elegir.</p>
      <button class="btn verde" data-a="ir" data-v="panel" data-tab="pedidos-bh">Ver mis pedidos</button>
    </div>`);
  } catch(e){ toast(e.message); btn.disabled = false; }
}

function checkout(titulo, detalle, total, onPagar, montoTxt){
  const m = montoTxt || pesos(total);
  abrirModal(`<div class="mp-head">Mercado Pago <span class="tag">Modo prueba</span></div>
    <div class="cuerpo" id="mp">
      <div class="total-box"><div><div class="meta">${esc(titulo)}</div><div class="meta">${esc(detalle)}</div></div><b>${m}</b></div>
      <form class="form" data-f="pagar">
        <label>Número de tarjeta<input name="tarjeta" value="4509 9535 6623 3704" inputmode="numeric" required></label>
        <div class="fila"><label>Vencimiento<input name="venc" value="11/30" required></label><label>Código<input name="cvv" value="123" inputmode="numeric" required></label></div>
        <label>Nombre del titular<input name="titular" value="APRO" required></label>
        ${montoTxt ? '' : `<label>Cuotas<select name="cuotas"><option>1 cuota de ${pesos(total)}</option><option>3 cuotas de ${pesos(total/3)}</option><option>6 cuotas de ${pesos(total/6)}</option></select></label>`}
        <button class="btn mp full">Pagar ${m}</button>
        <p class="nota">Tarjeta de prueba: no se cobra nada. Con Mercado Pago conectado, el pago se reparte solo entre el profesional y ${NOMBRE}.</p>
      </form>
    </div>`);
  S.cache.onPagar = onPagar;
}

async function verFicha(id){
  try{
    const f = await S.api.fichaGuardia(id);
    const t = S.cache.trabajosC?.find(x => x.id === id);
    const texto = `Autorización de ingreso · ${NOMBRE}\nProfesional: ${f.nombre}\nDNI: ${f.dni}\nRubro: ${rubro(f.rubro).label}\nVehículo: ${f.vehiculo || '-'}\nPatente: ${f.patente || '-'}\nDestino: ${barrioNombre(S.perfil.barrio_id)}, lote ${S.perfil.lote}${t?.fecha_deseada ? `\nDía: ${fechaLarga(t.fecha_deseada)} (${t.franja})` : ''}`;
    abrirModal(`<div class="cuerpo"><h3>Ficha para la guardia</h3>
      <p class="sub">Mandásela a la guardia o cargala en la app de tu barrio para autorizar el ingreso.</p>
      <div class="ficha"><div><b>Profesional</b> ${esc(f.nombre)}</div><div><b>DNI</b> ${esc(f.dni)}</div><div><b>Rubro</b> ${rubro(f.rubro).label}</div><div><b>Vehículo</b> ${esc(f.vehiculo || '-')}</div><div><b>Patente</b> ${esc(f.patente || '-')}</div><div><b>Destino</b> ${esc(barrioNombre(S.perfil.barrio_id))}, lote ${esc(S.perfil.lote)}</div>${t?.fecha_deseada ? `<div><b>Día</b> ${fechaLarga(t.fecha_deseada)} (${esc(t.franja)})</div>` : ''}</div>
      <div style="display:flex;gap:8px;margin-top:14px;flex-wrap:wrap">
        <a class="btn verde" href="${waCompartir(texto)}" target="_blank" rel="noopener">Enviar por WhatsApp</a>
        <button class="btn ghost" data-a="copiar" data-txt="${esc(texto)}">Copiar</button>
      </div></div>`);
  } catch(e){ toast(e.message); }
}

// ---------- Ingreso y registro ----------
function abrirLogin(aviso = '', modo = 'entrar', tipo = 'vecino'){
  const demoUsers = S.api.demo ? `<div class="sep">o probá con un usuario de ejemplo</div>
    <div class="demo-users">${S.api.demoUsuarios().map(u => `<button data-a="demo-user" data-id="${u.id}"><b>${esc(u.nombre)}</b><span>${u.is_admin ? 'Administrador: comisiones y profesionales' : u.id === 'u-lucas' ? 'Profesional de Bien Hecho: responde presupuestos' : u.tipo === 'emprendedor' ? 'Emprendedora del Market: recibe pedidos' : 'Vecino: compra y pide presupuestos'}</span></button>`).join('')}</div>` : '';
  const opcionesBarrio = zonas().map(z => `<optgroup label="${esc(z)}">${S.barrios.filter(b => b.zona === z).map(b => `<option value="${b.id}">${esc(b.nombre)}</option>`).join('')}</optgroup>`).join('');
  abrirModal(`<div class="cuerpo">
    <h3>${modo === 'entrar' ? `Ingresá a ${NOMBRE}` : 'Creá tu cuenta gratis'}</h3>
    ${aviso ? `<p class="sub">${esc(aviso)}</p>` : ''}
    <div id="msg-login"></div>
    ${S.api.demo || !huellaOk() ? '' : `<button type="button" class="btn-huella" data-a="huella-entrar"><span>👆</span><span>Ingresar con huella o Face ID</span></button>`}
    ${S.api.demo || !CONFIG.GOOGLE ? '' : `<button type="button" class="btn-google" data-a="google"><svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg><span>Continuar con Google</span></button>
      `}
    ${S.api.demo || (!CONFIG.GOOGLE && !huellaOk()) ? '' : '<div class="sep">o con tu email</div>'}
    ${modo === 'entrar' ? `
      <form class="form" data-f="entrar">
        <label>Email<input type="email" name="email" required autocomplete="email"></label>
        <label>Contraseña<input type="password" name="password" ${S.api.demo ? '' : 'required'} autocomplete="current-password"></label>
        <button class="btn full">Ingresar</button>
      </form>
      <p class="nota" style="text-align:center">¿No tenés cuenta? <a href="#" data-a="modo-registro">Registrate gratis</a></p>` : `
      <form class="form" data-f="registro">
        <div class="opciones">
          <button type="button" class="${tipo==='vecino'?'on':''}" data-a="tipo-reg" data-t="vecino"><b>Soy vecino</b><span>Compro, vendo y contrato.</span></button>
          <button type="button" class="${tipo==='emprendedor'?'on':''}" data-a="tipo-reg" data-t="emprendedor"><b>Tengo un emprendimiento</b><span>Vendo productos o servicios.</span></button>
        </div>
        <input type="hidden" name="tipo" value="${tipo}">
        <label>Nombre y apellido<input name="nombre" required maxlength="60" autocomplete="name"></label>
        <div class="fila">
          <label>Barrio<select name="barrio_id" required><option value="">Elegí</option>${opcionesBarrio}</select></label>
          <label>Lote<input name="lote" required maxlength="10"></label>
        </div>
        <label>WhatsApp <span class="ayuda">Para coordinar. Solo lo ven usuarios registrados.</span><input name="whatsapp" inputmode="tel" placeholder="11 5555 5555" required></label>
        <label>Email<input type="email" name="email" required autocomplete="email"></label>
        <label>Contraseña<input type="password" name="password" minlength="6" required autocomplete="new-password"></label>
        ${elegirPlan()}
        <label class="chk"><input type="checkbox" required><span>Acepto los <a href="#" data-a="terminos">términos y condiciones</a> y la <a href="#" data-a="privacidad">política de privacidad</a>.</span></label>
        <button class="btn full">Crear cuenta</button>
      </form>
      <p class="nota" style="text-align:center">¿Ya tenés cuenta? <a href="#" data-a="modo-entrar">Ingresá</a></p>`}
    ${demoUsers}
  </div>`);
}
// Elegir plan al registrarse
const elegirPlan = () => `<div class="planes-reg">
  <div style="font-size:14px;font-weight:600;margin-bottom:8px">Elegí tu plan</div>
  <label class="plan-op"><input type="radio" name="plan" value="gratis" checked><span><b>Gratis</b><small>Hasta ${CONFIG.LIMITE_GRATIS} publicaciones de ${CONFIG.DIAS_VIGENCIA} días, ${CONFIG.FOTOS_GRATIS} fotos cada una. Pedir presupuestos es siempre gratis.</small></span></label>
  <label class="plan-op prem"><input type="radio" name="plan" value="premium"><span><b>★ Premium · ${CONFIG.PREMIUM_PRECIO} por mes</b><small>Publicaciones ilimitadas y sin vencimiento, ${CONFIG.MAX_DESTACADAS} destacadas, estadísticas y, si sos profesional, mitad de comisión y primer lugar en tu rubro. <a href="#" data-a="premium-info">Ver todos los beneficios</a></small></span></label>
</div>`;
async function despuesDelPlan(plan){
  if (plan !== 'premium' || !S.perfil || yoPremium()) return;
  if (S.api.demo){ document.querySelector('[data-a="premium-pagar"]') || await abrirPremium(); return; }
  try { await S.api.pedirPremium(); } catch {}
  await abrirPremium();
}
const huellaOk = () => !!(window.PublicKeyCredential && window.isSecureContext);
const huellaClave = id => 'cm-huella-' + id;
async function despuesDeEntrar(p, plan){
  if (!p){ const n = await S.api.usuarioSinPerfil(); if (n) return abrirOnboarding(n); return; }
  S.perfil = p; S.cache = {}; S.miPro = await S.api.miProfesional(); cerrarModal(); toast(`¡Hola, ${nombreCorto(p.nombre)}!`); render();
  if (plan === 'premium' && !yoPremium()) return despuesDelPlan(plan);
  ofrecerHuella();
}
function ofrecerHuella(){
  if (S.api.demo || !huellaOk() || !S.perfil) return;
  try { if (localStorage.getItem(huellaClave(S.perfil.id))) return; } catch {}
  setTimeout(() => abrirModal(`<div class="cuerpo" style="text-align:center">
    <div style="font-size:52px;margin:6px 0">👆</div>
    <h3>Entrá más rápido la próxima vez</h3>
    <p class="sub">Activá el ingreso con tu huella o Face ID. Tu huella nunca sale del celular.</p>
    <div id="msg-login"></div>
    <button class="btn full" data-a="huella-activar">Activar ingreso con huella</button>
    <p class="nota"><a href="#" data-a="huella-despues">Ahora no</a></p>
  </div>`), 700);
}
// Primer ingreso (por ejemplo con Google): completar barrio, lote y WhatsApp y aceptar los términos
function abrirOnboarding(n, tipo = 'vecino'){
  const opcionesBarrio = zonas().map(z => `<optgroup label="${esc(z)}">${S.barrios.filter(b => b.zona === z).map(b => `<option value="${b.id}">${esc(b.nombre)}</option>`).join('')}</optgroup>`).join('');
  abrirModal(`<div class="cuerpo">
    <h3>¡Bienvenido a ${NOMBRE}!</h3>
    <p class="sub">Completá tus datos para empezar. Te lleva un minuto.</p>
    <div id="msg-login"></div>
    <form class="form" data-f="onboarding">
      <div class="opciones">
        <button type="button" class="${tipo==='vecino'?'on':''}" data-a="tipo-reg" data-t="vecino"><b>Soy vecino</b><span>Compro, vendo y contrato.</span></button>
        <button type="button" class="${tipo==='emprendedor'?'on':''}" data-a="tipo-reg" data-t="emprendedor"><b>Tengo un emprendimiento</b><span>Vendo productos o servicios.</span></button>
      </div>
      <input type="hidden" name="tipo" value="${tipo}">
      <input type="hidden" name="avatar_url" value="${esc(n.avatar_url || '')}">
      <label>Nombre y apellido<input name="nombre" required maxlength="60" autocomplete="name" value="${esc(n.nombre || '')}"></label>
      <div class="fila">
        <label>Barrio<select name="barrio_id" required><option value="">Elegí</option>${opcionesBarrio}</select></label>
        <label>Lote<input name="lote" required maxlength="10"></label>
      </div>
      <label>WhatsApp <span class="ayuda">Para coordinar. Solo lo ven usuarios registrados.</span><input name="whatsapp" inputmode="tel" placeholder="11 5555 5555" required></label>
      ${elegirPlan()}
      <label class="chk"><input type="checkbox" required><span>Acepto los <a href="#" data-a="terminos">términos y condiciones</a> y la <a href="#" data-a="privacidad">política de privacidad</a>.</span></label>
      <button class="btn full">Empezar</button>
    </form>
    <p class="nota" style="text-align:center"><a href="#" data-a="salir">Usar otra cuenta</a></p>
  </div>`);
}

// ---------- Publicar (Market) ----------
const maxFotos = () => yoPremium() ? CONFIG.FOTOS_PREMIUM : CONFIG.FOTOS_GRATIS;
const opcionesCat = (tipoItem, sel) => CATEGORIAS.filter(c => c.para === tipoItem).map(c => `<option value="${c.id}" ${sel===c.id?'selected':''}>${c.icon} ${c.label}</option>`).join('');
function abrirPublicar(prod = null){
  if (!S.perfil){ abrirLogin('Para publicar, ingresá o creá tu cuenta.'); return; }
  const tipoItem = prod?.tipo_item || 'producto';
  abrirModal(`<div class="cuerpo">
    <h3>${prod ? 'Editar publicación' : 'Publicá en el Market'}</h3>
    <p class="sub">Publicar y vender en el Market es gratis. ${prod ? '' : '¿Sos electricista, plomero u otro oficio? <a href="#" data-a="sumarme-pro">Sumate a Bien Hecho</a>.'}</p>
    <div id="msg-pub"></div>
    <form class="form" data-f="publicar" ${prod ? `data-id="${prod.id}"` : ''}>
      <div class="opciones">
        <button type="button" class="${tipoItem==='producto'?'on':''}" data-a="tipo-item" data-t="producto"><b>Producto</b><span>Algo que vendés</span></button>
        <button type="button" class="${tipoItem==='servicio'?'on':''}" data-a="tipo-item" data-t="servicio"><b>Servicio</b><span>Clases, belleza, mascotas</span></button>
      </div>
      <input type="hidden" name="tipo_item" value="${tipoItem}">
      ${prod || yoPremium() ? '' : `<div class="plan-nota" id="plan-nota">Plan gratis: hasta ${CONFIG.LIMITE_GRATIS} publicaciones activas, ${CONFIG.FOTOS_GRATIS} fotos y ${CONFIG.DIAS_VIGENCIA} días de duración. <a href="#" data-a="premium">Con Premium, sin límites →</a></div>`}
      ${prod ? '' : `<div class="fotos-sub" id="prev"><label class="add"><span>📷</span><b>Agregar fotos</b><small>Hasta ${maxFotos()}</small><input type="file" name="foto" accept="image/*" multiple hidden></label></div>
      <p class="nota" style="margin-top:-6px">La primera foto es la portada. Tocá una foto para sacarla.</p>`}
      <label>Título<input name="titulo" required minlength="3" maxlength="80" value="${esc(prod?.titulo || '')}" placeholder="Ej: Torta de chocolate para 12"></label>
      <div class="fila">
        <label>Precio ($)<input type="number" name="precio" min="0" step="1" required value="${prod?.precio ?? ''}"></label>
        <label id="lbl-unidad" ${tipoItem==='servicio'?'':'hidden'}>Se cobra<select name="unidad">${UNIDADES.map(u => `<option ${prod?.unidad===u?'selected':''}>${u}</option>`).join('')}</select></label>
      </div>
      <label>Categoría<select name="categoria" id="sel-cat">${opcionesCat(tipoItem, prod?.categoria)}</select></label>
      <label>Descripción<textarea name="descripcion" rows="4" maxlength="1000" placeholder="Estado, medidas, horarios, cómo se entrega…">${esc(prod?.descripcion || '')}</textarea></label>
      <p class="nota">Se publica en ${esc(barrioNombre(S.perfil.barrio_id) || 'tu barrio')}.</p>
      <button class="btn full">${prod ? 'Guardar cambios' : 'Publicar gratis'}</button>
    </form>
  </div>`);
  S.fotosNuevas = [];
  const input = document.querySelector('[name="foto"]');
  const pintar = () => {
    const prev = $('#prev'); prev.querySelectorAll('.mini').forEach(x => x.remove());
    S.fotosNuevas.forEach((f, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'mini' + (i ? '' : ' portada'); d.title = 'Sacar foto';
      d.innerHTML = `<img src="${URL.createObjectURL(f)}" alt="">${i ? '' : '<em>Portada</em>'}<span>✕</span>`;
      d.onclick = () => { S.fotosNuevas.splice(i, 1); pintar(); };
      prev.insertBefore(d, prev.querySelector('.add'));
    });
    prev.querySelector('.add').hidden = S.fotosNuevas.length >= maxFotos();
  };
  if (input) input.addEventListener('change', () => {
    const todas = [...S.fotosNuevas, ...input.files].filter(f => f.type.startsWith('image/'));
    if (todas.length > maxFotos() && !yoPremium()) toast(`El plan gratis permite ${CONFIG.FOTOS_GRATIS} fotos. Con Premium, hasta ${CONFIG.FOTOS_PREMIUM}.`);
    S.fotosNuevas = todas.slice(0, maxFotos());
    input.value = ''; pintar();
  });
}
async function guardarPublicacion(form){
  const btn = form.querySelector('button.btn.full'); btn.disabled = true;
  const srv = form.tipo_item.value === 'servicio';
  const d = { tipo_item: form.tipo_item.value, titulo: form.titulo.value.trim(), precio: Number(form.precio.value), unidad: srv ? form.unidad.value : '', categoria: form.categoria.value, descripcion: form.descripcion.value.trim() };
  try{
    if (form.dataset.id){ await S.api.editarProducto(Number(form.dataset.id), d); toast('Cambios guardados'); }
    else { btn.textContent = S.fotosNuevas?.length ? 'Subiendo fotos…' : 'Publicando…'; await S.api.crearProducto(d, S.fotosNuevas || []); toast('¡Publicado!'); }
    S.productos = await S.api.productos(); S.cache = {}; cerrarModal(); render();
  } catch(e){ $('#msg-pub').innerHTML = `<div class="error">${esc(e.message)}</div>`; btn.disabled = false; btn.textContent = form.dataset.id ? 'Guardar cambios' : 'Publicar gratis'; }
}

// ---------- Sumarme como profesional ----------
function abrirSumarmePro(){
  if (!S.perfil){ abrirLogin('Para sumarte a Bien Hecho, primero creá tu cuenta (es gratis).', 'registro'); return; }
  const p = S.miPro || {};
  const zonasSel = p.zonas || [S.perfil.barrio_id];
  abrirModal(`<div class="cuerpo">
    <span class="bh-logo">${bhSVG()} Bien Hecho</span>
    <h3>${S.miPro ? 'Mi perfil profesional' : 'Sumate como profesional'}</h3>
    <p class="sub">Sumarte es gratis. ${cfg().primer_gratis ? 'El primer trabajo confirmado no paga comisión; después' : 'Solo'} pagás el ${pct()}% de cada trabajo confirmado, y con eso se publica la calificación de tu cliente.</p>
    <div id="msg-pub"></div>
    <form class="form" data-f="profesional">
      <label>Rubro<select name="rubro" required>${RUBROS.map(r => `<option value="${r.id}" ${p.rubro===r.id?'selected':''}>${r.icon} ${r.label}</option>`).join('')}</select></label>
      <label>Cómo te presentás<input name="titulo" required maxlength="60" value="${esc(p.titulo || '')}" placeholder="Ej: Electricista matriculado"></label>
      <label>Qué hacés<textarea name="descripcion" rows="3" maxlength="500" required placeholder="Trabajos que hacés, experiencia, urgencias…">${esc(p.descripcion || '')}</textarea></label>
      <label>Precio desde ($)<input type="number" name="precio_desde" min="0" required value="${p.precio_desde ?? ''}"></label>
      <div><div style="font-size:14px;font-weight:500;margin-bottom:6px">Fotos <span class="ayuda">${yoPremium() ? `Hasta ${CONFIG.FOTOS_PRO_PREMIUM}: tu foto y tus trabajos` : `1 foto de perfil · <a href="#" data-a="premium">con Premium, ${CONFIG.FOTOS_PRO_PREMIUM} fotos de tus trabajos</a>`}</span></div>
        <div class="fotos-sub" id="prev-pro"><label class="add"><span>📷</span><b>Agregar</b><input type="file" name="foto" accept="image/*" multiple hidden></label></div></div>
      <div><div style="font-size:14px;font-weight:500;margin-bottom:6px">Barrios donde trabajás</div>
        <div class="zonas">${S.barrios.map(b => `<label><input type="checkbox" name="zona" value="${b.id}" ${zonasSel.includes(b.id)?'checked':''}>${esc(b.nombre)}</label>`).join('')}</div></div>
      <p class="nota" style="margin:4px 0 0">Para la ficha de la guardia (solo la ve el cliente que te contrata):</p>
      <div class="fila">
        <label>DNI<input name="dni" required inputmode="numeric" value="${esc(p.dni || '')}"></label>
        <label>Patente<input name="patente" value="${esc(p.patente || '')}" placeholder="AB 123 CD"></label>
      </div>
      <label>Vehículo<input name="vehiculo" value="${esc(p.vehiculo || '')}" placeholder="Ej: Fiat Strada blanca"></label>
      <button class="btn full">${S.miPro ? 'Guardar' : 'Sumarme a Bien Hecho'}</button>
    </form></div>`);
  const maxPro = yoPremium() ? CONFIG.FOTOS_PRO_PREMIUM : CONFIG.FOTOS_PRO_GRATIS;
  S.fotosPro = [...(p.fotos && p.fotos.length ? p.fotos : (p.foto_url ? [p.foto_url] : []))].slice(0, maxPro);
  const prev = $('#prev-pro'), input = prev.querySelector('input');
  const pintar = () => {
    prev.querySelectorAll('.mini').forEach(x => x.remove());
    S.fotosPro.forEach((f, i) => {
      const d = document.createElement('button'); d.type = 'button'; d.className = 'mini' + (i ? '' : ' portada'); d.title = 'Sacar foto';
      d.innerHTML = `<img src="${typeof f === 'string' ? esc(f) : URL.createObjectURL(f)}" alt="">${i ? '' : '<em>Perfil</em>'}<span>✕</span>`;
      d.onclick = () => { S.fotosPro.splice(i, 1); pintar(); };
      prev.insertBefore(d, prev.querySelector('.add'));
    });
    prev.querySelector('.add').hidden = S.fotosPro.length >= maxPro;
  };
  input.addEventListener('change', () => {
    const todas = [...S.fotosPro, ...[...input.files].filter(f => f.type.startsWith('image/'))];
    if (todas.length > maxPro && !yoPremium()) toast(`El plan gratis permite 1 foto. Con Premium, hasta ${CONFIG.FOTOS_PRO_PREMIUM}.`);
    S.fotosPro = todas.slice(0, maxPro); input.value = ''; pintar();
  });
  pintar();
}

// ---------- Premium ----------
const BENEFICIOS = [
  ['Market', null, null],
  ['Publicaciones activas', `Hasta ${CONFIG.LIMITE_GRATIS}`, 'Ilimitadas'],
  ['Duración de cada publicación', `${CONFIG.DIAS_VIGENCIA} días`, 'Sin vencimiento'],
  ['Fotos por publicación', String(CONFIG.FOTOS_GRATIS), String(CONFIG.FOTOS_PREMIUM)],
  ['Publicaciones destacadas, primeras en tu barrio', '—', `${CONFIG.MAX_DESTACADAS} a la vez`],
  ['Subir al inicio', '—', 'Una vez por día'],
  ['Vistas y contactos de cada publicación', '—', '✓'],
  ['Sello Premium en tus publicaciones', '—', '✓'],
  ['Bien Hecho · profesionales', null, null],
  ['Comisión por trabajo confirmado', 'Completa', '50% menos'],
  ['Lugar en las búsquedas de tu rubro', 'Normal', 'Primero'],
  ['Fotos de tus trabajos', String(CONFIG.FOTOS_PRO_GRATIS), String(CONFIG.FOTOS_PRO_PREMIUM)],
  ['Aparecés en la portada del Market', '—', '✓'],
  ['Visitas a tu perfil', '—', '✓'],
];
async function abrirPremium(){
  const activo = yoPremium();
  const sol = S.perfil && !activo ? await S.api.miSolicitudPremium().catch(() => null) : null;
  const cta = activo
    ? `<div class="exito">Tu Premium está activo hasta el ${fecha(S.perfil.premium_hasta)}. ¡Gracias por apoyar a ${NOMBRE}!</div>`
    : !S.perfil ? `<button class="btn full" data-a="login">Ingresá para hacerte Premium</button>`
    : sol ? `<div class="exito">¡Recibimos tu pedido! Te escribimos por WhatsApp al ${esc(S.perfil.whatsapp)} para coordinar el pago y activarlo.</div>`
    : S.api.demo ? `<button class="btn mp full" data-a="premium-pagar">Pagar ${CONFIG.PREMIUM_PRECIO} por mes con Mercado Pago</button>`
    : `<button class="btn full" data-a="premium-pedir">Quiero ser Premium</button><p class="nota" style="text-align:center">Te escribimos por WhatsApp para coordinar el pago. Lo activamos en el día.</p>`;
  abrirModal(`<div class="cuerpo premium">
    <span class="sello-prem grande">★ Premium</span>
    <h3>Vendé más y conseguí más trabajos</h3>
    <div class="precio-prem"><b>${CONFIG.PREMIUM_PRECIO}</b><span>por mes · cancelás cuando quieras</span></div>
    <div class="scroll-x"><table class="comp">
      <thead><tr><th></th><th>Gratis</th><th class="p">Premium</th></tr></thead>
      <tbody>${BENEFICIOS.map(([b, g, p]) => g === null ? `<tr class="sec"><td colspan="3">${b}</td></tr>` : `<tr><td>${b}</td><td>${g}</td><td class="p">${p}</td></tr>`).join('')}</tbody>
    </table></div>
    <div id="msg-pub"></div>
    ${cta}
  </div>`);
}

function abrirCalificar(id, tipo, nombre, titulo){
  abrirModal(`<div class="cuerpo"><h3>¿Cómo te fue con ${esc(nombreCorto(nombre))}?</h3>
    <p class="sub">${esc(titulo)}</p>
    <form class="form" data-f="calificar" data-id="${id}" data-tipo="${tipo}">
      <div class="estrellas-in">${[1,2,3,4,5].map(n => `<button type="button" class="on" data-a="estrella" data-n="${n}" aria-label="${n} estrellas">★</button>`).join('')}</div>
      <input type="hidden" name="n" value="5">
      <label>Comentario <span class="ayuda">Opcional</span><textarea name="txt" rows="3" maxlength="300"></textarea></label>
      <button class="btn full">Enviar calificación</button>
    </form></div>`);
}

const estrellasIn = () => `<div class="estrellas-in">${[1,2,3,4,5].map(n => `<button type="button" class="on" data-a="estrella" data-n="${n}" aria-label="${n} estrellas">★</button>`).join('')}</div><input type="hidden" name="n" value="5">`;
function formTrabajo(f, id, monto, boton, extra = ''){
  return `<form class="form" data-f="${f}" data-id="${id}">
      ${extra}
      <label>¿Cuánto le pagaste por el trabajo?<input type="number" name="monto" min="1" required value="${monto || ''}" inputmode="numeric"></label>
      ${S.api.demo ? `<label>¿Cómo le pagaste?<select name="pago"><option value="mano">En mano o por transferencia</option><option value="app">Con Mercado Pago, por la app</option></select></label>` : '<input type="hidden" name="pago" value="mano">'}
      <label>¿Cómo fue el trabajo?</label>${estrellasIn()}
      <label>Contales a tus vecinos <span class="ayuda">Opcional</span><textarea name="txt" rows="3" maxlength="300" placeholder="Ej: puntual, prolijo y resolvió rápido"></textarea></label>
      <button class="btn verde full">${boton}</button>
    </form>`;
}
function abrirConfirmar(t){
  abrirModal(`<div class="cuerpo"><h3>¿Cómo te fue con ${esc(nombreCorto(t.profesional?.nombre))}?</h3>
    <p class="sub">${esc(rubro(t.rubro).label)} · “${esc(t.descripcion)}”</p>
    ${formTrabajo('confirmar-t', t.id, montoT(t), 'Confirmar y calificar')}
    <p class="nota" style="margin-top:12px">Tu calificación ayuda a que en el barrio se recomiende a los mejores. ¿Al final no lo contrataste? <a href="#" data-a="no-contratado" data-id="${t.id}">Avisanos acá</a>.</p>
  </div>`);
}
function abrirRegistrar(p){
  abrirModal(`<div class="cuerpo"><h3>Registrar un trabajo de ${esc(nombreCorto(p.nombre))}</h3>
    <p class="sub">Si ya trabajó en tu casa, contanos cómo te fue. ${esc(nombreCorto(p.nombre))} recibe un aviso y tu calificación se suma a su perfil.</p>
    ${formTrabajo('registrar-t', p.id, '', 'Registrar y calificar', `<label>¿Qué hizo?<input name="descripcion" maxlength="200" placeholder="Ej: cambió el termotanque"></label>`)}
  </div>`);
}
function abrirTerminar(t){
  abrirModal(`<div class="cuerpo"><h3>Trabajo terminado</h3>
    <p class="sub">${esc(t.cliente?.nombre)} · “${esc(t.descripcion)}”</p>
    <form class="form" data-f="terminar" data-id="${t.id}">
      <label>¿Cuánto cobraste en total?<input type="number" name="monto" min="1" required value="${t.monto || ''}" inputmode="numeric"></label>
      <button class="btn verde full">Avisar al cliente</button>
      <p class="nota">Le pedimos a ${esc(nombreCorto(t.cliente?.nombre))} que confirme el trabajo y te califique. Comisión: ${pct()}% del monto${cfg().primer_gratis ? ' (tu primer trabajo es gratis)' : ''}.</p>
    </form></div>`);
}
function abrirPagoComisiones(total, cant){
  const link = waLink(CONFIG.WHATSAPP_ADMIN, `¡Hola! Soy ${S.perfil.nombre}, de Bien Hecho. Te transferí ${pesos(total)} de comisiones al alias ${CONFIG.ALIAS_COBRO}.`);
  abrirModal(`<div class="cuerpo"><h3>Publicá tus calificaciones</h3>
    <p>Tenés <b>${cant} ${cant === 1 ? 'trabajo' : 'trabajos'}</b> con comisión pendiente por <b>${pesos(total)}</b>. Transferí al alias:</p>
    <div class="total-box"><b>${esc(CONFIG.ALIAS_COBRO)}</b><button class="btn sm sec" data-a="copiar" data-txt="${esc(CONFIG.ALIAS_COBRO)}">Copiar</button></div>
    <p>En cuanto se acredita, las calificaciones se publican en tu perfil y te avisamos por notificación.</p>
    ${link ? `<a class="btn verde full" href="${link}" target="_blank" rel="noopener">Avisar que ya transferí</a>` : ''}
  </div>`);
}

// ---------- Notificaciones push ----------
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const esIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent);
const instalada = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
function b64aU8(b){ const p = '='.repeat((4 - b.length % 4) % 4), r = atob((b + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from([...r].map(c => c.charCodeAt(0))); }
async function activarPush(){
  if (!pushOk()){
    if (esIOS() && !instalada()) throw new Error('En iPhone, primero instalá la app: tocá Compartir y "Agregar a inicio". Después abrila desde el ícono y activá los avisos.');
    throw new Error('Este navegador no permite notificaciones');
  }
  const perm = await Notification.requestPermission();
  if (perm !== 'granted') throw new Error('No diste permiso. Podés habilitarlo en los ajustes del navegador.');
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64aU8(CONFIG.VAPID_PUBLICA) });
  await S.api.guardarPush(sub.toJSON());
  try { localStorage.setItem('cm-push', '1'); } catch {}
}
function bannerPush(){
  if (S.api.demo) return '';
  const activo = pushOk() && Notification.permission === 'granted' && localStorage.getItem('cm-push') === '1';
  if (activo) return '';
  return `<div class="plan-box" style="margin-bottom:14px"><div><b>🔔 Activá los avisos en tu celular</b><span>Te avisamos al instante cuando te piden un presupuesto, te responden o te compran.${esIOS() && !instalada() ? ' En iPhone primero instalá la app: Compartir → "Agregar a inicio".' : ''}</span></div><button class="btn sm" data-a="push">Activar avisos</button></div>`;
}

// ---------- Mi cuenta ----------
async function renderPanel(){
  if (!S.perfil){ S.vista = 'market'; return render(); }
  const esPro = !!S.miPro;
  const tabs = [['resumen','Resumen'], ...(esPro ? [['negocio','Mi negocio']] : []), ['pedidos-bh','Mis profesionales'], ['publicaciones','Mis publicaciones'], ['ventas','Mis ventas'], ['compras','Mis compras'], ['perfil','Perfil']];
  if (!tabs.some(([k]) => k === S.tab)) S.tab = 'resumen';
  const tab = S.tab;
  $('#main').innerHTML = `<div class="wrap page"><h1>Hola, ${esc(nombreCorto(S.perfil.nombre))}</h1>
    <p class="sub">${esc(barrioNombre(S.perfil.barrio_id))} · lote ${esc(S.perfil.lote)}${esPro ? ` · <span class="ver">✓ Profesional de Bien Hecho</span>` : ''}</p>
    <div class="tabs">${tabs.map(([k,l]) => `<button class="${tab===k?'on':''}" data-a="tab" data-t="${k}">${l}</button>`).join('')}</div>
    <div id="contenido"><p class="nota">Cargando…</p></div></div>`;
  const c = $('#contenido');
  try{
    if (tab === 'resumen'){
      const [tc, ventas, compras] = await Promise.all([S.api.trabajosCliente(), S.api.pedidosVendedor(), S.api.pedidosComprador()]);
      const tp = esPro ? await S.api.trabajosProfesional() : [];
      const activos = tc.filter(t => ['presupuestado','terminado'].includes(t.estado));
      S.cache.trabajosC = tc;
      const preguntar = tc.filter(t => ['aceptado','terminado'].includes(t.estado));
      c.innerHTML = `${bannerPush()}
      ${preguntar.length ? `<h3 style="margin:4px 0 10px">¿Cómo te fue?</h3><div class="lista" style="margin-bottom:16px">${preguntar.map(t => `<div class="item"><div class="avatar">${inicial(t.profesional?.nombre)}</div><div class="txt"><b>¿Contrataste a ${esc(nombreCorto(t.profesional?.nombre))}?</b><span class="meta">${esc(rubro(t.rubro).label)} · “${esc(t.descripcion)}”</span></div><div class="acc"><button class="btn verde sm" data-a="confirmar" data-id="${t.id}">Sí, calificar</button><button class="btn ghost sm" data-a="no-contratado" data-id="${t.id}">No lo contraté</button></div></div>`).join('')}</div>` : ''}
      <div class="kpis">
        ${esPro ? `<div class="kpi"><div class="v">${tp.filter(t => t.estado === 'solicitado').length}</div><div class="l">pedidos de presupuesto nuevos</div></div>` : ''}
        <div class="kpi"><div class="v">${activos.length}</div><div class="l">pedidos a profesionales que esperan tu respuesta</div></div>
        <div class="kpi"><div class="v">${ventas.filter(o => o.estado === 'pendiente').length}</div><div class="l">reservas del Market por confirmar</div></div>
        <div class="kpi"><div class="v">${compras.filter(o => o.estado === 'entregado' && !o.calificacion).length + preguntar.length}</div><div class="l">calificaciones pendientes</div></div>
      </div>
      ${yoPremium() ? '' : `<div class="banner-prem"><div>${selloPremium()}<h3>Hacete Premium por ${CONFIG.PREMIUM_PRECIO} al mes</h3><p>Publicaciones ilimitadas y sin vencimiento, destacadas arriba de todo y estadísticas. Si sos profesional, pagás la mitad de comisión y aparecés primero.</p></div><button class="btn" data-a="premium">Ver beneficios</button></div>`}
      ${esPro ? '' : `<div class="banner-bh"><div><span class="bh-logo">${bhSVG()} Bien Hecho</span><h3>¿Trabajás de electricista, plomero o jardinero?</h3><p>Sumate gratis y recibí pedidos de presupuesto de los barrios donde trabajás.</p></div><button class="btn" data-a="sumarme-pro">Sumarme como profesional</button></div>`}`;
    }
    if (tab === 'negocio'){
      const tp = await S.api.trabajosProfesional();
      S.cache.trabajosP = tp;
      const s = stat(S.perfil.id);
      const pend = tp.filter(t => t.estado === 'confirmado' && !t.comision_pagada && t.comision > 0 && !t.disputa);
      const esperan = pend.filter(t => t.calificacion);
      const promEsp = esperan.length ? esperan.reduce((a, t) => a + t.calificacion, 0) / esperan.length : 0;
      const deuda = pend.reduce((a, t) => a + Number(t.comision), 0);
      const mes = new Date(); mes.setDate(1); mes.setHours(0,0,0,0);
      const facturado = tp.filter(t => t.estado === 'confirmado' && new Date(t.confirmado_at) >= mes).reduce((a, t) => a + montoT(t), 0);
      const nuevos = tp.filter(t => t.estado === 'solicitado'), enCurso = tp.filter(t => ['presupuestado','aceptado','terminado'].includes(t.estado)), hechos = tp.filter(t => ['confirmado','anulado'].includes(t.estado));
      c.innerHTML = `
        ${yoPremium() ? `<div class="plan-box prem"><div>${selloPremium('Profesional destacado')} <b>Tu perfil tuvo ${S.miPro?.vistas || 0} visitas</b><span>Aparecés primero en ${esc(rubro(S.miPro?.rubro).label)} y pagás la mitad de comisión por cada trabajo.</span></div></div>` : `<div class="plan-box"><div><b>Pagá la mitad de comisión y aparecé primero</b><span>Con Premium (${CONFIG.PREMIUM_PRECIO}/mes) quedás arriba en tu rubro, en la portada del Market, sumás ${CONFIG.FOTOS_PRO_PREMIUM} fotos de tus trabajos y ves cuántos vecinos miran tu perfil.</span></div><button class="btn sm" data-a="premium">Ver Premium</button></div>`}
        ${s.pausado ? `<div class="error" style="margin-bottom:12px">Tu perfil está pausado porque tenés comisiones con más de ${cfg().dias_gracia} días sin pagar. Pagalas para volver a aparecer en las búsquedas.</div>` : ''}
        <div class="kpis">
          <div class="kpi"><div class="v">${s.cantidad ? s.promedio.toFixed(1) + ' ★' : '-'}</div><div class="l">${s.cantidad} opiniones</div></div>
          <div class="kpi"><div class="v">${s.trabajos}</div><div class="l">trabajos confirmados</div></div>
          <div class="kpi"><div class="v">${pesos(facturado)}</div><div class="l">facturado este mes</div></div>
          <div class="kpi"><div class="v">${pesos(deuda)}</div><div class="l">comisiones a pagar</div></div>
        </div>
        ${bannerPush()}
        ${deuda > 0 ? `<div class="aviso" style="margin-bottom:14px;display:flex;gap:10px;align-items:center;flex-wrap:wrap"><span style="flex:1">${esperan.length ? `<b>⭐ Tenés ${esperan.length} ${esperan.length === 1 ? 'calificación esperando' : 'calificaciones esperando'} (${promEsp.toFixed(1)} ★ de promedio).</b> ` : ''}Pagá ${pesos(deuda)} de comisión y ${esperan.length ? 'se publican en tu perfil: más opiniones, más trabajos.' : 'tu perfil queda al día.'} Tenés ${cfg().dias_gracia} días desde cada trabajo.</span><button class="btn mp sm" data-a="pagar-comisiones" data-total="${deuda}" data-n="${pend.length}">Pagar ${pesos(deuda)}</button></div>` : ''}
        <h3>Pedidos de presupuesto nuevos (${nuevos.length})</h3>
        <div class="lista">${nuevos.length ? nuevos.map(t => `<div class="item" style="flex-direction:column;align-items:stretch">
          <div><b>${esc(t.cliente?.nombre)}</b> · <span class="meta">${esc(barrioNombre(t.barrio_id))}, lote ${esc(t.cliente?.lote || '')} · ${fechaLarga(t.fecha_deseada)} (${esc(t.franja)})</span></div>
          <div>“${esc(t.descripcion)}”</div>
          ${waLink(t.cliente?.whatsapp, '') ? `<div><a class="btn sec sm" href="${waLink(t.cliente?.whatsapp, `¡Hola ${nombreCorto(t.cliente?.nombre)}! Soy ${S.perfil.nombre}, de Bien Hecho. Vi tu pedido: “${t.descripcion}”. ¿Cuándo puedo pasar a verlo para presupuestarte?`)}" target="_blank" rel="noopener">WhatsApp para coordinar la visita</a></div>` : ''}
          <form class="form" data-f="presupuesto" data-id="${t.id}" style="flex-direction:row;flex-wrap:wrap;align-items:flex-end;gap:8px">
            <label style="flex:1 1 120px">Precio ($)<input type="number" name="monto" min="1" required></label>
            <label style="flex:3 1 220px">Mensaje<input name="mensaje" maxlength="300" placeholder="Qué incluye, cuándo podés ir"></label>
            <button class="btn verde sm" style="min-height:44px">Enviar presupuesto</button>
            <button type="button" class="btn sec sm" style="min-height:44px" data-a="terminar" data-id="${t.id}">Ya lo hice</button>
            <button type="button" class="btn ghost sm" style="min-height:44px" data-a="estado-t" data-id="${t.id}" data-e="rechazado">No puedo</button>
          </form></div>`).join('') : '<p class="nota">No tenés pedidos nuevos.</p>'}</div>
        <h3 style="margin-top:22px">En curso (${enCurso.length})</h3>
        <div class="lista">${enCurso.length ? enCurso.map(t => itemTrabajoPro(t)).join('') : '<p class="nota">Nada en curso.</p>'}</div>
        <h3 style="margin-top:22px">Trabajos confirmados (${hechos.length})</h3>
        <div class="lista">${hechos.slice(0, 12).map(t => itemTrabajoPro(t)).join('') || '<p class="nota">Todavía no tenés trabajos confirmados.</p>'}</div>
        <p style="margin-top:16px"><button class="btn ghost" data-a="sumarme-pro">Editar mi perfil profesional</button></p>`;
    }
    if (tab === 'pedidos-bh'){
      const tc = await S.api.trabajosCliente();
      S.cache.trabajosC = tc;
      const grupos = {};
      tc.forEach(t => (grupos[t.grupo] ??= []).push(t));
      const lista = Object.values(grupos).sort((a, b) => b[0].created_at.localeCompare(a[0].created_at));
      c.innerHTML = lista.length ? `<div class="lista">${lista.map(grupoCliente).join('')}</div>`
        : `<div class="vacio"><div class="big">🔧</div><p>Todavía no pediste presupuestos.</p><button class="btn" data-a="ir" data-v="bienhecho">Buscar profesionales</button></div>`;
    }
    if (tab === 'publicaciones'){
      const mios = await S.api.misProductos(); S.cache.mios = mios;
      const prem = yoPremium();
      const activas = mios.filter(p => p.estado === 'activo' && !vencida({...p, vendedor: S.perfil})).length;
      const plan = prem
        ? `<div class="plan-box prem"><div>${selloPremium()} <b>Tus publicaciones no vencen</b><span>Destacá hasta ${CONFIG.MAX_DESTACADAS} y subilas al inicio una vez por día. Premium activo hasta el ${fecha(S.perfil.premium_hasta)}.</span></div></div>`
        : `<div class="plan-box"><div><b>Plan gratis · ${activas} de ${CONFIG.LIMITE_GRATIS} publicaciones activas</b><span>Duran ${CONFIG.DIAS_VIGENCIA} días y después se pausan solas. Con Premium no vencen, las destacás y ves cuántas personas las miran.</span></div><button class="btn sm" data-a="premium">Ver Premium</button></div>`;
      const item = p => {
        const venc = vencida({...p, vendedor: S.perfil});
        const vig = prem ? 'sin vencimiento' : venc ? '<span class="estado vencida">vencida</span>' : `vence en ${diasPara(p.vence_at)} días`;
        const stats = prem ? `<span class="stats">👁 ${p.vistas || 0} vistas · 💬 ${p.contactos || 0} contactos</span>` : `<a href="#" class="stats lock" data-a="premium">🔒 Ver vistas y contactos con Premium</a>`;
        return `<div class="item">
          <div class="mini">${imgProd(p)}</div>
          <div class="txt"><b>${esc(p.titulo)}</b><span class="meta">${precioTxt(p)} · <span class="estado ${p.estado}">${p.estado}</span> · ${vig}${esDestacado(p) ? ' · <span class="prem-txt">★ destacada</span>' : ''}</span>${stats}</div>
          <div class="acc">
            ${venc ? `<button class="btn sm" data-a="renovar" data-id="${p.id}">Renovar ${CONFIG.DIAS_VIGENCIA} días</button>` : ''}
            <button class="btn ghost sm" data-a="editar" data-id="${p.id}">Editar</button>
            ${venc ? '' : `<button class="btn ghost sm" data-a="pausar" data-id="${p.id}" data-e="${p.estado==='activo'?'pausado':'activo'}">${p.estado==='activo'?'Pausar':'Activar'}</button>`}
            ${p.estado === 'activo' && !venc ? (prem
              ? `${esDestacado(p) ? `<button class="btn ghost sm" data-a="destacar-mio" data-id="${p.id}" data-on="0">Quitar destacado</button>` : `<button class="btn sec sm" data-a="destacar-mio" data-id="${p.id}" data-on="1">★ Destacar</button>`}<button class="btn sec sm" data-a="subir" data-id="${p.id}">↑ Subir al inicio</button>`
              : `<button class="btn sec sm" data-a="premium">★ Destacar</button>`) : ''}
            <button class="btn ghost sm" data-a="borrar" data-id="${p.id}">Borrar</button>
          </div>
        </div>`;
      };
      c.innerHTML = plan + (mios.length ? `<div class="lista">${mios.map(item).join('')}</div>` : `<div class="vacio"><div class="big">🧺</div><p>Todavía no publicaste nada en el Market.</p><button class="btn" data-a="publicar">Publicar gratis</button></div>`);
    }
    if (tab === 'ventas'){ const v = await S.api.pedidosVendedor(); c.innerHTML = v.length ? `<div class="lista">${v.map(o => itemPedido(o, 'vendedor')).join('')}</div>` : `<div class="vacio"><div class="big">📬</div><p>Acá vas a ver las reservas de tus publicaciones.</p></div>`; }
    if (tab === 'compras'){ const v = await S.api.pedidosComprador(); S.cache.compras = v; c.innerHTML = v.length ? `<div class="lista">${v.map(o => itemPedido(o, 'comprador')).join('')}</div>` : `<div class="vacio"><div class="big">🛍️</div><p>Todavía no reservaste nada.</p><button class="btn" data-a="ir" data-v="market">Ir al Market</button></div>`; }
    if (tab === 'perfil') c.innerHTML = `
      <form class="form" data-f="perfil" style="max-width:480px">
        <div class="plan-box ${yoPremium() ? 'prem' : ''}"><div><b>Tu plan: ${yoPremium() ? `Premium hasta el ${fecha(S.perfil.premium_hasta)}` : 'Gratis'}</b><span>${yoPremium() ? 'Publicaciones sin límite y sin vencimiento.' : `Con Premium (${CONFIG.PREMIUM_PRECIO}/mes) publicás sin límites y destacás tus publicaciones.`}</span></div><button type="button" class="btn sm ${yoPremium() ? 'sec' : ''}" data-a="premium">${yoPremium() ? 'Ver beneficios' : 'Hacerme Premium'}</button></div>
        <label>Nombre y apellido<input name="nombre" required value="${esc(S.perfil.nombre)}"></label>
        <div class="fila">
          <label>Barrio<select name="barrio_id">${S.barrios.map(b => `<option value="${b.id}" ${b.id===Number(S.perfil.barrio_id)?'selected':''}>${esc(b.nombre)} (${esc(b.zona)})</option>`).join('')}</select></label>
          <label>Lote<input name="lote" value="${esc(S.perfil.lote)}"></label>
        </div>
        <label>WhatsApp<input name="whatsapp" value="${esc(S.perfil.whatsapp)}"></label>
        <label>En el Market soy<select name="tipo"><option value="vecino" ${S.perfil.tipo==='vecino'?'selected':''}>Vecino</option><option value="emprendedor" ${S.perfil.tipo==='emprendedor'?'selected':''}>Emprendedor</option></select></label>
        <button class="btn verde">Guardar</button>
        ${esPro ? '' : '<button type="button" class="btn sec" data-a="sumarme-pro">Sumarme a Bien Hecho como profesional</button>'}
        ${S.api.demo ? '' : '<button type="button" class="btn sec" data-a="push">🔔 Activar avisos en este celular</button>'}
        ${!S.api.demo && huellaOk() ? '<button type="button" class="btn sec" data-a="huella-activar">👆 Activar ingreso con huella en este celular</button>' : ''}
        <button type="button" class="btn ghost" data-a="salir">Cerrar sesión</button>
      </form>`;
  } catch(e){ c.innerHTML = `<div class="error">${esc(e.message)}</div>`; }
}

const ETQ = {solicitado:'Esperando presupuesto', presupuestado:'Presupuesto recibido', aceptado:'Aceptado', terminado:'Terminado', confirmado:'Confirmado', rechazado:'No disponible', descartado:'Descartado', cancelado:'Cancelado', no_contratado:'No contratado', anulado:'Anulado'};
const CLS = {solicitado:'pendiente', presupuestado:'confirmado', aceptado:'confirmado', terminado:'pendiente', confirmado:'entregado', rechazado:'cancelado', descartado:'cancelado', cancelado:'cancelado', no_contratado:'cancelado', anulado:'cancelado'};
function grupoCliente(ts){
  const base = ts[0];
  const aceptado = ts.find(t => ['aceptado','terminado','confirmado'].includes(t.estado));
  const ofertas = ts.filter(t => t.estado === 'presupuestado').sort((a, b) => a.monto - b.monto);
  const esperando = ts.filter(t => t.estado === 'solicitado');
  let cuerpo = '';
  if (aceptado){
    const t = aceptado, link = waLink(t.profesional?.whatsapp, `¡Hola ${nombreCorto(t.profesional?.nombre)}! Te escribo por el trabajo que coordinamos en ${NOMBRE}: ${t.descripcion}`);
    cuerpo = `<div class="oferta mejor"><div style="flex:1"><b>${esc(t.profesional?.nombre)}</b> · <span class="m">${pesos(montoT(t))}</span><div class="meta">${esc(t.mensaje || '')}</div>
      <div style="margin-top:4px"><span class="estado ${CLS[t.estado]}">${ETQ[t.estado]}</span>${t.pago ? ` <span class="estado pagado">${t.pago === 'app' ? 'Pagado por la app' : 'Pagado en mano'}</span>` : ''}${t.calificacion ? ` <span class="stars">${estrellas(t.calificacion)}</span>` : ''}</div></div>
      <div class="acc">
        ${t.estado !== 'confirmado' ? `<button class="btn sec sm" data-a="ficha" data-id="${t.id}">Ficha para la guardia</button>` : ''}
        ${link && t.estado !== 'confirmado' ? `<a class="btn ghost sm" href="${link}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
        ${['aceptado','terminado'].includes(t.estado) ? `<button class="btn verde sm" data-a="confirmar" data-id="${t.id}">${t.estado === 'terminado' ? 'Confirmar y calificar' : 'Ya lo terminó'}</button><button class="btn ghost sm" data-a="no-contratado" data-id="${t.id}">No lo contraté</button>` : ''}
      </div></div>`;
  } else {
    cuerpo = ofertas.map((t, i) => `<div class="oferta ${i === 0 && ofertas.length > 1 ? 'mejor' : ''}"><div style="flex:1"><b>${esc(t.profesional?.nombre)}</b> ${stat(t.profesional_id).cantidad ? `· <span class="stars">★</span> ${stat(t.profesional_id).promedio.toFixed(1)}` : ''} · <span class="meta">${stat(t.profesional_id).trabajos} trabajos</span>
        <div><span class="m">${pesos(t.monto)}</span>${i === 0 && ofertas.length > 1 ? ' <span class="ver">Mejor precio</span>' : ''}</div><div class="meta">${esc(t.mensaje || '')}</div></div>
        <div class="acc"><button class="btn verde sm" data-a="aceptar" data-id="${t.id}">Aceptar</button>${waLink(t.profesional?.whatsapp, '') ? `<a class="btn ghost sm" href="${waLink(t.profesional?.whatsapp, `¡Hola ${nombreCorto(t.profesional?.nombre)}! Te escribo por tu presupuesto en ${NOMBRE}: ${t.descripcion}`)}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div></div>`).join('')
      + esperando.map(t => `<div class="oferta"><div style="flex:1"><b>${esc(t.profesional?.nombre)}</b><div class="meta">Esperando su presupuesto…</div></div></div>`).join('')
      + (ofertas.length + esperando.length ? `<div class="acc"><button class="btn ghost sm" data-a="cancelar-grupo" data-g="${base.grupo}">Cancelar pedido</button></div>` : '<p class="nota">Este pedido quedó cerrado.</p>');
  }
  return `<div class="grupo"><h4>${rubro(base.rubro).icon} ${rubro(base.rubro).label} · ${fechaLarga(base.fecha_deseada)}</h4><div class="meta">“${esc(base.descripcion)}”</div>${cuerpo}</div>`;
}
function itemTrabajoPro(t){
  const link = waLink(t.cliente?.whatsapp, `¡Hola ${nombreCorto(t.cliente?.nombre)}! Soy ${S.perfil.nombre}, de Bien Hecho. Te escribo por el trabajo: ${t.descripcion}`);
  const com = t.estado === 'confirmado' ? (t.disputa ? ' · en revisión' : Number(t.comision) > 0 ? ` · comisión ${pesos(t.comision)} ${t.comision_pagada ? '(pagada)' : '(a pagar)'}` : ' · sin comisión') : '';
  const espera = t.estado === 'confirmado' && !t.comision_pagada && Number(t.comision) > 0 && !t.disputa;
  return `<div class="item">
    <div class="avatar">${inicial(t.cliente?.nombre)}</div>
    <div class="txt"><b>${esc(t.cliente?.nombre)} · ${pesos(montoT(t))}</b>
      <span class="meta">${esc(barrioNombre(t.barrio_id))} · ${fechaLarga(t.fecha_deseada)}${com}</span>
      <div class="meta">“${esc(t.descripcion)}”</div>
      <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap"><span class="estado ${CLS[t.estado]}">${ETQ[t.estado]}</span>${t.origen === 'registro' ? '<span class="estado pendiente">Registrado por el vecino</span>' : ''}${t.calificacion ? `<span class="stars">${estrellas(t.calificacion)}</span>${espera ? ' <span class="meta">esperando publicación</span>' : ''}` : ''}</div>
      ${t.resena && !espera ? `<div class="meta">“${esc(t.resena)}”</div>` : ''}
    </div>
    <div class="acc">${t.estado === 'confirmado' && !t.disputa ? `<button class="btn ghost sm" data-a="disputar" data-id="${t.id}">No reconozco este trabajo</button>` : ''}${link && !['confirmado','anulado'].includes(t.estado) ? `<a class="btn sec sm" href="${link}" target="_blank" rel="noopener">WhatsApp</a>` : ''}
      ${['presupuestado','aceptado'].includes(t.estado) ? `<button class="btn verde sm" data-a="terminar" data-id="${t.id}">Marcar terminado</button>` : ''}
      ${t.estado === 'presupuestado' ? '<span class="meta">Esperando que el cliente acepte</span>' : ''}
      ${t.estado === 'terminado' ? '<span class="meta">Esperando que el cliente confirme</span>' : ''}</div>
  </div>`;
}
function itemPedido(o, rol){
  const otro = rol === 'vendedor' ? o.comprador : o.vendedor;
  const srv = o.tipo_item === 'servicio';
  const link = waLink(otro?.whatsapp, rol === 'vendedor' ? `¡Hola ${nombreCorto(otro?.nombre)}! Recibí tu reserva en ${NOMBRE}: ${o.cantidad} x ${o.titulo}.` : `¡Hola ${nombreCorto(otro?.nombre)}! Te escribo por mi reserva en ${NOMBRE}: ${o.cantidad} x ${o.titulo}.`);
  let acc = '';
  if (rol === 'vendedor'){
    if (o.estado === 'pendiente') acc = `<button class="btn verde sm" data-a="estado" data-id="${o.id}" data-e="confirmado">Confirmar</button><button class="btn ghost sm" data-a="estado" data-id="${o.id}" data-e="cancelado">Rechazar</button>`;
    if (o.estado === 'confirmado') acc = `<button class="btn verde sm" data-a="estado" data-id="${o.id}" data-e="entregado">${srv ? 'Servicio realizado' : 'Marcar vendido'}</button>`;
  } else {
    if (o.estado === 'pendiente') acc = `<button class="btn ghost sm" data-a="estado" data-id="${o.id}" data-e="cancelado">Cancelar</button>`;
    if (o.estado === 'entregado' && !o.calificacion) acc = `<button class="btn sm" data-a="calificar-p" data-id="${o.id}">Calificar</button>`;
  }
  return `<div class="item">
    <div class="avatar">${inicial(otro?.nombre)}</div>
    <div class="txt"><b>${o.cantidad} x ${esc(o.titulo)}</b>
      <span class="meta">${pesos(o.precio * o.cantidad)} · ${rol === 'vendedor' ? 'de' : 'a'} ${esc(otro?.nombre || '')} · ${fecha(o.created_at)}</span>
      ${o.fecha_turno ? `<div class="meta">🗓 Turno: ${new Date(o.fecha_turno).toLocaleString('es-AR', {weekday:'short', day:'numeric', month:'short', hour:'2-digit', minute:'2-digit'})}</div>` : ''}
      <div style="margin-top:4px;display:flex;gap:6px;flex-wrap:wrap"><span class="estado ${o.estado}">${o.estado === 'entregado' ? (srv ? 'realizado' : 'vendido') : o.estado}</span>${o.calificacion ? `<span class="stars">${estrellas(o.calificacion)}</span>` : ''}</div>
      ${o.nota ? `<div class="meta">“${esc(o.nota)}”</div>` : ''}
    </div>
    <div class="acc">${link && o.estado !== 'cancelado' ? `<a class="btn sec sm" href="${link}" target="_blank" rel="noopener">WhatsApp</a>` : ''}${acc}</div>
  </div>`;
}

// ---------- Administración ----------
async function renderAdmin(){
  if (!S.perfil?.is_admin){ S.vista = 'market'; return render(); }
  const tab = S.adminTab;
  $('#main').innerHTML = `<div class="wrap page"><h1>Administración</h1><p class="sub">Comisiones de Bien Hecho, profesionales y publicaciones del Market.</p>
    <div id="kpis"></div>
    ${S.api.demo ? '' : `<p style="margin:0 0 14px"><button class="btn sm sec" data-a="borrar-demo">Borrar datos de ejemplo</button> <span class="nota">Hacelo antes del lanzamiento: borra los perfiles, publicaciones y trabajos de ejemplo.</span></p>`}
    <div class="tabs">${[['comisiones','Comisiones Bien Hecho'],['ajustes','Ajustes'],['premium','Premium'],['profesionales','Profesionales'],['productos','Publicaciones del Market'],['usuarios','Usuarios']].map(([k,l]) => `<button class="${tab===k?'on':''}" data-a="admin-tab" data-t="${k}">${l}</button>`).join('')}</div>
    <div id="contenido"><p class="nota">Cargando…</p></div></div>`;
  try{
    const [trabajos, pros, perfiles, productos] = await Promise.all([S.api.todosTrabajos(), S.api.todosProfesionales(), S.api.perfiles(), S.api.todosProductos()]);
    S.stats = await S.api.statsProfesionales();
    const mes = new Date(); mes.setDate(1); mes.setHours(0,0,0,0);
    const conf = trabajos.filter(t => t.estado === 'confirmado');
    const delMes = conf.filter(t => new Date(t.confirmado_at) >= mes);
    const pend = conf.filter(t => !t.comision_pagada && !t.disputa).reduce((s, t) => s + Number(t.comision), 0);
    $('#kpis').innerHTML = `<div class="kpis">
      <div class="kpi"><div class="v">${delMes.length}</div><div class="l">trabajos confirmados este mes</div></div>
      <div class="kpi"><div class="v">${pesos(delMes.reduce((s, t) => s + Number(t.comision), 0))}</div><div class="l">comisiones generadas este mes</div></div>
      <div class="kpi"><div class="v">${pesos(pend)}</div><div class="l">comisiones por cobrar</div></div>
      <div class="kpi"><div class="v">${perfiles.filter(esPremium).length}</div><div class="l">usuarios Premium activos (${perfiles.filter(esPremium).length} × ${CONFIG.PREMIUM_PRECIO} por mes)</div></div>
      <div class="kpi"><div class="v">${productos.filter(p => p.estado === 'activo').length}</div><div class="l">publicaciones activas en el Market</div></div>
    </div>`;
    if (tab === 'premium'){
      const sols = await S.api.solicitudesPremium(); S.cache.perfilesAdmin = perfiles;
      const prems = perfiles.filter(esPremium).sort((a, b) => new Date(a.premium_hasta) - new Date(b.premium_hasta));
      $('#contenido').innerHTML = `<h3 style="margin:6px 0 10px">Pedidos para hacerse Premium</h3>
        ${sols.length ? `<div class="lista">${sols.map(x => { const link = waLink(x.perfil?.whatsapp, `¡Hola ${nombreCorto(x.perfil?.nombre)}! Te escribo de ${NOMBRE} por tu pedido de Premium (${CONFIG.PREMIUM_PRECIO} por mes). Te paso cómo pagarlo:`); return `<div class="item"><div class="txt"><b>${esc(x.perfil?.nombre || '')}</b><span class="meta">${esc(barrioNombre(x.perfil?.barrio_id))} · pedido el ${fecha(x.created_at)}</span></div><div class="acc">${link ? `<a class="btn sec sm" href="${link}" target="_blank" rel="noopener">WhatsApp</a>` : ''}<button class="btn sm" data-a="prem-activar" data-id="${x.user_id}" data-d="30">Activar 30 días</button><button class="btn ghost sm" data-a="prem-descartar" data-id="${x.id}">Descartar</button></div></div>`; }).join('')}</div>` : '<p class="nota">No hay pedidos pendientes.</p>'}
        <h3 style="margin:22px 0 10px">Usuarios Premium (${prems.length})</h3>
        ${prems.length ? `<div class="lista">${prems.map(p => `<div class="item"><div class="txt"><b>${esc(p.nombre)}</b><span class="meta">${esc(barrioNombre(p.barrio_id))} · vence el ${fecha(p.premium_hasta)} (${diasPara(p.premium_hasta)} días)</span></div><div class="acc"><button class="btn sec sm" data-a="prem-activar" data-id="${p.id}" data-d="30">Sumar 30 días</button><button class="btn ghost sm" data-a="prem-activar" data-id="${p.id}" data-d="0">Quitar</button></div></div>`).join('')}</div>` : '<p class="nota">Todavía no hay usuarios Premium.</p>'}
        <p class="nota" style="margin-top:16px">Cuando alguien paga, tocá "Activar 30 días". Cada mes, cuando renueva, tocá "Sumar 30 días". Si no renueva, el Premium vence solo.</p>`;
      return;
    }
    const c = $('#contenido');
    if (tab === 'ajustes'){
      const k = cfg();
      c.innerHTML = `<form class="form" data-f="ajustes" style="max-width:480px">
        <h3 style="margin:4px 0 0">Comisión de Bien Hecho</h3>
        <label>Comisión por trabajo confirmado (%)<input type="number" name="comision_pct" min="0" max="50" step="0.5" required value="${k.comision_pct}"></label>
        <label class="chk"><input type="checkbox" name="primer_gratis" ${k.primer_gratis ? 'checked' : ''}><span>El primer trabajo de cada profesional no paga comisión</span></label>
        <label>Días para pagar antes de pausar el perfil<input type="number" name="dias_gracia" min="1" max="60" required value="${k.dias_gracia}"></label>
        <label>Días para preguntarle al vecino si contrató<input type="number" name="dias_confirmacion" min="1" max="30" required value="${k.dias_confirmacion}"></label>
        <button class="btn verde">Guardar ajustes</button>
        <p class="nota">Los cambios se aplican a los trabajos que se confirmen desde ahora. Los profesionales Premium pagan la mitad.</p>
      </form>`;
    }
    if (tab === 'comisiones'){
      const disp = trabajos.filter(t => t.estado === 'confirmado' && t.disputa);
      const dispHtml = disp.length ? `<h3 style="margin:4px 0 10px">Trabajos que el profesional no reconoce (${disp.length})</h3><div class="lista" style="margin-bottom:18px">${disp.map(t => `<div class="item"><div class="txt"><b>${esc(t.profesional?.nombre)} · ${pesos(montoT(t))}</b><span class="meta">Cliente: ${esc(t.cliente?.nombre)} · ${t.origen === 'registro' ? 'registrado por el vecino' : 'pedido por la app'} · ${t.calificacion || '-'} ★</span><div class="meta">Motivo: “${esc(t.disputa_motivo || '')}”</div></div><div class="acc"><button class="btn sm" data-a="disputa" data-id="${t.id}" data-v="1">Anular</button><button class="btn ghost sm" data-a="disputa" data-id="${t.id}" data-v="0">Mantener</button></div></div>`).join('')}</div>` : '';
      const filas = pros.map(p => {
        const ts = conf.filter(t => t.profesional_id === p.id);
        return {p, trabajos: ts.length, total: ts.reduce((s, t) => s + montoT(t), 0), pend: ts.filter(t => !t.comision_pagada && !t.disputa).reduce((s, t) => s + Number(t.comision), 0), pausado: stat(p.id).pausado, esperando: stat(p.id).esperando};
      }).filter(f => f.trabajos).sort((a, b) => b.pend - a.pend);
      c.innerHTML = dispHtml + `<div class="scroll-x"><table class="tabla"><thead><tr><th>Profesional</th><th class="num">Trabajos</th><th class="num">Facturado</th><th class="num">A cobrar</th><th></th></tr></thead><tbody>
        ${filas.map(f => {
          const link = waLink(f.p.whatsapp, `¡Hola ${nombreCorto(f.p.nombre)}! Te paso el resumen de Bien Hecho: tenés ${pesos(f.pend)} de comisiones${f.esperando ? ` y ${f.esperando} ${f.esperando === 1 ? 'calificación esperando' : 'calificaciones esperando'} para publicarse en tu perfil` : ''}. Podés transferir al alias ${CONFIG.ALIAS_COBRO}. ¡Gracias!`);
          return `<tr><td><b>${esc(f.p.nombre)}</b><div class="meta">${rubro(f.p.rubro).label}${f.pausado ? ' · <span class="estado porcobrar">Pausado</span>' : ''}</div></td><td class="num">${f.trabajos}</td><td class="num">${pesos(f.total)}</td><td class="num"><b>${pesos(f.pend)}</b></td>
          <td><div class="acc">${f.pend > 0 && link ? `<a class="btn sec sm" href="${link}" target="_blank" rel="noopener">Cobrar</a>` : ''}${f.pend > 0 ? `<button class="btn verde sm" data-a="pagado-pro" data-id="${f.p.id}">Marcar pagado</button>` : '<span class="meta">al día</span>'}</div></td></tr>`;
        }).join('')}</tbody></table></div>
        <p class="nota">Los trabajos pagados por la app ya descuentan la comisión solos. Los pagados en mano se cobran cada semana: tocá “Cobrar” para mandar el resumen por WhatsApp. Si pasan ${cfg().dias_gracia} días sin pagar, el perfil se pausa solo.</p>`;
    }
    if (tab === 'profesionales') c.innerHTML = `<div class="scroll-x"><table class="tabla"><thead><tr><th>Profesional</th><th>Rubro</th><th class="num">Trabajos</th><th class="num">Opinión</th><th>Estado</th><th></th></tr></thead><tbody>
      ${pros.map(p => { const s = stat(p.id); return `<tr><td><b>${esc(p.nombre)}</b><div class="meta">DNI ${esc(p.dni || '-')}</div></td><td>${rubro(p.rubro).label}</td><td class="num">${s.trabajos}</td><td class="num">${s.cantidad ? s.promedio.toFixed(1) + ' ★' : '-'}</td>
        <td>${s.pausado ? '<span class="estado porcobrar">Pausado por deuda</span>' : p.verificado ? '<span class="estado pagado">Verificado</span>' : '<span class="estado pendiente">Sin verificar</span>'}</td>
        <td>${p.verificado ? `<button class="btn ghost sm" data-a="verificar" data-id="${p.id}" data-v="0">Quitar verificación</button>` : `<button class="btn verde sm" data-a="verificar" data-id="${p.id}" data-v="1">Verificar</button>`}</td></tr>`; }).join('')}
      </tbody></table></div><p class="nota">Verificá a cada profesional después de chequear su DNI y, si corresponde, su matrícula.</p>`;
    if (tab === 'productos') c.innerHTML = `<div class="lista">${productos.map(p => `
      <div class="item">
        <div class="mini">${imgProd(p)}</div>
        <div class="txt"><b>${esc(p.titulo)}</b><span class="meta">${precioTxt(p)} · ${esc(p.vendedor?.nombre || '')} · ${esc(p.barrio?.nombre || '')} · <span class="estado ${p.estado}">${p.estado}</span>${esDestacado(p) ? ' · destacado hasta ' + fecha(p.destacado_hasta) : ''}</span></div>
        <div class="acc">
          ${esDestacado(p) ? `<button class="btn ghost sm" data-a="destacar" data-id="${p.id}" data-d="0">Quitar destacado</button>` : `<button class="btn sec sm" data-a="destacar" data-id="${p.id}" data-d="7">Destacar 7 días</button>`}
          <button class="btn ghost sm" data-a="pausar" data-id="${p.id}" data-e="${p.estado==='activo'?'pausado':'activo'}">${p.estado==='activo'?'Pausar':'Activar'}</button>
        </div>
      </div>`).join('')}</div>`;
    if (tab === 'usuarios') c.innerHTML = `<div class="scroll-x"><table class="tabla"><thead><tr><th>Usuario</th><th>Barrio</th><th>Tipo</th><th>Plan</th></tr></thead><tbody>
      ${perfiles.map(p => `<tr><td><b>${esc(p.nombre)}</b><div class="meta">lote ${esc(p.lote)}</div></td><td>${esc(barrioNombre(p.barrio_id))}</td><td>${p.is_admin ? 'admin' : pros.some(x => x.id === p.id) ? 'profesional' : p.tipo}</td><td>${esPremium(p) ? `<span class="prem-txt">★ Premium</span> hasta ${fecha(p.premium_hasta)}` : `<button class="btn ghost sm" data-a="prem-activar" data-id="${p.id}" data-d="30">Activar Premium</button>`}</td></tr>`).join('')}
      </tbody></table></div>`;
  } catch(e){ $('#contenido').innerHTML = `<div class="error">${esc(e.message)}</div>`; }
}

const LEGAL_PIE = `<p class="nota" style="margin-top:18px">Versión ${CONFIG.TERMINOS_VERSION}. Borrador para revisar con un abogado antes del lanzamiento.</p>`;
function terminos(){
  abrirModal(`<div class="cuerpo legal"><h3>Términos y condiciones de uso</h3>
    <p>Estos términos regulan el uso de ${NOMBRE} (la "Plataforma"), que incluye el Market y el segmento Bien Hecho. Al crear una cuenta o usar la Plataforma aceptás estos términos y la <a href="#" data-a="privacidad">política de privacidad</a>.</p>
    <h4>1. Qué es ${NOMBRE}</h4>
    <p>${NOMBRE} es un servicio de intermediación que conecta a vecinos de barrios cerrados entre sí (Market) y con profesionales independientes del hogar (Bien Hecho). ${NOMBRE} no vende productos, no presta los servicios publicados, no es empleador de los profesionales ni parte de los acuerdos entre usuarios.</p>
    <h4>2. Cuentas</h4>
    <p>Para publicar, comprar o pedir presupuestos tenés que ser mayor de 18 años, registrarte con datos verdaderos (nombre, barrio, lote y WhatsApp) y mantenerlos actualizados. Sos responsable de lo que pase con tu cuenta. Podemos suspender cuentas que incumplan estos términos.</p>
    <h4>3. Market</h4>
    <p>Publicar, comprar y vender en el Market es gratis. Cada vendedor es el único responsable por lo que publica: que sea propio o tenga derecho a venderlo, su descripción, precio, estado, calidad, entrega y, cuando corresponda, las habilitaciones sanitarias o comerciales necesarias. Las condiciones de pago y entrega se acuerdan entre comprador y vendedor. Destacar una publicación es opcional y tiene el costo informado en la Plataforma.</p>
    <h4>4. Bien Hecho</h4>
    <p>Sumarse como profesional es gratis. Cada profesional es independiente y responsable de su trabajo, sus herramientas, materiales, seguros, matrículas e inscripciones fiscales, y de cumplir las normas de ingreso de cada barrio. Para poder ingresar a los barrios, el profesional informa su DNI, patente y vehículo, que solo se comparten con el cliente que aceptó su presupuesto.</p>
    <p>Los profesionales pueden contactar al cliente por WhatsApp desde el pedido para coordinar la visita y presupuestar. Cuando termina el trabajo, el profesional informa el monto cobrado y el cliente lo confirma y lo califica. El cliente también puede registrar y calificar un trabajo que haya hecho un profesional de la Plataforma. Por cada trabajo confirmado, el profesional paga a ${NOMBRE} una comisión del ${pct()}% del monto final${cfg().primer_gratis ? '; el primer trabajo de cada profesional no paga comisión' : ''}. Si el cliente paga por la Plataforma, la comisión se descuenta en el momento. Si paga en mano, la calificación se publica en el perfil del profesional cuando paga la comisión, y tiene ${cfg().dias_gracia} días para hacerlo; vencido ese plazo, su perfil se pausa y deja de aparecer en las búsquedas hasta que la pague. Si un profesional no reconoce un trabajo, puede pedir su revisión; ${NOMBRE} lo revisa y puede anularlo. El porcentaje de comisión puede cambiar con aviso previo y se aplica a los trabajos confirmados desde el cambio.</p>
    <h4>5. Plan gratis y plan Premium</h4>
    <p>Usar ${NOMBRE} es gratis. El plan gratis permite hasta ${CONFIG.LIMITE_GRATIS} publicaciones activas en el Market, con ${CONFIG.FOTOS_GRATIS} fotos cada una, que duran ${CONFIG.DIAS_VIGENCIA} días y se pueden renovar. El plan Premium cuesta ${CONFIG.PREMIUM_PRECIO} por mes y suma: publicaciones ilimitadas y sin vencimiento, hasta ${CONFIG.FOTOS_PREMIUM} fotos, ${CONFIG.MAX_DESTACADAS} publicaciones destacadas a la vez, subir publicaciones al inicio una vez por día, estadísticas de vistas y contactos y, para profesionales, 50% menos de comisión, primer lugar en su rubro y hasta ${CONFIG.FOTOS_PRO_PREMIUM} fotos de sus trabajos. Se paga por mes adelantado, se renueva cada mes y se puede cancelar cuando quieras; al vencer sin renovar, la cuenta vuelve al plan gratis y las publicaciones pasan a tener vencimiento. El precio puede actualizarse con aviso previo de 30 días.</p>
    <h4>6. Pagos</h4>
    <p>Los pagos dentro de la Plataforma se procesan a través de Mercado Pago y se rigen también por sus términos. ${NOMBRE} no guarda los datos de tu tarjeta.</p>
    <h4>7. Calificaciones y reseñas</h4>
    <p>Solo pueden calificar los usuarios que efectivamente compraron o contrataron, una vez por operación. Las reseñas tienen que ser verdaderas y respetuosas. Podemos quitar reseñas falsas, ofensivas o que incluyan datos personales de terceros.</p>
    <h4>8. Contenido y conductas prohibidas</h4>
    <p>No se puede publicar: productos ilegales, robados o falsificados; armas, drogas, medicamentos o bebidas alcohólicas sin habilitación; animales en venta; contenido ofensivo, discriminatorio o engañoso; ni usar la Plataforma para molestar a otros vecinos o evitar el pago de comisiones.</p>
    <h4>9. Responsabilidad</h4>
    <p>${NOMBRE} pone los medios razonables para que la Plataforma funcione bien y para verificar a los profesionales, pero no garantiza el resultado de las operaciones entre usuarios. En la medida que lo permita la ley, ${NOMBRE} no responde por daños derivados de productos o servicios ofrecidos por los usuarios. Nada de esto limita los derechos que te reconoce la Ley 24.240 de Defensa del Consumidor.</p>
    <h4>10. Cambios</h4>
    <p>Podemos actualizar estos términos. Si el cambio es importante, te lo vamos a avisar en la Plataforma antes de que entre en vigencia.</p>
    <h4>11. Ley aplicable y contacto</h4>
    <p>Rigen las leyes de la República Argentina. Ante cualquier conflicto, son competentes los tribunales ordinarios de la Ciudad Autónoma de Buenos Aires, sin perjuicio de los derechos del consumidor a reclamar en su domicilio. Para consultas o reclamos, escribinos desde la sección de ayuda o por WhatsApp.</p>
    ${LEGAL_PIE}</div>`);
}
function privacidad(){
  abrirModal(`<div class="cuerpo legal"><h3>Política de privacidad</h3>
    <p>En ${NOMBRE} cuidamos tus datos personales conforme a la Ley 25.326 de Protección de los Datos Personales.</p>
    <h4>Qué datos recolectamos</h4>
    <p>Nombre, email, barrio, lote, WhatsApp y foto de perfil (si ingresás con Google). Lo que publicás, tus pedidos, presupuestos, calificaciones y reseñas. Si sos profesional, además: rubro, barrios donde trabajás, DNI, patente y vehículo.</p>
    <h4>Para qué los usamos</h4>
    <p>Solo para que funcione la Plataforma: mostrar publicaciones y profesionales de tu barrio, conectar a compradores con vendedores y a clientes con profesionales, calcular y cobrar comisiones, enviar notificaciones, prevenir fraudes y mejorar el servicio. No vendemos tus datos.</p>
    <h4>Quién los ve</h4>
    <p>Tu nombre y barrio son visibles en tus publicaciones. Tu WhatsApp y lote solo los ven usuarios registrados con los que tenés una operación. El DNI, la patente y el vehículo del profesional solo los ve el cliente que aceptó su presupuesto, para gestionar el ingreso al barrio.</p>
    <h4>Dónde se guardan</h4>
    <p>En servidores de nuestros proveedores de infraestructura (Supabase y Cloudflare), con conexiones cifradas y reglas de acceso por usuario. Los pagos los procesa Mercado Pago.</p>
    <h4>Tus derechos</h4>
    <p>Podés acceder, rectificar, actualizar o pedir la supresión de tus datos en cualquier momento desde "Mi cuenta" o escribiéndonos. El acceso es gratuito cada seis meses, salvo interés legítimo (art. 14, Ley 25.326). La Agencia de Acceso a la Información Pública, órgano de control de la Ley 25.326, atiende las denuncias y reclamos por incumplimiento de las normas sobre protección de datos personales.</p>
    <h4>Cookies</h4>
    <p>Usamos solo el almacenamiento necesario para mantener tu sesión iniciada. No usamos cookies publicitarias.</p>
    ${LEGAL_PIE}</div>`);
}
function comoFunciona(){
  abrirModal(`<div class="cuerpo legal"><h3>Cómo funciona</h3>
    <h4>🛍 Market</h4>
    <p>Publicá gratis lo que vendés o el servicio que ofrecés, con hasta 6 fotos. Los vecinos buscan por barrio y categoría, reservan y coordinan por WhatsApp. Cuando se entrega, el comprador califica.</p>
    <h4>✅ Bien Hecho</h4>
    <p>Pedí presupuesto a hasta 3 profesionales recomendados por tus vecinos, comparalos y aceptá el que más te convenga. Mandá la ficha a la guardia por WhatsApp, y cuando el trabajo esté hecho confirmalo, elegí cómo pagaste y calificá.</p>
    <h4>Preguntas frecuentes</h4>
    <p><b>¿Cuánto cuesta?</b> Para los vecinos, nada. Los profesionales pagan el ${pct()}% solo por trabajo confirmado${cfg().primer_gratis ? ', y el primero es gratis' : ''}.</p>
    <p><b>¿Cómo sé que el profesional es confiable?</b> Ves cuántos trabajos hizo, en cuántas casas de tu barrio y las calificaciones de otros vecinos. Los perfiles con el sello Bien Hecho están verificados.</p>
    <p><b>¿Qué pasa si tengo un problema con una compra?</b> Escribile al vendedor por WhatsApp. Si no se resuelve, avisanos y lo revisamos.</p>
    ${LEGAL_PIE}</div>`);
}

// =====================================================================
//  EVENTOS
// =====================================================================
document.addEventListener('click', async e => {
  const el = e.target.closest('[data-a]'); if (!el) return;
  const a = el.dataset.a, id = el.dataset.id;
  if (a === 'cerrar-fondo' && e.target !== el) return;
  if (el.tagName === 'A' && el.getAttribute('href') === '#') e.preventDefault();
  try{
    switch(a){
      case 'ir': cerrarModal(); S.vista = el.dataset.v; if (el.dataset.tab) S.tab = el.dataset.tab; render(); scrollTo(0, 0); break;
      case 'modo': S.f.modo = S.f.modo === el.dataset.m ? '' : el.dataset.m; S.f.cat = ''; renderMarket(); $('#resultados').scrollIntoView(); break;
      case 'cat': S.f.cat = el.dataset.c; renderMarket(); $('#resultados').scrollIntoView(); break;
      case 'rubro': S.bh.rubro = el.dataset.r; renderBienHecho(); $('#resultados').scrollIntoView(); break;
      case 'ver': verProducto(Number(id)); break;
      case 'ver-pro': verPro(id); break;
      case 'cerrar': case 'cerrar-fondo': cerrarModal(); break;
      case 'login': abrirLogin(); break;
      case 'google': el.disabled = true; await S.api.google(); break;
      case 'huella-entrar': {
        el.disabled = true;
        try { await despuesDeEntrar(await S.api.huellaEntrar()); }
        catch(err){ el.disabled = false; if (!/cancel|abort|NotAllowed/i.test(err.name + err.message)) $('#msg-login').innerHTML = `<div class="error">${esc(err.message)}</div>`; }
        break; }
      case 'huella-activar': {
        el.disabled = true;
        try { await S.api.huellaActivar(); try { localStorage.setItem(huellaClave(S.perfil.id), '1'); } catch {} cerrarModal(); toast('¡Listo! La próxima vez entrá con tu huella'); }
        catch(err){ el.disabled = false; const m = /cancel|abort|NotAllowed/i.test(err.name + err.message) ? 'Se canceló. Podés activarla cuando quieras desde Mi cuenta.' : /exclud|already|InvalidState/i.test(err.name + err.message) ? 'Este celular ya tiene la huella activada.' : err.message; const box = $('#msg-login'); if (box) box.innerHTML = `<div class="error">${esc(m)}</div>`; else toast(m); }
        break; }
      case 'huella-despues': try { localStorage.setItem(huellaClave(S.perfil.id), 'no'); } catch {} cerrarModal(); break;
      case 'olvide': {
        const email = document.querySelector('[data-f="entrar"] [name="email"]')?.value.trim();
        if (!email){ $('#msg-login').innerHTML = '<div class="error">Escribí tu email y tocá de nuevo "Olvidé mi contraseña".</div>'; break; }
        await S.api.recuperar(email); $('#msg-login').innerHTML = `<div class="exito">Te mandamos un email a ${esc(email)} para crear una contraseña nueva.</div>`; break; }
      case 'privacidad': privacidad(); break;
      case 'premium': await abrirPremium(); break;
      case 'premium-info': { const box = el.closest('.planes-reg'); if (!box.querySelector('table')) box.insertAdjacentHTML('beforeend', `<div class="scroll-x" style="margin-top:10px"><table class="comp"><thead><tr><th></th><th>Gratis</th><th class="p">Premium</th></tr></thead><tbody>${BENEFICIOS.map(([b, g, p]) => g === null ? `<tr class="sec"><td colspan="3">${b}</td></tr>` : `<tr><td>${b}</td><td>${g}</td><td class="p">${p}</td></tr>`).join('')}</tbody></table></div>`); break; }
      case 'premium-pagar': checkout(`${NOMBRE} Premium · 1 mes`, S.perfil.nombre, CONFIG.PREMIUM_MONTO, async () => { await S.api.pedirPremium(); S.perfil = await S.api.perfil(); await recargarDatos(); cerrarModal(); toast('¡Ya sos Premium! Disfrutá los beneficios'); render(); }); break;
      case 'premium-pedir': el.disabled = true; await S.api.pedirPremium(); await abrirPremium(); toast('¡Pedido enviado! Te escribimos por WhatsApp'); break;
      case 'renovar': await S.api.renovar(Number(id)); S.productos = await S.api.productos(); toast(`Renovada por ${CONFIG.DIAS_VIGENCIA} días`); renderPanel(); break;
      case 'subir': await S.api.subir(Number(id)); S.productos = await S.api.productos(); toast('¡Listo! Tu publicación está arriba de todo'); renderPanel(); break;
      case 'destacar-mio': await S.api.destacarMio(Number(id), el.dataset.on === '1'); S.productos = await S.api.productos(); toast(el.dataset.on === '1' ? 'Publicación destacada' : 'Destacado quitado'); renderPanel(); break;
      case 'prem-activar': {
        const dias = Number(el.dataset.d);
        if (dias === 0 && el.dataset.ok !== '1'){ el.dataset.ok = '1'; el.textContent = '¿Seguro?'; setTimeout(() => { el.dataset.ok = ''; el.textContent = 'Quitar'; }, 3000); return; }
        await S.api.activarPremium(id, dias); await recargarDatos(); if (id === S.perfil.id) S.perfil = await S.api.perfil();
        toast(dias ? 'Premium activado por 30 días' : 'Premium quitado'); renderAdmin(); break; }
      case 'prem-descartar': await S.api.descartarSolicitud(Number(id)); toast('Pedido descartado'); renderAdmin(); break;
      case 'como-funciona': comoFunciona(); break;
      case 'borrar-demo': {
        if (el.dataset.ok !== '1'){ el.dataset.ok = '1'; el.textContent = '¿Seguro? Se borran todos los ejemplos. Tocá de nuevo'; setTimeout(() => { el.dataset.ok = ''; el.textContent = 'Borrar datos de ejemplo'; }, 4000); return; }
        const n = await S.api.borrarDemo(); await recargarDatos(); toast(`Listo: se borraron ${n} perfiles de ejemplo con sus publicaciones y trabajos`); renderAdmin(); break; }
      case 'modo-registro': abrirLogin('', 'registro'); break;
      case 'modo-entrar': abrirLogin('', 'entrar'); break;
      case 'tipo-reg': case 'tipo-item': {
        el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', b === el));
        const form = el.closest('form');
        if (a === 'tipo-reg') form.tipo.value = el.dataset.t;
        if (a === 'tipo-item'){ form.tipo_item.value = el.dataset.t; $('#sel-cat').innerHTML = opcionesCat(el.dataset.t); $('#lbl-unidad').hidden = el.dataset.t !== 'servicio'; }
        break; }
      case 'estrella': {
        const n = Number(el.dataset.n);
        el.parentElement.querySelectorAll('button').forEach(b => b.classList.toggle('on', Number(b.dataset.n) <= n));
        el.closest('form').n.value = n; break; }
      case 'demo-user': await despuesDeEntrar(await S.api.entrarDemo(id)); break;
      case 'publicar': abrirPublicar(); break;
      case 'sumarme-pro': abrirSumarmePro(); break;
      case 'editar': abrirPublicar(S.cache.mios.find(p => p.id === Number(id))); break;
      case 'tab': S.tab = el.dataset.t; renderPanel(); break;
      case 'admin-tab': S.adminTab = el.dataset.t; renderAdmin(); break;
      case 'salir': cerrarModal(); await S.api.salir(); S.perfil = null; S.miPro = null; S.bh = {rubro:'', q:'', barrio:''}; S.vista = 'market'; render(); break;
      case 'terminos': terminos(); break;
      case 'copiar': try { await navigator.clipboard.writeText(el.dataset.txt); toast('Copiado'); } catch { toast('No se pudo copiar; usá el botón de WhatsApp'); } break;
      case 'reiniciar':
        if (el.dataset.ok !== '1'){ el.dataset.ok = '1'; const t = el.textContent; el.textContent = '¿Seguro? Tocá de nuevo'; setTimeout(() => { el.dataset.ok = ''; el.textContent = t; }, 3000); return; }
        S.api.reiniciar(); location.reload(); break;
      case 'pausar':
        await S.api.editarProducto(Number(id), {estado: el.dataset.e}); S.productos = await S.api.productos();
        toast(el.dataset.e === 'pausado' ? 'Publicación pausada' : 'Publicación activa'); S.vista === 'admin' ? renderAdmin() : renderPanel(); break;
      case 'borrar':
        if (el.dataset.ok !== '1'){ el.dataset.ok = '1'; el.textContent = '¿Borrar?'; setTimeout(() => { el.dataset.ok = ''; el.textContent = 'Borrar'; }, 3000); return; }
        await S.api.borrarProducto(Number(id)); S.productos = await S.api.productos(); toast('Publicación borrada'); renderPanel(); break;
      case 'pedir-destacar': {
        const p = S.cache.mios.find(x => x.id === Number(id));
        const link = waLink(CONFIG.WHATSAPP_ADMIN, `¡Hola! Quiero destacar "${p.titulo}" (#${p.id}) por 7 días en ${NOMBRE} (${pesos(CONFIG.PRECIO_DESTACADO)}).`);
        abrirModal(`<div class="cuerpo"><h3>Destacá tu publicación</h3>
          <p>Aparece primera en tu barrio durante 7 días por <b>${pesos(CONFIG.PRECIO_DESTACADO)}</b>. Transferí al alias <b>${esc(CONFIG.ALIAS_COBRO)}</b> y avisanos.</p>
          ${link ? `<a class="btn" href="${link}" target="_blank" rel="noopener">Avisar por WhatsApp</a>` : '<p class="nota">El administrador todavía no cargó su WhatsApp de contacto.</p>'}</div>`); break; }
      case 'estado': await S.api.cambiarEstado(Number(id), el.dataset.e); toast({confirmado:'Confirmado', entregado:'¡Listo!', cancelado:'Cancelado'}[el.dataset.e]); S.ratings = await S.api.ratingsMarket(); renderPanel(); break;
      case 'calificar-p': { const o = S.cache.compras.find(x => x.id === Number(id)); abrirCalificar(o.id, 'pedido', o.vendedor?.nombre, o.titulo); break; }
      // Bien Hecho
      case 'estado-t': await S.api.estadoTrabajo(Number(id), el.dataset.e); toast(el.dataset.e === 'terminado' ? 'Le avisamos al cliente para que confirme' : 'Listo'); renderPanel(); break;
      case 'aceptar': await S.api.estadoTrabajo(Number(id), 'aceptado'); toast('¡Presupuesto aceptado! Ya podés mandar la ficha a la guardia'); renderPanel(); break;
      case 'cancelar-grupo': {
        const ts = S.cache.trabajosC.filter(t => String(t.grupo) === el.dataset.g && ['solicitado','presupuestado'].includes(t.estado));
        for (const t of ts) await S.api.estadoTrabajo(t.id, 'cancelado');
        toast('Pedido cancelado'); renderPanel(); break; }
      case 'ficha': verFicha(Number(id)); break;
      case 'confirmar': abrirConfirmar(S.cache.trabajosC.find(t => t.id === Number(id))); break;
      case 'no-contratado': {
        const t = S.cache.trabajosC.find(x => x.id === Number(id));
        await S.api.estadoTrabajo(t.id, 'no_contratado'); cerrarModal(); toast('Gracias por avisarnos'); renderPanel(); break; }
      case 'registrar-t': if (!S.perfil){ abrirLogin('Para calificar a un profesional, ingresá o creá tu cuenta (es gratis).'); break; } abrirRegistrar(S.pros.find(p => p.id === id)); break;
      case 'terminar': abrirTerminar(S.cache.trabajosP.find(t => t.id === Number(id))); break;
      case 'disputar': {
        const motivo = prompt('Contanos por qué no reconocés este trabajo (lo revisa el administrador):');
        if (!motivo) break;
        await S.api.disputar(Number(id), motivo.slice(0, 300)); S.stats = await S.api.statsProfesionales(); toast('Lo vamos a revisar'); renderPanel(); break; }
      case 'disputa': await S.api.resolverDisputa(Number(id), el.dataset.v === '1'); S.stats = await S.api.statsProfesionales(); toast(el.dataset.v === '1' ? 'Trabajo anulado' : 'Trabajo mantenido'); renderAdmin(); break;
      case 'push': await activarPush(); toast('¡Listo! Te vamos a avisar en este celular'); S.vista === 'panel' ? renderPanel() : null; break;
      case 'calificar-t': { const t = S.cache.trabajosC.find(x => x.id === Number(id)); abrirCalificar(t.id, 'trabajo', t.profesional?.nombre, `${rubro(t.rubro).label} · ${pesos(t.monto)}`); break; }
      case 'pagar-comisiones': {
        if (!S.api.demo){ abrirPagoComisiones(Number(el.dataset.total), Number(el.dataset.n || 1)); break; }
        checkout('Comisiones de Bien Hecho', S.perfil.nombre, Number(el.dataset.total), async () => { await S.api.pagarMisComisiones(); S.stats = await S.api.statsProfesionales(); S.pros = await S.api.profesionales(); cerrarModal(); toast('¡Comisiones pagadas! Tu perfil está al día'); renderPanel(); });
        break; }
      // Admin
      case 'pagado-pro': await S.api.comisionesPagadas(id); S.stats = await S.api.statsProfesionales(); toast('Comisiones marcadas como pagadas'); renderAdmin(); break;
      case 'verificar': await S.api.verificarPro(id, el.dataset.v === '1'); S.pros = await S.api.profesionales(); toast(el.dataset.v === '1' ? 'Profesional verificado' : 'Verificación quitada'); renderAdmin(); break;
      case 'destacar': {
        const dias = Number(el.dataset.d);
        await S.api.editarProducto(Number(id), {destacado_hasta: dias ? new Date(Date.now() + dias * 864e5).toISOString() : null});
        S.productos = await S.api.productos(); toast(dias ? 'Destacada por 7 días' : 'Destacado quitado'); renderAdmin(); break; }
    }
  } catch(err){ toast(err.message); }
});

document.addEventListener('submit', async e => {
  const form = e.target, f = form.dataset.f; if (!f) return;
  e.preventDefault();
  try{
    if (f === 'buscar'){
      S.f.q = form.q.value; S.f.zona = form.zona.value;
      S.f.barrio = S.barrios.some(b => b.id === Number(form.barrio.value) && (!S.f.zona || b.zona === S.f.zona)) ? form.barrio.value : '';
      renderMarket(); $('#resultados').scrollIntoView({behavior:'smooth'}); return;
    }
    if (f === 'buscar-bh'){ S.bh.q = form.q.value; if (form.barrio) S.bh.barrio = form.barrio.value; renderBienHecho(); $('#resultados').scrollIntoView({behavior:'smooth'}); return; }
    if (f === 'pedir') return pedir(form);
    if (f === 'solicitud') return enviarSolicitud(form);
    if (f === 'publicar') return guardarPublicacion(form);
    if (f === 'pagar'){
      $('#mp').innerHTML = '<div class="spinner"></div><p style="text-align:center" class="nota">Procesando el pago…</p>';
      await new Promise(r => setTimeout(r, 1200));
      const fn = S.cache.onPagar; S.cache.onPagar = null; toast('Pago aprobado');
      return fn && fn();
    }
    if (f === 'confirmar-t' || f === 'registrar-t'){
      const d = { monto_final: Number(form.monto.value), pago: form.pago.value, calificacion: Number(form.n.value), resena: form.txt.value.trim(), descripcion: form.descripcion?.value.trim() };
      const fin = async () => {
        if (f === 'confirmar-t') await S.api.confirmarTrabajo(Number(form.dataset.id), d); else await S.api.registrarTrabajo(form.dataset.id, d);
        S.stats = await S.api.statsProfesionales(); cerrarModal(); toast('¡Gracias! Tu calificación ayuda a todo el barrio');
        if (S.vista === 'panel') renderPanel();
      };
      if (d.pago === 'app') return checkout('Bien Hecho', d.descripcion || 'Pago del trabajo', d.monto_final, fin);
      return fin();
    }
    if (f === 'terminar'){
      await S.api.terminarTrabajo(Number(form.dataset.id), Number(form.monto.value));
      cerrarModal(); toast('Le avisamos al cliente para que confirme y te califique'); return renderPanel();
    }
    if (f === 'ajustes'){
      const c = { comision_pct: Number(form.comision_pct.value), primer_gratis: form.primer_gratis.checked, dias_gracia: Number(form.dias_gracia.value), dias_confirmacion: Number(form.dias_confirmacion.value) };
      await S.api.guardarConfig(c); S.config = await S.api.config(); S.stats = await S.api.statsProfesionales();
      toast(`Guardado: comisión del ${pct()}%`); return renderAdmin();
    }
    if (f === 'presupuesto'){
      await S.api.presupuestar(Number(form.dataset.id), Number(form.monto.value), form.mensaje.value.trim());
      toast('Presupuesto enviado'); return renderPanel();
    }
    if (f === 'profesional'){
      const zonasSel = [...form.querySelectorAll('[name="zona"]:checked')].map(x => Number(x.value));
      if (!zonasSel.length) throw new Error('Elegí al menos un barrio donde trabajás');
      const nuevas = (S.fotosPro || []).filter(f => typeof f !== 'string');
      const subidas = nuevas.length ? await S.api.subirFotosPro(nuevas) : [];
      let k = 0; const fotos = (S.fotosPro || []).map(f => typeof f === 'string' ? f : subidas[k++]);
      await S.api.guardarProfesional({ fotos, foto_url: fotos[0] || null, rubro: form.rubro.value, titulo: form.titulo.value.trim(), descripcion: form.descripcion.value.trim(), precio_desde: Number(form.precio_desde.value), zonas: zonasSel, dni: form.dni.value.trim(), patente: form.patente.value.trim(), vehiculo: form.vehiculo.value.trim() });
      await recargarDatos(); cerrarModal(); toast('¡Listo! Ya sos parte de Bien Hecho'); S.vista = 'panel'; S.tab = 'negocio'; return render();
    }
    if (f === 'calificar'){
      const n = Number(form.n.value), txt = form.txt.value.trim(), idc = Number(form.dataset.id);
      if (form.dataset.tipo === 'trabajo'){ await S.api.calificarTrabajo(idc, n, txt); S.stats = await S.api.statsProfesionales(); }
      else { await S.api.calificarPedido(idc, n, txt); S.ratings = await S.api.ratingsMarket(); }
      cerrarModal(); toast('¡Gracias por calificar!'); return renderPanel();
    }
    if (f === 'entrar') return despuesDeEntrar(await S.api.entrar(form.email.value.trim(), form.password.value));
    if (f === 'registro'){
      const d = Object.fromEntries(new FormData(form));
      const r = await S.api.registrar(d);
      if (r.confirmar){ $('#msg-login').innerHTML = `<div class="exito">¡Listo! Te mandamos un email a ${esc(d.email)}. Confirmalo y después ingresá.</div>`; form.remove(); return; }
      return despuesDeEntrar(r.perfil, d.plan);
    }
    if (f === 'onboarding'){
      const d = Object.fromEntries(new FormData(form)); d.terminos_version = CONFIG.TERMINOS_VERSION; if (!d.avatar_url) delete d.avatar_url;
      const plan = d.plan; delete d.plan;
      return despuesDeEntrar(await S.api.registrarPerfil(d), plan);
    }
    if (f === 'perfil'){
      const d = Object.fromEntries(new FormData(form)); d.barrio_id = Number(d.barrio_id);
      S.perfil = await S.api.guardarPerfil(d); toast('Perfil guardado'); return render();
    }
  } catch(err){
    const box = $('#msg-login') || $('#msg-pub');
    if (box) box.innerHTML = `<div class="error">${esc(err.message)}</div>`; else toast(err.message);
  }
});

document.addEventListener('change', e => {
  if (e.target.name === 'zona' && e.target.closest('[data-f="buscar"]')){ S.f.zona = e.target.value; S.f.barrio = ''; S.f.q = e.target.form.q.value; renderMarket(); }
  if (e.target.dataset.aChange === 'orden'){ S.f.orden = e.target.value; pintarGrilla(); }
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') cerrarModal(); });
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName === 'IMG' && img.dataset.ic){ const d = document.createElement('div'); d.className = 'ph'; d.textContent = img.dataset.ic; img.replaceWith(d); }
}, true);

// =====================================================================
//  ARRANQUE
// =====================================================================
(async function iniciar(){
  $('#app').innerHTML = `<div style="display:grid;place-items:center;height:80vh">${logoSVG(60,'#173A2A','#E2622B')}</div>`;
  try{
    S.api = DEMO ? crearDemoApi() : await crearSupabaseApi();
    [S.barrios, S.perfil] = await Promise.all([S.api.barrios(), S.api.sesion()]);
    await recargarDatos();
    S.api.onAuth?.(async s => { const p = s ? await S.api.perfil() : null; if (p?.id !== S.perfil?.id){ S.perfil = p; S.miPro = p ? await S.api.miProfesional() : null; render(); } });
    if (!S.perfil){ const n = await S.api.usuarioSinPerfil(); if (n) setTimeout(() => abrirOnboarding(n), 50); }
  } catch(e){
    $('#app').innerHTML = `<div class="wrap page"><h1>No se pudo conectar</h1><p class="error">${esc(e.message)}</p><p class="sub">Revisá SUPABASE_URL y SUPABASE_ANON_KEY en la configuración, y que hayas corrido schema.sql.</p></div>`;
    return;
  }
  render();
  rutaHash();
})();
function rutaHash(){
  const h = location.hash.slice(1);
  if (h === 'terminos') terminos(); else if (h === 'privacidad') privacidad(); else if (h === 'como-funciona') comoFunciona();
  else if (h.startsWith('panel') && S.perfil){ S.vista = 'panel'; S.tab = h.split(':')[1] || 'resumen'; history.replaceState(null, '', location.pathname + location.search); render(); }
  else if (h === 'admin' && S.perfil?.is_admin){ S.vista = 'admin'; S.adminTab = 'premium'; history.replaceState(null, '', location.pathname + location.search); render(); }
}
window.addEventListener('hashchange', rutaHash);

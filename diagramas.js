  x// La geometría se calcula en coordenadas SVG, independiente del zoom y del tema.
const diagrama = {estado:null, mapa:false, pagina:0, ajustar:false, seleccionado:null}
function iniciarDiagrama(){
 Object.assign(diagrama,{estado:null,mapa:false,pagina:0,ajustar:false,seleccionado:null})
}
function textoCorto(s,n=24){
 const chars=Array.from(s)
 return chars.length>n?chars.slice(0,n-1).join('')+'…':s
}

// Cada subárbol ocupa un intervalo horizontal exclusivo. Las conexiones
// atraviesan solo el espacio libre entre dos niveles consecutivos.
function distribuirArbol(root,medir,plegados){
 const nodos=[],grupos=[]
 let alto=0
 function calcular(n){
  n.visible=plegados.has(n.id)?[]:n.kids
  n.texto=textoCorto(n.label)+(plegados.has(n.id)?' …':'')
  n.ancho=Math.max(46,medir(n.texto)+30)
  n.hijos=n.visible.reduce((s,h)=>s+calcular(h),0)
  n.espacio=Math.max(n.ancho+20,n.hijos)
  return n.espacio
 }
 function ubicar(n,x,y){
  n.x=x+n.espacio/2;n.y=y
  alto=Math.max(alto,y+42)
  nodos.push(n)
  let cursor=n.x-n.hijos/2
  for(const h of n.visible){ubicar(h,cursor,y+88);cursor+=h.espacio}
  if(n.visible.length)grupos.push(n)
 }
 const ancho=calcular(root)+28
 ubicar(root,14,42)
 return {nodos,grupos,ancho,alto}
}

// Agrupa símbolos para un mismo par de estados sin perder aristas.
function redDeEstados(k,filas,datos){
 const estados=new Map(),finales=new Map()
 function estado(id){
  if(!estados.has(id))estados.set(id,{id,salidas:new Map(),entradas:0})
  return estados.get(id)
 }
 if(k==='AFD')for(const [id,,token] of datos.Subconjuntos||[])if(token)finales.set(id,token)
 if(k==='Autómata LR')for(const [id,,accion] of datos.ACTION||[])if(accion==='ACCEPT')finales.set(id,'ACCEPT')
 if(k==='AFN'||k==='Mínimo')for(const [,,id,token] of datos[k]||filas)if(token)finales.set(id,token)
 for(const [origen,simbolo,destino] of filas){
  const desde=estado(origen),hasta=estado(destino)
  if(!desde.salidas.has(destino))desde.salidas.set(destino,new Set())
  desde.salidas.get(destino).add(simbolo)
  hasta.entradas++
 }
 for(const n of estados.values())n.final=finales.get(n.id)||''
 return estados
}

// Una aparición principal por estado. Los ciclos y destinos compartidos
// terminan en una referencia navegable en vez de cruzar ramas ajenas.
function bosqueEstados(estados,foco,pagina){
 const vistos=new Set(),raices=[],cola=[]
 function crear(id,simbolos=[],padre=null){
  const referencia=vistos.has(id)
  const n={estado:estados.get(id),referencia,simbolos,padre,hijos:[]}
  if(!referencia){vistos.add(id);cola.push(n)}
  return n
 }
 if(foco!==null){
  const root=crear(foco)
  for(const [id,simbolos] of [...root.estado.salidas].slice(pagina*5,pagina*5+5))
   root.hijos.push(crear(id,[...simbolos],root))
  return [root]
 }
 const orden=[...estados.values()].sort((a,b)=>Number(a.entradas>0)-Number(b.entradas>0))
 if(estados.has('0'))orden.unshift(estados.get('0'))
 let i=0
 for(const estado of orden){
  if(vistos.has(estado.id))continue
  raices.push(crear(estado.id))
  while(i<cola.length){
   const padre=cola[i++]
   for(const [id,simbolos] of padre.estado.salidas)
    padre.hijos.push(crear(id,[...simbolos],padre))
  }
 }
 return raices
}

function distribuirRed(raices,medir,esEstado,prefijo){
 const nodos=[],columnas=[],bandas=[]
 let y=22,ancho=0
 // Cada destino tiene su propio carril. Las etiquetas se reservan en
 // una columna distinta a la de los nodos y a la del distribuidor.
 function medirRama(n,d){
  const e=n.estado
  n.d=d;n.texto=textoCorto(prefijo+e.id,19)
  n.etiqueta=textoCorto(n.simbolos.join(' · '),25)
  n.ancho=Math.max(esEstado?56:72,medir(n.texto)+26)
  n.faja=n.padre?Math.max(40,medir(n.etiqueta)+22):0
  columnas[d]=Math.max(columnas[d]||0,n.ancho)
  bandas[d]=Math.max(bandas[d]||0,n.faja)
  nodos.push(n)
  for(const hijo of n.hijos)medirRama(hijo,d+1)
  if(n.hijos.length)n.y=(n.hijos[0].y+n.hijos.at(-1).y)/2
  else{n.y=y+38;y+=82}
 }
 for(const root of raices){medirRama(root,0);y+=20}
 const centros=[]
 let x=40
 columnas.forEach((w,d)=>{
  if(d)x+=bandas[d]+118
  centros.push(x+w/2);x+=w
 })
 for(const n of nodos){
  n.x=centros[n.d]
  if(n.padre)n.ex=n.x-columnas[n.d]/2-43-bandas[n.d]/2
  ancho=Math.max(ancho,n.x+n.ancho/2+34)
 }
 return {nodos,ancho,alto:y-4}
}

function graph(k,v,isTree,construccion=false){
 const ctx=document.createElement('canvas').getContext('2d')
 ctx.font='600 14px Consolas, monospace'
 const medir=s=>Math.ceil(ctx.measureText(s).width)
 const oscuro=document.body.classList.contains('dark')
 const pal=oscuro?{
  fondo:'#1c3041',linea:'#8daabe',tinta:'#e7f1f6',suave:'#bbcedb',
  azul:'#304f65',arena:'#53483e',verde:'#294b44',lila:'#414967',borde:'#7999ad',raiz:'#bcdced',inversa:'#18364c'
 }:{
  fondo:'#fffefa',linea:'#718ea2',tinta:'#213e52',suave:'#526b7b',
  azul:'#d7eaf5',arena:'#efe6d9',verde:'#dcece4',lila:'#e5e5f2',borde:'#91afbf',raiz:'#28516d',inversa:'#fffefa'
 }
 const {estado,mapa,pagina}=diagrama
 const esEstado=!['DAG','CFG'].includes(k)
 const prefijo=k==='Autómata LR'?'I':esEstado?'q':''
 let paths='',labels='',shapes='',w,h,model,red,actual
 const info=[],centros=new Map()
 function linea(d,flecha=false,punteada=false){
  paths+='<path d="'+d+'" fill="none" stroke="'+pal.linea+'" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"'+(flecha?' marker-end="url(#punta)"':'')+(punteada?' stroke-dasharray="5 5"':'')+'/>'
 }
 function punto(x,y){paths+='<circle cx="'+x+'" cy="'+y+'" r="2.75" fill="'+pal.linea+'"/>'}
 function texto(x,y,s,color=pal.tinta,size=14){
  return '<text x="'+x+'" y="'+y+'" font-family="Consolas,monospace" font-weight="600" font-size="'+size+'" text-anchor="middle" fill="'+color+'">'+esc(s)+'</text>'
 }
 function caja(x,y,width,height,r,fill,stroke=pal.borde){
  return '<rect x="'+(x-width/2)+'" y="'+(y-height/2)+'" width="'+width+'" height="'+height+'" rx="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="1.2"/>'
 }
 function nodo(n,titulo,forma){
  const id=info.push({n,titulo})-1
  shapes+='<g data-nodo="'+id+'" role="button" tabindex="0" aria-label="'+esc(titulo).replaceAll('"','&quot;')+'"><title>'+esc(titulo)+'</title>'+forma+'</g>'
 }
 if(isTree){
  model=distribuirArbol(tree(v,k),medir,construccion?new Set():fold)
  if(!construccion)for(const n of model.grupos){
   const hijos=n.visible,medio=n.y+44
   const izq=hijos[0].x,der=hijos.at(-1).x
   if(hijos.length===1)linea('M'+n.x+' '+(n.y+19)+' V'+(hijos[0].y-21),true)
   else{
    linea('M'+n.x+' '+(n.y+19)+' V'+medio)
    linea('M'+izq+' '+medio+' H'+der)
    punto(n.x,medio)
    for(const c of hijos)linea('M'+c.x+' '+medio+' V'+(c.y-21),true)
   }
  }
  for(const n of model.nodos){
   const fila=v[n.id],interno=n.kids.length>0
   const terminal=k==='CST'?!!fila[2]:!interno
   const fill=n.id===0?pal.raiz:!construccion&&fold.has(n.id)?pal.lila:terminal?pal.arena:pal.azul
   const detalle=(terminal?'Terminal':'Rama')+' · '+n.label+' · Línea '+fila.at(-1)+(interno?' · '+n.kids.length+' hijos':'')
   nodo(n,detalle,caja(n.x,n.y,n.ancho,38,terminal?18:10,fill)+texto(n.x,n.y+5,n.texto,n.id===0?pal.inversa:pal.tinta))
  }
  detail.textContent=model.nodos.length+' de '+v.length+' nodos · Celeste: ramas · Arena: hojas · Pulsa una rama para plegarla.'
  const abrir=btn('Desplegar',()=>{fold.clear();diagrama.ajustar=false;zoom=1;render()})
  abrir.disabled=!fold.size;if(!construccion)controls.append(abrir)
 }else{
  red=redDeEstados(k,v,data)
  actual=mapa||!esEstado?null:red.has(estado)?estado:red.keys().next().value
  if(actual!==null)diagrama.estado=actual
  const pag=actual===null?0:Math.min(pagina,Math.max(0,Math.ceil(red.get(actual).salidas.size/5)-1))
  model=distribuirRed(bosqueEstados(red,actual,pag),medir,esEstado,prefijo)
  for(const n of model.nodos){
   const {x,y,ancho,estado:e}=n
   if(!n.referencia)centros.set(e.id,n)
   const inicio=esEstado&&e.id==='0'
   const final=!!e.final
   const fill=inicio?pal.raiz:final?pal.verde:n.referencia?pal.lila:pal.azul
   const alto=esEstado?54:38
   let forma=caja(x,y,ancho,alto,esEstado?27:10,fill)
   if(final)forma+=caja(x,y,ancho-9,alto-9,22,'none',pal.linea)
   forma+=texto(x,y+5,n.texto,inicio?pal.inversa:pal.tinta)
   if(inicio&&!n.padre)linea('M'+(x-ancho/2-27)+' '+y+' H'+(x-ancho/2-3),true)
   if(n.referencia)forma+=texto(x+ancho/2+8,y-18,'↗',pal.suave,13)
   const trans=n.padre?prefijo+n.padre.estado.id+'  →  '+n.simbolos.join(' · ')+'  →  ':''
   nodo(n,trans+prefijo+e.id+(inicio?' · Inicial':'')+(final?' · Acepta '+e.final:'')+' · '+e.salidas.size+' destinos',forma)
   if(!n.hijos.length)continue
   const canal=x+ancho/2+32
   linea('M'+(x+ancho/2)+' '+y+' H'+canal)
   if(n.hijos.length>1){
    linea('M'+canal+' '+n.hijos[0].y+' V'+n.hijos.at(-1).y)
    punto(canal,y)
   }
   for(const c of n.hijos){
    const a=c.ex-c.faja/2,b=c.ex+c.faja/2
    linea('M'+canal+' '+c.y+' H'+(a-4),false,c.referencia)
    linea('M'+(b+4)+' '+c.y+' H'+(c.x-c.ancho/2-3),true,c.referencia)
    labels+='<g><title>'+esc(c.simbolos.join(' · '))+'</title>'+caja(c.ex,c.y,c.faja,29,8,pal.fondo,pal.borde)+texto(c.ex,c.y+4,c.etiqueta,pal.tinta,13)+'</g>'
   }
  }
  if(esEstado){
   controls.append(btn(mapa?'Por estado':'Mapa completo',()=>{diagrama.mapa=!mapa;diagrama.ajustar=false;zoom=1;render()}))
   const sel=document.createElement('select')
   sel.setAttribute('aria-label','Ir al estado')
   for(const e of red.values())sel.add(new Option(prefijo+e.id+(e.final?' · '+e.final:''),e.id))
   sel.value=diagrama.estado??red.keys().next().value
   sel.onchange=()=>ir(sel.value)
   controls.append(sel)
   if(actual!==null){
    const total=red.get(actual).salidas.size,max=Math.ceil(total/5)
    if(max>1){
     const paso=delta=>{diagrama.pagina=pag+delta;render()}
     const ant=btn('‹',()=>paso(-1)),sig=btn('›',()=>paso(1))
     ant.title='Destinos anteriores';sig.title='Más destinos'
     ant.disabled=pag===0;sig.disabled=pag+1>=max
     controls.append(ant,(pag+1)+' / '+max,sig)
    }
    detail.textContent=prefijo+actual+' · '+(red.get(actual).final?'Acepta '+red.get(actual).final+' · ':'')+total+' destinos · Doble borde: aceptación. Pulsa un destino para explorarlo.'
   }
  }
  if(actual===null)detail.textContent=red.size+' '+(esEstado?'estados':'nodos')+' · '+v.length+' transiciones · ↗ Referencia al mismo nodo. Pulsa para localizarlo.'
 }
 w=model.ancho;h=model.alto
 panel.innerHTML='<svg class="diagrama" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" aria-label="'+esc(k)+'"><defs><marker id="punta" markerUnits="userSpaceOnUse" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0L9 4.5L0 9Z" fill="'+pal.linea+'"/></marker></defs>'+paths+labels+shapes+'</svg>'
 const svg=panel.firstChild
 const porcentaje=document.createElement('output')
 const fit=()=>Math.min((panel.clientWidth-18)/w,(panel.clientHeight-18)/h,1.6)
 function centrar(n){
  panel.scrollLeft=n.x*zoom-panel.clientWidth/2
  panel.scrollTop=n.y*zoom-panel.clientHeight/2
 }
 function escala(z,guardar=true){
  const centro={x:(panel.scrollLeft+panel.clientWidth/2)/zoom,y:(panel.scrollTop+panel.clientHeight/2)/zoom}
  zoom=Math.min(5,Math.max(.001,z))
  svg.setAttribute('width',w*zoom);svg.setAttribute('height',h*zoom)
  porcentaje.textContent=(zoom<.01?'<1':Math.round(zoom*100))+' %'
  if(guardar)centrar(centro)
 }
 function manual(z){diagrama.ajustar=false;escala(z)}
 function ajustar(){diagrama.ajustar=true;escala(fit(),false)}
 controls.append(btn('−',()=>manual(zoom/1.2)),porcentaje,btn('+',()=>manual(zoom*1.2)),btn('Ajustar',ajustar),btn('1:1',()=>manual(1)))
 escala(diagrama.ajustar?fit():zoom===1?Math.max(.78,Math.min(1,fit())):zoom,false)
 if(isTree)panel.scrollLeft=(w*zoom-panel.clientWidth)/2
 const elementos=[...svg.querySelectorAll('[data-nodo]')]
 function marcar(i){
  svg.querySelector('.marcado')?.classList.remove('marcado')
  elementos[i].classList.add('marcado')
  detail.textContent=info[i].titulo
 }
 function ir(id){
  diagrama.estado=id;diagrama.pagina=0
  if(actual!==null){zoom=1;render();return}
  const n=centros.get(id)
  if(!n)return
  if(zoom<.7)manual(1)
  centrar(n);marcar(info.findIndex(o=>o.n===n))
 }
 let inicio=null,arrastre=false
 svg.onpointerdown=e=>{if(e.button===0){arrastre=false;inicio=[e.clientX,e.clientY,panel.scrollLeft,panel.scrollTop]}}
 svg.onpointermove=e=>{
  if(!inicio||!(e.buttons&1))return
  const dx=e.clientX-inicio[0],dy=e.clientY-inicio[1]
  if(!arrastre&&Math.hypot(dx,dy)<4)return
  arrastre=true;svg.setPointerCapture(e.pointerId)
  panel.scrollLeft=inicio[2]-dx;panel.scrollTop=inicio[3]-dy
 }
 svg.onpointerup=svg.onpointercancel=()=>{inicio=null}
 elementos.forEach((el,i)=>{
  const {n,titulo}=info[i]
  el.onmouseenter=()=>{if(!inicio&&!construccion)detail.textContent=titulo}
  function activar(){
   if(construccion){guia.saltar(n.id);return}
   if(isTree&&n.kids.length){
    const before=el.getBoundingClientRect()
    if(fold.has(n.id))fold.delete(n.id);else fold.add(n.id)
    render()
    const after=panel.querySelector('[data-tree="'+n.id+'"]')?.getBoundingClientRect()
    if(after){panel.scrollLeft+=after.left-before.left;panel.scrollTop+=after.top-before.top}
    detail.textContent=titulo
   }else if(!isTree&&(n.referencia||actual!==null&&n.padre))ir(n.estado.id)
   else marcar(i)
  }
  if(isTree)el.dataset.tree=n.id
  el.onclick=()=>{if(!arrastre)activar()}
  el.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();activar()}}
 })
 return {svg,model,elementos,centrar,pal}
}

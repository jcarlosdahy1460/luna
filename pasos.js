// Reproductor de las trazas generadas por Rust. El índice es la única
// posición de reproducción, tanto al avanzar como al volver atrás.
const guia={activa:false,i:0,ms:900,pausa:null,saltar:null}
function pausarGuia(){clearInterval(timer);guia.pausa?.()}
function reiniciarGuia(){
 pausarGuia()
 Object.assign(guia,{activa:false,i:0,pausa:null,saltar:null})
}
function mostrarGuia(k,filas,arbol){
 const motor=arbol?guiaArbol(k,filas):guiaAutomata(k)
 if(!motor.total){detail.textContent='No hay movimientos para esta entrada.';return}
 if(innerWidth<=740&&!document.body.classList.contains('expanded'))requestAnimationFrame(()=>panel.closest('article').scrollIntoView({block:'center'}))
 const barra=document.createElement('div')
 barra.className='barraPasos'
 const indice=document.createElement('output')
 const deslizar=document.createElement('input')
 deslizar.type='range';deslizar.min='1';deslizar.max=String(motor.total)
 deslizar.setAttribute('aria-label','Paso del recorrido')
 const velocidad=document.createElement('select')
 velocidad.setAttribute('aria-label','Velocidad de reproducción')
 for(const [ms,label] of [[1800,'0.5×'],[900,'1×'],[450,'2×'],[225,'4×']])velocidad.add(new Option(label,ms))
 velocidad.value=String(guia.ms)
 let jugando=false
 const inicio=btn('↺',()=>ir(0)),prev=btn('Anterior',()=>ir(guia.i-1))
 const play=btn('Reproducir',()=>jugando?pausarGuia():reproducir())
 const next=btn('Siguiente',()=>ir(guia.i+1)),fin=btn('Fin',()=>ir(motor.total-1))
 inicio.title='Reiniciar';inicio.setAttribute('aria-label','Reiniciar')
 play.className='playGuia'
 barra.append(inicio,prev,play,next,fin,velocidad,deslizar,indice)
 controls.append(barra)
 guia.pausa=()=>{jugando=false;play.textContent='Reproducir'}
 function ir(i,auto=false){
  if(!auto)pausarGuia()
  guia.i=Math.min(motor.total-1,Math.max(0,i))
  deslizar.value=String(guia.i+1)
  indice.textContent=(guia.i+1)+' / '+motor.total
  inicio.disabled=prev.disabled=guia.i===0
  fin.disabled=next.disabled=guia.i===motor.total-1
  play.disabled=motor.total<2
  if(next.disabled)pausarGuia()
  motor.pintar(guia.i)
  detail.scrollTop=0
 }
 function reproducir(){
  pausarGuia()
  if(next.disabled)ir(0)
  jugando=true;play.textContent='Pausa'
  timer=setInterval(()=>ir(guia.i+1,true),guia.ms)
 }
 guia.saltar=id=>ir(motor.indice.get(id))
 deslizar.oninput=()=>ir(Number(deslizar.value)-1)
 velocidad.onchange=()=>{guia.ms=Number(velocidad.value);if(jugando)reproducir()}
 ir(guia.i)
}

// El CST se reconstruye en postorden: SHIFT inserta una hoja, REDUCE
// reúne los hijos. El AST se emite en preorden en sem.rs.
function ordenArbol(k,root){
 const orden=[]
 function visitar(n){
  if(k!=='CST')orden.push(n)
  n.kids.forEach(visitar)
  if(k==='CST')orden.push(n)
 }
 visitar(root)
 return orden
}
function guiaArbol(k,filas){
 const {svg,model,elementos,centrar,pal}=graph(k,filas,true,true)
 const orden=ordenArbol(k,model.nodos[0])
 const indice=new Map(orden.map((n,i)=>[n.id,i]))
 const padres=new Map()
 for(const n of model.grupos)for(const h of n.visible)padres.set(h.id,n)
 const trazas=data.Traza||[]
 const enlaces=document.createElementNS(svg.namespaceURI,'g')
 enlaces.setAttribute('pointer-events','none')
 svg.insertBefore(enlaces,elementos[0])
 let anterior=-1
 elementos.forEach(el=>el.setAttribute('display','none'))
 // Conservamos las coordenadas del árbol final para que no salten las ramas.
 function pintar(i){
  const n=orden[i],p=padres.get(n.id)
  if(anterior>=0)elementos[orden[anterior].id].classList.remove('actualGuia')
  for(let j=Math.min(anterior,i)+1;j<=Math.max(anterior,i);j++){
   elementos[orden[j].id].setAttribute('display',j<=i?'inline':'none')
  }
  anterior=i
  let lineas=''
  function camino(d,flecha=false,activo=false){
   lineas+='<path fill="none" stroke="'+(activo?(pal.tinta):pal.linea)+'" stroke-width="'+(activo?2.5:1.6)+'" stroke-linejoin="round" stroke-linecap="round" d="'+d+'"'+(flecha?' marker-end="url(#punta)"':'')+'/>'
  }
  for(const a of model.grupos){
   if(indice.get(a.id)>i)continue
   const hijos=a.visible.filter(h=>indice.get(h.id)<=i)
   if(!hijos.length)continue
   const y=a.y+44,act=a===n||a===p
   camino('M'+a.x+' '+(a.y+19)+' V'+y,false,act)
   const izq=Math.min(a.x,hijos[0].x),der=Math.max(a.x,hijos.at(-1).x)
   if(izq!==der)camino('M'+izq+' '+y+' H'+der,false,act)
   for(const h of hijos)camino('M'+h.x+' '+y+' V'+(h.y-21),true,h===n||a===n)
  }
  enlaces.innerHTML=lineas
  const el=elementos[n.id]
  el.classList.add('actualGuia')
  const r=el.getBoundingClientRect(),box=panel.getBoundingClientRect()
  if(r.left<box.left+14||r.right>box.right-22||r.top<box.top+12||r.bottom>box.bottom-24)centrar(n)
  const linea=filas[n.id].at(-1)
  const accion=k==='CST'?trazas[i]:null
  const texto=accion?accion[4]+' · '+(accion[5]||'Incorpora «'+n.label+'»'):p?'Añadir «'+n.label+'» a «'+p.label+'»':'Crear la raíz «'+n.label+'»'
  detail.textContent='Línea '+linea+' · '+texto+(i===orden.length-1?' · Árbol completo':'')
 }
 return {total:orden.length,indice,pintar}
}

function guiaAutomata(k){
 const lr=k==='Autómata LR',afn=k==='AFN',min=k==='Mínimo'
 const pasos=data[lr?'Movimientos LR':'Movimientos']||[]
 const sets=new Map((data.Subconjuntos||[]).map(([id,s])=>[id,s.match(/\d+/g)||[]]))
 const finales=new Set((data.AFN||[]).filter(x=>x[3]).map(x=>x[2]))
 const visor=document.createElement('div')
 visor.className='visorPasos'
 panel.append(visor)
 const caracteres=Array.from(src.value)
 const simbolo=c=>({' ':'ESP','\n':'↵','\t':'⇥','\r':'␍'}[c]||c)
 function cinta(items,pos){
  return items.slice(Math.max(0,pos-3),pos).map(x=>'<span>'+esc(simbolo(x))+'</span>').join('')+
   '<strong>'+esc(simbolo(items[pos]??'$'))+'</strong>'+
   items.slice(pos+1,pos+6).map(x=>'<span>'+esc(simbolo(x))+'</span>').join('')
 }
 function estado(ids,actual,fin){
  return '<div class="grupoEstado"><small>'+(actual?'Actual':'Origen')+'</small><div class="estadosPaso">'+
   ids.map(id=>'<span class="estadoPaso '+(actual?'vigente ':'')+((afn?finales.has(id):fin)?'acepta':'')+'">'+(id===''?'∅':(lr?'I':'q')+esc(id))+'</span>').join('')+'</div></div>'
 }
 const esFinal=new Set((data.ACTION||[]).filter(x=>x[2]==='ACCEPT').map(x=>x[0]))
 function pintar(i){
  const paso=pasos[i]
  let origen,destino,op,mensaje,entrada,extra='',aceptado=false,anteriorFinal=false
  if(lr){
   const [,cima,desde,s,hasta,accion,lexema,l]=paso
   const traza=data.Traza[i],reduce=accion.startsWith('REDUCE')
   origen=[desde];destino=[hasta]
   op=reduce?'GOTO · '+s:accion.startsWith('SHIFT')?'SHIFT · '+s:accion
   aceptado=esFinal.has(hasta);anteriorFinal=esFinal.has(desde)
   mensaje='Línea '+l+' · '+accion+' · '+(reduce?(cima===desde?'GOTO desde I'+desde+'. ':'Desapilar desde I'+cima+' hasta I'+desde+'. ')+traza[5]:accion==='ACCEPT'?'Entrada aceptada':accion==='ERROR'?'Sin acción para «'+lexema+'»':'Consumir «'+lexema+'» y entrar en I'+hasta)
   entrada=cinta(traza[3].split(' '),0)
   extra='Pila antes de '+accion+'  '+traza[1]
  }else{
   const [inicio,pos,ch,a,b,ma,mb,clase,token]=paso
   const error=b===''
   const actual=caracteres[Number(pos)]??ch
   entrada=cinta(caracteres,Number(pos))
   op=simbolo(actual)
   origen=[min?ma:a];destino=[min?mb:b]
   aceptado=!!token&&!error
   anteriorFinal=!!data.Subconjuntos?.[Number(a)]?.[2]
   mensaje='Posición '+pos+' · '+(inicio===pos?'Nuevo lexema · ':'')+(error?'Sin transición válida':aceptado?'Acepta '+token:'Lectura en curso')
   if(afn){
    const activos=new Set(sets.get(a)||[])
    const arcos=data.AFN.filter(([de,c])=>activos.has(de)&&clase.includes(c))
    origen=error?[...activos]:[...new Set(arcos.map(x=>x[0]))]
    destino=sets.get(b)||['']
    extra=error?'No hay estados alcanzables':'Desde '+activos.size+' estados activos · mover a {'+[...new Set(arcos.map(x=>x[2]))].join(', ')+'} y aplicar la cerradura ε'
    mensaje+=' · Origen muestra los estados con transición aplicable.'
   }else extra=error?'El escáner se reinicia en el siguiente carácter.':'Clase '+clase+' · '+(a===b?'Bucle en el mismo estado':'Transición del autómata')
  }
  visor.innerHTML='<div class="cintaEntrada">'+entrada+'</div><div class="flujoPaso">'+estado(origen,false,anteriorFinal)+'<div class="flechaPaso"><b>'+esc(op)+'</b><i></i></div>'+estado(destino,true,aceptado)+'</div><div class="pilaPaso">'+esc(extra)+'</div>'
  detail.textContent=mensaje
  panel.scrollTop=0
 }
 return {total:pasos.length,pintar}
}


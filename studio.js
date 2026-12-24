const symbols={
 home:'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 code:'M8 6L2 12L8 18M16 6L22 12L16 18M14 3L10 21',
 lex:'M4 5H20M4 10H14M4 15H9M20 20L17 17M18 14A4 4 0 1 1 10 14A4 4 0 1 1 18 14',
 syntax:'M9 3H6V9L3 12L6 15V21H9M15 3H18V9L21 12L18 15V21H15',
 tree:'M9 3H15V8H9ZM12 8V12H5V16M12 12H19V16M2 16H8V21H2ZM16 16H22V21H16Z',
 check:'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM8 12L11 15L16 9',
 layers:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
 tune:'M3 7H8M12 7H21M3 17H13M17 17H21M8 5H12V9H8ZM13 15H17V19H13Z',
 cube:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22M8 5L16 10',
 vm:'M3 4H21V17H3ZM8 21H16M12 17V21M7 8L10 11L7 14M13 14H17',
 history:'M3 4V10H9M3 10A9 9 0 1 1 5 18M12 7V12L16 14',
 open:'M2 19V5H9L11 8H20V11M2 19L5 11H22L19 19Z',
 save:'M4 3H17L21 7V21H3V3ZM8 3V9H16V3M8 20V14H16V20',
 plus:'M12 4V20M4 12H20',arrow:'M3 12H21M14 5L21 12L14 19',
 search:'M17 10A7 7 0 1 1 3 10A7 7 0 1 1 17 10M15 15L21 21',
 clear:'M3 6H21M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
 play:'M6 4L20 12L6 20Z',moon:'M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z',
 term:'M4 6L10 12L4 18M12 18H20',file:'M5 2H14L20 8V22H5ZM14 2V8H20M9 13H16M9 17H14',
 menu:'M3 5H21V19H3ZM9 5V19',loop:'M4 10A8 8 0 0 1 19 7L21 10M21 4V10H15M20 14A8 8 0 0 1 5 17L3 14M3 20V14H9',
 math:'M4 7H12M8 3V11M15 7H22M5 15L11 21M5 21L11 15M15 16H22M15 20H22',
 warn:'M12 3L22 21H2ZM12 10V14M12 17V17.5', entry:'M14 4H21V20H14M2 12H16M10 6L16 12L10 18'
}
function glyph(key){return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+symbols[key]+'"/></svg>'}
function decorate(){
 for(let el of document.querySelectorAll('[data-icon]'))el.insertAdjacentHTML('afterbegin',glyph(el.dataset.icon))
 paisaje($('landscape'))
 $('mini').getContext('2d').drawImage($('landscape'),1350,0,1100,920,0,0,440,368)
}
const phaseSymbols=['lex','syntax','tree','check','layers','tune','cube','vm','history']
const phaseTitles=['Análisis léxico','Análisis sintáctico','Árboles','Análisis semántico','Código intermedio','Optimización','Código objeto','Máquina virtual','Registro']
function workspace(i=phase){
 $('heading').textContent='Espacio de trabajo';if(innerWidth<=900)document.body.classList.remove('compact');
 document.body.classList.remove('welcome')
 if(i!==phase)select(i)
 else if(panel.querySelector('svg'))render()
}
function home(){pausarGuia();$('heading').textContent='Inicio';if(innerWidth<=900)document.body.classList.remove('compact');clearInterval(timer);document.body.classList.add('welcome');showExamples()}
function showExamples(){
 const cards=$('cards');cards.replaceChildren()
 const info=[
 ['math','Variables y condiciones','Operaciones y una decisión con if y else.'],
 ['layers','Listas y ciclos','Recorre valores y acumula la suma.'],
 ['loop','Recursión','Calcula el factorial con llamadas anidadas.'],
 ['entry','Entrada de datos','Lee un valor y escribe un saludo.'],
 ['warn','Detectar errores','Localiza la línea que impide compilar.'],
 ['search','Diagnóstico','Explora los mensajes del compilador.'],
 ['code','Expresiones','Experimenta con la prioridad de operadores.']]
 for(let [i,name] of Object.keys(samples).entries()){
 const [ic,title,desc]=info[i]
 const b=btn('',()=>{examples.value=name;workspace(0);examples.onchange()})
 b.innerHTML='<span class="tile">'+glyph(ic)+'</span><span><b>'+esc(i===0?title:name)+'</b><small>'+esc(i===6&&language.value==='C'?'Identifica un carácter inválido.':i===3&&language.value!=='Python'?'Lee un nombre y escribe un saludo.':desc)+'</small></span>'+glyph('arrow')
 cards.append(b)}
 $('sampleLang').textContent=language.value
}
function toggleSidebar(){document.body.classList.toggle('compact')}
function blank(){workspace(0);edit('');src.focus()}
function iniciarTema(){
 const selector=$('temaLuna')
 const sistema=window.matchMedia('(prefers-color-scheme: dark)')
 const clave='luna.tema'
 try{
  const elegido=localStorage.getItem(clave)
  if(['light','dark','system'].includes(elegido))selector.value=elegido
 }catch{ /* El tema también funciona con almacenamiento deshabilitado. */ }
 function aplicar(){
  const oscuro=selector.value==='system'?sistema.matches:selector.value==='dark'
  const cambio=oscuro!==document.body.classList.contains('dark')
  document.body.classList.toggle('dark',oscuro)
  selector.title=selector.value==='system'?'Sistema · '+(oscuro?'Oscuro':'Claro'):selector.selectedOptions[0].text
  if(cambio&&panel.querySelector('svg'))render()
 }
 selector.onchange=()=>{
  try{localStorage.setItem(clave,selector.value)}catch{}
  aplicar()
 }
 sistema.addEventListener('change',()=>{if(selector.value==='system')aplicar()})
 aplicar()
}
function bindDivider(){
 const bar=$('divider'),root=document.querySelector('main')
 function move(p){root.style.setProperty('--split',Math.min(65,Math.max(28,p))+'%')}
 bar.onpointerdown=e=>bar.setPointerCapture(e.pointerId)
 bar.onpointermove=e=>{if(bar.hasPointerCapture(e.pointerId)){const r=root.getBoundingClientRect();move((e.clientX-r.left)/r.width*100)}}
 bar.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();move(parseFloat(root.style.getPropertyValue('--split')||42)+(e.key==='ArrowLeft'?-3:3))}}
 bar.ondblclick=()=>move(42)
}

symbols.expand='M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15'
symbols.shrink='M9 3V9H3M21 9H15V3M15 21V15H21M3 15H9V21'
function expandPanel(){
 const big=document.body.classList.toggle('expanded')
 const toggle=$('expand')
 toggle.title=big?'Restaurar panel (Esc)':'Ampliar panel'
 toggle.setAttribute('aria-label',toggle.title)
 toggle.innerHTML=glyph(big?'shrink':'expand')
 if(panel.querySelector('svg')){zoom=1;render()}
}
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!findbox.open){
 if(document.body.classList.contains('expanded'))expandPanel()
 if(innerWidth<=900)document.body.classList.remove('compact')
 }
})


function verPrompt(){
 pausarGuia()
 if(innerWidth<=900)document.body.classList.remove('compact')
 $('estadoPrompt').textContent=''
 $('promptLuna').showModal()
}
async function copiarPrompt(){
 const texto=$('textoPrompt'),estado=$('estadoPrompt')
 try{
  await navigator.clipboard.writeText(texto.textContent)
  estado.textContent='Copiado'
 }catch{
  const seleccion=window.getSelection()
  seleccion.selectAllChildren(texto)
  estado.textContent=document.execCommand('copy')?'Copiado':'Texto seleccionado. Pulsa Ctrl+C.'
 }
}

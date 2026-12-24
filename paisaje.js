// Panorama local, generado una sola vez a doble resolución.
function paisaje(canvas){
 const c=canvas.getContext('2d')
 canvas.width=2640;canvas.height=920;c.scale(2,2)
 let seed=47
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const rect=(color,x,y,w,h)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 const circle=(color,x,y,r)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fill()}
 const grad=(a,b,...colors)=>{const g=c.createLinearGradient(0,a,0,b);colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));return g}
 const poly=(color,points)=>{c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.closePath();c.fillStyle=color;c.fill()}
 rect(grad(0,330,'#739db9','#b6d6e6','#f4ece0'),0,0,1320,460)
 for(let i=0;i<340;i++)circle('#ffffff9c',rand()*1320,rand()*210,rand()*.93)
 let halo=c.createRadialGradient(953,167,95,953,167,280)
 halo.addColorStop(0,'#fff9e588');halo.addColorStop(1,'#fff8df00')
 circle(halo,953,167,280);circle('#fff9ea',953,167,111)
 c.save();c.clip()
 for(let i=0;i<650;i++)circle('#bdb5a507',835+rand()*230,50+rand()*230,rand()**3*26)
 c.restore()
 for(let i=0;i<50;i++){let x=500+rand()*900,y=110+rand()*160;c.fillStyle='#fffaf42a';c.beginPath();c.ellipse(x,y,rand()*120,rand()*2.3,-.03,0,Math.PI*2);c.fill()}
 // Las crestas se subdividen para conservar los picos al variar la escala.
 function ridge(points,color,rough,pines=0,floor=461){
 let path=[]
 function split(a,b){if(b[0]-a[0]<1.4){path.push(a);return}
 let m=[(a[0]+b[0])/2,(a[1]+b[1])/2+(rand()-.5)*rough*Math.pow(b[0]-a[0],.67)]
 split(a,m);split(m,b)}
 for(let i=1;i<points.length;i++)split(points[i-1],points[i])
 poly(color,[...path,points.at(-1),[points.at(-1)[0],floor],[points[0][0],floor]])
 if(pines)for(let [x,y] of path){
 let h=(.14+rand()**3)*pines*(.25+Math.abs(x-950)/420)
 if(h<1)continue
 rect(color,x-h*.009,y-h,h*.018,h+1)
 for(let t=1;t<8;t++){let w=h*(.018+.014*t)*(.7+rand()*.55),z=y-h+t*h*.113
 poly(color,[[x,z-h*.15],[x-w,z+h*.12],[x,z+.05*h],[x+w,z+h*.12]])}
 }}
 ridge([[0,196],[460,254],[621,164],[700,213],[778,172],[873,241],[923,218],[988,246],[1125,141],[1180,169],[1260,109],[1321,150]],grad(130,301,'#7798aa','#d3dadd'),.88)
 ridge([[0,170],[425,221],[520,184],[733,260],[816,237],[945,289],[1100,230],[1210,180],[1321,188]],grad(175,310,'#587e96','#b1c6cf'),.56,3)
 ridge([[0,185],[425,193],[617,264],[746,281],[875,315],[991,316],[1110,270],[1215,251],[1321,176]],grad(218,319,'#345973','#7798ab'),.47,8)
 rect(grad(310,460,'#c5d7de','#7599ad','#4d7188'),0,310,1320,150)
 for(let i=0;i<1500;i++){let y=rand()*150;rect(rand()>.5?'#eaffff30':'#284c6218',rand()*1320,310+y,rand()*44,.25+rand()*.7)}
 for(let i=0;i<240;i++){let y=rand()*150;rect('#fff4d979',952+(rand()-.5)*(80+y*.8),310+y,rand()*34,.8)}
 ridge([[0,221],[470,263],[667,299],[789,343],[879,354],[886,356]],'#43667b',.27,15,357)
 ridge([[1023,367],[1087,350],[1168,314],[1321,250]],'#34566c',.28,24,368)
 // Reflejo del bosque en la orilla.
 ridge([[0,315],[462,276],[600,340],[778,386],[840,434],[920,465],[1321,465]],'#28485e',.48,43)
 ridge([[1000,469],[1097,428],[1180,386],[1321,328]],'#203f54',.5,72)
 // Aves sobre el valle.
 c.strokeStyle='#35556a';c.lineWidth=1.8
 for(let [x,y,w] of [[754,112,11],[789,94,7],[811,121,6],[728,98,5]]){
 c.beginPath();c.moveTo(x-w,y-4);c.quadraticCurveTo(x-2,y-4,x,y);c.quadraticCurveTo(x+3,y-6,x+w,y-6);c.stroke()}
 let fade=c.createLinearGradient(0,0,790,0)
 fade.addColorStop(0,'#e0edf1');fade.addColorStop(.38,'#e0edf1fa');fade.addColorStop(.66,'#dfecf1dc');fade.addColorStop(1,'#dcecf000')
 rect(fade,0,0,1320,460)
 let pixels=c.getImageData(0,0,2640,920),buf=pixels.data
 for(let i=0;i<buf.length;i+=4){let noise=(rand()-.5)*12;buf[i]+=noise;buf[i+1]+=noise;buf[i+2]+=noise}
 c.putImageData(pixels,0,0)
}

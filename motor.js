onmessage=async ({data})=>{
 try{
  const bytes=new TextEncoder().encode(data)
  if(bytes.length>500000)throw Error('El programa supera el límite de 500 KB.')
  const res=await fetch('./luna.wasm')
  const {instance:{exports:mod}}=await WebAssembly.instantiate(await res.arrayBuffer())
  const ptr=mod.reservar(bytes.length)
  new Uint8Array(mod.memory.buffer,ptr,bytes.length).set(bytes)
  const start=mod.ejecutar()
  postMessage(new TextDecoder().decode(new Uint8Array(mod.memory.buffer,start,mod.longitud())))
 }catch(e){postMessage('Errores\0'+e.message)}
}

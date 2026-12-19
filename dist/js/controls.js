export const groups=[
 ['Vault Sesh',[['DNA Hub','hub',0],['Founder Vault','founder'],['Card Lab','lab'],['Collections','collections']]],
 ['Smoke Sesh',[['Smoke Lobby','smokesesh',1],['Hall of Fame','foyer'],['Sports Pavilion','stadium'],['Motor Hall','circuit',6],['Dirt Wing','dirt'],['Fossil Gallery','fossils',7],['Museum Hangar','hangar'],['Slide Tower','slides'],['Galaxy Terrace','terrace',8]]],
 ['SMOKED Streetz',[['7v7 video game','stadium',2],['Card game','collections',3]]],
 ['Tech Sesh',[['Founder studio','techsesh',4]]],
 ['Liquid Glass',[['Glasses and displays','glasses',5]]]
]
export function controls(jump,asset){
 const el=id=>document.getElementById(id),d=el('drawer'),content=el('drawerbody')
 function reset(title){d.classList.remove("large");
  d.querySelectorAll('video').forEach(v=>v.pause());content.replaceChildren();el('drawername').textContent=title
  if(!d.open)d.showModal();d.scrollTop=0
 }
 function button(text,fn){let b=document.createElement('button');b.textContent=text;b.onclick=fn;content.append(b);return b}
 function directory(g){
  reset(g[0])
  for(const [name,img,i] of g[1]){
   const b=button(name,()=>{if(i!=null){d.close();jump(i)}else{
    reset(name);const pic=new Image();pic.src=asset('img/'+img+(img==='hub'?'.webp':'.jpg'));pic.alt=name;content.append(pic);button('← '+g[0],()=>directory(g))
   }})
   const pic=new Image();pic.src=asset('img/'+img+(img==='hub'?'.webp':'.jpg'));pic.alt='';b.prepend(pic)
  }
  button('All groups',all)
 }
 function all(){reset('Explore the estate');for(const g of groups)button(g[0],()=>directory(g))}
 for(const b of document.querySelectorAll('[data-jump]'))b.onclick=()=>jump(Number(b.dataset.jump))
 glassUI(reset,button,content,d,directory);el('groups').onclick=all;el('smoke').onclick=()=>directory(groups[1])
 el('feed').onclick=()=>{
  reset('Smoke Sesh feed')
  for(const [text,file] of [['Inside the lounge · Walkthrough excerpt','lounge'],['Street football · Walkthrough excerpt','street']]){
   const p=document.createElement('p');p.textContent=text
   const v=document.createElement('video');v.controls=true;v.playsInline=true;v.muted=true;v.preload='metadata';v.src=asset('media/'+file+'.mp4')
   v.onplay=()=>d.querySelectorAll('video').forEach(other=>{if(other!==v)other.pause()})
   content.append(p,v)
  }
 }
 d.onclose=()=>content.replaceChildren();el('dismiss').onclick=()=>d.close()
 let active=false
 if(navigator.vibrate){const b=el('pulse');b.hidden=false;b.onclick=()=>{active=!active;b.textContent=active?'Haptics on':'Haptics off';b.setAttribute('aria-pressed',String(active));if(active)navigator.vibrate(14)}}
 return ()=>{if(active)navigator.vibrate(12)}
}

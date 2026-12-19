const photoReady=Promise.all(photos.map((_,i)=>loadPhoto(i))).then(()=>true).catch(e=>{console.error("Photo",e);return false})
function glassUI(reset,button,content,d,directory){
 const by=id=>document.getElementById(id)
 const destinations=['','smokesesh.ai','smokedstreetz.ai','smokedstreetz.ai','techsesh.ai']
 function link(host){
  let a=document.createElement('a');a.textContent='Visit '+host+' ↗';a.href='https://'+host+'/';a.target='_blank';a.rel='noopener noreferrer';a.className='portal';content.append(a)
 }
 function portal(i){
  const group=groups[i]
  reset(group[0]);if(i)link(destinations[[0,1,2,4][i]])
  if(i===3){const p=document.createElement('p');p.textContent='SoClean Social is part of Tech Sesh.';content.append(p)}
  button('Explore rooms in Vault Sesh',()=>directory(group))
  button('← Liquid Glass',menu)
 }
 function menu(){
  reset('Liquid Glass')
  button('Personal overview',overview)
  for(let i=1;i<=3;i++)button(['','SMOKESESH.ai','SMOKEDSTREETZ.ai','TECHSESH.ai · SoClean Social'][i],()=>portal(i))
  button('All rooms',()=>by('groups').click())
 }
 function overview(){
  reset('Your vault')
  button('25 cards · 18 photographed backs',gallery)
  button('Smoke Sesh · Watch clips',()=>by('feed').click())
  button('Liquid Glass · Company sites',menu)
  button('Close overview',()=>d.close())
 }
 async function gallery(){
  reset('My collection');d.classList.add('large')
  let q=document.createElement('input'),grid=document.createElement('div')
  q.type='search';q.placeholder='Search 25 cards by name, team or set';q.setAttribute('aria-label','Search cards')
  grid.className='photoGrid';content.append(q,grid);grid.textContent='Loading photos…'
  if(!await photoReady){grid.textContent='Unable to load photos.';return}
  function filter(){
   grid.replaceChildren()
   cards.forEach((c,i)=>{
    if(!(c.name+' '+c.set+' '+c.team).toLowerCase().includes(q.value.toLowerCase()))return
    const b=document.createElement('button'),im=new Image(),meta=document.createElement('small')
    im.src=c.front;im.alt='';meta.textContent=c.set;b.append(im,c.name,meta);grid.append(b);b.onclick=()=>view(i)
   })
   if(!grid.children.length)grid.textContent='No cards found.'
  }
  q.oninput=filter; filter()
 }
 function view(i){
  const c=cards[i];reset(c.name);d.classList.add('large')
  let back=false,full=false
  const frame=document.createElement('div'),im=new Image(),p=document.createElement('p'),row=document.createElement('div')
  row.className='actions';frame.className='zoom';im.className='detail';frame.append(im);content.append(frame,p,row)
  function action(label,fn){let b=button(label,fn);row.append(b);return b}
  action('‹',()=>view((i+24)%25))
  const flip=action('Flip',()=>{back=!back;full=false;show()});flip.hidden=!c.reverse
  const photo=action('Original',()=>{full=!full;show()})
  action('Gallery',gallery);action('›',()=>view((i+1)%25))
  im.onclick=()=>im.classList.toggle('big')
  function show(){
   im.classList.remove('big');im.src=full?photos[back?4:c.p]:back?c.reverse:c.front
   im.alt=c.name+(back?' back':' front');photo.textContent=full?'Card':'Original'
   p.textContent=c.team+' · '+c.set+' · '+(back?'Back':c.reverse?'Front':'Front only')
  }
  show()
 }
 by('glassMenu').onclick=menu;by("personal").onclick=menu
 by('mycards').onclick=gallery;by('roomGlass').onclick=menu
 by('sheetGlass').onclick=menu
 window.cardView=view
}

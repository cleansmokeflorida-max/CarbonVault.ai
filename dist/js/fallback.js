function flatMode(){
 const by=id=>document.getElementById(id)
 const v=by('home-video'), home=by('home'), flat=by('flat')
 let riding=false, idx=-1, ready=false
 document.querySelector('.rail').hidden=true
 by('toggle-sound').hidden=true
 by('gate-status').textContent='2D preview'
 const pulse=controls(i=>{if(!riding)ride();scrollTo(0,(i+1)*innerHeight);display(i)},asset)
 function display(i){
  if(i===idx)return
  idx=i;by('previews').hidden=i>=0;flat.hidden=false;flat.style.backgroundImage='linear-gradient(0deg,#000b,transparent 50%),url("'+asset(i<0?'img/lift.webp':'img/'+ROOMS[i].imgs[0]+([0,5].includes(i)?'.webp':'.jpg'))+'")'
  by('level').textContent=i<0?'Glass elevator · Scroll to explore':ROOMS[i].name
  by('getoff').hidden=i<0;by('getoff').textContent='Room details';pulse()
 }
 function hold(){if(!ready){v.pause();home.classList.add('ready');by('home-title').classList.add('on')}}
 function ride(){if(riding)return;riding=true;v.pause();home.classList.remove('on');document.body.classList.remove('locked');by('dock').hidden=false;idx=-2;scrollTo(0,0);display(-1)}
 by('skip').onclick=()=>{v.currentTime=6.6;hold()};v.ontimeupdate=()=>{if(!ready&&v.currentTime>=6.6)hold();if(ready&&v.currentTime>=10.5)ride()}
 for(const id of ['enter-sound','enter-quiet']){const b=by(id);b.disabled=false;b.onclick=()=>{by('gate').classList.add('gone');home.classList.add('on');v.muted=id==='enter-quiet';v.play().catch(hold);setTimeout(()=>{if(!ready)hold()},9000)}}
 by('open-vault').onclick=()=>{ready=true;home.classList.remove('ready');v.play().catch(ride);setTimeout(ride,4300)}
 by('open-rooms').onclick=()=>by('groups').click()
 by('getoff').onclick=()=>{by('drawername').textContent=ROOMS[idx].name;by('drawerbody').textContent=ROOMS[idx].line;by('drawer').showModal()}
 window.addEventListener('scroll',()=>{if(riding)display(Math.max(-1,Math.min(8,Math.round(scrollY/innerHeight)-1)))})
 document.body.style.height='1000vh'
}

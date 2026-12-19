// A continuous double helix outside the pod. Heights are world coordinates.
export function installStrand(T, scene, floor, top, reduced) {
 const group=new T.Group(), core=new T.Group()
 group.position.set(.86,0,-3.65);group.add(core);scene.add(group)
 const low=floor-36, high=top+130, radius=.495, wave=2*Math.PI/5.3
 function point(y,a){return new T.Vector3(radius*Math.cos(y*wave+a),y,radius*Math.sin(y*wave+a))}
 for(let side=0;side<2;side++){
  const path=new T.CatmullRomCurve3(Array.from({length:1301},(_,j)=>point(low+(high-low)*j/1300,side*Math.PI)))
  for(const [width,alpha] of [[.038,1],[.079,.23],[.14,.065]]){
   const tube=new T.Mesh(new T.TubeGeometry(path,1800,width,6,false),new T.MeshBasicMaterial({color:side?0xae83ff:0x57eaff,transparent:true,opacity:alpha,blending:T.AdditiveBlending,depthWrite:false}))
   core.add(tube)
  }
 }
 const rung=new T.InstancedMesh(new T.CylinderGeometry(.012,.012,radius*2,5),new T.MeshBasicMaterial({color:0x9dd3ff,transparent:true,opacity:.62}),Math.floor((high-low)/.235))
 const unit=new T.Vector3(0,1,0),m=new T.Object3D()
 for(let i=0;i<rung.count;i++){
  let y=low+i*.235;m.position.set(0,y,0)
  m.quaternion.setFromUnitVectors(unit,point(y,0).sub(m.position).normalize());m.updateMatrix();rung.setMatrixAt(i,m.matrix)
 }
 core.add(rung)
 for(const [y,r] of [[floor+.01,.82],[top+1,1.06]]){
  const collar=new T.Mesh(new T.TorusGeometry(r,.035,8,64),new T.MeshBasicMaterial({color:0xf2c780}))
  collar.rotation.x=Math.PI/2;collar.position.y=y;group.add(collar)
 }
 const stars=new T.BufferGeometry(),coords=[]
 for(let i=0;i<3200;i++){
  const a=i*2.39996,r=15+Math.random()*88
  coords.push(r*Math.cos(a),top+5+Math.random()*140,r*Math.sin(a))
 }
 stars.setAttribute('position',new T.Float32BufferAttribute(coords,3))
 group.add(new T.Points(stars,new T.PointsMaterial({color:0xc4dfff,size:.105})))
 const tiles=[],cast=new T.Raycaster(),uv=new T.Vector2()
 const rim=new T.MeshBasicMaterial({color:0xefcd88}),plane=new T.PlaneGeometry(.52,.728)
 const edge=new T.BoxGeometry(.555,.763,.025)
 photoReady.then(ok=>{
  if(!ok)return
  cards.forEach((card,i)=>{
   const y=top-1-i*(top-floor-4)/24,id=(i+13)%25
   const holder=new T.Group(),frame=new T.Mesh(edge,rim)
   holder.add(frame)
   const tex=new T.TextureLoader().load(cards[id].front)
   const tile=new T.Mesh(plane,new T.MeshBasicMaterial({map:tex}))
   tile.position.z=.02;tile.userData.id=id;holder.add(tile);holder.position.y=y;group.add(holder);tiles.push(tile)
  })
 })
 const render=(time,visible)=>{
  group.visible=visible;if(!reduced)core.rotation.y=time*.55
  tiles.forEach(t=>{
   const h=t.parent,th=h.position.y*wave+core.rotation.y
   h.position.x=.57*Math.cos(th);h.position.z=.57*Math.sin(th);h.rotation.y=-.24-.2*Math.cos(th)
  })
 }
 render.pick=(x,y,cam)=>{
  if(!group.visible)return false
  uv.set(2*x/innerWidth-1,1-2*y/innerHeight);cast.setFromCamera(uv,cam)
  const hit=cast.intersectObjects(tiles,false)[0];if(!hit)return false
  window.cardView(hit.object.userData.id);return true
 }
 return render
}

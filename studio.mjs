// A cutaway night studio, built from the room in the public demo. — GPT-6.3 Astra
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {detailControl} from './quality.mjs';

const PI=Math.PI, tau=2*PI, V=T.Vector3;

// Texture work stays in the scene. All art is generated locally from paths and light. — GPT-6.3 Astra
function surface(width,height,draw) {
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d');
  draw?.(ctx,width,height);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;
  return {ctx,texture};
}

export function createStudio(canvas,art){
  const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true});
  renderer.setClearColor(0,0);
  const scene=new T.Scene();
  const camera=new T.PerspectiveCamera(29,4/3,.1,50);
  const materials=new Map(), shapes=new Map();
  let seed=7349;
  const random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  function group(parent,x=0,y=0,z=0) {
    const o=new T.Group();o.position.set(x,y,z);parent.add(o);return o;
  }
  const room=group(scene);
  const decor=group(room);
  const basic=(color,map)=>new T.MeshBasicMaterial({color,map:map||null});
  function mat(tint){
    if(typeof tint!=='string')return tint;
    if(!materials.has(tint))materials.set(tint,new T.MeshPhongMaterial({color:tint,shininess:20,specular:0x161221}));
    return materials.get(tint);
  }
  function mesh(p,geo,tint,x,y,z){
    const o=new T.Mesh(geo,mat(tint));o.position.set(x,y,z);p.add(o);return o;
  }
  const sphere=new T.SphereGeometry(1,24,16);
  const cube=new T.BoxGeometry(1,1,1);
  const plane=new T.PlaneGeometry(1,1);
  function oval(p,c,x,y,z,w,h=w,d=w){
    const o=mesh(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o;
  }
  function box(p,c,x,y,z,w,h,d,r=0){
    if(!r){
      const o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o;
    }
    const key=[w,h,d,r].join(',');
    if(!shapes.has(key))shapes.set(key,new RoundedBoxGeometry(w,h,d,2,r));
    return mesh(p,shapes.get(key),c,x,y,z);
  }
  function cylinder(p,c,x,y,z,r,h,bottom=r){
    return mesh(p,new T.CylinderGeometry(r,bottom,h,36),c,x,y,z);
  }
  function disc(p,c,x,y,z,r,h){
    const o=cylinder(p,c,x,y,z,r,h);
    o.rotation.x=PI/2;return o;
  }
  function line(p,c,points,r){
    return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>new V(...q))),Math.max(10,points.length*5),r,8),c,0,0,0);
  }
  // Bake the still objects in each rigid part together before the first draw. — GPT-6.3 Astra
  function batch(root){
    const all=new Map();
    root.updateWorldMatrix(true,true);
    const inverse=root.matrixWorld.clone().invert();
    root.traverse(o=>{
      if(!o.isMesh||o.material.transparent)return;
      const m=o.material;
      if(!all.has(m))all.set(m,[]);
      all.get(m).push(o);
    });
    for(const [material,objects] of all){
      if(objects.length<2)continue;
      const parts=objects.map(o=>{
        const geo=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();
        geo.applyMatrix4(inverse.clone().multiply(o.matrixWorld));
        o.removeFromParent();
        return geo;
      });
      mesh(root,mergeGeometries(parts),material,0,0,0);
    }
  }
  const halo=surface(256,256,c=>{
    const grad=c.createRadialGradient(128,128,1,128,128,128);
    for(const [stop,a] of [[0,1],[.23,.58],[.52,.18],[.78,.04],[1,0]])grad.addColorStop(stop,'rgba(255,255,255,'+a+')');
    c.fillStyle=grad;c.fillRect(0,0,256,256);
  }).texture;
  function glow(p,x,y,z,w,h,c,opacity){
    const g=new T.Sprite(new T.SpriteMaterial({map:halo,color:c,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending}));
    g.position.set(x,y,z);g.scale.set(w,h,1);p.add(g);return g;
  }
  function pool(p,x,y,z,w,h,color='#160d25',opacity=.83){
    const o=mesh(p,plane,new T.MeshBasicMaterial({map:halo,color,transparent:true,opacity,depthWrite:false}),x,y,z);
    o.scale.set(w,h,1);o.rotation.x=-PI/2;return o;
  }
  const dark='#211930',ink='#121126',brass='#c58651',oak='#975039',edge='#e49859';
  const city=surface(1260,780,(c,w,h)=>{
    const grad=c.createLinearGradient(0,0,0,h);
    for(const [at,color] of [[0,'#201954'],[.33,'#6146a0'],[.58,'#e97992'],[.78,'#ffb373'],[1,'#46285e']])grad.addColorStop(at,color);
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let i=0;i<175;i++){
      c.fillStyle='rgba(255,250,238,'+(.1+.8*random())+')';
      c.beginPath();c.arc(random()*w,random()*h*.56,.7+random()*2.3,0,tau);c.fill();
    }
    const sunset=c.createRadialGradient(696,270,48,696,270,285);
    sunset.addColorStop(0,'#ffb87f99');sunset.addColorStop(1,'#ffb87f00');
    c.fillStyle=sunset;c.fillRect(0,0,w,h);
    c.beginPath();c.arc(696,270,79,0,tau);c.fillStyle='#fff3bd';c.fill();
    for(let j=0;j<3;j++){
      const tint=['#815482','#443268','#251f49'][j];
      for(let x=0;x<w;){
        const bw=26+Math.floor(random()*75), y=446+80*j+Math.floor(140*random())-((x>780||x<490)?random()*135:0);
        c.fillStyle=tint;c.fillRect(x,y,bw,h);
        if(random()>.57){c.fillRect(x+4,y-15,bw*.5,16);c.fillRect(x+8,y-54,3,55)}
        for(let a=9;a<bw-5;a+=14)for(let b=y+10;b<h;b+=17){
          if(random()<.63)continue;
          c.fillStyle=['#ffce8c','#ff9084','#bda2eb','#f9cc9c'][Math.floor(random()*4)];
          c.fillRect(x+a,b,7,8);
        }
        x+=bw-1;
      }
    }
  });
  // Dark walnut, a recessed window and fluted acoustic panels frame the two speakers. — GPT-6.3 Astra
  box(decor,'#392742',0,2.89,-1.93,8.84,5.82,.32,.12);
  box(decor,ink,0,-.06,.04,9.1,.32,4.38,.12);
  for(let j=0;j<10;j++)box(decor,j%2?'#753b4b':'#813f4c',0,.1,j*.425-1.84,8.77,.11,.42,.022);
  box(decor,ink,0,3.32,-1.73,5.47,3.94,.21,.095);
  box(decor,basic('white',city.texture),0,3.32,-1.6,5.21,3.67,.044);
  for(let x of [-1.25,1.23])box(decor,dark,x,3.32,-1.51,.072,3.72,.16,.02);
  box(decor,dark,0,4.39,-1.5,5.25,.056,.15);
  box(decor,oak,0,1.58,-1.47,5.59,.14,.5,.045);
  for(let sign of [-1,1]){
    box(decor,'#3c2546',sign*4.36,2.91,-.06,.23,5.67,3.68,.1);
    for(let k=0;k<9;k++)box(decor,'#54334c',sign*(2.88+k*.158),3.27,-1.58,.096,4.84,.28,.028);
    for(let k=0;k<12;k++)box(decor,'#412640',sign*4.16,3.04,-1.56+k*.27,.21,4.98,.165,.04);
    box(decor,brass,sign*4.36,2.91,1.78,.079,5.67,.04,.02);
  }
  box(decor,dark,0,5.82,0,9,.23,3.94,.1);
  box(decor,'#e09d72',0,5.82,1.982,8.91,.035,.035,.015);
  pool(decor,0,.171,.03,10,4.5,ink,.9);
  // Music equipment, desk and speaker cabinets. — GPT-6.3 Astra
  for(let x of [-3.37,3.37]){
    box(decor,'#3c2333',x,.829,.05,.21,1.41,1.83,.05);
    box(decor,brass,x,.26,.05,.23,.128,1.85,.025);
  }
  box(decor,oak,0,1.56,.12,7.54,.24,2.14,.085);
  box(decor,edge,0,1.568,1.187,7.35,.037,.01);
  box(decor,'#522d38',0,1.35,.17,7.1,.22,1.7,.045);
  for(let i=0;i<4;i++)box(decor,brass,i*.66-.96,1.33,1.035,.41,.045,.055,.02);
  for(let sign of [-1,1]){
    const cabinet=group(decor,sign*3.18,2.395,-.34);
    cabinet.rotation.y=-sign*.28;
    box(cabinet,'#36324a',0,0,0,.87,1.41,.8,.08);
    box(cabinet,'#c8ac9a',0,0,.401,.805,1.32,.07,.04);
    for(const [y,r] of [[-.184,.337],[.343,.18]]){
      disc(cabinet,ink,0,y,.455,r,.057);
      disc(cabinet,'#665477',0,y,.49,r*.81,.027);
      disc(cabinet,ink,0,y,.51,r*.53,.03);
      oval(cabinet,'#393244',0,y,.538,r*.36,r*.36,.08);
    }
    pool(decor,sign*3.14,1.696,-.22,2,1.72);
  }
  const board=group(decor,.25,1.733,.837);
  box(board,ink,0,.03,0,1.89,.13,.51,.05);
  for(let j=0;j<16;j++){
    box(board,'#ffe9c6',-.78+.105*j,.105,.038,.1,.035,.31,.008);
    if(![2,6].includes(j%7)&&j<15)box(board,ink,-.727+.105*j,.131,-.03,.061,.035,.17,.008);
  }
  pool(decor,.25,1.692,.82,3,1);
  for(let i=0;i<3;i++)box(decor,['#f76354','#269291','#f39c50'][i],2.91,.26+i*.195,1.38,1.05+i*.071,.18,.67,.026).rotation.y=i*.055-.15;
  const plant=group(decor,-3.62,.17,1.32);
  cylinder(plant,'#cf624d',0,.38,0,.42,.71,.32);
  cylinder(plant,'#ff9b62',0,.7,0,.45,.13);
  for(let i=0;i<13;i++){
    const a=i*2.4;
    const u=group(plant,0,.67,0);u.rotation.y=a;u.rotation.z=.18+.8*random();
    const sz=.32+random()*.45;
    oval(u,i%2?'#198578':'#428c71',0,sz+.08,0,.165,sz,.054);
    line(u,'#82b07b',[[0,0,0],[0,sz,.055],[0,sz*1.82,.06]],.011);
  }
  pool(decor,-3.62,.17,1.35,1.9,1.6);

  // Ethan's "me talking" is a stylised headset wearer. The head and boom move together. — GPT-6.3 Astra
  const skin='#e98e61',cheek='#dc6a4d',beard='#32182a',shirt='#28243e';
  // Black hair with just enough variation to read the curls under either lamp.
  const hair='#08090c',curls='#131419';
  const seat=group(decor,-1.55,0,-.19);
  box(seat,ink,0,2,-.37,1.78,2,.48,.24);
  box(seat,'#564877',0,2,-.27,1.64,1.91,.43,.21);
  cylinder(seat,dark,0,.65,0,.129,.92);
  for(let j=0;j<5;j++){
    const foot=group(seat,0,.27,0);foot.rotation.y=tau*j/5;
    box(foot,dark,.4,0,0,.86,.12,.12,.06);
    disc(foot,ink,.8,0,0,.122,.13);
  }
  for(let x of [-1.92,-1.2]){
    cylinder(decor,dark,x,.89,.24,.249,.83,.203);
    oval(decor,'#cdb9b6',x,.41,.46,.24,.18,.45);
  }
  const torso=group(decor,-1.55,1.65,.05);
  oval(torso,shirt,0,.14,0,.86,.79,.52);
  cylinder(torso,'#32182a',0,.767,0,.406,.16);
  cylinder(torso,skin,0,.87,0,.299,.44);
  for(let side of [-1,1]){
    const arm=group(torso,side*.72,.4,.08);arm.rotation.z=side*.23;
    oval(arm,shirt,0,0,0,.328,.388,.352);
    cylinder(arm,shirt,0,-.115,0,.318,.251);
    line(arm,skin,[[0,-.16,0],[0,-.23,.34],[-side*.28,-.18,.68]],.16);
    const hand=group(arm,-side*.37,-.19,.73);
    oval(hand,skin,0,0,0,.221,.143,.189);
    for(let j=0;j<3;j++)oval(hand,skin,(j-1)*.105,-.04,.121,.065,.083,.104);
    oval(hand,skin,-side*.14,.045,.052,.083,.084,.131);
    pool(decor,-1.55+side*.55,1.691,.71,1.53,1.2);
  }
  const head=group(room,-1.55,3.15,.12),face=group(head);
  oval(face,skin,0,0,0,.736,.81,.69);
  oval(face,beard,0,-.32,.055,.68,.527,.66);
  oval(face,skin,0,-.044,.162,.69,.576,.582);
  oval(face,skin,0,-.127,.731,.112,.102,.11);
  oval(face,hair,0,.394,-.115,.786,.561,.793);
  for(let j=0;j<30;j++){
    const a=2.4*j,r=Math.sqrt((j+1)/30),x=.696*r*Math.cos(a),z=.675*r*Math.sin(a);
    const size=.143+.12*random();
    oval(face,j%4?hair:curls,x,.868-.295*r*r+.09*random(),z,size,size*.92,size);
  }
  for(let i=0;i<7;i++)oval(face,hair,(i-3)*.173,.57+.038*Math.sin(i*1.8),.565-.017*(i-3)**2,.17,.155,.136);
  const eyes=[],brows=[];
  for(let sign of [-1,1]){
    oval(face,skin,sign*.683,-.06,0,.164,.207,.139);
    oval(face,hair,sign*.626,.19,.157,.13,.333,.212);
    const eye=group(head,sign*.286,.021,.667);
    eye.rotation.y=sign*.37;eyes.push(eye);
    oval(eye,'#fff5dd',0,0,0,.128,.159,.051);
    oval(eye,ink,.035,-.003,.038,.081,.119,.038);
    oval(eye,basic('#fff'),.069,.049,.077,.027);
    const brow=group(head,sign*.29,.261,.653);
    brow.rotation.y=sign*.45;
    brows.push(brow);
    line(brow,beard,[[-.139,-.012,0],[0,.026,.015],[.139,-.009,0]],.033);
    const blusher=oval(face,cheek,sign*.441,-.162,.582,.108,.042,.021);
    blusher.rotation.y=sign*.63;
    line(face,beard,[[.012*sign,-.235,.723],[.133*sign,-.242,.709],[.24*sign,-.285,.679]],.039);
    const can=group(face,sign*.77,.026,-.065);can.rotation.y=sign*PI/2;
    disc(can,ink,0,0,0,.338,.214);
    disc(can,'#5f5372',0,0,.111,.272,.087);
    disc(can,brass,0,0,.16,.209,.033);
    disc(can,dark,0,0,.18,.167,.031);
  }
  line(face,ink,[[-.82,.09,-.11],[-.797,.59,-.16],[-.53,.96,-.19],[0,1.085,-.2],[.53,.96,-.19],[.797,.59,-.16],[.82,.09,-.11]],.068);
  line(face,ink,[[-.897,-.07,-.067],[-.889,-.28,.269],[-.675,-.416,.664],[-.454,-.387,.845]],.027);
  oval(face,ink,-.403,-.382,.847,.128,.079,.082);
  const mouth=group(head,0,-.352,.72);
  oval(mouth,'#160e1d',0,0,0,.156,.102,.028);
  oval(mouth,'#ff8277',0,-.042,.021,.087,.039,.013);
  oval(mouth,'#fff8db',0,.051,.019,.118,.035,.013);
  const live=basic('#ffc576');
  oval(face,live,-.403,-.382,.923,.037);
  const micHalo=glow(head,-.403,-.382,.936,.43,.43,'#ff9742',.09);
  batch(face);

  // The reply lives on the monitor. Its waveform, blue light and caption share the same clock. — GPT-6.3 Astra
  const screen=group(decor,1.46,2.825,-.02);
  screen.rotation.y=-.226;
  box(screen,'#6a6083',0,-.851,-.06,.234,.573,.13,.027);
  box(screen,'#827894',0,-1.092,0,1.13,.091,.58,.041);
  pool(decor,1.46,1.695,0,2.03,1.1);
  box(screen,'#726282',0,0,0,2.452,1.712,.166,.08);
  box(screen,ink,0,0,.079,2.414,1.679,.104,.043);
  const {ctx,texture}=surface(512,320);
  const panel=mesh(screen,plane,basic('#fff',texture),0,.041,.14);
  panel.scale.set(2.28,1.428,1);
  const monitorGlow=glow(room,1.46,2.82,.27,3.634,2.687,'#357fff',.25);
  function waveform(t,v,music){
    const sky=ctx.createRadialGradient(256,133,22,256,133,234);
    sky.addColorStop(0,music?'#62307a':'#13416b');sky.addColorStop(1,'#0f1029');
    ctx.fillStyle=sky;ctx.fillRect(0,0,512,320);
    ctx.lineCap='round';
    for(let j=0;j<3;j++){
      ctx.strokeStyle=['#5276f2','#7fa7ff','#56f1ff'][j];
      ctx.globalAlpha=.18+.13*j+.41*v;ctx.lineWidth=3;ctx.beginPath();
      for(let i=0;i<=125;i++){
        const a=i*tau/125;
        const r=77+12*j+(3+v*10)*Math.cos(a*4+t*PI+j*2);
        ctx.lineTo(256+Math.cos(a)*r,134+Math.sin(a)*r*.92);
      }
      ctx.closePath();ctx.stroke();
    }
    ctx.globalAlpha=1;ctx.lineWidth=10;
    for(let j=-4;j<=4;j++){
      const size=2+(1-Math.abs(j)/6)*(2+v*(55+25*Math.cos(PI*t*5+j*1.91)));
      ctx.strokeStyle=music?'hsl('+(200+17*j+t*36)+' 100% 76%)':'#c6feff';
      ctx.beginPath();ctx.moveTo(256+j*14,134-size);ctx.lineTo(256+j*14,134+size);ctx.stroke();
    }
    ctx.textAlign='center';ctx.font='bold 48px system-ui';ctx.fillStyle='#ffffff';
    ctx.fillText(music?'Music':'Codex',256,291);
    texture.needsUpdate=true;
  }

  // Two pendants identify each voice. In Music, all five fixtures get their own app cues. — GPT-6.3 Astra
  const lamps=[];
  pool(decor,-1.55,.172,.58,3.35,2.55,ink,.96);
  pool(decor,2.91,.172,1.38,2.42,1.8,ink,.8);
  for(const side of [-1,1]){
    const occlusion=mesh(decor,plane,new T.MeshBasicMaterial({map:halo,color:ink,transparent:true,opacity:.85,depthWrite:false}),side*3.27,2.4,-1.423);
    occlusion.scale.set(2.34,3.21,1);
  }
  function lamp(i,x,y,z,r,type){
    const shade=group(decor,x,y,z);
    const bulb=basic('#fff');
    if(type==='pendant'){
      cylinder(shade,ink,0,(5.77-y)/2,0,.026,5.77-y);
      cylinder(shade,brass,0,.293,0,.103,.211);
      cylinder(shade,dark,0,.154,0,r*.63,.248,r*1.14);
      cylinder(shade,brass,0,.035,0,r*1.152,.047);
      oval(shade,bulb,0,-.006,0,r*.978,.208,r*.978);
    }else if(type==='wall'){
      box(shade,brass,0,0,0,.38,1,.25,.083);
      box(shade,bulb,0,0,.148,.27,.8,.23,.095);
    }else{
      box(shade,bulb,0,0,0,2.4,.053,.051,.02);
    }
    const reflection=pool(room,x,1.699,z,3.78,1.91,'#ffb770',0);
    reflection.material.blending=T.AdditiveBlending;
    const aura=glow(room,x,y,z+r+.021,3.3,3.3,'#ffb770',0);
    const spill=glow(room,x,y-.58,z-.25,3.25,3.76,'#ffb770',0);
    let bounce;
    if(type==='pendant'){
      bounce=new T.PointLight('#ffb770',0,6,1.65);
      bounce.position.set(x,y-.22,z+.62);room.add(bounce);
    }
    lamps[i]={bulb,aura,spill,bounce,reflection};
  }
  lamp(0,-3.39,4.15,-1.22,.27,'wall');
  lamp(1,0,5.56,-.94,.11,'strip');
  lamp(2,-1.64,4.91,.54,.5,'pendant');
  lamp(3,1.59,4.91,.54,.5,'pendant');
  lamp(4,3.39,4.15,-1.22,.27,'wall');
  batch(decor);
  scene.add(new T.HemisphereLight('#ece3ff','#dbb4cc',1.17));
  const key=new T.DirectionalLight('#ffebd2',2.02);
  key.position.set(3,6,7);scene.add(key);
  const rim=new T.DirectionalLight('#948bff',3.2);
  rim.position.set(-4,5,-3);scene.add(rim);
  const fill=new T.DirectionalLight('#65cdff',0);
  fill.position.set(5,.45,2);scene.add(fill);
  const palette=['#ff886c','#ffb577','#ff931e','#249cff','#ba7bff'];
  const shade=new T.Color(),white=new T.Color('#ffffff');
  const quality=detailControl();
  let width=0,height=0;
  function resize(){
    const unit=Math.min(art.clientWidth/4,art.clientHeight/3);
    width=4*unit;height=3*unit;
  }
  resize();
  let lastFrame;
  new ResizeObserver(()=>{
    resize();
    if(lastFrame)draw(lastFrame,false);
  }).observe(art);
  function draw(f,running){
    lastFrame=f;
    const scale=quality(performance.now(),running);
    const w=Math.max(1,Math.round(width*scale)),h=Math.max(1,Math.round(height*scale));
    if(!width||!height)return;
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    const t=f.time;
    const talk=f.music?0:f.mouth;
    const reply=f.music?0:f.reply;
    const drift=Math.sin(t*tau/12);
    const listening=Math.sin(t*tau/3);
    const nod=f.music ? .063*Math.sin(t*PI*4):.034*listening+.05*talk;
    head.rotation.set(nod+.042,.58+.064*drift+.224*reply,-.045+.027*listening);
    head.position.y=3.15+.027*drift-.026*talk+.031*reply;
    micHalo.material.opacity=talk;
    live.color.set(f.music?'#504561':'#ffc576').multiplyScalar(.22+talk*2);
    mouth.scale.set(1-.27*talk,.16+talk*1.13,1);
    mouth.position.y=-.345-.036*talk;
    const eyelid=Math.min(1,.09+Math.abs((t+1.01)%3-1.5)*9);
    for(const eye of eyes)eye.scale.y=eyelid;
    for(const brow of brows)brow.position.y=.26+.045*talk+.054*reply;
    let energy=0;
    lamps.forEach(({bulb,aura,spill,bounce,reflection},i)=>{
      const v=f.levels[i];
      energy+=v;
      if(f.music)shade.setHSL((f.hues[i]+1)%1,.95,.57,T.SRGBColorSpace);
      else shade.set(palette[i]);
      bulb.color.copy(shade).lerp(white,.12+.52*v).multiplyScalar(.086+1.53*v);
      reflection.material.color.copy(shade);reflection.material.opacity=.38*v;
      if(bounce){bounce.color.copy(shade);bounce.intensity=v*11.8}
      aura.material.color.copy(shade);aura.material.opacity=1.24*v;
      spill.material.color.copy(shade);spill.material.opacity=.72*v;
    });
    const v=f.music?energy/5:reply;
    fill.intensity=1.2*v;
    monitorGlow.material.opacity=.06+.73*v;
    waveform(t,v,f.music);
    camera.position.set(1.13*drift,4.41+.084*Math.cos(t*tau/12),15.78+.24*Math.cos(t*tau/6));
    camera.lookAt(0,2.666,0);
    renderer.render(scene,camera);
  }
  return {draw};
}

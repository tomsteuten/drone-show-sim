import * as T from 'three';

// A repeatable wraparound strip, with multiple depths of buildings.
export function harbor(scene) {
  let seed = 941;
  const rand = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const canvas = document.createElement('canvas');
  const w = canvas.width = 8192, h = canvas.height = 1024;
  const ctx = canvas.getContext('2d');
  const sky = ctx.createLinearGradient(0, h, 0, 0);
  for (const [y,c] of [[0,'#ae7182'],[.07,'#554976'],[.18,'#1a2a51'],[.38,'#09152f'],[.72,'#060d22'],[1,'#030715']]) sky.addColorStop(y,c);
  ctx.fillStyle = sky;
  ctx.fillRect(0,0,w,h);
  function glow(x,y,r,color) {
    const g = ctx.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,color); g.addColorStop(1,'transparent');
    ctx.fillStyle=g;
    ctx.fillRect(x-r,y-r,2*r,2*r);
  }
  for(let i=0;i<850;i++){
    ctx.save();
    ctx.scale(1,.14);
    const x=rand()*w, y=(h-rand()*350)/.14, radius=40+rand()*230;
    for(const offset of [-w,0,w]) {
      if(x+offset+radius>0 && x+offset-radius<w)
        glow(x+offset,y,radius,'rgba(6,9,35,.24)');
    }
    ctx.restore();
  }
  for(let layer=0;layer<3;layer++){
    for(let x=0;x<w;){
      const width=9+Math.floor(rand()*34);
      const cluster = .5+.5*Math.cos((x-490)*.006);
      const height=Math.floor((12+rand()*36+cluster*rand()**3*170)*[.68,1,.32][layer]);
      const y=h-height;
      ctx.fillStyle=['#282845','#0b1123','#050a16'][layer];
      ctx.fillRect(x,y,width,height);
      ctx.fillRect(x+width*.25,y-4,width*.5,5);
      if(height>100){
        ctx.fillRect(x+width*.5,y-24,1,24);
        ctx.fillStyle='#ff5356';
        ctx.fillRect(x+width*.5,y-25,2,2);
        glow(x+width*.5,y-25,8,'#ff373766');
      }
      const tint=['#ffd39a','#a3ccff','#ffe6bd'][Math.floor(rand()*3)];
      const lit=rand()*.48;
      for(let j=y+4;j<h;j+=5){
        for(let i=x+3;i<x+width-2;i+=4){
          if(rand()>lit)continue;
          ctx.globalAlpha=.12+rand()*.78;
          ctx.fillStyle=tint;
          ctx.fillRect(i,j,2,1+rand());
        }
      }
      ctx.globalAlpha=1;
      x+=width+Math.floor(rand()*5);
    }
  }
  ctx.fillStyle='#040919';
  ctx.fillRect(0,h-9,w,9);
  for(let x=0;x<w;x+=3+rand()*23){
    const y=h-6-rand()*5;
    const color=rand()>.25?'#ffad59':'#87b9ff';
    glow(x,y,12+rand()*21,color+'55');
    glow(x,y,8,color);
    ctx.fillStyle='#fff2ce';
    ctx.fillRect(x-1,y-1,3,2);
  }
  const tex=new T.CanvasTexture(canvas);
  tex.colorSpace=T.SRGBColorSpace;
  tex.wrapS=T.RepeatWrapping;
  tex.repeat.x=2;
  tex.offset.x=.055;
  const wall=new T.Mesh(new T.CylinderGeometry(900,900,2200,256,1,true),new T.MeshBasicMaterial({map:tex,side:T.BackSide}));
  wall.position.y=1100;
  wall.geometry.attributes.uv.array.forEach((v,i,a)=>{if(i%2)a[i]=v*6});
  scene.add(wall);
  scene.background=new T.Color('#030715');
  const stars=[];
  for(let i=0;i<12500;i++){
    const angle=rand()*Math.PI*2, y=rand(), r=Math.sqrt(1-y*y);
    stars.push(850*r*Math.sin(angle),850*y,850*r*Math.cos(angle));
  }
  const points=new T.BufferGeometry();
  points.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  scene.add(new T.Points(points,new T.ShaderMaterial({
    transparent:true,blending:T.AdditiveBlending,depthWrite:false,
    vertexShader:`
      varying float light;
      void main(){
        light=pow(fract(position.x*13.),4.)*smoothstep(.12,.32,position.y/850.);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        gl_PointSize=1.3+light*1.4;
      }`,
    fragmentShader:`
      varying float light;
      void main(){
        gl_FragColor=vec4(.65,.77,1.,light*.56*(1.-smoothstep(.0,.5,length(gl_PointCoord-.5))));
      }`
  })));
}

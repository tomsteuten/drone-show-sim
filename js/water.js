// Sample the rendered harbor above the waterline. Compress the reflected
// height so the full formation catches the ripples in the foreground.
export const water = {
  uniforms:{tDiffuse:{value:null}, time:{value:0}, shore:{value:0}},
  vertexShader:`
    varying vec2 vUv;
    void main(){
      vUv=uv;
      gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    }`,
  fragmentShader:`
    varying vec2 vUv;
    uniform sampler2D tDiffuse;
    uniform float time,shore;
    float hash(vec2 p){
      vec3 q=fract(p.xyx*vec3(.1031,.1030,.0973));
      q+=dot(q,q.yzx+33.33);
      return fract((q.x+q.y)*q.z);
    }
    float noise(vec2 p){
      vec2 a=floor(p), b=fract(p);
      b=b*b*(3.-2.*b);
      return mix(mix(hash(a),hash(a+vec2(1,0)),b.x),
                 mix(hash(a+vec2(0,1)),hash(a+1.),b.x),b.y)-.5;
    }
    void main(){
      float d=shore-vUv.y;
      if(d<0.){
        gl_FragColor=texture2D(tDiffuse,vUv);
        return;
      }
      vec2 p=vec2(vUv.x*71.,log(1.+d*18.)*127.);
      float n=noise(p+time*.55)+.35*noise(p*2.13-time*.8)+.38*noise(p*.27+time*.3);
      vec2 sampleUV=vec2(vUv.x+n*(.005+.04*d),shore+abs(d*2.5+n*(.07+d*1.4)));
      if(sampleUV.y>1.) sampleUV.y=1.;
      vec3 c=texture2D(tDiffuse,sampleUV).rgb;
      c+=texture2D(tDiffuse,sampleUV+vec2(.0015,.004)).rgb;
      c+=texture2D(tDiffuse,sampleUV-vec2(.0015,.004)).rgb;
      float distanceFade=1.-smoothstep(.24,.85,d);
      gl_FragColor=vec4(c*.155*distanceFade+vec3(.001,.003,.009)*(.7+n),1.);
    }`
};

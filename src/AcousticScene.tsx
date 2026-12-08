import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import type { SceneState } from './Story';

const vertex = `
attribute vec3 air;
attribute float seed;
uniform float time, progress, pixelRatio;
varying float particleLight, warm;
void main(){
  float morph = smoothstep(.16,.53,progress);
  float r = length(position.xz);
  float angle = atan(position.z,position.x);
  float phase = r*5.2-time*.90 + .65*sin(angle*3.+r*.66)+.24*sin(position.x*1.3+position.z);
  float crest = pow(.5+.5*cos(phase+(seed-.5)*1.25), 1.65);
  vec3 floorPoint=position;
  floorPoint.xz -= normalize(position.xz+.0001)*.075*sin(phase);
  floorPoint.y += .09*crest + .057*sin(angle*5.+time*.27) + .042*position.x;
  float airPhase=air.x*2.7-time*1.45;
  vec3 molecule=air;
  molecule.x += .34*sin(airPhase);
  vec3 p=mix(floorPoint,molecule,morph);
  float light=dot(normalize(vec2(position.x,position.z)+.0001),vec2(-.66,-.75))*.5+.5;
  float falloff=1.-smoothstep(2.,12.,r);
  float grain=pow(seed,2.);
  particleLight=mix((.078+crest*(.09+1.62*pow(light,1.8))+.24*light)*falloff*(.53+grain*1.8)*smoothstep(.42,.85,r),
    (.19+.68*(.5-.5*cos(airPhase)))*(.47+grain),morph);
  warm=light*.8+seed*.2;
  vec4 mv=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*mv;
  gl_PointSize=clamp(pixelRatio*(1.15+grain*1.45)*9.5/-mv.z, 1.14*pixelRatio, 4.1*pixelRatio);
}
`;
const fragment = `
varying float particleLight,warm;
void main(){
  float d=length(gl_PointCoord-.5)*2.;
  if(d>1.) discard;
  vec3 color=mix(vec3(.68,.70,.67),vec3(.86,.92,.78),warm);
  gl_FragColor=vec4(color,clamp(particleLight*(1.-smoothstep(.40,1.,d)),0.,.95));
}
`;
function makeField(count: number) {
  let state = 104729;
  const random = () => ((state = Math.imul(1664525,state)+1013904223|0) >>> 0) / 4294967296;
  const points = new Float32Array(count*3), air = new Float32Array(count*3), seeds = new Float32Array(count);
  for(let i=0;i<count;i++){
    const radius=.40+Math.pow(random(),.71)*9.9, a=random()*Math.PI*2;
    points.set([Math.cos(a)*radius, -.70+random()*.045, Math.sin(a)*radius],i*3);
    const airX=(random()-.5)*11, theta=random()*Math.PI*2, depth=Math.sqrt(random());
    air.set([airX, Math.cos(theta)*depth*.73,Math.sin(theta)*depth*.62],i*3);
    seeds[i]=random();
  }
  const geo=new THREE.BufferGeometry();
  geo.setAttribute('position',new THREE.BufferAttribute(points,3));
  geo.setAttribute('air',new THREE.BufferAttribute(air,3));
  geo.setAttribute('seed',new THREE.BufferAttribute(seeds,1));
  return geo;
}
function Speaker({cone}:{cone:React.RefObject<THREE.Group|null>}) {
  const box=useMemo(()=>new RoundedBoxGeometry(1.09,1.52,.83,6,.16),[]);
  const dish=useMemo(()=>new THREE.LatheGeometry([
    new THREE.Vector2(.055,.058),new THREE.Vector2(.11,.04),new THREE.Vector2(.235,.069),
    new THREE.Vector2(.278,.106),new THREE.Vector2(.312,.115),new THREE.Vector2(.325,.083),
  ],96),[]);
  useEffect(()=>()=>{box.dispose();dish.dispose();},[box,dish]);
  return <group position={[0,-.43,0]} rotation={[0,-.17,0]}>
    <mesh geometry={box}><meshStandardMaterial color="#363a35" metalness={.50} roughness={.36}/></mesh>
    <group position={[0,-.115,.416]}>
      <mesh><circleGeometry args={[.365,96]}/><meshStandardMaterial color="#151714" roughness={.44}/></mesh>
      <mesh><torusGeometry args={[.347,.016,12,96]}/><meshStandardMaterial color="#7b7f71" metalness={.64} roughness={.4}/></mesh>
      <group ref={cone}>
        <mesh geometry={dish} rotation={[Math.PI/2,0,0]}><meshStandardMaterial side={THREE.DoubleSide} color="#33372e" metalness={.4} roughness={.54}/></mesh>
        <mesh position={[0,0,.067]} scale={[1,1,.62]}><sphereGeometry args={[.107,40,20]}/><meshStandardMaterial color="#65685b" metalness={.47} roughness={.38}/></mesh>
      </group>
    </group>
    <mesh position={[0,.39,.416]}><torusGeometry args={[.096,.013,12,48]}/><meshStandardMaterial color="#8b8b79" metalness={.65} roughness={.45}/></mesh>
    <mesh position={[0,.39,.421]} scale={[1,1,.42]}><sphereGeometry args={[.084,36,16]}/><meshStandardMaterial color="#222620" roughness={.37}/></mesh>
    <mesh position={[.32,-.56,.415]}><circleGeometry args={[.012,16]}/><meshBasicMaterial color="#d3e2ab"/></mesh>
  </group>;
}
function Field({model,compact,ready,lost}:{model:SceneState;compact:boolean;ready:()=>void;lost:()=>void}){
  const source=useRef<THREE.Group>(null),cone=useRef<THREE.Group>(null),key=useRef<THREE.DirectionalLight>(null);
  const material=useRef<THREE.ShaderMaterial>(null);
  const tracer=useRef<THREE.Group>(null),guide=useRef<THREE.Group>(null);
  const time=useRef(0),smooth=useRef({x:0,y:0}),first=useRef(true);
  const {gl,invalidate}=useThree();
  const geometry=useMemo(()=>makeField(compact?51000:118000),[compact]);
  const uniforms=useMemo(()=>({time:{value:0},progress:{value:0},pixelRatio:{value:1}}),[]);
  useEffect(()=>()=>geometry.dispose(),[geometry]);
  useEffect(()=>{
    model.current.redraw=invalidate;
    const onLoss=(event:Event)=>{event.preventDefault();lost();};
    gl.domElement.addEventListener('webglcontextlost',onLoss);
    return ()=>{gl.domElement.removeEventListener('webglcontextlost',onLoss);model.current.redraw=undefined;};
  },[gl,invalidate,model,lost]);
  useFrame(({camera},dt)=>{
    const m=model.current;
    const p=m.reduced ? (m.progress<.25?0:m.progress<.70?.55:1) : m.progress;
    const morph=THREE.MathUtils.smoothstep(p,.16,.53);
    if(!m.paused&&!m.reduced)time.current+=Math.min(dt,.08);
    const t=time.current+m.step*.53;
    if(material.current){const values=material.current.uniforms;values.time.value=t;values.progress.value=p;values.pixelRatio.value=gl.getPixelRatio();}
    const aim=smooth.current;
    aim.x=THREE.MathUtils.lerp(aim.x,m.paused||m.reduced?0:m.x,.045);
    aim.y=THREE.MathUtils.lerp(aim.y,m.paused||m.reduced?0:m.y,.045);
    const zoom=THREE.MathUtils.smoothstep(p,0,.36);
    const teaching=THREE.MathUtils.smoothstep(p,.54,.91);
    camera.position.set(1.93*(1-morph)+aim.x*.23,(1.70-zoom*.7)*(1-morph)+(.48-teaching*.35)*morph+aim.y*.13,(7.7-zoom*2.25)*(1-morph)+((compact?8.2:8.8)-teaching*1.25)*morph);
    camera.lookAt((compact?0:-2.3)*morph, compact?-.32+1.09*morph:-.30+.14*morph,0);
    if(guide.current){guide.current.visible=teaching>.03;guide.current.scale.setScalar(teaching);}
    if(tracer.current)tracer.current.position.x=.34*Math.sin(-t*1.45);
    if(source.current){source.current.scale.setScalar(Math.max(.001,(compact?.62:.61)*(1-morph)));source.current.visible=morph<.997;}
    if(cone.current)cone.current.position.z=.009*Math.sin(t*7.7);
    if(key.current){key.current.position.set(-2.2+1.6*p,4.8,2.4);key.current.intensity=3.45-morph*.9;}
    if(first.current){first.current=false;ready();}
  });
  return <>
    <hemisphereLight args={['#e3e7d7','#272b26',1.45]}/>
    <directionalLight ref={key} position={[-2,5,2.4]} intensity={4.2} color="#f0f3e8"/>
    <directionalLight position={[2,1,-3]} intensity={3.1} color="#bac1b3"/>
    <group ref={guide} position={[0,.03,.77]}>
      <mesh position={[0,0,-.015]}><boxGeometry args={[.70,.009,.009]}/><meshBasicMaterial color="#89917e"/></mesh>
      <group ref={tracer}><mesh><sphereGeometry args={[.043,20,12]}/><meshBasicMaterial color="#f0f7d8"/></mesh><mesh><torusGeometry args={[.094,.008,8,40]}/><meshBasicMaterial color="#d1deb5"/></mesh></group>
    </group>
    <group ref={source}><Speaker cone={cone}/></group>
    <points geometry={geometry} frustumCulled={false}><shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertex} fragmentShader={fragment} transparent depthWrite={false} blending={THREE.AdditiveBlending}/></points>
  </>;
}
export default function AcousticScene(props:{model:SceneState;compact:boolean;running:boolean;ready:()=>void;lost:()=>void}){
  return <Canvas aria-hidden="true" frameloop={props.running?'always':'demand'} camera={{position:[1.93,3.18,7.7],fov:36,near:.1,far:60}} dpr={[1,props.compact?1.35:1.55]} gl={{alpha:true,antialias:true,powerPreference:'low-power'}} fallback={null}>
    <Field {...props}/>
  </Canvas>;
}

import { Component, ElementRef, ViewChild, afterNextRender, input, OnDestroy, signal } from '@angular/core';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

@Component({
  selector:'app-scene', standalone:true,
  template:'<div class="scene-fallback" [class.hidden]="ready()"></div><canvas #canvas aria-hidden="true"></canvas>'
})
export class SceneComponent implements OnDestroy {
  readonly running=input(true);
  readonly tone=input(0);
  @ViewChild('canvas') canvas?:ElementRef<HTMLCanvasElement>;
  readonly ready=signal(false);
  private renderer?:THREE.WebGLRenderer;
  private scene?:THREE.Scene;
  private observer?:ResizeObserver;
  private intersection?:IntersectionObserver;
  private frame=0;
  private visible=true;
  private pointer=new THREE.Vector2();
  private smoothed=new THREE.Vector2();
  private move=(e:PointerEvent)=>{this.pointer.set((e.clientX/innerWidth-.5)*2,(e.clientY/innerHeight-.5)*2);};
  private disposables:{dispose:()=>void}[]=[];
  constructor(){afterNextRender(()=>this.init());}
  private init(){
    const canvas=this.canvas?.nativeElement;if(!canvas)return;
    try{
      const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'high-performance'});
      this.renderer=renderer;
      renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));
      renderer.setClearColor(0x000000,0);
      renderer.toneMapping=THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure=1.35;
      const scene=new THREE.Scene();this.scene=scene;
      const camera=new THREE.PerspectiveCamera(38,1,.1,60);camera.position.set(0,.2,7.5);
      const pmrem=new THREE.PMREMGenerator(renderer);
      const room=new RoomEnvironment();
      const env=pmrem.fromScene(room,.04);scene.environment=env.texture;
      room.dispose();pmrem.dispose();this.disposables.push(env);
      const material=new THREE.MeshPhysicalMaterial({color:0x78d3ce,metalness:.9,roughness:.23,clearcoat:1,clearcoatRoughness:.16});
      const geometry=new THREE.TorusKnotGeometry(1.12,.33,320,40,2,3);
      const knot=new THREE.Mesh(geometry,material);
      knot.rotation.set(.3,-.4,-.4);scene.add(knot);
      this.disposables.push(geometry,material);
      const wireGeo=new THREE.TorusKnotGeometry(1.12,.345,220,22,2,3);
      const wireMat=new THREE.MeshBasicMaterial({color:0x9eeae2,wireframe:true,transparent:true,opacity:.075});
      const wire=new THREE.Mesh(wireGeo,wireMat);knot.add(wire);
      this.disposables.push(wireGeo,wireMat);
      const orbits=new THREE.Group();scene.add(orbits);
      const lineMat=new THREE.LineBasicMaterial({color:0x7dceca,transparent:true,opacity:.43});
      this.disposables.push(lineMat);
      for(let j=0;j<3;j++){
        const pts:THREE.Vector3[]=[];
        for(let i=0;i<=160;i++){const a=i/160*Math.PI*2;pts.push(new THREE.Vector3(Math.cos(a)*(1.85+j*.16),Math.sin(a)*(1.85+j*.16),0));}
        const g=new THREE.BufferGeometry().setFromPoints(pts);this.disposables.push(g);
        const line=new THREE.Line(g,lineMat);line.rotation.set(.85+j*.36,.2+j*.3,-.4);orbits.add(line);
      }
      const count=650,coords=new Float32Array(count*3);
      let seed=47;const rand=()=>{seed=(seed*16807)%2147483647;return(seed-1)/2147483646;};
      for(let i=0;i<count;i++){coords[i*3]=(rand()-.5)*13;coords[i*3+1]=(rand()-.5)*9;coords[i*3+2]=(rand()-.5)*8-2;}
      const starsGeo=new THREE.BufferGeometry();starsGeo.setAttribute('position',new THREE.BufferAttribute(coords,3));
      const starsMat=new THREE.PointsMaterial({color:0x8fded7,size:.018,transparent:true,opacity:.65,sizeAttenuation:true});
      const stars=new THREE.Points(starsGeo,starsMat);scene.add(stars);this.disposables.push(starsGeo,starsMat);
      scene.add(new THREE.AmbientLight(0xb8e9f1,1.5));
      const key=new THREE.DirectionalLight(0x9efdf0,3.5);key.position.set(2,4,4);scene.add(key);
      const rim=new THREE.DirectionalLight(0xf9a969,3);rim.position.set(-3,1,-2);scene.add(rim);
      const resize=()=>{const r=canvas.getBoundingClientRect();if(!r.width||!r.height)return;renderer.setSize(r.width,r.height,false);camera.aspect=r.width/r.height;camera.updateProjectionMatrix();renderer.render(scene,camera);};
      this.observer=new ResizeObserver(resize);this.observer.observe(canvas);
      this.intersection=new IntersectionObserver(e=>{this.visible=e[0].isIntersecting;});this.intersection.observe(canvas);
      window.addEventListener('pointermove',this.move,{passive:true});
      const palette=[0x78d3ce,0xe9a66c,0xad91ed];
      let t=0,last=0;
      const draw=(ms:number)=>{
        this.frame=requestAnimationFrame(draw);
        const dt=last?Math.min((ms-last)/1000,.05):0;last=ms;
        if(!this.visible||document.hidden)return;
        if(this.running()){t+=dt;this.smoothed.lerp(this.pointer,.045);}
        knot.rotation.set(.3+Math.sin(t*.27)*.14+this.smoothed.y*.08,-.4+t*.09+this.smoothed.x*.16,-.4+Math.sin(t*.22)*.12);
        orbits.rotation.z=t*.035;stars.rotation.y=t*.012;
        material.color.setHex(palette[this.tone()]);
        wireMat.color.setHex(palette[this.tone()]);lineMat.color.setHex(palette[this.tone()]);
        renderer.render(scene,camera);
      };
      resize();this.ready.set(true);this.frame=requestAnimationFrame(draw);
    }catch(e){console.warn('3D rendering unavailable',e);this.renderer?.dispose();}
  }
  ngOnDestroy(){
    cancelAnimationFrame(this.frame);this.observer?.disconnect();this.intersection?.disconnect();
    window.removeEventListener('pointermove',this.move);
    this.disposables.forEach(d=>d.dispose());this.renderer?.dispose();
  }
}


import { Component, ElementRef, ViewChild, input, signal, afterNextRender, OnDestroy } from '@angular/core';

@Component({
  selector:'app-portrait', standalone:true, templateUrl:'./portrait.component.html',
  host:{'style':'display:contents'}
})
export class PortraitComponent implements OnDestroy {
  readonly motion=input(true);
  readonly rendered=signal(false);
  readonly greeting=signal(false);
  @ViewChild('photo') photo?:ElementRef<HTMLImageElement>;
  @ViewChild('surface') surface?:ElementRef<HTMLCanvasElement>;
  @ViewChild('frame') frame?:ElementRef<HTMLButtonElement>;
  private source=document.createElement('canvas');
  private observer?:ResizeObserver;
  private raf=0;
  private x=0;private y=0;private strength=0;private hovering=false;
  private width=0;private height=0;
  constructor(){
    afterNextRender(()=>{
      if(this.frame){this.observer=new ResizeObserver(()=>this.prepare());this.observer.observe(this.frame.nativeElement);}
      this.prepare();
    });
  }
  prepare(){
    const img=this.photo?.nativeElement,canvas=this.surface?.nativeElement,frame=this.frame?.nativeElement;
    if(!img?.naturalWidth||!canvas||!frame)return;
    const w=frame.clientWidth,h=frame.clientHeight;if(!w||!h)return;
    this.width=w;this.height=h;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
    this.source.width=w;this.source.height=h;
    const ctx=this.source.getContext('2d');if(!ctx)return;
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight);
    const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
    ctx.drawImage(img,(w-iw)/2,(h-ih)*.23,iw,ih);
    this.draw(0);this.rendered.set(true);
  }
  move(e:PointerEvent){
    const el=this.frame?.nativeElement;if(!el||!this.motion()||e.pointerType==='touch')return;
    const r=el.getBoundingClientRect();
    this.x=e.clientX-r.left-el.clientLeft;this.y=e.clientY-r.top-el.clientTop;
    this.hovering=true;
    const hue=Math.round((this.x/this.width*180+this.y/this.height*95+145)%360);
    el.style.setProperty('--pointer-hue',String(hue));
    el.style.setProperty('--cursor-x',this.x+'px');el.style.setProperty('--cursor-y',this.y+'px');
    el.classList.add('hovering');this.schedule();
  }
  leave(){
    this.hovering=false;this.frame?.nativeElement.classList.remove('hovering');this.schedule();
  }
  private schedule(){if(!this.raf)this.raf=requestAnimationFrame(t=>this.tick(t));}
  private tick(t:number){
    this.raf=0;
    if(!this.motion()){this.strength=0;this.hovering=false;this.draw(t);return;}
    this.strength+=(Number(this.hovering)-this.strength)*.18;
    if(this.strength<.005&&!this.hovering)this.strength=0;
    this.draw(t);
    if(this.hovering||this.strength>0)this.schedule();
  }
  private draw(t:number){
    const canvas=this.surface?.nativeElement,ctx=canvas?.getContext('2d'),w=this.width,h=this.height;
    if(!canvas||!ctx||!w||!h)return;
    ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
    ctx.clearRect(0,0,w,h);ctx.drawImage(this.source,0,0,w,h);
    if(!this.strength)return;
    const size=7,radius=Math.min(w,h)*.48,tiles:{x:number;y:number;dx:number;dy:number;a:number}[]=[];
    for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
      const dx=x+size/2-this.x,dy=y+size/2-this.y,dist=Math.hypot(dx,dy);
      if(dist>=radius)continue;
      const noise=((x*17+y*31)%101)/101;
      const a=Math.pow(1-dist/radius,1.5)*this.strength;
      if(a<.025)continue;
      ctx.clearRect(x,y,size,size);
      const wave=Math.sin(t*.004+noise*12);
      tiles.push({x,y,a,dx:(dx/(dist||1)*36+wave*13+(noise-.5)*20)*a,dy:(dy/(dist||1)*36+wave*12)*a});
    }
    for(const p of tiles){
      const sw=Math.min(size,w-p.x),sh=Math.min(size,h-p.y);
      ctx.globalAlpha=1-p.a*.73;
      ctx.drawImage(this.source,p.x,p.y,sw,sh,p.x+p.dx,p.y+p.dy,sw,sh);
      if(p.a>.23){
        ctx.globalAlpha=p.a*.85;ctx.fillStyle='hsl('+((this.x/w*180+this.y/h*95+145)%360)+' 85% 72%)';
        ctx.beginPath();ctx.arc(p.x+p.dx+sw/2,p.y+p.dy+sh/2,Math.max(1,p.a*3),0,Math.PI*2);ctx.fill();
      }
    }
    ctx.globalAlpha=1;
  }
  greet(){this.greeting.update(v=>!v);}
  ngOnDestroy(){cancelAnimationFrame(this.raf);this.observer?.disconnect();}
}

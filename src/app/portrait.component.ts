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
    const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
    const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
    ctx.drawImage(img,(w-iw)/2,(h-ih)/2,iw,ih);
    this.draw(0);this.rendered.set(true);
  }
  move(e:PointerEvent){
    const el=this.frame?.nativeElement;if(!el||!this.motion()||e.pointerType==='touch'||!this.width||!this.height)return;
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
    if(!this.motion()){this.strength=0;this.hovering=false;this.frame?.nativeElement.classList.remove('hovering');this.draw(t);return;}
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
    const size=6,radius=Math.min(w,h)*.68;
    const tiles:{x:number;y:number;dx:number;dy:number;a:number;noise:number}[]=[];
    const hue=(145+this.x/w*180+this.y/h*95+t*.025)%360;
    for(let y=0;y<h;y+=size)for(let x=0;x<w;x+=size){
      const dx=x+size/2-this.x,dy=y+size/2-this.y,dist=Math.hypot(dx,dy);
      if(dist>=radius)continue;
      const noise=((x*17+y*31)%101)/101;
      const a=Math.pow(1-dist/radius,1.35)*this.strength;
      if(a<.018)continue;
      ctx.clearRect(x,y,size,size);
      const wave=Math.sin(t*.005+noise*12);
      tiles.push({x,y,a,noise,dx:(dx/(dist||1)*48+wave*19+(noise-.5)*24)*a,
        dy:(dy/(dist||1)*48+wave*15)*a});
    }
    for(const p of tiles){
      const sw=Math.min(size,w-p.x),sh=Math.min(size,h-p.y);
      ctx.globalAlpha=1-p.a*.65;
      ctx.drawImage(this.source,p.x,p.y,sw,sh,p.x+p.dx,p.y+p.dy,sw,sh);
    }
    ctx.globalAlpha=1;
    // Tint only the visible portrait pixels around the pointer.
    ctx.globalCompositeOperation='source-atop';
    const tint=ctx.createRadialGradient(this.x,this.y,0,this.x,this.y,radius);
    tint.addColorStop(0,'hsla('+hue+',95%,58%,'+(.68*this.strength)+')');
    tint.addColorStop(.55,'hsla('+((hue+35)%360)+',90%,58%,'+(.36*this.strength)+')');
    tint.addColorStop(1,'hsla('+hue+',90%,58%,0)');
    ctx.fillStyle=tint;ctx.fillRect(0,0,w,h);
    ctx.globalCompositeOperation='source-over';
    for(const p of tiles){
      if(p.a<.18||p.noise<.38)continue;
      ctx.globalAlpha=p.a*.9;
      ctx.fillStyle='hsl('+((hue+p.noise*55)%360)+',95%,72%)';
      ctx.beginPath();ctx.arc(p.x+p.dx+size/2,p.y+p.dy+size/2,Math.max(1,p.a*3.5),0,Math.PI*2);ctx.fill();
    }
    ctx.globalAlpha=1;
  }
  greet(){this.greeting.update(v=>!v);}
  ngOnDestroy(){cancelAnimationFrame(this.raf);this.observer?.disconnect();}
}

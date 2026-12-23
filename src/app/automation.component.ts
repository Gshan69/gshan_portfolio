import { Component, signal, computed, afterNextRender, OnDestroy } from '@angular/core';

@Component({
 selector:'app-automation',standalone:true,templateUrl:'./automation.component.html'
})
export class AutomationComponent implements OnDestroy {
 readonly running=signal(true);
 readonly scenario=signal('Steady');
 readonly tick=signal(0);
 readonly scenarios=['Steady','Traffic burst','Recovery'];
 readonly nodes=computed(()=>{
   const t=this.tick(),mode=this.scenario();
   const demand=mode==='Traffic burst'?225:mode==='Recovery'?75:135;
   const loads=[0,1,2].map(i=>Math.max(5,Math.round(demand/3+Math.sin(t*.8+i*2.1)*12)));
   return loads.map((load,i)=>({name:'Node 0'+(i+1),load,capacity:100}));
 });
 readonly total=computed(()=>this.nodes().reduce((sum,n)=>sum+n.load,0));
 readonly route=computed(()=>this.nodes().reduce((a,b)=>a.load<b.load?a:b).name);
 private timer?:ReturnType<typeof setInterval>;
 private visible=()=>{if(document.hidden)this.stop();else this.start();};
 constructor(){
   afterNextRender(()=>{
     this.running.set(!matchMedia('(prefers-reduced-motion: reduce)').matches);
     document.addEventListener('visibilitychange',this.visible);this.start();
   });
 }
 private stop(){if(this.timer)clearInterval(this.timer);this.timer=undefined;}
 private start(){this.stop();if(this.running()&&!document.hidden)this.timer=setInterval(()=>this.tick.update(n=>n+1),1400);}
 toggle(){this.running.update(v=>!v);this.start();}
 select(mode:string){this.scenario.set(mode);this.tick.update(n=>n+1);}
 ngOnDestroy(){this.stop();document.removeEventListener('visibilitychange',this.visible);}
}

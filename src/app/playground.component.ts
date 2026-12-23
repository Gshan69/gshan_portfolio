import { Component, signal, computed } from '@angular/core';
import { AutomationComponent } from './automation.component';

@Component({
 selector:'app-playground',standalone:true,imports:[AutomationComponent],
 templateUrl:'./playground.component.html'
})
export class PlaygroundComponent {
 readonly experiments=['Cloud routing','Digit pixels','Score threshold'];
 readonly current=signal(0);
 readonly patterns:Record<string,string[]>={
  '0':['01110','10001','10001','10001','10001','10001','01110'],
  '1':['00100','01100','00100','00100','00100','00100','01110'],
  '7':['11111','00001','00010','00100','01000','01000','01000']
 };
 readonly pixels=signal(this.patterns['7'].join('').split('').map(v=>v==='1'));
 readonly cells=Array.from({length:35},(_,i)=>i);
 readonly digit=signal('7');
 readonly match=computed(()=>{
   const p=this.pixels();
   return Object.entries(this.patterns).map(([label,rows])=>({
    label,score:Math.round(rows.join('').split('').reduce((n,v,i)=>n+Number((v==='1')===p[i]),0)/35*100)
   })).sort((a,b)=>b.score-a.score)[0];
 });
 readonly threshold=signal(70);
 readonly scores=[22,58,36,81,48,91,63,29,76,43,68,96];
 readonly flagged=computed(()=>this.scores.filter(n=>n>=this.threshold()).length);
 chooseDigit(d:string){this.digit.set(d);this.pixels.set(this.patterns[d].join('').split('').map(v=>v==='1'));}
 togglePixel(i:number){this.pixels.update(p=>p.map((v,j)=>i===j?!v:v));}
 noise(){this.pixels.update(p=>p.map(v=>Math.random()<.16?!v:v));}
 setThreshold(e:Event){this.threshold.set(Number((e.target as HTMLInputElement).value));}
}

import { Component, input } from '@angular/core';
let nextArtId=0;
@Component({
  selector:'app-project-art', standalone:true, templateUrl:'./project-art.component.html',
  host:{'aria-hidden':'true'}
})
export class ProjectArtComponent {
  readonly art=input.required<string>();
  readonly uid='art-'+(++nextArtId);
  readonly points=Array.from({length:38},(_,i)=>({x:72+(i*53%310),y:204-(i*31%93)-(i*53%310)*.18}));
  readonly nodes=Array.from({length:12},(_,i)=>({x:65+(i%4)*115,y:56+Math.floor(i/4)*78}));
  paint(name:string){return 'url(#'+this.uid+'-'+name+')';}
}

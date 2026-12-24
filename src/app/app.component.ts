import { Component, ElementRef, ViewChild, signal, computed, OnDestroy, afterNextRender } from '@angular/core';
import { PlaygroundComponent } from './playground.component';
import { PortraitComponent } from './portrait.component';
import { ProjectArtComponent } from './project-art.component';
import { PROJECTS, Project } from './projects';

@Component({
  selector:'app-root', standalone:true, imports:[ProjectArtComponent,PortraitComponent,PlaygroundComponent],
  templateUrl:'./app.component.html'
})
export class AppComponent implements OnDestroy {
  readonly cover=signal(true);
  readonly menuOpen=signal(false);
  readonly menuItems=[
    {id:'home',label:'Home'},{id:'about',label:'About'},{id:'work',label:'Projects'},
    {id:'details',label:'Details'},{id:'playground',label:'Playground'},{id:'contact',label:'Contact'}
  ];
  readonly entering=signal(false);
  @ViewChild('mainContent') mainContent?:ElementRef<HTMLElement>;
  @ViewChild('menuButton') menuButton?:ElementRef<HTMLButtonElement>;
  @ViewChild('menuPanel') menuPanel?:ElementRef<HTMLElement>;
  private menuKey=(event:KeyboardEvent)=>{if(event.key==='Escape'&&this.menuOpen())this.closeMenu();};
  private coverTimer?:ReturnType<typeof setTimeout>;
  coverMove(event:PointerEvent){
    if(event.pointerType==='touch'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const el=event.currentTarget as HTMLElement,r=el.getBoundingClientRect();
    el.style.setProperty('--cover-x',((event.clientX-r.left)/r.width*100)+'%');
    el.style.setProperty('--cover-y',((event.clientY-r.top)/r.height*100)+'%');
  }
  coverLeave(event:PointerEvent){
    const el=event.currentTarget as HTMLElement;
    el.style.setProperty('--cover-x','50%');el.style.setProperty('--cover-y','45%');
  }
  enterCover(){
    if(this.entering())return;
    this.entering.set(true);
    const delay=matchMedia('(prefers-reduced-motion: reduce)').matches?0:900;
    this.coverTimer=setTimeout(()=>{
      this.cover.set(false);this.entering.set(false);
      requestAnimationFrame(()=>{
        this.mainContent?.nativeElement.focus({preventScroll:true});
        if(location.hash)document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
      });
    },delay);
  }
  readonly contactStatus=signal('');
  composeEmail(event:Event){
    event.preventDefault();
    const form=event.currentTarget as HTMLFormElement;
    if(!form.reportValidity())return;
    const data=new FormData(form);
    const name=String(data.get('name')||'').trim();
    const email=String(data.get('email')||'').trim();
    const message=String(data.get('message')||'').trim();
    const subject=encodeURIComponent('Portfolio enquiry from '+name);
    const body=encodeURIComponent(message+'\n\n'+name+'\n'+email);
    this.contactStatus.set('Your email app should open with a draft. You can also email me directly.');
    window.location.href='mailto:gaurishankarhazarika611@gmail.com?subject='+subject+'&body='+body;
  }
  async copyEmail(){
    try{await navigator.clipboard.writeText('gaurishankarhazarika611@gmail.com');this.contactStatus.set('Email address copied.');}
    catch{this.contactStatus.set('Email: gaurishankarhazarika611@gmail.com');}
  }
  readonly projects=PROJECTS;
  readonly selected=signal(0);
  readonly auto=signal(true);
  readonly motion=signal(true);
  readonly tone=signal(0);
  readonly filter=signal('All');
  readonly active=signal('home');
  readonly clock=signal('');
  readonly progress=signal(0);
  readonly detail=signal<Project|null>(null);
  readonly featured=computed(()=>this.projects[this.selected()]);
  readonly visibleProjects=computed(()=>this.projects.filter(p=>this.filter()==='All'||p.category===this.filter()));
  readonly filters=['All','Web','AI / ML','Cloud'];
  readonly skillGroups=[
    {name:'Languages',note:'Programming and data work',items:['C','C++','Java','Python','SQL','JavaScript']},
    {name:'Web',note:'Interfaces and web applications',items:['HTML','CSS','PHP','MySQL','JavaScript']},
    {name:'Cloud',note:'Cloud platforms and infrastructure',items:['Microsoft Azure','Google Cloud','AWS']},
    {name:'Tools',note:'Development workflows',items:['Git','GitHub','Linux','VS Code']}
  ];
  readonly skillTab=signal(0);
  readonly education=[
    {school:'Alliance University',degree:'B.Tech · Computer Science & Engineering',date:'Expected 2027',detail:'Cloud Computing specialization · Final year, 8th semester · CGPA 7.5'},
    {school:'Delhi Public School, Numaligarh',degree:'CBSE Class XII',date:'2022',detail:'Numaligarh, Assam · Percentage 65%'},
    {school:'Delhi Public School, Numaligarh',degree:'CBSE Class X',date:'2020',detail:'Numaligarh, Assam · Percentage 92%'}
  ];
  readonly educationOpen=signal(0);
  readonly skills=['C','C++','Java','Python','SQL','JavaScript','HTML','CSS','PHP','MySQL','Microsoft Azure','Google Cloud','AWS','Git','GitHub','Linux','VS Code'];
  readonly certs=[
    {provider:'Microsoft Azure',name:'Azure Fundamentals',code:'AZ-900 · 2025',type:'Cloud foundations'},
    {provider:'Google Cloud',name:'Professional Data Engineer',code:'Data engineering',type:'Cloud data'},
    {provider:'Amazon Web Services',name:'Certified Data Engineer – Associate',code:'Associate',type:'Cloud data'},
    {provider:'Oracle',name:'Gen AI Professional',code:'Generative AI',type:'AI'},
    {provider:'Containers',name:'Introduction to Containers',code:'Docker · Kubernetes · OpenShift',type:'Infrastructure'}
  ];
  readonly activityCards=[
    {label:'Academic',title:'JEE Main',detail:'90th percentile · Qualified for JEE Advanced'},
    {label:'Coding',title:'100+ HackerRank problems',detail:'Programming practice and problem solving'},
    {label:'Learning',title:'Workshops & training',detail:'Two-day HTML5 workshop · Six-week CEH training'},
    {label:'Olympiads',title:'NSO · IMO · IEO',detail:'National and international Olympiad medals'},
    {label:'Leadership',title:'Best Speaker & Debater',detail:'Model United Nations participation'},
    {label:'Sports',title:'Basketball champion',detail:'District-level championship'},
    {label:'University',title:'Mr. Alliance',detail:'Alliance University title holder'}
  ];
  readonly achievements=['JEE Main 90th percentile · Qualified for JEE Advanced','100+ HackerRank coding problems','Two-day HTML5 workshop and six-week CEH training','Olympiad medals · NSO, IMO, IEO','Best Speaker and Debater at MUN','District-level basketball champion','Mr. Alliance title holder'];
  @ViewChild('projectDialog') dialog?:ElementRef<HTMLDialogElement>;
  private timer?:ReturnType<typeof setInterval>;
  private clockTimer?:ReturnType<typeof setInterval>;
  private scrollHandler=()=>{
    const max=document.documentElement.scrollHeight-innerHeight;
    this.progress.set(max>0?scrollY/max*100:0);
    let id='home';
    for(const name of ['home','about','work','details','playground','contact']){
      const el=document.getElementById(name);
      if(el && el.getBoundingClientRect().top<innerHeight*.4)id=name;
    }
    this.active.set(id);
  };
  private visibility=()=>this.restartAuto();
  constructor(){
    afterNextRender(()=>{
      const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
      this.motion.set(!reduced);this.auto.set(!reduced);
      this.updateClock();this.clockTimer=setInterval(()=>this.updateClock(),1000);
      window.addEventListener('keydown',this.menuKey);
      window.addEventListener('scroll',this.scrollHandler,{passive:true});
      document.addEventListener('visibilitychange',this.visibility);
      this.restartAuto();this.scrollHandler();
    });
  }
  private updateClock(){this.clock.set(new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kolkata',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(new Date()));}
  private restartAuto(){
    if(this.timer)clearInterval(this.timer);
    if(this.auto()&&!document.hidden)this.timer=setInterval(()=>this.selected.update(n=>(n+1)%this.projects.length),7000);
  }
  selectProject(i:number){this.selected.set(i);this.restartAuto();}
  toggleAuto(){this.auto.update(v=>!v);this.restartAuto();}
  toggleMenu(){
    if(this.menuOpen()){this.closeMenu();return;}
    this.menuOpen.set(true);
    requestAnimationFrame(()=>this.menuPanel?.nativeElement.querySelector<HTMLAnchorElement>('a')?.focus());
  }
  closeMenu(){
    if(!this.menuOpen())return;
    this.menuOpen.set(false);
    requestAnimationFrame(()=>this.menuButton?.nativeElement.focus());
  }
  trapMenuFocus(event:KeyboardEvent){
    if(event.key!=='Tab')return;
    const links=[...(this.menuPanel?.nativeElement.querySelectorAll<HTMLAnchorElement>('a')??[])];
    if(!links.length)return;
    const first=links[0],last=links[links.length-1];
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
  tilt(event:PointerEvent){
    if(!this.motion()||!matchMedia("(pointer:fine)").matches)return;
    const el=event.currentTarget as HTMLElement,r=el.getBoundingClientRect();
    el.style.setProperty("--tilt-x", ((.5-(event.clientY-r.top)/r.height)*12)+"deg");
    el.style.setProperty("--tilt-y", (((event.clientX-r.left)/r.width-.5)*16)+"deg");
  }
  untilt(event:PointerEvent){const el=event.currentTarget as HTMLElement;el.style.setProperty("--tilt-x","0deg");el.style.setProperty("--tilt-y","0deg");}
  toggleMotion(){this.motion.update(v=>!v);}
  openProject(p:Project){this.detail.set(p);this.dialog?.nativeElement.showModal();}
  closeProject(){this.dialog?.nativeElement.close();}
  ngOnDestroy(){
    if(this.coverTimer)clearTimeout(this.coverTimer);
    if(this.timer)clearInterval(this.timer);if(this.clockTimer)clearInterval(this.clockTimer);
    window.removeEventListener('scroll',this.scrollHandler);document.removeEventListener('visibilitychange',this.visibility);
    window.removeEventListener('keydown',this.menuKey);
  }
}


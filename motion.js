(()=>{
if(!window.React)return;
const {useState,useEffect}=React,h=React.createElement;
const read=(k,d)=>{try{return localStorage.getItem(k)??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem(k,v)}catch{}};
function ScrollBar(){
  const [p,set]=useState(0);
  useEffect(()=>{const f=()=>set(scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));addEventListener("scroll",f,{passive:true});return()=>removeEventListener("scroll",f)},[]);
  return h("div",{className:"progress",style:{transform:`scaleX(${p})`}});
}
function Timer(){
  const [end,setEnd]=useState(+read("paperpilot-end",0)),[now,setNow]=useState(Date.now());
  useEffect(()=>{const t=setInterval(()=>setNow(Date.now()),1000);return()=>clearInterval(t)},[]);
  const start=hrs=>{const e=hrs?Date.now()+hrs*36e5:0;setNow(Date.now());setEnd(e);write("paperpilot-end",e)};
  const left=Math.max(0,Math.round((end-now)/1000)),f=n=>String(n).padStart(2,"0");
  return h("section",null,h("h3",null,"Hackathon timer"),
    h("div",{className:"clock",role:"timer"},`${f(left/3600|0)}:${f((left%3600)/60|0)}:${f(left%60)}`),
    end>0&&!left&&h("b",null,"Time is up"),
    h("div",{className:"row"},[6,12,24,36].map(n=>h("button",{key:n,onClick:()=>start(n)},n+" hours")),h("button",{onClick:()=>start(0)},"Reset")));
}
function Notes(){
  const [t,set]=useState(read("paperpilot-notes",""));
  return h("section",null,h("h3",null,"Team notes"),h("textarea",{value:t,placeholder:"Ideas, tasks, links…",onChange:e=>{set(e.target.value);write("paperpilot-notes",e.target.value)}}),h("small",null,"Saved in this browser."));
}
function Recent(){
  const [,set]=useState(0);useEffect(()=>{const o=new MutationObserver(()=>setTimeout(()=>set(n=>n+1),500));o.observe($("#status"),{childList:true});return()=>o.disconnect()},[]);
  const list=loadHist().slice(0,3);
  const use=b=>{$("#problem").value=b.problem;$("#theme").value=b.theme||"";$("#extras").value=b.extras||"";scrollTo({top:0,behavior:"smooth"})};
  return h("section",null,h("h3",null,"Recent searches"),list.length?list.map(x=>h("button",{key:x.t,onClick:()=>use(x.brief)},clip(x.brief.problem,40))):h("small",null,"Your last searches will show here."));
}
const add=(id,el,sel,pos)=>{const d=document.createElement("div");d.id=id;document.querySelector(sel).insertAdjacentElement(pos,d);ReactDOM.createRoot(d).render(el)};
add("uiProgress",h(ScrollBar),"#uiFloat","afterend");
add("uiWidgets",h("div",{className:"widgets"},h(Timer),h(Notes),h(Recent)),"#results","afterend");
})();

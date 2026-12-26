(()=>{
if(!window.React)return;
const {useState,useEffect}=React,h=React.createElement;
const VIEWS=[["search","Search"],["pdf","PDF chat"],["gaps","Gaps"],["compare","Compare"]];
const go=v=>{const f=()=>{document.body.dataset.view=v;dispatchEvent(new CustomEvent("view"))};document.startViewTransition?document.startViewTransition(f):f()};
document.body.dataset.view="search";
function useWatch(sel){const [,set]=useState(0);useEffect(()=>{const o=new MutationObserver(()=>set(n=>n+1));o.observe($(sel),{childList:true,subtree:true,characterData:true});return()=>o.disconnect()},[])}
function Tabs(){
  const [,set]=useState(0);useEffect(()=>{const f=()=>set(n=>n+1);addEventListener("view",f);return()=>removeEventListener("view",f)},[]);
  const i=VIEWS.findIndex(v=>v[0]===document.body.dataset.view);
  return h("nav",{className:"tabs"},h("i",{style:{transform:`translateX(${i*100}%)`}}),VIEWS.map(([k,n])=>h("button",{key:k,"aria-current":k===VIEWS[i][0],onClick:()=>go(k)},n)));
}
function Island(){
  useWatch("#status");const s=$("#status").textContent,busy=/^(Building|Searching|Analysing)/.test(s);
  useEffect(()=>{document.body.classList.toggle("busy",busy)},[busy]);
  return busy?h("div",{className:"island",role:"status"},s):null;
}
const Ring=({r,p,c})=>[h("circle",{key:"t",cx:60,cy:60,r,stroke:"var(--line)"}),h("circle",{key:"v",cx:60,cy:60,r,stroke:c,strokeLinecap:"round",strokeDasharray:`${p*2*Math.PI*r} 999`})];
function Bento(){
  useWatch("#results");const [open,setOpen]=useState(false);
  const items=lastRun?.items||[];if(!items.length)return null;
  const share=(l,f)=>l.length?l.filter(f).length/l.length:0,papers=items.filter(i=>i.type==="papers");
  const R=[["Relevant",share(items,i=>i.rel>=5),"var(--good)"],["Free PDF",share(papers,i=>i.pdf),"var(--accent)"],["Scored",share(items,i=>i.rel!=null),"var(--accent2)"]];
  const years={};papers.forEach(p=>{const y=itYear(p);if(y)years[y]=(years[y]||0)+1});
  const ys=Object.keys(years).sort().slice(-8),max=Math.max(1,...Object.values(years));
  const find=v=>items.forEach(i=>document.getElementById(i.id)?.classList.toggle("nomatch",!(i.title+" "+i.snippet).toLowerCase().includes(v.toLowerCase())));
  return h(React.Fragment,null,
    h("div",{className:"bento"},
      h("div",{className:"tile"},h("svg",{width:120,height:120},R.map(([n,p,c],k)=>h(Ring,{key:n,r:52-k*13,p,c}))),R.map(([n,p,c])=>h("div",{key:n,style:{color:c}},`${n} ${Math.round(p*100)}%`))),
      h("div",{className:"tile"},"Papers by year",h("div",{className:"bars"},ys.map(y=>h("div",{key:y},years[y],h("i",{style:{height:years[y]/max*80}}),y))))),
    h("div",{className:"find"+(open?" open":"")},h("input",{type:"text",placeholder:"Search within results",tabIndex:open?0:-1,onChange:e=>find(e.target.value)}),
      h("button",{onClick:e=>{if(open){e.currentTarget.previousSibling.value="";find("")}setOpen(!open)}},open?"Close":"Find in results")));
}
const show=(title,desc)=>{modalMode="x";curTool=null;openModal(title,desc);$("#mIn").hidden=true;$("#mGo").hidden=true};
const papers=()=>(lastRun?.items||[]).filter(i=>i.type==="papers");
const copy=async(t,msg)=>{try{await navigator.clipboard.writeText(t);setStatus(msg)}catch{show("Copy this","");$("#mOut").textContent=t}};
async function litTable(){
  show("Literature review table","Built from abstracts only. Check before citing.");
  const l=papers().slice(0,10);if(!l.length){$("#mOut").textContent="Run a paper search first.";return}
  $("#mOut").textContent="Building…";
  try{
    const d=await groq([{role:"system",content:'From each abstract extract method, dataset, result and limitation, max 12 words each. Use "Not stated" if the abstract does not say. JSON only: {"rows":[{"n":1,"method":"","dataset":"","result":"","limitation":""}]}'},{role:"user",content:l.map((p,i)=>`${i+1}. ${p.title}: ${clip(p.snippet,600)}`).join("\n")}],{response_format:{type:"json_object"},max_tokens:2500});
    const K=["method","dataset","result","limitation"],rows=parseJSON(d.choices[0].message.content)?.rows||[];
    $("#mOut").innerHTML=`<div class="tblwrap"><table class="cmptbl"><tr><th>Paper</th>${K.map(k=>`<th>${k[0].toUpperCase()+k.slice(1)}</th>`).join("")}</tr>${rows.map(r=>`<tr><td>${esc(l[r.n-1]?.title)}</td>${K.map(k=>`<td>${esc(r[k])}</td>`).join("")}</tr>`).join("")}</table></div>`;
  }catch(e){$("#mOut").textContent="Error: "+e.message}
}
const bib=()=>papers().map((p,i)=>{const a=p.meta.split(" · ")[0].split(", ");return`@misc{paper${i+1},\n  title={${p.title}},\n  author={${a.join(" and ")}${a.length>=3?" and others":""}},\n  year={${itYear(p)||""}},\n  url={${p.url}}\n}`}).join("\n\n");
const ACTS=[...VIEWS.map(([k,n])=>["Go to "+n,()=>go(k)]),
  ["Literature review table",litTable],
  ["Copy citations (BibTeX)",()=>papers().length?copy(bib(),"Citations copied. Check author names before use."):setStatus("Run a paper search first.")],
  ["Share this search",()=>{const b=briefObj();copy(location.href.split("#")[0]+"#s="+encodeURIComponent(JSON.stringify(b)),"Link copied. It shares the problem, not the results.")}]];
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR)ACTS.push(["Speak the problem statement",()=>{go("search");const r=new SR();r.lang="en-IN";r.onresult=e=>{$("#problem").value+=" "+e.results[0][0].transcript};r.onerror=()=>setStatus("Voice input failed.");r.onend=()=>{if($("#status").textContent==="Listening…")setStatus("")};setStatus("Listening…");r.start()}]);
ACTS.slice().reverse().forEach(([n,f])=>{const b=document.createElement("button");b.textContent=n;b.onclick=()=>{toggleMenu(false);f()};$("#menu").prepend(b)});
try{const b=JSON.parse(decodeURIComponent(location.hash.match(/^#s=(.*)/)[1]));$("#problem").value=b.problem||"";$("#theme").value=b.theme||"";$("#extras").value=b.extras||""}catch{}
const add=(where,el,pos)=>{const d=document.createElement("div");d.id=where;$(pos[0]).insertAdjacentElement(pos[1],d);ReactDOM.createRoot(d).render(el)};
add("uiTabs",h(Tabs),[".hero","beforebegin"]);add("uiBento",h(Bento),["#results","beforebegin"]);add("uiIsland",h(Island),["#uiFloat","afterend"]);
})();

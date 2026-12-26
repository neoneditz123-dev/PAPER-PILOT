(()=>{
if(!window.React)return;
const {useState,useEffect}=React,h=React.createElement;
function flip(e){
  const next=document.documentElement.dataset.theme==="light"?"dark":"light",r=e.target.closest("button").getBoundingClientRect(),el=document.documentElement;
  if(!document.startViewTransition)return setTheme(next);
  el.style.setProperty("--x",r.left+r.width/2+"px");el.style.setProperty("--y",r.top+r.height/2+"px");el.classList.add("theming");
  document.startViewTransition(()=>setTheme(next)).finished.finally(()=>el.classList.remove("theming"));
}
addEventListener("click",e=>{if(e.target.closest("#themeBtn")){e.stopPropagation();flip(e);toggleMenu(false)}},true);
const tab=n=>document.querySelectorAll(".tabs button")[n].click();
const menu=name=>[...document.querySelectorAll("#menu button")].find(b=>b.textContent===name)?.click();
const later=f=>e=>{e.stopPropagation();f()};
const FEATURES=[
 ["Find research","Get papers and projects for your problem.","Start",()=>$("#problem").focus()],
 ["Chat with a PDF","Upload a paper and ask about it.","Open",()=>tab(1)],
 ["Find gaps","See what your results may not have solved. Search first.","Open",()=>tab(2)],
 ["Compare two papers","Pick two papers and see which scores higher.","Open",()=>tab(3)],
 ["Literature table","Method, dataset and result for each paper. Search first.","Make table",()=>menu("Literature review table")],
 ["Saved papers","Everything you pressed Save on.","View",()=>showSaved()],
 ["Copilot","Ask any question in a chat.","Chat",()=>openCopilot(true)],
 ["Pitch outline","A slide plan for your demo.","Create",()=>openTool("pitch")]];
const FAQ=[["What is a problem statement?","The challenge you want to solve, in a sentence or two."],
 ["What is an abstract?","The short summary at the start of a research paper."],
 ["What does the score out of 10 mean?","The AI's estimate of how useful a result is for your problem. Read the source before trusting it."],
 ["Where is my data kept?","Saved papers and history stay in this browser. Text you send to AI features goes to the AI provider."]];
const EXAMPLE={problem:"Traffic signals use fixed timers, so vehicles wait even when the other road is empty.",theme:"Smart cities"};
function Guide(){
  const [,set]=useState(0);
  useEffect(()=>{const f=()=>setTimeout(()=>set(n=>n+1));["input","click"].forEach(t=>addEventListener(t,f,true));const o=new MutationObserver(f);o.observe($("#results"),{childList:true});return()=>{o.disconnect();["input","click"].forEach(t=>removeEventListener(t,f,true))}},[]);
  const steps=[["1. Describe the problem","Type it in the box below, or try the example.",!!$("#problem").value.trim()],
    ["2. Press Find research","Wait for the results and scores.",!!lastRun],
    ["3. Save useful papers","Press Save on any result.",loadSaved().length>0]];
  const example=()=>{$("#problem").value=EXAMPLE.problem;$("#theme").value=EXAMPLE.theme;$("#goBtn").scrollIntoView({behavior:"smooth",block:"center"})};
  return h("section",{className:"guide"},
    h("h3",null,"How to use PaperPilot"),
    h("div",{className:"gsteps"},steps.map(([t,d,done])=>h("div",{key:t,className:done?"done":""},h("b",null,(done?"✓ ":"")+t),h("p",null,d)))),
    h("p",null,h("button",{onClick:example},"Try an example")),
    h("details",{open:!lastRun},h("summary",null,"All features"),h("div",{className:"cards",style:{marginTop:10}},FEATURES.map(([t,d,b,f])=>h("div",{key:t},h("b",null,t),h("p",null,d),h("button",{onClick:later(f)},b))))),
    h("details",{id:"faq"},h("summary",null,"Questions beginners ask"),FAQ.map(([q,a])=>h("details",{key:q},h("summary",null,q),h("p",null,a)))));
}
const help=()=>{tab(0);$("#faq").open=true;$("#uiGuide").scrollIntoView({behavior:"smooth"})};
const Header=()=>h("div",{className:"hbtns"},h("button",{onClick:help},"Help"),h("button",{className:"sw",onClick:flip,"aria-label":"Switch dark or light theme"},h("i")));
const add=(id,el,sel,pos)=>{const d=document.createElement("div");d.id=id;$(sel).insertAdjacentElement(pos,d);ReactDOM.createRoot(d).render(el)};
add("uiHead",h(Header),".menu-wrap","beforebegin");add("uiGuide",h(Guide),".formcard","beforebegin");
["Upload a PDF, wait for it to load, then type a question.","Run a search first, then press the button.","Choose two papers from the lists, then press Compare."].forEach((t,i)=>{
  const p=document.createElement("p");p.className="hint2";p.textContent=t;
  const tryAdd=()=>{const s=document.querySelectorAll("#uiPaste>section")[i];if(s)s.querySelector("h3").after(p);else setTimeout(tryAdd,100)};tryAdd();
});
})();

(()=>{
const KEYS=[["problem",/^(problem( statement)?)/],["theme",/^(theme( ?\/ ?domain)?|domain)/],["extras",/^(constraints( ?\/ ?notes)?|notes)/],["sol",/^(solutions?( type)?|kind of solution)/],["types",/^(research( types?)?)/]];
function parse(text){
  const out={};let cur=null,labelled=false;
  for(const line of text.replace(/^\uFEFF/,"").split(/\r?\n/)){
    const m=line.match(/^\s*#*\s*\**([A-Za-z /]+?)\**\s*(?::\**\s*(.*))?$/);
    const name=m?.[1].trim().toLowerCase();
    const key=name&&KEYS.find(([,re])=>name.match(re)?.[0]===name);
    if(key){cur=key[0];labelled=true;out[cur]=(m[2]||"").trim()}
    else if(cur)out[cur]=(out[cur]+"\n"+line).trim();
  }
  return labelled?out:{problem:text.trim()};
}
function chips(name,value,chk,input,match){
  const boxes=[...document.querySelectorAll(`input[name=${name}]`)],others=[];
  boxes.forEach(b=>b.checked=false);
  value.split(/[,;\n]/).map(s=>s.replace(/^[-*\s]+/,"").trim()).filter(Boolean).forEach(v=>{
    const box=boxes.find(b=>match(b.value).includes(v.toLowerCase()));
    if(box)box.checked=true;else others.push(v);
  });
  $("#"+chk).checked=others.length>0;$("#"+input).hidden=!others.length;$("#"+input).value=others.join(", ");
}
const box=document.createElement("div");box.className="full";
box.innerHTML='<label class="lbl" for="upFile">Or upload a text file (.txt or .md)</label><input type="file" id="upFile" accept=".txt,.md,text/plain"> <button type="button" id="upSample">Download sample file</button><div class="hint" id="upMsg" role="status">The file fills the fields below. Check them before searching.</div>';
$("#problem").closest(".fields").prepend(box);
$("#upFile").addEventListener("change",async e=>{
  const f=e.target.files[0],msg=$("#upMsg");if(!f)return;
  if(f.size>100000){msg.textContent="That file is too large. Keep it under 100 KB.";return}
  const d=parse(await f.text());e.target.value="";
  if(!d.problem){msg.textContent="No problem statement found. Start a line with “Problem:”.";return}
  $("#problem").value=d.problem.slice(0,5000);$("#theme").value=(d.theme||"").slice(0,200);$("#extras").value=(d.extras||"").slice(0,500);
  if(d.sol)chips("sol",d.sol,"solOtherChk","solOther",v=>[v.toLowerCase()]);
  if(d.types)chips("type",d.types,"typeOtherChk","typeOther",v=>{const t=TYPES.find(t=>t.id===v);return[v,t.label.toLowerCase(),t.badge.toLowerCase()+"s",t.label.toLowerCase().split(" (")[0]]});
  msg.textContent=`Filled from ${f.name}${d.problem.length>5000?" (problem shortened to 5,000 characters)":""}. Check the fields, then press Find research.`;
  $("#problem").dispatchEvent(new Event("input",{bubbles:true}));
});
$("#upSample").addEventListener("click",()=>{
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob(["Problem: Traffic signals use fixed timers, so vehicles wait even when the other road is empty.\nDomain: Smart cities\nConstraints: 24 hours, team of 4\nSolution: Web app, AI / ML model\nResearch: Research papers, Datasets\n"],{type:"text/plain"}));
  a.download="problem-sample.txt";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
});
window.parseBrief=parse;
})();

(()=>{
const tool=TOOLS.find(t=>t.id==="qa");
tool.ask="Type a judge's question, or leave empty to generate 10 automatically";
tool.desc="Get a clear answer and key points for each question.";
const base=runToolModal;
window.runToolModal=async()=>{
  const t=curTool;if(t?.id!=="qa")return base();
  const q=$("#mIn").value.trim(),b=lastRun?.brief||briefObj(),out=$("#mOut"),go=$("#mGo");
  if(!q&&!b.problem){out.innerHTML="<p>Type a question, or enter a problem statement in the form first.</p>";return}
  go.disabled=true;$("#mCopy").hidden=true;out.innerHTML='<p class="dots">Preparing answers</p>';
  const user=(b.problem?briefText(b):"(no brief given)")+(lastRun?.summary?"\nCurrent plan: "+lastRun.summary:"")+"\n\n"+(q?"Answer this judge question: "+q:"Write 10 likely tough judge questions (technical, feasibility, impact, business, ethics) with answers.");
  try{
    const d=await groq([{role:"system",content:'You coach a hackathon team for judge questions. Use simple spoken English. Do not invent features, numbers or test results; if the brief does not say, suggest what the team should check. JSON only: {"qa":[{"question":"","answer":"2-3 sentences","points":["short key point","2 to 4 points"]}]}'},{role:"user",content:user}],{response_format:{type:"json_object"},temperature:.4,max_tokens:3500});
    const list=(parseJSON(d.choices[0].message.content)?.qa||[]).filter(x=>x.question&&x.answer);
    if(!list.length)throw new Error("The reply could not be read. Press the button to try again.");
    const pts=x=>Array.isArray(x.points)?x.points:[];
    out.innerHTML=list.map((x,i)=>`<article class="qa"><h4>${q?"":i+1+". "}${esc(x.question)}</h4><p>${esc(x.answer)}</p><ul>${pts(x).map(p=>`<li>${esc(p)}</li>`).join("")}</ul></article>`).join("");
    t.raw=list.map(x=>`### ${x.question}\n${x.answer}\n${pts(x).map(p=>"- "+p).join("\n")}`).join("\n\n");
    $("#mCopy").hidden=false;go.textContent="Generate";
    if(lastRun){(lastRun.extras??={})[t.title]=t.raw;saveHistory()}
  }catch(e){out.innerHTML=`<p style="color:var(--bad)">Error: ${esc(e.message)}</p>`}
  finally{go.disabled=false}
};
})();

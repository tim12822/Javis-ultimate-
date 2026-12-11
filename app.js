(() => {
  const KEY = "jarvis_ultimate_build001";
  const initial = {
    sessions: [], assessments: [], queue: [],
    paper: { cash: 10000, holdings: { ORBIT: 0, NOVA: 0, PULSE: 0 }, cost: { ORBIT: 0, NOVA: 0, PULSE: 0 }, trades: [] }
  };
  let state = load();
  const prices = { ORBIT: 125, NOVA: 82.5, PULSE: 46.25 };
  let activeAsset = "ORBIT";
  const history = {
    ORBIT: [118,119,117,121,120,123,122,124,121,125],
    NOVA: [80,81,79,80.5,82,81.5,83,82,81.8,82.5],
    PULSE: [43,44,43.5,45,44.2,45.8,46,45.5,46.25]
  };

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (!raw) return structuredClone(initial);
      return { ...structuredClone(initial), ...raw, paper: { ...structuredClone(initial.paper), ...(raw.paper || {}) } };
    } catch { return structuredClone(initial); }
  }
  function save() { localStorage.setItem(KEY, JSON.stringify(state)); renderAll(); }
  function money(n) { return new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(n); }
  function toast(msg) {
    const el = document.getElementById("toast"); el.textContent = msg; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer = setTimeout(()=>el.classList.remove("show"),2400);
  }
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  function showTab(id) {
    document.querySelectorAll(".view").forEach(v=>v.classList.toggle("active",v.id===id));
    document.querySelectorAll(".tab").forEach(b=>b.classList.toggle("active",b.dataset.tab===id));
    if (id==="trading") drawChart();
    window.scrollTo({top:0,behavior:"smooth"});
  }
  document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
  document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.go)));

  document.getElementById("save-assessment").addEventListener("click",()=>{
    const subject=document.getElementById("subject").value;
    const topic=document.getElementById("topic").value.trim();
    const answer=document.getElementById("answer").value.trim();
    if(!topic || !answer){toast("Please enter a topic and your explanation.");return;}
    const confidence=Number(document.getElementById("difficulty").value || 2);
    state.assessments.unshift({subject,topic,answer,confidence,date:new Date().toISOString()});
    state.sessions.unshift({subject,topic,date:new Date().toISOString()});
    save(); document.getElementById("topic").value="";document.getElementById("answer").value="";
    toast("Learning record saved.");
  });
  document.getElementById("clear-assessment").addEventListener("click",()=>{
    document.getElementById("topic").value="";document.getElementById("answer").value="";
  });
  document.getElementById("add-study").addEventListener("click",()=>{
    const task=document.getElementById("study-task").value.trim();
    if(!task){toast("Enter a study task first.");return;}
    state.queue.push({id:Date.now(),task,confidence:Number(document.getElementById("difficulty").value),done:false});
    document.getElementById("study-task").value="";save();toast("Added to your study queue.");
  });
  document.getElementById("study-queue").addEventListener("click",e=>{
    const id=Number(e.target.dataset.done); if(!id)return;
    const item=state.queue.find(x=>x.id===id); if(item){item.done=!item.done;save();}
  });

  function renderEducation(){
    const q=document.getElementById("study-queue");
    q.classList.toggle("empty-state",state.queue.length===0);
    q.innerHTML=state.queue.length?state.queue.map(x=>`<div class="queue-item"><div><strong>${escapeHtml(x.task)}</strong><small>${x.done?"Completed":"Open"} · Confidence ${x.confidence}/4</small></div><button class="btn tiny ghost" data-done="${x.id}">${x.done?"Reopen":"Complete"}</button></div>`).join(""):"No study tasks yet.";
    const t=document.getElementById("topic-list");
    const groups={};
    state.assessments.forEach(a=>{const k=a.subject+" — "+a.topic;(groups[k] ||= []).push(a);});
    const entries=Object.entries(groups);
    t.classList.toggle("empty-state",!entries.length);
    t.innerHTML=entries.length?entries.map(([name,arr])=>{
      const avg=arr.reduce((s,a)=>s+a.confidence,0)/arr.length;
      const pct=Math.round(avg/4*100);
      const label=avg<2?"Needs practice":avg<3?"Developing":"More confident";
      return `<div class="topic-row"><strong>${escapeHtml(name)}<br><small>${label} · ${arr.length} check-in(s)</small></strong><div class="bar"><span style="width:${pct}%"></span></div><small>${pct}%</small></div>`;
    }).join(""):"Save a self-assessment to begin building your learning profile.";
  }
  function renderMemory(){
    const learn=document.getElementById("memory-learning");
    learn.classList.toggle("empty-state",!state.assessments.length);
    learn.innerHTML=state.assessments.length?state.assessments.slice(0,12).map(a=>`<div class="queue-item"><div><strong>${escapeHtml(a.subject)}: ${escapeHtml(a.topic)}</strong><small>${new Date(a.date).toLocaleString()} · Confidence ${a.confidence}/4</small></div></div>`).join(""):"No learning records yet.";
    const trade=document.getElementById("memory-trading");
    trade.classList.toggle("empty-state",!state.paper.trades.length);
    trade.innerHTML=state.paper.trades.length?state.paper.trades.slice(0,12).map(t=>`<div class="queue-item"><div><strong>${t.side} ${t.asset}</strong><small>${t.units.toFixed(4)} units · ${money(t.total)} · ${new Date(t.date).toLocaleString()}</small></div></div>`).join(""):"No simulated trades yet.";
  }
  function portfolio(){
    const units=state.paper.holdings[activeAsset]||0;
    const value=units*prices[activeAsset];
    const cost=state.paper.cost[activeAsset]||0;
    const pnl=value-cost;
    document.getElementById("cash-balance").textContent=money(state.paper.cash);
    document.getElementById("units-held").textContent=units.toFixed(4);
    document.getElementById("position-value").textContent=money(value);
    const p=document.getElementById("unrealised");p.textContent=money(pnl);p.className=pnl>=0?"positive":"negative";
    document.getElementById("asset-price").textContent=money(prices[activeAsset]);
  }
  function drawChart(){
    const canvas=document.getElementById("market-chart");if(!canvas)return;
    const rect=canvas.getBoundingClientRect();const dpr=window.devicePixelRatio||1;
    canvas.width=Math.max(300,rect.width*dpr);canvas.height=Math.max(140,rect.height*dpr);
    const ctx=canvas.getContext("2d");ctx.scale(dpr,dpr);
    const w=canvas.width/dpr,h=canvas.height/dpr;
    ctx.clearRect(0,0,w,h);
    const vals=history[activeAsset];const min=Math.min(...vals)-2,max=Math.max(...vals)+2;
    ctx.strokeStyle="rgba(105,208,255,.12)";ctx.lineWidth=1;
    for(let i=1;i<4;i++){const y=h*i/4;ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(w,y);ctx.stroke();}
    const pts=vals.map((v,i)=>({x:i*w/(vals.length-1),y:h-((v-min)/(max-min))*h*.82-h*.08}));
    const grad=ctx.createLinearGradient(0,0,0,h);grad.addColorStop(0,"rgba(58,190,255,.30)");grad.addColorStop(1,"rgba(58,190,255,0)");
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.lineTo(w,h);ctx.lineTo(0,h);ctx.closePath();ctx.fillStyle=grad;ctx.fill();
    ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.strokeStyle="#68d5ff";ctx.lineWidth=2;ctx.stroke();
    const last=pts[pts.length-1];ctx.beginPath();ctx.arc(last.x,last.y,4,0,Math.PI*2);ctx.fillStyle="#d8f8ff";ctx.fill();
  }
  function updateMarket(){
    Object.keys(prices).forEach(asset=>{
      const move=(Math.random()-.48)*(prices[asset]*.006);
      prices[asset]=Math.max(.5,prices[asset]+move);
      history[asset].push(prices[asset]);if(history[asset].length>28)history[asset].shift();
    });
    const h=history[activeAsset],change=((h[h.length-1]-h[0])/h[0])*100;
    document.getElementById("asset-name").textContent=activeAsset+" / USD";
    document.getElementById("asset-change").textContent=(change>=0?"+":"")+change.toFixed(2)+"%";
    document.getElementById("asset-change").className=change>=0?"positive":"negative";
    document.getElementById("asset-price").textContent=money(prices[activeAsset]);
    portfolio();drawChart();
  }
  document.querySelectorAll(".asset-btn").forEach(b=>b.addEventListener("click",()=>{
    activeAsset=b.dataset.asset;document.querySelectorAll(".asset-btn").forEach(x=>x.classList.toggle("active",x===b));updateMarket();
  }));
  function doTrade(side){
    const amount=Number(document.getElementById("trade-amount").value);
    if(!Number.isFinite(amount)||amount<=0){toast("Enter a valid virtual amount.");return;}
    const price=prices[activeAsset],units=amount/price;
    const held=state.paper.holdings[activeAsset]||0;
    if(side==="BUY"){
      if(amount>state.paper.cash){toast("Not enough virtual cash.");return;}
      state.paper.cash-=amount;state.paper.holdings[activeAsset]=held+units;state.paper.cost[activeAsset]=(state.paper.cost[activeAsset]||0)+amount;
    }else{
      if(units>held+1e-8){toast("Not enough units in your virtual portfolio.");return;}
      const fraction=units/held;state.paper.cash+=amount;state.paper.holdings[activeAsset]=Math.max(0,held-units);state.paper.cost[activeAsset]=(state.paper.cost[activeAsset]||0)*(1-fraction);
    }
    state.paper.trades.unshift({side,asset:activeAsset,units,total:amount,price,date:new Date().toISOString()});
    save();toast(side==="BUY"?"Virtual buy simulated.":"Virtual sell simulated.");
  }
  document.getElementById("paper-buy").addEventListener("click",()=>doTrade("BUY"));
  document.getElementById("paper-sell").addEventListener("click",()=>doTrade("SELL"));
  document.getElementById("reset-paper").addEventListener("click",()=>{
    if(!confirm("Reset all virtual cash, holdings and simulated trades?"))return;
    state.paper=structuredClone(initial.paper);save();toast("Paper account reset.");
  });
  function renderTrading(){
    document.getElementById("trade-history").classList.toggle("empty-state",!state.paper.trades.length);
    document.getElementById("trade-history").innerHTML=state.paper.trades.length?state.paper.trades.slice(0,20).map(t=>`<div class="queue-item"><div><strong>${t.side} ${t.asset}</strong><small>${t.units.toFixed(4)} units at ${money(t.price)} · ${new Date(t.date).toLocaleString()}</small></div><strong>${money(t.total)}</strong></div>`).join(""):"No simulated trades yet.";
    portfolio();
  }
  function renderStats(){
    document.getElementById("stat-sessions").textContent=state.sessions.length;
    document.getElementById("stat-topics").textContent=new Set(state.assessments.map(a=>a.subject+"|"+a.topic)).size;
    document.getElementById("stat-trades").textContent=state.paper.trades.length;
    document.getElementById("stat-balance").textContent=money(state.paper.cash);
  }
  function renderAll(){renderEducation();renderMemory();renderTrading();renderStats();}
  document.getElementById("export-data").addEventListener("click",()=>{
    const blob=new Blob([JSON.stringify(state,null,2)],{type:"application/json"});
    const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="jarvis-build001-backup.json";a.click();URL.revokeObjectURL(url);toast("Backup exported.");
  });
  document.getElementById("clear-data").addEventListener("click",()=>{
    if(!confirm("Permanently clear this prototype's learning records and paper-trading history from this browser?"))return;
    state=structuredClone(initial);save();toast("Local data cleared.");
  });
  window.addEventListener("resize",()=>{if(document.getElementById("trading").classList.contains("active"))drawChart();});

  // Build 002: AI Tutor client. The API key is kept on the server, never in this file.
  const tutorLog = document.getElementById("chat-log");
  const tutorInput = document.getElementById("tutor-input");
  const tutorSend = document.getElementById("tutor-send");
  const tutorSubject = document.getElementById("tutor-subject");
  let tutorMessages = [];
  function addChatMessage(role, text, pending=false) {
    const node = document.createElement("div");
    node.className = "chat-message " + role + (pending ? " pending" : "");
    const name = document.createElement("strong");
    name.textContent = role === "user" ? "YOU" : "J.A.R.V.I.S.";
    const body = document.createElement("p");
    body.textContent = text;
    node.append(name, body); tutorLog.appendChild(node); tutorLog.scrollTop = tutorLog.scrollHeight;
    return node;
  }
  async function sendTutorMessage() {
    const message = tutorInput.value.trim();
    if (!message) { toast("Write a message first."); return; }
    if (message.length > 2000) { toast("Please keep your message under 2,000 characters."); return; }
    tutorMessages.push({ role: "user", content: message });
    addChatMessage("user", message);
    tutorInput.value = ""; tutorSend.disabled = true; tutorSend.textContent = "Thinking...";
    const pending = addChatMessage("assistant", "Processing your learning question...", true);
    try {
      const response = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subject: tutorSubject.value, messages: tutorMessages.slice(-10) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "The secure tutor service is not configured yet.");
      const answer = String(data.reply || "").trim();
      if (!answer) throw new Error("The tutor returned an empty response.");
      pending.remove();
      tutorMessages.push({ role: "assistant", content: answer });
      addChatMessage("assistant", answer);
    } catch (error) {
      pending.remove();
      const messageText = error.message.includes("Failed to fetch")
        ? "I cannot reach the secure AI backend yet. Build 002 must be deployed with its server-side API configuration."
        : error.message;
      addChatMessage("assistant", messageText);
    } finally {
      tutorSend.disabled = false; tutorSend.textContent = "Send to J.A.R.V.I.S.";
    }
  }
  if (tutorSend) tutorSend.addEventListener("click", sendTutorMessage);
  if (tutorInput) tutorInput.addEventListener("keydown", e => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendTutorMessage(); }
  });
  document.getElementById("tutor-clear")?.addEventListener("click", () => {
    tutorMessages = [];
    tutorLog.innerHTML = "";
    addChatMessage("assistant", "Chat cleared. What would you like to learn next?");
  });
  document.getElementById("diagnostic-save")?.addEventListener("click", () => {
    const topic = document.getElementById("diagnostic-topic").value.trim();
    const level = Number(document.getElementById("diagnostic-level").value);
    if (!topic) { toast("Enter a topic first."); return; }
    const labels = ["Start with the basics", "Review key ideas and examples", "Practise standard questions", "Try explaining it and solving harder problems"];
    const result = { subject: tutorSubject.value, topic, confidence: level, date: new Date().toISOString() };
    state.assessments.unshift({ ...result, answer: "Build 002 learning goal", confidence: level });
    state.sessions.unshift({ subject: result.subject, topic, date: result.date });
    save();
    document.getElementById("diagnostic-result").textContent = `${topic}: ${labels[level-1]}. Saved to your learning profile.`;
    document.getElementById("diagnostic-topic").value = "";
    toast("Learning goal saved.");
  });

  renderAll();updateMarket();setInterval(updateMarket,5000);
  if("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("./sw.js").catch(()=>{});
})();
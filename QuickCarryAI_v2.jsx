import { useState, useEffect, useRef } from "react";

/* ═══════════════════════════════════════════════
   QUICKCARRY AI  v2.0  —  ALL NEW FEATURES
═══════════════════════════════════════════════ */

const INDIAN_STATES = {
  "Andhra Pradesh":["Visakhapatnam","Vijayawada","Guntur","Tirupati"],
  "Delhi":["New Delhi","Dwarka","Rohini","Saket","Lajpat Nagar"],
  "Gujarat":["Ahmedabad","Surat","Vadodara","Rajkot"],
  "Karnataka":["Bangalore","Mysuru","Hubli","Mangalore","Belgaum"],
  "Maharashtra":["Mumbai","Pune","Nagpur","Nashik","Thane"],
  "Rajasthan":["Jaipur","Jodhpur","Udaipur","Kota","Ajmer"],
  "Tamil Nadu":["Chennai","Coimbatore","Madurai","Salem","Trichy"],
  "Telangana":["Hyderabad","Warangal","Karimnagar","Nizamabad"],
  "Uttar Pradesh":["Lucknow","Noida","Agra","Varanasi","Kanpur"],
  "West Bengal":["Kolkata","Howrah","Durgapur","Siliguri"],
};

const RUNNERS = [
  { id:1, name:"Rahul Kumar", init:"RK", rating:4.9, trips:847, dist:"0.8 km", eta:12, trust:98, veh:"🏍️", online:true, tier:"gold", reviews:312, verified:true, aadhar:true },
  { id:2, name:"Priya Singh", init:"PS", rating:4.7, trips:523, dist:"1.2 km", eta:18, trust:95, veh:"🚲", online:true, tier:"verified", reviews:198, verified:true, aadhar:true },
  { id:3, name:"Ali Khan", init:"AK", rating:4.8, trips:1203, dist:"1.5 km", eta:22, trust:97, veh:"🏍️", online:true, tier:"verified", reviews:445, verified:true, aadhar:true },
  { id:4, name:"Deepa Nair", init:"DN", rating:4.6, trips:312, dist:"2.1 km", eta:28, trust:92, veh:"🛵", online:false, tier:"trusted", reviews:89, verified:false, aadhar:true },
];

const ORDERS = [
  { id:"#QC2847", item:"Office Files", emoji:"📁", from:"Koramangala", to:"MG Road", time:"Today 9:45 AM", price:149, status:"delivered", runner:"Rahul Kumar", rated:false },
  { id:"#QC2831", item:"Laptop Charger", emoji:"🔌", from:"HSR Layout", to:"Indiranagar", time:"Yesterday", price:0, status:"delivered", runner:"Priya Singh", rated:true, free:true },
  { id:"#QC2819", item:"Medicine", emoji:"💊", from:"Jayanagar", to:"Koramangala", time:"2 days ago", price:79, status:"delivered", runner:"Ali Khan", rated:true },
];

const QUICK_ITEMS = [
  { emoji:"📁", label:"Files", cat:"documents" },
  { emoji:"🔌", label:"Charger", cat:"electronics" },
  { emoji:"💊", label:"Medicine", cat:"medicine" },
  { emoji:"🔑", label:"Keys", cat:"keys" },
  { emoji:"💼", label:"Laptop", cat:"electronics" },
  { emoji:"🪪", label:"ID Card", cat:"documents" },
  { emoji:"👜", label:"Bag", cat:"clothing" },
  { emoji:"📱", label:"Earphones", cat:"electronics" },
];

const BASE_PRICE = { documents:49, keys:59, medicine:79, clothing:99, electronics:149, food:69, other:89 };
const URGENCY_MULT = { low:1, medium:1.3, high:1.6, urgent:2 };
const DIST_CHARGE = 8;

function calcPrice(cat, urgency, distKm) {
  const base = BASE_PRICE[cat] || 89;
  const mult = URGENCY_MULT[urgency] || 1;
  const dist = Math.round(distKm * DIST_CHARGE);
  return Math.round(base * mult) + dist;
}

async function callClaude(messages, system="") {
  const body = { model:"claude-sonnet-4-20250514", max_tokens:800, messages };
  if (system) body.system = system;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)
  });
  const data = await res.json();
  return (data.content||[]).map(b=>b.text||"").join("");
}

async function parseRequest(text, pickup, drop) {
  const txt = await callClaude([{ role:"user",
    content:`Parse this delivery request for QuickCarry AI India. Respond ONLY with valid JSON, no markdown.
Request: "${text}"
Pickup: "${pickup}", Drop: "${drop}"
{"item":"name","emoji":"emoji","category":"documents|electronics|medicine|keys|clothing|food|other","urgency":"low|medium|high|urgent","distKm":3.2,"tip":"short tip"}`
  }]);
  return JSON.parse(txt.replace(/```json|```/g,"").trim());
}

/* ══════════════ STYLES ══════════════ */
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Syne:wght@600;700;800&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}body{background:#060a18;overscroll-behavior:none;}
.app{font-family:'Plus Jakarta Sans',sans-serif;background:#060a18;min-height:100vh;color:#fff;overflow-x:hidden;}
.disp{font-family:'Syne',sans-serif;}
.grid-bg{
  background-image:
    radial-gradient(ellipse 80% 50% at 20% -20%,rgba(0,217,255,.08),transparent),
    radial-gradient(ellipse 60% 40% at 80% 100%,rgba(139,92,246,.07),transparent),
    linear-gradient(rgba(0,217,255,.03) 1px,transparent 1px),
    linear-gradient(90deg,rgba(0,217,255,.03) 1px,transparent 1px);
  background-size:100% 100%,100% 100%,44px 44px,44px 44px;
}
.glass{background:rgba(255,255,255,.05);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(255,255,255,.1);}
.glass2{background:rgba(255,255,255,.08);backdrop-filter:blur(26px);-webkit-backdrop-filter:blur(26px);border:1px solid rgba(255,255,255,.14);}
.gdark{background:rgba(6,10,24,.9);backdrop-filter:blur(22px);-webkit-backdrop-filter:blur(22px);border:1px solid rgba(255,255,255,.08);}

.gc{background:linear-gradient(135deg,#00d9ff,#0098cc);}
.gp{background:linear-gradient(135deg,#8b5cf6,#6d28d9);}
.gg{background:linear-gradient(135deg,#10b981,#059669);}
.ga{background:linear-gradient(135deg,#f59e0b,#d97706);}
.gr{background:linear-gradient(135deg,#ef4444,#dc2626);}
.gpk{background:linear-gradient(135deg,#ec4899,#db2777);}
.gmulti{background:linear-gradient(135deg,#00d9ff 0%,#8b5cf6 35%,#ec4899 65%,#f59e0b 100%);}

@keyframes sUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
@keyframes fIn{from{opacity:0}to{opacity:1}}
@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}
@keyframes slideUp{from{transform:translateY(100%);opacity:0}to{transform:translateY(0);opacity:1}}
@keyframes bounceIn{0%{transform:scale(.7);opacity:0}60%{transform:scale(1.06)}100%{transform:scale(1);opacity:1}}
@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}
@keyframes radar{from{transform:scale(.4);opacity:.8}to{transform:scale(2.8);opacity:0}}
@keyframes rotate{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes typeDot{0%,80%,100%{transform:translateY(0)}40%{transform:translateY(-5px)}}
@keyframes logoGlow{0%,100%{filter:drop-shadow(0 0 8px rgba(0,217,255,.6))}50%{filter:drop-shadow(0 0 18px rgba(139,92,246,.8))}}
@keyframes countUp{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:scale(1)}}

.u0{animation:sUp .38s ease-out both}.u1{animation:sUp .38s .07s ease-out both}
.u2{animation:sUp .38s .14s ease-out both}.u3{animation:sUp .38s .21s ease-out both}
.u4{animation:sUp .38s .28s ease-out both}.fi{animation:fIn .3s ease-out}
.sp{animation:spin .9s linear infinite;display:inline-block}.fl{animation:float 3s ease-in-out infinite}
.pl{animation:pulse 1.8s infinite}.bi{animation:bounceIn .45s ease-out both}
.modal-in{animation:slideUp .35s cubic-bezier(.34,1.2,.64,1) both}
.logo-glow{animation:logoGlow 2.5s ease-in-out infinite}

.bp{background:linear-gradient(135deg,#00d9ff,#0098cc);color:#060a18;font-weight:700;border:none;cursor:pointer;transition:all .22s;font-family:'Plus Jakarta Sans',sans-serif;}
.bp:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,217,255,.45);}
.bp:active{transform:translateY(0)}.bp:disabled{opacity:.45;cursor:not-allowed;transform:none;box-shadow:none}
.bpp{background:linear-gradient(135deg,#8b5cf6,#6d28d9);color:#fff;font-weight:700;border:none;cursor:pointer;transition:all .22s;font-family:'Plus Jakarta Sans',sans-serif;}
.bpp:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(139,92,246,.45);}
.bpa{background:linear-gradient(135deg,#f59e0b,#d97706);color:#060a18;font-weight:700;border:none;cursor:pointer;transition:all .22s;font-family:'Plus Jakarta Sans',sans-serif;}
.bpa:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(245,158,11,.4);}
.bg{background:rgba(255,255,255,.06);color:#fff;border:1px solid rgba(255,255,255,.12);cursor:pointer;transition:all .2s;font-family:'Plus Jakarta Sans',sans-serif;}
.bg:hover{background:rgba(255,255,255,.1);}
.ch{transition:all .22s;cursor:pointer}.ch:hover{transform:translateY(-3px);box-shadow:0 8px 26px rgba(0,0,0,.25);}
.tb{background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:7px 0;flex:1;font-family:'Plus Jakarta Sans',sans-serif;transition:color .2s;position:relative}
.tb.on{color:#00d9ff}.tb.off{color:rgba(255,255,255,.38)}
input,textarea,select{background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.12);color:#fff;outline:none;transition:border-color .2s;font-family:'Plus Jakarta Sans',sans-serif;}
input:focus,textarea:focus,select:focus{border-color:rgba(0,217,255,.5);box-shadow:0 0 0 3px rgba(0,217,255,.1)}
input::placeholder,textarea::placeholder{color:rgba(255,255,255,.3)}
select option{background:#0d1628;color:#fff}
::-webkit-scrollbar{width:3px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:rgba(0,217,255,.22);border-radius:2px}
.star-btn{background:none;border:none;cursor:pointer;transition:transform .15s;padding:2px}.star-btn:hover{transform:scale(1.2)}
.badge{display:inline-flex;align-items:center;gap:4px;padding:3px 9px;border-radius:20px;font-size:11px;font-weight:700;white-space:nowrap}
.b-cyan{background:rgba(0,217,255,.15);color:#00d9ff;border:1px solid rgba(0,217,255,.28)}
.b-green{background:rgba(16,185,129,.15);color:#10b981;border:1px solid rgba(16,185,129,.28)}
.b-purple{background:rgba(139,92,246,.15);color:#a78bfa;border:1px solid rgba(139,92,246,.28)}
.b-gold{background:rgba(245,158,11,.15);color:#f59e0b;border:1px solid rgba(245,158,11,.3)}
.b-pink{background:rgba(236,72,153,.15);color:#f472b6;border:1px solid rgba(236,72,153,.28)}
.b-red{background:rgba(239,68,68,.15);color:#f87171;border:1px solid rgba(239,68,68,.28)}
.b-pi{background:rgba(139,92,246,.2);color:#c4b5fd;border:1px solid rgba(139,92,246,.4)}
`;

/* ══════════════ LOGO ══════════════ */
function Logo({ size = 32 }) {
  return (
    <div className="logo-glow" style={{ width:size, height:size, position:"relative", flexShrink:0 }}>
      <svg width={size} height={size} viewBox="0 0 40 40" fill="none">
        <defs>
          <linearGradient id="lg1" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#00d9ff"/>
            <stop offset="50%" stopColor="#8b5cf6"/>
            <stop offset="100%" stopColor="#ec4899"/>
          </linearGradient>
          <linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f59e0b"/>
            <stop offset="100%" stopColor="#00d9ff"/>
          </linearGradient>
        </defs>
        <rect width="40" height="40" rx="10" fill="url(#lg1)" opacity=".18"/>
        <rect x="1" y="1" width="38" height="38" rx="9" stroke="url(#lg1)" strokeWidth="1.5" fill="none"/>
        <path d="M23 4L10 22h10l-3 14L30 18H20L23 4Z" fill="url(#lg1)" strokeWidth="0"/>
        <circle cx="32" cy="8" r="4" fill="url(#lg2)" opacity=".9"/>
      </svg>
    </div>
  );
}

/* ══════════════ HELPERS ══════════════ */
const Dot = ({col="#10b981",pulse=false})=>(
  <div className={pulse?"pl":""} style={{width:8,height:8,borderRadius:"50%",background:col,boxShadow:`0 0 7px ${col}88`,flexShrink:0}}/>
);
const Sp = ()=><span className="sp" style={{fontSize:16}}>⟳</span>;
const Div = ()=><div style={{height:1,background:"rgba(255,255,255,.07)"}}/>;

function RunnerTierBadge({ tier }) {
  const T = {
    gold:    { label:"🥇 Gold", cls:"b-gold" },
    verified:{ label:"✅ Verified", cls:"b-green" },
    trusted: { label:"🛡️ Trusted", cls:"b-cyan" },
    new:     { label:"🆕 New", cls:"b-purple" },
  };
  const t = T[tier]||T.new;
  return <span className={`badge ${t.cls}`}>{t.label}</span>;
}

/* ══════════════ KYC MODAL ══════════════ */
function KYCModal({ onClose, onVerified }) {
  const [step,setStep]=useState(1);
  const [docType,setDocType]=useState("aadhaar");
  const [num,setNum]=useState("");
  const [busy,setBusy]=useState(false);
  const [face,setFace]=useState(false);
  const [done,setDone]=useState(false);

  const next = async () => {
    if(step===1 && num.length<8) return;
    if(step===3) {
      setBusy(true);
      await new Promise(r=>setTimeout(r,2200));
      setBusy(false); setDone(true);
      setTimeout(()=>{ onVerified(); onClose(); },2000);
      return;
    }
    setStep(p=>p+1);
  };

  if(done) return (
    <div style={{position:"fixed",inset:0,zIndex:400,background:"rgba(6,10,24,.97)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",maxWidth:480,margin:"0 auto"}} className="fi">
      <div className="bi" style={{fontSize:80,marginBottom:16}}>✅</div>
      <div className="disp" style={{fontSize:26,fontWeight:800,color:"#10b981"}}>KYC Verified!</div>
      <div style={{color:"rgba(255,255,255,.5)",fontSize:15,marginTop:8}}>Your account is now fully verified</div>
      <div className="badge b-green" style={{marginTop:12,fontSize:13,padding:"6px 16px"}}>🛡️ Verified User</div>
    </div>
  );

  const steps = ["ID Document","Selfie Verify","Review"];
  return (
    <div style={{position:"fixed",inset:0,zIndex:400,background:"rgba(6,10,24,.95)",backdropFilter:"blur(16px)",maxWidth:480,margin:"0 auto",display:"flex",flexDirection:"column"}} className="fi">
      <div className="gdark" style={{padding:"16px 18px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <div><div className="disp" style={{fontSize:17,fontWeight:800}}>KYC Verification</div><div style={{fontSize:11,color:"rgba(255,255,255,.42)",marginTop:1}}>Secure · Government ID required</div></div>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:"20px 18px 32px"}}>
        {/* Steps bar */}
        <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:28}}>
          {steps.map((s,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",flex:1}}>
              <div style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1}}>
                <div style={{width:28,height:28,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",fontSize:12,fontWeight:800,background:i+1<=step?"linear-gradient(135deg,#00d9ff,#8b5cf6)":"rgba(255,255,255,.1)",color:i+1<=step?"#060a18":"rgba(255,255,255,.4)",transition:"all .3s"}}>{i+1<step?"✓":i+1}</div>
                <div style={{fontSize:10,color:i+1<=step?"#00d9ff":"rgba(255,255,255,.3)",marginTop:4,fontWeight:i+1===step?700:400}}>{s}</div>
              </div>
              {i<steps.length-1&&<div style={{height:2,flex:1,marginBottom:14,borderRadius:1,background:i+1<step?"linear-gradient(90deg,#00d9ff,#8b5cf6)":"rgba(255,255,255,.1)",transition:"background .4s"}}/>}
            </div>
          ))}
        </div>

        {step===1&&<div className="fi">
          <div className="disp" style={{fontSize:20,fontWeight:800,marginBottom:6}}>Upload ID Document</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,.5)",marginBottom:20,lineHeight:1.5}}>Select your government-issued ID. Your data is encrypted and stored securely.</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:20}}>
            {[{id:"aadhaar",label:"Aadhaar Card",icon:"🪪",sub:"12-digit number"},{id:"pan",label:"PAN Card",icon:"💳",sub:"10-char code"},{id:"dl",label:"Driving Licence",icon:"🚗",sub:"DL number"},{id:"passport",label:"Passport",icon:"📘",sub:"Passport number"}].map(d=>(
              <div key={d.id} onClick={()=>setDocType(d.id)} className="ch" style={{padding:"14px 12px",borderRadius:14,background:docType===d.id?"rgba(0,217,255,.1)":"rgba(255,255,255,.04)",border:`1px solid ${docType===d.id?"rgba(0,217,255,.45)":"rgba(255,255,255,.1)"}`,textAlign:"center",transition:"all .2s"}}>
                <div style={{fontSize:26,marginBottom:6}}>{d.icon}</div>
                <div style={{fontSize:13,fontWeight:700,color:docType===d.id?"#00d9ff":"#fff"}}>{d.label}</div>
                <div style={{fontSize:11,color:"rgba(255,255,255,.4)",marginTop:2}}>{d.sub}</div>
              </div>
            ))}
          </div>
          <div style={{marginBottom:16}}>
            <div style={{fontSize:12,color:"rgba(255,255,255,.4)",marginBottom:6}}>Document Number</div>
            <input value={num} onChange={e=>setNum(e.target.value)} placeholder={docType==="aadhaar"?"XXXX XXXX XXXX":docType==="pan"?"ABCDE1234F":"Enter number"} style={{width:"100%",padding:"13px 14px",borderRadius:11,fontSize:15,letterSpacing:1}}/>
          </div>
          <div style={{borderRadius:14,padding:"14px 16px",background:"rgba(245,158,11,.08)",border:"1px solid rgba(245,158,11,.25)",fontSize:13,color:"rgba(245,158,11,.9)",lineHeight:1.5}}>
            🔒 Your document details are AES-256 encrypted and only used for verification. We never share your data.
          </div>
        </div>}

        {step===2&&<div className="fi">
          <div className="disp" style={{fontSize:20,fontWeight:800,marginBottom:6}}>Selfie Verification</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,.5)",marginBottom:20}}>Take a selfie to match with your ID photo</div>
          <div onClick={()=>setFace(!face)} className="ch" style={{borderRadius:20,height:220,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:12,background:face?"rgba(16,185,129,.08)":"rgba(255,255,255,.04)",border:`2px dashed ${face?"rgba(16,185,129,.5)":"rgba(255,255,255,.15)"}`,marginBottom:20,transition:"all .3s"}}>
            <div style={{fontSize:64}}>{face?"✅":"📷"}</div>
            <div style={{fontSize:14,fontWeight:600,color:face?"#10b981":"rgba(255,255,255,.5)"}}>{face?"Selfie captured!":"Tap to open camera"}</div>
            {face&&<div className="badge b-green">Face matched with Aadhaar ✓</div>}
          </div>
          {[["😐","Look straight at camera"],["💡","Good lighting is important"],["🚫","No sunglasses or mask"]].map(([ic,tx],i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:10,marginBottom:8,fontSize:13,color:"rgba(255,255,255,.5)"}}>
              <span style={{fontSize:18}}>{ic}</span> {tx}
            </div>
          ))}
        </div>}

        {step===3&&<div className="fi">
          <div className="disp" style={{fontSize:20,fontWeight:800,marginBottom:6}}>Review & Submit</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,.5)",marginBottom:20}}>Confirm your details before submitting</div>
          <div className="glass" style={{borderRadius:16,padding:20,marginBottom:16}}>
            {[["Document Type",docType.toUpperCase()],["Document Number",num.replace(/./g,"●").slice(0,-4)+num.slice(-4)],["Face Verified",face?"Yes ✓":"No ✗"],["Verification Level","Full KYC"]].map(([k,v],i)=>(
              <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"9px 0",borderBottom:i<3?"1px solid rgba(255,255,255,.06)":"none"}}>
                <span style={{fontSize:13,color:"rgba(255,255,255,.45)"}}>{k}</span>
                <span style={{fontSize:13,fontWeight:700,color:v.includes("✓")?"#10b981":"#fff"}}>{v}</span>
              </div>
            ))}
          </div>
          <div style={{borderRadius:14,padding:"14px 16px",background:"rgba(16,185,129,.08)",border:"1px solid rgba(16,185,129,.25)",fontSize:13,color:"rgba(16,185,129,.9)",lineHeight:1.5,marginBottom:8}}>
            🎁 Completing KYC unlocks: Higher delivery limits · Priority runner · ₹50 bonus reward!
          </div>
        </div>}

        <div style={{display:"flex",gap:10,marginTop:20}}>
          {step>1&&<button className="bg" onClick={()=>setStep(p=>p-1)} style={{flex:1,padding:14,borderRadius:12,fontSize:14,fontWeight:600}}>← Back</button>}
          <button className="bp" onClick={next} disabled={busy||(step===1&&num.length<6)||(step===2&&!face)} style={{flex:2,padding:14,borderRadius:12,fontSize:15}}>
            {busy?<Sp/>:step===3?"Submit KYC →":"Next →"}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ LOCATION SELECTOR ══════════════ */
function LocationSelector({ onSave, current }) {
  const [state,setState]=useState(current?.state||"Karnataka");
  const [city,setCity]=useState(current?.city||"Bangalore");
  const cities = INDIAN_STATES[state]||[];
  useEffect(()=>{ if(!cities.includes(city)) setCity(cities[0]||""); },[state]);
  return (
    <div className="glass2 modal-in" style={{borderRadius:"20px 20px 0 0",padding:28,paddingBottom:36}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:20}}>
        <div className="disp" style={{fontSize:20,fontWeight:800}}>📍 Select Location</div>
        <button onClick={()=>onSave({state,city})} className="bp" style={{padding:"9px 18px",borderRadius:10,fontSize:13}}>Save →</button>
      </div>
      <div style={{marginBottom:16}}>
        <div style={{fontSize:12,color:"rgba(255,255,255,.4)",marginBottom:8,fontWeight:700}}>STATE</div>
        <select value={state} onChange={e=>setState(e.target.value)} style={{width:"100%",padding:"12px 14px",borderRadius:11,fontSize:14}}>
          {Object.keys(INDIAN_STATES).map(s=><option key={s}>{s}</option>)}
        </select>
      </div>
      <div style={{marginBottom:20}}>
        <div style={{fontSize:12,color:"rgba(255,255,255,.4)",marginBottom:8,fontWeight:700}}>CITY</div>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
          {cities.map(c=>(
            <div key={c} onClick={()=>setCity(c)} className="ch" style={{padding:"12px 14px",borderRadius:12,background:city===c?"rgba(0,217,255,.12)":"rgba(255,255,255,.04)",border:`1px solid ${city===c?"rgba(0,217,255,.45)":"rgba(255,255,255,.09)"}`,fontSize:14,fontWeight:city===c?700:400,color:city===c?"#00d9ff":"rgba(255,255,255,.7)",textAlign:"center"}}>
              {c}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ DELIVERY CALCULATOR ══════════════ */
function DeliveryCalc({ category, urgency, onChange }) {
  const [dist,setDist]=useState(3);
  const price = calcPrice(category||"other", urgency||"medium", dist);
  const gst = Math.round(price * 0.18);
  const total = price + 9 + gst;
  useEffect(()=>onChange({price,total,dist}),[price,total,dist]);
  return (
    <div className="glass" style={{borderRadius:16,padding:"16px 18px"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:14}}>
        <div style={{fontSize:12,fontWeight:700,color:"rgba(255,255,255,.42)",letterSpacing:.8}}>AUTO PRICE CALCULATOR</div>
        <span className="badge b-cyan">⚡ Live</span>
      </div>
      <div style={{marginBottom:14}}>
        <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
          <span style={{fontSize:13,color:"rgba(255,255,255,.5)"}}>Estimated Distance</span>
          <span style={{fontSize:13,fontWeight:700,color:"#00d9ff"}}>{dist} km</span>
        </div>
        <input type="range" min="1" max="20" step="0.5" value={dist} onChange={e=>setDist(parseFloat(e.target.value))} style={{width:"100%",accentColor:"#00d9ff"}}/>
        <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"rgba(255,255,255,.3)",marginTop:4}}><span>1 km</span><span>20 km</span></div>
      </div>
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8,marginBottom:14}}>
        {[["Base Price",`₹${price}`,"#00d9ff"],["GST 18%",`₹${gst}`,"#8b5cf6"],["Platform",`₹9`,"#f59e0b"]].map(([l,v,c],i)=>(
          <div key={i} style={{textAlign:"center",padding:"10px 6px",borderRadius:10,background:"rgba(255,255,255,.04)"}}>
            <div style={{fontSize:16,fontWeight:800,color:c}}>{v}</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.38)",marginTop:2}}>{l}</div>
          </div>
        ))}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"12px 14px",borderRadius:12,background:"linear-gradient(135deg,rgba(0,217,255,.1),rgba(139,92,246,.1))",border:"1px solid rgba(0,217,255,.22)"}}>
        <span style={{fontSize:14,fontWeight:600}}>Total Payable</span>
        <span className="disp" style={{fontSize:26,fontWeight:800,color:"#10b981"}}>₹{total}</span>
      </div>
      <div style={{marginTop:10,fontSize:12,color:"rgba(255,255,255,.35)",textAlign:"center"}}>Price auto-adjusts with distance, category & urgency</div>
    </div>
  );
}

/* ══════════════ REWARDS BANNER ══════════════ */
function RewardsBanner({ isFirstTime, points, onClaim }) {
  const [claimed,setClaimed]=useState(false);
  if(claimed) return null;
  return (
    <div className="u0 ch" style={{borderRadius:18,padding:"16px 18px",marginBottom:16,background:"linear-gradient(135deg,rgba(245,158,11,.15),rgba(236,72,153,.12))",border:"1px solid rgba(245,158,11,.3)"}}>
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        <div style={{width:44,height:44,borderRadius:13,background:"linear-gradient(135deg,#f59e0b,#ec4899)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>🎁</div>
        <div style={{flex:1}}>
          {isFirstTime
            ? <><div style={{fontSize:10,fontWeight:800,color:"#f59e0b",letterSpacing:1.1,marginBottom:3}}>🎉 WELCOME BONUS</div>
                <div style={{fontSize:13,color:"rgba(255,255,255,.8)",lineHeight:1.5}}>Your <strong style={{color:"#10b981"}}>1st delivery is FREE!</strong> Use code <strong style={{color:"#00d9ff"}}>FIRST1</strong> at checkout.</div></>
            : <><div style={{fontSize:10,fontWeight:800,color:"#f59e0b",letterSpacing:1.1,marginBottom:3}}>💰 REWARD POINTS</div>
                <div style={{fontSize:13,color:"rgba(255,255,255,.8)"}}>You have <strong style={{color:"#f59e0b"}}>{points} pts</strong> = <strong style={{color:"#10b981"}}>₹{Math.floor(points/10)}</strong> wallet credit!</div></>
          }
          <button className="bpa" onClick={()=>{setClaimed(true);onClaim();}} style={{marginTop:10,padding:"7px 16px",borderRadius:9,fontSize:12}}>
            {isFirstTime?"Claim Free Delivery →":"Redeem Points →"}
          </button>
        </div>
        <button onClick={()=>setClaimed(true)} style={{background:"none",border:"none",color:"rgba(255,255,255,.3)",cursor:"pointer",fontSize:16,padding:4}}>✕</button>
      </div>
    </div>
  );
}

/* ══════════════ AUTH SCREEN ══════════════ */
function AuthScreen({ onLogin }) {
  const [step,setStep]=useState("welcome");
  const [phone,setPhone]=useState("");
  const [otp,setOtp]=useState("");
  const [busy,setBusy]=useState(false);
  const delay=ms=>new Promise(r=>setTimeout(r,ms));
  const signIn=async m=>{setBusy(true);await delay(1100);setBusy(false);onLogin(m)};
  const sendOTP=async()=>{if(!phone.trim())return;setBusy(true);await delay(1300);setBusy(false);setStep("otp")};
  return (
    <div className="app grid-bg" style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",padding:24}}>
      <div style={{width:"100%",maxWidth:400}}>
        <div className="u0" style={{textAlign:"center",marginBottom:40}}>
          <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",width:82,height:82,borderRadius:24,background:"rgba(255,255,255,.05)",border:"1px solid rgba(0,217,255,.25)",marginBottom:16}}>
            <Logo size={52}/>
          </div>
          <h1 className="disp" style={{fontSize:34,fontWeight:800,background:"linear-gradient(135deg,#00d9ff,#8b5cf6,#ec4899)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>QuickCarry AI</h1>
          <p style={{color:"rgba(255,255,255,.38)",fontSize:14,marginTop:6}}>v2.0 · Emergency Delivery · AI-Powered</p>
          <div style={{display:"flex",justifyContent:"center",gap:8,marginTop:12,flexWrap:"wrap"}}>
            {["📦 Instant","🤖 AI-Powered","🪙 Pi Pay","🛡️ KYC Safe"].map((f,i)=>(
              <span key={i} className="badge b-cyan" style={{fontSize:11}}>{f}</span>
            ))}
          </div>
        </div>
        <div className="glass u1" style={{borderRadius:24,padding:28}}>
          {step==="welcome"&&<>
            <h2 className="disp" style={{fontSize:21,fontWeight:800,marginBottom:6}}>Welcome to QuickCarry</h2>
            <p style={{color:"rgba(255,255,255,.42)",fontSize:13,marginBottom:24}}>Choose how you'd like to sign in</p>
            <button className="bg" onClick={()=>signIn("google")} disabled={busy} style={{width:"100%",padding:"14px 18px",borderRadius:13,fontSize:14,fontWeight:700,display:"flex",alignItems:"center",gap:12,marginBottom:9}}>
              <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
              Continue with Google
            </button>
            <button className="bg" onClick={()=>setStep("phone")} style={{width:"100%",padding:"14px 18px",borderRadius:13,fontSize:14,fontWeight:700,display:"flex",alignItems:"center",gap:12,marginBottom:9}}>
              <span style={{fontSize:18}}>📱</span> Mobile Number & OTP
            </button>
            <button className="bpp" onClick={()=>signIn("pi")} disabled={busy} style={{width:"100%",padding:"14px 18px",borderRadius:13,fontSize:14,display:"flex",alignItems:"center",gap:12,marginBottom:22}}>
              <span style={{width:24,height:24,borderRadius:"50%",background:"rgba(255,255,255,.2)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:900}}>π</span>
              Pi Network Pioneer Login
            </button>
            <div style={{textAlign:"center",fontSize:11,color:"rgba(255,255,255,.25)"}}>🔒 Firebase Secured · KYC Protected · v2.0</div>
          </>}
          {step==="phone"&&<>
            <button onClick={()=>setStep("welcome")} style={{background:"none",border:"none",color:"rgba(255,255,255,.4)",cursor:"pointer",fontSize:13,marginBottom:16,display:"flex",alignItems:"center",gap:5}}>← Back</button>
            <h2 className="disp" style={{fontSize:21,fontWeight:800,marginBottom:6}}>Enter Phone Number</h2>
            <div style={{display:"flex",gap:8,marginBottom:16}}>
              <div style={{padding:"13px 12px",borderRadius:11,background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.12)",fontSize:14,color:"rgba(255,255,255,.65)"}}>🇮🇳 +91</div>
              <input value={phone} onChange={e=>setPhone(e.target.value)} placeholder="98765 43210" type="tel" style={{flex:1,padding:"13px 14px",borderRadius:11,fontSize:15}}/>
            </div>
            <button className="bp" onClick={sendOTP} disabled={busy||!phone.trim()} style={{width:"100%",padding:14,borderRadius:12,fontSize:15}}>{busy?<Sp/>:"Send OTP →"}</button>
          </>}
          {step==="otp"&&<>
            <h2 className="disp" style={{fontSize:21,fontWeight:800,marginBottom:6}}>Enter OTP</h2>
            <p style={{color:"rgba(255,255,255,.4)",fontSize:13,marginBottom:20}}>Sent to +91 {phone} · <span style={{color:"#00d9ff",cursor:"pointer"}} onClick={()=>setStep("phone")}>Change</span></p>
            <input value={otp} onChange={e=>setOtp(e.target.value)} placeholder="● ● ● ● ● ●" maxLength={6} style={{width:"100%",padding:"18px 20px",borderRadius:12,fontSize:26,letterSpacing:14,textAlign:"center",marginBottom:18}}/>
            <button className="bp" onClick={()=>signIn("otp")} disabled={busy||otp.length<6} style={{width:"100%",padding:14,borderRadius:12,fontSize:15}}>{busy?<Sp/>:"Verify & Login →"}</button>
            <div style={{textAlign:"center",fontSize:13,color:"rgba(255,255,255,.35)",marginTop:12}}>Didn't receive? <span style={{color:"#00d9ff",cursor:"pointer"}} onClick={sendOTP}>Resend</span></div>
          </>}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ DASHBOARD ══════════════ */
function DashboardView({ onRequest, goTrack, openChat, location, openLocation, user }) {
  return (
    <div style={{padding:"0 16px 16px"}}>
      <RewardsBanner isFirstTime={user.isFirst} points={user.points} onClaim={()=>{}}/>

      {/* Location bar */}
      <div onClick={openLocation} className="ch glass u0" style={{borderRadius:14,padding:"11px 16px",marginBottom:14,display:"flex",alignItems:"center",gap:10}}>
        <span style={{fontSize:20}}>📍</span>
        <div style={{flex:1}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.38)",fontWeight:600}}>DELIVERING IN</div>
          <div style={{fontSize:14,fontWeight:700,color:"#00d9ff"}}>{location.city}, {location.state}</div>
        </div>
        <span style={{fontSize:12,color:"rgba(255,255,255,.35)"}}>Change ›</span>
      </div>

      {/* Stats */}
      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,marginBottom:16}}>
        {[{l:"Orders",v:"23",ic:"📦",col:"#00d9ff"},{l:"Points",v:"460",ic:"⭐",col:"#f59e0b"},{l:"Saved",v:"4h",ic:"⏱️",col:"#8b5cf6"},{l:"Wallet",v:"₹1.2K",ic:"💰",col:"#10b981"}].map((s,i)=>(
          <div key={i} className="glass ch u0" style={{borderRadius:13,padding:"12px 6px",textAlign:"center",animationDelay:`${i*.06}s`}}>
            <div style={{fontSize:20,marginBottom:5}}>{s.ic}</div>
            <div className="disp" style={{fontSize:15,fontWeight:800,color:s.col}}>{s.v}</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.38)",marginTop:2}}>{s.l}</div>
          </div>
        ))}
      </div>

      {/* AI Tip */}
      <div className="glass u1" style={{borderRadius:16,padding:"14px 16px",marginBottom:14,borderColor:"rgba(0,217,255,.2)",background:"rgba(0,217,255,.04)"}}>
        <div style={{display:"flex",gap:12}}>
          <div style={{width:38,height:38,borderRadius:11,background:"linear-gradient(135deg,#00d9ff,#8b5cf6)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,flexShrink:0}}>🤖</div>
          <div style={{flex:1}}>
            <div style={{fontSize:10,fontWeight:800,color:"#00d9ff",letterSpacing:1.1,marginBottom:3}}>AI SMART REMINDER</div>
            <div style={{fontSize:13,color:"rgba(255,255,255,.75)",lineHeight:1.55}}>☀️ Office in 2 hrs! You tend to forget your <strong style={{color:"#fff"}}>ID card</strong>. Shall I arrange a pickup?</div>
            <div style={{display:"flex",gap:8,marginTop:9}}>
              <button className="bp" onClick={()=>onRequest("Get my ID card from home to office","📁","documents")} style={{padding:"6px 13px",borderRadius:8,fontSize:12}}>⚡ Request</button>
              <button className="bg" onClick={openChat} style={{padding:"6px 13px",borderRadius:8,fontSize:12}}>💬 Ask AI</button>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Items */}
      <div style={{marginBottom:14}}>
        <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,.35)",letterSpacing:1.1,marginBottom:10}}>QUICK REQUEST</div>
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
          {QUICK_ITEMS.map((item,i)=>{
            const cols=["#00d9ff","#8b5cf6","#10b981","#f59e0b","#ec4899","#ef4444","#00d9ff","#8b5cf6"];
            return <button key={i} className="ch bg u0" onClick={()=>onRequest(item.label,item.emoji,item.cat)} style={{borderRadius:13,padding:"12px 6px",textAlign:"center",animationDelay:`${i*.04}s`,borderColor:"rgba(255,255,255,.08)"}}>
              <div style={{fontSize:24,marginBottom:3}}>{item.emoji}</div>
              <div style={{fontSize:11,color:cols[i],fontWeight:700}}>{item.label}</div>
            </button>;
          })}
        </div>
      </div>

      {/* Active delivery */}
      <div className="ch u2" onClick={goTrack} style={{borderRadius:16,padding:"16px 18px",marginBottom:14,background:"linear-gradient(135deg,rgba(0,217,255,.1),rgba(139,92,246,.1))",border:"1px solid rgba(0,217,255,.28)"}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{position:"relative"}}>
            <div style={{width:44,height:44,borderRadius:12,background:"rgba(16,185,129,.18)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22}}>🏍️</div>
            <div className="pl" style={{position:"absolute",top:-2,right:-2,width:11,height:11,borderRadius:"50%",background:"#10b981",border:"2px solid #060a18"}}/>
          </div>
          <div style={{flex:1}}>
            <div style={{fontSize:13,fontWeight:700,marginBottom:2}}>📁 Office Files — On the way!</div>
            <div style={{fontSize:12,color:"rgba(255,255,255,.45)"}}>Rahul Kumar 🥇 · ETA 8 minutes</div>
          </div>
          <div className="disp" style={{fontSize:24,fontWeight:800,color:"#10b981"}}>8m</div>
        </div>
        <div style={{marginTop:12,height:5,borderRadius:3,background:"rgba(255,255,255,.08)",overflow:"hidden"}}>
          <div style={{width:"65%",height:"100%",borderRadius:3,background:"linear-gradient(90deg,#8b5cf6,#00d9ff)"}}/>
        </div>
      </div>

      {/* Recent Orders */}
      <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,.35)",letterSpacing:1.1,marginBottom:10}}>RECENT DELIVERIES</div>
      {ORDERS.map((o,i)=>(
        <div key={o.id} className="glass ch u0" style={{borderRadius:14,padding:"13px 16px",marginBottom:8,display:"flex",alignItems:"center",gap:12,animationDelay:`${i*.06}s`}}>
          <div style={{width:44,height:44,borderRadius:12,background:"rgba(255,255,255,.06)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,flexShrink:0}}>{o.emoji}</div>
          <div style={{flex:1}}>
            <div style={{fontSize:14,fontWeight:600}}>{o.item}</div>
            <div style={{fontSize:12,color:"rgba(255,255,255,.38)",marginTop:1}}>{o.from} → {o.to}</div>
            <div style={{fontSize:11,color:"rgba(255,255,255,.28)",marginTop:1}}>{o.time}</div>
          </div>
          <div style={{textAlign:"right"}}>
            {o.free ? <span className="badge b-gold">🎁 FREE</span> : <div style={{fontSize:15,fontWeight:800,color:"#10b981"}}>₹{o.price}</div>}
            <span className="badge b-green" style={{marginTop:4,display:"inline-flex"}}>✓ Done</span>
          </div>
        </div>
      ))}
    </div>
  );
}

/* ══════════════ REQUEST VIEW ══════════════ */
function RequestView({ initItem, initEmoji, initCat, location, onOrderPlaced }) {
  const [input,setInput]=useState(initItem?`Bring my ${initItem} from home`:"");
  const [urgency,setUrgency]=useState("medium");
  const [calcData,setCalcData]=useState({price:149,total:186,dist:3});
  const [parsed,setParsed]=useState(null);
  const [step,setStep]=useState("input");
  const [busy,setBusy]=useState(false);
  const [listening,setListening]=useState(false);
  const cat = parsed?.category || initCat || "other";

  useEffect(()=>{ if(initItem){ setInput(`Bring my ${initItem} from home to office`); setStep("input"); setParsed(null); } },[initItem]);

  const voice=()=>{const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){alert("Voice not supported");return}const r=new SR();r.lang="en-IN";setListening(true);r.onresult=e=>{setInput(e.results[0][0].transcript);setListening(false)};r.onerror=()=>setListening(false);r.onend=()=>setListening(false);r.start()};

  const analyze = async () => {
    if(!input.trim()) return; setBusy(true);
    try {
      const p = await parseRequest(input, location.city+" Home", location.city+" Office");
      setParsed(p); setStep("confirm");
    } catch {
      setParsed({item:initItem||"Package",emoji:initEmoji||"📦",category:initCat||"other",urgency:"medium",distKm:3,tip:"Your runner will handle this with care."});
      setStep("confirm");
    }
    setBusy(false);
  };

  if(step==="confirm"&&parsed) return (
    <div style={{padding:"0 16px 16px"}} className="fi">
      <div style={{borderRadius:20,padding:22,marginBottom:14,background:"linear-gradient(135deg,rgba(0,217,255,.08),rgba(139,92,246,.08))",border:"1px solid rgba(0,217,255,.25)"}}>
        <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:18}}>
          <div style={{width:54,height:54,borderRadius:16,background:"linear-gradient(135deg,rgba(0,217,255,.2),rgba(139,92,246,.2))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:32}}>{parsed.emoji}</div>
          <div><div style={{fontSize:10,fontWeight:800,color:"#00d9ff",letterSpacing:1.1,marginBottom:3}}>✨ AI DETECTED</div><div className="disp" style={{fontSize:22,fontWeight:800}}>{parsed.item}</div></div>
        </div>
        {[["📍","Pickup",location.city+" · Home"],["🎯","Drop",location.city+" · Office"],["🏷️","Category",parsed.category],["⚡","Urgency",urgency.toUpperCase()]].map(([ic,lb,vl],i)=>(
          <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"8px 0",borderBottom:i<3?"1px solid rgba(255,255,255,.06)":"none"}}>
            <span style={{fontSize:16}}>{ic}</span><span style={{flex:1,fontSize:13,color:"rgba(255,255,255,.4)"}}>{lb}</span>
            <span style={{fontSize:13,fontWeight:700}}>{vl}</span>
          </div>
        ))}
      </div>

      {/* Urgency selector */}
      <div className="glass" style={{borderRadius:14,padding:"14px 16px",marginBottom:14}}>
        <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,.38)",letterSpacing:.8,marginBottom:10}}>SELECT URGENCY</div>
        <div style={{display:"flex",gap:7}}>
          {[["low","🟢","Low"],["medium","🟡","Medium"],["high","🟠","High"],["urgent","🔴","Urgent"]].map(([u,ic,lb])=>(
            <button key={u} onClick={()=>setUrgency(u)} style={{flex:1,padding:"9px 4px",borderRadius:10,fontSize:12,fontWeight:700,cursor:"pointer",transition:"all .2s",background:urgency===u?"rgba(0,217,255,.15)":"rgba(255,255,255,.05)",border:`1px solid ${urgency===u?"rgba(0,217,255,.45)":"rgba(255,255,255,.1)"}`,color:urgency===u?"#00d9ff":"rgba(255,255,255,.55)"}}>
              {ic}<br/>{lb}
            </button>
          ))}
        </div>
      </div>

      <DeliveryCalc category={parsed.category} urgency={urgency} onChange={setCalcData}/>

      {parsed.tip&&<div className="glass" style={{borderRadius:12,padding:"11px 14px",margin:"12px 0",fontSize:13,color:"rgba(255,255,255,.5)"}}>💡 {parsed.tip}</div>}

      <div style={{display:"flex",gap:10,marginTop:14}}>
        <button className="bg" onClick={()=>setStep("input")} style={{flex:1,padding:13,borderRadius:12,fontSize:14,fontWeight:600}}>← Edit</button>
        <button className="bp" onClick={()=>setStep("runners")} style={{flex:2,padding:13,borderRadius:12,fontSize:14}}>Find Runners →</button>
      </div>
    </div>
  );

  if(step==="runners") return (
    <div style={{padding:"0 16px 16px"}} className="fi">
      <div style={{marginBottom:16}}>
        <div style={{fontSize:11,fontWeight:700,color:"rgba(255,255,255,.38)",letterSpacing:1.1,marginBottom:4}}>NEARBY VERIFIED RUNNERS · {location.city}</div>
        <div className="disp" style={{fontSize:24,fontWeight:800}}>Choose Your Runner</div>
      </div>
      <div className="glass" style={{borderRadius:16,padding:16,marginBottom:14,textAlign:"center"}}>
        <svg width="110" height="110" viewBox="0 0 110 110">
          <circle cx="55" cy="55" r="50" stroke="rgba(0,217,255,.1)" strokeWidth="1" fill="none"/>
          <circle cx="55" cy="55" r="33" stroke="rgba(139,92,246,.08)" strokeWidth="1" fill="none"/>
          <circle cx="55" cy="55" r="16" stroke="rgba(0,217,255,.12)" strokeWidth="1" fill="none"/>
          <text x="49" y="61" fontSize="16">📍</text>
          <circle cx="78" cy="18" r="7" fill="#10b981" opacity=".9"/><text x="74" y="23" fontSize="10">🏍️</text>
          <circle cx="98" cy="65" r="7" fill="#f59e0b" opacity=".9"/><text x="94" y="70" fontSize="10">🚲</text>
          <circle cx="30" cy="88" r="7" fill="#8b5cf6" opacity=".9"/><text x="26" y="93" fontSize="10">🏍️</text>
        </svg>
        <div style={{fontSize:13,color:"rgba(255,255,255,.42)",marginTop:4}}>{RUNNERS.filter(r=>r.online).length} runners nearby · {location.city}</div>
      </div>
      {RUNNERS.filter(r=>r.online).map((runner,i)=>(
        <div key={runner.id} className="glass ch u0" style={{borderRadius:15,padding:"14px 16px",marginBottom:10,animationDelay:`${i*.07}s`}} onClick={()=>onOrderPlaced({item:parsed?.item||initItem,emoji:parsed?.emoji||initEmoji,category:cat,urgency,price:calcData.price,total:calcData.total,pickup:location.city+" Home",drop:location.city+" Office",runner})}>
          <div style={{display:"flex",alignItems:"center",gap:12}}>
            <div style={{position:"relative"}}>
              <div style={{width:50,height:50,borderRadius:14,background:`linear-gradient(135deg,${runner.tier==="gold"?"rgba(245,158,11,.2),rgba(245,158,11,.1)":runner.tier==="verified"?"rgba(16,185,129,.2),rgba(0,217,255,.1)":"rgba(0,217,255,.15),rgba(139,92,246,.15)"})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,color:runner.tier==="gold"?"#f59e0b":runner.tier==="verified"?"#10b981":"#00d9ff",border:`1px solid ${runner.tier==="gold"?"rgba(245,158,11,.4)":runner.tier==="verified"?"rgba(16,185,129,.4)":"rgba(0,217,255,.3)"}`,fontFamily:"Syne,sans-serif"}}>{runner.init}</div>
              <div style={{position:"absolute",bottom:0,right:0,width:13,height:13,borderRadius:"50%",background:"#10b981",border:"2px solid #060a18"}}/>
            </div>
            <div style={{flex:1}}>
              <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:3,flexWrap:"wrap"}}>
                <span style={{fontSize:14,fontWeight:700}}>{runner.name} {runner.veh}</span>
                <RunnerTierBadge tier={runner.tier}/>
                {runner.verified&&<span className="badge b-green" style={{fontSize:10}}>🪪 ID Verified</span>}
              </div>
              <div style={{display:"flex",gap:8,flexWrap:"wrap"}}>
                <span style={{fontSize:12,color:"#f59e0b",fontWeight:700}}>★ {runner.rating}</span>
                <span style={{fontSize:11,color:"rgba(255,255,255,.25)"}}>·</span>
                <span style={{fontSize:12,color:"rgba(255,255,255,.42)"}}>{runner.trips} trips</span>
                <span style={{fontSize:11,color:"rgba(255,255,255,.25)"}}>·</span>
                <span style={{fontSize:12,color:"rgba(16,185,129,.85)",fontWeight:600}}>Trust {runner.trust}%</span>
              </div>
            </div>
            <div style={{textAlign:"right"}}>
              <div className="disp" style={{fontSize:20,fontWeight:800,color:"#10b981"}}>{runner.eta}m</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.38)"}}>{runner.dist}</div>
            </div>
          </div>
          <div style={{marginTop:10,height:3,borderRadius:2,background:"rgba(255,255,255,.07)",overflow:"hidden"}}>
            <div style={{width:`${runner.trust}%`,height:"100%",borderRadius:2,background:runner.tier==="gold"?"linear-gradient(90deg,#f59e0b,#10b981)":"linear-gradient(90deg,#10b981,#00d9ff)"}}/>
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div style={{padding:"0 16px 16px"}}>
      <div className="u0" style={{marginBottom:18}}>
        <div style={{fontSize:11,fontWeight:700,color:"#00d9ff",letterSpacing:1.1,marginBottom:5}}>AI-POWERED · VOICE READY</div>
        <h2 className="disp" style={{fontSize:26,fontWeight:800}}>What do you need?</h2>
        <p style={{color:"rgba(255,255,255,.38)",fontSize:13,marginTop:5}}>Type or speak — AI understands everything · {location.city}</p>
      </div>
      <div className="glass u1" style={{borderRadius:18,padding:16,marginBottom:14}}>
        <textarea value={input} onChange={e=>setInput(e.target.value)} placeholder="e.g. Bring my office file from home urgently…" style={{width:"100%",minHeight:90,padding:"11px 13px",fontSize:15,lineHeight:1.65,resize:"none",borderRadius:11,border:"none",background:"transparent",color:"#fff"}}/>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",paddingTop:11,borderTop:"1px solid rgba(255,255,255,.07)"}}>
          <button onClick={voice} style={{display:"flex",alignItems:"center",gap:7,background:listening?"rgba(239,68,68,.12)":"rgba(255,255,255,.06)",border:`1px solid ${listening?"rgba(239,68,68,.4)":"rgba(255,255,255,.12)"}`,color:listening?"#ef4444":"rgba(255,255,255,.55)",borderRadius:10,padding:"8px 13px",cursor:"pointer",fontSize:12,fontWeight:600}}>
            {listening?<><span className="pl">🔴</span> Listening…</>:<>🎙️ Voice</>}
          </button>
          <button className="bp" onClick={analyze} disabled={busy||!input.trim()} style={{padding:"9px 18px",borderRadius:10,fontSize:13,display:"flex",alignItems:"center",gap:7}}>
            {busy?<><Sp/> Analyzing…</>:<>✨ AI Analyze</>}
          </button>
        </div>
      </div>
      <div style={{fontSize:11,color:"rgba(255,255,255,.28)",marginBottom:10,fontWeight:700}}>QUICK PICK</div>
      <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8}}>
        {QUICK_ITEMS.map((item,i)=>(
          <button key={i} onClick={()=>setInput(`Bring my ${item.label} from home`)} style={{background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.07)",borderRadius:11,padding:"10px 5px",cursor:"pointer",textAlign:"center"}}>
            <div style={{fontSize:22,marginBottom:3}}>{item.emoji}</div>
            <div style={{fontSize:10,color:"rgba(255,255,255,.5)",fontWeight:500}}>{item.label}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ══════════════ TRACKING VIEW ══════════════ */
function TrackingView() {
  const [eta,setEta]=useState(8); const [prog,setProg]=useState(62); const [done,setDone]=useState(false);
  useEffect(()=>{const t=setInterval(()=>{setEta(p=>{if(p<=0){setDone(true);clearInterval(t);return 0}return p-1});setProg(p=>Math.min(100,p+4.7))},1000);return()=>clearInterval(t)},[]);
  return (
    <div style={{padding:"0 16px 16px"}}>
      <div className="glass u0" style={{borderRadius:20,overflow:"hidden",marginBottom:14,position:"relative",height:210}}>
        <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(0,217,255,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(0,217,255,.05) 1px,transparent 1px)",backgroundSize:"28px 28px"}}/>
        <svg style={{position:"absolute",inset:0}} width="100%" height="210">
          <line x1="0" y1="130" x2="600" y2="130" stroke="rgba(255,255,255,.06)" strokeWidth="13"/>
          <line x1="225" y1="0" x2="225" y2="210" stroke="rgba(255,255,255,.05)" strokeWidth="9"/>
          <path d="M55 175 Q110 132 200 120 Q285 110 365 55" stroke="url(#trackG)" strokeWidth="3" fill="none" strokeDasharray="8 5" opacity=".85"/>
          <defs><linearGradient id="trackG" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor="#8b5cf6"/><stop offset="100%" stopColor="#00d9ff"/></linearGradient></defs>
          <circle cx="55" cy="175" r="9" fill="#8b5cf6"/><text x="68" y="180" fill="rgba(255,255,255,.6)" fontSize="11" fontFamily="sans-serif">Home</text>
          <circle cx="365" cy="55" r="9" fill="#10b981"/><text x="315" y="49" fill="rgba(255,255,255,.6)" fontSize="11" fontFamily="sans-serif">Office</text>
          <circle cx={55+(prog/100)*310} cy={175-(prog/100)*120} r="16" fill="rgba(0,217,255,.2)" stroke="#00d9ff" strokeWidth="2"/>
          <text x={55+(prog/100)*310-8} y={175-(prog/100)*120+6} fontSize="13">🏍️</text>
        </svg>
        <div style={{position:"absolute",top:12,left:"50%",transform:"translateX(-50%)",background:"rgba(6,10,24,.92)",backdropFilter:"blur(20px)",border:`1px solid ${done?"rgba(16,185,129,.4)":"rgba(0,217,255,.3)"}`,borderRadius:20,padding:"6px 16px",fontSize:13,fontWeight:700,color:done?"#10b981":"#00d9ff",whiteSpace:"nowrap"}}>{done?"✅ Delivered!":"🏍️ On the Way"}</div>
      </div>
      <div className="glass u1" style={{borderRadius:16,padding:20,marginBottom:14,textAlign:"center"}}>
        <div style={{fontSize:11,color:"rgba(255,255,255,.38)",fontWeight:700}}>ESTIMATED ARRIVAL</div>
        <div className="disp" style={{fontSize:60,fontWeight:800,color:done?"#10b981":"#00d9ff",lineHeight:1,marginTop:6}}>{done?"✅":`${eta}m`}</div>
        <div style={{fontSize:13,color:"rgba(255,255,255,.4)",marginTop:7}}>{done?"Delivered! Rate your experience":"Runner is en route"}</div>
        <div style={{marginTop:14,height:6,borderRadius:3,background:"rgba(255,255,255,.08)",overflow:"hidden"}}>
          <div style={{width:`${prog}%`,height:"100%",borderRadius:3,background:"linear-gradient(90deg,#8b5cf6,#ec4899,#00d9ff)",transition:"width .5s ease"}}/>
        </div>
      </div>
      <div className="glass u2" style={{borderRadius:16,padding:16,marginBottom:14}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <div style={{width:50,height:50,borderRadius:14,background:"linear-gradient(135deg,rgba(245,158,11,.2),rgba(245,158,11,.1))",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15,fontWeight:800,color:"#f59e0b",border:"1px solid rgba(245,158,11,.35)",fontFamily:"Syne,sans-serif",flexShrink:0}}>RK</div>
          <div style={{flex:1}}>
            <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:2,flexWrap:"wrap"}}>
              <span style={{fontSize:15,fontWeight:700}}>Rahul Kumar 🏍️</span>
              <RunnerTierBadge tier="gold"/>
              <span className="badge b-green" style={{fontSize:10}}>🪪 ID Verified</span>
            </div>
            <div style={{fontSize:12,color:"rgba(255,255,255,.45)"}}>★ 4.9 · 847 trips · Trust 98%</div>
          </div>
          <div style={{display:"flex",gap:7}}>
            {["📞","💬"].map((ic,i)=><button key={i} style={{width:38,height:38,borderRadius:10,background:i===0?"rgba(16,185,129,.15)":"rgba(0,217,255,.15)",border:`1px solid ${i===0?"rgba(16,185,129,.3)":"rgba(0,217,255,.3)"}`,cursor:"pointer",fontSize:17}}>{ic}</button>)}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ PAYMENT VIEW ══════════════ */
function PaymentView({ order, onSuccess, onClose, isFirstFree }) {
  const [method,setMethod]=useState("upi");
  const [upi,setUpi]=useState("");
  const [piAddr,setPiAddr]=useState("");
  const [busy,setBusy]=useState(false);
  const [done,setDone]=useState(false);

  const rawTotal = order?.total || 186;
  const total = isFirstFree ? 0 : rawTotal;
  const pay=async()=>{setBusy(true);await new Promise(r=>setTimeout(r,2100));setBusy(false);setDone(true);setTimeout(onSuccess,2200)};

  const methods=[
    {id:"upi",label:"UPI Payment",sub:"Google Pay, PhonePe, Paytm",icon:"₹",color:"#10b981"},
    {id:"wallet",label:"QuickCarry Wallet",sub:"Balance: ₹1,250",icon:"💰",color:"#00d9ff"},
    {id:"card",label:"Debit / Credit Card",sub:"Visa, Mastercard, RuPay",icon:"💳",color:"#8b5cf6"},
    {id:"pi",label:"Pi Network (π Coin)",sub:"Pay with Pi cryptocurrency",icon:"π",color:"#a78bfa",isPi:true},
    {id:"free",label:"Free Delivery Coupon",sub:"Code: FIRST1 applied",icon:"🎁",color:"#f59e0b",hide:!isFirstFree},
  ].filter(m=>!m.hide);

  if(done) return (
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",textAlign:"center",padding:"80px 20px"}} className="fi">
      <div className="bi" style={{fontSize:80,marginBottom:16}}>{total===0?"🎁":"✅"}</div>
      <div className="disp" style={{fontSize:26,fontWeight:800,color:"#10b981"}}>{total===0?"Free Delivery!":"Payment Done!"}</div>
      <div style={{color:"rgba(255,255,255,.5)",fontSize:14,marginTop:9}}>Runner has been notified 🏍️</div>
      {method==="pi"&&<div className="badge b-pi" style={{marginTop:12,fontSize:12,padding:"6px 16px"}}>π Pi Payment Confirmed</div>}
      <div style={{fontSize:12,color:"rgba(255,255,255,.28)",marginTop:8}}>{total===0?"FIRST1 coupon applied":"₹"+total+" paid via "+method.toUpperCase()}</div>
    </div>
  );

  return (
    <div style={{padding:"0 16px 16px"}}>
      <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:18}} className="u0">
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <div><div className="disp" style={{fontSize:20,fontWeight:800}}>Complete Payment</div><div style={{fontSize:12,color:"rgba(255,255,255,.35)",marginTop:1}}>Razorpay + Pi Network · Secured</div></div>
      </div>

      {isFirstFree&&<div style={{borderRadius:14,padding:"13px 16px",marginBottom:14,background:"linear-gradient(135deg,rgba(245,158,11,.15),rgba(16,185,129,.1))",border:"1px solid rgba(245,158,11,.35)",display:"flex",alignItems:"center",gap:12}} className="u1">
        <span style={{fontSize:32}}>🎁</span>
        <div><div style={{fontSize:14,fontWeight:800,color:"#f59e0b"}}>1st Delivery FREE!</div><div style={{fontSize:12,color:"rgba(255,255,255,.55)"}}>Coupon FIRST1 applied — you save ₹{rawTotal}</div></div>
      </div>}

      <div className="glass u1" style={{borderRadius:16,padding:18,marginBottom:14}}>
        <div style={{fontSize:11,color:"rgba(255,255,255,.35)",fontWeight:700,marginBottom:12}}>ORDER SUMMARY</div>
        {[["Item",order?.item||"Office Files"],["From",order?.pickup||"Home"],["To",order?.drop||"Office"],["Delivery Fee",`₹${order?.price||149}`],["Platform Fee","₹9"],["GST 18%",`₹${Math.round((order?.price||149)*.18)}`]].map(([k,v],i)=>(
          <div key={i} style={{display:"flex",justifyContent:"space-between",padding:"7px 0",borderBottom:i<5?"1px solid rgba(255,255,255,.05)":"none"}}>
            <span style={{fontSize:13,color:"rgba(255,255,255,.42)"}}>{k}</span><span style={{fontSize:13,fontWeight:600}}>{v}</span>
          </div>
        ))}
        <div style={{display:"flex",justifyContent:"space-between",paddingTop:12,marginTop:3}}>
          <span style={{fontSize:15,fontWeight:700}}>Total Payable</span>
          <span className="disp" style={{fontSize:24,fontWeight:800,color:total===0?"#f59e0b":"#10b981"}}>{total===0?"₹0 FREE!":"₹"+total}</span>
        </div>
      </div>

      {!isFirstFree&&<div className="glass u2" style={{borderRadius:16,padding:18,marginBottom:14}}>
        <div style={{fontSize:11,color:"rgba(255,255,255,.35)",fontWeight:700,marginBottom:12}}>PAYMENT METHOD</div>
        {methods.map(m=>(
          <div key={m.id} onClick={()=>setMethod(m.id)} style={{display:"flex",alignItems:"center",gap:13,padding:"11px 0",borderBottom:"1px solid rgba(255,255,255,.05)",cursor:"pointer"}}>
            <div style={{width:19,height:19,borderRadius:"50%",border:`2px solid ${method===m.id?m.color:"rgba(255,255,255,.2)"}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              {method===m.id&&<div style={{width:9,height:9,borderRadius:"50%",background:m.color}}/>}
            </div>
            <div style={{width:38,height:38,borderRadius:11,background:`${m.color}22`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:m.isPi?900:400,color:m.color}}>{m.icon}</div>
            <div style={{flex:1}}>
              <div style={{fontSize:14,fontWeight:600,display:"flex",alignItems:"center",gap:7}}>{m.label}{m.isPi&&<span className="badge b-pi" style={{fontSize:10}}>π Pi Pay</span>}</div>
              <div style={{fontSize:12,color:"rgba(255,255,255,.36)"}}>{m.sub}</div>
            </div>
          </div>
        ))}

        {method==="upi"&&<div style={{marginTop:13}}><input value={upi} onChange={e=>setUpi(e.target.value)} placeholder="name@paytm / name@upi" style={{width:"100%",padding:"11px 13px",borderRadius:10,fontSize:14}}/></div>}
        {method==="pi"&&<div style={{marginTop:13,padding:"14px",borderRadius:13,background:"rgba(139,92,246,.1)",border:"1px solid rgba(139,92,246,.3)"}}>
          <div style={{fontSize:12,color:"rgba(167,139,250,.9)",fontWeight:700,marginBottom:10}}>π Pi Network Payment</div>
          <input value={piAddr} onChange={e=>setPiAddr(e.target.value)} placeholder="Your Pi wallet address" style={{width:"100%",padding:"11px 13px",borderRadius:10,fontSize:13,marginBottom:9,borderColor:"rgba(139,92,246,.4)"}}/>
          <div style={{fontSize:12,color:"rgba(255,255,255,.42)",lineHeight:1.5}}>1 Pi ≈ ₹{total} · Connect your Pi Browser wallet for instant payment. Rate locked for 10 mins.</div>
        </div>}
      </div>}

      <button className={isFirstFree?"bpa":method==="pi"?"bpp":"bp"} onClick={pay} disabled={busy} style={{width:"100%",padding:15,borderRadius:13,fontSize:15,fontWeight:700}} className="u3">
        {busy?<Sp/>:isFirstFree?"🎁 Claim Free Delivery →":method==="pi"?`π Pay with Pi →`:`Pay ₹${total} →`}
      </button>
      <div style={{textAlign:"center",fontSize:11,color:"rgba(255,255,255,.22)",marginTop:10}}>🔒 Razorpay · Pi Network · 256-bit SSL · PCI-DSS</div>
    </div>
  );
}

/* ══════════════ PROFILE VIEW ══════════════ */
function ProfileView({ onLogout, goAdmin, openKYC, kycDone, openWallet, openSettings, openReferral, openHistory, user }) {
  const sections=[
    {title:"Account",items:[
      {icon:"📦",label:"Order History",badge:23,action:openHistory,col:"#00d9ff"},
      {icon:"💳",label:"My Wallet",badge:"₹1,250",green:true,action:openWallet,col:"#10b981"},
      {icon:"🤝",label:"Refer & Earn ₹100",action:openReferral,col:"#f59e0b"},
      {icon:"⭐",label:"Reward Points",badge:"460 pts",gold:true,action:()=>{},col:"#f59e0b"},
    ]},
    {title:"Verification",items:[
      {icon:"🪪",label:kycDone?"KYC Verified ✅":"Complete KYC",badge:kycDone?"Verified":"Pending",green:kycDone,action:openKYC,col:"#10b981"},
      {icon:"🛡️",label:"Privacy & Security",action:()=>{},col:"#8b5cf6"},
    ]},
    {title:"Support",items:[
      {icon:"💬",label:"AI Support Chat",action:()=>{},col:"#00d9ff"},
      {icon:"⚙️",label:"Settings",action:openSettings,col:"#8b5cf6"},
    ]},
  ];
  return (
    <div style={{padding:"0 16px 16px"}}>
      <div className="u0" style={{borderRadius:22,padding:24,marginBottom:16,background:"linear-gradient(135deg,rgba(0,217,255,.08),rgba(139,92,246,.1),rgba(236,72,153,.06))",border:"1px solid rgba(0,217,255,.2)",textAlign:"center"}}>
        <div style={{width:76,height:76,borderRadius:22,background:"linear-gradient(135deg,#00d9ff,#8b5cf6,#ec4899)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:26,fontWeight:800,margin:"0 auto 12px",color:"#060a18",fontFamily:"Syne,sans-serif"}}>AS</div>
        <div className="disp" style={{fontSize:22,fontWeight:800}}>Arjun Sharma</div>
        <div style={{fontSize:13,color:"rgba(255,255,255,.42)",marginTop:4}}>arjun@quickcarry.ai</div>
        <div style={{display:"flex",gap:6,justifyContent:"center",marginTop:10,flexWrap:"wrap"}}>
          <span className="badge b-gold">🥇 Gold Member</span>
          <span className="badge b-cyan">⭐ 4.8 Rated</span>
          {kycDone&&<span className="badge b-green">🛡️ KYC Verified</span>}
          <span className="badge b-purple">🪙 Pi Connected</span>
        </div>
        <div style={{display:"flex",justifyContent:"center",gap:24,marginTop:16}}>
          {[["23","Orders"],["460","Points"],["₹200","Cashback"]].map(([v,l],i)=>(
            <div key={i} style={{textAlign:"center"}}><div className="disp" style={{fontSize:18,fontWeight:800}}>{v}</div><div style={{fontSize:10,color:"rgba(255,255,255,.35)",marginTop:2}}>{l}</div></div>
          ))}
        </div>
      </div>

      {sections.map((sec,si)=>(
        <div key={si} className="glass u0" style={{borderRadius:16,overflow:"hidden",marginBottom:11,animationDelay:`${si*.07}s`}}>
          <div style={{padding:"9px 17px 7px",fontSize:10,color:"rgba(255,255,255,.3)",fontWeight:800,letterSpacing:1.2}}>{sec.title.toUpperCase()}</div>
          {sec.items.map((item,i)=>(
            <div key={i} className="ch" onClick={item.action} style={{display:"flex",alignItems:"center",gap:13,padding:"12px 17px",borderBottom:i<sec.items.length-1?"1px solid rgba(255,255,255,.05)":"none"}}>
              <div style={{width:34,height:34,borderRadius:10,background:`${item.col}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18}}>{item.icon}</div>
              <span style={{flex:1,fontSize:14,fontWeight:500}}>{item.label}</span>
              {item.badge!==undefined&&<span className={`badge ${item.green?"b-green":item.gold?"b-gold":"b-cyan"}`}>{item.badge}</span>}
              <span style={{color:"rgba(255,255,255,.2)",fontSize:18}}>›</span>
            </div>
          ))}
        </div>
      ))}

      <button className="bg ch u2" onClick={goAdmin} style={{width:"100%",padding:13,borderRadius:13,fontSize:13,fontWeight:700,marginBottom:9,display:"flex",alignItems:"center",justifyContent:"center",gap:8,borderColor:"rgba(0,217,255,.2)"}}>⚙️ Admin Control Panel</button>
      <button onClick={onLogout} style={{width:"100%",padding:13,borderRadius:13,fontSize:13,fontWeight:700,background:"rgba(239,68,68,.09)",border:"1px solid rgba(239,68,68,.25)",color:"#f87171",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",gap:8}}>🚪 Sign Out</button>
    </div>
  );
}

/* ══════════════ AI CHATBOT ══════════════ */
function AIChatBot({ onClose }) {
  const [msgs,setMsgs]=useState([{role:"assistant",text:"Namaste! 👋 I'm QuickCarry AI v2.0. I can help with deliveries, KYC, Pi payments, rewards, or anything else. How can I help?"}]);
  const [input,setInput]=useState(""); const [typing,setTyping]=useState(false); const bottomRef=useRef();
  const SUGG=["How does Pi payment work?","Complete my KYC","Track my order","Check reward points"];
  useEffect(()=>bottomRef.current?.scrollIntoView({behavior:"smooth"}),[msgs,typing]);
  const send=async(text)=>{const q=(text||input).trim();if(!q)return;setInput("");setMsgs(p=>[...p,{role:"user",text:q}]);setTyping(true);
    try{const h=[...msgs,{role:"user",text:q}].map(m=>({role:m.role,content:m.text}));const r=await callClaude(h,"You are QuickCarry AI v2.0 support for an Indian hyperlocal delivery app. Features: Pi coin payment, KYC verification, reward points, free first delivery, multistate coverage. Be helpful, concise, warm. Under 80 words.");setMsgs(p=>[...p,{role:"assistant",text:r}]);}
    catch{setMsgs(p=>[...p,{role:"assistant",text:"Connection issue. Please try again! 🙏"}]);}
    setTyping(false);
  };
  return (
    <div className="modal-in" style={{position:"fixed",inset:0,zIndex:300,display:"flex",flexDirection:"column",maxWidth:480,margin:"0 auto",background:"#060a18"}}>
      <div className="gdark" style={{padding:"13px 17px",display:"flex",alignItems:"center",gap:11,flexShrink:0}}>
        <div style={{width:40,height:40,borderRadius:12,background:"linear-gradient(135deg,rgba(0,217,255,.2),rgba(139,92,246,.2))",display:"flex",alignItems:"center",justifyContent:"center",position:"relative"}}>
          <Logo size={26}/><div style={{position:"absolute",bottom:-2,right:-2,width:9,height:9,borderRadius:"50%",background:"#10b981",border:"2px solid #060a18"}} className="pl"/>
        </div>
        <div style={{flex:1}}><div className="disp" style={{fontSize:15,fontWeight:800}}>QuickCarry AI v2.0</div><div style={{fontSize:11,color:"rgba(255,255,255,.4)",marginTop:1}}>Powered by Claude · Always online</div></div>
        <button onClick={onClose} style={{width:32,height:32,borderRadius:9,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:15}}>✕</button>
      </div>
      <div style={{flex:1,overflowY:"auto",padding:"14px 13px",display:"flex",flexDirection:"column",gap:9}}>
        {msgs.map((m,i)=>(
          <div key={i} style={{display:"flex",justifyContent:m.role==="user"?"flex-end":"flex-start"}}>
            {m.role==="assistant"&&<div style={{width:26,height:26,borderRadius:7,background:"rgba(0,217,255,.15)",display:"flex",alignItems:"center",justifyContent:"center",marginRight:7,flexShrink:0,alignSelf:"flex-end"}}><Logo size={18}/></div>}
            <div style={{maxWidth:"78%",padding:"10px 13px",borderRadius:m.role==="user"?"15px 15px 4px 15px":"15px 15px 15px 4px",background:m.role==="user"?"linear-gradient(135deg,#00d9ff,#0098cc)":"rgba(255,255,255,.07)",color:m.role==="user"?"#060a18":"#fff",fontSize:13,lineHeight:1.55,fontWeight:m.role==="user"?600:400}}>{m.text}</div>
          </div>
        ))}
        {typing&&<div style={{display:"flex",alignItems:"flex-end",gap:7}}><div style={{width:26,height:26,borderRadius:7,background:"rgba(0,217,255,.15)",display:"flex",alignItems:"center",justifyContent:"center"}}><Logo size={18}/></div><div style={{padding:"10px 14px",borderRadius:"15px 15px 15px 4px",background:"rgba(255,255,255,.07)",display:"flex",gap:4}}>{[0,1,2].map(i=><div key={i} style={{width:6,height:6,borderRadius:"50%",background:"rgba(255,255,255,.5)",animation:`typeDot 1.2s ${i*.15}s ease-in-out infinite`}}/>)}</div></div>}
        <div ref={bottomRef}/>
      </div>
      {msgs.length<3&&<div style={{padding:"0 13px 9px",display:"flex",flexWrap:"wrap",gap:6}}>{SUGG.map((s,i)=><button key={i} className="bg" onClick={()=>send(s)} style={{padding:"6px 12px",borderRadius:18,fontSize:12,fontWeight:600}}>{s}</button>)}</div>}
      <div className="gdark" style={{padding:"11px 13px",display:"flex",gap:9,flexShrink:0}}>
        <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&send()} placeholder="Type a message…" style={{flex:1,padding:"10px 13px",borderRadius:11,fontSize:14}}/>
        <button className="bp" onClick={()=>send()} disabled={!input.trim()||typing} style={{width:42,height:42,borderRadius:11,fontSize:17,flexShrink:0}}>➤</button>
      </div>
    </div>
  );
}

/* ══════════════ ADMIN ══════════════ */
function AdminView({ goBack }) {
  const maxV=Math.max(60,85,72,95,110,88,143);
  const stats=[{l:"Orders",v:"2,847",ic:"📦",col:"#00d9ff",chg:"+12%"},{l:"Active",v:"34",ic:"🟢",col:"#10b981",chg:"+8%"},{l:"Runners",v:"187",ic:"👥",col:"#8b5cf6",chg:"+5%"},{l:"Revenue",v:"₹2.84L",ic:"💰",col:"#f59e0b",chg:"+18%"},{l:"Pi Txns",v:"128",ic:"π",col:"#a78bfa",chg:"+45%"},{l:"KYC Done",v:"1,203",ic:"🪪",col:"#ec4899",chg:"+22%"}];
  return (
    <div style={{position:"fixed",inset:0,zIndex:250,background:"#060a18",maxWidth:480,margin:"0 auto",overflowY:"auto"}} className="fi">
      <div className="gdark" style={{padding:"15px 17px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10}}>
        <button onClick={goBack} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <Logo size={28}/>
        <div><div style={{fontSize:10,fontWeight:800,color:"#00d9ff",letterSpacing:1.2}}>ADMIN v2.0</div><div className="disp" style={{fontSize:17,fontWeight:800}}>Control Center</div></div>
        <div style={{marginLeft:"auto",display:"flex",alignItems:"center",gap:5}}><Dot col="#10b981" pulse/><span style={{fontSize:12,color:"#10b981",fontWeight:700}}>Live</span></div>
      </div>
      <div style={{padding:"16px 16px 40px"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:9,marginBottom:14}}>
          {stats.map((s,i)=>(
            <div key={i} className="glass ch u0" style={{borderRadius:13,padding:13,animationDelay:`${i*.05}s`}}>
              <div style={{fontSize:21,marginBottom:6}}>{s.ic}</div>
              <div className="disp" style={{fontSize:17,fontWeight:800,color:s.col,lineHeight:1}}>{s.v}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.4)",marginTop:3}}>{s.l}</div>
              <div style={{fontSize:10,color:"#10b981",marginTop:5,fontWeight:700}}>{s.chg}</div>
            </div>
          ))}
        </div>
        <div className="glass u1" style={{borderRadius:16,padding:18,marginBottom:14}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:14,fontWeight:700}}>Weekly Orders</div>
            <span className="badge b-cyan">653 total</span>
          </div>
          <div style={{display:"flex",alignItems:"flex-end",gap:6,height:90}}>
            {[60,85,72,95,110,88,143].map((v,i)=>(
              <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:4}}>
                <div style={{fontSize:9,color:"rgba(255,255,255,.35)",fontWeight:700}}>{v}</div>
                <div style={{width:"100%",borderRadius:"5px 5px 2px 2px",height:`${(v/maxV)*74}px`,minHeight:5,background:i===6?"linear-gradient(180deg,#00d9ff,#8b5cf6,#ec4899)":"rgba(0,217,255,.2)"}}/>
                <div style={{fontSize:9,color:"rgba(255,255,255,.28)",fontWeight:600}}>{"MTWTFSS"[i]}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="glass u2" style={{borderRadius:16,overflow:"hidden",marginBottom:14}}>
          <div style={{padding:"12px 17px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:14,fontWeight:700}}>Runner Management</div>
            <button className="bp" style={{padding:"5px 12px",borderRadius:8,fontSize:12}}>+ Add</button>
          </div>
          {RUNNERS.map((r,i)=>(
            <div key={r.id} style={{display:"flex",alignItems:"center",gap:11,padding:"11px 17px",borderBottom:i<RUNNERS.length-1?"1px solid rgba(255,255,255,.04)":"none"}}>
              <div style={{width:34,height:34,borderRadius:9,background:`rgba(${r.tier==="gold"?"245,158,11":r.tier==="verified"?"16,185,129":"0,217,255"},.12)`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,fontWeight:800,color:r.tier==="gold"?"#f59e0b":r.tier==="verified"?"#10b981":"#00d9ff",fontFamily:"Syne,sans-serif"}}>{r.init}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,display:"flex",alignItems:"center",gap:6}}>{r.name}<RunnerTierBadge tier={r.tier}/></div>
                <div style={{fontSize:11,color:"rgba(255,255,255,.36)"}}>{r.trips} trips · {r.loc}</div>
              </div>
              <Dot col={r.online?"#10b981":"rgba(255,255,255,.25)"}/>
            </div>
          ))}
        </div>
        <div className="glass u3" style={{borderRadius:16,overflow:"hidden"}}>
          <div style={{padding:"12px 17px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",justifyContent:"space-between"}}>
            <div style={{fontSize:14,fontWeight:700}}>Live Orders</div><Dot col="#10b981" pulse/>
          </div>
          {ORDERS.map((o,i)=>(
            <div key={o.id} style={{display:"flex",alignItems:"center",gap:11,padding:"10px 17px",borderBottom:i<ORDERS.length-1?"1px solid rgba(255,255,255,.04)":"none"}}>
              <span style={{fontSize:19}}>{o.emoji}</span>
              <div style={{flex:1}}><div style={{fontSize:13,fontWeight:600}}>{o.item} <span style={{color:"rgba(255,255,255,.3)",fontSize:11}}>{o.id}</span></div><div style={{fontSize:11,color:"rgba(255,255,255,.36)"}}>{o.runner}</div></div>
              <div style={{textAlign:"right"}}>{o.free?<span className="badge b-gold">🎁 FREE</span>:<div style={{fontSize:13,fontWeight:800,color:"#10b981"}}>₹{o.price}</div>}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ WALLET VIEW ══════════════ */
function WalletView({ onClose }) {
  const [addAmt,setAddAmt]=useState(""); const [adding,setAdding]=useState(false); const [bal,setBal]=useState(1250);
  const presets=[100,200,500,1000];
  const txns=[
    {id:"T001",type:"debit",desc:"Delivery · Office Files",amt:149,date:"Today 9:46 AM",method:"UPI",icon:"📁"},
    {id:"T002",type:"credit",desc:"Wallet Topup",amt:500,date:"Yesterday 11:00 AM",method:"PhonePe",icon:"💳"},
    {id:"T003",type:"debit",desc:"Delivery · Laptop Charger",amt:99,date:"Yesterday 2:31 PM",method:"Wallet",icon:"🔌"},
    {id:"T004",type:"credit",desc:"Referral Bonus",amt:100,date:"2 days ago",method:"Referral",icon:"🤝"},
    {id:"T005",type:"debit",desc:"Delivery · Medicine",amt:79,date:"3 days ago",method:"Wallet",icon:"💊"},
    {id:"T006",type:"credit",desc:"Cashback Reward",amt:50,date:"3 days ago",method:"Cashback",icon:"🎁"},
    {id:"T007",type:"credit",desc:"Pi Payment Received",amt:200,date:"4 days ago",method:"Pi Network",icon:"π"},
  ];
  const addMoney=async()=>{const n=parseInt(addAmt);if(!n||n<1)return;setAdding(true);await new Promise(r=>setTimeout(r,1400));setBal(p=>p+n);setAddAmt("");setAdding(false)};
  return (
    <div style={{position:"fixed",inset:0,zIndex:250,background:"#060a18",maxWidth:480,margin:"0 auto",overflowY:"auto"}} className="fi">
      <div className="gdark" style={{padding:"15px 17px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10}}>
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <div className="disp" style={{fontSize:18,fontWeight:800}}>My Wallet</div>
        <span className="badge b-green" style={{marginLeft:"auto"}}>🟢 Active</span>
      </div>
      <div style={{padding:"18px 16px 40px"}}>
        {/* Balance Card */}
        <div className="u0" style={{borderRadius:22,padding:26,marginBottom:18,background:"linear-gradient(135deg,rgba(16,185,129,.15),rgba(0,217,255,.12),rgba(139,92,246,.1))",border:"1px solid rgba(16,185,129,.28)",textAlign:"center"}}>
          <div style={{fontSize:12,color:"rgba(255,255,255,.5)",fontWeight:700,letterSpacing:.6,marginBottom:8}}>AVAILABLE BALANCE</div>
          <div className="disp" style={{fontSize:54,fontWeight:800,color:"#10b981",lineHeight:1}}>₹{bal.toLocaleString()}</div>
          <div style={{fontSize:13,color:"rgba(255,255,255,.4)",marginTop:8}}>QuickCarry Wallet · Arjun Sharma</div>
          <div style={{display:"flex",justifyContent:"center",gap:10,marginTop:18}}>
            {[["💰","Add Money"],["📤","Send"],["📊","Statement"],["π","Pi Swap"]].map(([ic,lb],i)=>(
              <div key={i} style={{textAlign:"center",cursor:"pointer",opacity:.9}}>
                <div style={{width:46,height:46,borderRadius:13,background:"rgba(255,255,255,.08)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:i===3?20:22,margin:"0 auto 6px",fontWeight:i===3?900:400}}>{ic}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,.5)",fontWeight:600}}>{lb}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Add Money */}
        <div className="glass u1" style={{borderRadius:16,padding:18,marginBottom:14}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.38)",fontWeight:700,letterSpacing:.8,marginBottom:12}}>ADD MONEY</div>
          <div style={{display:"flex",gap:8,marginBottom:12}}>
            {presets.map(p=><button key={p} className="bg" onClick={()=>setAddAmt(p.toString())} style={{flex:1,padding:"9px 0",borderRadius:10,fontSize:13,fontWeight:700,borderColor:addAmt===p.toString()?"rgba(0,217,255,.5)":"rgba(255,255,255,.12)",background:addAmt===p.toString()?"rgba(0,217,255,.1)":"rgba(255,255,255,.06)",color:addAmt===p.toString()?"#00d9ff":"#fff"}}>₹{p}</button>)}
          </div>
          <div style={{display:"flex",gap:9,marginBottom:12}}>
            <input value={addAmt} onChange={e=>setAddAmt(e.target.value)} placeholder="Enter custom amount" type="number" style={{flex:1,padding:"12px 13px",borderRadius:11,fontSize:14}}/>
            <button className="bp" onClick={addMoney} disabled={adding||!addAmt} style={{padding:"12px 18px",borderRadius:11,fontSize:14,fontWeight:700}}>{adding?<Sp/>:"Add ₹"}</button>
          </div>
          <div style={{display:"flex",gap:7}}>
            {["🏦 Bank","📱 UPI","💳 Card","π Pi"].map((m,i)=><div key={i} style={{flex:1,textAlign:"center",padding:"8px 4px",borderRadius:9,background:i===3?"rgba(139,92,246,.1)":"rgba(255,255,255,.04)",border:`1px solid ${i===3?"rgba(139,92,246,.3)":"rgba(255,255,255,.08)"}`,fontSize:11,color:i===3?"#a78bfa":"rgba(255,255,255,.5)",fontWeight:600}}>{m}</div>)}
          </div>
        </div>
        {/* Transactions */}
        <div className="glass u2" style={{borderRadius:16,overflow:"hidden"}}>
          <div style={{padding:"13px 17px 10px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:14,fontWeight:700}}>Transaction History</div>
            <span className="badge b-cyan">Last 30 days</span>
          </div>
          {txns.map((tx,i)=>(
            <div key={tx.id} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 17px",borderBottom:i<txns.length-1?"1px solid rgba(255,255,255,.045)":"none"}}>
              <div style={{width:42,height:42,borderRadius:12,background:tx.type==="credit"?"rgba(16,185,129,.12)":"rgba(239,68,68,.09)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:tx.icon==="π"?20:18,fontWeight:tx.icon==="π"?900:400,flexShrink:0,color:tx.icon==="π"?"#a78bfa":"inherit"}}>{tx.icon}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:13,fontWeight:600,marginBottom:2}}>{tx.desc}</div>
                <div style={{fontSize:11,color:"rgba(255,255,255,.38)"}}>{tx.date} · {tx.method}</div>
              </div>
              <div style={{fontSize:15,fontWeight:800,color:tx.type==="credit"?"#10b981":"rgba(255,255,255,.8)"}}>{tx.type==="credit"?"+":"-"}₹{tx.amt}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ SETTINGS VIEW ══════════════ */
function SettingsView({ onClose }) {
  const [notif,setNotif]=useState(true); const [aiRem,setAiRem]=useState(true);
  const [loc,setLoc]=useState(true); const [piPay,setPiPay]=useState(true);
  const [saved,setSaved]=useState(false);
  const Toggle=({val,set,col="#00d9ff"})=>(
    <div onClick={()=>set(!val)} style={{width:44,height:24,borderRadius:12,background:val?col:"rgba(255,255,255,.14)",cursor:"pointer",position:"relative",transition:"background .25s",flexShrink:0}}>
      <div style={{position:"absolute",top:3,left:val?23:3,width:18,height:18,borderRadius:"50%",background:"#fff",transition:"left .25s",boxShadow:"0 1px 4px rgba(0,0,0,.3)"}}/>
    </div>
  );
  const save=async()=>{setSaved(true);setTimeout(()=>setSaved(false),2000)};
  return (
    <div style={{position:"fixed",inset:0,zIndex:250,background:"#060a18",maxWidth:480,margin:"0 auto",overflowY:"auto"}} className="fi">
      <div className="gdark" style={{padding:"15px 17px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10}}>
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <div className="disp" style={{fontSize:18,fontWeight:800}}>Settings</div>
      </div>
      <div style={{padding:"18px 16px 40px"}}>
        {/* Profile Edit */}
        <div className="glass u0" style={{borderRadius:16,padding:18,marginBottom:14}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.38)",fontWeight:700,letterSpacing:.8,marginBottom:14}}>EDIT PROFILE</div>
          {[["Full Name","Arjun Sharma"],["Email","arjun@quickcarry.ai"],["Phone","+91 98765 43210"],["Home Address","Koramangala, Bangalore"],["Pi Wallet ID","@arjun_pi"]].map(([label,val],i)=>(
            <div key={i} style={{marginBottom:12}}>
              <div style={{fontSize:11,color:"rgba(255,255,255,.38)",marginBottom:5}}>{label}</div>
              <input defaultValue={val} style={{width:"100%",padding:"11px 13px",borderRadius:10,fontSize:14}}/>
            </div>
          ))}
          <button className={saved?"bg":"bp"} onClick={save} style={{padding:"11px 22px",borderRadius:11,fontSize:14,marginTop:4}}>{saved?"✓ Saved!":"Save Changes"}</button>
        </div>
        {/* Toggles */}
        <div className="glass u1" style={{borderRadius:16,overflow:"hidden",marginBottom:14}}>
          <div style={{padding:"11px 17px 8px",fontSize:10,color:"rgba(255,255,255,.3)",fontWeight:800,letterSpacing:1.2}}>NOTIFICATIONS & FEATURES</div>
          {[
            {icon:"🔔",label:"Push Notifications",sub:"Order updates & reminders",val:notif,set:setNotif,col:"#00d9ff"},
            {icon:"🤖",label:"AI Smart Reminders",sub:"Forget-prevention alerts",val:aiRem,set:setAiRem,col:"#8b5cf6"},
            {icon:"📍",label:"Location Sharing",sub:"Required for delivery tracking",val:loc,set:setLoc,col:"#10b981"},
            {icon:"π",label:"Pi Network Payments",sub:"Accept Pi coin payments",val:piPay,set:setPiPay,col:"#a78bfa"},
          ].map((item,i,arr)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:13,padding:"13px 17px",borderBottom:i<arr.length-1?"1px solid rgba(255,255,255,.05)":"none"}}>
              <div style={{width:34,height:34,borderRadius:10,background:`${item.col}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:18,fontWeight:item.icon==="π"?900:400,color:item.icon==="π"?item.col:"inherit"}}>{item.icon}</div>
              <div style={{flex:1}}><div style={{fontSize:14,fontWeight:500}}>{item.label}</div><div style={{fontSize:12,color:"rgba(255,255,255,.38)",marginTop:2}}>{item.sub}</div></div>
              <Toggle val={item.val} set={item.set} col={item.col}/>
            </div>
          ))}
        </div>
        {/* Account */}
        <div className="glass u2" style={{borderRadius:16,overflow:"hidden"}}>
          <div style={{padding:"11px 17px 8px",fontSize:10,color:"rgba(255,255,255,.3)",fontWeight:800,letterSpacing:1.2}}>ACCOUNT</div>
          {[["📋","Privacy Policy",""],["📜","Terms of Service",""],["⭐","Rate QuickCarry",""],["π","Pi Network Integration","b-pi"],["🗑️","Delete Account","danger"]].map(([ic,lb,cls],i)=>(
            <div key={i} className="ch" style={{display:"flex",alignItems:"center",gap:13,padding:"13px 17px",borderBottom:i<4?"1px solid rgba(255,255,255,.05)":"none"}}>
              <span style={{fontSize:18,fontWeight:ic==="π"?900:400}}>{ic}</span>
              <span style={{flex:1,fontSize:14,fontWeight:500,color:cls==="danger"?"#f87171":"#fff"}}>{lb}</span>
              {cls==="b-pi"&&<span className="badge b-pi">Connected</span>}
              <span style={{color:"rgba(255,255,255,.22)",fontSize:18}}>›</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ REFERRAL VIEW ══════════════ */
function ReferralView({ onClose }) {
  const [copied,setCopied]=useState(false);
  const copy=()=>{navigator.clipboard?.writeText("QC-ARJUN");setCopied(true);setTimeout(()=>setCopied(false),2400)};
  const friends=[
    {name:"Sneha R.",joined:"2 days ago",amt:100,done:true,icon:"👩"},
    {name:"Karthik M.",joined:"5 days ago",amt:100,done:true,icon:"👨"},
    {name:"Aisha K.",joined:"Pending signup",amt:100,done:false,icon:"👩"},
    {name:"Ravi S.",joined:"Pending signup",amt:100,done:false,icon:"👨"},
  ];
  const tiers=[
    {count:"1-3 friends",reward:"₹100 each",icon:"🥉",col:"#b45309"},
    {count:"4-10 friends",reward:"₹150 each",icon:"🥈",col:"rgba(255,255,255,.7)"},
    {count:"10+ friends",reward:"₹200 each",icon:"🥇",col:"#f59e0b"},
  ];
  return (
    <div style={{position:"fixed",inset:0,zIndex:250,background:"#060a18",maxWidth:480,margin:"0 auto",overflowY:"auto"}} className="fi">
      <div className="gdark" style={{padding:"15px 17px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10}}>
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <div className="disp" style={{fontSize:18,fontWeight:800}}>Refer & Earn</div>
      </div>
      <div style={{padding:"18px 16px 40px"}}>
        {/* Hero */}
        <div className="u0" style={{borderRadius:22,padding:26,marginBottom:16,background:"linear-gradient(135deg,rgba(245,158,11,.15),rgba(236,72,153,.12),rgba(139,92,246,.1))",border:"1px solid rgba(245,158,11,.32)",textAlign:"center"}}>
          <div className="fl" style={{fontSize:64,marginBottom:12}}>🤝</div>
          <div className="disp" style={{fontSize:24,fontWeight:800}}>Invite Friends, Earn Together!</div>
          <div style={{fontSize:14,color:"rgba(255,255,255,.55)",marginTop:10,lineHeight:1.6}}>Both you & your friend get <strong style={{color:"#10b981"}}>₹100 wallet credit</strong> when they complete their 1st delivery!</div>
          <div style={{display:"flex",justifyContent:"center",gap:20,marginTop:18}}>
            {[["₹200","Total Earned"],["2","Friends Joined"],["2","Pending"]].map(([v,l],i)=>(
              <div key={i} style={{textAlign:"center"}}><div className="disp" style={{fontSize:20,fontWeight:800,color:i===0?"#f59e0b":i===1?"#10b981":"rgba(255,255,255,.6)"}}>{v}</div><div style={{fontSize:11,color:"rgba(255,255,255,.38)",marginTop:3}}>{l}</div></div>
            ))}
          </div>
        </div>
        {/* Referral Code */}
        <div className="glass u1" style={{borderRadius:16,padding:18,marginBottom:14}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.38)",fontWeight:700,letterSpacing:.8,marginBottom:12}}>YOUR REFERRAL CODE</div>
          <div style={{display:"flex",gap:10,alignItems:"center",marginBottom:14}}>
            <div style={{flex:1,padding:"14px 18px",borderRadius:12,background:"rgba(0,217,255,.07)",border:"2px dashed rgba(0,217,255,.38)",textAlign:"center"}}>
              <div className="disp" style={{fontSize:26,fontWeight:800,color:"#00d9ff",letterSpacing:5}}>QC-ARJUN</div>
            </div>
            <button className="bp" onClick={copy} style={{padding:"14px 16px",borderRadius:12,fontSize:13}}>{copied?"✓ Copied!":"Copy"}</button>
          </div>
          <div style={{display:"flex",gap:8}}>
            {[["📱","WhatsApp"],["📧","Email"],["🔗","Link"],["π","Pi Chat"]].map(([ic,lb],i)=>(
              <button key={i} className={i===3?"bpp":"bg"} style={{flex:1,padding:"10px 4px",borderRadius:10,fontSize:11,fontWeight:700,display:"flex",flexDirection:"column",alignItems:"center",gap:3}}>
                <span style={{fontSize:16,fontWeight:i===3?900:400}}>{ic}</span>{lb}
              </button>
            ))}
          </div>
        </div>
        {/* Reward Tiers */}
        <div className="glass u2" style={{borderRadius:16,padding:16,marginBottom:14}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.38)",fontWeight:700,letterSpacing:.8,marginBottom:12}}>REWARD TIERS</div>
          <div style={{display:"flex",gap:8}}>
            {tiers.map((t,i)=>(
              <div key={i} style={{flex:1,textAlign:"center",padding:"12px 8px",borderRadius:12,background:"rgba(255,255,255,.04)",border:"1px solid rgba(255,255,255,.08)"}}>
                <div style={{fontSize:26,marginBottom:6}}>{t.icon}</div>
                <div style={{fontSize:11,fontWeight:700,color:t.col,marginBottom:2}}>{t.reward}</div>
                <div style={{fontSize:10,color:"rgba(255,255,255,.38)"}}>{t.count}</div>
              </div>
            ))}
          </div>
        </div>
        {/* Friends List */}
        <div className="glass u3" style={{borderRadius:16,overflow:"hidden"}}>
          <div style={{padding:"12px 17px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
            <div style={{fontSize:14,fontWeight:700}}>Friends Referred ({friends.length})</div>
            <span className="badge b-gold">₹200 earned</span>
          </div>
          {friends.map((f,i)=>(
            <div key={i} style={{display:"flex",alignItems:"center",gap:12,padding:"12px 17px",borderBottom:i<friends.length-1?"1px solid rgba(255,255,255,.045)":"none"}}>
              <div style={{width:40,height:40,borderRadius:11,background:"rgba(139,92,246,.15)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:20}}>{f.icon}</div>
              <div style={{flex:1}}><div style={{fontSize:14,fontWeight:600}}>{f.name}</div><div style={{fontSize:12,color:"rgba(255,255,255,.38)",marginTop:1}}>{f.joined}</div></div>
              <span className={`badge ${f.done?"b-green":"b-gold"}`}>{f.done?`+₹${f.amt} ✓`:"Pending"}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ ORDER HISTORY ══════════════ */
function HistoryView({ onClose }) {
  const [filter,setFilter]=useState("all");
  const allOrders=[
    {id:"#QC2847",item:"Office Files",emoji:"📁",from:"Koramangala",to:"MG Road",time:"Today 9:45 AM",price:149,runner:"Rahul Kumar",rated:false,free:false,method:"UPI"},
    {id:"#QC2831",item:"Laptop Charger",emoji:"🔌",from:"HSR Layout",to:"Indiranagar",time:"Yesterday 2:30 PM",price:0,runner:"Priya Singh",rated:true,free:true,method:"FREE"},
    {id:"#QC2819",item:"Medicine",emoji:"💊",from:"Jayanagar",to:"Koramangala",time:"2 days ago",price:79,runner:"Ali Khan",rated:true,free:false,method:"Wallet"},
    {id:"#QC2801",item:"ID Card",emoji:"🪪",from:"BTM Layout",to:"Whitefield",time:"3 days ago",price:199,runner:"Deepa Nair",rated:true,free:false,method:"Pi (π)"},
    {id:"#QC2788",item:"Office Bag",emoji:"👜",from:"Koramangala",to:"Electronic City",time:"4 days ago",price:229,runner:"Rahul Kumar",rated:true,free:false,method:"UPI"},
    {id:"#QC2771",item:"House Keys",emoji:"🔑",from:"Indiranagar",to:"HSR Layout",time:"5 days ago",price:89,runner:"Priya Singh",rated:true,free:false,method:"Wallet"},
  ];
  const filtered=filter==="all"?allOrders:filter==="free"?allOrders.filter(o=>o.free):allOrders.filter(o=>!o.free);
  const totalSpent=allOrders.filter(o=>!o.free).reduce((s,o)=>s+o.price,0);
  return (
    <div style={{position:"fixed",inset:0,zIndex:250,background:"#060a18",maxWidth:480,margin:"0 auto",overflowY:"auto"}} className="fi">
      <div className="gdark" style={{padding:"15px 17px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:10}}>
        <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
        <div className="disp" style={{fontSize:18,fontWeight:800}}>Order History</div>
        <span className="badge b-cyan" style={{marginLeft:"auto"}}>{allOrders.length} orders</span>
      </div>
      <div style={{padding:"16px 16px 40px"}}>
        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr 1fr",gap:8,marginBottom:14}}>
          {[{l:"Total",v:allOrders.length,col:"#00d9ff"},{l:"Free",v:allOrders.filter(o=>o.free).length,col:"#f59e0b"},{l:"Spent",v:"₹"+totalSpent,col:"#10b981"},{l:"Pi Paid",v:"1",col:"#a78bfa"}].map((s,i)=>(
            <div key={i} className="glass" style={{borderRadius:12,padding:"12px 6px",textAlign:"center"}}>
              <div className="disp" style={{fontSize:i===2?14:18,fontWeight:800,color:s.col}}>{s.v}</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.38)",marginTop:2}}>{s.l}</div>
            </div>
          ))}
        </div>
        {/* Filter tabs */}
        <div style={{display:"flex",gap:8,marginBottom:14}}>
          {[["all","All"],["paid","Paid"],["free","Free 🎁"]].map(([f,lb])=>(
            <button key={f} onClick={()=>setFilter(f)} style={{padding:"8px 16px",borderRadius:20,fontSize:13,fontWeight:700,cursor:"pointer",background:filter===f?"linear-gradient(135deg,#00d9ff,#8b5cf6)":"rgba(255,255,255,.06)",color:filter===f?"#060a18":"rgba(255,255,255,.6)",border:filter===f?"none":"1px solid rgba(255,255,255,.12)"}}>
              {lb}
            </button>
          ))}
        </div>
        {/* Orders */}
        {filtered.map((o,i)=>(
          <div key={o.id} className="glass ch u0" style={{borderRadius:15,padding:"14px 15px",marginBottom:9,animationDelay:`${i*.05}s`}}>
            <div style={{display:"flex",alignItems:"center",gap:12}}>
              <div style={{width:46,height:46,borderRadius:13,background:"rgba(255,255,255,.06)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>{o.emoji}</div>
              <div style={{flex:1}}>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:3}}>
                  <span style={{fontSize:14,fontWeight:700}}>{o.item}</span>
                  <span style={{fontSize:11,color:"rgba(255,255,255,.3)"}}>{o.id}</span>
                </div>
                <div style={{fontSize:12,color:"rgba(255,255,255,.38)"}}>{o.from} → {o.to}</div>
                <div style={{fontSize:11,color:"rgba(255,255,255,.28)",marginTop:2}}>{o.time} · {o.runner} · <span style={{color:o.method.includes("Pi")?"#a78bfa":"rgba(255,255,255,.38)"}}>{o.method}</span></div>
              </div>
              <div style={{textAlign:"right"}}>
                {o.free?<span className="badge b-gold">🎁 FREE</span>:<div style={{fontSize:15,fontWeight:800,color:"#10b981"}}>₹{o.price}</div>}
                <span className="badge b-green" style={{marginTop:4,display:"inline-flex"}}>✓ Done</span>
              </div>
            </div>
            {!o.rated&&(
              <div style={{marginTop:11,paddingTop:11,borderTop:"1px solid rgba(255,255,255,.06)",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <div style={{fontSize:12,color:"rgba(255,255,255,.45)"}}>Rate this delivery</div>
                <button className="bpa" style={{padding:"6px 14px",borderRadius:9,fontSize:12}}>⭐ Rate Now</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ══════════════ NOTIFICATIONS ══════════════ */
function NotifPanel({ onClose }) {
  const initNotifs=[
    {id:1,icon:"🏍️",title:"Runner Assigned!",body:"Rahul Kumar is heading to pick up your Office Files.",time:"2 min ago",unread:true,col:"#10b981"},
    {id:2,icon:"🤖",title:"AI Reminder",body:"Office in 1 hr! You forgot your charger last Monday.",time:"45 min ago",unread:true,col:"#00d9ff"},
    {id:3,icon:"💰",title:"Wallet Credited ₹100",body:"Referral bonus added. Invite more friends!",time:"1 hr ago",unread:true,col:"#f59e0b"},
    {id:4,icon:"π",title:"Pi Payment Received",body:"₹200 credited via Pi Network transaction.",time:"2 hrs ago",unread:true,col:"#a78bfa"},
    {id:5,icon:"🪪",title:"KYC Approved!",body:"Your Aadhaar verification is complete. Account unlocked!",time:"Yesterday",unread:false,col:"#10b981"},
    {id:6,icon:"⭐",title:"Rate Your Delivery",body:"How was your delivery by Priya Singh?",time:"Yesterday",unread:false,col:"#f59e0b"},
    {id:7,icon:"🎉",title:"Gold Member!",body:"20 deliveries done. Gold status achieved! 🥇",time:"2 days ago",unread:false,col:"#f59e0b"},
  ];
  const [notifs,setNotifs]=useState(initNotifs);
  const markAll=()=>setNotifs(p=>p.map(n=>({...n,unread:false})));
  const unread=notifs.filter(n=>n.unread).length;
  return (
    <div style={{position:"fixed",inset:0,zIndex:250,background:"rgba(6,10,24,.93)",backdropFilter:"blur(16px)",maxWidth:480,margin:"0 auto"}} className="fi">
      <div style={{height:"100%",display:"flex",flexDirection:"column"}}>
        <div className="gdark" style={{padding:"15px 17px",display:"flex",alignItems:"center",gap:12,flexShrink:0}}>
          <button onClick={onClose} style={{width:34,height:34,borderRadius:10,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",cursor:"pointer",color:"rgba(255,255,255,.7)",fontSize:16}}>←</button>
          <div style={{flex:1}}><div className="disp" style={{fontSize:18,fontWeight:800}}>Notifications</div>{unread>0&&<div style={{fontSize:11,color:"rgba(255,255,255,.4)",marginTop:1}}>{unread} unread</div>}</div>
          {unread>0&&<button onClick={markAll} style={{background:"none",border:"none",color:"#00d9ff",cursor:"pointer",fontSize:12,fontWeight:700}}>Mark all read</button>}
        </div>
        <div style={{flex:1,overflowY:"auto",padding:"12px 15px"}}>
          {notifs.map(n=>(
            <div key={n.id} onClick={()=>setNotifs(p=>p.map(x=>x.id===n.id?{...x,unread:false}:x))} className="ch" style={{display:"flex",gap:12,padding:"13px 15px",borderRadius:14,marginBottom:8,background:n.unread?"rgba(0,217,255,.05)":"rgba(255,255,255,.03)",border:`1px solid ${n.unread?`${n.col}30`:"rgba(255,255,255,.06)"}`}}>
              <div style={{width:44,height:44,borderRadius:13,background:`${n.col}18`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:n.icon==="π"?22:22,fontWeight:n.icon==="π"?900:400,flexShrink:0,position:"relative",color:n.icon==="π"?"#a78bfa":"inherit"}}>
                {n.icon}{n.unread&&<div style={{position:"absolute",top:-3,right:-3,width:10,height:10,borderRadius:"50%",background:n.col,border:"2px solid #060a18"}}/>}
              </div>
              <div style={{flex:1}}>
                <div style={{fontSize:14,fontWeight:n.unread?700:500,marginBottom:3}}>{n.title}</div>
                <div style={{fontSize:13,color:"rgba(255,255,255,.5)",lineHeight:1.4}}>{n.body}</div>
                <div style={{fontSize:11,color:"rgba(255,255,255,.28)",marginTop:5}}>{n.time}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ══════════════ RATING MODAL ══════════════ */
function RatingModal({ order, onClose, onSubmit }) {
  const [stars,setStars]=useState(0); const [hover,setHover]=useState(0);
  const [tags,setTags]=useState([]); const [done,setDone]=useState(false);
  const TAGS=["Fast Delivery","Careful Handling","Friendly","Professional","On Time","Great Comms","Safe Packaging"];
  const submit=()=>{if(!stars)return;setDone(true);setTimeout(()=>onSubmit(stars),1800)};
  if(done) return (
    <div style={{position:"fixed",inset:0,zIndex:300,background:"rgba(6,10,24,.95)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",maxWidth:480,margin:"0 auto"}} className="fi">
      <div className="bi" style={{fontSize:80,marginBottom:16}}>🎉</div>
      <div className="disp" style={{fontSize:26,fontWeight:800,color:"#10b981"}}>Thank You!</div>
      <div style={{color:"rgba(255,255,255,.5)",fontSize:15,marginTop:10}}>You earned <strong style={{color:"#f59e0b"}}>+10 Reward Points!</strong></div>
      <div style={{marginTop:12,fontSize:30}}>{"★".repeat(stars)}{"☆".repeat(5-stars)}</div>
    </div>
  );
  return (
    <div style={{position:"fixed",inset:0,zIndex:300,background:"rgba(6,10,24,.9)",backdropFilter:"blur(12px)",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"flex-end",maxWidth:480,margin:"0 auto"}}>
      <div className="modal-in glass2" style={{width:"100%",borderRadius:"22px 22px 0 0",padding:26,paddingBottom:36}}>
        <div style={{textAlign:"center",marginBottom:20}}>
          <div style={{fontSize:44,marginBottom:10}}>{order?.emoji||"⭐"}</div>
          <div className="disp" style={{fontSize:22,fontWeight:800}}>Rate Your Delivery</div>
          <div style={{fontSize:14,color:"rgba(255,255,255,.45)",marginTop:5}}>{order?.item} · {order?.runner?.name||"Your Runner"}</div>
        </div>
        <div style={{display:"flex",justifyContent:"center",gap:10,marginBottom:20}}>
          {[1,2,3,4,5].map(s=>(
            <button key={s} style={{background:"none",border:"none",cursor:"pointer",transition:"transform .15s",padding:2}} onMouseEnter={()=>setHover(s)} onMouseLeave={()=>setHover(0)} onClick={()=>setStars(s)}>
              <span style={{fontSize:40,color:(hover||stars)>=s?"#f59e0b":"rgba(255,255,255,.15)",transition:"all .15s",filter:(hover||stars)>=s?"drop-shadow(0 0 8px rgba(245,158,11,.6))":"none"}}>★</span>
            </button>
          ))}
        </div>
        {stars>0&&<div style={{display:"flex",flexWrap:"wrap",gap:7,marginBottom:16,justifyContent:"center"}}>
          {TAGS.map(t=><button key={t} onClick={()=>setTags(p=>p.includes(t)?p.filter(x=>x!==t):[...p,t])} style={{padding:"7px 13px",borderRadius:20,fontSize:12,fontWeight:600,cursor:"pointer",transition:"all .2s",background:tags.includes(t)?"rgba(0,217,255,.18)":"rgba(255,255,255,.06)",border:`1px solid ${tags.includes(t)?"rgba(0,217,255,.4)":"rgba(255,255,255,.12)"}`,color:tags.includes(t)?"#00d9ff":"rgba(255,255,255,.65)"}}>{t}</button>)}
        </div>}
        <div style={{display:"flex",gap:10}}>
          <button className="bg" onClick={onClose} style={{flex:1,padding:13,borderRadius:12,fontSize:14,fontWeight:600}}>Skip</button>
          <button className="bp" onClick={submit} disabled={!stars} style={{flex:2,padding:13,borderRadius:12,fontSize:15}}>Submit +10 pts 🎁</button>
        </div>
      </div>
    </div>
  );
}

/* ══════════════ MAIN APP ══════════════ */
export default function QuickCarryAI() {
  const [authed,setAuthed]=useState(false);
  const [tab,setTab]=useState("home");
  const [location,setLocation]=useState({state:"Karnataka",city:"Bangalore"});
  const [kycDone,setKycDone]=useState(false);
  const [order,setOrder]=useState(null);
  const [reqItem,setReqItem]=useState({});
  const user={isFirst:true,points:460};

  /* Modal states */
  const [showPay,setShowPay]=useState(false);
  const [showAdmin,setShowAdmin]=useState(false);
  const [showChat,setShowChat]=useState(false);
  const [showKYC,setShowKYC]=useState(false);
  const [showLoc,setShowLoc]=useState(false);
  const [showWallet,setShowWallet]=useState(false);
  const [showSettings,setShowSettings]=useState(false);
  const [showReferral,setShowReferral]=useState(false);
  const [showHistory,setShowHistory]=useState(false);
  const [showNotif,setShowNotif]=useState(false);
  const [ratingOrder,setRatingOrder]=useState(null);

  const navItems=[
    {id:"home",icon:"🏠",label:"Home"},
    {id:"request",icon:"⚡",label:"Request"},
    {id:"track",icon:"📍",label:"Track"},
    {id:"profile",icon:"👤",label:"Profile"},
  ];
  const titles={home:"Good morning ☀️",request:"New Request",track:"Live Tracking",profile:"My Profile"};
  const subs={home:"Arjun Sharma",request:"AI-powered",track:"Real-time GPS",profile:"Account"};

  if(!authed) return <><style>{CSS}</style><AuthScreen onLogin={()=>setAuthed(true)}/></>;

  return (
    <>
      <style>{CSS}</style>
      <div className="app grid-bg" style={{minHeight:"100vh",display:"flex",flexDirection:"column",maxWidth:480,margin:"0 auto",position:"relative"}}>

        {/* ══ ALL MODALS ══ */}

        {/* Payment */}
        {showPay&&(
          <div style={{position:"fixed",inset:0,zIndex:200,background:"rgba(6,10,24,.97)",backdropFilter:"blur(24px)",overflowY:"auto",maxWidth:480,margin:"0 auto"}}>
            <div style={{padding:"22px 0 40px"}}>
              <PaymentView order={order} isFirstFree={user.isFirst} onSuccess={()=>{setShowPay(false);setTab("track")}} onClose={()=>setShowPay(false)}/>
            </div>
          </div>
        )}

        {/* Full-screen modals */}
        {showAdmin    && <AdminView    goBack={()=>setShowAdmin(false)}/>}
        {showChat     && <AIChatBot    onClose={()=>setShowChat(false)}/>}
        {showKYC      && <KYCModal     onClose={()=>setShowKYC(false)} onVerified={()=>setKycDone(true)}/>}
        {showWallet   && <WalletView   onClose={()=>setShowWallet(false)}/>}
        {showSettings && <SettingsView onClose={()=>setShowSettings(false)}/>}
        {showReferral && <ReferralView onClose={()=>setShowReferral(false)}/>}
        {showHistory  && <HistoryView  onClose={()=>setShowHistory(false)}/>}
        {showNotif    && <NotifPanel   onClose={()=>setShowNotif(false)}/>}
        {ratingOrder  && <RatingModal  order={ratingOrder} onClose={()=>setRatingOrder(null)} onSubmit={()=>setRatingOrder(null)}/>}

        {/* Location bottom sheet */}
        {showLoc&&(
          <div style={{position:"fixed",inset:0,zIndex:260,background:"rgba(6,10,24,.75)",backdropFilter:"blur(10px)",maxWidth:480,margin:"0 auto",display:"flex",flexDirection:"column",justifyContent:"flex-end"}} onClick={e=>{if(e.target===e.currentTarget)setShowLoc(false)}}>
            <LocationSelector current={location} onSave={loc=>{setLocation(loc);setShowLoc(false)}}/>
          </div>
        )}

        {/* ══ HEADER ══ */}
        <div className="gdark" style={{padding:"11px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",position:"sticky",top:0,zIndex:50}}>
          <div style={{display:"flex",alignItems:"center",gap:9}}>
            <Logo size={32}/>
            <div>
              <div className="disp" style={{fontSize:15,fontWeight:800,background:"linear-gradient(135deg,#00d9ff,#8b5cf6,#ec4899)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent",lineHeight:1.1}}>QuickCarry AI</div>
              <div style={{fontSize:10,color:"rgba(255,255,255,.32)",marginTop:1}}>v2.0 · {location.city}</div>
            </div>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:7}}>
            {/* City pill */}
            <div onClick={()=>setShowLoc(true)} style={{padding:"4px 10px",borderRadius:20,background:"rgba(16,185,129,.1)",border:"1px solid rgba(16,185,129,.25)",fontSize:11,fontWeight:700,color:"#10b981",display:"flex",alignItems:"center",gap:5,cursor:"pointer"}}>
              <Dot pulse/>{location.city}
            </div>
            {/* Bell */}
            <div style={{position:"relative",cursor:"pointer"}} onClick={()=>setShowNotif(true)}>
              <div style={{width:32,height:32,borderRadius:9,background:"rgba(255,255,255,.07)",border:"1px solid rgba(255,255,255,.12)",display:"flex",alignItems:"center",justifyContent:"center",fontSize:15}}>🔔</div>
              <div style={{position:"absolute",top:-4,right:-4,width:15,height:15,borderRadius:"50%",background:"#ef4444",fontSize:9,fontWeight:800,color:"#fff",display:"flex",alignItems:"center",justifyContent:"center"}}>4</div>
            </div>
            {/* AI Chat logo button */}
            <button onClick={()=>setShowChat(true)} style={{width:32,height:32,borderRadius:9,background:"linear-gradient(135deg,rgba(0,217,255,.18),rgba(139,92,246,.18))",border:"1px solid rgba(0,217,255,.3)",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center"}}>
              <Logo size={20}/>
            </button>
          </div>
        </div>

        {/* ══ PAGE TITLE ══ */}
        <div style={{padding:"12px 17px 8px"}}>
          <div style={{fontSize:11,color:"rgba(255,255,255,.38)",marginBottom:2}}>{titles[tab]}</div>
          <h1 className="disp" style={{fontSize:24,fontWeight:800,margin:0,lineHeight:1.15,background:"linear-gradient(135deg,#fff,rgba(255,255,255,.65))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>{subs[tab]}</h1>
        </div>

        {/* ══ CONTENT ══ */}
        <div style={{flex:1,overflowY:"auto",paddingBottom:82}}>
          {tab==="home"&&(
            <DashboardView
              onRequest={(item,emoji,cat)=>{setReqItem({item,emoji,cat});setTab("request")}}
              goTrack={()=>setTab("track")}
              openChat={()=>setShowChat(true)}
              location={location}
              openLocation={()=>setShowLoc(true)}
              user={user}
            />
          )}
          {tab==="request"&&(
            <RequestView
              initItem={reqItem.item}
              initEmoji={reqItem.emoji}
              initCat={reqItem.cat}
              location={location}
              onOrderPlaced={o=>{setOrder(o);setShowPay(true)}}
            />
          )}
          {tab==="track"&&<TrackingView order={order}/>}
          {tab==="profile"&&(
            <ProfileView
              onLogout={()=>setAuthed(false)}
              goAdmin={()=>setShowAdmin(true)}
              openKYC={()=>setShowKYC(true)}
              kycDone={kycDone}
              openWallet={()=>setShowWallet(true)}
              openSettings={()=>setShowSettings(true)}
              openReferral={()=>setShowReferral(true)}
              openHistory={()=>setShowHistory(true)}
              user={user}
            />
          )}
        </div>

        {/* ══ BOTTOM NAV ══ */}
        <div className="gdark" style={{position:"fixed",bottom:0,left:"50%",transform:"translateX(-50%)",width:"100%",maxWidth:480,zIndex:50,borderTop:"1px solid rgba(255,255,255,.07)",padding:"3px 0 9px"}}>
          <div style={{display:"flex"}}>
            {navItems.map(n=>(
              <button key={n.id} onClick={()=>setTab(n.id)} className={`tb ${tab===n.id?"on":"off"}`}>
                <span style={{fontSize:21,transition:"transform .2s",transform:tab===n.id?"scale(1.18)":"scale(1)"}}>{n.icon}</span>
                <span style={{fontSize:10,fontWeight:tab===n.id?800:400}}>{n.label}</span>
                {tab===n.id&&<div style={{position:"absolute",bottom:0,width:24,height:3,borderRadius:2,background:"linear-gradient(90deg,#00d9ff,#8b5cf6,#ec4899)"}}/>}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

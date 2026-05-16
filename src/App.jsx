import { useState, useEffect, useRef } from "react";
import {
  signInWithPopup, signOut, onAuthStateChanged
} from "firebase/auth";
import {
  doc, getDoc, setDoc, collection,
  addDoc, query, orderBy, limit, getDocs, serverTimestamp
} from "firebase/firestore";
import { auth, db, provider } from "./firebase.js";

// ─── PALETTE ────────────────────────────────────────────────────────────────
const C = {
  bg:"#0D0818", surface:"#160F28", surface2:"#1E1538", surface3:"#261D48",
  accent:"#F59820", accentHover:"#D47810",
  mauve:"#9B5DE5", mauveDim:"#6B3DAA", mauveGlow:"rgba(155,93,229,0.15)",
  text:"#EDE6FF", textMuted:"#9080B8", textFaint:"#4A3870",
  border:"rgba(155,93,229,0.2)", borderAcc:"rgba(245,152,32,0.3)",
  danger:"#E05050", success:"#50C878",
};

// ─── DATA ────────────────────────────────────────────────────────────────────
const IMAGE_MODELS = ["Midjourney V7","FLUX 1.1 Pro","FLUX 2 Pro Ultra","GPT Image 1.5 (OpenAI)","Nano Banana 2 – Gemini 3 Pro","Imagen 4 Ultra (Google)","Ideogram 3.0","Adobe Firefly Image 3","Stable Diffusion 4","Recraft V3","Reve Image","Luma Photon"];
const VIDEO_MODELS = ["Google Veo 3.1","Kling 3.0 Omni","Runway Gen-4.5","Seedance 2.0","Pika 2.2","Luma Ray3.14","Hailuo MiniMax","Sora 2 (OpenAI)","Midjourney Video V1","LTX 2.0 (Open Source)","Wan 2.6 (Open Source)"];
const SHOT_TYPES  = ["Extreme Wide Shot","Wide Shot","Medium Wide Shot","Medium Shot","Medium Close-Up","Close-Up","Extreme Close-Up","Over the Shoulder","Point of View (POV)","Two-Shot","Insert / Detail Shot","Establishing Shot"];
const CAM_ANGLES  = ["Eye Level","Slightly Low Angle","Low Angle (Powerful)","Worm's Eye View","Slightly High Angle","High Angle","Bird's Eye / Top-Down","Dutch Angle (Tilted)","Aerial / Drone View","Overhead Flat Lay"];
const IMG_LENSES  = ["14mm Ultra Wide","24mm Wide Angle","35mm Street","50mm Standard","85mm Portrait f/1.4","105mm Macro","135mm Telephoto","200mm Zoom","300mm Long Telephoto","Fish-Eye","Tilt-Shift","Anamorphic","Medium Format"];
const IMG_CAMERAS = ["Canon EOS R5","Sony A7 IV","Nikon Z9","Leica Q3","Hasselblad X2D","Phase One XF IQ4","Fujifilm GFX 100S","Sony FX3 Cinema","ARRI Alexa 35","RED V-Raptor 8K","Film: Kodak Portra 400","Film: Fuji Pro 400H","Film: Kodak Tri-X B&W","iPhone 16 Pro"];
const VID_CAMERAS = ["ARRI Alexa 35","RED MONSTRO 8K","Sony Venice 2","Sony FX9","Canon C70","Blackmagic URSA Mini 12K","DJI Ronin 4D","GoPro Hero 12","DJI Mini 4 Pro Drone","iPhone 16 Pro Cinematic"];
const CAM_MOVES   = ["Static / Locked Off","Dolly In – Push In","Dolly Out – Pull Back","Smooth Pan Left","Smooth Pan Right","Tilt Up – Rising Reveal","Tilt Down – Descending","Tracking – Follow Subject","Orbit / Arc 360°","Handheld Cinéma Vérité","Aerial Tracking","Crane / Jib Rise","Crane / Jib Drop","Slow Zoom In (Creep)","Whip Pan","Steadicam Glide","Dutch Roll","Rack Focus / Parallax"];
const IMG_LIGHTS  = ["Golden Hour – Warm Backlight","Magic Hour – Sunset Glow","Blue Hour – Post-Sunset","Natural Overcast","Direct Sunlight (Hard)","Studio Softbox – Clamshell","Studio Rembrandt 45°","Dramatic One-Source Side","Backlit / Rim Light","Practical Lighting (Lamp)","Neon Glow – Urban Night","Low-Key Deep Shadows","High-Key Bright","Dappled – Through Leaves","Strobe / Flash Frozen"];
const VID_LIGHTS  = ["Golden Hour","Magic Hour Sunset","Blue Hour Twilight","Natural Outdoor Daylight","Overcast Soft Light","Studio Interview 3-Point","Low-Key Dramatic Noir","Neon City Night","Practical Ambient Lamps","Backlit Silhouette","Firelight / Candlelight","Fluorescent Cold Interior"];
const MOODS       = ["Dramatic & Intense","Serene & Peaceful","Mysterious & Dark","Vibrant & Energetic","Melancholic & Nostalgic","Luxurious & Refined","Raw & Gritty","Ethereal & Dreamlike","Joyful & Playful","Tense & Suspenseful","Intimate & Emotional","Epic & Cinematic","Romantic & Soft","Cold & Detached"];
const IMG_STYLES  = ["Hyperrealistic Photography","Cinematic Still Frame","Editorial / Fashion","Concept Art","Dark Fantasy Illustration","Digital Painting","3D CGI Render","Studio Product Photography","Street Photography","Documentary / Journalistic","Minimalist","Surrealist","Oil Painting","Watercolor / Gouache","Neon Noir / Cyberpunk","Vintage Film Analog","Architectural Visualization","Brand Identity Visual"];
const VID_STYLES  = ["Cinematic Narrative Film","Commercial / Brand Ad","Documentary","Music Video","Fashion Film","Product Demo","Short Film","Social Media Reel","Corporate / Business","Action Sequence","Nature / Wildlife","Animation-Style Realism"];
const COLOR_GRADES= ["Natural / True Color","Warm Cinematic Golden","Cool Blue-Teal Thriller","Orange & Teal Hollywood","Desaturated Muted Film","High Contrast B&W","Bleach Bypass Washed","Neon / Cyberpunk Vivid","Vintage Faded Analog","Clean & Punchy Commercial","Moody Lifted Shadows"];
const ENVIRONMENTS= ["Urban Street / City","Luxury Interior","Natural Landscape","Desert / Arid","Forest / Jungle","Ocean / Beach","Mountain / Alpine","Industrial / Warehouse","Studio Clean BG","Historic Architecture","Underground / Cave","Airport / Transit","Restaurant / Café","Office / Corporate","Night Club / Event"];
const TIMES       = ["Sunrise – First Light","Golden Hour Morning","Midday Harsh Sun","Early Afternoon Warm","Magic Hour Pre-Sunset","Sunset","Blue Hour Twilight","Night Artificial Light","Night Moonlit","Overcast Any Time"];
const WEATHER     = ["Clear Sunny","Partly Cloudy","Overcast Grey","Light Rain / Wet Streets","Heavy Storm","Fog / Low Mist","Dense Fog","Snow / Winter","Sandstorm / Dust","Heat Haze","Golden Atmospheric Haze"];
const DOF         = ["Extreme Bokeh f/1.0–1.2","Shallow f/1.4–1.8","Portrait f/2.0–2.8","Medium f/4–5.6","Landscape f/8–11","Deep f/16–22 Max Sharp"];
const IMG_RATIOS  = ["1:1 Square","4:5 Instagram Portrait","2:3 Portrait","3:2 Landscape","16:9 Widescreen","9:16 Vertical Story","21:9 Ultra-Wide Cinema","5:4 Medium Format"];
const VID_RATIOS  = ["16:9 Cinema Standard","9:16 Vertical Reel","1:1 Square","2.39:1 Anamorphic","4:3 Classic","2.35:1 Scope"];
const VID_DURS    = ["3–5 seconds","5–8 seconds","8–12 seconds","12–16 seconds","20+ seconds Multi-shot"];
const VID_AUDIO   = ["Silent / No Audio","Ambient Sound Only","Music Score","Dialogue & Sync Sound","Sound Effects Mix","Full Mix SFX + Music"];
const QTAGS_IMG   = ["8K Resolution","Ultra-Detailed","Photorealistic","Award-Winning","Tack Sharp","Professional Grade","HDR","Film Grain","--v 6.1","--style raw","--q 2"];
const QTAGS_VID   = ["4K Resolution","60fps Smooth","Cinematic Grade","Film Grain","Anamorphic Flares","Zero Artifacts","Stable Camera","HDR","Slow Motion 240fps","Native Audio Sync"];

// ─── SYSTEM PROMPT ───────────────────────────────────────────────────────────
const buildSystem = (type, cfg) => {
  const shared = `\n\nOutput ONLY these four sections, no preamble. Match the user's input language (Arabic or English).`;
  if (type === "image") return `You are an elite AI image prompt engineer for ${cfg.model}. Transform any description into a structured masterpiece:

## MAIN PROMPT
[70-130 words: style, mood, lighting, shot, angle, lens, DOF, color grade, environment, time, weather — woven naturally]

## CREATIVE DIRECTION
[3-4 sentences of art direction: atmosphere, texture, focal point, what makes it unforgettable]

## NEGATIVE PROMPT
[Comma-separated list of what to avoid: artifacts, conflicts, quality issues]

## CAMERA SETTINGS
- Camera: ${cfg.camera}
- Lens: ${cfg.lens}
- Shot Type: ${cfg.shot}
- Camera Angle: ${cfg.angle}
- Depth of Field: ${cfg.dof}
- Color Grade: ${cfg.colorGrade}
- Aspect Ratio: ${cfg.ratio}
- Lighting: ${cfg.lighting}
- Environment: ${cfg.env} | Time: ${cfg.time} | Weather: ${cfg.weather}
- Quality Tags: ${cfg.quality || "8K, ultra-detailed, photorealistic"}
- Style: ${cfg.style} | Mood: ${cfg.mood}` + shared;

  return `You are an elite AI video prompt engineer for ${cfg.model}. Transform any description into a structured cinematic brief:

## MAIN PROMPT
[80-150 words: subject, action, camera movement, pacing, timing — written as a cinematographer briefing a VFX team]

## CREATIVE DIRECTION
[3-4 sentences: atmosphere, color temperature, pacing intent, visual references in words]

## NEGATIVE PROMPT
[Comma-separated: jitter, artifacts, unnatural motion, quality issues to avoid]

## CAMERA SETTINGS
- Camera: ${cfg.camera}
- Camera Movement: ${cfg.movement}
- Shot Type: ${cfg.shot}
- Lighting: ${cfg.lighting}
- Color Grade: ${cfg.colorGrade}
- Aspect Ratio: ${cfg.ratio}
- Duration: ${cfg.duration}
- Audio: ${cfg.audio}
- Environment: ${cfg.env} | Time: ${cfg.time} | Weather: ${cfg.weather}
- Style: ${cfg.style} | Mood: ${cfg.mood}` + shared;
};

const parseOutput = (raw) => {
  const s = {};
  const rx = /## (MAIN PROMPT|CREATIVE DIRECTION|NEGATIVE PROMPT|CAMERA SETTINGS)\n([\s\S]*?)(?=## |$)/g;
  let m;
  while ((m = rx.exec(raw)) !== null) s[m[1].trim()] = m[2].trim();
  return s;
};

// ─── REUSABLE SELECT ─────────────────────────────────────────────────────────
const Sel = ({ label, options, value, onChange }) => (
  <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
    <label style={{ fontSize:10, fontWeight:700, color:C.accent, letterSpacing:"0.12em", textTransform:"uppercase" }}>{label}</label>
    <select value={value} onChange={e=>onChange(e.target.value)} style={{
      background:C.surface3, color:C.text, border:`1px solid ${C.border}`,
      borderRadius:8, padding:"7px 28px 7px 10px", fontSize:12, cursor:"pointer",
      outline:"none", fontFamily:"inherit", appearance:"none",
      backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6'%3E%3Cpath d='M0 0l5 6 5-6z' fill='%239B5DE5'/%3E%3C/svg%3E")`,
      backgroundRepeat:"no-repeat", backgroundPosition:"calc(100% - 10px) center",
    }}>
      {options.map(o=><option key={o} value={o}>{o}</option>)}
    </select>
  </div>
);

// ─── LOGIN SCREEN ─────────────────────────────────────────────────────────────
const LoginScreen = ({ onLogin, loading }) => (
  <div style={{ minHeight:"100vh", background:C.bg, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:24 }}>
    <div style={{ width:56, height:56, borderRadius:14, background:`linear-gradient(135deg,${C.mauve},${C.accent})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:28, marginBottom:20 }}>✦</div>
    <h1 style={{ fontFamily:"'DM Sans',sans-serif", color:C.text, fontSize:28, fontWeight:700, marginBottom:6, letterSpacing:"-0.02em" }}>PromptForge</h1>
    <p style={{ color:C.textMuted, fontSize:14, marginBottom:40, textAlign:"center" }}>AI Prompt Engineering Suite<br/>منشئ البرومبت الاحترافي</p>
    <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:16, padding:32, width:"100%", maxWidth:380, textAlign:"center" }}>
      <p style={{ color:C.textMuted, fontSize:13, marginBottom:24, lineHeight:1.6 }}>
        سجّل دخولك عشان يتحفظ هيستوريك<br/>على كل أجهزتك مجاناً 🎉
      </p>
      <button onClick={onLogin} disabled={loading} style={{
        width:"100%", padding:"13px 20px", borderRadius:10, fontSize:14, fontWeight:700,
        cursor: loading ? "not-allowed" : "pointer",
        background:`linear-gradient(135deg,${C.mauve},${C.accent})`,
        color:"#fff", border:"none", display:"flex", alignItems:"center", justifyContent:"center", gap:10,
        opacity: loading ? 0.7 : 1
      }}>
        {loading ? "جاري التسجيل..." : <>
          <svg width="20" height="20" viewBox="0 0 24 24"><path fill="white" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="white" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="white" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="white" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
          دخول بحساب Google
        </>}
      </button>
      <p style={{ color:C.textFaint, fontSize:11, marginTop:16 }}>مجاني 100% • بدون إعلانات • هيستوري خاص لكل شخص</p>
    </div>
    <p style={{ color:C.textFaint, fontSize:11, marginTop:24 }}>تم الإنشاء بواسطة <span style={{ color:C.mauve }}>حمدي وهدان</span> · β Beta</p>
  </div>
);

// ─── API KEY SETUP SCREEN ─────────────────────────────────────────────────────
const ApiKeyScreen = ({ user, onSave }) => {
  const [key, setKey] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    if (!key.startsWith("sk-ant-")) return alert("الـ API Key لازم يبدأ بـ sk-ant-");
    setSaving(true);
    await setDoc(doc(db, "users", user.uid), { apiKey: key, email: user.email, name: user.displayName }, { merge: true });
    onSave(key);
    setSaving(false);
  };
  return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center", padding:24 }}>
      <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:16, padding:32, width:"100%", maxWidth:480 }}>
        <div style={{ fontSize:11, fontWeight:700, color:C.mauve, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:8 }}>خطوة أخيرة</div>
        <h2 style={{ color:C.text, fontSize:20, fontWeight:700, marginBottom:12 }}>أدخل Anthropic API Key بتاعك</h2>
        <p style={{ color:C.textMuted, fontSize:13, lineHeight:1.7, marginBottom:24 }}>
          محتاج API Key من Anthropic عشان تشتغل الأداة.<br/>
          روح على <a href="https://console.anthropic.com/keys" target="_blank" rel="noreferrer" style={{ color:C.accent }}>console.anthropic.com/keys</a> وعمل key جديد مجاناً.<br/>
          الـ Key بيتحفظ في حسابك أنت بس، مش هيظهر لأي حد تاني.
        </p>
        <input value={key} onChange={e=>setKey(e.target.value)} placeholder="sk-ant-api03-xxxxxxxx..."
          style={{ width:"100%", padding:"12px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:10, color:C.text, fontSize:13, outline:"none", fontFamily:"monospace", marginBottom:16 }}
        />
        <button onClick={save} disabled={saving || !key} style={{
          width:"100%", padding:"12px", borderRadius:10, fontSize:14, fontWeight:700, cursor:"pointer",
          background:`linear-gradient(135deg,${C.mauve},${C.accent})`, color:"#fff", border:"none",
          opacity: saving || !key ? 0.6 : 1
        }}>{saving ? "جاري الحفظ..." : "حفظ والمتابعة ✦"}</button>
      </div>
    </div>
  );
};

// ─── SECTION OUTPUT CARD ─────────────────────────────────────────────────────
const SectionCard = ({ title, content, icon, onCopy, copied }) => (
  <div style={{ background:C.surface2, border:`1px solid ${C.border}`, borderRadius:12, overflow:"hidden", marginBottom:10 }}>
    <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", padding:"9px 14px", background:C.surface3, borderBottom:`1px solid ${C.border}` }}>
      <span style={{ fontSize:10, fontWeight:700, color:C.accent, letterSpacing:"0.1em", textTransform:"uppercase" }}>{icon} {title}</span>
      <button onClick={onCopy} style={{ padding:"3px 12px", borderRadius:6, fontSize:11, fontWeight:600, cursor:"pointer", background: copied ? "rgba(80,200,120,0.15)" : "rgba(245,152,32,0.1)", color: copied ? C.success : C.accent, border:`1px solid ${copied ? C.success : C.borderAcc}`, transition:"all 0.2s" }}>
        {copied ? "✓ تم" : "نسخ"}
      </button>
    </div>
    <div style={{ padding:"14px", fontSize:13, lineHeight:1.8, color:C.text, whiteSpace:"pre-wrap", fontFamily: title === "CAMERA SETTINGS" ? "'DM Mono',monospace" : "inherit" }}>{content}</div>
  </div>
);

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [user,      setUser]      = useState(null);
  const [apiKey,    setApiKey]    = useState("");
  const [authLoad,  setAuthLoad]  = useState(true);
  const [loginLoad, setLoginLoad] = useState(false);

  // App state
  const [tab,      setTab]      = useState("image");
  const [input,    setInput]    = useState("");
  const [loading,  setLoading]  = useState(false);
  const [sections, setSections] = useState(null);
  const [rawOut,   setRawOut]   = useState("");
  const [error,    setError]    = useState("");
  const [copied,   setCopied]   = useState("");
  const [history,  setHistory]  = useState([]);
  const [showHist, setShowHist] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const outputRef = useRef(null);

  // Image settings
  const [iModel,setIModel]=useState(IMAGE_MODELS[0]);
  const [iStyle,setIStyle]=useState(IMG_STYLES[0]);
  const [iMood,setIMood]=useState(MOODS[0]);
  const [iLight,setILight]=useState(IMG_LIGHTS[0]);
  const [iShot,setIShot]=useState(SHOT_TYPES[0]);
  const [iAngle,setIAngle]=useState(CAM_ANGLES[0]);
  const [iLens,setILens]=useState(IMG_LENSES[4]);
  const [iCamera,setICamera]=useState(IMG_CAMERAS[0]);
  const [iDof,setIDof]=useState(DOF[1]);
  const [iGrade,setIGrade]=useState(COLOR_GRADES[0]);
  const [iEnv,setIEnv]=useState(ENVIRONMENTS[0]);
  const [iTime,setITime]=useState(TIMES[0]);
  const [iWeather,setIWeather]=useState(WEATHER[0]);
  const [iRatio,setIRatio]=useState(IMG_RATIOS[4]);
  const [iQTags,setIQTags]=useState([]);

  // Video settings
  const [vModel,setVModel]=useState(VIDEO_MODELS[0]);
  const [vStyle,setVStyle]=useState(VID_STYLES[0]);
  const [vMood,setVMood]=useState(MOODS[11]);
  const [vLight,setVLight]=useState(VID_LIGHTS[0]);
  const [vShot,setVShot]=useState(SHOT_TYPES[0]);
  const [vMove,setVMove]=useState(CAM_MOVES[0]);
  const [vCamera,setVCamera]=useState(VID_CAMERAS[0]);
  const [vGrade,setVGrade]=useState(COLOR_GRADES[0]);
  const [vEnv,setVEnv]=useState(ENVIRONMENTS[0]);
  const [vTime,setVTime]=useState(TIMES[0]);
  const [vWeather,setVWeather]=useState(WEATHER[0]);
  const [vRatio,setVRatio]=useState(VID_RATIOS[0]);
  const [vDur,setVDur]=useState(VID_DURS[1]);
  const [vAudio,setVAudio]=useState(VID_AUDIO[0]);
  const [vQTags,setVQTags]=useState([]);

  // ── Auth listener ──
  useEffect(() => {
    return onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const snap = await getDoc(doc(db, "users", u.uid));
        if (snap.exists()) setApiKey(snap.data().apiKey || "");
        loadHistory(u.uid);
      }
      setAuthLoad(false);
    });
  }, []);

  const login = async () => {
    setLoginLoad(true);
    try { await signInWithPopup(auth, provider); }
    catch (e) { console.error(e); }
    setLoginLoad(false);
  };

  // ── History ──
  const loadHistory = async (uid) => {
    const q = query(collection(db, "users", uid, "history"), orderBy("createdAt","desc"), limit(30));
    const snap = await getDocs(q);
    setHistory(snap.docs.map(d => ({ id:d.id, ...d.data() })));
  };

  const saveToHistory = async (entry) => {
    if (!user) return;
    await addDoc(collection(db, "users", user.uid, "history"), {
      ...entry, createdAt: serverTimestamp()
    });
    loadHistory(user.uid);
  };

  // ── Build config ──
  const getCfg = () => tab === "image"
    ? { model:iModel,style:iStyle,mood:iMood,lighting:iLight,shot:iShot,angle:iAngle,lens:iLens,camera:iCamera,dof:iDof,colorGrade:iGrade,env:iEnv,time:iTime,weather:iWeather,ratio:iRatio,quality:iQTags.join(", ") }
    : { model:vModel,style:vStyle,mood:vMood,lighting:vLight,shot:vShot,movement:vMove,camera:vCamera,colorGrade:vGrade,env:vEnv,time:vTime,weather:vWeather,ratio:vRatio,duration:vDur,audio:vAudio,quality:vQTags.join(", ") };

  // ── Generate ──
  const generate = async () => {
    if (!input.trim() || loading) return;
    setLoading(true); setError(""); setSections(null); setRawOut("");
    const cfg = getCfg();
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method:"POST",
        headers:{ "Content-Type":"application/json", "x-api-key": apiKey, "anthropic-version":"2023-06-01" },
        body: JSON.stringify({
          model:"claude-sonnet-4-20250514", max_tokens:1000,
          system: buildSystem(tab, cfg),
          messages:[{ role:"user", content:`Generate a professional ${tab} prompt for: "${input}"` }]
        })
      });
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);
      const raw = data.content?.[0]?.text || "";
      setRawOut(raw);
      setSections(parseOutput(raw));
      await saveToHistory({ type:tab, model:cfg.model, input, raw });
      setTimeout(()=>outputRef.current?.scrollIntoView({behavior:"smooth"}), 100);
    } catch(e) {
      setError(e.message.includes("401") ? "API Key غلط — روح Settings وصحّحه" : "حدث خطأ، تحقق من الاتصال وأعد المحاولة.");
    }
    setLoading(false);
  };

  const copyText = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(()=>setCopied(""), 2200);
  };

  const toggleQ = (tag, type) => {
    if (type==="image") setIQTags(p=>p.includes(tag)?p.filter(t=>t!==tag):[...p,tag]);
    else                setVQTags(p=>p.includes(tag)?p.filter(t=>t!==tag):[...p,tag]);
  };

  // ── Loading / Login / API Key screens ──
  if (authLoad) return (
    <div style={{ minHeight:"100vh", background:C.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
      <div style={{ color:C.mauve, fontSize:32, animation:"spin 1.5s linear infinite" }}>◌</div>
    </div>
  );
  if (!user) return <LoginScreen onLogin={login} loading={loginLoad} />;
  if (!apiKey) return <ApiKeyScreen user={user} onSave={setApiKey} />;

  const isImg = tab === "image";
  const qtags = isImg ? QTAGS_IMG : QTAGS_VID;

  return (
    <div style={{ minHeight:"100vh", background:C.bg, color:C.text, fontFamily:"'DM Sans','Segoe UI',sans-serif", display:"flex", flexDirection:"column" }}>

      {/* ── HEADER ── */}
      <div style={{ background:C.surface, borderBottom:`1px solid ${C.border}`, padding:"12px 24px", display:"flex", alignItems:"center", gap:12, position:"sticky", top:0, zIndex:100 }}>
        <div style={{ width:34, height:34, borderRadius:9, background:`linear-gradient(135deg,${C.mauve},${C.accent})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>✦</div>
        <div>
          <div style={{ fontWeight:700, fontSize:16, letterSpacing:"-0.02em" }}>PromptForge</div>
          <div style={{ fontSize:9, color:C.textFaint, letterSpacing:"0.1em" }}>AI PROMPT ENGINEERING SUITE</div>
        </div>
        <div style={{ marginLeft:"auto", display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
          {["image","video"].map(t=>(
            <button key={t} onClick={()=>{setTab(t);setSections(null);setRawOut("");setError("");}} style={{
              padding:"6px 14px", borderRadius:8, fontSize:12, fontWeight:700, cursor:"pointer",
              background: tab===t ? `linear-gradient(135deg,${C.mauve},${C.mauveDim})` : "transparent",
              color: tab===t ? "#fff" : C.textMuted, border: tab===t ? "none" : `1px solid ${C.border}`,
            }}>{t==="image"?"🖼 صور":"🎬 فيديو"}</button>
          ))}
          <button onClick={()=>setShowHist(!showHist)} style={{ padding:"6px 12px", borderRadius:8, fontSize:12, cursor:"pointer", background: showHist?C.mauveGlow:"transparent", color:C.textMuted, border:`1px solid ${C.border}` }}>
            🕐 {history.length}
          </button>
          <button onClick={()=>setShowSettings(true)} style={{ padding:"6px 12px", borderRadius:8, fontSize:12, cursor:"pointer", background:"transparent", color:C.textMuted, border:`1px solid ${C.border}` }}>⚙</button>
          <div style={{ display:"flex", alignItems:"center", gap:8 }}>
            {user.photoURL && <img src={user.photoURL} alt="" style={{ width:30, height:30, borderRadius:"50%", border:`2px solid ${C.mauve}` }} />}
            <button onClick={()=>signOut(auth)} style={{ padding:"6px 10px", borderRadius:8, fontSize:11, cursor:"pointer", background:"transparent", color:C.textFaint, border:`1px solid ${C.border}` }}>خروج</button>
          </div>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns: showHist ? "1fr 280px" : "1fr", flex:1 }}>

        {/* ── MAIN PANEL ── */}
        <div style={{ padding:"20px 24px", maxWidth:940 }}>

          {/* Textarea */}
          <div style={{ marginBottom:16 }}>
            <label style={{ display:"block", fontSize:10, fontWeight:700, color:C.mauve, letterSpacing:"0.14em", textTransform:"uppercase", marginBottom:8 }}>
              {isImg ? "وصف الصورة / Scene Description" : "وصف الفيديو / Video Scene"}
            </label>
            <textarea value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.ctrlKey&&e.key==="Enter"&&generate()}
              rows={3} placeholder={isImg
                ? "مثال: رجل يمشي تحت المطر في شوارع طوكيو ليلاً..."
                : "مثال: سيارة كلاسيكية على طريق جبلي ملتوي عند الغسق..."}
              style={{ width:"100%", padding:"12px 14px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:10, color:C.text, fontSize:14, resize:"vertical", outline:"none", boxSizing:"border-box", lineHeight:1.6, fontFamily:"inherit" }}
            />
          </div>

          {/* Settings Grid */}
          <div style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:12, padding:18, marginBottom:16 }}>
            <div style={{ fontSize:10, fontWeight:700, color:C.mauve, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:14 }}>⚙ إعدادات احترافية</div>
            <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))", gap:10 }}>
              <Sel label="الموديل / Model" options={isImg?IMAGE_MODELS:VIDEO_MODELS} value={isImg?iModel:vModel} onChange={isImg?setIModel:setVModel}/>
              <Sel label="الأسلوب / Style" options={isImg?IMG_STYLES:VID_STYLES} value={isImg?iStyle:vStyle} onChange={isImg?setIStyle:setVStyle}/>
              <Sel label="المزاج / Mood" options={MOODS} value={isImg?iMood:vMood} onChange={isImg?setIMood:setVMood}/>
              <Sel label="الإضاءة / Lighting" options={isImg?IMG_LIGHTS:VID_LIGHTS} value={isImg?iLight:vLight} onChange={isImg?setILight:setVLight}/>
              <Sel label="نوع اللقطة / Shot" options={SHOT_TYPES} value={isImg?iShot:vShot} onChange={isImg?setIShot:setVShot}/>
              {isImg
                ? <Sel label="زاوية الكاميرا / Angle" options={CAM_ANGLES} value={iAngle} onChange={setIAngle}/>
                : <Sel label="حركة الكاميرا / Movement" options={CAM_MOVES} value={vMove} onChange={setVMove}/>}
              {isImg
                ? <Sel label="الكاميرا / Camera" options={IMG_CAMERAS} value={iCamera} onChange={setICamera}/>
                : <Sel label="الكاميرا / Camera" options={VID_CAMERAS} value={vCamera} onChange={setVCamera}/>}
              {isImg
                ? <Sel label="العدسة / Lens" options={IMG_LENSES} value={iLens} onChange={setILens}/>
                : <Sel label="الصوت / Audio" options={VID_AUDIO} value={vAudio} onChange={setVAudio}/>}
              {isImg
                ? <Sel label="عمق المجال / DOF" options={DOF} value={iDof} onChange={setIDof}/>
                : <Sel label="المدة / Duration" options={VID_DURS} value={vDur} onChange={setVDur}/>}
              <Sel label="تصحيح الألوان / Grade" options={COLOR_GRADES} value={isImg?iGrade:vGrade} onChange={isImg?setIGrade:setVGrade}/>
              <Sel label="البيئة / Environment" options={ENVIRONMENTS} value={isImg?iEnv:vEnv} onChange={isImg?setIEnv:setVEnv}/>
              <Sel label="وقت اليوم / Time" options={TIMES} value={isImg?iTime:vTime} onChange={isImg?setITime:setVTime}/>
              <Sel label="الطقس / Weather" options={WEATHER} value={isImg?iWeather:vWeather} onChange={isImg?setIWeather:setVWeather}/>
              <Sel label="النسبة / Ratio" options={isImg?IMG_RATIOS:VID_RATIOS} value={isImg?iRatio:vRatio} onChange={isImg?setIRatio:setVRatio}/>
            </div>

            {/* Quality Tags */}
            <div style={{ borderTop:`1px solid ${C.border}`, marginTop:14, paddingTop:14 }}>
              <div style={{ fontSize:10, fontWeight:700, color:C.accent, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:8 }}>وسوم الجودة – Quality Tags (اختياري)</div>
              <div style={{ display:"flex", flexWrap:"wrap", gap:6 }}>
                {qtags.map(tag=>{
                  const on=(isImg?iQTags:vQTags).includes(tag);
                  return <button key={tag} onClick={()=>toggleQ(tag,tab)} style={{ padding:"4px 10px", borderRadius:20, fontSize:11, cursor:"pointer", fontFamily:"monospace", background:on?"rgba(155,93,229,0.2)":"transparent", color:on?C.mauve:C.textFaint, border:`1px solid ${on?C.mauve:C.textFaint}`, transition:"all 0.15s" }}>{tag}</button>;
                })}
              </div>
            </div>
          </div>

          {/* Generate Button */}
          <button onClick={generate} disabled={loading||!input.trim()} style={{
            width:"100%", padding:"13px", borderRadius:10, fontSize:14, fontWeight:700,
            cursor:loading||!input.trim()?"not-allowed":"pointer",
            background:loading||!input.trim()?C.surface3:`linear-gradient(135deg,${C.mauve} 0%,${C.accent} 100%)`,
            color:loading||!input.trim()?C.textFaint:"#fff", border:"none",
            display:"flex", alignItems:"center", justifyContent:"center", gap:10, marginBottom:6,
          }}>
            {loading ? <><span style={{display:"inline-block",animation:"spin 1s linear infinite"}}>◌</span> جاري التوليد...</> : <>✦ توليد البرومبت الاحترافي</>}
          </button>
          <div style={{ textAlign:"center", fontSize:11, color:C.textFaint, marginBottom:18 }}>Ctrl + Enter للتوليد السريع</div>

          {error && <div style={{ padding:"11px 14px", background:"rgba(224,80,80,0.1)", border:`1px solid ${C.danger}`, borderRadius:10, color:"#F09090", fontSize:13, marginBottom:14 }}>{error}</div>}

          {/* Output */}
          {sections && (
            <div ref={outputRef}>
              <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
                <span style={{ fontSize:10, fontWeight:700, color:C.accent, letterSpacing:"0.12em", textTransform:"uppercase" }}>✦ البرومبت المُولَّد</span>
                <div style={{ display:"flex", gap:8 }}>
                  <button onClick={generate} style={{ padding:"5px 12px", borderRadius:7, fontSize:12, fontWeight:600, cursor:"pointer", background:`rgba(155,93,229,0.12)`, color:C.mauve, border:`1px solid ${C.mauve}` }}>↺ إعادة</button>
                  <button onClick={()=>copyText(rawOut,"all")} style={{ padding:"5px 14px", borderRadius:7, fontSize:12, fontWeight:700, cursor:"pointer", background:copied==="all"?C.mauveGlow:C.mauve, color:"#fff", border:"none" }}>
                    {copied==="all"?"✓ تم النسخ الكامل":"نسخ الكل"}
                  </button>
                </div>
              </div>
              {["MAIN PROMPT","CREATIVE DIRECTION","NEGATIVE PROMPT","CAMERA SETTINGS"].map(k => sections[k] && (
                <SectionCard key={k} title={k} content={sections[k]} icon={k==="MAIN PROMPT"?"✦":k==="CREATIVE DIRECTION"?"🎨":k==="NEGATIVE PROMPT"?"⛔":"📷"}
                  onCopy={()=>copyText(sections[k],k)} copied={copied===k}/>
              ))}
            </div>
          )}
        </div>

        {/* ── HISTORY SIDEBAR ── */}
        {showHist && (
          <div style={{ background:C.surface, borderLeft:`1px solid ${C.border}`, padding:18, overflowY:"auto", maxHeight:"calc(100vh - 58px)", position:"sticky", top:58 }}>
            <div style={{ fontSize:10, fontWeight:700, color:C.mauve, letterSpacing:"0.12em", textTransform:"uppercase", marginBottom:14 }}>🕐 هيستوريك الخاص</div>
            {history.length===0
              ? <div style={{ color:C.textFaint, fontSize:13, textAlign:"center", marginTop:30 }}>مفيش هيستوري لحد دلوقتي</div>
              : history.map(h=>(
                <div key={h.id} onClick={()=>{if(h.raw){setRawOut(h.raw);setSections(parseOutput(h.raw));setInput(h.input);setTab(h.type);}}} style={{ padding:"10px 12px", borderRadius:9, cursor:"pointer", marginBottom:8, background:C.surface2, border:`1px solid ${C.border}` }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:4 }}>
                    <span style={{ fontSize:10, color:C.accent, fontWeight:700 }}>{h.type==="image"?"🖼":"🎬"} {h.model?.split(" ")[0]}</span>
                    <span style={{ fontSize:10, color:C.textFaint }}>{h.createdAt?.toDate?.()?.toLocaleTimeString?.("ar",{hour:"2-digit",minute:"2-digit"}) || ""}</span>
                  </div>
                  <div style={{ fontSize:12, color:C.textMuted, lineHeight:1.4, overflow:"hidden", display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical" }}>{h.input}</div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* ── SETTINGS MODAL ── */}
      {showSettings && (
        <div onClick={()=>setShowSettings(false)} style={{ position:"fixed", inset:0, background:"rgba(0,0,0,0.7)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:200, padding:24 }}>
          <div onClick={e=>e.stopPropagation()} style={{ background:C.surface, border:`1px solid ${C.border}`, borderRadius:16, padding:28, width:"100%", maxWidth:440 }}>
            <div style={{ fontWeight:700, color:C.text, fontSize:16, marginBottom:20 }}>⚙ الإعدادات</div>
            <div style={{ color:C.textMuted, fontSize:12, marginBottom:8 }}>Anthropic API Key</div>
            <input value={apiKey} onChange={e=>setApiKey(e.target.value)}
              style={{ width:"100%", padding:"10px 12px", background:C.surface2, border:`1px solid ${C.border}`, borderRadius:8, color:C.text, fontSize:13, outline:"none", fontFamily:"monospace", marginBottom:16 }}/>
            <button onClick={async()=>{
              await setDoc(doc(db,"users",user.uid),{apiKey},{merge:true});
              setShowSettings(false);
            }} style={{ width:"100%", padding:"11px", borderRadius:9, fontSize:13, fontWeight:700, cursor:"pointer", background:`linear-gradient(135deg,${C.mauve},${C.accent})`, color:"#fff", border:"none" }}>
              حفظ الإعدادات
            </button>
          </div>
        </div>
      )}

      {/* ── FOOTER ── */}
      <div style={{ background:C.surface, borderTop:`1px solid ${C.border}`, padding:"10px 24px", display:"flex", justifyContent:"space-between", alignItems:"center" }}>
        <div style={{ fontSize:11, color:C.textFaint, display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
          تم الإنشاء بواسطة{" "}
          <a
            href="https://wa.me/201012026651"
            target="_blank"
            rel="noreferrer"
            title="تواصل مع حمدي وهدان على واتساب"
            style={{ color:C.mauve, fontWeight:700, textDecoration:"none", display:"inline-flex", alignItems:"center", gap:5, borderBottom:`1px dashed ${C.mauveDim}`, paddingBottom:1, transition:"all 0.2s" }}
            onMouseEnter={e=>e.currentTarget.style.color=C.accent}
            onMouseLeave={e=>e.currentTarget.style.color=C.mauve}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" xmlns="http://www.w3.org/2000/svg">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347zM12 0C5.373 0 0 5.373 0 12c0 2.127.558 4.126 1.532 5.858L.057 23.272a.75.75 0 00.916.916l5.486-1.47A11.943 11.943 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 21.75a9.73 9.73 0 01-4.989-1.373l-.356-.214-3.698.99.998-3.62-.233-.373A9.718 9.718 0 012.25 12C2.25 6.615 6.615 2.25 12 2.25S21.75 6.615 21.75 12 17.385 21.75 12 21.75z"/>
            </svg>
            حمدي وهدان
          </a>
          <span style={{ background:C.mauveGlow, color:C.mauve, padding:"2px 8px", borderRadius:20, fontSize:10, fontWeight:700, border:`1px solid ${C.mauve}` }}>β BETA</span>
        </div>
        <div style={{ fontSize:10, color:C.textFaint }}>Powered by Claude AI · {new Date().getFullYear()}</div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=DM+Mono&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        textarea:focus{border-color:rgba(155,93,229,0.5)!important}
        textarea::placeholder{color:${C.textFaint}}
        select:focus{border-color:${C.mauve}!important;outline:none}
        select option{background:${C.surface3};color:${C.text}}
        ::-webkit-scrollbar{width:4px}
        ::-webkit-scrollbar-track{background:${C.bg}}
        ::-webkit-scrollbar-thumb{background:${C.mauveDim};border-radius:4px}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
      `}</style>
    </div>
  );
}

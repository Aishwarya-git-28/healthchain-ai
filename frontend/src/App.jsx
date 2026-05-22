import { useState, useRef, useEffect, useCallback } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import {
  Upload, MessageCircle, User, Stethoscope, FileText,
  AlertTriangle, CheckCircle, Clock, ChevronRight,
  Send, X, Activity, Zap, Shield, Brain, Loader2,
  FlaskConical, Heart, TrendingUp, Calendar, Sparkles,
  BarChart3, Dna, Microscope, Pill, ScanLine, Waves,
  Sun, Moon, Hospital, UserCheck, MapPin
} from 'lucide-react'

// ─── THEME TOKENS ─────────────────────────────────────────────────────────────
const THEMES = {
  dark: {
    bg:        '#060a10',
    surface:   '#0b1018',
    surface2:  '#0f1825',
    surface3:  '#111c2e',
    border:    '#172130',
    border2:   '#1e2d45',
    text:      '#e2eaf4',
    text2:     '#8aa8c8',
    muted:     '#4a6580',
    accent:    '#00d4ff',
    accent2:   '#7c3aed',
    accent3:   '#10b981',
    danger:    '#f43f5e',
    warn:      '#f59e0b',
    inputBg:   '#040710',
    cardHover: '#0f1825',
    shadowColor: '#00d4ff22',
  },
  light: {
    bg:        '#f0f4fa',
    surface:   '#ffffff',
    surface2:  '#f7f9fc',
    surface3:  '#eef2f8',
    border:    '#dde3ef',
    border2:   '#c8d3e8',
    text:      '#0f1c2e',
    text2:     '#3a5272',
    muted:     '#7890aa',
    accent:    '#0077cc',
    accent2:   '#6d28d9',
    accent3:   '#059669',
    danger:    '#dc2626',
    warn:      '#d97706',
    inputBg:   '#f7f9fc',
    cardHover: '#eef2f8',
    shadowColor: '#0077cc18',
  }
}

const REPORT_ICONS = {
  'CBC': <Activity size={14} />,
  'Liver Function': <FlaskConical size={14} />,
  'Lipid Profile': <TrendingUp size={14} />,
  'Blood Sugar': <Heart size={14} />,
  'Kidney Function': <Microscope size={14} />,
  'Thyroid': <Waves size={14} />,
  'Medical Report': <FileText size={14} />,
}

const REPORT_COLORS = {
  'CBC': '#00d4ff',
  'Liver Function': '#f59e0b',
  'Lipid Profile': '#10b981',
  'Blood Sugar': '#f43f5e',
  'Kidney Function': '#7c3aed',
  'Thyroid': '#06b6d4',
  'Medical Report': '#94a3b8',
}

// ─── GLOBAL STYLES ────────────────────────────────────────────────────────────
const GlobalStyles = ({ t, isDark }) => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    html, body, #root { height: 100%; background: ${t.bg}; color: ${t.text}; font-family: 'DM Sans', sans-serif; font-size: 15px; line-height: 1.6; transition: background 0.3s, color 0.3s; }
    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: ${t.border2}; border-radius: 2px; }
    ::selection { background: ${t.accent}33; color: ${t.text}; }

    @keyframes float {
      0%,100%{transform:translateY(0) translateX(0);}
      33%{transform:translateY(-24px) translateX(12px);}
      66%{transform:translateY(12px) translateX(-16px);}
    }
    @keyframes pulse-glow { 0%,100%{opacity:0.3;transform:scale(1);} 50%{opacity:0.6;transform:scale(1.05);} }
    @keyframes slide-up { from{opacity:0;transform:translateY(14px);} to{opacity:1;transform:translateY(0);} }
    @keyframes slide-right { from{opacity:0;transform:translateX(-10px);} to{opacity:1;transform:translateX(0);} }
    @keyframes spin { to{transform:rotate(360deg);} }
    @keyframes blink { 0%,100%{opacity:1;transform:scale(1);} 50%{opacity:0.3;transform:scale(0.7);} }
    @keyframes scan-line { 0%{transform:translateY(-100%);} 100%{transform:translateY(2000%);} }
    @keyframes gradient-shift { 0%{background-position:0% 50%;} 50%{background-position:100% 50%;} 100%{background-position:0% 50%;} }

    .hover-lift { transition: all 0.2s ease; }
    .hover-lift:hover { transform: translateY(-1px); }
    .send-btn:hover:not(:disabled) { transform: scale(1.05); box-shadow: 0 0 18px ${t.accent}44; }
    .starter-btn:hover { border-color: ${t.accent}55 !important; color: ${t.accent} !important; background: ${t.accent}08 !important; }
    .report-card:hover { background: ${t.cardHover} !important; }
    .upload-zone:hover { border-color: ${t.accent}44 !important; background: ${t.accent}05 !important; }
    .chat-input-wrap:focus-within { border-color: ${t.accent}44 !important; box-shadow: 0 0 0 2px ${t.accent}11; }
    .theme-btn:hover { background: ${t.surface3} !important; }
    .persona-btn:hover { opacity: 0.85; }
    .close-btn:hover { color: ${t.text} !important; }

    .md-content p { margin-bottom: 8px; }
    .md-content p:last-child { margin-bottom: 0; }
    .md-content ul, .md-content ol { padding-left: 18px; margin-bottom: 8px; }
    .md-content li { margin-bottom: 4px; }
    .md-content strong { color: ${t.text}; font-weight: 600; }
    .md-content h2, .md-content h3 { color: ${t.text}; font-family: 'Syne', sans-serif; font-weight: 700; margin: 10px 0 6px; font-size: 14px; }
    .md-content code { background: ${t.surface3}; padding: 1px 6px; border-radius: 4px; font-size: 12px; color: ${t.accent}; }
    .md-content hr { border: none; border-top: 1px solid ${t.border}; margin: 10px 0; }

    /* specialist section cards */
    .specialist-section { background: ${isDark ? '#0a1520' : '#f0f5ff'}; border: 1px solid ${t.border2}; border-radius: 10px; padding: 12px 14px; margin-top: 10px; }
    .hospital-section { background: ${isDark ? '#0a1a14' : '#f0fff8'}; border: 1px solid ${isDark ? '#10b98122' : '#10b98133'}; border-radius: 10px; padding: 12px 14px; margin-top: 8px; }
  `}</style>
)

// ─── BACKGROUND ───────────────────────────────────────────────────────────────
function Background({ t, isDark }) {
  if (!isDark) return (
    <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0 }}>
      <div style={{
        position:'absolute', inset:0,
        backgroundImage:`linear-gradient(${t.border} 1px, transparent 1px), linear-gradient(90deg, ${t.border} 1px, transparent 1px)`,
        backgroundSize:'48px 48px', opacity:0.4,
        maskImage:'radial-gradient(ellipse at center, black 20%, transparent 80%)',
      }}/>
    </div>
  )
  return (
    <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0, overflow:'hidden' }}>
      <div style={{ position:'absolute', width:600, height:600, borderRadius:'50%', left:'-10%', top:'-10%', background:'radial-gradient(circle, #00d4ff07 0%, transparent 70%)', animation:'pulse-glow 8s ease-in-out infinite' }}/>
      <div style={{ position:'absolute', width:500, height:500, borderRadius:'50%', right:'-5%', bottom:'10%', background:'radial-gradient(circle, #7c3aed07 0%, transparent 70%)', animation:'pulse-glow 10s ease-in-out infinite', animationDelay:'3s' }}/>
      {Array.from({length:14}).map((_,i) => (
        <div key={i} style={{
          position:'absolute', width:(i%3===0?2:1.5)+'px', height:(i%3===0?2:1.5)+'px',
          borderRadius:'50%', background: i%4===0?'#00d4ff':i%4===1?'#7c3aed':i%4===2?'#10b981':'#f59e0b',
          opacity:0.25, left:(i*7.1)+'%', top:(i*7.5+10)+'%',
          animation:`float ${10+i*1.2}s ease-in-out infinite`, animationDelay:`${i*0.8}s`,
        }} />
      ))}
      <div style={{
        position:'absolute', inset:0,
        backgroundImage:`linear-gradient(#17213044 1px, transparent 1px), linear-gradient(90deg, #17213044 1px, transparent 1px)`,
        backgroundSize:'48px 48px', opacity:0.35,
        maskImage:'radial-gradient(ellipse at center, black 20%, transparent 80%)',
      }}/>
    </div>
  )
}

// ─── UPLOAD ZONE ──────────────────────────────────────────────────────────────
function UploadZone({ onUpload, loading, t }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()
  const handle = useCallback(async (file) => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await onUpload(fd)
  }, [onUpload])
  const onDrop = (e) => { e.preventDefault(); setDragging(false); handle(e.dataTransfer.files[0]) }

  return (
    <div className="upload-zone"
      onDragOver={(e)=>{e.preventDefault();setDragging(true)}}
      onDragLeave={()=>setDragging(false)}
      onDrop={onDrop}
      onClick={()=>!loading && inputRef.current.click()}
      style={{
        border:`1.5px dashed ${dragging?t.accent:t.border}`,
        borderRadius:14, padding:'26px 20px', textAlign:'center',
        cursor:loading?'wait':'pointer',
        background:dragging?t.accent+'06':'transparent',
        transition:'all 0.25s', position:'relative', overflow:'hidden',
      }}
    >
      {loading && <div style={{ position:'absolute', left:0, right:0, height:2, background:`linear-gradient(90deg, transparent, ${t.accent}, transparent)`, animation:'scan-line 1.5s linear infinite', top:0 }}/>}
      <input ref={inputRef} type="file" accept=".pdf,.txt" style={{display:'none'}} onChange={e=>handle(e.target.files[0])} />
      <div style={{ width:42, height:42, borderRadius:11, background:`linear-gradient(135deg,${t.accent}18,${t.accent2}10)`, border:`1px solid ${t.border}`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 10px' }}>
        {loading ? <Loader2 size={19} color={t.accent} style={{animation:'spin 1s linear infinite'}}/> : <Upload size={19} color={t.accent}/>}
      </div>
      <p style={{fontFamily:'Syne, sans-serif',fontSize:13,fontWeight:600,color:t.text,marginBottom:3}}>
        {loading ? 'Processing…' : 'Drop report here'}
      </p>
      <p style={{fontSize:11,color:t.muted}}>PDF or TXT · Max 20 MB</p>
    </div>
  )
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, t, delay=0 }) {
  return (
    <div style={{ flex:1, padding:'11px 13px', borderRadius:11, background:t.surface, border:`1px solid ${t.border}`, animation:`slide-up 0.4s ease ${delay}s both` }}>
      <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:5}}>
        <span style={{color,opacity:0.8}}>{icon}</span>
        <span style={{fontSize:9,color:t.muted,textTransform:'uppercase',letterSpacing:'0.09em',fontWeight:700}}>{label}</span>
      </div>
      <p style={{fontFamily:'Syne, sans-serif',fontSize:20,fontWeight:800,color,lineHeight:1}}>{value}</p>
    </div>
  )
}

// ─── REPORT CARD ──────────────────────────────────────────────────────────────
function ReportCard({ report, active, onClick, t }) {
  const color = REPORT_COLORS[report.type] || '#94a3b8'
  return (
    <div className="report-card" onClick={onClick} style={{
      padding:'9px 11px', borderRadius:10,
      background: active ? t.surface2 : 'transparent',
      border:`1px solid ${active ? color+'33' : 'transparent'}`,
      cursor:'pointer', transition:'all 0.2s',
      display:'flex', alignItems:'center', gap:9,
      animation:'slide-right 0.3s ease forwards',
    }}>
      <div style={{ width:28, height:28, borderRadius:7, flexShrink:0, background:`${color}15`, border:`1px solid ${color}25`, display:'flex', alignItems:'center', justifyContent:'center', color }}>
        {REPORT_ICONS[report.type]}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <p style={{fontSize:12,fontWeight:600,color:t.text,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{report.filename}</p>
        <p style={{fontSize:10,color:t.muted,display:'flex',alignItems:'center',gap:3}}>
          <Calendar size={9}/> {report.reportDate} · {report.type}
        </p>
      </div>
      {active && <ChevronRight size={11} color={color}/>}
    </div>
  )
}

// ─── SPECIALIST SUMMARY RENDERER ─────────────────────────────────────────────
// Parses the structured specialist output into styled cards
function SpecialistSummary({ text, t }) {
  const sections = {
    clinicalSummary: '',
    keyFindings: '',
    icd10: '',
    specialist: '',
    hospitals: '',
  }

  // Extract each section
  const extract = (label, nextLabels) => {
    const pattern = new RegExp(`\\*\\*${label}:\\*\\*([\\s\\S]*?)(?=${nextLabels.map(l=>`\\*\\*${l}:`).join('|')}|$)`, 'i')
    const m = text.match(pattern)
    return m ? m[1].trim() : ''
  }

  sections.clinicalSummary = extract('Clinical Summary', ['Key Abnormal Findings', 'ICD-10', 'Recommended Specialist', 'Recommended Hospitals'])
  sections.keyFindings     = extract('Key Abnormal Findings', ['ICD-10', 'Recommended Specialist', 'Recommended Hospitals'])
  sections.icd10           = extract('ICD-10 References', ['Recommended Specialist', 'Recommended Hospitals'])
  sections.specialist      = extract('Recommended Specialist', ['Recommended Hospitals', 'ICD-10'])
  sections.hospitals       = extract('Recommended Hospitals / Facilities', [])

  // If parsing failed (old format), just render markdown
  const hasSections = sections.clinicalSummary || sections.specialist || sections.hospitals
  if (!hasSections) {
    return <div className="md-content" style={{fontSize:13.5,lineHeight:1.85,color:t.text2}}><ReactMarkdown>{text}</ReactMarkdown></div>
  }

  return (
    <div style={{display:'flex',flexDirection:'column',gap:10}}>
      {/* Clinical Summary */}
      {sections.clinicalSummary && (
        <div>
          <p style={{fontSize:11,fontWeight:700,color:t.muted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:5}}>Clinical Summary</p>
          <p style={{fontSize:13.5,lineHeight:1.85,color:t.text2}}>{sections.clinicalSummary}</p>
        </div>
      )}

      {/* Key Findings */}
      {sections.keyFindings && (
        <div>
          <p style={{fontSize:11,fontWeight:700,color:t.muted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:5}}>Key Abnormal Findings</p>
          <div className="md-content" style={{fontSize:13,lineHeight:1.8,color:t.text2}}>
            <ReactMarkdown>{sections.keyFindings}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* ICD-10 */}
      {sections.icd10 && (
        <div style={{background:t.surface3,borderRadius:8,padding:'10px 12px',border:`1px solid ${t.border}`}}>
          <p style={{fontSize:11,fontWeight:700,color:t.muted,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:4}}>ICD-10 References</p>
          <div className="md-content" style={{fontSize:12.5,lineHeight:1.75,color:t.text2}}>
            <ReactMarkdown>{sections.icd10}</ReactMarkdown>
          </div>
        </div>
      )}

      {/* Recommended Specialist — highlighted card */}
      {sections.specialist && (
        <div className="specialist-section" style={{display:'flex',gap:10,alignItems:'flex-start'}}>
          <div style={{
            width:34,height:34,borderRadius:9,flexShrink:0,
            background:`linear-gradient(135deg,${t.accent2}22,${t.accent2}10)`,
            border:`1px solid ${t.accent2}33`,
            display:'flex',alignItems:'center',justifyContent:'center',
          }}>
            <UserCheck size={16} color={t.accent2}/>
          </div>
          <div>
            <p style={{fontSize:11,fontWeight:700,color:t.accent2,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:4}}>Recommended Specialist</p>
            <p style={{fontSize:13,lineHeight:1.8,color:t.text2}}>{sections.specialist}</p>
          </div>
        </div>
      )}

      {/* Recommended Hospitals */}
      {sections.hospitals && (
        <div className="hospital-section" style={{display:'flex',gap:10,alignItems:'flex-start'}}>
          <div style={{
            width:34,height:34,borderRadius:9,flexShrink:0,
            background:`linear-gradient(135deg,${t.accent3}22,${t.accent3}10)`,
            border:`1px solid ${t.accent3}33`,
            display:'flex',alignItems:'center',justifyContent:'center',
          }}>
            <Hospital size={16} color={t.accent3}/>
          </div>
          <div>
            <p style={{fontSize:11,fontWeight:700,color:t.accent3,textTransform:'uppercase',letterSpacing:'0.07em',marginBottom:4}}>Recommended Hospitals / Facilities</p>
            <div className="md-content" style={{fontSize:13,lineHeight:1.8,color:t.text2}}>
              <ReactMarkdown>{sections.hospitals}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─── SUMMARY PANEL ────────────────────────────────────────────────────────────
function SummaryPanel({ report, persona, onPersonaChange, t }) {
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const prevKey = useRef(null)
  const key = report?.filename + persona

  useEffect(() => {
    if (!report || key === prevKey.current) return
    prevKey.current = key
    setLoading(true); setSummary(null); setError(null)
    axios.post('/api/summarize', { reportText: report.text, persona })
      .then(r => setSummary(r.data.summary))
      .catch(e => setError(e.response?.data?.error || 'Summarization failed'))
      .finally(() => setLoading(false))
  }, [report, persona, key])

  if (!report) return null

  const isCritical = summary && (summary.toUpperCase().includes('CRITICAL') || summary.includes('emergency'))
  const color = REPORT_COLORS[report.type] || '#94a3b8'

  return (
    <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, overflow:'hidden', animation:'slide-up 0.35s ease both', boxShadow:`0 2px 20px ${t.shadowColor}` }}>
      <div style={{height:2,background:`linear-gradient(90deg, ${color}, ${color}55, transparent)`}}/>
      <div style={{padding:'16px 18px'}}>
        {/* header */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:13}}>
          <div style={{display:'flex',alignItems:'center',gap:7}}>
            <div style={{ width:26,height:26,borderRadius:7, background:`linear-gradient(135deg,${t.accent}20,${t.accent2}15)`, border:`1px solid ${t.border2}`, display:'flex',alignItems:'center',justifyContent:'center' }}>
              <Sparkles size={12} color={t.accent}/>
            </div>
            <span style={{fontFamily:'Syne, sans-serif',fontWeight:700,fontSize:12,color:t.accent,letterSpacing:'0.06em'}}>AI SUMMARY</span>
          </div>
          {/* persona toggle */}
          <div style={{display:'flex',background:t.bg,borderRadius:8,padding:2,gap:2}}>
            {['patient','specialist'].map(p=>(
              <button key={p} onClick={()=>onPersonaChange(p)} className="persona-btn" style={{
                padding:'4px 10px',borderRadius:6,border:'none',cursor:'pointer',
                fontSize:11,fontWeight:600,fontFamily:'Syne, sans-serif',transition:'all 0.2s',
                background: persona===p ? (p==='patient'?t.accent3+'18':t.accent2+'18') : 'transparent',
                color: persona===p ? (p==='patient'?t.accent3:t.accent2) : t.muted,
                border: persona===p ? `1px solid ${p==='patient'?t.accent3+'33':t.accent2+'33'}` : '1px solid transparent',
              }}>
                {p==='patient'
                  ? <><User size={10} style={{marginRight:3,verticalAlign:'middle'}}/>Patient</>
                  : <><Stethoscope size={10} style={{marginRight:3,verticalAlign:'middle'}}/>Specialist</>}
              </button>
            ))}
          </div>
        </div>

        {/* meta tags */}
        <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:13}}>
          <span style={{fontSize:11,padding:'2px 10px',borderRadius:20,fontWeight:600,background:`${color}15`,border:`1px solid ${color}25`,color}}>{report.type}</span>
          <span style={{fontSize:11,padding:'2px 10px',borderRadius:20,fontWeight:500,background:t.surface3,border:`1px solid ${t.border}`,color:t.muted,display:'flex',alignItems:'center',gap:4}}>
            <Calendar size={9}/>{report.reportDate}
          </span>
          {persona === 'specialist' && (
            <span style={{fontSize:11,padding:'2px 10px',borderRadius:20,fontWeight:600,background:`${t.accent2}12`,border:`1px solid ${t.accent2}25`,color:t.accent2,display:'flex',alignItems:'center',gap:4}}>
              <Stethoscope size={9}/>Specialist View
            </span>
          )}
        </div>

        {/* critical banner */}
        {isCritical && (
          <div style={{background:t.danger+'12',border:`1px solid ${t.danger}33`,borderRadius:10,padding:'9px 13px',marginBottom:12,display:'flex',alignItems:'center',gap:8}}>
            <AlertTriangle size={14} color={t.danger}/>
            <span style={{fontSize:12,color:t.danger,fontWeight:600}}>Critical values detected — seek medical care immediately</span>
          </div>
        )}

        {/* loading */}
        {loading && (
          <div style={{display:'flex',alignItems:'center',gap:10,padding:'16px 0',justifyContent:'center'}}>
            <div style={{display:'flex',gap:5}}>
              {[0,1,2].map(i=>(
                <div key={i} style={{width:7,height:7,borderRadius:'50%',background:color,animation:'blink 1.2s ease infinite',animationDelay:`${i*0.2}s`}}/>
              ))}
            </div>
            <span style={{color:t.muted,fontSize:13}}>Analyzing report…</span>
          </div>
        )}
        {error && <p style={{color:t.danger,fontSize:13}}>{error}</p>}

        {/* content */}
        {summary && !loading && (
          persona === 'specialist'
            ? <SpecialistSummary text={summary} t={t}/>
            : <div className="md-content" style={{fontSize:13.5,lineHeight:1.85,color:t.text2}}><ReactMarkdown>{summary}</ReactMarkdown></div>
        )}
      </div>
    </div>
  )
}

// ─── CHAT BUBBLE ──────────────────────────────────────────────────────────────
function Bubble({ msg, isNew, t, persona }) {
  const isUser = msg.role === 'user'
  const isSpecialist = persona === 'specialist'
  return (
    <div style={{ display:'flex', justifyContent:isUser?'flex-end':'flex-start', marginBottom:12, animation:isNew?'slide-up 0.25s ease':'none' }}>
      {!isUser && (
        <div style={{ width:26,height:26,borderRadius:7,flexShrink:0, background:`linear-gradient(135deg,${t.accent}18,${t.accent2}15)`, border:`1px solid ${t.border2}`, display:'flex',alignItems:'center',justifyContent:'center', marginRight:8,marginTop:2 }}>
          <Brain size={13} color={t.accent}/>
        </div>
      )}
      <div style={{
        maxWidth:'80%', padding:'10px 14px',
        borderRadius:isUser?'14px 4px 14px 14px':'4px 14px 14px 14px',
        background:isUser?`linear-gradient(135deg,${t.accent}18,${t.accent}0a)`:t.surface2,
        border:`1px solid ${isUser?t.accent+'22':t.border2}`,
        fontSize:13.5, lineHeight:1.75, color:t.text2,
      }}>
        {!isUser && isSpecialist
          ? <SpecialistSummary text={msg.content} t={t}/>
          : <div className="md-content"><ReactMarkdown>{msg.content}</ReactMarkdown></div>
        }
      </div>
    </div>
  )
}

// ─── CHAT PANEL ───────────────────────────────────────────────────────────────
function ChatPanel({ report, persona, t }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [newMsgIdx, setNewMsgIdx] = useState(-1)
  const bottomRef = useRef()
  const inputRef = useRef()

  useEffect(() => { setMessages([]); setInput('') }, [report?.filename])
  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:'smooth'}) }, [messages, loading])

  const send = async (questionOverride) => {
    const q = (questionOverride || input).trim()
    if (!q || !report || loading) return
    setInput('')
    const next = [...messages, { role:'user', content:q }]
    setMessages(next)
    setNewMsgIdx(next.length - 1)
    setLoading(true)
    try {
      const { data } = await axios.post('/api/chat', {
        question: q,
        reportText: report.text,
        persona,
        history: messages.slice(-12),
      })
      setMessages(m => {
        const updated = [...m, { role:'assistant', content:data.reply }]
        setNewMsgIdx(updated.length - 1)
        return updated
      })
    } catch(e) {
      setMessages(m => [...m, { role:'assistant', content:'⚠️ Error: '+(e.response?.data?.error||'Something went wrong.') }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const STARTERS = ['What does my report mean?','Are any values abnormal?','Which doctor should I see?','Explain in simple terms']

  return (
    <div style={{ background:t.surface, border:`1px solid ${t.border}`, borderRadius:16, display:'flex', flexDirection:'column', height:'100%', overflow:'hidden', boxShadow:`0 2px 20px ${t.shadowColor}` }}>
      {/* header */}
      <div style={{ padding:'12px 16px', borderBottom:`1px solid ${t.border}`, display:'flex', alignItems:'center', gap:8, flexShrink:0 }}>
        <div style={{width:7,height:7,borderRadius:'50%',background:t.accent3,boxShadow:`0 0 10px ${t.accent3}aa`,flexShrink:0}}/>
        <span style={{fontFamily:'Syne, sans-serif',fontWeight:700,fontSize:13,color:t.text}}>Chat with your Report</span>
        {report && <span style={{marginLeft:'auto',fontSize:10,color:t.muted,textTransform:'uppercase',letterSpacing:'0.06em'}}>{persona==='patient'?'👤 Patient':'🩺 Specialist'}</span>}
      </div>

      {/* messages */}
      <div style={{flex:1,overflowY:'auto',padding:'14px 13px 8px'}}>
        {messages.length===0 && !loading && (
          <div style={{textAlign:'center',padding:'22px 0 14px',animation:'slide-up 0.4s ease'}}>
            <div style={{ width:42,height:42,borderRadius:11,margin:'0 auto 11px', background:`linear-gradient(135deg,${t.accent}12,${t.accent2}10)`, border:`1px solid ${t.border}`, display:'flex',alignItems:'center',justifyContent:'center' }}>
              <MessageCircle size={17} color={t.muted}/>
            </div>
            <p style={{color:t.muted,fontSize:13,marginBottom:14}}>
              {report ? `Ask anything about your ${report.type} report` : 'Upload a report to start chatting'}
            </p>
            {report && (
              <div style={{display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center'}}>
                {STARTERS.map(s=>(
                  <button key={s} className="starter-btn" onClick={()=>send(s)} style={{
                    padding:'6px 12px',borderRadius:20,border:`1px solid ${t.border2}`,
                    background:t.surface2,color:t.text2,fontSize:12,cursor:'pointer',
                    transition:'all 0.2s',fontFamily:'DM Sans, sans-serif',
                  }}>{s}</button>
                ))}
              </div>
            )}
          </div>
        )}
        {messages.map((m,i) => <Bubble key={i} msg={m} isNew={i===newMsgIdx} t={t} persona={persona}/>)}
        {loading && (
          <div style={{display:'flex',alignItems:'center',gap:8,paddingLeft:2,marginBottom:10}}>
            <div style={{ width:26,height:26,borderRadius:7,flexShrink:0, background:`linear-gradient(135deg,${t.accent}18,${t.accent2}15)`, border:`1px solid ${t.border2}`, display:'flex',alignItems:'center',justifyContent:'center' }}>
              <Brain size={13} color={t.accent}/>
            </div>
            <div style={{display:'flex',gap:5}}>
              {[0,1,2].map(i=>(
                <div key={i} style={{width:6,height:6,borderRadius:'50%',background:t.accent,animation:'blink 1.2s ease infinite',animationDelay:`${i*0.2}s`}}/>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* input */}
      <div style={{padding:'10px 13px 12px',borderTop:`1px solid ${t.border}`,flexShrink:0}}>
        <div className="chat-input-wrap" style={{ display:'flex',gap:8, background:t.inputBg, border:`1px solid ${t.border2}`, borderRadius:12, padding:'8px 10px', transition:'all 0.2s' }}>
          <textarea
            ref={inputRef}
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}}}
            placeholder={report?'Ask about your report…':'Upload a report first…'}
            disabled={!report||loading}
            rows={1}
            style={{ flex:1,background:'transparent',border:'none',outline:'none',color:t.text,fontSize:13.5,resize:'none',fontFamily:'DM Sans, sans-serif',lineHeight:1.5,maxHeight:100,overflowY:'auto' }}
          />
          <button className="send-btn" onClick={()=>send()} disabled={!report||!input.trim()||loading} style={{
            width:32,height:32,borderRadius:8,border:'none',cursor:'pointer',
            background:(report&&input.trim()&&!loading)?`linear-gradient(135deg,${t.accent},#0099bb)`:t.border,
            display:'flex',alignItems:'center',justifyContent:'center',
            transition:'all 0.2s',flexShrink:0,alignSelf:'flex-end',
          }}>
            {loading
              ? <Loader2 size={13} color={t.muted} style={{animation:'spin 1s linear infinite'}}/>
              : <Send size={13} color={(report&&input.trim()&&!loading)?'#060a10':t.muted}/>
            }
          </button>
        </div>
        <p style={{fontSize:10,color:t.border2,marginTop:5,textAlign:'center'}}>Not a substitute for professional medical advice · ⚕️</p>
      </div>
    </div>
  )
}

// ─── TIMELINE ─────────────────────────────────────────────────────────────────
function Timeline({ reports, active, onSelect, t }) {
  if (reports.length === 0) return null
  return (
    <div style={{marginTop:20}}>
      <p style={{fontSize:10,fontWeight:700,color:t.muted,letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:10,paddingLeft:4}}>Medical Timeline</p>
      <div style={{position:'relative',paddingLeft:18}}>
        <div style={{position:'absolute',left:5,top:0,bottom:0,width:1,background:`linear-gradient(to bottom,${t.accent}33,transparent)`}}/>
        {reports.map((r,i) => {
          const color = REPORT_COLORS[r.type] || '#94a3b8'
          return (
            <div key={i} onClick={()=>onSelect(i)} style={{position:'relative',marginBottom:6,cursor:'pointer'}}>
              <div style={{ position:'absolute',left:-16,top:9, width:7,height:7,borderRadius:'50%', background:active===i?color:t.surface2, border:`1.5px solid ${color}`, boxShadow:active===i?`0 0 8px ${color}88`:'none', transition:'all 0.2s' }}/>
              <ReportCard report={r} active={active===i} onClick={()=>onSelect(i)} t={t}/>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyState({ t }) {
  const features = [
    {icon:<Dna size={15}/>,color:'#00d4ff',label:'CBC & Blood'},
    {icon:<Heart size={15}/>,color:'#f43f5e',label:'Cardiac'},
    {icon:<Waves size={15}/>,color:'#06b6d4',label:'Thyroid'},
    {icon:<FlaskConical size={15}/>,color:'#f59e0b',label:'Liver'},
    {icon:<BarChart3 size={15}/>,color:'#10b981',label:'Lipid'},
    {icon:<Microscope size={15}/>,color:'#7c3aed',label:'Kidney'},
  ]
  return (
    <div style={{flex:1,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',textAlign:'center',padding:'40px 20px',animation:'slide-up 0.5s ease'}}>
      <div style={{ width:76,height:76,borderRadius:20,margin:'0 auto 22px', background:`linear-gradient(135deg,${t.accent}12,${t.accent2}10)`, border:`1px solid ${t.border2}`, display:'flex',alignItems:'center',justifyContent:'center' }}>
        <ScanLine size={34} color={t.accent} style={{opacity:0.7}}/>
      </div>
      <h1 style={{ fontFamily:'Syne, sans-serif',fontSize:24,fontWeight:800, background:`linear-gradient(90deg,${t.accent},${t.accent2},${t.accent3})`, WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent', marginBottom:10,lineHeight:1.25, backgroundSize:'200% auto', animation:'gradient-shift 5s ease infinite' }}>
        Medical Document<br/>Intelligence
      </h1>
      <p style={{color:t.muted,maxWidth:320,lineHeight:1.85,marginBottom:26,fontSize:13.5}}>
        Upload any lab report for instant AI-powered insights — in plain language or full clinical detail with specialist recommendations.
      </p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:7,maxWidth:360}}>
        {features.map(({icon,color,label})=>(
          <div key={label} style={{padding:'9px 11px',borderRadius:10,background:t.surface,border:`1px solid ${t.border}`,display:'flex',alignItems:'center',gap:7}}>
            <span style={{color,opacity:0.8}}>{icon}</span>
            <span style={{fontSize:11,color:t.text2,fontWeight:500}}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

// ─── APP ROOT ─────────────────────────────────────────────────────────────────
export default function App() {
  const [reports, setReports] = useState([])
  const [activeIdx, setActiveIdx] = useState(null)
  const [persona, setPersona] = useState('patient')
  const [uploadLoading, setUploadLoading] = useState(false)
  const [uploadError, setUploadError] = useState(null)
  const [isDark, setIsDark] = useState(true)

  const t = THEMES[isDark ? 'dark' : 'light']
  const activeReport = activeIdx !== null ? reports[activeIdx] : null

  const handleUpload = useCallback(async (formData) => {
    setUploadLoading(true); setUploadError(null)
    try {
      const { data } = await axios.post('/api/upload', formData)
      if (data.success) {
        setReports(prev => {
          const next = [...prev, {...data}]
          setActiveIdx(next.length - 1)
          return next
        })
      }
    } catch(e) {
      setUploadError(e.response?.data?.error || 'Upload failed')
    } finally {
      setUploadLoading(false)
    }
  }, [])

  return (
    <>
      <GlobalStyles t={t} isDark={isDark}/>
      <div style={{minHeight:'100vh',background:t.bg,position:'relative',transition:'background 0.3s'}}>
        <Background t={t} isDark={isDark}/>

        {/* HEADER */}
        <header style={{
          position:'sticky',top:0,zIndex:100,
          background: isDark ? '#060a10ee' : '#ffffffee',
          backdropFilter:'blur(16px)',
          borderBottom:`1px solid ${t.border}`,
          padding:'0 22px',height:52,
          display:'flex',alignItems:'center',justifyContent:'space-between',
          transition:'background 0.3s',
        }}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{ width:30,height:30,borderRadius:8, background:`linear-gradient(135deg,${t.accent},#0066cc)`, display:'flex',alignItems:'center',justifyContent:'center', boxShadow:`0 0 16px ${t.accent}44` }}>
              <Activity size={15} color="#fff"/>
            </div>
            <span style={{ fontFamily:'Syne, sans-serif',fontWeight:800,fontSize:15, background:`linear-gradient(90deg,${t.accent},${t.accent2})`, WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent' }}>
              HealthChain <span style={{fontWeight:400,color:t.muted,WebkitTextFillColor:t.muted}}>AI</span>
            </span>
          </div>

          <div style={{display:'flex',alignItems:'center',gap:10}}>
            {activeReport && (
              <div style={{ display:'flex',alignItems:'center',gap:5, padding:'3px 10px',borderRadius:20, background:`${t.accent3}12`,border:`1px solid ${t.accent3}25` }}>
                <CheckCircle size={10} color={t.accent3}/>
                <span style={{fontSize:11,color:t.accent3,fontWeight:600,maxWidth:160,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{activeReport.filename}</span>
              </div>
            )}

            {/* Theme toggle */}
            <button className="theme-btn" onClick={()=>setIsDark(!isDark)} style={{
              width:32,height:32,borderRadius:8,border:`1px solid ${t.border2}`,
              background:'transparent',cursor:'pointer',display:'flex',
              alignItems:'center',justifyContent:'center',transition:'all 0.2s',
            }}>
              {isDark
                ? <Sun size={15} color={t.muted}/>
                : <Moon size={15} color={t.muted}/>
              }
            </button>

            <div style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{width:6,height:6,borderRadius:'50%',background:t.accent3,boxShadow:`0 0 8px ${t.accent3}`}}/>
              <span style={{fontSize:11,color:t.muted}}>Groq · Llama</span>
            </div>
          </div>
        </header>

        {/* MAIN GRID */}
        <div style={{
          maxWidth:1300,margin:'0 auto',padding:'18px 18px 24px',
          display:'grid',gridTemplateColumns:'255px 1fr',gap:14,
          minHeight:'calc(100vh - 52px)',position:'relative',zIndex:1,
        }}>

          {/* SIDEBAR */}
          <aside style={{display:'flex',flexDirection:'column',minWidth:0}}>
            <div style={{marginBottom:12}}>
              <p style={{fontSize:10,fontWeight:700,color:t.muted,letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:7}}>Upload Report</p>
              <UploadZone onUpload={handleUpload} loading={uploadLoading} t={t}/>
              {uploadError && (
                <div style={{marginTop:7,padding:'7px 10px',borderRadius:8,background:`${t.danger}10`,border:`1px solid ${t.danger}25`,display:'flex',gap:6,alignItems:'center'}}>
                  <AlertTriangle size={11} color={t.danger}/>
                  <p style={{color:t.danger,fontSize:11}}>{uploadError}</p>
                </div>
              )}
            </div>

            {reports.length > 0 && (
              <div style={{display:'flex',gap:7,marginBottom:12}}>
                <StatCard icon={<FileText size={11}/>} label="Reports" value={reports.length} color={t.accent} t={t} delay={0}/>
                <StatCard icon={<Activity size={11}/>} label="Types" value={[...new Set(reports.map(r=>r.type))].length} color={t.accent3} t={t} delay={0.05}/>
                <StatCard icon={<Shield size={11}/>} label="Safe" value="✓" color={t.accent2} t={t} delay={0.1}/>
              </div>
            )}

            <Timeline reports={reports} active={activeIdx} onSelect={setActiveIdx} t={t}/>

            {reports.length === 0 && (
              <div style={{marginTop:14,padding:14,borderRadius:12,background:t.surface,border:`1px dashed ${t.border}`,textAlign:'center'}}>
                <Clock size={18} color={t.border2} style={{margin:'0 auto 7px'}}/>
                <p style={{fontSize:12,color:t.muted,lineHeight:1.7}}>Your medical timeline appears here after uploading reports.</p>
              </div>
            )}
          </aside>

          {/* MAIN CONTENT */}
          <main style={{display:'flex',flexDirection:'column',gap:12,minHeight:0}}>
            {activeReport ? (
              <>
                {/* Active report banner */}
                <div style={{
                  padding:'9px 14px',borderRadius:11,
                  background: isDark ? 'linear-gradient(90deg,#00d4ff07,transparent)' : `linear-gradient(90deg,${t.accent}08,transparent)`,
                  border:`1px solid ${t.border}`,
                  display:'flex',alignItems:'center',gap:9,
                  animation:'slide-up 0.3s ease',flexShrink:0,
                }}>
                  <div style={{width:6,height:6,borderRadius:'50%',background:REPORT_COLORS[activeReport.type]||'#94a3b8',boxShadow:`0 0 8px ${REPORT_COLORS[activeReport.type]||'#94a3b8'}`,flexShrink:0}}/>
                  <span style={{fontSize:13,color:t.text2}}>
                    Viewing: <strong style={{color:t.text,fontWeight:600}}>{activeReport.filename}</strong>
                    <span style={{color:t.muted,fontSize:11,marginLeft:7}}>{activeReport.type}</span>
                  </span>
                  <button className="close-btn" onClick={()=>setActiveIdx(null)} style={{marginLeft:'auto',background:'transparent',border:'none',cursor:'pointer',color:t.muted,display:'flex',alignItems:'center',padding:2,borderRadius:4,transition:'color 0.2s'}}>
                    <X size={14}/>
                  </button>
                </div>

                {/* Summary */}
                <div style={{flexShrink:0}}>
                  <SummaryPanel report={activeReport} persona={persona} onPersonaChange={setPersona} t={t}/>
                </div>

                {/* Chat */}
                <div style={{flex:1,minHeight:340}}>
                  <ChatPanel report={activeReport} persona={persona} t={t}/>
                </div>
              </>
            ) : (
              <EmptyState t={t}/>
            )}
          </main>
        </div>
      </div>
    </>
  )
}
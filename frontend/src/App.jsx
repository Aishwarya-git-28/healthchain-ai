import { useState, useRef, useEffect, useCallback } from 'react'
import axios from 'axios'
import ReactMarkdown from 'react-markdown'
import {
  Upload, MessageCircle, User, Stethoscope, FileText,
  AlertTriangle, CheckCircle, Clock, ChevronRight,
  Send, X, Activity, Zap, Shield, Brain, Loader2,
  FlaskConical, Heart, TrendingUp, Calendar, Sparkles,
  BarChart3, Dna, Microscope, Pill, ScanLine, Waves
} from 'lucide-react'

// ─── CONSTANTS ────────────────────────────────────────────────────────────────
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
const GlobalStyles = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    :root {
      --bg: #060a10;
      --surface: #0b1018;
      --surface2: #0f1825;
      --surface3: #111c2e;
      --border: #172130;
      --border2: #1e2d45;
      --accent: #00d4ff;
      --accent2: #7c3aed;
      --accent3: #10b981;
      --danger: #f43f5e;
      --warn: #f59e0b;
      --text: #e2eaf4;
      --text2: #8aa8c8;
      --muted: #4a6580;
      --font-display: 'Syne', sans-serif;
      --font-body: 'DM Sans', sans-serif;
    }

    html, body, #root {
      height: 100%;
      background: var(--bg);
      color: var(--text);
      font-family: var(--font-body);
      font-size: 15px;
      line-height: 1.6;
    }

    ::-webkit-scrollbar { width: 3px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: var(--border2); border-radius: 2px; }
    ::selection { background: #00d4ff33; color: var(--text); }

    @keyframes float {
      0%,100%{transform:translateY(0) translateX(0) rotate(0deg);}
      33%{transform:translateY(-24px) translateX(12px) rotate(2deg);}
      66%{transform:translateY(12px) translateX(-16px) rotate(-1deg);}
    }
    @keyframes pulse-glow {
      0%,100%{opacity:0.4; transform:scale(1);}
      50%{opacity:0.8; transform:scale(1.05);}
    }
    @keyframes slide-up {
      from{opacity:0;transform:translateY(16px);}
      to{opacity:1;transform:translateY(0);}
    }
    @keyframes slide-right {
      from{opacity:0;transform:translateX(-12px);}
      to{opacity:1;transform:translateX(0);}
    }
    @keyframes spin {
      to{transform:rotate(360deg);}
    }
    @keyframes blink {
      0%,100%{opacity:1;transform:scale(1);}
      50%{opacity:0.3;transform:scale(0.7);}
    }
    @keyframes scan-line {
      0%{transform:translateY(-100%);}
      100%{transform:translateY(400%);}
    }
    @keyframes gradient-shift {
      0%{background-position:0% 50%;}
      50%{background-position:100% 50%;}
      100%{background-position:0% 50%;}
    }
    @keyframes number-count {
      from{opacity:0;transform:translateY(8px);}
      to{opacity:1;transform:translateY(0);}
    }
    @keyframes border-pulse {
      0%,100%{border-color: #172130;}
      50%{border-color: #00d4ff33;}
    }

    .hover-card {
      transition: all 0.2s ease;
    }
    .hover-card:hover {
      transform: translateY(-1px);
      border-color: #1e2d45 !important;
      background: #0f1825 !important;
    }
    .send-btn:hover:not(:disabled) {
      transform: scale(1.05);
      box-shadow: 0 0 20px #00d4ff44;
    }
    .starter-btn:hover {
      border-color: #00d4ff44 !important;
      color: #00d4ff !important;
      background: #00d4ff08 !important;
    }
    .persona-btn:hover {
      opacity: 0.9;
    }
    .report-card:hover {
      background: #0f1825 !important;
    }
    .upload-zone:hover {
      border-color: #00d4ff44 !important;
      background: #00d4ff05 !important;
    }
    input:focus, textarea:focus { outline: none; }
    .chat-input-wrap:focus-within {
      border-color: #00d4ff33 !important;
      box-shadow: 0 0 0 1px #00d4ff11;
    }

    /* markdown styles inside chat */
    .md-content p { margin-bottom: 8px; }
    .md-content p:last-child { margin-bottom: 0; }
    .md-content ul, .md-content ol { padding-left: 18px; margin-bottom: 8px; }
    .md-content li { margin-bottom: 3px; }
    .md-content strong { color: #e2eaf4; font-weight: 600; }
    .md-content code {
      background: #172130; padding: 1px 6px; border-radius: 4px;
      font-size: 12px; color: #00d4ff;
    }
  `}</style>
)

// ─── ANIMATED BACKGROUND ─────────────────────────────────────────────────────
function Background() {
  return (
    <div style={{ position:'fixed', inset:0, pointerEvents:'none', zIndex:0, overflow:'hidden' }}>
      {/* deep gradient orbs */}
      <div style={{
        position:'absolute', width:600, height:600,
        borderRadius:'50%', left:'-10%', top:'-10%',
        background:'radial-gradient(circle, #00d4ff08 0%, transparent 70%)',
        animation:'pulse-glow 8s ease-in-out infinite',
      }}/>
      <div style={{
        position:'absolute', width:500, height:500,
        borderRadius:'50%', right:'-5%', bottom:'10%',
        background:'radial-gradient(circle, #7c3aed08 0%, transparent 70%)',
        animation:'pulse-glow 10s ease-in-out infinite',
        animationDelay:'3s',
      }}/>
      <div style={{
        position:'absolute', width:300, height:300,
        borderRadius:'50%', left:'40%', top:'30%',
        background:'radial-gradient(circle, #10b98106 0%, transparent 70%)',
        animation:'pulse-glow 12s ease-in-out infinite',
        animationDelay:'6s',
      }}/>
      {/* floating particles */}
      {Array.from({length:16}).map((_,i) => (
        <div key={i} style={{
          position:'absolute',
          width: (i%3===0?2:i%3===1?1.5:1)+'px',
          height: (i%3===0?2:i%3===1?1.5:1)+'px',
          borderRadius:'50%',
          background: i%4===0?'#00d4ff':i%4===1?'#7c3aed':i%4===2?'#10b981':'#f59e0b',
          opacity: 0.3,
          left: (i*6.25)+'%',
          top: (i*7+15)+'%',
          animation:`float ${10+i*1.2}s ease-in-out infinite`,
          animationDelay: `${i*0.8}s`,
        }} />
      ))}
      {/* subtle grid */}
      <div style={{
        position:'absolute', inset:0,
        backgroundImage:`linear-gradient(#172130 1px, transparent 1px), linear-gradient(90deg, #172130 1px, transparent 1px)`,
        backgroundSize:'48px 48px',
        opacity:0.3,
        maskImage:'radial-gradient(ellipse at center, black 20%, transparent 80%)',
      }}/>
    </div>
  )
}

// ─── UPLOAD ZONE ──────────────────────────────────────────────────────────────
function UploadZone({ onUpload, loading }) {
  const [dragging, setDragging] = useState(false)
  const inputRef = useRef()

  const handle = useCallback(async (file) => {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    await onUpload(fd)
  }, [onUpload])

  const onDrop = (e) => {
    e.preventDefault(); setDragging(false)
    handle(e.dataTransfer.files[0])
  }

  return (
    <div
      className="upload-zone"
      onDragOver={(e)=>{e.preventDefault();setDragging(true)}}
      onDragLeave={()=>setDragging(false)}
      onDrop={onDrop}
      onClick={()=>!loading && inputRef.current.click()}
      style={{
        border: `1.5px dashed ${dragging?'#00d4ff':'#172130'}`,
        borderRadius: 14,
        padding: '28px 20px',
        textAlign: 'center',
        cursor: loading?'wait':'pointer',
        background: dragging?'#00d4ff06':'transparent',
        transition: 'all 0.25s',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* scan line animation when loading */}
      {loading && (
        <div style={{
          position:'absolute', left:0, right:0, height:2,
          background:'linear-gradient(90deg, transparent, #00d4ff, transparent)',
          animation:'scan-line 1.5s linear infinite',
          top:0,
        }}/>
      )}
      <input ref={inputRef} type="file" accept=".pdf,.txt" style={{display:'none'}}
        onChange={e=>handle(e.target.files[0])} />

      <div style={{
        width:44, height:44, borderRadius:12,
        background:'linear-gradient(135deg,#00d4ff15,#7c3aed10)',
        border:'1px solid #172130',
        display:'flex', alignItems:'center', justifyContent:'center',
        margin:'0 auto 12px',
      }}>
        {loading
          ? <Loader2 size={20} color="#00d4ff" style={{animation:'spin 1s linear infinite'}} />
          : <Upload size={20} color="#00d4ff" />
        }
      </div>

      <p style={{fontFamily:'var(--font-display)',fontSize:14,fontWeight:600,color:'#c8d9ee',marginBottom:4}}>
        {loading ? 'Processing…' : 'Drop report here'}
      </p>
      <p style={{fontSize:12,color:'var(--muted)'}}>PDF or TXT · Max 20 MB</p>
    </div>
  )
}

// ─── STAT CARD ────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color, delay=0 }) {
  return (
    <div style={{
      flex:1, padding:'12px 14px', borderRadius:12,
      background:'var(--surface)', border:'1px solid var(--border)',
      animation:`slide-up 0.4s ease ${delay}s both`,
    }}>
      <div style={{display:'flex',alignItems:'center',gap:5,marginBottom:6}}>
        <span style={{color, opacity:0.8}}>{icon}</span>
        <span style={{fontSize:10,color:'var(--muted)',textTransform:'uppercase',letterSpacing:'0.08em',fontWeight:600}}>{label}</span>
      </div>
      <p style={{fontFamily:'var(--font-display)',fontSize:22,fontWeight:800,color,lineHeight:1}}>
        {value}
      </p>
    </div>
  )
}

// ─── REPORT CARD ──────────────────────────────────────────────────────────────
function ReportCard({ report, active, onClick }) {
  const color = REPORT_COLORS[report.type] || '#94a3b8'
  return (
    <div
      className="report-card"
      onClick={onClick}
      style={{
        padding:'10px 12px', borderRadius:10,
        background: active ? 'var(--surface2)' : 'transparent',
        border:`1px solid ${active ? color+'33' : 'transparent'}`,
        cursor:'pointer', transition:'all 0.2s',
        display:'flex', alignItems:'center', gap:10,
        animation:'slide-right 0.3s ease forwards',
      }}
    >
      <div style={{
        width:30, height:30, borderRadius:8, flexShrink:0,
        background:`${color}15`, border:`1px solid ${color}25`,
        display:'flex', alignItems:'center', justifyContent:'center', color,
      }}>
        {REPORT_ICONS[report.type]}
      </div>
      <div style={{flex:1,minWidth:0}}>
        <p style={{fontSize:12,fontWeight:600,color:'var(--text)',
          whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
          {report.filename}
        </p>
        <p style={{fontSize:11,color:'var(--muted)',display:'flex',alignItems:'center',gap:3}}>
          <Calendar size={9}/> {report.reportDate} · {report.type}
        </p>
      </div>
      {active && <ChevronRight size={12} color={color} />}
    </div>
  )
}

// ─── SUMMARY PANEL ────────────────────────────────────────────────────────────
function SummaryPanel({ report, persona, onPersonaChange }) {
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

  const isCritical = summary && (
    summary.toUpperCase().includes('CRITICAL') ||
    summary.includes('emergency') ||
    summary.includes('🚨')
  )

  const color = REPORT_COLORS[report.type] || '#94a3b8'

  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:16, overflow:'hidden',
      animation:'slide-up 0.35s ease both',
    }}>
      {/* colored top accent bar */}
      <div style={{height:2, background:`linear-gradient(90deg, ${color}, ${color}44, transparent)`}}/>

      <div style={{padding:'18px 20px'}}>
        {/* header row */}
        <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:14}}>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <div style={{
              width:28,height:28,borderRadius:8,
              background:`linear-gradient(135deg,#00d4ff22,#7c3aed22)`,
              border:'1px solid var(--border2)',
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>
              <Sparkles size={13} color="#00d4ff"/>
            </div>
            <span style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:13,color:'#00d4ff',letterSpacing:'0.05em'}}>
              AI SUMMARY
            </span>
          </div>

          {/* persona toggle */}
          <div style={{display:'flex',background:'var(--bg)',borderRadius:8,padding:2,gap:2}}>
            {['patient','specialist'].map(p=>(
              <button key={p} onClick={()=>onPersonaChange(p)} className="persona-btn" style={{
                padding:'4px 10px',borderRadius:6,border:'none',cursor:'pointer',
                fontSize:11,fontWeight:600,fontFamily:'var(--font-display)',transition:'all 0.2s',
                background: persona===p ? (p==='patient'?'#10b98118':'#7c3aed18') : 'transparent',
                color: persona===p ? (p==='patient'?'#10b981':'#a78bfa') : 'var(--muted)',
                border: persona===p ? `1px solid ${p==='patient'?'#10b98133':'#7c3aed33'}` : '1px solid transparent',
              }}>
                {p==='patient'
                  ? <><User size={10} style={{marginRight:3,verticalAlign:'middle'}}/>Patient</>
                  : <><Stethoscope size={10} style={{marginRight:3,verticalAlign:'middle'}}/>Specialist</>}
              </button>
            ))}
          </div>
        </div>

        {/* meta tags */}
        <div style={{display:'flex',gap:6,flexWrap:'wrap',marginBottom:14}}>
          <span style={{
            fontSize:11,padding:'2px 10px',borderRadius:20,fontWeight:600,
            background:`${color}15`,border:`1px solid ${color}25`,color,
          }}>{report.type}</span>
          <span style={{
            fontSize:11,padding:'2px 10px',borderRadius:20,fontWeight:500,
            background:'#172130',border:'1px solid var(--border)',color:'var(--muted)',
            display:'flex',alignItems:'center',gap:4,
          }}>
            <Calendar size={9}/>{report.reportDate}
          </span>
        </div>

        {/* critical banner */}
        {isCritical && (
          <div style={{
            background:'#f43f5e12',border:'1px solid #f43f5e33',borderRadius:10,
            padding:'10px 14px',marginBottom:14,
            display:'flex',alignItems:'center',gap:8,
          }}>
            <AlertTriangle size={14} color="#f43f5e"/>
            <span style={{fontSize:12,color:'#f43f5e',fontWeight:600}}>
              Critical values detected — seek medical care immediately
            </span>
          </div>
        )}

        {/* loading */}
        {loading && (
          <div style={{display:'flex',alignItems:'center',gap:10,padding:'16px 0',justifyContent:'center'}}>
            <div style={{display:'flex',gap:5}}>
              {[0,1,2].map(i=>(
                <div key={i} style={{
                  width:7,height:7,borderRadius:'50%',
                  background:`${color}`,
                  animation:'blink 1.2s ease infinite',
                  animationDelay:`${i*0.2}s`,
                }}/>
              ))}
            </div>
            <span style={{color:'var(--muted)',fontSize:13}}>Analyzing report…</span>
          </div>
        )}
        {error && <p style={{color:'var(--danger)',fontSize:13}}>{error}</p>}
        {summary && !loading && (
          <div className="md-content" style={{fontSize:13.5,lineHeight:1.85,color:'#b8cfe8'}}>
            <ReactMarkdown>{summary}</ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── CHAT BUBBLE ──────────────────────────────────────────────────────────────
function Bubble({ msg, isNew }) {
  const isUser = msg.role === 'user'
  return (
    <div style={{
      display:'flex', justifyContent: isUser?'flex-end':'flex-start',
      marginBottom:12,
      animation: isNew ? 'slide-up 0.25s ease' : 'none',
    }}>
      {!isUser && (
        <div style={{
          width:26,height:26,borderRadius:7,flexShrink:0,
          background:'linear-gradient(135deg,#00d4ff18,#7c3aed18)',
          border:'1px solid var(--border2)',
          display:'flex',alignItems:'center',justifyContent:'center',
          marginRight:8,marginTop:2,
        }}>
          <Brain size={13} color="#00d4ff"/>
        </div>
      )}
      <div style={{
        maxWidth:'80%', padding:'10px 14px',
        borderRadius: isUser ? '14px 4px 14px 14px' : '4px 14px 14px 14px',
        background: isUser
          ? 'linear-gradient(135deg,#00d4ff18,#0088aa14)'
          : 'var(--surface2)',
        border:`1px solid ${isUser?'#00d4ff25':'var(--border2)'}`,
        fontSize:13.5, lineHeight:1.75, color:'#c8daee',
      }}>
        <div className="md-content">
          <ReactMarkdown>{msg.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  )
}

// ─── CHAT PANEL ───────────────────────────────────────────────────────────────
function ChatPanel({ report, persona }) {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [newMsgIdx, setNewMsgIdx] = useState(-1)
  const bottomRef = useRef()
  const inputRef = useRef()

  // Reset chat when report changes
  useEffect(() => {
    setMessages([])
    setInput('')
  }, [report?.filename])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior:'smooth' })
  }, [messages, loading])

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
        const updated = [...m, { role:'assistant', content: data.reply }]
        setNewMsgIdx(updated.length - 1)
        return updated
      })
    } catch(e) {
      setMessages(m => [...m, {
        role:'assistant',
        content:'⚠️ Error: ' + (e.response?.data?.error || 'Something went wrong. Please try again.')
      }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const STARTERS = [
    'What does my report mean?',
    'Are any values abnormal?',
    'What should I do next?',
    'Explain in simple terms',
  ]

  return (
    <div style={{
      background:'var(--surface)', border:'1px solid var(--border)',
      borderRadius:16, display:'flex', flexDirection:'column',
      height:'100%', overflow:'hidden',
    }}>
      {/* header */}
      <div style={{
        padding:'13px 18px', borderBottom:'1px solid var(--border)',
        display:'flex', alignItems:'center', gap:8, flexShrink:0,
      }}>
        <div style={{
          width:7,height:7,borderRadius:'50%',background:'#10b981',
          boxShadow:'0 0 10px #10b981aa',flexShrink:0,
        }}/>
        <span style={{fontFamily:'var(--font-display)',fontWeight:700,fontSize:13,color:'var(--text)'}}>
          Chat with your Report
        </span>
        {report && (
          <span style={{
            marginLeft:'auto', fontSize:10, color:'var(--muted)',
            textTransform:'uppercase', letterSpacing:'0.06em',
          }}>
            {persona === 'patient' ? '👤 Patient Mode' : '🩺 Specialist Mode'}
          </span>
        )}
      </div>

      {/* messages area */}
      <div style={{flex:1, overflowY:'auto', padding:'14px 14px 8px'}}>
        {messages.length === 0 && !loading && (
          <div style={{textAlign:'center',padding:'24px 0 16px',animation:'slide-up 0.4s ease'}}>
            <div style={{
              width:44,height:44,borderRadius:12,margin:'0 auto 12px',
              background:'linear-gradient(135deg,#00d4ff12,#7c3aed12)',
              border:'1px solid var(--border)',
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>
              <MessageCircle size={18} color="var(--muted)"/>
            </div>
            <p style={{color:'var(--muted)',fontSize:13,marginBottom:16}}>
              {report
                ? `Ask anything about your ${report.type} report`
                : 'Upload a report to start chatting'}
            </p>
            {report && (
              <div style={{display:'flex',flexWrap:'wrap',gap:6,justifyContent:'center'}}>
                {STARTERS.map(s=>(
                  <button key={s} className="starter-btn" onClick={()=>send(s)} style={{
                    padding:'6px 12px',borderRadius:20,
                    border:'1px solid var(--border2)',background:'var(--surface2)',
                    color:'var(--text2)',fontSize:12,cursor:'pointer',
                    transition:'all 0.2s',fontFamily:'var(--font-body)',
                  }}>{s}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((m,i) => (
          <Bubble key={i} msg={m} isNew={i === newMsgIdx} />
        ))}

        {loading && (
          <div style={{display:'flex',alignItems:'center',gap:8,paddingLeft:2,marginBottom:10}}>
            <div style={{
              width:26,height:26,borderRadius:7,flexShrink:0,
              background:'linear-gradient(135deg,#00d4ff18,#7c3aed18)',
              border:'1px solid var(--border2)',
              display:'flex',alignItems:'center',justifyContent:'center',
            }}>
              <Brain size={13} color="#00d4ff"/>
            </div>
            <div style={{display:'flex',gap:5,alignItems:'center'}}>
              {[0,1,2].map(i=>(
                <div key={i} style={{
                  width:6,height:6,borderRadius:'50%',background:'#00d4ff',
                  animation:'blink 1.2s ease infinite',
                  animationDelay:`${i*0.2}s`,
                }}/>
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      {/* input area */}
      <div style={{padding:'10px 14px 12px',borderTop:'1px solid var(--border)',flexShrink:0}}>
        <div
          className="chat-input-wrap"
          style={{
            display:'flex',gap:8,
            background:'var(--bg)',
            border:'1px solid var(--border2)',
            borderRadius:12,padding:'8px 10px',
            transition:'border-color 0.2s, box-shadow 0.2s',
          }}
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={e=>setInput(e.target.value)}
            onKeyDown={e=>{
              if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();send()}
            }}
            placeholder={report ? 'Ask about your report…' : 'Upload a report first…'}
            disabled={!report||loading}
            rows={1}
            style={{
              flex:1,background:'transparent',border:'none',outline:'none',
              color:'var(--text)',fontSize:13.5,resize:'none',
              fontFamily:'var(--font-body)',lineHeight:1.5,
              maxHeight:100,overflowY:'auto',
            }}
          />
          <button
            className="send-btn"
            onClick={()=>send()}
            disabled={!report||!input.trim()||loading}
            style={{
              width:32,height:32,borderRadius:8,border:'none',cursor:'pointer',
              background: (report&&input.trim()&&!loading)
                ? 'linear-gradient(135deg,#00d4ff,#0099bb)'
                : 'var(--border)',
              display:'flex',alignItems:'center',justifyContent:'center',
              transition:'all 0.2s',flexShrink:0,alignSelf:'flex-end',
            }}
          >
            {loading
              ? <Loader2 size={13} color="var(--muted)" style={{animation:'spin 1s linear infinite'}}/>
              : <Send size={13} color={(report&&input.trim()&&!loading)?'#060a10':'var(--muted)'}/>
            }
          </button>
        </div>
        <p style={{fontSize:10,color:'#2a3d54',marginTop:6,textAlign:'center'}}>
          Not a substitute for professional medical advice · ⚕️
        </p>
      </div>
    </div>
  )
}

// ─── TIMELINE SIDEBAR ─────────────────────────────────────────────────────────
function Timeline({ reports, active, onSelect }) {
  if (reports.length === 0) return null
  return (
    <div style={{marginTop:20}}>
      <p style={{
        fontSize:10,fontWeight:700,color:'var(--muted)',
        letterSpacing:'0.1em',textTransform:'uppercase',
        marginBottom:10,paddingLeft:4,
      }}>Medical Timeline</p>
      <div style={{position:'relative',paddingLeft:18}}>
        <div style={{
          position:'absolute',left:5,top:0,bottom:0,width:1,
          background:'linear-gradient(to bottom,#00d4ff33,transparent)',
        }}/>
        {reports.map((r,i) => {
          const color = REPORT_COLORS[r.type] || '#94a3b8'
          return (
            <div key={i} onClick={()=>onSelect(i)} style={{position:'relative',marginBottom:6,cursor:'pointer'}}>
              <div style={{
                position:'absolute',left:-16,top:9,
                width:7,height:7,borderRadius:'50%',
                background:active===i?color:'var(--surface2)',
                border:`1.5px solid ${color}`,
                boxShadow:active===i?`0 0 8px ${color}88`:'none',
                transition:'all 0.2s',
              }}/>
              <ReportCard report={r} active={active===i} onClick={()=>onSelect(i)}/>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ─── EMPTY STATE ──────────────────────────────────────────────────────────────
function EmptyState() {
  const features = [
    { icon:<Dna size={16}/>, color:'#00d4ff', label:'CBC & Blood Panel' },
    { icon:<Heart size={16}/>, color:'#f43f5e', label:'Cardiac Markers' },
    { icon:<Waves size={16}/>, color:'#06b6d4', label:'Thyroid Profile' },
    { icon:<FlaskConical size={16}/>, color:'#f59e0b', label:'Liver Function' },
    { icon:<BarChart3 size={16}/>, color:'#10b981', label:'Lipid Profile' },
    { icon:<Microscope size={16}/>, color:'#7c3aed', label:'Kidney Function' },
  ]

  return (
    <div style={{
      flex:1,display:'flex',flexDirection:'column',
      alignItems:'center',justifyContent:'center',
      textAlign:'center',padding:'40px 20px',
      animation:'slide-up 0.5s ease',
    }}>
      {/* icon */}
      <div style={{
        width:80,height:80,borderRadius:20,margin:'0 auto 24px',
        background:'linear-gradient(135deg,#00d4ff12,#7c3aed12)',
        border:'1px solid var(--border2)',
        display:'flex',alignItems:'center',justifyContent:'center',
        position:'relative',
      }}>
        <ScanLine size={36} color="#00d4ff" style={{opacity:0.7}}/>
        <div style={{
          position:'absolute',inset:-1,borderRadius:20,
          background:'linear-gradient(135deg,#00d4ff22,transparent,#7c3aed22)',
          animation:'gradient-shift 4s ease infinite',
          backgroundSize:'200% 200%',
        }}/>
      </div>

      <h1 style={{
        fontFamily:'var(--font-display)',fontSize:26,fontWeight:800,
        background:'linear-gradient(90deg,#00d4ff,#7c3aed,#10b981)',
        WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',
        marginBottom:10,lineHeight:1.2,
        backgroundSize:'200% auto',
        animation:'gradient-shift 5s ease infinite',
      }}>
        Medical Document<br/>Intelligence
      </h1>

      <p style={{color:'var(--muted)',maxWidth:340,lineHeight:1.85,marginBottom:28,fontSize:14}}>
        Upload any lab report for instant AI-powered insights — explained in plain language or clinical detail.
      </p>

      <div style={{
        display:'grid',gridTemplateColumns:'1fr 1fr 1fr',gap:8,maxWidth:400,
      }}>
        {features.map(({icon,color,label})=>(
          <div key={label} style={{
            padding:'10px 12px',borderRadius:10,textAlign:'left',
            background:'var(--surface)',border:'1px solid var(--border)',
            display:'flex',alignItems:'center',gap:8,
          }}>
            <span style={{color,opacity:0.8}}>{icon}</span>
            <span style={{fontSize:11,color:'var(--text2)',fontWeight:500}}>{label}</span>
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

  const activeReport = activeIdx !== null ? reports[activeIdx] : null

  const handleUpload = useCallback(async (formData) => {
    setUploadLoading(true); setUploadError(null)
    try {
      const { data } = await axios.post('/api/upload', formData)
      if (data.success) {
        setReports(prev => {
          const next = [...prev, { ...data }]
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
      <GlobalStyles/>
      <div style={{ minHeight:'100vh', background:'var(--bg)', position:'relative' }}>
        <Background />

        {/* ── HEADER ── */}
        <header style={{
          position:'sticky',top:0,zIndex:100,
          background:'#060a10ee',backdropFilter:'blur(16px)',
          borderBottom:'1px solid var(--border)',
          padding:'0 24px',height:54,
          display:'flex',alignItems:'center',justifyContent:'space-between',
        }}>
          <div style={{display:'flex',alignItems:'center',gap:10}}>
            <div style={{
              width:32,height:32,borderRadius:9,
              background:'linear-gradient(135deg,#00d4ff,#0066cc)',
              display:'flex',alignItems:'center',justifyContent:'center',
              boxShadow:'0 0 18px #00d4ff44',
            }}>
              <Activity size={16} color="#fff"/>
            </div>
            <span style={{
              fontFamily:'var(--font-display)',fontWeight:800,fontSize:16,
              background:'linear-gradient(90deg,#00d4ff,#7c3aed)',
              WebkitBackgroundClip:'text',WebkitTextFillColor:'transparent',
            }}>HealthChain <span style={{fontWeight:400,color:'var(--muted)',WebkitTextFillColor:'var(--muted)'}}>AI</span></span>
          </div>

          <div style={{display:'flex',alignItems:'center',gap:16}}>
            {activeReport && (
              <div style={{
                display:'flex',alignItems:'center',gap:6,
                padding:'4px 12px',borderRadius:20,
                background:'#10b98112',border:'1px solid #10b98125',
              }}>
                <CheckCircle size={11} color="#10b981"/>
                <span style={{fontSize:11,color:'#10b981',fontWeight:600,
                  maxWidth:180,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>
                  {activeReport.filename}
                </span>
              </div>
            )}
            <div style={{display:'flex',alignItems:'center',gap:5}}>
              <div style={{
                width:6,height:6,borderRadius:'50%',background:'#10b981',
                boxShadow:'0 0 8px #10b981',
              }}/>
              <span style={{fontSize:11,color:'var(--muted)'}}>Groq · Llama</span>
            </div>
          </div>
        </header>

        {/* ── MAIN GRID ── */}
        <div style={{
          maxWidth:1300,margin:'0 auto',padding:'20px 20px 24px',
          display:'grid',
          gridTemplateColumns:'260px 1fr',
          gap:16,
          minHeight:'calc(100vh - 54px)',
          position:'relative',zIndex:1,
        }}>

          {/* ── SIDEBAR ── */}
          <aside style={{display:'flex',flexDirection:'column',gap:0,minWidth:0}}>

            {/* Upload section */}
            <div style={{marginBottom:14}}>
              <p style={{
                fontSize:10,fontWeight:700,color:'var(--muted)',
                letterSpacing:'0.1em',textTransform:'uppercase',marginBottom:8,
              }}>Upload Report</p>
              <UploadZone onUpload={handleUpload} loading={uploadLoading}/>
              {uploadError && (
                <div style={{
                  marginTop:8,padding:'8px 10px',borderRadius:8,
                  background:'#f43f5e10',border:'1px solid #f43f5e25',
                  display:'flex',gap:6,alignItems:'center',
                }}>
                  <AlertTriangle size={11} color="var(--danger)"/>
                  <p style={{color:'var(--danger)',fontSize:11}}>{uploadError}</p>
                </div>
              )}
            </div>

            {/* Stats */}
            {reports.length > 0 && (
              <div style={{display:'flex',gap:8,marginBottom:14}}>
                <StatCard icon={<FileText size={12}/>} label="Reports" value={reports.length} color="#00d4ff" delay={0}/>
                <StatCard icon={<Activity size={12}/>} label="Types" value={[...new Set(reports.map(r=>r.type))].length} color="#10b981" delay={0.05}/>
                <StatCard icon={<Shield size={12}/>} label="Safe" value="✓" color="#7c3aed" delay={0.1}/>
              </div>
            )}

            {/* Timeline */}
            <Timeline reports={reports} active={activeIdx} onSelect={setActiveIdx}/>

            {/* Empty timeline */}
            {reports.length === 0 && (
              <div style={{
                marginTop:16,padding:16,borderRadius:12,
                background:'var(--surface)',border:'1px dashed var(--border)',
                textAlign:'center',
              }}>
                <Clock size={20} color="var(--border2)" style={{margin:'0 auto 8px'}}/>
                <p style={{fontSize:12,color:'#2a3d54',lineHeight:1.7}}>
                  Your medical timeline appears here after uploading reports.
                </p>
              </div>
            )}
          </aside>

          {/* ── MAIN CONTENT ── */}
          <main style={{
            display:'flex',flexDirection:'column',gap:14,
            minHeight:0,
          }}>
            {activeReport ? (
              <>
                {/* Active report banner */}
                <div style={{
                  padding:'10px 16px',borderRadius:12,
                  background:'linear-gradient(90deg,#00d4ff08,transparent)',
                  border:'1px solid var(--border)',
                  display:'flex',alignItems:'center',gap:10,
                  animation:'slide-up 0.3s ease',
                  flexShrink:0,
                }}>
                  <div style={{
                    width:6,height:6,borderRadius:'50%',
                    background: REPORT_COLORS[activeReport.type] || '#94a3b8',
                    boxShadow:`0 0 8px ${REPORT_COLORS[activeReport.type] || '#94a3b8'}`,
                    flexShrink:0,
                  }}/>
                  <span style={{fontSize:13,color:'var(--text2)'}}>
                    Viewing: <strong style={{color:'var(--text)',fontWeight:600}}>{activeReport.filename}</strong>
                    <span style={{color:'var(--muted)',fontSize:11,marginLeft:8}}>{activeReport.type}</span>
                  </span>
                  <button onClick={()=>setActiveIdx(null)} style={{
                    marginLeft:'auto',background:'transparent',border:'none',
                    cursor:'pointer',color:'var(--muted)',display:'flex',
                    alignItems:'center',padding:2,borderRadius:4,
                    transition:'color 0.2s',
                  }}
                  onMouseEnter={e=>e.currentTarget.style.color='var(--text)'}
                  onMouseLeave={e=>e.currentTarget.style.color='var(--muted)'}
                  >
                    <X size={14}/>
                  </button>
                </div>

                {/* Summary */}
                <div style={{flexShrink:0}}>
                  <SummaryPanel
                    report={activeReport}
                    persona={persona}
                    onPersonaChange={setPersona}
                  />
                </div>

                {/* Chat — takes remaining space */}
                <div style={{flex:1,minHeight:360}}>
                  <ChatPanel report={activeReport} persona={persona}/>
                </div>
              </>
            ) : (
              <EmptyState/>
            )}
          </main>
        </div>
      </div>
    </>
  )
}
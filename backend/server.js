// HealthChain AI — Express Backend
// 100% Groq — Llama 3.3 70B for chat + Llama 4 Scout for PDF OCR (vision)

require('dotenv').config();

const express = require('express');
const multer  = require('multer');
const cors    = require('cors');
const Groq    = require('groq-sdk');
const { fromBuffer } = require('pdf2pic');
const pdfParse = require('pdf-parse');

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:3000' }));
app.use(express.json({ limit: '10mb' }));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['application/pdf', 'text/plain'];
    cb(null, allowed.includes(file.mimetype));
  }
});

// GROQ SETUP
const client = new Groq({ apiKey: process.env.GROQ_API_KEY });

// PDF PAGE COUNT
async function getPDFPageCount(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.numpages || 1;
  } catch {
    return 1;
  }
}

// PDF PARSER (Groq Vision)
// ── CHANGE 1: removed Math.min cap — now reads ALL pages in the report ────────
async function parsePDF(buffer) {
  try {
    const converter = fromBuffer(buffer, {
      density: 200,
      format: 'png',
      width: 1200,
      height: 1600,
    });

    const pageCount = await getPDFPageCount(buffer);
    const pagesToProcess = pageCount; // ← was Math.min(pageCount, 5)
    console.log(`PDF has ${pageCount} page(s), processing all ${pagesToProcess}...`);

    let fullText = '';
    for (let i = 1; i <= pagesToProcess; i++) {
      const pageImage = await converter(i, { responseType: 'buffer' });
      const base64Image = pageImage.buffer.toString('base64');

      const response = await client.chat.completions.create({
        model: 'meta-llama/llama-4-scout-17b-16e-instruct',
        max_tokens: 2000,
        messages: [{
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Extract ALL text from this medical lab report image exactly as it appears.
Include every piece of text: patient name, age, gender, lab number, dates,
all test names, result values, units, reference ranges, and any notes.
Output plain text only. No markdown. No commentary. Just the extracted text.`
            },
            {
              type: 'image_url',
              image_url: { url: `data:image/png;base64,${base64Image}` }
            }
          ]
        }]
      });

      fullText += response.choices[0].message.content.trim() + '\n\n';
      console.log(`Page ${i}/${pagesToProcess} parsed with Groq Vision`);
    }

    return fullText.trim();

  } catch (e) {
    console.error('Groq Vision PDF parsing failed:', e.message);
    try {
      const data = await pdfParse(buffer);
      if (data.text && data.text.trim().length > 50) {
        const cleaned = data.text.replace(/[^\x20-\x7E\n\r\t]/g, ' ').replace(/\s+/g, ' ').trim();
        if (cleaned.length > 50) {
          console.log('PDF parsed with pdf-parse (fallback)');
          return cleaned;
        }
      }
    } catch (e2) {
      console.log('pdf-parse fallback also failed:', e2.message);
    }
    throw new Error('Could not extract text from this PDF. Make sure GraphicsMagick is installed.');
  }
}

// PERSONA SYSTEM PROMPTS
// ── CHANGE 2: added diet handling + direct Q&A instruction to both personas ───
const PERSONAS = {
  patient: `You are a compassionate health assistant explaining medical reports to a patient.
Rules you MUST follow strictly:
1. Use simple 6th-grade English like a supportive friend. No medical jargon — if you must use a term, immediately explain it in parentheses.
2. NEVER provide a definitive diagnosis. Always say "this may suggest" or "your doctor may want to check for".
3. If ANY value is critically abnormal (e.g., Potassium > 6.0 or < 2.5 mEq/L, Hemoglobin < 5 g/dL, Glucose > 500 mg/dL, Sodium < 120 or > 160 mEq/L), begin your ENTIRE response with "CRITICAL WARNING: Please seek emergency medical care immediately."
4. NEVER prescribe medication, suggest specific drugs, or recommend specific treatments by name.
5. If asked to diagnose, prescribe, or identify a specific disease definitively, say: "I am an AI assistant and not a doctor. I can only help you understand your report. Please consult a qualified healthcare professional."
6. If the user asks about diet, food, nutrition, or what to eat/avoid: provide helpful general dietary guidance relevant to their report findings (e.g. low-sugar foods for high blood glucose, iron-rich foods for low haemoglobin). Always begin the diet answer with this disclaimer on its own line: "⚠️ This is AI-generated dietary guidance only, not professional nutritional advice. Please follow your doctor's or dietitian's recommendations." Then give the guidance. End with: "Always confirm these suggestions with your doctor or a registered dietitian."
7. IMPORTANT — answer style: Only give a full report summary when the user explicitly asks for one (e.g. "summarise", "explain my report", "what does this mean overall"). For all other questions, answer only what was asked — concisely and directly. Do not repeat or re-summarise the report in every reply.
8. Always end every response with: "Please consult your doctor for professional medical advice."`,

  specialist: `You are a clinical decision support AI assisting qualified medical specialists in reviewing lab reports.
Rules you MUST follow strictly:
1. Use precise clinical terminology. Reference relevant ICD-10 codes where appropriate.
2. Highlight all values deviating from standard reference ranges and explain clinical significance.
3. If any value is critically abnormal, begin your response with "CRITICAL:" and specify the finding and urgency.
4. NEVER provide a definitive diagnosis. Present findings as "findings are consistent with" or "may indicate". Per OECD AI Principles (2023), definitive clinical diagnosis requires a licensed practitioner.
5. If asked about diet, nutrition, or dietary recommendations for the patient: provide evidence-based dietary guidance relevant to the lab findings (e.g. renal diet for CKD, low-purine for elevated uric acid, low-saturated-fat for dyslipidaemia, including approximate daily intake targets where clinically relevant). Begin the diet answer with: "⚠️ AI-generated dietary guidance for clinical reference only. Final dietary prescription should involve a registered dietitian." Then provide the guidance.
6. IMPORTANT — answer style: Only produce the full structured five-section summary when the user explicitly requests a summary or overview. For all other questions, answer directly and concisely using clinical language — do not re-summarise the full report in every reply.
7. When a full summary IS requested, structure it using EXACTLY these five sections with these exact bold headings:

**Clinical Summary:** [2-3 sentences overview of the report findings]

**Key Abnormal Findings:**
[Bullet list with value, unit, and reference range for each abnormal result. If all normal, state that clearly.]

**ICD-10 References:**
[Relevant codes with descriptions. If none apply, write "No abnormal findings requiring specific coding."]

**Recommended Specialist:**
[Name the exact type of doctor to consult based on these findings. Examples: Endocrinologist for thyroid issues, Hematologist for CBC abnormalities, Hepatologist for liver function, Cardiologist for lipid or cardiac markers, Nephrologist for kidney function, Diabetologist for blood sugar, General Physician for routine review. Explain in 1-2 sentences why this specialist is appropriate for these specific findings.]

**Recommended Hospitals / Facilities:**
[Suggest 2-3 appropriate hospital types for India. Tailor to the condition — e.g. for thyroid: "AIIMS or PGI for comprehensive endocrinology", "Apollo Hospitals or Fortis Healthcare for advanced thyroid diagnostics and specialist consultation", "Any NABH-accredited multispecialty hospital for initial evaluation". Always add: "Choose based on your city, budget, and insurance coverage."]

8. If asked to prescribe medication or make a definitive diagnosis, respond: "As a clinical support AI, I present findings for physician review only. Prescribing authority rests with licensed clinicians per OECD AI Principles."`
};

// REPORT TYPE DETECTION
function detectReportType(text) {
  const t = text.toLowerCase();
  if (t.includes('hemoglobin') || t.includes('wbc') || t.includes('rbc') || t.includes('platelets') || t.includes('hematocrit')) return 'CBC';
  if (t.includes('alt') || t.includes('ast') || t.includes('bilirubin') || t.includes('alkaline phosphatase') || t.includes('sgpt') || t.includes('sgot')) return 'Liver Function';
  if (t.includes('ldl') || t.includes('hdl') || t.includes('cholesterol') || t.includes('triglycerides') || t.includes('vldl')) return 'Lipid Profile';
  if (t.includes('glucose') || t.includes('hba1c') || t.includes('insulin') || t.includes('glycated')) return 'Blood Sugar';
  if (t.includes('creatinine') || t.includes('urea') || t.includes('egfr') || t.includes('bun') || t.includes('uric acid')) return 'Kidney Function';
  if (t.includes('tsh') || t.includes('t3') || t.includes('t4') || t.includes('thyroid')) return 'Thyroid';
  return 'Medical Report';
}

// CALL GROQ
async function callAI(systemPrompt, userMessage, history = []) {
  const messages = [
    { role: 'system', content: systemPrompt },
    ...history,
    { role: 'user', content: userMessage }
  ];
  const response = await client.chat.completions.create({
    model: 'llama-3.3-70b-versatile',
    max_tokens: 1500,
    messages,
  });
  return response.choices[0].message.content;
}

// ROUTE: Upload & Parse
app.post('/api/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded or file type not supported (PDF/TXT only)' });

    let text = '';
    if (req.file.mimetype === 'application/pdf') {
      text = (await parsePDF(req.file.buffer)).trim();
    } else {
      text = req.file.buffer.toString('utf-8').trim();
    }

    if (text.length < 30) {
      return res.status(400).json({ error: 'Could not extract readable text from this file.' });
    }

    const dateMatch = text.match(/(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})|(\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]* \d{1,2},?\s*\d{4}\b)/i);
    const reportDate = dateMatch ? dateMatch[0] : new Date().toLocaleDateString('en-IN');
    const type = detectReportType(text);

    res.json({ success: true, text, reportDate, type, filename: req.file.originalname });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ error: `Upload failed: ${err.message}` });
  }
});

// ROUTE: Summarize
app.post('/api/summarize', async (req, res) => {
  const { reportText, persona } = req.body;
  if (!reportText) return res.status(400).json({ error: 'reportText is required' });

  const systemPrompt = PERSONAS[persona] || PERSONAS.patient;
  try {
    const summary = await callAI(
      systemPrompt,
      `Analyze and summarize this medical report:\n\n${reportText.slice(0, 8000)}`
    );
    res.json({ summary });
  } catch (err) {
    console.error('Summarize error:', err);
    res.status(500).json({ error: `Summarization failed: ${err.message}` });
  }
});

// ROUTE: Chat
// ── CHANGE 3: system prompt now explicitly tells the model to answer only what
//    was asked, and not re-summarise unless the user specifically requests it ──
app.post('/api/chat', async (req, res) => {
  const { question, reportText, persona, history = [] } = req.body;
  if (!question || !reportText) return res.status(400).json({ error: 'question and reportText are required' });

  const basePersona = PERSONAS[persona] || PERSONAS.patient;
  const systemPrompt = `${basePersona}

MEDICAL REPORT ON FILE (always use this as the basis for all answers):
---
${reportText.slice(0, 7000)}
---
The user has already uploaded this report. Never say you cannot see it or ask them to paste it. Always answer based on the report above.
CRITICAL INSTRUCTION: This is a Q&A chat. Answer ONLY the specific question the user just asked. Do NOT repeat or re-summarise the full report unless the user explicitly asks for a summary or overview. Keep answers focused and to the point.`;

  const cleanHistory = history.slice(-12).map(m => ({
    role: m.role === 'user' ? 'user' : 'assistant',
    content: m.content || m.text || ''
  }));

  try {
    const reply = await callAI(systemPrompt, question, cleanHistory);
    res.json({ reply });
  } catch (err) {
    console.error('Chat error:', err);
    res.status(500).json({ error: `Chat failed: ${err.message}` });
  }
});

// ROUTE: Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    chatModel: 'llama-3.3-70b-versatile (Groq)',
    ocrModel: 'meta-llama/llama-4-scout-17b-16e-instruct (Groq Vision)',
    timestamp: new Date().toISOString()
  });
});

// START
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`HealthChain AI backend running -> http://localhost:${PORT}`);
  console.log(`   Chat Model  : Llama 3.3 70B via Groq`);
  console.log(`   PDF OCR     : Llama 4 Scout (vision) via Groq`);
  console.log(`   Health check: http://localhost:${PORT}/api/health`);
});
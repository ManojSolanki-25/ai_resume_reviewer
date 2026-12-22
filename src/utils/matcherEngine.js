// Pure, framework-free matching engine. No React, no I/O – trivially unit-testable
// and portable to a Node/Express backend later without changes.

const SKILLS = [
  ['React', ['react', 'reactjs', 'react.js']],
  ['TypeScript', ['typescript']],
  ['JavaScript', ['javascript', 'es6', 'ecmascript']],
  ['Redux', ['redux', 'redux toolkit', 'rtk']],
  ['Next.js', ['next.js', 'nextjs']],
  ['React Router', ['react router', 'react-router']],
  ['State Management', ['state management', 'context api', 'zustand', 'mobx']],
  ['Node.js', ['node.js', 'nodejs', 'node']],
  ['Express', ['express.js', 'expressjs']],
  ['MongoDB', ['mongodb', 'mongoose']],
  ['SQL', ['sql', 'postgresql', 'postgres', 'mysql']],
  ['GraphQL', ['graphql', 'apollo']],
  ['REST APIs', ['restful', 'rest api', 'rest apis']],
  ['WebSockets', ['websocket', 'websockets', 'socket.io']],
  ['HTML', ['html', 'html5']],
  ['CSS', ['css', 'css3']],
  ['Tailwind CSS', ['tailwind', 'tailwindcss', 'tailwind css']],
  ['Sass', ['sass', 'scss']],
  ['Responsive Design', ['responsive', 'responsive design', 'mobile-first']],
  ['Accessibility', ['accessibility', 'a11y', 'wcag', 'aria']],
  ['Jest', ['jest']],
  ['React Testing Library', ['react testing library', 'rtl']],
  ['Cypress', ['cypress', 'playwright']],
  ['Testing', ['unit testing', 'integration testing', 'testing', 'tdd']],
  ['Docker', ['docker', 'containerization', 'containers']],
  ['Kubernetes', ['kubernetes', 'k8s']],
  ['CI/CD', ['ci/cd', 'ci-cd', 'cicd', 'github actions', 'jenkins', 'gitlab ci']],
  ['AWS', ['aws', 'amazon web services', 's3', 'ec2', 'lambda']],
  ['Git', ['git', 'github', 'gitlab']],
  ['Vite/Webpack', ['vite', 'webpack']],
  ['Storybook', ['storybook']],
  ['Design Systems', ['design system', 'design systems', 'component library']],
  ['Performance', ['performance optimization', 'web performance', 'lighthouse', 'core web vitals', 'code splitting', 'lazy loading']],
  ['Microservices', ['microservices']],
  ['Python', ['python']],
  ['Java', ['java']],
  ['Figma', ['figma']],
  ['Agile', ['agile', 'scrum', 'kanban']],
  ['Jira', ['jira']],
]

const SOFT = [
  ['Communication', ['communication', 'communicate', 'communicator', 'articulate']],
  ['Collaboration', ['collaboration', 'collaborate', 'collaborative', 'cross-functional', 'teamwork', 'team player']],
  ['Leadership', ['leadership', 'led', 'lead', 'mentor', 'mentoring', 'mentorship']],
  ['Ownership', ['ownership', 'owned', 'own', 'self-starter', 'proactive', 'initiative']],
  ['Problem Solving', ['problem solving', 'problem-solving', 'analytical', 'troubleshooting']],
  ['Adaptability', ['adaptable', 'adaptability', 'fast-paced', 'quick learner', 'learn quickly']],
  ['Time Management', ['time management', 'prioritize', 'deadlines']],
  ['Attention to Detail', ['attention to detail', 'detail-oriented']],
]

export const STRONG_VERBS = new Set(
  `built developed designed implemented led architected optimized reduced increased improved delivered launched migrated
  automated created engineered integrated refactored mentored streamlined scaled shipped owned drove established spearheaded
  collaborated deployed resolved revamped enhanced boosted cut managed introduced rebuilt modernized orchestrated analyzed
  configured authored initiated accelerated transformed`.split(/\s+/),
)

const WEAK_RE = /^(was |were )?(responsible for|worked on|working on|helped|involved in|tasked with|in charge of|used|did|made|handled|assisted)\b/i

const NICE_RE = /nice[- ]to[- ]have|good to have|bonus|preferred|plus|optional|desirable|a plus/i
const MUST_RE = /requirement|must|responsibilit|qualification|required|looking for|what you|you will|skills/i

const HEADINGS = {
  summary: /^(professional )?(summary|profile|objective|about( me)?)$/i,
  experience: /^(work |professional |relevant )?(experience|employment( history)?)$/i,
  skills: /^(technical |key )?skills( & tools)?$|^core competencies$|^tech stack$/i,
  projects: /^(personal |key |side )?projects$/i,
  education: /^education$/i,
  other: /^(certifications?|achievements|awards)$/i,
}

// ---------- low-level helpers ----------
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')
const reCache = new Map()

export function buildAliasRegex(aliases, flags = 'i') {
  const key = aliases.join('|') + flags
  if (!reCache.has(key)) {
    const body = [...aliases].sort((a, b) => b.length - a.length).map(escapeRe).join('|')
    reCache.set(key, new RegExp(`(?<![a-z0-9+#])(?:${body})(?![a-z0-9+#])`, flags))
  }
  return reCache.get(key)
}

const hasTerm = (text, aliases) => buildAliasRegex(aliases).test(text)
const wordCount = (t) => (t.trim() ? t.trim().split(/\s+/).length : 0)
const BULLET_RE = /^\s*[-•*–▪●◦]\s+/
const stripBullet = (l) => l.replace(BULLET_RE, '').trim()
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
const statusOf = (n) => (n >= 75 ? 'good' : n >= 50 ? 'okay' : 'weak')

// ---------- JD keyword extraction ----------
export function extractJdTerms(jd) {
  const lines = jd.split(/\n/)
  let niceZone = false
  const tech = new Map()
  const soft = new Map()

  for (const raw of lines) {
    const line = raw.trim()
    if (!line) continue
    const isHeading = line.length < 60 && !BULLET_RE.test(line)
    if (isHeading && NICE_RE.test(line)) niceZone = true
    else if (isHeading && MUST_RE.test(line)) niceZone = false
    const nice = niceZone || NICE_RE.test(line)

    for (const [label, aliases] of SKILLS) {
      if (hasTerm(line, aliases)) {
        const e = tech.get(label) ?? { label, aliases, must: false }
        e.must ||= !nice
        tech.set(label, e)
      }
    }
    for (const [label, aliases] of SOFT) {
      if (hasTerm(line, aliases) && !soft.has(label)) soft.set(label, { label, aliases })
    }
  }
  const all = [...tech.values()]
  return {
    must: all.filter((t) => t.must),
    nice: all.filter((t) => !t.must),
    soft: [...soft.values()],
  }
}

// ---------- resume parsing ----------
export function parseSections(resume) {
  const sections = { header: '', summary: '', experience: '', skills: '', projects: '', education: '', other: '' }
  let current = 'header'
  for (const line of resume.split(/\n/)) {
    const clean = line.trim().replace(/^#+\s*/, '').replace(/[:\-–—_=\s]+$/, '')
    const hit = clean.length > 0 && clean.length < 36 ? Object.entries(HEADINGS).find(([, re]) => re.test(clean)) : null
    if (hit) current = hit[0]
    else sections[current] += line + '\n'
  }
  return sections
}

const bulletsOf = (text) => text.split(/\n/).filter((l) => BULLET_RE.test(l)).map(stripBullet)

// ---------- bullet rewriting (rule-based stand-in for an LLM) ----------
const GERUND = {
  developing: 'Developed', building: 'Built', creating: 'Created', maintaining: 'Maintained', managing: 'Managed',
  designing: 'Designed', implementing: 'Implemented', testing: 'Tested', writing: 'Wrote', fixing: 'Fixed', improving: 'Improved',
  deploying: 'Deployed', handling: 'Managed', integrating: 'Integrated', optimizing: 'Optimized',
}
const RULES = [
  [/^(?:was |were )?responsible for (\w+ing)\b\s*/i, (_, g) => (GERUND[g.toLowerCase()] ?? cap(g)) + ' '],
  [/^(?:was |were )?responsible for\s+/i, () => 'Owned '],
  [/^(?:worked on|working on) (\w+ing)\b\s*/i, (_, g) => (GERUND[g.toLowerCase()] ?? 'Drove ' + g.toLowerCase() + ' of') + ' '],
  [/^(?:worked on|working on)\s+/i, () => 'Built '],
  [/^helped the team (\w+)\b/i, (_, v) => `Partnered with the team to ${v}`],
  [/^(?:helped|assisted)(?: to| with| in)?\s+/i, () => 'Contributed to '],
  [/^involved in\s+/i, () => 'Contributed to '],
  [/^(?:tasked with|in charge of)\s+/i, () => 'Owned '],
  [/^used\s+/i, () => 'Leveraged '],
  [/^(?:did|made)\s+/i, () => 'Delivered '],
  [/^handled\s+/i, () => 'Managed '],
]

function metricHint(text) {
  if (/load|speed|performance|optimi|fast/i.test(text)) return 'e.g. cutting load time by 30%'
  if (/test|coverage|bug|quality/i.test(text)) return 'e.g. raising test coverage to 85%'
  if (/api|backend|server|service/i.test(text)) return 'e.g. serving 10k+ requests/day'
  if (/team|mentor|review/i.test(text)) return 'e.g. for a team of 6 engineers'
  return 'e.g. impacting 5k+ monthly users'
}

export function rewriteBullet(original) {
  let text = stripBullet(original).replace(/[.;]+$/, '')
  for (const [re, fn] of RULES) {
    if (re.test(text)) {
      text = text.replace(re, fn)
      break
    }
  }
  text = cap(text)
  if (!/\d/.test(text)) text += `, [add metric – ${metricHint(text)}]`
  return text
}

function auditBullet(bullet) {
  const first = bullet.split(/\s+/)[0]?.toLowerCase().replace(/[^a-z]/g, '') ?? ''
  const strong = STRONG_VERBS.has(first)
  const metric = /\d/.test(bullet)
  const weak = WEAK_RE.test(bullet)
  const reasons = []
  if (weak) reasons.push(`Weak opener “${bullet.match(WEAK_RE)[0].trim()}”`)
  else if (!strong) reasons.push('Doesn’t start with a strong action verb')
  if (!metric) reasons.push('No measurable impact (numbers, %, scale)')
  return { strong, metric, weak, reasons }
}

// ---------- main entry ----------
export function analyzeMatch(resume, jd) {
  const resumeLower = resume.toLowerCase()
  const terms = extractJdTerms(jd)
  const mark = (list, weight) => {
    const items = list.map((t) => ({ label: t.label, aliases: t.aliases, found: hasTerm(resumeLower, t.aliases), impact: 0 }))
    return { items, weight }
  }
  const cats = { must: mark(terms.must, 65), nice: mark(terms.nice, 20), soft: mark(terms.soft, 15) }
  const active = Object.values(cats).filter((c) => c.items.length)
  const totalWeight = active.reduce((s, c) => s + c.weight, 0) || 1

  let score = 0
  for (const c of active) {
    const w = (c.weight / totalWeight) * 100
    const matched = c.items.filter((i) => i.found).length
    score += (w * matched) / c.items.length
    c.items.forEach((i) => (i.impact = Math.max(1, Math.round(w / c.items.length))))
  }
  if (!active.length) score = 0

  const keywords = { must: cats.must.items, nice: cats.nice.items, soft: cats.soft.items }
  const techAll = [...keywords.must, ...keywords.nice]
  const missingTech = keywords.must.filter((k) => !k.found).concat(keywords.nice.filter((k) => !k.found))

  // ----- section health -----
  const sec = parseSections(resume)
  const sections = []

  {
    const tips = []
    const words = wordCount(sec.summary)
    let s = 0
    if (!words) tips.push('Add a 2–3 line summary tailored to this role.')
    else {
      s = 35
      s += words >= 25 && words <= 80 ? 30 : 12
      const hits = [...techAll, ...keywords.soft].filter((k) => hasTerm(sec.summary.toLowerCase(), k.aliases)).length
      s += Math.min(hits, 3) * 11.6
      if (words < 25) tips.push('Summary is thin – aim for 25–80 words.')
      if (words > 80) tips.push('Summary is long – trim to 2–3 lines.')
      if (hits < 2) tips.push('Mention 2–3 of the role’s key technologies up front.')
    }
    sections.push({ id: 'summary', label: 'Summary', score: Math.round(Math.min(s, 100)), tips })
  }

  const expBullets = bulletsOf(sec.experience)
  const projBullets = bulletsOf(sec.projects)
  const audits = (list) => list.map((b) => auditBullet(b))

  {
    const tips = []
    const a = audits(expBullets)
    let s = 0
    if (!sec.experience.trim()) tips.push('No Experience section detected – use a heading like “Experience”.')
    else if (!a.length) {
      s = 15
      tips.push('Use bullet points (starting with - or •) for each achievement.')
    } else {
      const strong = a.filter((x) => x.strong).length / a.length
      const metric = a.filter((x) => x.metric).length / a.length
      s = 20 + strong * 40 + metric * 40
      if (strong < 0.8) tips.push(`${Math.round((1 - strong) * 100)}% of bullets lack a strong action verb.`)
      if (metric < 0.6) tips.push('Quantify impact – only ' + Math.round(metric * 100) + '% of bullets contain numbers.')
    }
    sections.push({ id: 'experience', label: 'Experience', score: Math.round(s), tips })
  }

  {
    const tips = []
    let s = 0
    if (!sec.skills.trim()) tips.push('No Skills section detected – add one listing your core stack.')
    else {
      const lower = sec.skills.toLowerCase()
      const relevant = techAll
      const ratio = relevant.length ? relevant.filter((k) => hasTerm(lower, k.aliases)).length / relevant.length : 0.7
      s = 25 + ratio * 75
      const miss = missingTech.slice(0, 3).map((k) => k.label)
      if (miss.length) tips.push(`Missing from the role: ${miss.join(', ')}.`)
    }
    sections.push({ id: 'skills', label: 'Skills', score: Math.round(s), tips })
  }

  {
    const tips = []
    let s = 0
    if (!sec.projects.trim()) tips.push('Add 1–2 projects that showcase the role’s stack.')
    else {
      const a = audits(projBullets)
      const lines = sec.projects.split('\n').filter((l) => l.trim()).length
      s = 35 + Math.min(projBullets.length || lines, 4) * 8
      if (a.length) s += (a.filter((x) => x.metric).length / a.length) * 33
      else tips.push('Describe projects with bullets that state outcome + tech.')
      if (a.length && a.some((x) => !x.metric)) tips.push('Add numbers (users, speed, coverage) to project bullets.')
    }
    sections.push({ id: 'projects', label: 'Projects', score: Math.round(Math.min(s, 100)), tips })
  }

  sections.forEach((x) => (x.status = statusOf(x.score)))

  // ----- bullet rewrites -----
  const pool = [...expBullets, ...projBullets]
  const candidates = pool.length ? pool : bulletsOf(resume)
  const missingLabels = missingTech.map((k) => k.label)
  let weakBullets = 0
  const rewrites = []
  for (const original of candidates) {
    const a = auditBullet(original)
    if (!a.reasons.length) continue
    weakBullets++
    if (rewrites.length >= 8) continue
    const idx = rewrites.length
    rewrites.push({
      id: `b${idx}-${original.slice(0, 12).replace(/\W/g, '')}`,
      original,
      suggested: rewriteBullet(original),
      reasons: a.reasons,
      hint: missingLabels[idx] ? `If it’s true for this work, mention ${missingLabels[idx]} here.` : null,
      status: 'pending',
      edited: null,
      applied: false,
    })
  }

  return {
    analysis: {
      score: Math.round(score),
      keywords,
      sections,
      stats: { words: wordCount(resume), bullets: candidates.length, weakBullets },
    },
    rewrites,
  }
}

export const quickScore = (resume, jd) => analyzeMatch(resume, jd).analysis.score

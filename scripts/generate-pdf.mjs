// Generates public/<Name>_CV.pdf from src/data-provider/resume.json.
// Runs automatically from vite.config.js (on dev start, on resume.json change, and on build),
// or manually with: npm run pdf
import { createElement as h } from 'react'
import { Document, Page, Text, View, Link, StyleSheet, renderToFile } from '@react-pdf/renderer'
import { readFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const resumePath = path.join(root, 'src/data-provider/resume.json')

export function pdfFileName(resume) {
  return `${resume.basics.name.replace(/\s+/g, '_')}_CV.pdf`
}

const accent = '#1e90ff'
const muted = '#646464'
const heading = '#000000'
const roku = '#4f01a3' // official Roku Purple
const s = StyleSheet.create({
  page: { padding: 36, fontSize: 9.5, fontFamily: 'Helvetica', color: '#3e3e3e', lineHeight: 1.4 },
  name: { fontSize: 22, fontFamily: 'Helvetica-Bold', lineHeight: 1.15, marginBottom: 2, color: heading },
  label: { fontSize: 11.5, color: accent, marginTop: 2 },
  contacts: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 6, color: muted },
  contact: { marginRight: 12 },
  link: { color: accent, textDecoration: 'none' },
  section: { marginTop: 14 },
  h2: {
    fontSize: 9, fontFamily: 'Helvetica-Bold', color: heading, textTransform: 'uppercase', letterSpacing: 1,
    borderBottomWidth: 1.2, borderBottomColor: roku, paddingBottom: 3, marginBottom: 6,
  },
  item: { marginBottom: 8 },
  head: { flexDirection: 'row', justifyContent: 'space-between' },
  h3: { fontSize: 10.5, fontFamily: 'Helvetica-Bold', flexShrink: 1, paddingRight: 8, color: heading },
  org: { fontFamily: 'Helvetica', color: accent },
  date: { color: muted },
  small: { color: muted, marginTop: 1 },
  bullet: { flexDirection: 'row', marginTop: 1.5 },
  dot: { width: 10 },
  bulletText: { flex: 1 },
  tags: { color: muted, marginTop: 2, fontSize: 8.5 },
  skillRow: { flexDirection: 'row', marginBottom: 2 },
  skillName: { width: 105, fontFamily: 'Helvetica-Bold', color: heading },
  skillList: { flex: 1 },
})

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

function fmt(d) {
  if (!d) return 'Present'
  const [y, m] = d.split('-')
  return m ? `${MONTHS[+m - 1]} ${y}` : y
}
const range = (a, b) => `${fmt(a)} – ${fmt(b)}`
const strip = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')

// Long sections (Experience) may break across pages; short ones are kept whole with their heading.
const Section = (title, ...children) =>
  h(View, { style: s.section, wrap: title === 'Experience' || title === 'About' }, h(Text, { style: s.h2, minPresenceAhead: 60 }, title), ...children)

const Bullets = (items = []) =>
  items.map((t) => h(View, { key: t, style: s.bullet }, h(Text, { style: s.dot }, '•'), h(Text, { style: s.bulletText }, t)))

function CvDocument({ resume }) {
  const { basics, work = [], education = [], certificates = [], skills = [], languages = [] } = resume
  const location = [basics.location?.city, basics.location?.region, basics.location?.countryCode].filter(Boolean).join(', ')
  const sub = [basics.label, location, basics.remote].filter(Boolean).join('  ·  ')

  const contacts = [
    basics.email && { text: basics.email, href: `mailto:${basics.email}` },
    basics.url && { text: strip(basics.url), href: basics.url },
    ...(basics.profiles || []).map((p) => ({ text: strip(p.url), href: p.url })),
  ].filter(Boolean)

  return h(
    Document,
    { title: `${basics.name} – CV`, author: basics.name, subject: basics.label },
    h(
      Page,
      { size: 'A4', style: s.page },
      h(Text, { style: s.name }, basics.name),
      h(Text, { style: s.label }, sub),
      h(View, { style: s.contacts }, ...contacts.map((c) => h(Link, { key: c.href, src: c.href, style: [s.link, s.contact] }, c.text))),

      basics.summary && Section('About', h(Text, null, basics.summary), ...Bullets(basics.highlights)),

      work.length > 0 &&
        Section(
          'Experience',
          ...work.map((j) =>
            h(
              View,
              { key: j.name + j.startDate, style: s.item, wrap: false },
              h(View, { style: s.head },
                h(Text, { style: s.h3 }, j.position, h(Text, { style: s.org }, `  ·  ${j.name}`)),
                h(Text, { style: s.date }, range(j.startDate, j.endDate))),
              j.summary && h(Text, { style: s.small }, j.summary),
              ...Bullets(j.highlights),
              j.keywords?.length > 0 && h(Text, { style: s.tags }, j.keywords.join(' · ')),
            ),
          ),
        ),

      education.length > 0 &&
        Section('Education', ...education.map((e) =>
          h(View, { key: e.institution, style: [s.item, s.head], wrap: false },
            h(Text, { style: s.h3 }, [e.studyType, e.area].filter(Boolean).join(' in '), h(Text, { style: s.org }, `  ·  ${e.institution}`)),
            h(Text, { style: s.date }, range(e.startDate, e.endDate))))),

      certificates.length > 0 &&
        Section('Certifications', ...certificates.map((c) =>
          h(View, { key: c.name, style: [s.item, s.head], wrap: false },
            h(Text, { style: s.h3 }, c.name, c.issuer ? h(Text, { style: s.org }, `  ·  ${c.issuer}`) : null),
            c.date ? h(Text, { style: s.date }, fmt(c.date)) : null))),

      skills.length > 0 &&
        Section('Skills', ...skills.map((k) =>
          h(View, { key: k.name, style: s.skillRow, wrap: false },
            h(Text, { style: s.skillName }, k.name),
            h(Text, { style: s.skillList }, k.keywords.join(', '))))),

      languages.length > 0 &&
        Section('Languages', h(Text, null,
          languages.map((l) => (l.fluency ? `${l.language} — ${l.fluency}` : l.language)).join('  ·  '))),
    ),
  )
}

export async function generatePdf() {
  const resume = JSON.parse(readFileSync(resumePath, 'utf8'))
  const outDir = path.join(root, 'public')
  mkdirSync(outDir, { recursive: true })
  const out = path.join(outDir, pdfFileName(resume))
  await renderToFile(h(CvDocument, { resume }), out)
  return out
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = await generatePdf()
  console.log(`PDF written to ${path.relative(root, out)}`)
}

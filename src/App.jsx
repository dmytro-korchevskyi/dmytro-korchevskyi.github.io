import { cv } from './cv.js'

function Section({ title, children }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

export default function App() {
  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>{cv.name}</h1>
          <p className="subtitle">
            {cv.title} · {cv.location}
          </p>
        </div>
        <button className="print" onClick={() => window.print()}>
          Download PDF
        </button>
      </header>

      <ul className="contacts">
        {cv.contacts.map((c) => (
          <li key={c.label}>
            <span className="muted">{c.label}</span>{' '}
            <a href={c.href} target="_blank" rel="noreferrer">
              {c.value}
            </a>
          </li>
        ))}
      </ul>

      <Section title="About">
        <p>{cv.summary}</p>
      </Section>

      <Section title="Experience">
        {cv.experience.map((job) => (
          <article key={job.company + job.period} className="item">
            <div className="item-head">
              <h3>
                {job.role} <span className="muted">· {job.company}</span>
              </h3>
              <span className="muted">{job.period}</span>
            </div>
            {job.location && <p className="muted small">{job.location}</p>}
            <ul>
              {job.points.map((p) => (
                <li key={p}>{p}</li>
              ))}
            </ul>
          </article>
        ))}
      </Section>

      <Section title="Education">
        {cv.education.map((e) => (
          <article key={e.school} className="item">
            <div className="item-head">
              <h3>
                {e.degree} <span className="muted">· {e.school}</span>
              </h3>
              <span className="muted">{e.period}</span>
            </div>
          </article>
        ))}
      </Section>

      <Section title="Skills">
        <dl className="skills">
          {cv.skills.map((s) => (
            <div key={s.group}>
              <dt>{s.group}</dt>
              <dd>{s.items.join(', ')}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {cv.languages?.length > 0 && (
        <Section title="Languages">
          <p>{cv.languages.join(' · ')}</p>
        </Section>
      )}

      <footer className="footer muted small">
        Last updated {new Date(__BUILD_DATE__).toLocaleDateString()}
      </footer>
    </main>
  )
}

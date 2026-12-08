import resume from './data-provider/resume.json'

const { basics, work = [], education = [], certificates = [], skills = [], languages = [] } = resume

function formatDate(d) {
  if (!d) return 'Present'
  const [y, m] = d.split('-')
  return m ? `${['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+m - 1]} ${y}` : y
}

function Section({ title, children }) {
  return (
    <section className="section">
      <h2>{title}</h2>
      {children}
    </section>
  )
}

export default function App() {
  const location = [basics.location?.city, basics.location?.region, basics.location?.countryCode]
    .filter(Boolean)
    .join(', ')

  return (
    <main className="page">
      <header className="header">
        <div>
          <h1>{basics.name}</h1>
          <p className="subtitle">
            {basics.label}
            {location && ` · ${location}`}
            {basics.remote && ` · ${basics.remote}`}
          </p>
        </div>
        <a className="print" href={`${import.meta.env.BASE_URL}${__CV_PDF__}`} download>
          Download PDF
        </a>
      </header>

      <ul className="contacts">
        {basics.email && (
          <li>
            <span className="muted">Email</span> <a href={`mailto:${basics.email}`}>{basics.email}</a>
          </li>
        )}
        {basics.url && (
          <li>
            <span className="muted">Website</span> <a href={basics.url}>{basics.url.replace(/^https?:\/\//, '')}</a>
          </li>
        )}
        {(basics.profiles || []).map((p) => (
          <li key={p.network}>
            <span className="muted">{p.network}</span>{' '}
            <a href={p.url} target="_blank" rel="noreferrer">
              {p.url.replace(/^https?:\/\/(www\.)?/, '')}
            </a>
          </li>
        ))}
      </ul>

      {basics.summary && (
        <Section title="About">
          <p>{basics.summary}</p>
          {basics.highlights?.length > 0 && (
            <ul className="highlights">
              {basics.highlights.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          )}
        </Section>
      )}

      {work.length > 0 && (
        <Section title="Experience">
          {work.map((job) => (
            <article key={job.name + job.startDate} className="item">
              <div className="item-head">
                <h3>
                  {job.position} <span className="muted">· {job.name}</span>
                </h3>
                <span className="muted">
                  {formatDate(job.startDate)} – {formatDate(job.endDate)}
                </span>
              </div>
              {job.summary && <p className="muted small">{job.summary}</p>}
              {job.highlights?.length > 0 && (
                <ul>
                  {job.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
              )}
              {job.keywords?.length > 0 && (
                <ul className="tags">
                  {job.keywords.map((k) => (
                    <li key={k}>{k}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          {education.map((e) => (
            <article key={e.institution} className="item">
              <div className="item-head">
                <h3>
                  {[e.studyType, e.area].filter(Boolean).join(' in ')}{' '}
                  <span className="muted">· {e.institution}</span>
                </h3>
                <span className="muted">
                  {formatDate(e.startDate)} – {formatDate(e.endDate)}
                </span>
              </div>
            </article>
          ))}
        </Section>
      )}

      {certificates.length > 0 && (
        <Section title="Certifications">
          {certificates.map((c) => (
            <article key={c.name} className="item">
              <div className="item-head">
                <h3>
                  {c.url ? (
                    <a href={c.url} target="_blank" rel="noreferrer">
                      {c.name}
                    </a>
                  ) : (
                    c.name
                  )}{' '}
                  {c.issuer && <span className="muted">· {c.issuer}</span>}
                </h3>
                {c.date && <span className="muted">{formatDate(c.date)}</span>}
              </div>
            </article>
          ))}
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          <dl className="skills">
            {skills.map((s) => (
              <div key={s.name}>
                <dt>{s.name}</dt>
                <dd>{s.keywords.join(', ')}</dd>
              </div>
            ))}
          </dl>
        </Section>
      )}

      {languages.length > 0 && (
        <Section title="Languages">
          <p>
            {languages
              .map((l) => (l.fluency ? `${l.language} — ${l.fluency}` : l.language))
              .join(' · ')}
          </p>
        </Section>
      )}

      <footer className="footer muted small">
        Last updated {new Date(__BUILD_DATE__).toLocaleDateString('en-GB')}
      </footer>
    </main>
  )
}

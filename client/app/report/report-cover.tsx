export default function ReportCover({
  title,
  subtitle,
  details,
  historic = false,
}: {
  title: string;
  subtitle: string;
  details: { label: string; value: string | number }[];
  historic?: boolean;
}) {
  return (
    <section className="report-front-sheet">
      <header className="report-front-brand">
        <img src="/1c-logo-dark.png" alt="1C" />
        <div>
          <strong>ASSET MANAGEMENT</strong>
          <span>Empowered by 1 Crew Group</span>
        </div>
        <span className="report-front-edition">
          {historic ? "HISTORIC ASSESSMENT" : "ASSET PORTFOLIO"}
        </span>
      </header>
      <div className="report-front-copy">
        <div className="eyebrow">IDENTIFY · ASSESS · MAINTAIN</div>
        <h1>{title}</h1>
        <p>{subtitle}</p>
      </div>
      <div className="report-front-photo">
        <img src="/billboard-welcome.png" alt="Billboard asset at sunset" />
        <div>
          <span>ONE PORTFOLIO.</span>
          <strong>A clearer view.</strong>
        </div>
      </div>
      <dl className="report-front-details">
        {details.map((d) => (
          <div key={d.label}>
            <dt>{d.label}</dt>
            <dd>{d.value}</dd>
          </div>
        ))}
      </dl>
      <footer className="report-front-footer">
        <span>1C · Asset assessment &amp; maintenance</span>
        <span>
          {historic ? "Saved assessment record" : "Portfolio reporting"}
        </span>
      </footer>
    </section>
  );
}

export default function Legal({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <section className="page-hero" aria-labelledby="l-title">
        <span className="eyebrow">Policy</span>
        <h1 id="l-title" className="display grad">{title}</h1>
        <p className="lede">{intro}</p>
      </section>
      <section className="section-sm">
        <div className="card prose-card">
          <div className="prose">{children}</div>
        </div>
      </section>
    </div>
  );
}

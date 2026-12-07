export default function Legal({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <div className="wrap">
      <section className="page-hero" aria-labelledby="l-title">
        <h1 id="l-title" className="display">{title}</h1>
        <p className="lede">{intro}</p>
      </section>
      <section className="section" style={{ paddingTop: 48 }}>
        <div className="prose">
          {children}
        </div>
      </section>
    </div>
  );
}

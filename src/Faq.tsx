import { FAQ_ITEMS } from "./faqItems";

export { FAQ_ITEMS };

export function Faq() {
  return (
    <section className="faq-panel" aria-labelledby="faq-heading">
      <span className="section-kicker">QUESTIONS</span>
      <h2 id="faq-heading">Frequently asked questions</h2>
      <div className="faq-list">
        {FAQ_ITEMS.map(item => (
          <details className="faq-item" key={item.question}>
            <summary>{item.question}</summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
      <p className="faq-more">New to IR35? <a href="/inside-ir35/">Read what inside IR35 means</a>, with take-home at £300 to £600 a day.</p>
    </section>
  );
}

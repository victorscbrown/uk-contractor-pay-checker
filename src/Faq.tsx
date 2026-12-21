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
    </section>
  );
}

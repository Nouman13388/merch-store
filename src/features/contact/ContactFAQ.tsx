import { Accordion } from "../../components/ui/Accordion";
import { storeQuestions } from "../../data/studio";
import { faqJsonLd } from "../../lib/meta";
import {
  instagramHandle,
  instagramUrl,
  whatsappDisplay,
  whatsappUrl,
} from "../../data/site";

export function ContactFAQ() {
  return (
    <aside className="contact-faq">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(storeQuestions)) }}
      />
      <p className="eyebrow muted">Policies &amp; answers</p>
      <h2>Frequently asked questions.</h2>
      <p className="muted">
        Everything you need to know about sizing, Cash on Delivery, shipping,
        and 7-day returns.
      </p>
      {storeQuestions.map((question) => (
        <Accordion title={question.title} key={question.title}>
          <p>{question.answer}</p>
        </Accordion>
      ))}
      <div className="contact-address">
        <span className="eyebrow muted">Direct support</span>
        <p>
          <a
            className="inline-link"
            href={whatsappUrl("Salam! I have a question for Red.Line Clothing.")}
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp: {whatsappDisplay}
          </a>
        </p>
        <p>
          <a
            className="inline-link"
            href={instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram: @{instagramHandle}
          </a>
        </p>
        <span className="small muted">Delivering across Pakistan.</span>
      </div>
    </aside>
  );
}

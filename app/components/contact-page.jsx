import { ArrowRight, Mail, MapPin, Phone } from "lucide-react";
import styles from "./contact-page.module.css";

function ContactCard({ icon: Icon, title, number, children }) {
  return (
    <article className={styles.card}>
      <div className={styles.cardTop}>
        <span className={styles.icon} aria-hidden="true">
          <Icon size={20} />
        </span>
        <span className={styles.cardNumber}>{number}</span>
      </div>
      <h3>{title}</h3>
      {children}
    </article>
  );
}

export default function ContactPage({ site }) {
  const contact = site.contact || {};
  const primaryEmail = contact.emails?.[0]?.value;

  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <span>Law Wing / Contact</span>
            <span>Chandigarh · India</span>
          </div>
          <div className={styles.heroContent}>
            <h1>
              Let&apos;s start
              <br />
              <em>a conversation.</em>
            </h1>
            <div className={styles.heroAside}>
              <p>
                For collaborations, registrations, campus ambassador
                applications and everything else, we&apos;re happy to hear from
                you.
              </p>
              {primaryEmail && (
                <a className={styles.heroAction} href={`mailto:${primaryEmail}`}>
                  Email Law Wing <ArrowRight size={16} aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
          <div className={styles.heroBottomline}>
            <span>Get in touch</span>
            <span>{String(contact.emails?.length || 0).padStart(2, "0")} email contacts</span>
            <span>{String(contact.phones?.length || 0).padStart(2, "0")} phone contacts</span>
          </div>
        </div>
      </header>

      <div className={styles.main}>
        <section className={styles.contactSection} aria-labelledby="contact-options">
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.sectionKicker}>Reach the right person</span>
              <h2 id="contact-options">One hello is all it takes.</h2>
            </div>
            <p>Choose the channel that works best for you.</p>
          </div>
          <div className={styles.cards}>
            <ContactCard icon={Mail} title="Email" number="01">
              <ul>
                {(contact.emails || []).map((item) => (
                  <li key={item.value}>
                    <small>{item.label}</small>
                    <a href={`mailto:${item.value}`}>{item.value}</a>
                  </li>
                ))}
              </ul>
            </ContactCard>
            <ContactCard icon={Phone} title="Phone" number="02">
              <ul>
                {(contact.phones || []).map((item) => (
                  <li key={item.value}>
                    <small>{item.label}</small>
                    <a href={`tel:${item.value.replace(/\s/g, "")}`}>
                      {item.value}
                    </a>
                  </li>
                ))}
              </ul>
            </ContactCard>
            <ContactCard icon={MapPin} title="Online" number="03">
              <ul>
                {(site.social || []).map((item) => (
                  <li key={item.url}>
                    <small>{item.label}</small>
                    <a href={item.url} target="_blank" rel="noreferrer">
                      {item.handle}
                    </a>
                  </li>
                ))}
              </ul>
            </ContactCard>
          </div>
        </section>

        {contact.address && (
          <section className={styles.address} aria-labelledby="find-us">
            <div className={styles.addressCopy}>
              <span className={styles.sectionKicker}>In person</span>
              <h2 id="find-us">Find us on campus.</h2>
              <p>
                <MapPin size={18} aria-hidden="true" />
                {contact.address}
              </p>
            </div>
            <a
              className={styles.directions}
              href={`https://maps.google.com/?q=${encodeURIComponent(contact.address)}`}
              target="_blank"
              rel="noreferrer"
            >
              Get directions <ArrowRight size={16} aria-hidden="true" />
            </a>
          </section>
        )}
      </div>
    </>
  );
}

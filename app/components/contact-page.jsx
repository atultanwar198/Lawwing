import { Mail, MapPin, Phone } from "lucide-react";
import PageHeading from "./page-heading";
import styles from "./contact-page.module.css";

function ContactCard({ icon: Icon, title, children }) {
  return (
    <article className={styles.card}>
      <div className={styles.icon}>
        <Icon size={20} />
        
      </div>
      <h2>{title}</h2>
      {children}
    </article>
  );
}

export default function ContactPage({ site }) {
  const contact = site.contact || {};
  return (
    <>
      <PageHeading
        kicker="Contact"
        title="Get in touch"
        lede="For collaborations, registrations, campus ambassador applications and everything else."
      />
      <section className={styles.cards}>
        <ContactCard icon={Mail} title="Email">
          <ul>
            {(contact.emails || []).map((item) => (
              <li key={item.value}>
                <small>{item.label}</small>
                <a href={`mailto:${item.value}`}>{item.value}</a>
              </li>
            ))}
          </ul>
        </ContactCard>
        <ContactCard icon={Phone} title="Phone">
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
        <ContactCard icon={MapPin} title="Online">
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
      </section>
      {contact.address && (
        <section className={styles.address}>
          <ContactCard icon={MapPin} title="Find us">
            <p>{contact.address}</p>
          </ContactCard>
        </section>
      )}
    </>
  );
}

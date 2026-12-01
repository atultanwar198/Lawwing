import Image from "next/image";
import PageHeading from "./page-heading";
import RichText from "./rich-text";
import PersonCard from "./person-card";
import styles from "./about-page.module.css";

export default function AboutPage({ site }) {
  return (
    <>
      <PageHeading kicker="About" title="About Law Wing" lede={site.tagline} />
      <section className={styles.intro}>
        <div className={styles.prose}>
          <RichText>{site.about}</RichText>
        </div>
        <aside className={styles.aside}>
          <Image
            src="/assets/img/lawwing-logo.png"
            alt="Law Wing logo"
            width={120}
            height={120}
          />
          <dl>
            <div>
              <dt>Status</dt>
              <dd>{site.registered || "Registered student-led initiative"}</dd>
            </div>
            <div>
              <dt>Based at</dt>
              <dd>{site.contact?.address}</dd>
            </div>
            <div>
              <dt>Formats</dt>
              <dd>Quiz · Debate · Declamation · MUN · Youth Parliament</dd>
            </div>
          </dl>
        </aside>
      </section>
      <section className={styles.section}>
        <span className={styles.kicker}>What we do</span>
        <h2>Our objectives</h2>
        <div className={styles.objectives}>
          {(site.objectives || []).map((objective) => (
            <article key={objective.title}>
              <h3>{objective.title}</h3>
              <p>{objective.text}</p>
            </article>
          ))}
        </div>
      </section>
      <section id="messages" className={styles.messages}>
        <div className={styles.section}>
          <span className={styles.kicker}>In their words</span>
          <h2>Messages from the leadership</h2>
          <div className={styles.messageList}>
            {(site.messages || []).map((message) => (
              <article key={message.name}>
                {message.photo && (
                  <Image
                    src={message.photo}
                    alt={message.name}
                    width={150}
                    height={150}
                    unoptimized
                  />
                )}
                <div>
                  <h3>{message.name}</h3>
                  <p className={styles.role}>{message.role}</p>
                  <RichText>{message.text}</RichText>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className={styles.closing}>
        <div>
          <span className={styles.kicker}>Looking ahead</span>
          <h2>Our vision forward</h2>
          <RichText>{site.vision}</RichText>
        </div>
        <aside className={styles.aside}>
          <h3>With gratitude</h3>
          <dl>
            {(site.thanks || []).map((person) => (
              <div key={person.name}>
                <dt>{person.role}</dt>
                <dd>{person.name}</dd>
              </div>
            ))}
          </dl>
        </aside>
      </section>
    </>
  );
}

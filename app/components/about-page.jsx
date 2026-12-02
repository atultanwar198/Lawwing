import Image from "next/image";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  BookOpenCheck,
  Landmark,
  Lightbulb,
  Quote,
  Scale,
  UsersRound,
} from "lucide-react";
import RichText from "./rich-text";
import styles from "./about-page.module.css";

const OBJECTIVE_ICONS = [Scale, BookOpenCheck, UsersRound, Lightbulb];

export default function AboutPage({ site }) {
  const stats = site.stats || [];
  const objectives = site.objectives || [];
  const messages = site.messages || [];
  const thanks = site.thanks || [];

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <span className={styles.eyebrow}>
              <span className={styles.eyebrowLine} />
              Student-led · Registered · Chandigarh
            </span>
            <h1>
              Where young minds learn to make the law their{" "}
              <em>language of change.</em>
            </h1>
            <p>{site.tagline}</p>
            <div className={styles.actions}>
              <Link className={styles.primaryButton} href="/events">
                Explore our events <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <a className={styles.secondaryButton} href="#our-story">
                Our story <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
            <div className={styles.heroFootnote}>
              <span className={styles.statusDot} />
              {site.registered || "A registered student-led initiative"}
            </div>
          </div>

          <div className={styles.heroVisual} aria-label="About Law Wing">
            <div className={styles.visualCircle} />
            <span className={styles.visualIndex}>01 / OUR STORY</span>
            <div className={styles.logoFrame}>
              <Image
                src="/assets/img/lawwing-logo.png"
                alt="Law Wing logo"
                width={220}
                height={220}
                priority
              />
            </div>
            <div className={styles.visualCaption}>
              <Scale size={19} aria-hidden="true" />
              <span>
                <strong>Learn. Question. Lead.</strong>
                <small>Building a more engaged generation</small>
              </span>
            </div>
            <span className={styles.visualRule} />
          </div>
        </div>
        <a className={styles.scrollCue} href="#our-story" aria-label="Scroll to our story">
          <ArrowDown size={17} aria-hidden="true" />
        </a>
      </section>

      <section className={styles.story} id="our-story">
        <div className={styles.storyHeading}>
          <span className={styles.kicker}>Who we are</span>
          <h2>Turning curiosity into civic confidence.</h2>
        </div>
        <div className={styles.storyContent}>
          <div className={styles.prose}>
            <RichText>{site.about}</RichText>
            <Link className={styles.textLink} href="/contact">
              Get to know us <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <aside className={styles.facts}>
            <div className={styles.factsHeading}>
              <span className={styles.factsIcon}>
                <Landmark size={20} aria-hidden="true" />
              </span>
              <div>
                <span className={styles.factLabel}>Grounded in</span>
                <strong>{site.contact?.address || "Chandigarh, India"}</strong>
              </div>
            </div>
            <div className={styles.factDivider} />
            <span className={styles.factLabel}>How we learn together</span>
            <div className={styles.formatList}>
              {["Quiz", "Debate", "Declamation", "MUN", "Youth Parliament"].map(
                (format) => (
                  <span key={format}>{format}</span>
                ),
              )}
            </div>
          </aside>
        </div>
      </section>

      {stats.length > 0 && (
        <section className={styles.impact} aria-label="Law Wing at a glance">
          <div className={styles.impactInner}>
            <div className={styles.impactIntro}>
              <span className={styles.kicker}>A growing community</span>
              <h2>Ideas in action.</h2>
            </div>
            <div className={styles.stats}>
              {stats.map((stat) => (
                <article className={styles.stat} key={stat.label}>
                  <strong>{stat.value}</strong>
                  <span>{stat.label}</span>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.objectivesSection}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>What we do</span>
            <h2>More than learning the rules.</h2>
          </div>
          <p>
            We create welcoming spaces where young people can explore the ideas
            shaping their world—and find their voice in the conversation.
          </p>
        </div>
        <div className={styles.objectives}>
          {objectives.map((objective, index) => {
            const Icon = OBJECTIVE_ICONS[index % OBJECTIVE_ICONS.length];

            return (
              <article className={styles.objectiveCard} key={objective.title}>
                <div className={styles.objectiveTop}>
                  <span className={styles.objectiveIcon}>
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <span className={styles.objectiveNumber}>
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <h3>{objective.title}</h3>
                <p>{objective.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      {messages.length > 0 && (
        <section className={styles.messages} id="messages">
          <div className={styles.messagesInner}>
            <div className={styles.sectionHeading}>
              <div>
                <span className={styles.kicker}>In their words</span>
                <h2>Leadership with purpose.</h2>
              </div>
              <p>
                A note from the people building a space for the next generation
                of changemakers.
              </p>
            </div>
            <div className={styles.messageList}>
              {messages.map((message, index) => (
                <article className={styles.messageCard} key={message.name}>
                  <div className={styles.messagePortrait}>
                    {message.photo ? (
                      <Image
                        src={message.photo}
                        alt={message.name}
                        width={150}
                        height={150}
                        unoptimized
                      />
                    ) : (
                      <span>{message.name.charAt(0)}</span>
                    )}
                    <span className={styles.messageIndex}>
                      {String(index + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className={styles.messageContent}>
                    <Quote
                      className={styles.quoteIcon}
                      size={22}
                      aria-hidden="true"
                    />
                    <h3>{message.name}</h3>
                    <p className={styles.role}>{message.role}</p>
                    <div className={styles.messageText}>
                      <RichText>{message.text}</RichText>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={styles.vision}>
        <div className={styles.visionCopy}>
          <span className={styles.kicker}>Looking ahead</span>
          <h2>Our vision is a generation ready to lead.</h2>
          <div className={styles.visionText}>
            <RichText>{site.vision}</RichText>
          </div>
          <Link className={styles.visionLink} href="/team">
            Meet the people behind it <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
        <aside className={styles.gratitude}>
          <span className={styles.gratitudeLabel}>With gratitude</span>
          <h3>For those who make this possible.</h3>
          <dl>
            {thanks.map((person) => (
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

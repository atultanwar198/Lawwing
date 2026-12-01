import Link from "next/link";
import Image from "next/image";
import { ArrowRight, MoveRight } from "lucide-react";
import EventCard from "./event-card";
import NewsCard from "./news-card";
import PersonCard from "./person-card";
import { isUpcoming, sortEvents } from "./content";
import styles from "./home-page.module.css";

export default function HomePage({ site, events, news, members }) {
  const sortedEvents = sortEvents(events);
  const upcoming = sortedEvents.filter(isUpcoming).reverse();
  const featured = events.find((event) => event.featured) || sortedEvents[0];
  const recentEvents = (
    upcoming.length
      ? upcoming
      : sortedEvents.filter((event) => event !== featured)
  ).slice(0, 4);
  const firstGroup = (site.teamGroups || [])[0];
  const board = members
    .filter((member) => member.group === firstGroup)
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .slice(0, 5);
  const posts = news
    .filter((article) => article.published !== false)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 3);
  const message = (site.messages || [])[0];

  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroCopy}>
            <span className={styles.kicker}>
              {site.heroKicker || "Student-led initiative"}
            </span>
            <h1>
              Make the law your <em>language of change.</em>
            </h1>
            <p>
              Law Wing builds legal consciousness, political literacy and
              participative leadership through quizzes, debates, Model United
              Nations and Youth Parliaments.
            </p>
            <div className={styles.actions}>
              <Link className={styles.primaryButton} href="/events">
                Explore events <ArrowRight size={17} />
              </Link>
              <Link className={styles.secondaryButton} href="/about">
                About Law Wing
              </Link>
            </div>
          </div>
          <div className={styles.heroImages}>
            <Image
              className={styles.mainImage}
              src="/uploads/diplomats25-chief-guest-crowd.jpg"
              alt="Delegates with the chief guest at The Diplomats"
              width={900}
              height={700}
              priority
              unoptimized
            />
            <Image
              className={styles.sideImage}
              src="/uploads/diplomats25-unhrc.jpg"
              alt="A delegate raises her placard in the UNHRC committee"
              width={520}
              height={320}
              unoptimized
            />
            <Image
              className={styles.seal}
              src="/assets/img/diplomats-logo.png"
              alt="The Diplomats emblem"
              width={95}
              height={95}
            />
            <span className={styles.caption}>
              The Diplomats · February 2025
            </span>
          </div>
        </div>
      </section>

      <div className={styles.stats}>
        <div>
          {(site.stats || []).map((stat) => (
            <article key={stat.label}>
              <b>{stat.value}</b>
              <span>{stat.label}</span>
            </article>
          ))}
        </div>
      </div>

      {featured && (
        <section className={styles.section}>
          <div className={styles.sectionHeading}>
            <div>
              <span className={styles.kicker}>Flagship conference</span>
              <h2>{featured.title}</h2>
            </div>
            <Link href="/events">
              All events <MoveRight size={17} />
            </Link>
          </div>
          <EventCard event={featured} />
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>
              {upcoming.length ? "Coming up" : "Recent"}
            </span>
            <h2>{upcoming.length ? "Upcoming events" : "Recent events"}</h2>
          </div>
          <Link href="/events">
            Full calendar <MoveRight size={17} />
          </Link>
        </div>
        <div className={styles.stack}>
          {recentEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
          {!recentEvents.length && (
            <p className={styles.empty}>No events yet.</p>
          )}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>What we do</span>
            <h2>Our objectives</h2>
          </div>
        </div>
        <div className={styles.objectives}>
          {(site.objectives || []).map((objective, index) => (
            <article key={objective.title}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              <h3>{objective.title}</h3>
              <p>{objective.text}</p>
            </article>
          ))}
        </div>
      </section>

      {message && (
        <section className={styles.message}>
          <div>
            {message.photo && (
              <Image
                src={message.photo}
                alt={message.name}
                width={210}
                height={210}
                unoptimized
              />
            )}
            <article>
              <span className={styles.kicker}>Message from our founder</span>
              <blockquote>{String(message.text).split(/\n{2,}/)[0]}</blockquote>
              <b>{message.name}</b>
              <span>{message.role}</span>
              <Link href="/about#messages">
                Read the full message <ArrowRight size={16} />
              </Link>
            </article>
          </div>
        </section>
      )}

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>Newsroom</span>
            <h2>Latest news</h2>
          </div>
          <Link href="/news">
            All news <MoveRight size={17} />
          </Link>
        </div>
        <div className={styles.cards}>
          {posts.map((article) => (
            <NewsCard key={article.id} article={article} />
          ))}
        </div>
      </section>

      <section className={styles.section}>
        <div className={styles.sectionHeading}>
          <div>
            <span className={styles.kicker}>The people</span>
            <h2>Board of Directors</h2>
          </div>
          <Link href="/team">
            Meet the full team <MoveRight size={17} />
          </Link>
        </div>
        <div className={styles.people}>
          {board.map((person) => (
            <PersonCard key={person.id} person={person} />
          ))}
        </div>
      </section>
    </>
  );
}

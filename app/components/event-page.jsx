import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, CalendarDays, MapPin, MoveRight } from "lucide-react";
import { formatRange, isUpcoming } from "./content";
import RichText from "./rich-text";
import PhotoGallery from "./photo-gallery";
import styles from "./event-page.module.css";

export default function EventPage({ event }) {
  const gallery = (event.gallery || []).filter(Boolean);
  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <Link className={styles.backLink} href="/events">
            <ArrowLeft size={16} aria-hidden="true" /> All events
          </Link>
          <div className={styles.tags}>
            <span className={isUpcoming(event) ? styles.live : styles.tag}>
              {isUpcoming(event) ? "Upcoming" : "Concluded"}
            </span>
            <span className={styles.tag}>{event.category}</span>
          </div>
          <h1>{event.title}</h1>
          {event.subtitle && <p>{event.subtitle}</p>}
        </div>
      </header>
      <div className={styles.body}>
        {event.cover && (
          <div className={styles.coverFrame}>
            <Image
              className={styles.cover}
              src={event.cover}
              alt={event.title}
              width={1180}
              height={620}
              unoptimized
            />
          </div>
        )}
        <div className={styles.columns}>
          <article className={styles.article}>
            {event.summary && (
              <p className={styles.summary}>{event.summary}</p>
            )}
            <RichText>{event.body}</RichText>
            {event.committees?.length > 0 && (
              <>
                <h2 className={styles.articleHeading}>
                  Committees &amp; agendas
                </h2>
                <div className={styles.committees}>
                  {event.committees.map((committee) => (
                    <article key={committee.name}>
                      <h3>{committee.name}</h3>
                      <p>{committee.desc}</p>
                    </article>
                  ))}
                </div>
              </>
            )}
            {event.highlights?.length > 0 && (
              <>
                <h2 className={styles.articleHeading}>Highlights</h2>
                <ul className={styles.highlights}>
                  {event.highlights.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </>
            )}
            {gallery.length > 0 && (
              <PhotoGallery
                images={gallery.map((image) => ({
                  image,
                  caption: event.title,
                }))}
              />
            )}
          </article>
          <aside className={styles.aside}>
            <span className={styles.asideKicker}>Event information</span>
            <h2>At a glance</h2>
            <dl>
              <div>
                <dt>
                  <CalendarDays size={16} aria-hidden="true" /> Date
                </dt>
                <dd>{formatRange(event.startDate, event.endDate)}</dd>
              </div>
              <div>
                <dt>
                  <MapPin size={16} aria-hidden="true" /> Venue
                </dt>
                <dd>{event.venue}</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>{event.category}</dd>
              </div>
            </dl>
            {event.registerUrl && (
              <a
                href={event.registerUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {isUpcoming(event) ? "Register now" : "Event links"}{" "}
                <MoveRight size={17} aria-hidden="true" />
              </a>
            )}
          </aside>
        </div>
      </div>
    </>
  );
}

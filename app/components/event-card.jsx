import Link from "next/link";
import Image from "next/image";
import { CalendarDays, MapPin, MoveRight } from "lucide-react";
import { formatRange, isUpcoming } from "./content";
import styles from "./event-card.module.css";

export default function EventCard({ event }) {
  return (
    <Link
      className={styles.card}
      href={`/event?id=${encodeURIComponent(event.id)}`}
    >
      <div className={styles.image}>
        {event.cover ? (
          <Image
            src={event.cover}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 950px) 50vw, 33vw"
            unoptimized
          />
        ) : (
          <CalendarDays />
        )}
      </div>
      <div className={styles.content}>
        <div className={styles.tags}>
          <span className={isUpcoming(event) ? styles.live : styles.tag}>
            {isUpcoming(event) ? "Upcoming" : event.category}
          </span>
          {isUpcoming(event) && (
            <span className={styles.tag}>{event.category}</span>
          )}
        </div>
        <h3>{event.title}</h3>
        <p>{event.summary}</p>
        <div className={styles.meta}>
          <span>
            <CalendarDays size={15} />
            {formatRange(event.startDate, event.endDate)}
          </span>
          <span>
            <MapPin size={15} />
            {event.venue}
          </span>
        </div>
        <span className={styles.more}>
          View details <MoveRight size={17} />
        </span>
      </div>
    </Link>
  );
}

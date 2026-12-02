"use client";

import { useMemo, useState } from "react";
import { ArrowDown } from "lucide-react";
import EventCard from "./event-card";
import { isUpcoming, sortEvents } from "./content";
import styles from "./events-page.module.css";

export default function EventsPage({ events }) {
  const sorted = useMemo(() => sortEvents(events), [events]);
  const categories = [
    "All",
    ...new Set(events.map((event) => event.category).filter(Boolean)),
  ];
  const [category, setCategory] = useState("All");
  const filtered =
    category === "All"
      ? sorted
      : sorted.filter((event) => event.category === category);
  const upcoming = filtered.filter(isUpcoming).reverse();
  const past = filtered.filter((event) => !isUpcoming(event));

  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <span>Law Wing / Events</span>
            <span>Learn · Debate · Lead</span>
          </div>
          <div className={styles.heroContent}>
            <h1>
              Ideas come to life
              <br />
              <em>when we meet.</em>
            </h1>
            <div className={styles.heroAside}>
              <p>
                From conferences and youth parliaments to debates and quizzes,
                explore the moments that bring learning beyond the classroom.
              </p>
              <a href="#event-list">
                Browse events <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className={styles.heroBottomline}>
            <span>Our events</span>
            <span>{String(events.length).padStart(2, "0")} experiences</span>
            <span>{String(categories.length - 1).padStart(2, "0")} formats</span>
          </div>
        </div>
      </header>

      <section className={styles.listing} id="event-list">
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter by category"
        >
          {categories.map((item) => (
            <button
              className={category === item ? styles.selectedFilter : ""}
              key={item}
              type="button"
              aria-pressed={category === item}
              onClick={() => setCategory(item)}
            >
              {item}
            </button>
          ))}
        </div>
        {upcoming.length > 0 && (
          <section className={styles.group}>
            <div className={styles.groupHeading}>
              <div>
                <span className={styles.groupKicker}>Coming up</span>
                <h2>Upcoming events</h2>
              </div>
              <span className={styles.groupCount}>
                {String(upcoming.length).padStart(2, "0")}
              </span>
            </div>
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </section>
        )}
        {past.length > 0 && (
          <section className={styles.group}>
            <div className={styles.groupHeading}>
              <div>
                <span className={styles.groupKicker}>From the archive</span>
                <h2>Past events</h2>
              </div>
              <span className={styles.groupCount}>
                {String(past.length).padStart(2, "0")}
              </span>
            </div>
            {past.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </section>
        )}
        {!filtered.length && (
          <p className={styles.empty}>No events in this category.</p>
        )}
      </section>
    </>
  );
}

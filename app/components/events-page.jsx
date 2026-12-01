"use client";

import { useMemo, useState } from "react";
import PageHeading from "./page-heading";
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
      <PageHeading
        kicker="Events"
        title="Events & conferences"
        lede="MUNs, Youth Parliaments, quizzes, debates and collaborations — past and upcoming."
      />
      <section className={styles.listing}>
        <div
          className={styles.filters}
          role="group"
          aria-label="Filter by category"
        >
          {categories.map((item) => (
            <button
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
            <h2>Upcoming</h2>
            {upcoming.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </section>
        )}
        {past.length > 0 && (
          <section className={styles.group}>
            <h2>Past events</h2>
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

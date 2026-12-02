import { ArrowDown } from "lucide-react";
import NewsCard from "./news-card";
import styles from "./news-page.module.css";

export default function NewsPage({ news }) {
  const articles = news
    .filter((article) => article.published !== false)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const [featured, ...latest] = articles;

  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <span>Law Wing / Newsroom</span>
            <span>Notes from our community</span>
          </div>
          <div className={styles.heroContent}>
            <h1>
              The latest
              <br />
              <em>from Law Wing.</em>
            </h1>
            <div className={styles.heroAside}>
              <p>
                Stories, announcements and reflections from our events and
                community.
              </p>
              <a href="#news-stories">
                Browse stories <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className={styles.heroBottomline}>
            <span>News &amp; announcements</span>
            <span>{String(articles.length).padStart(2, "0")} stories</span>
          </div>
        </div>
      </header>

      <div className={styles.content} id="news-stories">
        {featured && (
          <section className={styles.featuredSection}>
            <div className={styles.sectionHeading}>
              <span>Featured story</span>
              <span>{String(articles.length).padStart(2, "0")} / NEWSROOM</span>
            </div>
            <NewsCard article={featured} featured newsroom />
          </section>
        )}

        {latest.length > 0 && (
          <section className={styles.latestSection}>
            <div className={styles.latestHeading}>
              <div>
                <span className={styles.kicker}>More from the newsroom</span>
                <h2>Recent stories</h2>
              </div>
              <span className={styles.storyCount}>
                {String(latest.length).padStart(2, "0")} stories
              </span>
            </div>
            <div className={styles.grid}>
              {latest.map((article) => (
                <NewsCard
                  article={article}
                  key={article.id}
                  newsroom
                />
              ))}
            </div>
          </section>
        )}

        {!articles.length && (
          <p className={styles.empty}>
            No stories have been published yet. Please check back soon.
          </p>
        )}
      </div>
    </>
  );
}

import PageHeading from "./page-heading";
import NewsCard from "./news-card";
import styles from "./news-page.module.css";

export default function NewsPage({ news }) {
  const articles = news
    .filter((article) => article.published !== false)
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return (
    <>
      <PageHeading
        kicker="Newsroom"
        title="News & announcements"
        lede="Updates, recaps and announcements from Law Wing and The Diplomats."
      />
      <section className={styles.grid}>
        {articles.map((article) => (
          <NewsCard key={article.id} article={article} />
        ))}
        {!articles.length && <p className={styles.empty}>No news yet.</p>}
      </section>
    </>
  );
}

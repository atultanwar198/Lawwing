import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Newspaper } from "lucide-react";
import { formatDate } from "./content";
import styles from "./news-card.module.css";

export default function NewsCard({
  article,
  featured = false,
  newsroom = false,
  compact = false,
  homeLead = false,
}) {
  const className = [
    styles.card,
    newsroom && styles.newsroom,
    featured && styles.featured,
    compact && styles.compact,
    homeLead && styles.homeLead,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link
      className={className}
      href={`/article?id=${encodeURIComponent(article.id)}`}
    >
      <div className={styles.image}>
        {article.cover ? (
          <Image
            src={article.cover}
            alt=""
            fill
            sizes={
              featured
                ? "(max-width: 640px) 100vw, 55vw"
                : "(max-width: 640px) 100vw, 50vw"
            }
            unoptimized
          />
        ) : (
          <Newspaper size={30} aria-hidden="true" />
        )}
      </div>
      <div className={styles.content}>
        <div className={styles.meta}>
          <span>{article.category || "News"}</span>
          <time dateTime={article.date}>{formatDate(article.date)}</time>
        </div>
        <h3>{article.title}</h3>
        <p>{article.excerpt}</p>
        {newsroom && (
          <span className={styles.readMore}>
            Read story <ArrowRight size={16} aria-hidden="true" />
          </span>
        )}
      </div>
    </Link>
  );
}

import Link from "next/link";
import Image from "next/image";
import { formatDate } from "./content";
import styles from "./news-card.module.css";

export default function NewsCard({ article }) {
  return (
    <Link
      className={styles.card}
      href={`/article?id=${encodeURIComponent(article.id)}`}
    >
      <div className={styles.image}>
        {article.cover && (
          <Image
            src={article.cover}
            alt=""
            fill
            sizes="(max-width: 560px) 100vw, (max-width: 780px) 50vw, 33vw"
            unoptimized
          />
        )}
      </div>
      <div className={styles.meta}>
        <span>{article.category || "News"}</span>
        <time dateTime={article.date}>{formatDate(article.date)}</time>
      </div>
      <h3>{article.title}</h3>
      <p>{article.excerpt}</p>
    </Link>
  );
}

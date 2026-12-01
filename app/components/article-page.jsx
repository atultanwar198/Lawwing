import Link from "next/link";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { formatDate } from "./content";
import RichText from "./rich-text";
import styles from "./article-page.module.css";

export default function ArticlePage({ article }) {
  return (
    <article>
      <header className={styles.heading}>
        <div>
          <Link href="/news">
            <ArrowLeft size={16} /> All news
          </Link>
          <div className={styles.meta}>
            <span>{article.category || "News"}</span>
            <time dateTime={article.date}>{formatDate(article.date)}</time>
          </div>
          <h1>{article.title}</h1>
          {article.excerpt && <p>{article.excerpt}</p>}
        </div>
      </header>
      <div className={styles.body}>
        {article.cover && (
          <Image
            src={article.cover}
            alt={article.title}
            width={1200}
            height={650}
            unoptimized
          />
        )}
        <RichText>{article.body}</RichText>
      </div>
    </article>
  );
}

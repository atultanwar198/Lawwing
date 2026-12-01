import styles from "./page-heading.module.css";

export default function PageHeading({ kicker, title, lede }) {
  return (
    <header className={styles.heading}>
      <div>
        <span className={styles.kicker}>{kicker}</span>
        <h1>{title}</h1>
        {lede && <p>{lede}</p>}
      </div>
    </header>
  );
}

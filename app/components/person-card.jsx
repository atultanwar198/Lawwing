import Image from "next/image";
import styles from "./person-card.module.css";

function initials(name = "") {
  return name
    .replace(/^(Mr|Ms|Mrs|Dr|Prof)\.?\s+/i, "")
    .split(/\s+/)
    .map((part) => part[0] || "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function PersonCard({ person }) {
  const instagram = (person.instagram || "").replace(/^@/, "");
  return (
    <article className={styles.card}>
      <div className={styles.portrait}>
        {person.photo ? (
          <Image
            src={person.photo}
            alt={person.name}
            width={350}
            height={380}
            unoptimized
          />
        ) : (
          <span>{initials(person.name)}</span>
        )}
      </div>
      <h3>{person.name}</h3>
      <p className={styles.role}>{person.role}</p>
      {person.bio && <p className={styles.bio}>{person.bio}</p>}
      {instagram && (
        <a
          href={`https://instagram.com/${encodeURIComponent(instagram)}`}
          target="_blank"
          rel="noreferrer"
        >
          @{instagram}
        </a>
      )}
    </article>
  );
}

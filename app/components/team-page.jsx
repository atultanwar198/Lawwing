import Image from "next/image";
import { ArrowDown, ArrowRight, UsersRound } from "lucide-react";
import styles from "./team-page.module.css";

function groupId(group) {
  return `team-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function initials(name = "") {
  return name
    .replace(/^(Mr|Ms|Mrs|Dr|Prof)\.?\s+/i, "")
    .split(/\s+/)
    .map((part) => part[0] || "")
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

function TeamMember({ person, index }) {
  const instagram = (person.instagram || "").replace(/^@/, "");

  return (
    <article className={styles.member}>
      <span className={styles.memberNumber}>
        {String(index + 1).padStart(2, "0")}
      </span>
      <div className={styles.memberPortrait}>
        {person.photo ? (
          <Image
            src={person.photo}
            alt={person.name}
            width={320}
            height={400}
            unoptimized
          />
        ) : (
          <span>{initials(person.name)}</span>
        )}
      </div>
      <div className={styles.memberInfo}>
        <span className={styles.memberRole}>{person.role}</span>
        <h3>{person.name}</h3>
        {person.bio && <p>{person.bio}</p>}
        {instagram && (
          <a
            href={`https://instagram.com/${encodeURIComponent(instagram)}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            @{instagram} <ArrowRight size={14} aria-hidden="true" />
          </a>
        )}
      </div>
    </article>
  );
}

export default function TeamPage({ site, members = [] }) {
  const groups = [
    ...new Set([
      ...(site.teamGroups || []),
      ...members.map((member) => member.group),
    ]),
  ].filter(
    (group) => group && members.some((member) => member.group === group),
  );

  const groupedMembers = groups.map((group) => ({
    group,
    people: members
      .filter((member) => member.group === group)
      .sort((a, b) => (a.order || 0) - (b.order || 0)),
  }));

  return (
    <>
      <header className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroTopline}>
            <span>Law Wing / Our people</span>
            <span>Chandigarh · India</span>
          </div>
          <div className={styles.heroContent}>
            <h1>
              Meet the people
              <br />
              <em>behind Law Wing.</em>
            </h1>
            <div className={styles.heroAside}>
              <p>
                Our Board of Directors and The Diplomats Secretariat bring
                legal learning, public dialogue, and youth leadership to life.
              </p>
              <a href="#team-groups">
                Explore the roster <ArrowDown size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
          <div className={styles.heroBottomline}>
            <span>Our leadership</span>
            <span>{String(groups.length).padStart(2, "0")} teams</span>
            <span>{String(members.length).padStart(2, "0")} roles</span>
          </div>
        </div>
      </header>

      {groups.length > 0 && (
        <nav className={styles.groupNav} aria-label="Team groups">
          <span className={styles.navLabel}>Jump to</span>
          {groups.map((group, index) => {
            const count = members.filter(
              (member) => member.group === group,
            ).length;

            return (
              <a href={`#${groupId(group)}`} key={group}>
                <span className={styles.navIndex}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span>{group}</span>
                <span className={styles.navCount}>{count}</span>
              </a>
            );
          })}
        </nav>
      )}

      <div className={styles.groups} id="team-groups">
        {groupedMembers.map(({ group, people }, groupIndex) => (
          <section
            className={styles.group}
            id={groupId(group)}
            key={group}
            aria-labelledby={`${groupId(group)}-heading`}
          >
            <div className={styles.groupHeading}>
              <span className={styles.groupIndex}>
                {String(groupIndex + 1).padStart(2, "0")}
              </span>
              <div>
                <span className={styles.groupEyebrow}>The team</span>
                <h2 id={`${groupId(group)}-heading`}>{group}</h2>
              </div>
              <span className={styles.memberCount}>
                {String(people.length).padStart(2, "0")}
                <small>{people.length === 1 ? "member" : "members"}</small>
              </span>
            </div>
            <div className={styles.people}>
              {people.map((person, index) => (
                <TeamMember
                  index={index}
                  key={person.id}
                  person={person}
                />
              ))}
            </div>
          </section>
        ))}
        {!groups.length && (
          <div className={styles.empty}>
            <UsersRound size={28} aria-hidden="true" />
            <h2>Our team is taking shape.</h2>
            <p>Team members will appear here soon.</p>
          </div>
        )}
      </div>
    </>
  );
}

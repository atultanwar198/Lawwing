import PageHeading from "./page-heading";
import PersonCard from "./person-card";
import styles from "./team-page.module.css";

export default function TeamPage({ site, members }) {
  const groups = [
    ...new Set([...(site.teamGroups || []), ...members.map((m) => m.group)]),
  ].filter((group) => members.some((member) => member.group === group));

  return (
    <>
      <PageHeading
        kicker="Team"
        title="The people behind Law Wing"
        lede="The Board of Directors of Law Wing and the Secretariat of The Diplomats 2.0."
      />
      <div className={styles.groups}>
        {groups.map((group) => (
          <section key={group}>
            <h2>{group}</h2>
            <div className={styles.people}>
              {members
                .filter((member) => member.group === group)
                .sort((a, b) => (a.order || 0) - (b.order || 0))
                .map((person) => (
                  <PersonCard key={person.id} person={person} />
                ))}
            </div>
          </section>
        ))}
        {!groups.length && (
          <p className={styles.empty}>Team members will appear here.</p>
        )}
      </div>
    </>
  );
}

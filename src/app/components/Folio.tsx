import styles from "../willow.module.css";
import { zone } from "../clinic";

export function Folio({
  title,
  children,
  aside,
}: {
  title: string;
  children: React.ReactNode;
  aside?: React.ReactNode;
}) {
  return (
    <section className={styles.requestSection}>
      <div className={`${styles.wrap} ${styles.requestGrid}`}>
        <div className={styles.requestAside}>
          <p className={styles.marginNote}>Willow Dental · Local demo</p>
          <h1 className={styles.sectionTitle}>{title}</h1>
          <p className={styles.editorialLead}>
            Weekdays, 8 AM – 5 PM
            <br />
            All times in {zone}.
          </p>
          {aside}
          <p className={styles.simNotice}>
            This is a fictional clinic. Use only the sample guests. Visits and
            email previews stay on this computer.
          </p>
        </div>
        <div className={`${styles.requestFolio} folio`}>{children}</div>
      </div>
    </section>
  );
}

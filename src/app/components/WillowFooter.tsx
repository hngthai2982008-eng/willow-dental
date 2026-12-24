import Link from "next/link";
import styles from "../willow.module.css";
import { ArrowLeftIcon, WillowBotanicalMark } from "./WillowIcons";

export function WillowFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.wrap}>
        <div className={styles.footerGrid}>
          <div className={styles.footerBrand}>
            <Link
              href="/"
              className={styles.footerBrandRow}
              aria-label="Willow Dental home"
            >
              <WillowBotanicalMark size={34} />
              <span className={styles.footerBrandName}>Willow Dental</span>
            </Link>
            <p className={styles.footerText}>
              An unhurried neighborhood dental studio concept shaped around warm
              daylight rooms, open conversation, and weekday scheduling at a
              calm pace.
            </p>
          </div>

          <div>
            <h2 className={styles.footerColTitle}>Navigation</h2>
            <ul className={styles.footerNav}>
              <li>
                <Link href="/" className={styles.footerLink}>
                  Practice overview
                </Link>
              </li>
              <li>
                <Link href="/services" className={styles.footerLink}>
                  Services & care menu
                </Link>
              </li>
              <li>
                <Link href="/book" className={styles.footerLink}>
                  Book a demo visit
                </Link>
              </li>
              <li>
                <Link href="/#questions" className={styles.footerLink}>
                  Common questions
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h2 className={styles.footerColTitle}>Studio schedule</h2>
            <p className={styles.footerText}>
              Monday through Friday
              <br />
              8:00 AM – 5:00 PM (America/Chicago)
            </p>
            <p className={styles.footerText} style={{ marginTop: "0.85rem" }}>
              Fictional US dental studio created strictly as a design and web
              engineering demonstration. No real appointments are booked.
            </p>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <span>
            Willow Dental — Fictional clinic demo. Use sample details only.
          </span>
          <Link href="/staff" className={styles.conceptReturnLink}>
            <ArrowLeftIcon size={16} />
            <span>Staff schedule</span>
          </Link>
        </div>
      </div>
    </footer>
  );
}

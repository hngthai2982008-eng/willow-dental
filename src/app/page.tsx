import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { WillowFaq } from "./components/WillowFaq";
import { ArrowRightIcon, WillowSprigWatermark } from "./components/WillowIcons";
import { HOME_FAQS, HOME_FEATURED_SERVICES, STUDIO_PRINCIPLES } from "./data";
import styles from "./willow.module.css";

export const metadata: Metadata = {
  title: {
    absolute: "Willow Dental — Unhurried Boutique Dental Studio",
  },
  description:
    "Preventive checkups, restorative care, and clear treatment conversations in a sunlit neighborhood dental studio concept. Explore services and book a fictional visit.",
  openGraph: {
    title: "Willow Dental — Unhurried Boutique Dental Studio",
    description:
      "Warm, editorial neighborhood dental studio concept with weekday visit scheduling preview.",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/willow/smile.webp",
        alt: "Smiling adult portrait in natural window light",
      },
    ],
  },
};

export default function WillowHomePage() {
  return (
    <>
      {/* Asymmetric Editorial Hero */}
      <section
        className={styles.heroSection}
        aria-labelledby="willow-hero-title"
      >
        <WillowSprigWatermark className={styles.heroWatermark} />

        <div className={`${styles.wrap} ${styles.heroGrid}`}>
          <div className={styles.heroCopy}>
            <h1 id="willow-hero-title" className={styles.heroTitle}>
              Neighborhood dental care, <em>at your pace.</em>
            </h1>

            <p className={styles.editorialLead}>
              From your first checkup to a new crown, we set aside time to
              explain your options and answer your questions.
            </p>

            <div className={styles.heroActions}>
              <a href="/book" className={styles.btnPrimary}>
                <span>Book a demo visit</span>
                <ArrowRightIcon size={16} />
              </a>
              <Link href="/services" className={styles.textLink}>
                <span>See all services</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>

            <div className={styles.heroLedger}>
              <div className={styles.heroLedgerItem}>
                <span className={styles.heroLedgerLabel}>Monday to Friday</span>
                <span className={styles.heroLedgerValue}>
                  8:00 AM – 5:00 PM (America/Chicago)
                </span>
              </div>
              <div className={styles.heroLedgerItem}>
                <span className={styles.heroLedgerLabel}>Visit length</span>
                <span className={styles.heroLedgerValue}>45 – 90 minutes</span>
              </div>
            </div>
          </div>

          <div className={styles.heroMediaWrap}>
            <div className={styles.heroPortraitBackdrop} aria-hidden="true" />
            <div className={styles.heroPortraitFrame}>
              <Image
                src="/willow/smile.webp"
                alt="Warm smiling adult portrait in soft natural daylight"
                fill
                preload
                sizes="(max-width: 960px) 100vw, 56vw"
                className={styles.coverImg}
                style={{ objectFit: "cover", objectPosition: "center 20%" }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Studio & Atmosphere Spread */}
      <section
        className={styles.studioSection}
        aria-labelledby="willow-studio-heading"
      >
        <div className={`${styles.wrap} ${styles.studioGrid}`}>
          <div className={styles.studioPhotoFrame}>
            <Image
              src="/willow/studio.webp"
              alt="Bright dental treatment room with a chair beside the window"
              fill
              sizes="(max-width: 960px) 100vw, 55vw"
              className={styles.coverImg}
              style={{ objectFit: "cover", objectPosition: "center center" }}
            />
          </div>

          <div className={styles.studioBody}>
            <div>
              <p className={styles.marginNote}>The studio</p>
              <h2 id="willow-studio-heading" className={styles.sectionTitle}>
                A dental studio built for ease
              </h2>
            </div>

            <p className={styles.editorialLead}>
              Bright treatment rooms, natural wood, and dedicated minutes before
              we begin to talk through what matters to you. Visits move at your
              pace rather than a waiting room clock.
            </p>

            <ul className={styles.principlesList}>
              {STUDIO_PRINCIPLES.map((principle) => (
                <li key={principle.id} className={styles.principleItem}>
                  <h3 className={styles.principleTitle}>{principle.title}</h3>
                  <p className={styles.principleText}>
                    {principle.description}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Deep Pine Services Band */}
      <section
        className={styles.pineBand}
        aria-labelledby="willow-services-heading"
      >
        <WillowSprigWatermark className={styles.pineWatermark} />

        <div className={styles.wrap}>
          <div className={styles.pineHeader}>
            <div>
              <h2 id="willow-services-heading" className={styles.pineTitle}>
                Everyday care and <em>thoughtful</em> restoration
              </h2>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              <p className={styles.pineLead}>
                Every visit starts with plain-language explanations and reserved
                time for questions before any treatment begins.
              </p>
              <Link href="/services" className={styles.pineLink}>
                <span>Explore full care menu</span>
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>

          <div className={styles.pineGrid}>
            <div className={styles.carePhotoFrame}>
              <Image
                src="/willow/care.webp"
                alt="Dental professional smiling attentively inside a sunlit treatment suite"
                fill
                sizes="(max-width: 860px) 100vw, 38vw"
                className={styles.coverImg}
                style={{ objectFit: "cover", objectPosition: "center 18%" }}
              />
            </div>

            <ul className={styles.serviceLedger}>
              {HOME_FEATURED_SERVICES.map((service) => (
                <li key={service.id} className={styles.serviceLedgerItem}>
                  <Link
                    href={`/services#${service.id}`}
                    className={styles.serviceLedgerLink}
                  >
                    <div className={styles.serviceLedgerTop}>
                      <span className={styles.serviceLedgerName}>
                        {service.name}
                      </span>
                      <span className={styles.serviceLedgerDuration}>
                        {service.minutes} min
                      </span>
                    </div>
                    <p className={styles.serviceLedgerSummary}>
                      {service.summary}
                    </p>
                    <span
                      className={styles.serviceLedgerArrow}
                      aria-hidden="true"
                    >
                      <ArrowRightIcon size={16} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Accessible FAQ Accordion */}
      <WillowFaq
        id="questions"
        heading="Questions guests ask first"
        intro="Straightforward answers on how appointments are paced, what to expect at a first visit, and how this concept demo works."
        items={HOME_FAQS}
      />
    </>
  );
}

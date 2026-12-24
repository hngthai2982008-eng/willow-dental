import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ServicesExperience } from "../components/ServicesExperience";
import { WillowFaq } from "../components/WillowFaq";
import { ArrowLeftIcon, ArrowRightIcon } from "../components/WillowIcons";
import { SERVICES_FAQS } from "../data";
import styles from "../willow.module.css";

export const metadata: Metadata = {
  title: "Services & Care Menu",
  description:
    "Browse preventive checkups, restorative care, and comfort-focused dental services at Willow Dental, then preview a demo appointment.",
  openGraph: {
    title: "Services & Care Menu | Willow Dental",
    description:
      "Preventive, restorative, and comfort-focused dental care options paced around clear conversations and weekday scheduling.",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/willow/care.webp",
        alt: "Dentist reviewing an X-ray with a patient",
      },
    ],
  },
};

export default function WillowServicesPage() {
  return (
    <>
      <section
        className={styles.servicesHero}
        aria-labelledby="willow-services-title"
      >
        <div className={styles.wrap}>
          <Link href="/" className={styles.backLink}>
            <ArrowLeftIcon size={16} />
            <span>Back to Willow Dental</span>
          </Link>

          <div className={styles.servicesHeroGrid}>
            <div className={styles.servicesHeroCopy}>
              <h1 id="willow-services-title" className={styles.heroTitle}>
                Find the right <em>visit for you.</em>
              </h1>

              <p className={styles.editorialLead}>
                Explore what each visit includes and how long it takes.
                Choose a service to see available weekday appointments.
              </p>

              <div className={styles.heroActions}>
                <a href="/book" className={styles.btnPrimary}>
                  <span>Book a demo visit</span>
                  <ArrowRightIcon size={16} />
                </a>
                <a href="#willow-care-directory" className={styles.textLink}>
                  <span>Browse all seven services</span>
                  <ArrowRightIcon size={16} />
                </a>
              </div>
            </div>

            <div className={styles.servicesHeroMedia}>
              <Image
                src="/willow/care.webp"
                alt="Dental professional in a bright, warmly lit treatment room"
                fill
                preload
                sizes="(max-width: 960px) 100vw, 42vw"
                className={styles.coverImg}
                style={{ objectFit: "cover", objectPosition: "center 18%" }}
              />
            </div>
          </div>
        </div>
      </section>

      <ServicesExperience />

      <WillowFaq
        id="services-questions"
        heading="Questions about visits & planning"
        intro="Details on appointment combinations, written plans, and what this concept showcase intentionally leaves out."
        items={SERVICES_FAQS}
      />
    </>
  );
}

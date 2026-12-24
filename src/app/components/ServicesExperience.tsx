"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  VISIT_RHYTHM_STEPS,
  WILLOW_SERVICES,
  type ServiceCategory,
} from "../data";
import styles from "../willow.module.css";
import { ArrowRightIcon } from "./WillowIcons";

type FilterValue = "all" | ServiceCategory;

const FILTER_OPTIONS: ReadonlyArray<{ value: FilterValue; label: string }> = [
  { value: "all", label: "All care" },
  { value: "preventive", label: "Preventive" },
  { value: "restorative", label: "Restorative" },
  { value: "comfort", label: "Comfort & cosmetic" },
];

export function ServicesExperience() {
  const [activeFilter, setActiveFilter] = useState<FilterValue>("all");
  const visibleServices =
    activeFilter === "all"
      ? WILLOW_SERVICES
      : WILLOW_SERVICES.filter((service) => service.category === activeFilter);

  return (
    <>
      <section
        className={styles.directorySection}
        aria-labelledby="willow-care-directory"
      >
        <div className={styles.wrap}>
          <div className={styles.directoryTop}>
            <div>
              <p className={styles.marginNote}>Care menu</p>
              <h2 id="willow-care-directory" className={styles.sectionTitle}>
                Services paced around clarity
              </h2>
            </div>

            <div
              className={styles.filterRow}
              role="group"
              aria-label="Filter dental services by category"
            >
              {FILTER_OPTIONS.map((option) => {
                const isActive = activeFilter === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={isActive}
                    className={`${styles.filterBtn} ${
                      isActive ? styles.filterBtnActive : ""
                    }`}
                    onClick={() => setActiveFilter(option.value)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <ul className={styles.directoryList}>
            {visibleServices.map((service) => (
              <li
                key={service.id}
                id={service.id}
                className={styles.directoryRow}
              >
                <div>
                  <div className={styles.directoryMeta}>
                    <span className={styles.categoryTag}>
                      {service.categoryLabel}
                    </span>
                    <span className={styles.durationTag}>
                      {service.minutes} min
                    </span>
                  </div>
                  <h3 className={styles.directoryTitle}>{service.name}</h3>
                </div>

                <div>
                  <p className={styles.directoryDesc}>{service.details}</p>
                  <ul className={styles.directoryNotes}>
                    {service.visitNotes.map((note) => (
                      <li key={note} className={styles.directoryNoteItem}>
                        <span className={styles.noteDot} aria-hidden="true" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={styles.directoryActionCol}>
                  <Link
                    className={styles.btnQuiet}
                    href={`/book?service=${service.id}`}
                    aria-label={`Select for visit — ${service.name}`}
                  >
                    Select for visit <ArrowRightIcon size={15} />
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section
        className={styles.rhythmSection}
        aria-labelledby="willow-visit-rhythm"
      >
        <div className={`${styles.wrap} ${styles.rhythmGrid}`}>
          <div>
            <p className={styles.marginNote}>Appointment cadence</p>
            <h2 id="willow-visit-rhythm" className={styles.sectionTitle}>
              What a visit feels like, step by step
            </h2>
            <ol className={styles.rhythmSteps}>
              {VISIT_RHYTHM_STEPS.map((item) => (
                <li key={item.step} className={styles.rhythmStep}>
                  <span className={styles.stepNum} aria-hidden="true">
                    {item.step}
                  </span>
                  <div>
                    <h3 className={styles.stepTitle}>{item.title}</h3>
                    <p className={styles.stepText}>{item.description}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <div className={styles.studioPhotoFrame}>
            <Image
              src="/willow/studio.webp"
              alt="Daylight-filled Willow Dental treatment suite with warm wood finishes and soft greenery"
              fill
              sizes="(max-width: 960px) 100vw, 52vw"
              className={styles.coverImg}
              style={{ objectFit: "cover", objectPosition: "center center" }}
            />
          </div>
        </div>
      </section>
    </>
  );
}

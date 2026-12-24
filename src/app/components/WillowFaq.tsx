"use client";

import { useId, useState } from "react";
import type { WillowFaqItem } from "../data";
import styles from "../willow.module.css";
import { PlusIcon } from "./WillowIcons";

interface WillowFaqProps {
  id?: string;
  heading: string;
  intro: string;
  items: readonly WillowFaqItem[];
  defaultOpenId?: string;
}

export function WillowFaq({
  id = "questions",
  heading,
  intro,
  items,
  defaultOpenId,
}: WillowFaqProps) {
  const baseId = useId();
  const [openId, setOpenId] = useState<string | null>(
    defaultOpenId ?? items[0]?.id ?? null,
  );

  return (
    <section id={id} className={styles.faqSection} aria-labelledby={`${baseId}-heading`}>
      <div className={`${styles.wrap} ${styles.faqGrid}`}>
        <div className={styles.faqAside}>
          <p className={styles.marginNote}>Before your visit</p>
          <h2 id={`${baseId}-heading`} className={styles.sectionTitle}>
            {heading}
          </h2>
          <p className={styles.editorialLead}>{intro}</p>
        </div>

        <div className={styles.faqList}>
          {items.map((item) => {
            const isOpen = openId === item.id;
            const buttonId = `${baseId}-btn-${item.id}`;
            const panelId = `${baseId}-panel-${item.id}`;

            return (
              <div key={item.id} className={styles.faqItem}>
                <h3 className={styles.faqHeading}>
                  <button
                    id={buttonId}
                    type="button"
                    className={styles.faqTrigger}
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenId(isOpen ? null : item.id)}
                  >
                    <span className={styles.faqQuestion}>{item.question}</span>
                    <span
                      className={`${styles.faqPlus} ${isOpen ? styles.faqPlusOpen : ""}`}
                      aria-hidden="true"
                    >
                      <PlusIcon size={16} />
                    </span>
                  </button>
                </h3>

                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={styles.faqPanel}
                >
                  <p className={styles.faqAnswer}>{item.answer}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import styles from "../willow.module.css";
import {
  ArrowRightIcon,
  CloseIcon,
  MenuIcon,
  WillowBotanicalMark,
} from "./WillowIcons";

const NAV_ITEMS = [
  { href: "/", label: "Practice" },
  { href: "/services", label: "Services" },
  { href: "/#questions", label: "Questions" },
] as const;

export function WillowHeader() {
  const pathname = usePathname();
  const drawerId = useId();
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const firstDrawerLinkRef = useRef<HTMLAnchorElement>(null);

  const requestHref = "/book";

  useLayoutEffect(() => {
    return () => {
      setMenuOpen(false);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    firstDrawerLinkRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleBtnRef.current?.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
  };

  return (
    <>
      <header className={styles.header}>
        <div className={`${styles.wrap} ${styles.headerInner}`}>
          <Link
            href="/"
            className={styles.brand}
            onClick={closeMenu}
          >
            <WillowBotanicalMark size={36} />
            <span className={styles.brandWordmark}>
              <span className={styles.brandName}>Willow Dental</span>
              <span className={styles.brandSub}>Dental studio</span>
            </span>
          </Link>

          <nav className={styles.desktopNav} aria-label="Primary">
            <ul className={styles.navList}>
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : item.href === "/services"
                      ? pathname === "/services"
                      : false;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={`${styles.navLink} ${isActive ? styles.navLinkActive : ""}`}
                      aria-current={isActive ? "page" : undefined}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            <Link href={requestHref} className={styles.headerCta}>
              Book a demo visit
            </Link>
          </nav>

          <button
            ref={toggleBtnRef}
            type="button"
            className={styles.mobileToggle}
            aria-expanded={menuOpen}
            aria-controls={drawerId}
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? <CloseIcon size={18} /> : <MenuIcon size={18} />}
            <span>{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </header>

      {menuOpen ? (
        <div
          className={styles.mobileDrawerBackdrop}
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setMenuOpen(false);
              toggleBtnRef.current?.focus();
            }
          }}
        >
          <nav
            id={drawerId}
            className={styles.mobileDrawer}
            aria-label="Mobile navigation"
          >
            <ul className={styles.mobileNavList}>
              {NAV_ITEMS.map((item, index) => {
                const isActive =
                  item.href === "/"
                    ? pathname === "/"
                    : item.href === "/services"
                      ? pathname === "/services"
                      : false;

                return (
                  <li key={item.href}>
                    <Link
                      ref={index === 0 ? firstDrawerLinkRef : undefined}
                      href={item.href}
                      className={`${styles.mobileNavLink} ${
                        isActive ? styles.mobileNavLinkActive : ""
                      }`}
                      aria-current={isActive ? "page" : undefined}
                      onClick={closeMenu}
                    >
                      <span>{item.label}</span>
                      <ArrowRightIcon size={18} />
                    </Link>
                  </li>
                );
              })}
            </ul>

            <div className={styles.mobileDrawerFooter}>
              <Link
                href={requestHref}
                className={styles.btnPrimary}
                onClick={closeMenu}
              >
                <span>Book a demo visit</span>
                <ArrowRightIcon size={16} />
              </Link>
              <p className={styles.mobileDrawerNote}>
                Weekday studio hours, Monday through Friday, 8:00 AM – 5:00 PM (America/Chicago).
              </p>
            </div>
          </nav>
        </div>
      ) : null}
    </>
  );
}

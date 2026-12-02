import Link from "next/link";
import Image from "next/image";
import {
  CalendarDays,
  Images,
  Info,
  Mail,
  Newspaper,
  UsersRound,
} from "lucide-react";
import { NAV_ITEMS } from "./content";
import styles from "./site-header.module.css";

const NAV_ICONS = {
  "/about": Info,
  "/team": UsersRound,
  "/events": CalendarDays,
  "/news": Newspaper,
  "/gallery": Images,
  "/contact": Mail,
};

export default function SiteHeader({ site, currentPath }) {
  const activeIndex = NAV_ITEMS.findIndex(
    ([href]) => currentPath === href || currentPath.startsWith(`${href}/`),
  );
  const indicatorIndex = Math.max(activeIndex, 0);

  const navLinks = NAV_ITEMS.map(([href, label]) => {
    const Icon = NAV_ICONS[href];
    const isActive = activeIndex >= 0 && NAV_ITEMS[activeIndex][0] === href;

    return (
      <Link
        className={`${styles.navLink}${isActive ? ` ${styles.active}` : ""}`}
        href={href}
        key={href}
        aria-current={isActive ? "page" : undefined}
      >
        <span className={styles.navIcon}>
          {Icon && <Icon size={20} strokeWidth={1.8} aria-hidden="true" />}
        </span>
        <span className={styles.navLabel}>{label}</span>
      </Link>
    );
  });

  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link className={styles.brand} href="/" aria-label="Law Wing home">
          <span className={styles.brandMark}>
            <Image
              src="/assets/img/lawwing-logo.png"
              alt=""
              width={44}
              height={44}
            />
          </span>
          <span className={styles.brandName}>
            <b>{site.name || "Law Wing"}</b>
            <small>Legal · Political · Leadership</small>
          </span>
        </Link>
        <nav className={styles.desktopNav} aria-label="Main navigation">
          {activeIndex >= 0 && (
            <span
              className={styles.navIndicator}
              style={{
                left: `${((indicatorIndex + 0.5) / NAV_ITEMS.length) * 100}%`,
              }}
              aria-hidden="true"
            />
          )}
          {navLinks}
        </nav>
        <nav
          className={`${styles.desktopNav} ${styles.mobileNav}`}
          aria-label="Mobile navigation"
        >
          {activeIndex >= 0 && (
            <span
              className={styles.navIndicator}
              style={{
                left: `${((indicatorIndex + 0.5) / NAV_ITEMS.length) * 100}%`,
              }}
              aria-hidden="true"
            />
          )}
          {navLinks}
        </nav>
      </div>
    </header>
  );
}

import Link from "next/link";
import Image from "next/image";
import { Scale } from "lucide-react";
import { NAV_ITEMS } from "./content";
import styles from "./site-header.module.css";

export default function SiteHeader({ site, currentPath }) {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link className={styles.brand} href="/" aria-label="Law Wing home">
          <Image
            src="/assets/img/lawwing-logo.png"
            alt=""
            width={44}
            height={44}
          />
          <span>
            <b>{site.name || "Law Wing"}</b>
            <small>Legal · Political · Leadership</small>
          </span>
        </Link>
        <details className={styles.menu}>
          <summary aria-label="Open navigation">
            <Scale size={19} />
          </summary>
          <nav aria-label="Main navigation">
            {NAV_ITEMS.map(([href, label]) => (
              <Link
                href={href}
                key={href}
                aria-current={currentPath === href ? "page" : undefined}
              >
                {label}
              </Link>
            ))}
          </nav>
        </details>
        <nav className={styles.desktopNav} aria-label="Main navigation">
          {NAV_ITEMS.map(([href, label]) => (
            <Link
              href={href}
              key={href}
              aria-current={currentPath === href ? "page" : undefined}
            >
              {label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

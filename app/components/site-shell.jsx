import SiteHeader from "./site-header";
import SiteFooter from "./site-footer";
import styles from "./site-shell.module.css";

export default function SiteShell({ site, currentPath, children }) {
  return (
    <div className={`${styles.shell} min-h-screen bg-paper text-ink`}>
      <a className={styles.skip} href="#main">
        Skip to content
      </a>
      <SiteHeader site={site} currentPath={currentPath} />
      <main id="main">{children}</main>
      <SiteFooter site={site} />
    </div>
  );
}

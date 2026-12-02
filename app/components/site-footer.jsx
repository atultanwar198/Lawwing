import Link from "next/link";
import Image from "next/image";
import { MapPin } from "lucide-react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faInstagram } from "@fortawesome/free-brands-svg-icons";

import { NAV_ITEMS } from "./content";
import styles from "./site-footer.module.css";

export default function SiteFooter({ site = {} }) {
  const contact = site.contact || {};
  const emails = contact.emails || [];
  const socials = site.social || [];

  return (
    <footer className={styles.footer}>
      <div className={styles.inner}>
        <div className={styles.top}>
          <div className={styles.brandSection}>
            <Link className={styles.brand} href="/">
              <Image
                src="/assets/img/lawwing-logo.png"
                alt="Law Wing Logo"
                width={48}
                height={48}
              />
              <span>
                <b>{site.name || "Law Wing"}</b>
                <small>{site.registered || "Student-led initiative"}</small>
              </span>
            </Link>
            <p className={styles.tagline}>
              {site.tagline ||
                "Empowering Legal Minds through education, research and leadership."}
            </p>
          </div>

          <nav className={styles.navigation} aria-label="Footer navigation">
            <ul>
              {NAV_ITEMS.map(([href, label]) => (
                <li key={href}>
                  <Link href={href}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className={styles.details}>
          <div className={styles.contacts}>
            <ul>
              {emails.slice(0, 2).map((email) => (
                <li key={email.value}>
                  <a
                    className={styles.contactLink}
                    href={`mailto:${email.value}`}
                    aria-label={`${email.label}: ${email.value}`}
                  >
                    {email.value}
                  </a>
                </li>
              ))}
              {socials.slice(0, 2).map((social) => (
                <li key={social.url}>
                  <a
                    className={styles.contactLink}
                    href={social.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${social.label}: ${social.handle}`}
                  >
                    {social.url.includes("instagram.com") && (
                      <FontAwesomeIcon
                        className={styles.socialIcon}
                        icon={faInstagram}
                        aria-hidden="true"
                      />
                    )}
                    {social.handle}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {contact.address && (
            <p className={styles.location}>
              <MapPin size={15} aria-hidden="true" />
              {contact.address}
            </p>
          )}
        </div>

        <div className={styles.base}>
          <span>
            © {new Date().getFullYear()}{" "}
            {site.registered || site.name || "Law Wing"}
          </span>
          <span>Home of The Diplomats MUN &amp; YP</span>
        </div>
      </div>
    </footer>
  );
}

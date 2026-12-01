
import Link from "next/link";
import Image from "next/image";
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
      <div className={styles.grid}>

        {/* Brand Section */}
        <div className={styles.brandSection}>
          <Link className={styles.brand} href="/">
            <Image
              src="/assets/img/lawwing-logo.png"
              alt="Law Wing Logo"
              width={42}
              height={42}
            />

            <span>
              <b>{site.name || "Law Wing"}</b>
              <small>
                {site.registered || "Student-led initiative"}
              </small>
            </span>
          </Link>

          <p>
            {site.tagline || "Empowering Legal Minds through education, research and leadership."}
          </p>
        </div>

        {/* Explore Section */}
        <div>
          <h2>Explore</h2>
          <ul>
            {NAV_ITEMS.map(([href, label]) => (
              <li key={href}>
                <Link href={href}>{label}</Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact Section */}
        <div>
          <h2>Reach Us</h2>
          <ul>
            {emails.slice(0, 2).map((email) => (
              <li key={email.value}>
                <a href={`mailto:${email.value}`}>
                  {email.value}
                </a>
              </li>
            ))}

            {socials.slice(0, 2).map((social) => (
              <li key={social.url}>
                <a
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {social.url.includes("instagram.com") && (
                    <FontAwesomeIcon
                      icon={faInstagram}
                      aria-hidden="true"
                    />
                  )}
                  {" "}{social.handle}
                </a>
              </li>
            ))}

            {contact.address && (
              <li>{contact.address}</li>
            )}
          </ul>
        </div>

      </div>

      {/* Footer Bottom */}
      <div className={styles.base}>
        <span>
          © {new Date().getFullYear()}{" "}
          {site.registered || site.name || "Law Wing"}
        </span>

        <span>Home of The Diplomats MUN &amp; YP</span>
      </div>
    </footer>
  );
}

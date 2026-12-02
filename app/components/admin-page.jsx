"use client";

import { useEffect } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faScaleBalanced } from "@fortawesome/free-solid-svg-icons";
import styles from "./admin-page.module.css";

function addStylesheet(id, href) {
  if (document.getElementById(id)) return;
  const link = document.createElement("link");
  link.id = id;
  link.rel = "stylesheet";
  link.href = href;
  document.head.append(link);
}

export default function AdminPage() {
  useEffect(() => {
    document.title = "Admin — Law Wing";
    document.body.dataset.page = "admin";
    addStylesheet("lawwing-admin-styles", "/assets/css/admin.css");
    addStylesheet(
      "lawwing-google-fonts",
      "https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Playfair+Display:wght@600;700&display=swap",
    );
    const script = document.createElement("script");
    script.src = "/assets/js/admin.js";
    script.type = "module";
    script.defer = true;
    document.body.append(script);

    return () => {
      script.remove();
      document.getElementById("root")?.replaceChildren();
      document.getElementById("toasts")?.remove();
      document.getElementById("confirm")?.remove();
    };
  }, []);

  return (
    <div className={styles.admin}>
      <div id="root" className={`${styles.adminRoot} min-h-screen`}>
        <div
          className={`${styles.loading} flex min-h-screen flex-col items-center justify-center gap-3 bg-[#16120f] text-[#fffdf9]`}
          role="status"
        >
          <FontAwesomeIcon icon={faScaleBalanced} aria-hidden="true" />
          <span>Loading the admin panel…</span>
        </div>
      </div>
      <div className="toasts" id="toasts" aria-live="polite" />
      <dialog id="confirm">
        <h3 />
        <p />
        <div className="acts">
          <button className="btn ghost" value="cancel">
            Cancel
          </button>
          <button className="btn primary" value="ok">
            Delete
          </button>
        </div>
      </dialog>
    </div>
  );
}

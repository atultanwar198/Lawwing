import { $ } from "../utils.js";

function sectionId(label) {
  return `site-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

export function renderSiteInfo(container, context) {
  const {
    state,
    siteFields,
    formTools,
    getPath,
    setPath,
    request,
    toast,
    escapeHTML,
  } = context;
  const groups = [];
  for (const field of siteFields) {
    if (field.section) {
      groups.push({ title: field.section, fields: [] });
    } else {
      groups[groups.length - 1].fields.push(field);
    }
  }

  container.innerHTML = `<section class="site-page">
    <header class="collection-heading site-heading">
      <div>
        <p class="collection-eyebrow">WEBSITE SETTINGS <span>/</span> SITE INFO</p>
        <h1>Site information</h1>
        <p>Manage the details, stories, and contact information shown across your website.</p>
      </div>
      <span class="site-save-note"><span></span> Saved when you choose Save changes</span>
    </header>
    <div class="site-layout">
      <nav class="site-nav" aria-label="Site information sections">
        <span class="site-nav-label">SECTIONS</span>
        ${groups.map((group, index) => `<button type="button" data-site-target="${sectionId(group.title)}"><span>${String(index + 1).padStart(2, "0")}</span>${escapeHTML(group.title)}</button>`).join("")}
      </nav>
      <form class="form site-form" novalidate>
        <div class="site-form-intro"><div><span class="editor-step">SITE CONTENT</span><p>Changes apply across the public website.</p></div><span class="site-status"><span></span> Supabase</span></div>
        ${groups.map((group, index) => `<section class="site-section" id="${sectionId(group.title)}">
          <header class="site-section-heading"><span>${String(index + 1).padStart(2, "0")}</span><div><h2>${escapeHTML(group.title)}</h2><p>${escapeHTML(siteSectionHint(group.title))}</p></div></header>
          <div class="fields">${group.fields.map((field) => formTools.fieldHTML(field, getPath(state.site, field.k) ?? "")).join("")}</div>
        </section>`).join("")}
        <div class="form-actions site-form-actions"><button class="btn primary" id="save">Save changes</button></div>
      </form>
    </div>
  </section>`;

  container.querySelectorAll("[data-site-target]").forEach((button) => {
    button.addEventListener("click", () => {
      const target = document.getElementById(button.dataset.siteTarget);
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
      container
        .querySelectorAll("[data-site-target]")
        .forEach((navButton) =>
          navButton.setAttribute(
            "aria-current",
            String(navButton === button),
          ),
        );
    });
  });

  const form = $("form", container);
  formTools.wireForm(form, siteFields);
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formTools.collect(form, siteFields, getPath, setPath);
    const merged = {
      ...state.site,
      ...data,
      contact: { ...(state.site.contact || {}), ...(data.contact || {}) },
    };
    const button = $("#save", container);
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      state.site = await request("PUT", "site", merged);
      toast("Site information saved");
    } catch (error) {
      if (error.message !== "auth") toast(error.message, true);
    } finally {
      if (button.isConnected) {
        button.disabled = false;
        button.textContent = "Save changes";
      }
    }
  });
}

function siteSectionHint(label) {
  const hints = {
    Basics: "The organisation name and first impression.",
    About: "Your purpose, vision, and key figures.",
    "Leadership messages": "Messages from the people leading the work.",
    Team: "How the team is organised on the website.",
    Contact: "Ways for visitors to reach Law Wing.",
    Acknowledgements: "People and partners who make this possible.",
  };
  return hints[label] || "Content displayed on the public website.";
}

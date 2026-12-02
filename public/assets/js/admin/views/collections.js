import { $ } from "../utils.js";

function collectionDescription(name) {
  const descriptions = {
    news: "Publish updates, achievements, announcements, and stories from the Law Wing community.",
    events: "Keep your calendar current and give visitors the details they need to join in.",
    members: "Manage the people and roles featured across your Team page.",
    gallery: "Collect the photographs that tell the story of your events and community.",
  };
  return descriptions[name];
}

function collectionSummary(name, items) {
  if (name === "news") {
    const live = items.filter((item) => item.published !== false).length;
    return [
      [items.length, "Total stories"],
      [live, "Published"],
      [items.length - live, "Drafts"],
    ];
  }
  if (name === "events") {
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = items.filter((item) => (item.endDate || item.startDate) >= today).length;
    return [
      [items.length, "Total events"],
      [upcoming, "Upcoming"],
      [items.filter((item) => item.featured).length, "Featured"],
    ];
  }
  if (name === "members") {
    const groups = new Set(items.map((item) => item.group).filter(Boolean));
    return [
      [items.length, "Team members"],
      [groups.size, "Team groups"],
      [items.filter((item) => item.photo).length, "With photos"],
    ];
  }
  const albums = new Set(items.map((item) => item.album).filter(Boolean));
  return [
    [items.length, "Photographs"],
    [albums.size, "Albums"],
    [items.filter((item) => item.caption).length, "Captioned"],
  ];
}

function collectionRow(item, row, escapeHTML, name) {
  const safeMeta = row.meta
    .filter(Boolean)
    .map((value) =>
      [
        '<span class="pill red">Draft</span>',
        '<span class="pill green">Live</span>',
        '<span class="pill red">Featured</span>',
      ].includes(value)
        ? value
        : escapeHTML(value),
    )
    .join('<span class="collection-meta-separator">·</span>');
  const visual = row.img
    ? `<img src="${escapeHTML(row.img)}" alt="" loading="lazy">`
    : `<span>${escapeHTML((row.title || row.name || "?")[0])}</span>`;
  const nameClass = name === "members" ? " is-member" : "";
  return `<article class="collection-row${nameClass}">
    <div class="collection-thumb">${visual}</div>
    <div class="collection-row-copy">
      <strong>${escapeHTML(row.title || "Untitled")}</strong>
      <small>${safeMeta}</small>
    </div>
    <div class="collection-row-actions">
      <button class="btn ghost sm" data-edit="${escapeHTML(item.id)}">Edit</button>
      <button class="btn danger sm" data-del="${escapeHTML(item.id)}">Delete</button>
    </div>
  </article>`;
}

export function renderCollectionList(container, name, context) {
  const {
    state,
    schema,
    icons,
    escapeHTML,
    formatDate,
    go,
    request,
    upload,
    confirmDialog,
    toast,
  } = context;
  const definition = schema[name];
  const items = state[name];
  const title = name === "news" ? "News & stories" : definition.label;
  const summaries = collectionSummary(name, items);

  container.innerHTML = `<section class="collection-page">
    <header class="collection-heading">
      <div>
        <p class="collection-eyebrow">CONTENT LIBRARY <span>/</span> ${escapeHTML(definition.label.toUpperCase())}</p>
        <h1>${escapeHTML(title)}</h1>
        <p>${escapeHTML(collectionDescription(name))}</p>
      </div>
      <div class="collection-heading-actions">
        ${name === "gallery" ? `<label class="btn ghost collection-upload">${icons.plus}Upload photos<input type="file" accept="image/*" multiple hidden id="bulk"></label>` : ""}
        <button class="btn primary" id="new">${icons.plus}Add ${escapeHTML(definition.singular)}</button>
      </div>
    </header>
    <div class="collection-summary" aria-label="${escapeHTML(definition.label)} overview">
      ${summaries.map(([count, label]) => `<div class="collection-summary-card"><strong>${count}</strong><span>${escapeHTML(label)}</span></div>`).join("")}
    </div>
    <div class="collection-toolbar">
      <div><span class="collection-toolbar-count">${items.length}</span> ${escapeHTML(items.length === 1 ? definition.singular : `${definition.singular}s`)}</div>
      <label class="collection-search"><span aria-hidden="true">⌕</span><input type="search" id="q" placeholder="Search ${escapeHTML(definition.label.toLowerCase())}" aria-label="Search ${escapeHTML(definition.label)}"></label>
    </div>
    <div id="items" class="collection-results"></div>
  </section>`;

  $("#new", container).addEventListener("click", () => go(name, null));
  const draw = () => {
    const query = $("#q", container).value.trim().toLowerCase();
    let visibleItems = [...state[name]];
    if (definition.sort) visibleItems.sort(definition.sort);
    if (query) {
      visibleItems = visibleItems.filter((item) =>
        JSON.stringify(item).toLowerCase().includes(query),
      );
    }

    const results = $("#items", container);
    if (name === "gallery") {
      results.className = "collection-results gallery-results";
      if (!visibleItems.length) {
        results.innerHTML = `<div class="collection-empty"><span class="collection-empty-icon">${icons.gallery}</span><strong>${query ? "No matching photos" : "Your gallery is ready for its first photo"}</strong><p>${query ? "Try another search." : "Upload a photograph or add one with the button above."}</p></div>`;
        return;
      }
      results.innerHTML = `<div class="gallery-admin-grid">${visibleItems
        .map(
          (item) => `<article class="gallery-admin-card">
            <div class="gallery-admin-image"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.caption || "Gallery photo")}" loading="lazy"></div>
            <div class="gallery-admin-copy">
              <strong>${escapeHTML(item.caption || "Untitled photo")}</strong>
              <span>${escapeHTML(item.album || "Unsorted album")}</span>
              <div class="collection-row-actions">
                <button class="btn ghost sm" data-edit="${escapeHTML(item.id)}">Edit</button>
                <button class="btn danger sm" data-del="${escapeHTML(item.id)}">Delete</button>
              </div>
            </div>
          </article>`,
        )
        .join("")}</div>`;
      return;
    }

    results.className = "collection-results";
    if (!visibleItems.length) {
      results.innerHTML = `<div class="collection-empty"><span class="collection-empty-icon">${definition.icon}</span><strong>${query ? "Nothing matched your search" : `No ${escapeHTML(definition.label.toLowerCase())} yet`}</strong><p>${query ? "Try a different search term." : `Start by adding your first ${escapeHTML(definition.singular)}.`}</p></div>`;
      return;
    }
    results.innerHTML = `<div class="collection-list">${visibleItems
      .map((item) => collectionRow(item, definition.row(item), escapeHTML, name))
      .join("")}</div>`;
  };

  $("#q", container).addEventListener("input", draw);
  $("#items", container).addEventListener("click", async (event) => {
    const edit = event.target.closest("[data-edit]");
    const remove = event.target.closest("[data-del]");
    if (edit) {
      go(name, edit.dataset.edit);
      return;
    }
    if (!remove) return;

    const item = state[name].find((entry) => entry.id === remove.dataset.del);
    if (!item) return;
    const label = item.title || item.name || item.caption || "this item";
    if (
      !(await confirmDialog(
        `Delete ${definition.singular}?`,
        `“${label}” will be removed from the website. This can't be undone.`,
      ))
    ) {
      return;
    }
    try {
      await request("DELETE", `${name}/${encodeURIComponent(item.id)}`);
      state[name] = state[name].filter((entry) => entry.id !== item.id);
      toast("Deleted");
      go(name);
    } catch (error) {
      if (error.message !== "auth") toast(error.message, true);
    }
  });

  const bulk = $("#bulk", container);
  if (bulk) {
    bulk.addEventListener("change", async () => {
      const files = [...bulk.files];
      if (!files.length) return;
      const album = prompt("Album name for these photos (optional):", "") || "";
      toast(`Uploading ${files.length} photo${files.length > 1 ? "s" : ""}…`);
      let uploadedCount = 0;
      for (const file of files) {
        try {
          const url = await upload(file);
          const item = await request("POST", "gallery", {
            image: url,
            caption: album || file.name.replace(/\.[^.]+$/, ""),
            album,
          });
          state.gallery.unshift(item);
          uploadedCount += 1;
        } catch (error) {
          if (error.message === "auth") return;
          toast(`${file.name}: ${error.message}`, true);
        }
      }
      if (uploadedCount) toast(`${uploadedCount} photo${uploadedCount === 1 ? "" : "s"} added`);
      go("gallery");
    });
  }
  draw();
}

export function renderEditor(container, name, id, context) {
  const {
    state,
    schema,
    escapeHTML,
    formTools,
    getPath,
    setPath,
    request,
    toast,
    go,
  } = context;
  const definition = schema[name];
  const fields = typeof definition.fields === "function"
    ? definition.fields()
    : definition.fields;
  const isNew = id === null;
  const item = isNew
    ? definition.blank()
    : state[name].find((entry) => entry.id === id);
  if (!item) {
    toast("Item not found", true);
    return go(name);
  }
  const title = item.title || item.name || item.caption || "Edit item";
  const previewHref =
    !isNew && (name === "news" || name === "events")
      ? `/${name === "news" ? "article" : "event"}?id=${encodeURIComponent(item.id)}`
      : "";
  const tips = {
    news: ["Lead with a clear headline", "A concise summary helps visitors scan stories", "Use Published to keep a draft off the website"],
    events: ["Add accurate dates and venue details", "Include a registration link when available", "Feature the event to highlight it on Home"],
    members: ["Use a clear portrait photo", "Choose a team group from Site Info", "Lower display-order numbers appear first"],
    gallery: ["Use a clear caption", "Album names group photos on the Gallery page", "Landscape and portrait photos are both supported"],
  }[name];

  container.innerHTML = `<section class="editor-page">
    <header class="editor-heading">
      <div>
        <button class="editor-back" id="back">← <span>${escapeHTML(definition.label)}</span></button>
        <p class="collection-eyebrow">CONTENT LIBRARY <span>/</span> ${escapeHTML(definition.label.toUpperCase())}</p>
        <h1>${escapeHTML(isNew ? `New ${definition.singular}` : title)}</h1>
        <p>${escapeHTML(isNew ? "Add the details below. You can review everything before saving." : "Make your changes below. They’ll appear on the website after saving.")}</p>
      </div>
      ${previewHref ? `<a class="btn ghost editor-preview" target="_blank" rel="noreferrer" href="${previewHref}">View on website ↗</a>` : ""}
    </header>
    <div class="editor-layout">
      <form class="form editor-form" novalidate>
        <div class="editor-form-intro"><span class="editor-step">CONTENT DETAILS</span><span>${isNew ? "New entry" : "Editing entry"}</span></div>
        <div class="fields">${fields.map((field) => formTools.fieldHTML(field, getPath(item, field.k) ?? "")).join("")}</div>
        <div class="form-actions"><button type="button" class="btn ghost" id="cancel">Cancel</button><button class="btn primary" id="save">${isNew ? "Publish" : "Save changes"}</button></div>
      </form>
      <aside class="editor-aside">
        <div class="editor-tip-card">
          <span class="editor-tip-icon" aria-hidden="true">✦</span>
          <p class="editor-tip-kicker">A FEW HELPFUL TIPS</p>
          <h2>Make this entry count.</h2>
          <ul>${tips.map((tip) => `<li>${escapeHTML(tip)}</li>`).join("")}</ul>
        </div>
        ${!isNew ? `<div class="editor-record-card"><span>RECORD ID</span><code>${escapeHTML(item.id)}</code></div>` : ""}
      </aside>
    </div>
  </section>`;

  const form = $("form", container);
  formTools.wireForm(form, fields);
  $("#back", container).addEventListener("click", () => go(name));
  $("#cancel", container).addEventListener("click", () => go(name));
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const data = formTools.collect(form, fields, getPath, setPath);
    const missing = fields.find(
      (field) =>
        field.required &&
        !String(getPath(data, field.k) ?? "").trim(),
    );
    if (missing) {
      toast(`Please fill in “${missing.label}”`, true);
      const field = form.querySelector(`[data-k="${CSS.escape(missing.k)}"]`);
      field?.focus();
      return;
    }
    const button = $("#save", container);
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      if (isNew) {
        const saved = await request("POST", name, data);
        state[name].unshift(saved);
      } else {
        const saved = await request(
          "PUT",
          `${name}/${encodeURIComponent(id)}`,
          data,
        );
        state[name] = state[name].map((entry) =>
          entry.id === id ? saved : entry,
        );
      }
      toast(isNew ? "Published" : "Saved");
      go(name);
    } catch (error) {
      if (error.message !== "auth") toast(error.message, true);
      button.disabled = false;
      button.textContent = isNew ? "Publish" : "Save changes";
    }
  });
}

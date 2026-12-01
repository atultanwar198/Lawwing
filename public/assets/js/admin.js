// Law Wing — admin panel. Talks to /api; all content is saved to /data/*.json on the server.
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
  const root = $("#root");
  const TOKEN_KEY = "lawwing-admin-token";
  let token = (() => {
    try {
      return sessionStorage.getItem(TOKEN_KEY);
    } catch {
      return null;
    }
  })();
  const setToken = (t) => {
    token = t;
    try {
      t
        ? sessionStorage.setItem(TOKEN_KEY, t)
        : sessionStorage.removeItem(TOKEN_KEY);
    } catch {}
  };

  // ---------- api ----------
  async function req(method, path, body, headers = {}) {
    const isFile = body instanceof Blob;
    const r = await fetch("/api/" + path, {
      method,
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body && !isFile ? { "Content-Type": "application/json" } : {}),
        ...headers,
      },
      body: body ? (isFile ? body : JSON.stringify(body)) : undefined,
    });
    const data = await r.json().catch(() => ({}));
    if (r.status === 401 && path !== "login") {
      setToken(null);
      toast("Session expired. Please sign in again.", true);
      renderLogin();
      throw new Error("auth");
    }
    if (!r.ok) throw new Error(data.error || "Request failed");
    return data;
  }
  const upload = (file) =>
    req("POST", "upload", file, {
      "Content-Type": file.type,
      "X-Filename": encodeURIComponent(file.name),
    }).then((r) => r.url);

  // ---------- ui helpers ----------
  function toast(msg, err = false) {
    const t = document.createElement("div");
    t.className = "toast" + (err ? " err" : "");
    t.textContent = msg;
    $("#toasts").append(t);
    setTimeout(() => {
      t.classList.add("out");
      setTimeout(() => t.remove(), 200);
    }, 2600);
  }
  function confirmBox(title, text, okLabel = "Delete") {
    const d = $("#confirm");
    $("h3", d).textContent = title;
    $("p", d).textContent = text;
    $("[value=ok]", d).textContent = okLabel;
    return new Promise((res) => {
      const onClick = (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        d.close(b.value);
      };
      d.addEventListener("click", onClick);
      d.addEventListener(
        "close",
        () => {
          d.removeEventListener("click", onClick);
          res(d.returnValue === "ok");
        },
        { once: true },
      );
      d.returnValue = "";
      d.showModal();
      $("[value=cancel]", d).focus();
    });
  }
  const I = {
    dash: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>',
    news: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h13v16H6a2 2 0 0 1-2-2z"/><path d="M17 8h3v10a2 2 0 0 1-2 2M8 8h5M8 12h5M8 16h3"/></svg>',
    events:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>',
    members:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M21.5 20a6.5 6.5 0 0 0-4-6"/></svg>',
    gallery:
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/></svg>',
    site: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>',
  };
  const fmtDate = (d) =>
    d
      ? new Date(d + "T00:00:00").toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "";

  // ---------- schemas ----------
  const BODY_HINT =
    'Blank line = new paragraph. Lines starting with "- " become a bullet list; a short line right above a list becomes its heading.';
  const SCHEMA = {
    news: {
      label: "News",
      singular: "news post",
      icon: I.news,
      blank: () => ({
        title: "",
        date: new Date().toISOString().slice(0, 10),
        category: "Announcement",
        cover: "",
        excerpt: "",
        body: "",
        published: true,
      }),
      fields: [
        {
          k: "title",
          label: "Headline",
          type: "text",
          full: true,
          required: true,
        },
        { k: "date", label: "Date", type: "date" },
        {
          k: "category",
          label: "Category",
          type: "text",
          options: [
            "Announcement",
            "Event recap",
            "Collaboration",
            "Achievement",
            "Registrations",
            "Press",
          ],
        },
        { k: "cover", label: "Cover image", type: "image", full: true },
        {
          k: "excerpt",
          label: "Short summary",
          type: "textarea",
          full: true,
          hint: "One or two sentences shown on cards.",
        },
        {
          k: "body",
          label: "Full article",
          type: "textarea",
          tall: true,
          full: true,
          hint: BODY_HINT,
        },
        {
          k: "published",
          label: "Published (visible on the website)",
          type: "check",
          full: true,
        },
      ],
      row: (n) => ({
        img: n.cover,
        title: n.title,
        meta: [
          fmtDate(n.date),
          n.category,
          n.published === false
            ? '<span class="pill red">Draft</span>'
            : '<span class="pill green">Live</span>',
        ],
      }),
      sort: (a, b) => (b.date || "").localeCompare(a.date || ""),
    },
    events: {
      label: "Events",
      singular: "event",
      icon: I.events,
      blank: () => ({
        title: "",
        subtitle: "",
        category: "MUN & YP",
        startDate: "",
        endDate: "",
        venue: "",
        cover: "",
        summary: "",
        body: "",
        registerUrl: "",
        featured: false,
        committees: [],
        highlights: [],
        gallery: [],
      }),
      fields: [
        {
          k: "title",
          label: "Event name",
          type: "text",
          full: true,
          required: true,
        },
        {
          k: "subtitle",
          label: "Subtitle / tagline",
          type: "text",
          full: true,
        },
        {
          k: "category",
          label: "Category",
          type: "text",
          options: [
            "MUN & YP",
            "Quiz",
            "Debate",
            "Declamation",
            "Workshop",
            "Collaboration",
          ],
        },
        { k: "venue", label: "Venue", type: "text" },
        {
          k: "startDate",
          label: "Start date",
          type: "date",
          hint: "Leave empty for an ongoing series.",
        },
        {
          k: "endDate",
          label: "End date",
          type: "date",
          hint: "Optional — for multi-day events.",
        },
        {
          k: "cover",
          label: "Cover image / poster",
          type: "image",
          full: true,
        },
        { k: "summary", label: "Short summary", type: "textarea", full: true },
        {
          k: "body",
          label: "Full details",
          type: "textarea",
          tall: true,
          full: true,
          hint: BODY_HINT + " Use it for fees, accommodation, rules, etc.",
        },
        {
          k: "registerUrl",
          label: "Registration link",
          type: "url",
          full: true,
          hint: "Google Form, Linktree, etc.",
        },
        {
          k: "committees",
          label: "Committees & agendas",
          type: "repeat",
          full: true,
          item: "Committee",
          sub: [
            { k: "name", label: "Committee", type: "text" },
            {
              k: "desc",
              label: "Agenda / description",
              type: "textarea",
              full: true,
            },
          ],
        },
        {
          k: "highlights",
          label: "Highlights",
          type: "lines",
          full: true,
          hint: "One per line — chief guests, socials, prizes…",
        },
        { k: "gallery", label: "Photos", type: "images", full: true },
        {
          k: "featured",
          label: "Feature this event on the home page",
          type: "check",
          full: true,
        },
      ],
      row: (e) => ({
        img: e.cover,
        title: e.title,
        meta: [
          e.startDate ? fmtDate(e.startDate) : "Ongoing",
          e.venue,
          e.category,
          e.featured ? '<span class="pill red">Featured</span>' : "",
        ],
      }),
      sort: (a, b) => (b.startDate || "").localeCompare(a.startDate || ""),
    },
    members: {
      label: "Members",
      singular: "member",
      icon: I.members,
      blank: () => ({
        name: "",
        role: "",
        group: (state.site.teamGroups || [])[0] || "",
        photo: "",
        instagram: "",
        bio: "",
        order: (state.members || []).length + 1,
      }),
      fields: () => [
        { k: "name", label: "Full name", type: "text", required: true },
        {
          k: "role",
          label: "Role / designation",
          type: "text",
          required: true,
        },
        {
          k: "group",
          label: "Team group",
          type: "text",
          options: state.site.teamGroups || [],
          hint: "Members are grouped on the Team page by this. Manage the list in Site info.",
        },
        {
          k: "order",
          label: "Display order",
          type: "number",
          hint: "Lower numbers show first.",
        },
        { k: "photo", label: "Photo", type: "image", full: true },
        {
          k: "instagram",
          label: "Instagram handle",
          type: "text",
          hint: "Optional, e.g. @lawwing__",
        },
        {
          k: "bio",
          label: "Short bio",
          type: "textarea",
          full: true,
          hint: "Optional.",
        },
      ],
      row: (m) => ({ img: m.photo, title: m.name, meta: [m.role, m.group] }),
      sort: (a, b) =>
        (a.group || "").localeCompare(b.group || "") ||
        (a.order || 0) - (b.order || 0),
    },
    gallery: {
      label: "Gallery",
      singular: "photo",
      icon: I.gallery,
      blank: () => ({ image: "", caption: "", album: "" }),
      fields: () => [
        {
          k: "image",
          label: "Photo",
          type: "image",
          full: true,
          required: true,
        },
        { k: "caption", label: "Caption", type: "text", full: true },
        {
          k: "album",
          label: "Album",
          type: "text",
          options: [
            ...new Set(
              (state.gallery || []).map((g) => g.album).filter(Boolean),
            ),
          ],
          hint: "Used for the filter chips on the Gallery page.",
        },
      ],
    },
  };
  const SITE_FIELDS = [
    { section: "Basics" },
    { k: "name", label: "Organisation name", type: "text" },
    { k: "registered", label: "Registered name", type: "text" },
    { k: "tagline", label: "Tagline", type: "text", full: true },
    {
      k: "heroKicker",
      label: "Small label above the home headline",
      type: "text",
      full: true,
    },
    { section: "About" },
    {
      k: "about",
      label: "About Law Wing",
      type: "textarea",
      tall: true,
      full: true,
      hint: BODY_HINT,
    },
    { k: "vision", label: "Vision forward", type: "textarea", full: true },
    {
      k: "objectives",
      label: "Objectives",
      type: "repeat",
      full: true,
      item: "Objective",
      sub: [
        { k: "title", label: "Title", type: "text", full: true },
        { k: "text", label: "Description", type: "textarea", full: true },
      ],
    },
    {
      k: "stats",
      label: "Numbers band (home page)",
      type: "repeat",
      full: true,
      item: "Stat",
      sub: [
        { k: "value", label: "Value", type: "text" },
        { k: "label", label: "Label", type: "text" },
      ],
    },
    { section: "Leadership messages" },
    {
      k: "messages",
      label: "Messages (the first one is shown on the home page)",
      type: "repeat",
      full: true,
      item: "Message",
      sub: [
        { k: "name", label: "Name", type: "text" },
        { k: "role", label: "Role", type: "text" },
        { k: "photo", label: "Photo", type: "image", full: true },
        { k: "text", label: "Message", type: "textarea", full: true },
      ],
    },
    { section: "Team" },
    {
      k: "teamGroups",
      label: "Team groups",
      type: "lines",
      full: true,
      hint: "One per line, in the order they appear on the Team page.",
    },
    { section: "Contact" },
    { k: "contact.address", label: "Address", type: "text", full: true },
    {
      k: "contact.emails",
      label: "Emails",
      type: "repeat",
      full: true,
      item: "Email",
      sub: [
        { k: "label", label: "Label", type: "text" },
        { k: "value", label: "Email", type: "email" },
      ],
    },
    {
      k: "contact.phones",
      label: "Phone numbers",
      type: "repeat",
      full: true,
      item: "Phone",
      sub: [
        { k: "label", label: "Label", type: "text" },
        { k: "value", label: "Number", type: "text" },
      ],
    },
    {
      k: "social",
      label: "Social & links",
      type: "repeat",
      full: true,
      item: "Link",
      sub: [
        { k: "label", label: "Label", type: "text" },
        { k: "handle", label: "Display text", type: "text" },
        { k: "url", label: "URL", type: "url", full: true },
      ],
    },
    { section: "Acknowledgements" },
    {
      k: "thanks",
      label: "Special thanks",
      type: "repeat",
      full: true,
      item: "Person",
      sub: [
        { k: "name", label: "Name", type: "text" },
        { k: "role", label: "Role", type: "text" },
      ],
    },
    {
      k: "partners",
      label: "Partners & collaborators",
      type: "repeat",
      full: true,
      item: "Partner",
      sub: [
        { k: "name", label: "Name", type: "text" },
        { k: "note", label: "Note", type: "text" },
      ],
    },
  ];

  // ---------- state ----------
  const state = {
    view: "dashboard",
    site: {},
    news: [],
    events: [],
    members: [],
    gallery: [],
  };
  const getPath = (o, p) =>
    p.split(".").reduce((a, k) => (a == null ? a : a[k]), o);
  const setPath = (o, p, v) => {
    const ks = p.split(".");
    let t = o;
    ks.slice(0, -1).forEach((k) => {
      t[k] = t[k] && typeof t[k] === "object" ? t[k] : {};
      t = t[k];
    });
    t[ks.at(-1)] = v;
  };

  async function loadAll() {
    const [site, news, events, members, gallery] = await Promise.all(
      ["site", "news", "events", "members", "gallery"].map((p) =>
        req("GET", p),
      ),
    );
    Object.assign(state, { site, news, events, members, gallery });
  }

  // ---------- login ----------
  function renderLogin() {
    root.innerHTML = `<div class="login"><form>
      <img src="/assets/img/lawwing-logo.png" alt="">
      <h1>Law Wing Admin</h1><p>Sign in to manage news, events, members and site info.</p>
      <div class="field"><label for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" required></div>
      <button class="btn primary" style="justify-content:center">Sign in</button>
      <p class="err-text" aria-live="assertive"></p>
      <p><a href="/" style="color:inherit">← Back to website</a></p>
    </form></div>`;
    const f = $("form", root);
    $("#pw").focus();
    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      const b = $("button", f);
      b.disabled = true;
      $(".err-text", f).textContent = "";
      try {
        const { token: t } = await req("POST", "login", {
          password: $("#pw").value,
        });
        setToken(t);
        await boot();
      } catch (err) {
        $(".err-text", f).textContent =
          err.message === "Wrong password"
            ? "That password is not right."
            : err.message;
        b.disabled = false;
        $("#pw").select();
      }
    });
  }

  // ---------- shell ----------
  const VIEWS = [
    ["dashboard", "Dashboard", I.dash],
    ["news", "News", I.news],
    ["events", "Events", I.events],
    ["members", "Members", I.members],
    ["gallery", "Gallery", I.gallery],
    ["site", "Site info", I.site],
  ];
  function renderShell() {
    root.innerHTML = `<div class="app">
      <aside class="side">
        <a class="brand" href="/" target="_blank"><img src="/assets/img/lawwing-logo.png" alt=""><span><b>Law Wing</b><small>Admin</small></span></a>
        <nav>${VIEWS.map(([v, l, ic]) => `<button class="nav" data-view="${v}">${ic}${l}${state[v] && Array.isArray(state[v]) ? `<span class="count">${state[v].length}</span>` : ""}</button>`).join("")}</nav>
        <div class="foot"><a href="/" target="_blank">View website ↗</a><button id="logout">Sign out</button></div>
      </aside>
      <div style="min-width:0">
        <div class="mobile-nav">${VIEWS.map(([v, l]) => `<button data-view="${v}">${l}</button>`).join("")}<button id="logout2">Sign out</button></div>
        <main id="view"></main>
      </div>
    </div>`;
    root
      .querySelectorAll("[data-view]")
      .forEach((b) => b.addEventListener("click", () => go(b.dataset.view)));
    const out = async () => {
      try {
        await req("POST", "logout");
      } catch {}
      setToken(null);
      renderLogin();
    };
    $("#logout").addEventListener("click", out);
    $("#logout2").addEventListener("click", out);
  }
  function go(view, arg) {
    state.view = view;
    root
      .querySelectorAll("[data-view]")
      .forEach((b) => b.setAttribute("aria-current", b.dataset.view === view));
    root.querySelectorAll(".side .count").forEach((c) => {
      const v = c.parentElement.dataset.view;
      c.textContent = state[v].length;
    });
    const v = $("#view");
    if (view === "dashboard") renderDashboard(v);
    else if (view === "site") renderSite(v);
    else if (arg !== undefined) renderEditor(v, view, arg);
    else renderList(v, view);
    window.scrollTo(0, 0);
  }

  // ---------- dashboard ----------
  function renderDashboard(v) {
    const today = new Date().toISOString().slice(0, 10);
    const upcoming = state.events.filter(
      (e) => (e.endDate || e.startDate) >= today,
    ).length;
    v.innerHTML = `<div class="top"><div><h1>Welcome back</h1><p>Everything you change here is saved to the <code>data/</code> folder and appears on the website immediately.</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn primary" data-new="news">${I.plus}New post</button><button class="btn ghost" data-new="events">${I.plus}New event</button></div></div>
      <div class="cards">
        <button class="stat" data-go="news"><b>${state.news.length}</b><span>News posts</span></button>
        <button class="stat" data-go="events"><b>${state.events.length}</b><span>Events · ${upcoming} upcoming</span></button>
        <button class="stat" data-go="members"><b>${state.members.length}</b><span>Team entries</span></button>
        <button class="stat" data-go="gallery"><b>${state.gallery.length}</b><span>Gallery photos</span></button>
      </div>
      <div class="panel"><h2>Quick guide</h2><ol>
        <li><b>News</b> — announcements, results and event recaps. Untick “Published” to keep a draft.</li>
        <li><b>Events</b> — add the date, venue, poster, committees and a registration link. Future dates show as “Upcoming”.</li>
        <li><b>Members</b> — photo, name and role. The group decides which section of the Team page they appear in.</li>
        <li><b>Gallery</b> — drop in many photos at once and give them an album name.</li>
        <li><b>Site info</b> — about text, objectives, leadership messages, contact details and social links.</li>
      </ol></div>`;
    v.querySelectorAll("[data-go]").forEach((b) =>
      b.addEventListener("click", () => go(b.dataset.go)),
    );
    v.querySelectorAll("[data-new]").forEach((b) =>
      b.addEventListener("click", () => go(b.dataset.new, null)),
    );
  }

  // ---------- lists ----------
  function renderList(v, coll) {
    const S = SCHEMA[coll];
    v.innerHTML = `<div class="top"><div><h1>${S.label}</h1><p>${state[coll].length} ${S.singular}${state[coll].length === 1 ? "" : "s"}</p></div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        ${coll === "gallery" ? `<label class="btn ghost" style="cursor:pointer">${I.plus}Upload many<input type="file" accept="image/*" multiple hidden id="bulk"></label>` : ""}
        <button class="btn primary" id="new">${I.plus}New ${S.singular}</button></div></div>
      <div class="search"><input type="text" id="q" placeholder="Search ${S.label.toLowerCase()}…" aria-label="Search"></div>
      <div id="items"></div>`;
    $("#new").addEventListener("click", () => go(coll, null));
    const draw = () => {
      const q = $("#q").value.trim().toLowerCase();
      let items = [...state[coll]];
      if (S.sort) items.sort(S.sort);
      if (q)
        items = items.filter((x) =>
          JSON.stringify(x).toLowerCase().includes(q),
        );
      const box = $("#items");
      if (!items.length) {
        box.innerHTML = `<div class="list"><div class="empty">${q ? "Nothing matches your search." : `No ${S.label.toLowerCase()} yet. Click “New ${S.singular}” to add one.`}</div></div>`;
        return;
      }
      if (coll === "gallery") {
        box.innerHTML = `<div class="grid-thumbs">${items
          .map(
            (
              g,
            ) => `<div class="gth"><img src="${esc(g.image)}" alt="" loading="lazy"><div><small>${esc(g.caption || "No caption")}</small><small>${esc(g.album || "")}</small>
          <span style="display:flex;gap:6px"><button class="btn ghost sm" data-edit="${esc(g.id)}">Edit</button><button class="btn danger sm" data-del="${esc(g.id)}">Delete</button></span></div></div>`,
          )
          .join("")}</div>`;
      } else {
        box.innerHTML = `<div class="list">${items
          .map((x) => {
            const r = S.row(x);
            return `<div class="row">
          <div class="th">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : esc((r.title || "?")[0])}</div>
          <div style="min-width:0"><b>${esc(r.title || "Untitled")}</b><small>${r.meta
            .filter(Boolean)
            .map((m) => (m.startsWith("<span") ? m : esc(m)))
            .join(" · ")}</small></div>
          <div class="acts"><button class="btn ghost sm" data-edit="${esc(x.id)}">Edit</button><button class="btn danger sm" data-del="${esc(x.id)}">Delete</button></div></div>`;
          })
          .join("")}</div>`;
      }
    };
    $("#q").addEventListener("input", draw);
    $("#items").addEventListener("click", async (e) => {
      const ed = e.target.closest("[data-edit]"),
        del = e.target.closest("[data-del]");
      if (ed) go(coll, ed.dataset.edit);
      if (del) {
        const item = state[coll].find((x) => x.id === del.dataset.del);
        const name = item.title || item.name || item.caption || "this item";
        if (
          !(await confirmBox(
            `Delete ${S.singular}?`,
            `“${name}” will be removed from the website. This can't be undone.`,
          ))
        )
          return;
        try {
          await req("DELETE", `${coll}/${encodeURIComponent(item.id)}`);
          state[coll] = state[coll].filter((x) => x.id !== item.id);
          toast("Deleted");
          go(coll);
        } catch (err) {
          if (err.message !== "auth") toast(err.message, true);
        }
      }
    });
    const bulk = $("#bulk");
    if (bulk)
      bulk.addEventListener("change", async () => {
        const files = [...bulk.files];
        if (!files.length) return;
        const album =
          prompt("Album name for these photos (optional):", "") || "";
        toast(`Uploading ${files.length} photo${files.length > 1 ? "s" : ""}…`);
        for (const f of files) {
          try {
            const url = await upload(f);
            const item = await req("POST", "gallery", {
              image: url,
              caption: album || f.name.replace(/\.[^.]+$/, ""),
              album,
            });
            state.gallery.unshift(item);
          } catch (err) {
            if (err.message === "auth") return;
            toast(`${f.name}: ${err.message}`, true);
          }
        }
        toast("Photos added");
        go("gallery");
      });
    draw();
  }

  // ---------- form builder ----------
  function fieldHTML(f, value, prefix = "") {
    const id = "f_" + (prefix + f.k).replace(/\W/g, "_");
    const full = f.full ? " full" : "";
    const hint = f.hint ? `<span class="hint">${esc(f.hint)}</span>` : "";
    const req = f.required ? " required" : "";
    switch (f.type) {
      case "check":
        return `<div class="field${full}"><label class="check"><input type="checkbox" data-k="${f.k}" ${value ? "checked" : ""}>${esc(f.label)}</label>${hint}</div>`;
      case "textarea":
        return `<div class="field${full}"><label for="${id}">${esc(f.label)}</label><textarea id="${id}" data-k="${f.k}" class="${f.tall ? "tall" : ""}"${req}>${esc(value)}</textarea>${hint}</div>`;
      case "lines":
        return `<div class="field${full}"><label for="${id}">${esc(f.label)}</label><textarea id="${id}" data-k="${f.k}" data-type="lines">${esc((value || []).join("\n"))}</textarea>${hint}</div>`;
      case "image":
        return `<div class="field${full}"><span class="lab">${esc(f.label)}</span><div class="img-field" data-k="${f.k}" data-type="image">
          <div class="pv">${value ? `<img src="${esc(value)}" alt="">` : "No image"}</div>
          <div class="ctl"><div class="btns"><label class="btn ghost sm" style="cursor:pointer">Upload<input type="file" accept="image/*" hidden></label><button type="button" class="btn ghost sm" data-clear>Remove</button></div>
          <input type="text" value="${esc(value)}" placeholder="/uploads/… or https://…" aria-label="${esc(f.label)} URL"${req}></div></div>${hint}</div>`;
      case "images":
        return `<div class="field${full}"><span class="lab">${esc(f.label)}</span><div class="imgs" data-k="${f.k}" data-type="images">
          ${(value || []).map((u) => `<div class="it" data-url="${esc(u)}"><img src="${esc(u)}" alt=""><button type="button" aria-label="Remove photo">×</button></div>`).join("")}
          <label class="drop">+ Add photos<input type="file" accept="image/*" multiple hidden></label></div>${hint}</div>`;
      case "repeat":
        return `<div class="field${full}"><span class="lab">${esc(f.label)}</span><div class="repeat" data-k="${f.k}" data-type="repeat">
          ${(value || []).map((it, i) => repItem(f, it, i)).join("")}
          <button type="button" class="btn ghost sm" data-add style="justify-self:start">${I.plus}Add ${esc(f.item.toLowerCase())}</button></div>${hint}</div>`;
      default: {
        const list =
          f.options && f.options.length
            ? `<datalist id="${id}_dl">${f.options.map((o) => `<option value="${esc(o)}">`).join("")}</datalist>`
            : "";
        return `<div class="field${full}"><label for="${id}">${esc(f.label)}</label><input id="${id}" type="${f.type}" data-k="${f.k}" value="${esc(value)}" ${list ? `list="${id}_dl"` : ""}${req}>${list}${hint}</div>`;
      }
    }
  }
  function repItem(f, it = {}, i = 0) {
    return `<div class="rep-item"><div class="rep-head"><span>${esc(f.item)} ${i + 1}</span><div>
      <button type="button" class="icon-btn" data-up aria-label="Move up">↑</button><button type="button" class="icon-btn" data-down aria-label="Move down">↓</button><button type="button" class="icon-btn" data-rm aria-label="Remove">×</button></div></div>
      <div class="rep-fields">${f.sub.map((s) => fieldHTML(s, it[s.k] ?? "", `${f.k}_${i}_${Math.random().toString(36).slice(2, 6)}_`)).join("")}</div></div>`;
  }
  function renumber(rep, f) {
    rep.querySelectorAll(":scope > .rep-item").forEach((el, i) => {
      $(".rep-head span", el).textContent = `${f.item} ${i + 1}`;
    });
  }

  function wireForm(form, fields) {
    const flat = fields.filter((f) => f.k);
    form.addEventListener("click", async (e) => {
      const t = e.target;
      const imgField = t.closest("[data-type=image]");
      if (t.closest("[data-clear]") && imgField) {
        $("input[type=text]", imgField).value = "";
        $(".pv", imgField).innerHTML = "No image";
      }
      const it = t.closest(".imgs .it button");
      if (it) it.parentElement.remove();
      const rep = t.closest("[data-type=repeat]");
      if (rep) {
        const f = flat.find((x) => x.k === rep.dataset.k);
        if (t.closest("[data-add]")) {
          const n = rep.querySelectorAll(":scope > .rep-item").length;
          t.closest("[data-add]").insertAdjacentHTML(
            "beforebegin",
            repItem(f, {}, n),
          );
          rep
            .querySelectorAll(":scope > .rep-item")
            [n].querySelector("input,textarea")
            ?.focus();
        }
        const item = t.closest(".rep-item");
        if (item && t.closest("[data-rm]")) item.remove();
        if (
          item &&
          t.closest("[data-up]") &&
          item.previousElementSibling?.classList.contains("rep-item")
        )
          item.previousElementSibling.before(item);
        if (
          item &&
          t.closest("[data-down]") &&
          item.nextElementSibling?.classList.contains("rep-item")
        )
          item.nextElementSibling.after(item);
        renumber(rep, f);
      }
    });
    form.addEventListener("input", (e) => {
      const imgField = e.target.closest("[data-type=image]");
      if (imgField && e.target.type === "text") {
        const u = e.target.value.trim();
        $(".pv", imgField).innerHTML = u
          ? `<img src="${esc(u)}" alt="">`
          : "No image";
      }
    });
    form.addEventListener("change", async (e) => {
      if (e.target.type !== "file") return;
      const files = [...e.target.files];
      e.target.value = "";
      if (!files.length) return;
      const single = e.target.closest("[data-type=image]"),
        multi = e.target.closest("[data-type=images]");
      try {
        if (single) {
          $(".pv", single).textContent = "Uploading…";
          const url = await upload(files[0]);
          $("input[type=text]", single).value = url;
          $(".pv", single).innerHTML = `<img src="${esc(url)}" alt="">`;
        } else if (multi) {
          const drop = $(".drop", multi);
          for (const f of files) {
            const url = await upload(f);
            drop.insertAdjacentHTML(
              "beforebegin",
              `<div class="it" data-url="${esc(url)}"><img src="${esc(url)}" alt=""><button type="button" aria-label="Remove photo">×</button></div>`,
            );
          }
        }
        toast("Image uploaded");
      } catch (err) {
        if (err.message !== "auth") toast(err.message, true);
        if (single) $(".pv", single).textContent = "Upload failed";
      }
    });
  }
  function collect(container, fields) {
    const out = {};
    for (const f of fields) {
      if (!f.k) continue;
      const el = findOwn(container, f.k);
      if (!el) continue;
      let v;
      if (f.type === "check") v = el.checked;
      else if (f.type === "lines")
        v = el.value
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
      else if (f.type === "image") v = $("input[type=text]", el).value.trim();
      else if (f.type === "images")
        v = [...el.querySelectorAll(".it")].map((x) => x.dataset.url);
      else if (f.type === "repeat")
        v = [...el.querySelectorAll(":scope > .rep-item")]
          .map((item) => collect($(".rep-fields", item), f.sub))
          .filter((o) => Object.values(o).some((x) => String(x).trim()));
      else if (f.type === "number") v = el.value === "" ? "" : Number(el.value);
      else v = el.value.trim();
      setPath(out, f.k, v);
    }
    return out;
  }
  // the field element that belongs to this level (the form itself, or one repeat item), not to a nested repeat item
  function findOwn(container, k) {
    return [...container.querySelectorAll(`[data-k="${CSS.escape(k)}"]`)].find(
      (el) => el.parentElement.closest(".rep-fields, form") === container,
    );
  }

  // ---------- editor ----------
  function renderEditor(v, coll, id) {
    const S = SCHEMA[coll];
    const fields = typeof S.fields === "function" ? S.fields() : S.fields;
    const isNew = id === null;
    const item = isNew ? S.blank() : state[coll].find((x) => x.id === id);
    if (!item) {
      toast("Item not found", true);
      return go(coll);
    }
    v.innerHTML = `<div class="top"><div><button class="btn ghost sm" id="back">← ${S.label}</button><h1 style="margin-top:12px">${isNew ? `New ${S.singular}` : esc(item.title || item.name || item.caption || "Edit")}</h1></div>
      ${!isNew && (coll === "news" || coll === "events") ? `<a class="btn ghost" target="_blank" href="/${coll === "news" ? "article" : "event"}?id=${encodeURIComponent(item.id)}">View on site ↗</a>` : ""}</div>
      <form class="form" novalidate><div class="fields">${fields.map((f) => fieldHTML(f, getPath(item, f.k) ?? "")).join("")}</div>
      <div class="form-actions"><button type="button" class="btn ghost" id="cancel">Cancel</button><button class="btn primary" id="save">${isNew ? "Publish" : "Save changes"}</button></div></form>`;
    const form = $("form", v);
    wireForm(form, fields);
    $("#back").addEventListener("click", () => go(coll));
    $("#cancel").addEventListener("click", () => go(coll));
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = collect(form, fields);
      const missing = fields.find(
        (f) => f.required && !String(getPath(data, f.k) ?? "").trim(),
      );
      if (missing) {
        toast(`Please fill in “${missing.label}”`, true);
        return;
      }
      const btn = $("#save");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        if (isNew) {
          const saved = await req("POST", coll, data);
          state[coll].unshift(saved);
        } else {
          const saved = await req(
            "PUT",
            `${coll}/${encodeURIComponent(id)}`,
            data,
          );
          state[coll] = state[coll].map((x) => (x.id === id ? saved : x));
        }
        toast(isNew ? "Published" : "Saved");
        go(coll);
      } catch (err) {
        if (err.message !== "auth") toast(err.message, true);
        btn.disabled = false;
        btn.textContent = isNew ? "Publish" : "Save changes";
      }
    });
  }

  function renderSite(v) {
    let html = "";
    for (const f of SITE_FIELDS) {
      if (f.section) {
        html += `<div class="section-label">${esc(f.section)}</div>`;
        continue;
      }
      html += fieldHTML(f, getPath(state.site, f.k) ?? "");
    }
    v.innerHTML = `<div class="top"><div><h1>Site info</h1><p>Text and details used across the website.</p></div></div>
      <form class="form" novalidate><div class="fields">${html}</div><div class="form-actions"><button class="btn primary" id="save">Save site info</button></div></form>`;
    const form = $("form", v);
    wireForm(form, SITE_FIELDS);
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const data = collect(form, SITE_FIELDS);
      const merged = {
        ...state.site,
        ...data,
        contact: { ...(state.site.contact || {}), ...(data.contact || {}) },
      };
      const btn = $("#save");
      btn.disabled = true;
      btn.textContent = "Saving…";
      try {
        state.site = await req("PUT", "site", merged);
        toast("Site info saved");
      } catch (err) {
        if (err.message !== "auth") toast(err.message, true);
      }
      btn.disabled = false;
      btn.textContent = "Save site info";
    });
  }

  // ---------- boot ----------
  async function boot() {
    if (!token) return renderLogin();
    try {
      const { authed } = await req("GET", "session");
      if (!authed) {
        setToken(null);
        return renderLogin();
      }
      await loadAll();
      renderShell();
      go("dashboard");
    } catch (err) {
      if (err.message !== "auth") {
        root.innerHTML =
          '<div class="empty">Could not reach the server. Please try again.</div>';
      }
    }
  }
  boot();
})();

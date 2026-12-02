export function createAdminData(state, formatDate) {
  const icons = {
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
  const bodyHint =
    'Blank line = new paragraph. Lines starting with "- " become a bullet list; a short line right above a list becomes its heading.';

  const schema = {
    news: {
      label: "News",
      singular: "news post",
      icon: icons.news,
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
        { k: "title", label: "Headline", type: "text", full: true, required: true },
        { k: "date", label: "Date", type: "date" },
        {
          k: "category",
          label: "Category",
          type: "text",
          options: ["Announcement", "Event recap", "Collaboration", "Achievement", "Registrations", "Press"],
        },
        { k: "cover", label: "Cover image", type: "image", full: true },
        {
          k: "excerpt",
          label: "Short summary",
          type: "textarea",
          full: true,
          hint: "One or two sentences shown on cards.",
        },
        { k: "body", label: "Full article", type: "textarea", tall: true, full: true, hint: bodyHint },
        { k: "published", label: "Published (visible on the website)", type: "check", full: true },
      ],
      row: (article) => ({
        img: article.cover,
        title: article.title,
        meta: [
          formatDate(article.date),
          article.category,
          article.published === false
            ? '<span class="pill red">Draft</span>'
            : '<span class="pill green">Live</span>',
        ],
      }),
      sort: (a, b) => (b.date || "").localeCompare(a.date || ""),
    },
    events: {
      label: "Events",
      singular: "event",
      icon: icons.events,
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
        { k: "title", label: "Event name", type: "text", full: true, required: true },
        { k: "subtitle", label: "Subtitle / tagline", type: "text", full: true },
        {
          k: "category",
          label: "Category",
          type: "text",
          options: ["MUN & YP", "Quiz", "Debate", "Declamation", "Workshop", "Collaboration"],
        },
        { k: "venue", label: "Venue", type: "text" },
        { k: "startDate", label: "Start date", type: "date", hint: "Leave empty for an ongoing series." },
        { k: "endDate", label: "End date", type: "date", hint: "Optional — for multi-day events." },
        { k: "cover", label: "Cover image / poster", type: "image", full: true },
        { k: "summary", label: "Short summary", type: "textarea", full: true },
        {
          k: "body",
          label: "Full details",
          type: "textarea",
          tall: true,
          full: true,
          hint: `${bodyHint} Use it for fees, accommodation, rules, etc.`,
        },
        { k: "registerUrl", label: "Registration link", type: "url", full: true, hint: "Google Form, Linktree, etc." },
        {
          k: "committees",
          label: "Committees & agendas",
          type: "repeat",
          full: true,
          item: "Committee",
          sub: [
            { k: "name", label: "Committee", type: "text" },
            { k: "desc", label: "Agenda / description", type: "textarea", full: true },
          ],
        },
        { k: "highlights", label: "Highlights", type: "lines", full: true, hint: "One per line — chief guests, socials, prizes…" },
        { k: "gallery", label: "Photos", type: "images", full: true },
        { k: "featured", label: "Feature this event on the home page", type: "check", full: true },
      ],
      row: (event) => ({
        img: event.cover,
        title: event.title,
        meta: [
          event.startDate ? formatDate(event.startDate) : "Ongoing",
          event.venue,
          event.category,
          event.featured ? '<span class="pill red">Featured</span>' : "",
        ],
      }),
      sort: (a, b) => (b.startDate || "").localeCompare(a.startDate || ""),
    },
    members: {
      label: "Members",
      singular: "member",
      icon: icons.members,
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
        { k: "role", label: "Role / designation", type: "text", required: true },
        {
          k: "group",
          label: "Team group",
          type: "text",
          options: state.site.teamGroups || [],
          hint: "Members are grouped on the Team page by this. Manage the list in Site info.",
        },
        { k: "order", label: "Display order", type: "number", hint: "Lower numbers show first." },
        { k: "photo", label: "Photo", type: "image", full: true },
        { k: "instagram", label: "Instagram handle", type: "text", hint: "Optional, e.g. @lawwing__" },
        { k: "bio", label: "Short bio", type: "textarea", full: true, hint: "Optional." },
      ],
      row: (member) => ({ img: member.photo, title: member.name, meta: [member.role, member.group] }),
      sort: (a, b) =>
        (a.group || "").localeCompare(b.group || "") ||
        (a.order || 0) - (b.order || 0),
    },
    gallery: {
      label: "Gallery",
      singular: "photo",
      icon: icons.gallery,
      blank: () => ({ image: "", caption: "", album: "" }),
      fields: () => [
        { k: "image", label: "Photo", type: "image", full: true, required: true },
        { k: "caption", label: "Caption", type: "text", full: true },
        {
          k: "album",
          label: "Album",
          type: "text",
          options: [...new Set((state.gallery || []).map((item) => item.album).filter(Boolean))],
          hint: "Used for the filter chips on the Gallery page.",
        },
      ],
    },
  };

  const siteFields = [
    { section: "Basics" },
    { k: "name", label: "Organisation name", type: "text" },
    { k: "registered", label: "Registered name", type: "text" },
    { k: "tagline", label: "Tagline", type: "text", full: true },
    { k: "heroKicker", label: "Small label above the home headline", type: "text", full: true },
    { section: "About" },
    { k: "about", label: "About Law Wing", type: "textarea", tall: true, full: true, hint: bodyHint },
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
    { k: "teamGroups", label: "Team groups", type: "lines", full: true, hint: "One per line, in the order they appear on the Team page." },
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

  return { icons, schema, siteFields };
}

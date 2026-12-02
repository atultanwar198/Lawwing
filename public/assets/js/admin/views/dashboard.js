export function renderDashboard(container, context) {
  const { state, icons, escapeHTML, formatDate, go } = context;
  const now = new Date();
  const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  const upcomingEvents = state.events
    .filter((event) => {
      const eventDate = event.endDate || event.startDate;
      return eventDate && eventDate >= today;
    })
    .sort((a, b) =>
      (a.startDate || a.endDate || "").localeCompare(
        b.startDate || b.endDate || "",
      ),
    );
  const recentNews = [...state.news]
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""))
    .slice(0, 4);
  const publishedCount = state.news.filter(
    (article) => article.published !== false,
  ).length;
  const dateLabel = now.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  container.innerHTML = `<div class="dashboard">
    <header class="dashboard-head">
      <div>
        <p class="dash-eyebrow"><span></span> LAW WING · CONTENT STUDIO</p>
        <h1>Welcome back.</h1>
        <p class="dash-subtitle">A clear view of your website, all in one place.</p>
      </div>
      <div class="dashboard-head-actions">
        <span class="dash-date">${escapeHTML(dateLabel)}</span>
        <button class="btn primary" data-new="news">${icons.plus}Create a post</button>
      </div>
    </header>

    <section class="dash-welcome">
      <div class="dash-welcome-copy">
        <span class="dash-welcome-kicker">YOUR WORKSPACE</span>
        <h2>Good stories start<br>with a strong platform.</h2>
        <p>Keep your community informed. Add an update, prepare for an event, or refresh the team and gallery.</p>
        <button class="dash-welcome-link" data-new="events">Plan an event <span aria-hidden="true">↗</span></button>
      </div>
      <div class="dash-welcome-mark" aria-hidden="true">
        <span class="dash-mark-ring"></span>
        <span class="dash-mark-core">LW</span>
        <span class="dash-mark-caption">LAW WING<br>EST. 2019</span>
      </div>
      <div class="dash-welcome-foot"><span>CONTENT THAT MOVES THE CONVERSATION</span><span>${upcomingEvents.length} UPCOMING ${upcomingEvents.length === 1 ? "EVENT" : "EVENTS"}</span></div>
    </section>

    <section class="dash-stats" aria-label="Content overview">
      <button class="dash-stat" data-go="news">
        <span class="dash-stat-top"><span class="dash-stat-icon">${icons.news}</span><span class="dash-stat-arrow" aria-hidden="true">↗</span></span>
        <strong>${state.news.length}</strong><span class="dash-stat-label">News stories</span>
        <small>${publishedCount} published · ${state.news.length - publishedCount} drafts</small>
      </button>
      <button class="dash-stat" data-go="events">
        <span class="dash-stat-top"><span class="dash-stat-icon">${icons.events}</span><span class="dash-stat-arrow" aria-hidden="true">↗</span></span>
        <strong>${upcomingEvents.length}</strong><span class="dash-stat-label">Upcoming events</span>
        <small>${state.events.length} events in your calendar</small>
      </button>
      <button class="dash-stat" data-go="members">
        <span class="dash-stat-top"><span class="dash-stat-icon">${icons.members}</span><span class="dash-stat-arrow" aria-hidden="true">↗</span></span>
        <strong>${state.members.length}</strong><span class="dash-stat-label">Team members</span>
        <small>People behind the work</small>
      </button>
      <button class="dash-stat" data-go="gallery">
        <span class="dash-stat-top"><span class="dash-stat-icon">${icons.gallery}</span><span class="dash-stat-arrow" aria-hidden="true">↗</span></span>
        <strong>${state.gallery.length}</strong><span class="dash-stat-label">Gallery photos</span>
        <small>Moments worth keeping</small>
      </button>
    </section>

    <section class="dash-content-grid">
      <div class="dash-main-column">
        <section class="dash-panel">
          <div class="dash-section-head">
            <div><p class="dash-eyebrow">KEEP IT FRESH</p><h2>Recent stories</h2></div>
            <button class="dash-text-link" data-go="news">All news <span aria-hidden="true">→</span></button>
          </div>
          ${recentNews.length ? `<div class="dash-story-list">${recentNews
            .map(
              (article) => `<button class="dash-story" data-edit-news="${escapeHTML(article.id)}">
                <span class="dash-story-date">${escapeHTML(article.date ? formatDate(article.date) : "No date")}</span>
                <span class="dash-story-title">${escapeHTML(article.title || "Untitled story")}</span>
                <span class="dash-story-status ${article.published === false ? "is-draft" : ""}">${article.published === false ? "Draft" : "Live"}</span>
                <span class="dash-story-arrow" aria-hidden="true">↗</span>
              </button>`,
            )
            .join("")}</div>` : `<p class="dash-empty">No stories yet. Create your first update to share what’s happening.</p>`}
        </section>

        <section class="dash-panel dash-events-panel">
          <div class="dash-section-head">
            <div><p class="dash-eyebrow">WHAT'S NEXT</p><h2>Upcoming events</h2></div>
            <button class="dash-text-link" data-go="events">Event calendar <span aria-hidden="true">→</span></button>
          </div>
          ${upcomingEvents.length ? `<div class="dash-event-list">${upcomingEvents
            .slice(0, 3)
            .map(
              (event) => `<button class="dash-event" data-edit-event="${escapeHTML(event.id)}">
                <span class="dash-event-date">${event.startDate ? `<strong>${escapeHTML(new Date(`${event.startDate}T00:00:00`).toLocaleDateString("en-IN", { day: "2-digit" }))}</strong><small>${escapeHTML(new Date(`${event.startDate}T00:00:00`).toLocaleDateString("en-IN", { month: "short" }).toUpperCase())}</small>` : `<strong>—</strong><small>DATE</small>`}</span>
                <span class="dash-event-info"><strong>${escapeHTML(event.title || "Untitled event")}</strong><small>${escapeHTML(event.venue || event.category || "Venue to be announced")}</small></span>
                <span class="dash-story-arrow" aria-hidden="true">↗</span>
              </button>`,
            )
            .join("")}</div>` : `<p class="dash-empty">No upcoming events on the calendar. Add one whenever you’re ready.</p>`}
        </section>
      </div>

      <aside class="dash-side-column">
        <section class="dash-panel dash-actions-panel">
          <div class="dash-section-head"><div><p class="dash-eyebrow">MAKE A MOVE</p><h2>Quick actions</h2></div></div>
          <button class="dash-action" data-new="news"><span class="dash-action-icon">${icons.plus}</span><span><strong>Write a story</strong><small>Publish news or an announcement</small></span><span class="dash-action-arrow" aria-hidden="true">↗</span></button>
          <button class="dash-action" data-new="events"><span class="dash-action-icon">${icons.events}</span><span><strong>Add an event</strong><small>Put the next date on the calendar</small></span><span class="dash-action-arrow" aria-hidden="true">↗</span></button>
          <button class="dash-action" data-go="gallery"><span class="dash-action-icon">${icons.gallery}</span><span><strong>Update the gallery</strong><small>Share moments from Law Wing</small></span><span class="dash-action-arrow" aria-hidden="true">↗</span></button>
          <button class="dash-action" data-go="site"><span class="dash-action-icon">${icons.site}</span><span><strong>Edit site information</strong><small>Keep details current</small></span><span class="dash-action-arrow" aria-hidden="true">↗</span></button>
        </section>
        <section class="dash-note">
          <span class="dash-note-mark" aria-hidden="true">“</span>
          <p>Every update brings your community a little closer to the work.</p>
          <span class="dash-note-caption">LAW WING · CONTENT DESK</span>
        </section>
      </aside>
    </section>
    <footer class="dash-footer"><span>Changes are saved securely to Supabase.</span><a href="/" target="_blank" rel="noreferrer">View live website ↗</a></footer>
  </div>`;

  container.querySelectorAll("[data-go]").forEach((button) =>
    button.addEventListener("click", () => go(button.dataset.go)),
  );
  container.querySelectorAll("[data-new]").forEach((button) =>
    button.addEventListener("click", () => go(button.dataset.new, null)),
  );
  container.querySelectorAll("[data-edit-news]").forEach((button) =>
    button.addEventListener("click", () =>
      go("news", button.dataset.editNews),
    ),
  );
  container.querySelectorAll("[data-edit-event]").forEach((button) =>
    button.addEventListener("click", () =>
      go("events", button.dataset.editEvent),
    ),
  );
}

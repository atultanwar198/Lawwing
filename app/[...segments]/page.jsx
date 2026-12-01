import { notFound } from "next/navigation";
import { readCollection } from "../../lib/server/content";
import AdminPage from "../components/admin-page";
import AboutPage from "../components/about-page";
import ArticlePage from "../components/article-page";
import ContactPage from "../components/contact-page";
import EventPage from "../components/event-page";
import EventsPage from "../components/events-page";
import GalleryPage from "../components/gallery-page";
import NewsPage from "../components/news-page";
import SiteShell from "../components/site-shell";
import TeamPage from "../components/team-page";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params, searchParams }) {
  const { segments = [] } = await params;
  const query = await searchParams;
  const page = segments[0];
  if (page === "admin") return { title: "Admin — Law Wing", robots: "noindex" };
  if (page === "event" && query.id) {
    const events = await readCollection("events");
    const event = events.find((item) => item.id === query.id);
    if (event) return { title: `${event.title} — Law Wing` };
  }
  if (page === "article" && query.id) {
    const news = await readCollection("news");
    const article = news.find((item) => item.id === query.id);
    if (article) return { title: `${article.title} — Law Wing` };
  }
  const titles = {
    about: "About — Law Wing",
    team: "Team — Law Wing",
    events: "Events — Law Wing",
    news: "News — Law Wing",
    gallery: "Gallery — Law Wing",
    contact: "Contact — Law Wing",
  };
  return { title: titles[page] || "Law Wing" };
}

export default async function Page({ params, searchParams }) {
  const { segments = [] } = await params;
  const query = await searchParams;
  const [page, ...rest] = segments;
  if (rest.length) notFound();
  if (page === "admin") return <AdminPage />;
  const site = await readCollection("site");
  let content;

  switch (page) {
    case "about":
      content = <AboutPage site={site} />;
      break;
    case "team":
      content = (
        <TeamPage site={site} members={await readCollection("members")} />
      );
      break;
    case "events":
      content = <EventsPage events={await readCollection("events")} />;
      break;
    case "event": {
      const event = (await readCollection("events")).find(
        (item) => item.id === query.id,
      );
      if (!event) notFound();
      content = <EventPage event={event} />;
      break;
    }
    case "news":
      content = <NewsPage news={await readCollection("news")} />;
      break;
    case "article": {
      const article = (await readCollection("news")).find(
        (item) => item.id === query.id && item.published !== false,
      );
      if (!article) notFound();
      content = <ArticlePage article={article} />;
      break;
    }
    case "gallery":
      content = <GalleryPage items={await readCollection("gallery")} />;
      break;
    case "contact":
      content = <ContactPage site={site} />;
      break;
    default:
      notFound();
  }

  return (
    <SiteShell site={site} currentPath={`/${page}`}>
      {content}
    </SiteShell>
  );
}

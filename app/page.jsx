import { readCollection } from "../lib/server/content";
import SiteShell from "./components/site-shell";
import HomePage from "./components/home-page";

export const dynamic = "force-dynamic";

export default async function Page() {
  const [site, events, news, members] = await Promise.all([
    readCollection("site"),
    readCollection("events"),
    readCollection("news"),
    readCollection("members"),
  ]);
  return (
    <SiteShell site={site} currentPath="/">
      <HomePage site={site} events={events} news={news} members={members} />
    </SiteShell>
  );
}

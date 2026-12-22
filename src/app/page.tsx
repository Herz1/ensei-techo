import DiscoverClient from "@/components/discover/DiscoverClient";
import { artistSummaries, eventSummaries, venueSummaries } from "@/data/client-data";
import { addDays, todayJst } from "@/lib/time";

export default function Home() {
  // 首页只看即将举行的公演；留两周余量，供跨日远征和刚结束的计划引用。
  const since = addDays(todayJst(), -14);
  return (
    <DiscoverClient
      events={eventSummaries.filter((event) => event.date >= since)}
      artists={artistSummaries}
      venues={venueSummaries}
    />
  );
}

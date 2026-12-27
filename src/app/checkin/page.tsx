import Heatmap, { type CheckinRecord } from "./Heatmap";
import { archiveRows } from "@/lib/trainingArchive";

export const dynamic = "force-dynamic";

export default async function CheckinPage() {
  const [manual, synced] = await Promise.all([
    archiveRows<CheckinRecord>("SELECT id, type, count, created_at FROM checkins"),
    archiveRows<CheckinRecord>("SELECT -CAST(replace(date, '-', '') AS INTEGER) AS id, 'practice' AS type, total_delta AS count, date AS created_at FROM oj_daily_stats WHERE total_delta > 0"),
  ]);
  const records = [...(manual ?? []), ...(synced ?? [])].sort((a, b) => b.created_at.localeCompare(a.created_at));
  return <Heatmap records={records} />;
}

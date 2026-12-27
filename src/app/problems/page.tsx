import ProblemList, { type ProblemRecord } from "./ProblemList";
import { archiveRows } from "@/lib/trainingArchive";
import { generatedContentSnapshot } from "@/generated/contentSnapshot";
export const dynamic = "force-dynamic";
function problemKeys(problem: ProblemRecord): string[] {
  const keys = [problem.id.trim()];
  const url = problem.url.trim().toLowerCase();
  if (url) keys.push(url);
  return keys.filter(Boolean);
}

function mergeProblems(localProblems: ProblemRecord[], syncedProblems: ProblemRecord[]): ProblemRecord[] {
  const seen = new Set<string>();
  const merged: ProblemRecord[] = [];
  const add = (problem: ProblemRecord) => {
    const keys = problemKeys(problem);
    if (keys.some((key) => seen.has(key))) return;
    keys.forEach((key) => seen.add(key));
    merged.push(problem);
  };
  localProblems.forEach(add);
  syncedProblems.forEach(add);
  return merged;
}

export default async function ProblemsPage() {
  const [manual, synced] = await Promise.all([
    archiveRows<ProblemRecord>("SELECT id, title, url, platform, status, tags, date FROM problems ORDER BY date DESC"),
    archiveRows<ProblemRecord>("SELECT id, title, url, platform, status, tags, date, 'oj_float' AS source FROM oj_synced_problems ORDER BY date DESC"),
  ]);
  const saved: ProblemRecord[] = [...generatedContentSnapshot.problems];
  const problems = mergeProblems(mergeProblems(manual ?? [], saved), synced ?? []);
  return <ProblemList problems={problems} />;
}

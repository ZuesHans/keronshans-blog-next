"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

export interface ProblemRecord {
  id: string;
  title: string;
  url: string;
  platform: string;
  status: string;
  tags: string;
  date: string;
  source?: string;
}

const PLATFORMS: Record<string, { label: string; icon: string; base: string }> = {
  cf: { label: "Codeforces", icon: "⚔️", base: "https://codeforces.com/problemset/problem/" },
  atcoder: { label: "AtCoder", icon: "🟠", base: "https://atcoder.jp/contests/" },
  hd: { label: "HDU", icon: "🎈", base: "https://acm.hdu.edu.cn/contests/contest_list.php" },
  lg: { label: "洛谷", icon: "📖", base: "https://www.luogu.com.cn/problem/" },
  poj: { label: "POJ", icon: "🟢", base: "http://poj.org/problem?id=" },
  uva: { label: "UVA", icon: "🟡", base: "https://onlinejudge.org/" },
  nc: { label: "牛客", icon: "🐂", base: "https://ac.nowcoder.com/acm/problem/" },
  spoj: { label: "SPOJ", icon: "🔵", base: "https://www.spoj.com/problems/" },
  lccn: { label: "力扣", icon: "🟡", base: "https://leetcode.cn/problems/" },
  other: { label: "其他", icon: "🔗", base: "" },
};

const STATUSES: Record<string, { label: string; color: string }> = {
  AC: { label: "AC", color: "#10b981" },
  WA: { label: "WA", color: "#ef4444" },
  TLE: { label: "TLE", color: "#f59e0b" },
  RE: { label: "RE", color: "#8b5cf6" },
  REVIEW: { label: "待复习", color: "#6366f1" },
  TODO: { label: "待做", color: "#64748b" },
};

const DEFAULT_TAGS = ["贪心", "DP", "图论", "数据结构", "数学", "数论", "博弈", "字符串", "搜索", "构造", "网络流", "计算几何", "交互"];

function parseTags(tagsStr: string): string[] {
  try { return JSON.parse(tagsStr); } catch { return []; }
}

export default function ProblemList({ problems }: { problems: ProblemRecord[] }) {
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterPlatform, setFilterPlatform] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const filteredProblems = problems.filter((p) => {
    const tags = parseTags(p.tags);
    if (filterStatus !== "all" && p.status !== filterStatus) return false;
    if (filterPlatform !== "all" && p.platform !== filterPlatform) return false;
    if (selectedTag !== "all" && !tags.includes(selectedTag)) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (!p.title.toLowerCase().includes(q) && !tags.some((t) => t.toLowerCase().includes(q))) return false;
    }
    return true;
  });

  const archive = useMemo(() => {
    const map = new Map<string, ProblemRecord[]>();
    filteredProblems.forEach((p) => {
      const month = (p.date || "").slice(0, 7) || "unknown";
      if (!map.has(month)) map.set(month, []);
      map.get(month)!.push(p);
    });
    return Array.from(map.entries()).sort((a, b) => b[0].localeCompare(a[0]));
  }, [filteredProblems]);

  const allTags = useMemo(() => {
    const tagMap = new Map<string, number>();
    problems.forEach((p) => parseTags(p.tags).forEach((t) => tagMap.set(t, (tagMap.get(t) || 0) + 1)));
    return Array.from(tagMap.entries()).sort((a, b) => b[1] - a[1]);
  }, [problems]);

  return (
    <div className="app-page">
      <Link href="/archive" className="text-sm text-neon-blue">← 返回归档</Link>
      <div className="app-page-header flex items-center justify-between gap-5">
        <div>
          <h1>题单</h1>
          <p>{problems.length} 道题目</p>
        </div>
      </div>
      <div className="cyber-card p-4 mb-6 space-y-3">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" />
          </svg>
          <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="搜索题目名称、标签..." className="cyber-input pl-9" />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-xs font-mono text-gray-500">状态:</span>
          <button onClick={() => setFilterStatus("all")} className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${filterStatus === "all" ? "bg-neon-blue/10 text-neon-blue" : "text-gray-400 hover:text-gray-600"}`}>全部</button>
          {Object.entries(STATUSES).map(([key, val]) => (
            <button key={key} onClick={() => setFilterStatus(key)} className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${filterStatus === key ? "text-white" : "text-gray-400 hover:opacity-80"}`} style={filterStatus === key ? { backgroundColor: val.color + "30", color: val.color } : {}}>
              {val.label}
            </button>
          ))}
          <span className="mx-2 w-px h-4 bg-gray-200 dark:bg-cyber-border" />
          <span className="text-xs font-mono text-gray-500">平台:</span>
          <button onClick={() => setFilterPlatform("all")} className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${filterPlatform === "all" ? "bg-neon-blue/10 text-neon-blue" : "text-gray-400 hover:text-gray-600"}`}>全部</button>
          {Object.entries(PLATFORMS).slice(0, 6).map(([key, val]) => (
            <button key={key} onClick={() => setFilterPlatform(key)} className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${filterPlatform === key ? "bg-neon-blue/10 text-neon-blue" : "text-gray-400 hover:text-gray-600"}`}>
              {val.icon} {val.label}
            </button>
          ))}
        </div>
        {allTags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            <button onClick={() => setSelectedTag("all")} className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${selectedTag === "all" ? "bg-neon-blue/10 text-neon-blue" : "text-gray-400"}`}>全部标签</button>
            {allTags.slice(0, 15).map(([tag, count]) => (
              <button key={tag} onClick={() => setSelectedTag(selectedTag === tag ? "all" : tag)} className={`px-2 py-0.5 rounded text-xs font-mono transition-all ${selectedTag === tag ? "bg-neon-blue/10 text-neon-blue" : "text-gray-400"}`}>
                #{tag}({count})
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-8">
        {archive.length === 0 ? (
          <div className="cyber-card p-12 text-center">
            <div className="text-5xl mb-4">📋</div>
            <p className="text-gray-400 font-mono">暂无题目记录</p>
          </div>
        ) : (
          archive.map(([month, monthProblems]) => (
            <div key={month}>
              <div className="flex items-center gap-3 mb-3">
                <h2 className="text-lg font-display font-bold text-neon-blue">{month}</h2>
                <span className="text-xs font-mono text-gray-400">{monthProblems.length} 题</span>
                <div className="flex-1 h-px bg-gray-200 dark:bg-cyber-border" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {monthProblems.map((problem) => {
                  const platform = PLATFORMS[problem.platform] || PLATFORMS.other;
                  const status = STATUSES[problem.status] || STATUSES.TODO;
                  const tags = parseTags(problem.tags);
                  return (
                    <div key={problem.id} className="cyber-card neon-border-blue group">
                      <div className="p-4">
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-sm">{platform.icon}</span>
                            <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold text-white" style={{ backgroundColor: status.color + "80" }}>
                              {status.label}
                            </span>
                            {problem.source === "oj_float" && (
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neon-blue/10 text-neon-blue border border-neon-blue/20">OJ Float</span>
                            )}
                          </div>
                        </div>
                        <a href={problem.url} target="_blank" rel="noopener noreferrer" className="block">
                          <h3 className="font-bold text-sm group-hover:text-neon-blue transition-colors mb-1 line-clamp-1">{problem.title}</h3>
                        </a>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {tags.map((tag) => (
                            <span key={tag} className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-neon-blue/5 text-gray-400 border border-gray-100 dark:border-cyber-border">{tag}</span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-mono text-gray-400">{problem.date}</span>
                            <a href={problem.url} target="_blank" rel="noopener noreferrer" className="text-[10px] font-mono text-neon-blue hover:underline flex items-center gap-0.5">访问原题 ↗</a>
                          </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

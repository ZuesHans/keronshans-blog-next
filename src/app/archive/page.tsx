import Link from "next/link";
import { BookOpen, CalendarDays, ArrowUpRight } from "lucide-react";

export const metadata = { title: "归档 | Keronshans" };

const pages = [
  { href: "/problems", title: "题单", detail: "按月份翻阅题目，按平台、状态和标签筛选。", Icon: BookOpen },
  { href: "/checkin", title: "刷题热力图", detail: "切换年份，查看每天的训练量和连续打卡记录。", Icon: CalendarDays },
];

export default function ArchivePage() {
  return (
    <div className="app-page atlas-extra">
      <header className="app-page-header">
        <div className="page-kicker">Archive</div>
        <h1>归档</h1>
        <p>刷题与训练记录</p>
      </header>
      <div className="grid gap-5 sm:grid-cols-2">
        {pages.map(({ href, title, detail, Icon }) => (
          <Link key={href} href={href} className="cyber-card group block p-6">
            <div className="flex justify-between text-neon-blue">
              <Icon size={28} /><ArrowUpRight className="transition-transform group-hover:translate-x-1" />
            </div>
            <h2 className="mt-6 mb-2 text-xl font-bold">{title}</h2>
            <p className="text-sm leading-6" style={{ color: "var(--owl-textSecondary)" }}>{detail}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

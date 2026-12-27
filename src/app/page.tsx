import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getSiteConfig } from "@/lib/site";

export default function Welcome() {
  const { author, homepage } = getSiteConfig();
  return (
    <section className="atlas-landing" aria-label="欢迎页">
      <Image src={homepage.cover || "/about-summer-solstice.png"} alt="夏至" fill unoptimized priority />
      <div>
        <Image src={author.avatar} width={96} height={96} unoptimized alt={`${author.name} 的头像`} />
        <h1>{homepage.heroTitle || author.name}</h1>
        <Link href="/home">进入首页 <ArrowRight aria-hidden size={24} /></Link>
      </div>
    </section>
  );
}

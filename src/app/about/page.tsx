import Image from "next/image";
import Link from "next/link";
import { getSiteConfig } from "@/lib/site";

export default function AboutPage() {
  const {author, description, socialLinks} = getSiteConfig();
  return <article className="atlas-about">
    <header>
      <div><small>About</small><h1>关于我</h1></div>
      <Image src={author.avatar} width={108} height={108} unoptimized alt={`${author.name} 的头像`} />
      <p>{author.bio || description}</p>
    </header>
    <section className="atlas-band">
      <div><small>Author</small><strong>{author.name}</strong><p>{author.location}</p></div>
      <div><small>Interests</small><p>{author.interests.join("　/　")}</p></div>
      <div><small>Projects</small><Link href="/projects"><strong>项目陈列室 ↗</strong></Link></div>
      <div><small>Hobbies</small><Link href="/hobbies/"><strong>爱好展示 ↗</strong></Link></div>
    </section>
    <h2>{author.aboutTitle}<small>Notes</small></h2>
    {author.aboutParagraphs.map(text => <p key={text}>{text}</p>)}
    {!!author.awards.length && <><h2>竞赛记录<small>Awards</small></h2><ul>{author.awards.map(award => <li key={award}>{award}</li>)}</ul></>}
    <footer>
      {author.email && <a href={`mailto:${author.email}`}>{author.email}</a>}
      {socialLinks.map(link => <a key={link.href} href={link.href} target="_blank" rel="noopener">{link.label} ↗</a>)}
    </footer>
  </article>;
}

import type { Metadata } from "next";
import Image from "next/image";
import { ArrowUpRight, MoonStar } from "lucide-react";
import styles from "./friends.module.css";

const title = "猫的朋友们";
const domain = "kdrefrain.top";

export const metadata: Metadata = { title };

export default function FriendsPage() {
  return (
    <div className="app-page atlas-extra">
      <header className="app-page-header">
        <div className="page-kicker">Friends</div>
        <h1>{title}</h1>
      </header>

      <a className={styles.card} href={`https://${domain}`} aria-labelledby="kd-ref-name kd-ref-domain">
        <Image
          src="/friends/kd-ref.jpg"
          alt=""
          width={640}
          height={640}
          priority
          sizes="(max-width: 525px) 32vw, 168px"
          className={styles.avatar}
        />
        <div className={styles.details}>
          <MoonStar className={styles.moon} strokeWidth={1.15} aria-hidden="true" />
          <ArrowUpRight className={styles.arrow} size={20} aria-hidden="true" />
          <h2 id="kd-ref-name" className={styles.name}>K.D.Ref</h2>
          <span id="kd-ref-domain" className={styles.domain}>{domain}</span>
        </div>
      </a>
    </div>
  );
}

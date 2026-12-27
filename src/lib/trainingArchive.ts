import { getCloudflareContext } from "@opennextjs/cloudflare";

// Older databases can contain either manual records or synchronized records.
export async function archiveRows<T>(query: string): Promise<T[] | null> {
  try {
    const { env } = await getCloudflareContext({ async: true });
    const { results } = await env.DB.prepare(query).all();
    return results as T[];
  } catch (error) {
    console.warn("Training archive unavailable", error);
    return null;
  }
}

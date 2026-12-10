import "server-only";

export interface InstagramPost {
  id: string;
  image: string;
  permalink: string;
  caption: string;
}

// Instagram Login token for the club's professional account. Never exposed to the browser.
export async function getInstagramPosts(): Promise<InstagramPost[]> {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!token) return [];

  try {
    const url = new URL("https://graph.instagram.com/v25.0/me/media");
    url.searchParams.set("fields", "id,caption,media_type,media_url,thumbnail_url,permalink");
    url.searchParams.set("limit", "24");
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    if (!response.ok) {
      console.error("[instagram] Media request failed", response.status);
      return [];
    }
    const data: unknown = await response.json();
    if (!data || typeof data !== "object" || !("data" in data) || !Array.isArray(data.data)) return [];
    return data.data.flatMap((item: unknown) => {
      if (!item || typeof item !== "object") return [];
      const post = item as Record<string, unknown>;
      const image = post.media_type === "VIDEO" ? post.thumbnail_url : post.media_url;
      if (typeof post.id !== "string" || typeof image !== "string" || typeof post.permalink !== "string") return [];
      try {
        const imageUrl = new URL(image);
        const link = new URL(post.permalink);
        if (imageUrl.protocol !== "https:" || link.protocol !== "https:" || !(link.hostname === "instagram.com" || link.hostname.endsWith(".instagram.com"))) return [];
      } catch { return []; }
      return [{ id: post.id, image, permalink: post.permalink, caption: typeof post.caption === "string" ? post.caption : "Publicación de Instagram" }];
    }).slice(0, 12);
  } catch {
    console.error("[instagram] Media request failed");
    return [];
  }
}

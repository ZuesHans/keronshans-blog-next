import { getAllPosts, getAllTags } from "@/lib/posts";
import PostsClient from "./PostsClient";
import { getCategoryGroups } from "@/lib/categories";
import "./folio.css";

export default async function PostsPage() {
  const [posts, tags] = await Promise.all([getAllPosts(), getAllTags()]);
  return <PostsClient initialPosts={posts} initialTags={tags} categories={getCategoryGroups()} />;
}

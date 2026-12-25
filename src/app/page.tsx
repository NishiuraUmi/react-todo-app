"use client";

import { useState, useEffect } from "react";
import type { Post } from "@/app/_types/Post";
import PostSummary from "@/app/_components/PostSummary";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// トップページ (投稿記事の一覧表示)
// microCMS ではなく自作API (GET /api/posts) から取得する。
// レスポンスは contents に包まれた形式ではなく、JSON配列そのもの。
const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const response = await fetch("/api/posts", {
          method: "GET",
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }

        const data = (await response.json()) as Post[];

        setPosts(data);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };

    void fetchPosts();
  }, []);

  if (fetchError) {
    return <div>{fetchError}</div>;
  }

  if (!posts) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main>
      <div className="mb-2 text-2xl font-bold">Main</div>

      {posts.length === 0 ? (
        <p className="py-8 text-center text-slate-500">
          投稿記事がまだありません。
        </p>
      ) : (
        <div className="space-y-3">
          {posts.map((post) => (
            <PostSummary key={post.id} post={post} />
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;

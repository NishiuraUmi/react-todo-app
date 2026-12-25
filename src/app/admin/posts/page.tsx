"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Post } from "@/app/_types/Post";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// /admin/posts : 投稿記事の一覧表示・編集ページへのリンク・削除
const Page: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchPosts = useCallback(async () => {
    try {
      const res = await fetch("/api/posts", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const data = (await res.json()) as Post[];
      setPosts(data);
      setErrorMessage(null);
    } catch (error) {
      console.error(error);
      setErrorMessage("投稿記事一覧の取得に失敗しました。再読み込みしてください。");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchPosts();
  }, [fetchPosts]);

  const handleDelete = async (post: Post) => {
    // 誤操作防止のため、削除前に確認ダイアログを出す
    const ok = window.confirm(`記事「${post.title}」を削除しますか？`);
    if (!ok) {
      return;
    }

    setDeletingId(post.id);
    try {
      const res = await fetch(`/api/admin/posts/${post.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      await fetchPosts();
    } catch (error) {
      console.error(error);
      window.alert("投稿記事の削除に失敗しました。");
    } finally {
      setDeletingId(null);
    }
  };

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-bold">投稿記事一覧</h1>
        <Link
          href="/admin/posts/new"
          className="rounded bg-blue-600 px-3 py-1.5 text-sm font-bold text-white hover:bg-blue-700"
        >
          ＋ 新規作成
        </Link>
      </div>

      {errorMessage !== null && (
        <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      {posts.length === 0 ? (
        <p className="py-8 text-center text-slate-500">
          投稿記事がまだありません。「新規作成」から投稿してください。
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded border border-slate-200">
          {posts.map((post) => (
            <li key={post.id} className="px-4 py-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Link
                  href={`/admin/posts/${post.id}`}
                  className="font-medium text-blue-700 hover:underline"
                >
                  {post.title}
                </Link>
                <span className="flex gap-2">
                  <Link
                    href={`/admin/posts/${post.id}`}
                    className="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
                  >
                    編集
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleDelete(post)}
                    disabled={deletingId === post.id}
                    className="rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {deletingId === post.id ? "削除中..." : "削除"}
                  </button>
                </span>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>
                  {dayjs(post.createdAt).format("YYYY/MM/DD")}
                </span>
                {post.categories.map(({ category }) => (
                  <span
                    key={category.id}
                    className="rounded-full bg-slate-100 px-2 py-0.5"
                  >
                    {category.name}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default Page;

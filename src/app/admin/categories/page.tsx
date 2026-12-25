"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import type { Category } from "@/app/_types/Category";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// /admin/categories : カテゴリの一覧表示・編集ページへのリンク・削除
const Page: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch("/api/categories", { cache: "no-store" });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      const data = (await res.json()) as Category[];
      setCategories(data);
      setErrorMessage(null);
    } catch (error) {
      console.error(error);
      setErrorMessage("カテゴリ一覧の取得に失敗しました。再読み込みしてください。");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchCategories();
  }, [fetchCategories]);

  const handleDelete = async (category: Category) => {
    // 誤操作防止のため、削除前に確認ダイアログを出す
    const ok = window.confirm(
      `カテゴリ「${category.name}」を削除しますか？\nこのカテゴリが付いた記事からも外れます。`,
    );
    if (!ok) {
      return;
    }

    setDeletingId(category.id);
    try {
      const res = await fetch(`/api/admin/categories/${category.id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      await fetchCategories();
    } catch (error) {
      console.error(error);
      window.alert("カテゴリの削除に失敗しました。");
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
        <h1 className="text-2xl font-bold">カテゴリ一覧</h1>
        <Link
          href="/admin/categories/new"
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

      {categories.length === 0 ? (
        <p className="py-8 text-center text-slate-500">
          カテゴリがまだありません。「新規作成」から追加してください。
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded border border-slate-200">
          {categories.map((category) => (
            <li
              key={category.id}
              className="flex flex-wrap items-center justify-between gap-2 px-4 py-3"
            >
              <span className="font-medium">{category.name}</span>
              <span className="flex gap-2">
                <Link
                  href={`/admin/categories/${category.id}`}
                  className="rounded border border-slate-300 px-3 py-1 text-sm hover:bg-slate-100"
                >
                  編集
                </Link>
                <button
                  type="button"
                  onClick={() => void handleDelete(category)}
                  disabled={deletingId === category.id}
                  className="rounded border border-red-300 px-3 py-1 text-sm text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {deletingId === category.id ? "削除中..." : "削除"}
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
};

export default Page;

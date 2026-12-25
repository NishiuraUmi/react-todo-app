"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import type { Category } from "@/app/_types/Category";
import type { Post } from "@/app/_types/Post";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// /admin/posts/[id] : 投稿記事の編集 (削除を含む)
const Page: React.FC = () => {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const postId = params.id;

  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [coverImageURL, setCoverImageURL] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategoryIds, setSelectedCategoryIds] = useState<string[]>([]);

  // 既存の記事内容とカテゴリ一覧を取得してフォームに初期表示する
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, categoriesRes] = await Promise.all([
          fetch(`/api/posts/${postId}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        if (postRes.status === 404) {
          setNotFound(true);
          return;
        }
        if (!postRes.ok || !categoriesRes.ok) {
          throw new Error(
            `${postRes.status} / ${categoriesRes.status}`,
          );
        }

        const post = (await postRes.json()) as Post;
        const allCategories = (await categoriesRes.json()) as Category[];

        setTitle(post.title);
        setContent(post.content);
        setCoverImageURL(post.coverImageURL);
        setCategories(allCategories);
        setSelectedCategoryIds(
          post.categories.map(({ category }) => category.id),
        );
      } catch (error) {
        console.error(error);
        setErrorMessage("記事の取得に失敗しました。再読み込みしてください。");
      } finally {
        setIsLoading(false);
      }
    };

    void fetchData();
  }, [postId]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategoryIds((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId],
    );
  };

  // バリデーション: タイトル・本文は必須、カバー画像URLはURL形式
  const isValidUrl = (() => {
    try {
      const url = new URL(coverImageURL.trim());
      return url.protocol === "http:" || url.protocol === "https:";
    } catch {
      return false;
    }
  })();
  const isFormValid =
    title.trim() !== "" && content.trim() !== "" && isValidUrl;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isFormValid || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: "PUT",
        cache: "no-store",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          content,
          coverImageURL: coverImageURL.trim(),
          categoryIds: selectedCategoryIds,
        }),
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      router.push("/admin/posts");
    } catch (error) {
      console.error(error);
      window.alert("投稿記事の更新に失敗しました。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    // 誤操作防止のため、削除前に確認ダイアログを出す
    const ok = window.confirm(`記事「${title}」を削除しますか？`);
    if (!ok) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      router.push("/admin/posts");
    } catch (error) {
      console.error(error);
      window.alert("投稿記事の削除に失敗しました。");
      setIsSubmitting(false);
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

  if (notFound) {
    return (
      <main className="py-8 text-center">
        <p className="mb-4 text-slate-600">
          指定された投稿記事は見つかりませんでした。
        </p>
        <Link href="/admin/posts" className="text-blue-600 underline">
          投稿記事一覧へ戻る
        </Link>
      </main>
    );
  }

  const inputClassName =
    "w-full rounded border border-slate-300 px-3 py-2 focus:border-blue-500 focus:outline-none";

  return (
    <main>
      <h1 className="mb-4 text-2xl font-bold">投稿記事の編集</h1>

      {errorMessage !== null && (
        <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-700">
          {errorMessage}
        </p>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="mb-1 block font-bold">
            タイトル
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className={inputClassName}
          />
          {title.trim() === "" && (
            <p className="mt-1 text-sm text-red-600">タイトルを入力してください</p>
          )}
        </div>

        <div>
          <label htmlFor="content" className="mb-1 block font-bold">
            本文
          </label>
          <textarea
            id="content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            className={inputClassName}
          />
          {content.trim() === "" && (
            <p className="mt-1 text-sm text-red-600">本文を入力してください</p>
          )}
        </div>

        <div>
          <label htmlFor="coverImageURL" className="mb-1 block font-bold">
            カバー画像URL
          </label>
          <input
            id="coverImageURL"
            type="url"
            value={coverImageURL}
            onChange={(e) => setCoverImageURL(e.target.value)}
            placeholder="https://..."
            className={inputClassName}
          />
          {!isValidUrl && (
            <p className="mt-1 text-sm text-red-600">
              http:// または https:// で始まるURLを入力してください
            </p>
          )}
          {isValidUrl && (
            // 入力したURLの画像をその場でプレビュー表示する
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={coverImageURL.trim()}
              alt="カバー画像プレビュー"
              className="mt-2 max-h-48 rounded border border-slate-200 object-cover"
            />
          )}
        </div>

        <fieldset>
          <legend className="mb-1 font-bold">カテゴリ</legend>
          {categories.length === 0 ? (
            <p className="text-sm text-slate-500">
              カテゴリがまだありません。
            </p>
          ) : (
            <div className="flex flex-wrap gap-3">
              {categories.map((category) => (
                <label
                  key={category.id}
                  className="flex cursor-pointer items-center gap-1.5 rounded border border-slate-300 px-3 py-1.5 text-sm has-checked:border-blue-500 has-checked:bg-blue-50"
                >
                  <input
                    type="checkbox"
                    checked={selectedCategoryIds.includes(category.id)}
                    onChange={() => toggleCategory(category.id)}
                  />
                  {category.name}
                </label>
              ))}
            </div>
          )}
        </fieldset>

        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="submit"
            disabled={!isFormValid || isSubmitting}
            className="rounded bg-blue-600 px-4 py-2 font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "更新中..." : "更新する"}
          </button>
          <button
            type="button"
            onClick={() => void handleDelete()}
            disabled={isSubmitting}
            className="rounded border border-red-300 px-4 py-2 font-bold text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            削除する
          </button>
          <Link
            href="/admin/posts"
            className="rounded border border-slate-300 px-4 py-2 hover:bg-slate-100"
          >
            一覧へ戻る
          </Link>
        </div>
      </form>
    </main>
  );
};

export default Page;

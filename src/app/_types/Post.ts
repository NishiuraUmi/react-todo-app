import type { Category } from "./Category";

// 自作API (GET /api/posts, GET /api/posts/[id]) のレスポンスに合わせた型。
// microCMS時代との違い:
// - coverImage: { url, width, height }  ->  coverImageURL: string
// - categories: Category[]              ->  categories: { category: Category }[]
//   (中間テーブル PostCategory 経由で取得するため、1階層深くなる)
export type Post = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  updatedAt: string;
  categories: { category: Category }[];
};

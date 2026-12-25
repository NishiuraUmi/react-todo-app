"use client";

import type { Post } from "@/app/_types/Post";
import Link from "next/link";
import dayjs from "dayjs";
import DOMPurify from "isomorphic-dompurify";

type Props = {
  post: Post;
};

// 投稿記事の「概要」を表示するコンポーネント。
// ※ 第06回の宿題でデザインをカスタマイズ済みの場合は、このファイルで
//   上書きせず、自分の PostSummary の categories の参照だけを
//   post.categories.map(({ category }) => category.name) の形に直すこと。
const PostSummary: React.FC<Props> = (props) => {
  const { post } = props;

  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <div className="space-y-2 border border-slate-400 p-3">
      {/* 投稿日・カテゴリの表示 */}
      <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <span>{dayjs(post.createdAt).format("YYYY/MM/DD")}</span>
        {post.categories.map(({ category }) => (
          <span
            key={category.id}
            className="rounded-full bg-slate-100 px-2 py-0.5 text-xs"
          >
            {category.name}
          </span>
        ))}
      </div>

      <Link href={`/posts/${post.id}`}>
        <div className="mb-1 text-lg font-semibold">{post.title}</div>

        <div
          className="line-clamp-3"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </Link>
    </div>
  );
};

export default PostSummary;

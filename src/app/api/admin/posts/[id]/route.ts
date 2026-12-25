import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

interface PostRequestBody {
  title: string;
  content: string;
  coverImageURL: string;
  categoryIds: string[];
}

// リクエストボディの形式チェック。
// 問題があればエラーメッセージ、問題がなければ null を返す。
const validateBody = (body: unknown): string | null => {
  if (typeof body !== "object" || body === null) {
    return "リクエストボディが不正です";
  }
  const { title, content, coverImageURL, categoryIds } =
    body as Partial<PostRequestBody>;

  if (typeof title !== "string" || title.trim() === "") {
    return "タイトルは必須です";
  }
  if (typeof content !== "string" || content.trim() === "") {
    return "本文は必須です";
  }
  if (typeof coverImageURL !== "string" || coverImageURL.trim() === "") {
    return "カバー画像URLは必須です";
  }
  try {
    const url = new URL(coverImageURL);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return "カバー画像URLは http:// または https:// で始めてください";
    }
  } catch {
    return "カバー画像URLの形式が不正です";
  }
  if (
    !Array.isArray(categoryIds) ||
    categoryIds.some((categoryId) => typeof categoryId !== "string")
  ) {
    return "categoryIds は文字列の配列で指定してください";
  }
  return null;
};

// PUT /api/admin/posts/[id]
// 投稿記事の内容と、カテゴリとの関連をまとめて更新する。
export const PUT = async (
  req: NextRequest,
  routeParams: RouteParams,
) => {
  try {
    const { id } = await routeParams.params;
    const body = (await req.json()) as PostRequestBody;

    const validationError = validateBody(body);
    if (validationError !== null) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    const { title, content, coverImageURL, categoryIds } = body;

    // ネストした書き込みにより、記事の更新と関連の付け替えが
    // 1つのトランザクションとして実行される。
    // deleteMany: {} で現在の関連をすべて消してから、
    // categoryIds の内容で関連を作り直す (空配列なら関連なしになる)。
    const post = await prisma.post.update({
      where: { id },
      data: {
        title: title.trim(),
        content,
        coverImageURL: coverImageURL.trim(),
        categories: {
          deleteMany: {},
          create: categoryIds.map((categoryId) => ({
            category: { connect: { id: categoryId } },
          })),
        },
      },
      select: {
        id: true,
        title: true,
        content: true,
        coverImageURL: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の変更に失敗しました" },
      { status: 500 },
    );
  }
};

// DELETE /api/admin/posts/[id]
// 投稿記事を削除する。中間テーブル (PostCategory) の関連レコードは
// onDelete: Cascade により自動で削除される。
export const DELETE = async (
  req: NextRequest,
  routeParams: RouteParams,
) => {
  try {
    const { id } = await routeParams.params;

    const post = await prisma.post.delete({
      where: { id },
      select: { title: true },
    });

    return NextResponse.json({ msg: `「${post.title}」を削除しました。` });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の削除に失敗しました" },
      { status: 500 },
    );
  }
};

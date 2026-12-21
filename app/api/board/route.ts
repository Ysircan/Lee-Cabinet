import { env } from "cloudflare:workers";
import { schema, seed, type Board } from "../../model";
export const dynamic = "force-dynamic";
function send(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: { "Cache-Control": "no-store" },
  });
}
async function read(): Promise<{ revision: number; board: Board }> {
  const row = await env
    .DB!.prepare("SELECT content,revision FROM boards WHERE id=2")
    .first<{ content: string; revision: number }>();
  if (!row) return { revision: 0, board: schema.parse(seed) };
  const board: Board = JSON.parse(row.content);
  // Migrate only the original sales checklist. Keep custom rows and snapshots.
  const needs = board.pages[0].needs;
  const original = [
    "无需设计图和量尺即可出图",
    "增减柜体、调整尺寸",
    "支持指定板材",
    "支持多角度展示",
    "Blender 布光与 AI 精修",
    "柜门及抽屉开启",
    "五金细节展示",
    "高精度材质包",
    "客户自主操作",
    "Blender 摄影级渲染",
  ];
  const updateNeeds =
    original.every((name, i) => needs[i]?.name === name) &&
    needs.length - original.length + seed.pages[0].needs.length <= 100;
  if (updateNeeds) {
    board.pages[0].needs = [
      ...seed.pages[0].needs,
      ...needs.slice(original.length),
    ];
  }
  const assets = board.pages[0].assets;
  const old = ["海纳百川", "巴黎红檀", "秋月江水", "官方电子色卡 · LEE"];
  const updateAssets = old.every((name) => assets.some((a) => a.name === name));
  if (updateAssets) {
    const keep = assets.filter((a) => !old.includes(a.name));
    if (!keep.some((a) => a.name === "纸质版材质转换")) {
      const pos = assets.findIndex((a) => old.includes(a.name));
      keep.splice(pos, 0, { name: "纸质版材质转换", s: 0 });
    }
    board.pages[0].assets = keep;
  }
  if (updateNeeds || updateAssets) {
    const result = await env
      .DB!.prepare(
        "UPDATE boards SET content=?, revision=revision+1 WHERE id=2 AND revision=?",
      )
      .bind(JSON.stringify(board), row.revision)
      .run();
    if (!result.meta.changes) return read();
    row.revision++;
  }
  return { revision: row.revision, board };
}
export async function GET() {
  return send(await read());
}
export async function PUT(req: Request) {
  if (
    req.headers.get("X-Board") !== "1" ||
    req.headers.get("Sec-Fetch-Site") === "cross-site"
  )
    return send({}, 403);
  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > 1600000) return send({}, 413);
  const data = JSON.parse(raw);
  const parsed = schema.safeParse(data.board);
  if (!parsed.success) return send({}, 400);
  const current = await read();
  if (current.revision !== data.revision) return send(current, 409);
  const prev = current.board.history,
    next = parsed.data.history;
  if (
    next.length < prev.length ||
    next.length > prev.length + 1 ||
    JSON.stringify(next.slice(0, prev.length)) !== JSON.stringify(prev)
  )
    return send({}, 400);
  if (
    next.length > prev.length &&
    (JSON.stringify(next.at(-1)?.pages) !== JSON.stringify(parsed.data.pages) ||
      prev.some((v: { v: string }) => v.v === next.at(-1)?.v))
  )
    return send({}, 400);
  const changed = await env
    .DB!.prepare(
      current.revision
        ? "UPDATE boards SET content=?,revision=revision+1 WHERE id=2 AND revision=?"
        : "INSERT OR IGNORE INTO boards(content,revision,id) VALUES(?,?+1,2)",
    )
    .bind(JSON.stringify(parsed.data), current.revision)
    .run();
  return changed.meta.changes
    ? send({ revision: current.revision + 1, board: parsed.data })
    : send(await read(), 409);
}

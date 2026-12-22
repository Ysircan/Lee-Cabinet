"use client";
import { useState, useEffect, useRef } from "react";
import { Board, choices, states, names, phases, seed, development } from "./model";
import { ReviewPlan } from "./ReviewPlan";
import "./review.css";
type Group = "needs" | "assets" | "checks";
export default function Page() {
  return <BoardView readOnly={false} />;
}
export function BoardView({ readOnly }: { readOnly: boolean }) {
  const [data, set] = useState({ board: seed, revision: -1 }),
    [tab, go] = useState(0),
    [open, toggle] = useState([!readOnly, false, readOnly]),
    [history, list] = useState(false),
    [snap, read] = useState(-1),
    [error, warn] = useState(""),
    [busy, spin] = useState(false),
    [notes, show] = useState(false),
    [draft, type] = useState("");
  const pending = useRef(false);
  const b = data.board,
    old = snap >= 0 ? b.history[snap] : null,
    p = (old || b).pages[tab],
    latest = b.history[b.history.length - 1];
  useEffect(() => {
    if (readOnly) return;
    let stop = false;
    async function load() {
      if (document.hidden || pending.current) return;
      try {
        const res = await fetch("/api/board", { cache: "no-store" });
        if (!res.ok) throw Error();
        const d = (await res.json()) as typeof data;
        if (!stop && !pending.current) {
          set((prev) => (prev.revision < d.revision ? d : prev));
          warn((x) => (x.startsWith("连接") ? "" : x));
        }
      } catch {
        if (!stop) warn("连接中断，正在重试");
      }
    }
    load();
    let id = setInterval(load, 5000);
    document.addEventListener("visibilitychange", load);
    return () => {
      stop = true;
      clearInterval(id);
      document.removeEventListener("visibilitychange", load);
    };
  }, [readOnly]);
  async function save(board: Board) {
    if (readOnly || old || pending.current) return false;
    if (data.revision < 0) {
      warn("连接中，稍后再试");
      return false;
    }
    pending.current = true;
    spin(true);
    warn("");
    try {
      const res = await fetch("/api/board", {
        method: "PUT",
        headers: { "X-Board": "1", "Content-Type": "application/json" },
        body: JSON.stringify({ revision: data.revision, board }),
      });
      if (res.status === 409) {
        set(await res.json());
        warn("另一端已更新，请核对后再改");
        return false;
      }
      if (!res.ok) throw Error();
      set(await res.json());
      return true;
    } catch {
      warn("未能保存，请重试");
      return false;
    } finally {
      pending.current = false;
      spin(false);
    }
  }
  function patch(changes: Partial<typeof p>) {
    return save({
      ...b,
      pages: b.pages.map((x, i) => (i === tab ? { ...x, ...changes } : x)),
    });
  }
  function edit(key: Group, i: number, s?: number) {
    const rows = p[key].slice(),
      r = rows[i];
    if (s !== undefined) rows[i] = { ...r, s };
    else {
      const name = prompt(
        r ? "修改名称，清空可移除" : "添加项目",
        r?.name || "",
      )?.trim();
      if (name === undefined) return;
      if (name.length > 70) {
        warn("名称请控制在 70 字内");
        return;
      }
      if (name) rows[i] = { name, s: r?.s || 0 };
      else if (!r || !confirm("确定移除这项？")) return;
      else rows.splice(i, 1);
    }
    patch({ [key]: rows });
  }
  function version() {
    const v = prompt(
      "新版本号",
      latest.v.replace(/\d+$/, (n) => String(+n + 1)),
    )
      ?.trim()
      .toUpperCase();
    if (!v) return;
    if (!/^V\d{1,4}\.\d{1,4}$/.test(v) || b.history.some((x) => x.v === v)) {
      warn("请使用新的版本号，例如 V0.2");
      return;
    }
    const summary = prompt("版本说明（保存当前三个阶段的快照）")?.trim();
    if (summary)
      save({
        ...b,
        history: [
          ...b.history,
          { v, summary: summary.slice(0, 150), pages: b.pages },
        ],
      });
  }
  const locked = readOnly || busy || !!old;
  const review = readOnly && !old && tab === 0;
  const scope = p.needs.filter((r) => r.s === 0);
  const demonstrated = scope.filter((r) => development.get(r.name) === "已演示");
  function group(key: Group, j: number, title: string) {
    const rows = p[key];
    return (
      <section>
        <button
          className="fold"
          aria-expanded={open[j]}
          onClick={() => toggle(open.map((v, i) => (i === j ? !v : v)))}
        >
          <em>0{j + 2}</em>
          {title}
          {review && key === "needs" && (
            <small>已演示 {demonstrated.length} / {scope.length}</small>
          )}
          {key !== "needs" && (
            <small>
              {rows.filter((r) => r.s === (j === 1 ? 3 : 1)).length} /{" "}
              {rows.length}
            </small>
          )}
          <span className="arrow">{open[j] ? "⌄" : "›"}</span>
        </button>
        {open[j] && (
          <div className="body">
            {readOnly && !rows.length && <div className="due">待确认</div>}
            {j === 0 && rows.length > 0 && (
              <div className="grid legend">
                <span className="featureLabel">{review && "功能与进度"}</span>
                {choices.map((s) => (
                  <span key={s}>{s}</span>
                ))}
              </div>
            )}
            {j === 1 && rows.length > 0 && (
              <div className="legend pair">
                <span>资产</span>
                <span>开发进度</span>
              </div>
            )}
            {rows.map(({ name, s }, i) => (
              <div key={i} className={j === 0 ? "grid item" : "pair item"}>
                <button
                  className="name"
                  disabled={locked}
                  onClick={() => edit(key, i)}
                >
                  {name}
                  {review && j === 0 && s === 0 && (
                    <span className={development.get(name) === "已演示" ? "demo" : "pending"}>
                      {development.get(name) ?? "待验证"}
                    </span>
                  )}
                </button>
                {j === 0 ? (
                  choices.map((v, n) => (
                    <button
                      className={"radio c" + n}
                      key={v}
                      disabled={locked}
                      aria-pressed={s === n}
                      aria-label={name + " " + v}
                      onClick={() => edit(key, i, n)}
                    >
                      <i />
                    </button>
                  ))
                ) : review && j === 1 ? (
                  <span className={s === 3 ? "demo" : "pending"}>
                    {s === 1 && name.startsWith("基础灯光") ? "待入库" : states[s]}
                  </span>
                ) : j === 1 ? (
                  <select
                    aria-label={name + " 开发进度"}
                    className={"step st" + s}
                    value={s}
                    disabled={locked}
                    onChange={(e) => edit(key, i, +e.target.value)}
                  >
                    {states.map((x, k) => (
                      <option value={k} key={x}>
                        {x}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="checkbox"
                    aria-label={name}
                    disabled={locked}
                    checked={s === 1}
                    onChange={() => edit(key, i, s ? 0 : 1)}
                  />
                )}
              </div>
            ))}
            {!locked && (
              <button className="link" onClick={() => edit(key, rows.length)}>
                ＋ 添加{["需求", "资产", "验收项"][j]}
              </button>
            )}
          </div>
        )}
      </section>
    );
  }
  return (
    <main className={readOnly ? "published" : undefined}>
      <header className="pair">
        <b>KAI × LEE</b>
        <span>{readOnly ? "公开只读" : "K　L"}</span>
      </header>
      <div className="brand">LEE CABINET</div>
      <h1>橱柜项目工作台</h1>
      <nav>
        {names.map((n, i) => (
          <button
            key={n}
            aria-pressed={i === tab}
            onClick={() => {
              go(i);
              show(false);
              toggle(readOnly && !old && i === 0 ? [false, false, true] : [true, false, false]);
            }}
          >
            0{i + 1} {n}
          </button>
        ))}
      </nav>
      {old && (
        <button className="notice" onClick={() => read(-1)}>
          正在查看 {old.v} 快照　·　返回当前看板
        </button>
      )}
      <div className="intro">
        <div className="pair">
          <b>
            {old?.v || latest.v}　{p.title}
          </b>
          {review ? <span className="phaseStatus">● {phases[p.state]}</span> : <select
            aria-label="阶段状态"
            disabled={locked}
            value={p.state}
            onChange={(e) => patch({ state: +e.target.value })}
          >
            {phases.map((s, i) => (
              <option key={s} value={i}>
                ● {s}
              </option>
            ))}
          </select>}
        </div>
        <button
          className="due"
          disabled={locked}
          onClick={() => {
            const due = prompt("预计完成时间", p.due);
            if (due != null) patch({ due: due.slice(0, 40) });
          }}
        >
          {p.due || (readOnly ? "完成时间待定" : "设置完成时间")}
        </button>
        {review && (
          <div className="nextStage">
            <b>V0.2　洗衣房销售图</b>
            <span>{p.checks.every((r) => r.s === 1) ? "可启动" : "厨房验收通过后启动"}</span>
          </div>
        )}
      </div>
      <section>
        <button
          className="fold"
          disabled={locked}
          aria-pressed={p.confirmed}
          onClick={() => patch({ confirmed: !p.confirmed })}
        >
          <em>01</em>顺序确认<small>{p.confirmed ? "✓" : "待确认"}</small>
        </button>
        <p>销售图　→　设计图　→　报价</p>
      </section>
      {group("needs", 0, review ? "需求与功能开发" : "需求确认")}
      {group("assets", 1, review ? "资产库确认" : "资产库确认 · 开发进度")}
      {group("checks", 2, "验收确认")}
      {review && <ReviewPlan />}
      <footer className="pair">
        {readOnly ? <span>V0.1 · 公开版</span> : <button
          onClick={() => {
            type(p.note);
            show(!notes);
          }}
        >
          {p.note ? "查看想法" : "＋ 留下想法"}
        </button>}
        <button onClick={() => list(!history)}>
          版本记录 {history ? "⌃" : "⌄"}
        </button>
      </footer>
      {!readOnly && notes && (
        <div className="notes">
          <textarea
            maxLength={1200}
            aria-label="想法"
            readOnly={!!old}
            value={draft}
            onChange={(e) => type(e.target.value)}
          />
          {!old && (
            <button
              onClick={async () => {
                if (await patch({ note: draft })) show(false);
              }}
            >
              保存
            </button>
          )}
        </div>
      )}
      {history && (
        <section className="versions">
          {b.history.map((v, i) => (
            <button
              className="pair"
              key={v.v}
              onClick={() => {
                read(i);
                show(false);
                window.scrollTo(0, 0);
              }}
            >
              <b>{v.v}</b> {v.summary}
            </button>
          ))}
          {!old && !readOnly && (
            <button className="link" onClick={version}>
              ＋ 保存新版本
            </button>
          )}
        </section>
      )}
      {error && (
        <button role="alert" onClick={() => warn("")}>
          {error}　×
        </button>
      )}
    </main>
  );
}

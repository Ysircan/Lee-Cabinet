import { createRoot } from "react-dom/client";
import { useState } from "react";
import { choices, development, names, phases, seed, states } from "../app/model";
import "./board.css";

const versions = ["V0.1  厨房", "V0.2  洗衣房"];
const archive = seed.history.map(h => h.v + " · " + h.summary.split(" · ").at(-1));
const groups = ["needs", "assets", "checks"] as const;
const titles = ["功能开发", "资产库", "验收"];
type Group = typeof groups[number];

function PublicBoard() {
  const [version, setVersion] = useState(0);
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<Group | null>("checks");
  const snapshot = seed.history[version - versions.length];
  const page = (snapshot || seed).pages[tab];
  const laundry = version === 1;
  const current = version === 0 && tab === 0;
  const title = laundry ? "洗衣房" + names[tab] : snapshot ? archive[version - versions.length] : page.title;
  function choose(v: number, t: number) {
    setVersion(v);
    setTab(t);
    setOpen(v === 0 ? "checks" : "needs");
  }
  function versionLink(label: string, i: number) {
    return <button key={i} aria-pressed={i === version} onClick={() => choose(i, 0)}>{label}</button>;
  }
  function group(key: Group, i: number) {
    const items = page[key];
    const visible = open === key;
    const active = items.filter(r => r.s === 0);
    const done = key === "needs"
      ? active.filter(r => development.get(r.name) === "已演示").length
      : items.filter(r => r.s === (key === "assets" ? 3 : 1)).length;
    return <section key={key}>
      <button className="fold" aria-expanded={visible} aria-controls={key}
        onClick={() => setOpen(visible ? null : key)}>
        {snapshot && i === 0 ? "需求范围" : titles[i]}
        <span className="count">{snapshot && i === 0 ? items.length + " 项" :
          done + " / " + (i === 0 ? active.length : items.length)}</span>
        <i aria-hidden="true" />
      </button>
      <ul hidden={!visible} id={key}>
        {items.map(({name, s}, j) => {
          const state = key === "needs" ? (s || snapshot ? choices[s] : development.get(name) || "待验证")
            : key === "assets" ? (s === 1 && name.startsWith("基础灯光") ? "待入库" : states[s])
            : s ? "已完成" : (current && j === 3 ? "待复核" : "待确认");
          const tone = ["已演示","已完成","做"].includes(state) ? "done"
            : ["不做","暂缓","未开始"].includes(state) ? "muted" : "pending";
          return <li key={j}><span>{name}</span><span className={tone}>{state}</span></li>;
        })}
      </ul>
    </section>;
  }
  return <>
    <header><div className="wrap bar">
      <strong>LEE CABINET</strong><span className="team">KAI × LEE</span>
    </div></header>
    <div className="wrap layout">
      <aside aria-label="版本">
        <div className="desktop">
          <div className="label">VERSION</div>
          {versions.map(versionLink)}
          <details><summary>版本记录</summary>
            {archive.map((label, i) => versionLink(label, versions.length + i))}
          </details>
        </div>
        <label className="mobile"><span className="label">VERSION</span>
          <select aria-label="选择版本" value={version} onChange={e => choose(Number(e.target.value), 0)}>
            {versions.map((v,i) => <option key={v} value={i}>{v}</option>)}
            <optgroup label="版本记录">{archive.map((v,i) => <option key={v} value={versions.length+i}>{v}</option>)}</optgroup>
          </select>
        </label>
      </aside>
      <main>
        <nav aria-label="项目阶段">{names.map((n,i) =>
          <button key={n} aria-pressed={tab === i} onClick={() => choose(version, i)}>0{i+1} {n}</button>)}
        </nav>
        <div className="intro">
          <h1>{title}</h1>
          <span className={current ? "pending" : "muted"}>{snapshot ? "历史快照" : laundry ? "未启动" : phases[page.state]}</span>
        </div>
        {current && <p>{page.due}</p>}
        {laundry || tab !== 0 ?
          <p>{laundry && tab === 0 ? "厨房销售图验收通过后，启动洗衣房销售图。" : "需求待确认"}</p>
          : <div className="groups">{groups.map(group)}</div>}
      </main>
    </div>
  </>;
}

createRoot(document.getElementById("board")!).render(<PublicBoard />);

import { createRoot } from "react-dom/client";
import { useState } from "react";
import { choices, development, names, seed, states } from "../app/model";
import "./board.css";

const versions = ["V0.1  厨房", "V0.2  全屋"];
const archive = seed.history.map(h => h.v + " · " + h.summary.split(" · ").at(-1));
const groups = ["needs", "assets", "checks"] as const;
const titles = ["功能开发", "资产库", "验收"];
type Group = typeof groups[number];

const rooms: [string, number, string, string][] = [
  ["副厨房",14,"出图完成","待验收"],
  ["洗衣房",5,"未开始","未验收"],
  ["玄关",6,"未开始","未验收"],
  ["车库",3,"未开始","未验收"],
  ["卧室 1",8,"未开始","未验收"],
  ["卧室 2",7,"未开始","未验收"],
  ["卧室 3",3,"未开始","未验收"],
  ["卧室 4",4,"未开始","未验收"],
  ["卧室 5",4,"未开始","未验收"],
  ["客卫 WC",1,"未开始","未验收"],
  ["卧室 1 套卫",2,"未开始","未验收"],
  ["卧室 2 套卫",3,"未开始","未验收"],
  ["卧室 3 套卫",3,"未开始","未验收"],
  ["公共浴室",1,"未开始","未验收"],
  ["楼上储物柜",4,"未开始","未验收"],
];
const assetsByRoom: Record<string, {reused: string; project: string; added: string[]}> = {
  副厨房: {
    reused: "水槽、龙头、木纹与石材贴图",
    project: "14 个柜体、转角收口、电磁灶",
    added: [],
  },
};
function WholeHouse() {
  const additions = Object.values(assetsByRoom).flatMap(a => a.added);
  return <>
    <p>TH01 · {rooms.length} 个区域 · {rooms.reduce((a,r)=>a+r[1],0)} 个柜体 · 已验收 {rooms.filter(r=>r[3]==="通过").length} / {rooms.length}</p>
    <p>副厨房 · 有窗及无窗正视图、有窗版俯视图共 3 张已归档，待 LEE 验收。</p>
    <details><summary>资产库 · 新增入库 {new Set(additions).size} 项</summary>
      {Object.entries(assetsByRoom).map(([room,a])=><section key={room}>
        <h3>{room}</h3>
        <ul>
          <li>{a.reused}<span>已复用</span></li>
          <li>{a.project}<span>仅项目使用</span></li>
          {a.added.map(name=><li key={name}>{name}<span className="done">新增入库</span></li>)}
        </ul>
      </section>)}
      <p>其余 {rooms.filter(([name])=>!assetsByRoom[name]).length} 个区域待核对。</p>
    </details>
    <table><thead><tr>{["区域","柜体","开发进度","验收"].map(x=><th key={x}>{x}</th>)}</tr></thead>
      <tbody>{rooms.map(([name,count,state,review])=><tr key={name}>
        <td>{name}</td><td>{count}</td><td className={state==="未开始"?"muted":"done"}>{state}</td>
        <td className={review==="通过"?"done":review==="待验收"?"pending":"muted"}>{review}</td>
      </tr>)}</tbody>
    </table>
  </>;
}

function PublicBoard() {
  const [version, setVersion] = useState(1);
  const [tab, setTab] = useState(0);
  const [open, setOpen] = useState<Group | "site" | null>("site");
  const snapshot = seed.history[version - versions.length];
  const page = (snapshot || seed).pages[tab];
  const house = version === 1;
  const design = tab === 1;
  const title = house ? "全屋" + names[tab] : snapshot ? archive[version - versions.length] : design ? "厨房设计图" : page.title;
  const status = snapshot ? "历史快照" : design ? "按订单推进" : tab !== 0 ? "待确认" : house ? "已启动" : "TH01 已验收";
  function choose(v: number, t: number) {
    setVersion(v);
    setTab(t);
    setOpen(v === 0 ? "site" : "needs");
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
            : s ? "已完成" : "待确认";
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
          <span className={!snapshot && tab === 0 ? "done" : "muted"}>{status}</span>
        </div>
        {design && !snapshot ? <>
          <p>已有设计图，直接沿用。</p>
          <p>没有设计图，客户确认柜体方案并下单后再出图。</p>
        </> : tab !== 0 ? <p>需求待确认</p> : house ?
          <WholeHouse />
          : <>
            {!snapshot && <p>12 月 23 日晚 · 先用现场量尺照片试出一版销售图</p>}
            <div className="groups">
              {!snapshot && <section>
                <button className="fold" aria-expanded={open === "site"} aria-controls="site"
                  onClick={() => setOpen(open === "site" ? null : "site")}>
                  来源二 · 现场量尺出图<span className="count pending">待测试</span><i aria-hidden="true" />
                </button>
                <ul hidden={open !== "site"} id="site">
                  <li>核对尺寸起止点、门洞、吊顶和水电位置。<span>10 分钟</span></li>
                  <li>用现有柜体试排 L 型厨房，按选材出销售图初稿。<span>35 分钟</span></li>
                  <li>对照现场照片检查布局，标出需补测的位置。<span>15 分钟</span></li>
                </ul>
              </section>}
              {groups.map(group)}
            </div>
          </>}
      </main>
    </div>
  </>;
}

createRoot(document.getElementById("board")!).render(<PublicBoard />);

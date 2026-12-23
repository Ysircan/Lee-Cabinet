import { z } from "zod";
export const names = ["销售图", "设计图", "报价"];
export const choices = ["做", "暂缓", "不做"];
export const states = ["未开始", "开发中", "待验收", "已完成"];
export const phases = ["准备中", "开发中", "待验收", "已完成"];
const row = z.object({
  name: z.string().trim().min(1).max(70),
  s: z.number().int().min(0).max(3),
});
const phase = z.object({
  confirmed: z.boolean(),
  title: z.string().max(25),
  state: z.number().int().min(0).max(3),
  due: z.string().max(40),
  needs: z.array(row).max(100),
  assets: z.array(row).max(100),
  checks: z.array(row).max(100),
  note: z.string().max(1200),
});
const pages = z.array(phase).length(3);
export const schema = z.object({
  pages,
  history: z
    .array(
      z.object({ v: z.string().max(12), summary: z.string().max(150), pages }),
    )
    .max(50),
});
export type Board = z.infer<typeof schema>;
const rows = (a: string[], s = 0) => a.map((name) => ({ name, s }));
const start = names.map((name, i) => ({
  confirmed: true,
  title: ["橱柜销售图", "橱柜设计图", "报价"][i],
  state: 0,
  due: i ? "" : "预计本周末完成",
  needs: i
    ? []
    : [
        ...rows([
          "无图纸、无量尺快速搭建厨房",
          "柜体模块化组合与尺寸调整",
          "支持不同厨房布局",
          "柜门及抽屉数量调整",
          "指定板材材质替换",
          "柜体分区配色",
          "厨房电器与柜体搭配",
          "多角度出图及结构一致性",
          "局部修改并保持其他结构不变",
        ]),
        ...rows(["柜门、抽屉开合展示", "五金及柜内结构展示"], 1),
        ...rows(["客户自主交互设计"], 2),
      ],
  assets: i
    ? []
    : rows([
        "地柜",
        "吊柜",
        "高柜",
        "三抽柜",
        "岛台",
        "柜门与抽面",
        "冰箱与烤箱",
        "灶具与烟机",
        "水槽与龙头",
        "台面与挡水板",
        "地板与墙面",
        "纸质版材质转换",
        "基础灯光与机位",
      ]),
  checks: i
    ? []
    : rows([
        "完成 TH01 正面与斜侧底图",
        "完成两张销售图的 AI 精修",
        "核对柜数、分格、板材与电器位置",
        "LEE 确认可向客户展示",
      ]),
  note: "",
}));
// The initial V0.1 snapshot stays unchanged when the public checklist advances.
const previousSales = {
  ...start[0],
  state: 1,
  assets: [
    ...rows([
      "地柜",
      "吊柜",
      "高柜",
      "三抽柜",
      "水槽柜（TH01 岛台 C15）",
      "转角柜（LEE 补充 · L 型地柜）",
      "岛台",
      "柜门与抽面",
      "冰箱与烤箱",
      "灶具与烟机",
      "水槽与龙头",
      "台面与挡水板",
      "地板与墙面",
      "纸质版材质转换",
    ], 3),
    ...rows(["基础灯光与机位"]),
  ],
  checks: rows([
    "TH01 厨房正视图",
    "TH01 厨房俯视图",
    "完成两张销售图的 AI 精修",
    "核对柜数、分格、板材与电器位置",
    "LEE 确认可向客户展示",
  ]),
};
// Demonstrated features still need customer acceptance. Keep the two states separate.
export const development = new Map([
  ["无图纸、无量尺快速搭建厨房", "已演示"],
  ["柜体模块化组合与尺寸调整", "已演示"],
  ["支持不同厨房布局", "已演示"],
  ["柜门及抽屉数量调整", "待验证"],
  ["指定板材材质替换", "已演示"],
  ["柜体分区配色", "已演示"],
  ["厨房电器与柜体搭配", "已演示"],
  ["多角度出图及结构一致性", "待复核"],
  ["局部修改并保持其他结构不变", "已演示"],
]);
const currentSales = {
  ...previousSales,
  title: "厨房销售图",
  state: 3,
  due: "12 月 23 日 · TH01 厨房销售图验收通过",
  needs: previousSales.needs.map(r => r.s === 1 ? { ...r, s: 2 } : r),
  assets: previousSales.assets.map(r => r.name === "基础灯光与机位"
    ? { name: "基础灯光与机位（已用于出图）", s: 1 } : r),
  checks: [
    ...rows(["TH01 厨房正视图", "TH01 厨房俯视图", "完成两张销售图的 AI 精修"], 1),
    ...rows(["核对柜数、分格、板材与电器位置", "LEE 确认可向客户展示"], 1),
  ],
};
export const seed: Board = {
  pages: [currentSales, ...start.slice(1)],
  history: [{ v: "V0.1", summary: "橱柜销售图 · 首版范围", pages: start }],
};

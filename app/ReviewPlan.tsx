const topics = [
  ["服务与交付", "确认客户要提供什么、能收到什么，以及收费、修改次数和交付范围。"],
  ["客户与跟进", "同时跟进多个客户，逐单写清负责人、当前进度和下次联系时间。"],
  ["方案与版本", "演示如何收集反馈、连续修改、找回第三版，并保留客户最终确认的方案。"],
  ["制作与资产", "检查需求、模型、材质和成图如何关联，哪些柜体可复用，制作失败时如何恢复。"],
  ["多家门店", "讨论不同门店的资料隔离、服务内容和续费条件。"],
];

export function ReviewPlan() {
  return (
    <section className="review">
      <details>
        <summary>12/27 周日 · 流程校验与业务基础设施</summary>
        <div className="reviewBody">
          <h2>完整流程校验</h2>
          <p>用一单客户需求走完整个过程，检查每一步由谁接手、要交付什么。</p>
          <p>接收需求 → 选材与布局 → 出图 → 客户反馈 → 修改与确认 → 交付 → 跟进量尺</p>
          <h2>业务基础设施</h2>
          <dl>
            {topics.map(([label, detail]) => (
              <div key={label}><dt>{label}</dt><dd>{detail}</dd></div>
            ))}
          </dl>
        </div>
      </details>
    </section>
  );
}

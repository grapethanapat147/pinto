"use client";

import { Clock3, Crown, Repeat2 } from "lucide-react";

import { ExampleTag } from "./StatusPill";
import type { DashboardMetrics, RecommendationPanel } from "../types";

const SEGMENT_ICON: Record<string, typeof Crown> = { best: Crown, repeat: Repeat2, sleeping: Clock3 };

export function CustomersView({ metrics, recommendation }: { metrics: DashboardMetrics; recommendation?: RecommendationPanel }) {
  return (
    <>
      {/* segments come from fixtures: there is no customer history to group by (PIN-0030) */}
      <p className="example-note"><ExampleTag /> กลุ่มลูกค้าด้านล่างเป็นตัวอย่าง ยังไม่มีข้อมูลลูกค้าให้จัดกลุ่ม</p>
      <section className="customer-segments">
        {metrics.segments.map((segment) => {
          const Icon = SEGMENT_ICON[segment.key] ?? Crown;
          return (
            <article className={`segment-card ${segment.key}`} key={segment.key}>
              <div><span><Icon size={19} /></span><p>{segment.label}</p></div>
              <h3>{segment.count}</h3><small>{segment.note}</small>
            </article>
          );
        })}
      </section>
      <section className="customer-layout">
        <article className="panel region-panel">
          <div className="panel-heading"><div><p>พื้นที่ยอดนิยม <ExampleTag /></p><h3>ลูกค้าของคุณอยู่ที่ไหน</h3></div></div>
          <div className="region-list">{metrics.regions.map((region) => (
            <Region key={region.name} name={region.name} value={region.value} width={region.width} />
          ))}</div>
        </article>
        <article className="panel customer-insight">
          <p>{recommendation?.kicker} <ExampleTag /></p><h3>{recommendation?.title}</h3><p>{recommendation?.body}</p><div className="customer-value"><span>{recommendation?.figureLabel}</span><strong>{recommendation?.figureValue}</strong></div>
        </article>
      </section>
    </>
  );
}

function Region({ name, value, width }: { name: string; value: string; width: number }) {
  return <div><span>{name}</span><div><i style={{ width: `${width}%` }} /></div><strong>{value}</strong></div>;
}

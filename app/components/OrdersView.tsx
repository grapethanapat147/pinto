"use client";

import { useState } from "react";
import { Search } from "lucide-react";

import { EmptyState } from "./EmptyState";
import { ChannelLogo } from "./ChannelLogo";
import { ExampleTag, StatusPill } from "./StatusPill";
import type { MetricTile, Order } from "../types";

export function OrdersView({ query, setQuery, orders: visibleOrders, shown, total, tiles }: { query: string; setQuery: (value: string) => void; orders: Order[]; shown: number; total: number; tiles: MetricTile[] }) {
  const [orderFilter, setOrderFilter] = useState("ทั้งหมด");
  const orderFilters = ["ทั้งหมด", "รอแพ็ก", "พร้อมส่ง", "ตรวจสอบ", "จัดส่งแล้ว"];
  const filteredOrders = orderFilter === "ทั้งหมด" ? visibleOrders : visibleOrders.filter((order) => order.status === orderFilter);
  return (
    <>
      <section className="order-metrics compact-metrics">
        {tiles.map((tile) => (
          <article key={tile.key}><p>{tile.label}{tile.example && <> <ExampleTag /></>}</p><h3 className={tile.trend === "warning" ? "text-warning" : undefined}>{tile.value}</h3><small className={tile.trend === "up" ? "up" : tile.trend === "down" ? "down" : undefined}>{tile.note}</small></article>
        ))}
      </section>
      <section className="panel data-panel">
        <div className="data-toolbar">
          <div className="search-box"><span><Search size={18} /></span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ค้นหาออเดอร์หรือลูกค้า" aria-label="ค้นหาออเดอร์" /></div>
        </div>
        <div className="order-filter-row" aria-label="กรองสถานะออเดอร์">{orderFilters.map((item) => <button key={item} className={orderFilter === item ? "active" : ""} onClick={() => setOrderFilter(item)}>{item}</button>)}</div>
        <div className="orders-table table-scroll">
          <div className="order-row order-head"><span>ออเดอร์</span><span>ลูกค้า</span><span>ช่องทาง</span><span>ยอดรวม</span><span>สถานะ</span><span>เวลา</span></div>
          {filteredOrders.map((order) => (
            <div className="order-row" key={order.id}>
              <strong>{order.id}</strong><span>{order.customer}</span><span><ChannelLogo code={order.channelAccent} name={order.channel} />{order.channel}</span><strong>{order.total}</strong><StatusPill tone={order.status === "ตรวจสอบ" ? "danger" : order.status === "จัดส่งแล้ว" ? "good" : "neutral"}>{order.status}</StatusPill><span>{order.time}</span>
            </div>
          ))}
        </div>
        {filteredOrders.length === 0 && <EmptyState title="ไม่พบออเดอร์" detail="ลองเปลี่ยนคำค้นหาหรือเลือกสถานะอื่น" />}
        {total > shown && <p className="list-limit-note">แสดง {shown.toLocaleString("en-US")} ออเดอร์ล่าสุดจากทั้งหมด {total.toLocaleString("en-US")} รายการ · การค้นหาและตัวกรองใช้กับรายการที่แสดงเท่านั้น</p>}
      </section>
    </>
  );
}

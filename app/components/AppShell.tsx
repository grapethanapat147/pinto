"use client";

import { useMemo, useRef, useState } from "react";
import { Check, Info } from "lucide-react";

import { ActionDrawer } from "./ActionDrawer";
import { ActionsView } from "./ActionsView";
import { AppSidebar } from "./AppSidebar";
import { AppTopbar } from "./AppTopbar";
import { CustomersView } from "./CustomersView";
import { GrowthView } from "./GrowthView";
import { InboxView } from "./InboxView";
import { MobileMoreSheet } from "./MobileMoreSheet";
import { MoneyView } from "./MoneyView";
import { OrdersView } from "./OrdersView";
import { StockView } from "./StockView";
import { ConnectionsView } from "./ConnectionsView";
import { TodayView } from "./TodayView";
import type {
  Campaign,
  ChannelConnection,
  ChannelSyncRow,
  Conversation,
  DashboardMetrics,
  InventoryItem,
  Order,
  Payout,
  RecommendationPanel,
  ShopAction,
  ToastTone,
  View,
} from "../types";

export function AppShell({
  orders,
  orderTotal,
  inventory,
  actions: actionItems,
  conversations,
  campaigns,
  payouts,
  checklistClosed,
  metrics,
  recommendations,
  signedInAs,
  shopName,
  role,
  channelSync,
  connections,
}: {
  orders: Order[];
  /** All of the shop's orders; `orders` is only the newest of them. */
  orderTotal: number;
  inventory: InventoryItem[];
  actions: ShopAction[];
  conversations: Conversation[];
  campaigns: Campaign[];
  payouts: Payout[];
  /** The new-seller checklist was dismissed, or this is staff (PIN-0032). */
  checklistClosed: boolean;
  metrics: DashboardMetrics;
  recommendations: Record<string, RecommendationPanel>;
  signedInAs: string;
  shopName: string;
  role: "owner" | "staff";
  channelSync: ChannelSyncRow[];
  connections: ChannelConnection[];
}) {
  const [view, setView] = useState<View>("today");
  // belt and braces: the finance data is already absent for staff, but do not route there either
  const canSeeFinance = role === "owner";
  const [period, setPeriod] = useState("วันนี้");
  const [selectedAction, setSelectedAction] = useState<ShopAction | null>(null);
  const [snoozedKeys, setSnoozedKeys] = useState<string[]>([]);
  const [toast, setToast] = useState<{ message: string; tone: ToastTone } | null>(null);
  const toastTimer = useRef<number | undefined>(undefined);
  const [query, setQuery] = useState("");
  const [actionFilter, setActionFilter] = useState("ทั้งหมด");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeActions = actionItems.filter((item) => !snoozedKeys.includes(item.key));
  const visibleActions = actionFilter === "ทั้งหมด"
    ? activeActions
    : activeActions.filter((item) => item.urgent === (actionFilter === "ต้องทำวันนี้"));
  const visibleOrders = useMemo(() => orders.filter((order) => {
    const value = query.trim().toLowerCase();
    return !value || `${order.id} ${order.customer} ${order.channel}`.toLowerCase().includes(value);
  }), [orders, query]);

  function notify(message: string, tone: ToastTone = "success") {
    setToast({ message, tone });
    window.clearTimeout(toastTimer.current);
    // demo notices carry more to read than a short success confirmation
    toastTimer.current = window.setTimeout(() => setToast(null), tone === "demo" ? 3600 : 2400);
  }

  async function snoozeAction(action: ShopAction) {
    // spec D4: persist first, and only claim success once the backend confirms it
    try {
      const response = await fetch("/api/actions/snooze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ key: action.key }),
      });
      if (!response.ok) {
        notify("บันทึกไม่สำเร็จ ลองใหม่อีกครั้ง", "demo");
        return;
      }
    } catch {
      notify("เชื่อมต่อไม่ได้ จึงยังไม่ได้บันทึก", "demo");
      return;
    }
    setSnoozedKeys((current) => [...current, action.key]);
    setSelectedAction(null);
    notify("ซ่อนไว้แล้ว — จะกลับมาพรุ่งนี้ถ้ายังไม่ได้แก้");
  }

  function changeView(nextView: View) {
    setView(nextView);
    setMobileMenuOpen(false);
    // instant: a smooth scroll showed the new view mid-page for half a second
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  return (
    <main className="app-shell">
      <AppSidebar
        view={view}
        activeCount={activeActions.length}
        unreadCount={Number(metrics.tiles.today?.find((tile) => tile.key === "quick_reply")?.value ?? 0)}
        mobileMenuOpen={mobileMenuOpen}
        signedInAs={signedInAs}
        shopName={shopName}
        canSeeFinance={canSeeFinance}
        onChangeView={changeView}
        onToggleMobileMenu={() => setMobileMenuOpen((current) => !current)}
      />

      <section className="content">
        <AppTopbar
          view={view}
          kickers={metrics.kickers}
          period={period}
          activeCount={activeActions.length}
          onChangePeriod={setPeriod}
          onOpenActions={() => changeView("actions")}
          notify={notify}
        />

        <div className="page-body">
          {view === "today" && <TodayView period={period} signedInAs={signedInAs} checklistClosed={checklistClosed} actions={activeActions.slice(0, 3)} actionCount={activeActions.length} urgentCount={activeActions.filter((item) => item.urgent).length} metrics={metrics} payouts={payouts} canSeeFinance={canSeeFinance} onOpenAction={setSelectedAction} onViewActions={() => changeView("actions")} onNavigate={changeView} notify={notify} />}
          {view === "actions" && (
            <ActionsView
              actions={visibleActions}
              activeCount={activeActions.length}
              urgentCount={activeActions.filter((item) => item.urgent).length}
              filter={actionFilter}
              setFilter={setActionFilter}
              onOpenAction={setSelectedAction}
            />
          )}
          {view === "orders" && <OrdersView query={query} setQuery={setQuery} orders={visibleOrders} shown={orders.length} total={orderTotal} tiles={metrics.tiles.orders ?? []} />}
          {view === "inbox" && <InboxView conversations={conversations} tiles={metrics.tiles.inbox ?? []} notify={notify} />}
          {view === "stock" && <StockView inventory={inventory} metrics={metrics} channelSync={channelSync} recommendation={recommendations.stock} notify={notify} />}
          {view === "growth" && <GrowthView campaigns={campaigns} metrics={metrics} recommendation={recommendations.growth} />}
          {view === "customers" && <CustomersView metrics={metrics} recommendation={recommendations.customers} />}
          {view === "money" && canSeeFinance && <MoneyView payouts={payouts} metrics={metrics} onAddCost={() => changeView("stock")} />}
          {view === "connections" && canSeeFinance && <ConnectionsView connections={connections} notify={notify} />}
        </div>
      </section>

      {mobileMenuOpen && <MobileMoreSheet view={view} canSeeFinance={canSeeFinance} onChangeView={changeView} onClose={() => setMobileMenuOpen(false)} />}
      {selectedAction && <ActionDrawer action={selectedAction} onClose={() => setSelectedAction(null)} onGo={() => { setSelectedAction(null); changeView(selectedAction.cta.view); }} onSnooze={() => { void snoozeAction(selectedAction); }} />}
      {toast && (
        <div className={`toast ${toast.tone}`} role="status">
          <span>{toast.tone === "demo" ? <Info size={13} strokeWidth={2.6} /> : <Check size={14} strokeWidth={2.4} />}</span>
          {toast.message}
        </div>
      )}
    </main>
  );
}

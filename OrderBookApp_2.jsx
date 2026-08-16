import React, { useState, useMemo } from "react";
import { Plus, Search, Trash2, FileText, Truck, Store, Package, LayoutGrid, Printer, X, ChevronRight, Check } from "lucide-react";

// ---------- Seed data (from the uploaded Shaikh Store workbook) ----------
const SEED_PRODUCTS = [
  { id: "p1", name: "Tibet D/J", variant: "130", price: 130 },
  { id: "p2", name: "Tibet D/F", variant: "110", price: 110 },
  { id: "p3", name: "Tibet D/B", variant: "90", price: 90 },
  { id: "p4", name: "Tibet D/S", variant: "70", price: 70 },
  { id: "p5", name: "Team Gola", variant: "20", price: 20 },
  { id: "p6", name: "Kite", variant: "-", price: 0 },
  { id: "p7", name: "Tibet", variant: "40", price: 40 },
  { id: "p8", name: "Team Laundry", variant: "-", price: 0 },
  { id: "p9", name: "Fizan", variant: "30", price: 30 },
  { id: "p10", name: "Care Baby", variant: "-", price: 0 },
  { id: "p11", name: "Team D/W", variant: "10", price: 10 },
];

const SEED_SHOPS = [
  { id: "s1", name: "Shaikh Store" },
  { id: "s2", name: "Al Karim Traders" },
  { id: "s3", name: "New Bismillah General Store" },
];

const NAV = [
  { id: "dashboard", label: "Dashboard", icon: LayoutGrid },
  { id: "order", label: "New Order", icon: FileText },
  { id: "shops", label: "Shops", icon: Store },
  { id: "products", label: "Products", icon: Package },
  { id: "bills", label: "Bills", icon: Printer },
  { id: "loadsheet", label: "Load Sheet", icon: Truck },
];

let invoiceCounter = 1001;

function emptyOrderLine(product) {
  return {
    lineId: Math.random().toString(36).slice(2),
    productId: product.id,
    name: product.name,
    variant: product.variant,
    qty: 1,
    price: product.price,
  };
}

export default function OrderBookApp() {
  const [screen, setScreen] = useState("order");
  const [shops, setShops] = useState(SEED_SHOPS);
  const [products, setProducts] = useState(SEED_PRODUCTS);
  const [orders, setOrders] = useState([]);

  // ----- current draft order state -----
  const [shopQuery, setShopQuery] = useState("");
  const [shopId, setShopId] = useState(SEED_SHOPS[0].id);
  const [invoiceNo, setInvoiceNo] = useState(invoiceCounter);
  const [lines, setLines] = useState([emptyOrderLine(SEED_PRODUCTS[0])]);
  const [productPicker, setProductPicker] = useState(false);
  const [toast, setToast] = useState(null);
  const [previewOrder, setPreviewOrder] = useState(null);
  const [selectedForLoad, setSelectedForLoad] = useState([]);

  const shop = shops.find((s) => s.id === shopId);

  const grandTotal = useMemo(
    () => lines.reduce((sum, l) => sum + l.qty * l.price, 0),
    [lines]
  );

  function updateLine(lineId, patch) {
    setLines((prev) => prev.map((l) => (l.lineId === lineId ? { ...l, ...patch } : l)));
  }
  function removeLine(lineId) {
    setLines((prev) => prev.filter((l) => l.lineId !== lineId));
  }
  function addProductToOrder(product) {
    setLines((prev) => [...prev, emptyOrderLine(product)]);
    setProductPicker(false);
  }
  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 2200);
  }

  function saveOrder() {
    if (!shop || lines.length === 0) return;
    const newOrder = {
      id: Math.random().toString(36).slice(2),
      invoiceNo,
      date: new Date().toISOString().slice(0, 10),
      shopName: shop.name,
      lines: lines.filter((l) => l.qty > 0),
      total: grandTotal,
    };
    setOrders((prev) => [newOrder, ...prev]);
    invoiceCounter += 1;
    setInvoiceNo(invoiceCounter);
    setLines([emptyOrderLine(products[0])]);
    showToast(`Invoice #${newOrder.invoiceNo} saved for ${newOrder.shopName}`);
  }

  const filteredShops = shops.filter((s) =>
    s.name.toLowerCase().includes(shopQuery.toLowerCase())
  );

  // ---------- Load sheet aggregation ----------
  const loadSheetRows = useMemo(() => {
    const sourceOrders =
      selectedForLoad.length > 0 ? orders.filter((o) => selectedForLoad.includes(o.id)) : orders;
    const map = new Map();
    sourceOrders.forEach((o) => {
      o.lines.forEach((l) => {
        const key = `${l.name}__${l.variant}`;
        if (!map.has(key)) map.set(key, { name: l.name, variant: l.variant, qty: 0 });
        map.get(key).qty += l.qty;
      });
    });
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [orders, selectedForLoad]);

  return (
    <div
      style={{
        "--ink": "#1E2A38",
        "--paper": "#F7F5EF",
        "--paper-raised": "#FFFFFF",
        "--line": "#DCD6C8",
        "--amber": "#C1852E",
        "--amber-deep": "#9C6A1F",
        "--green": "#4F7A5B",
        "--red": "#B4503F",
        "--muted": "#8A8578",
        fontFamily: "Inter, system-ui, sans-serif",
        background: "var(--paper)",
        color: "var(--ink)",
        minHeight: "100%",
        display: "flex",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;600;700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500;600&display=swap');
        .obk-num { font-family: 'JetBrains Mono', monospace; font-variant-numeric: tabular-nums; }
        .obk-btn { transition: all .15s ease; cursor: pointer; }
        .obk-btn:active { transform: translateY(1px); }
        .obk-row:hover { background: #F1EEE3; }
        input[type=number]::-webkit-inner-spin-button { opacity: 0.4; }
        .obk-nav-item { transition: background .15s ease, color .15s ease; }
      `}</style>

      {/* ---------------- Sidebar ---------------- */}
      <div
        style={{
          width: 220,
          flexShrink: 0,
          background: "var(--ink)",
          color: "#EDE9DD",
          display: "flex",
          flexDirection: "column",
          padding: "20px 12px",
        }}
      >
        <div style={{ padding: "4px 10px 22px 10px" }}>
          <div style={{ fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 20, letterSpacing: -0.5 }}>
            OrderBook
          </div>
          <div style={{ fontSize: 11, color: "#9CA6AF", marginTop: 2 }}>Field order &amp; billing</div>
        </div>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = screen === n.id;
          return (
            <div
              key={n.id}
              onClick={() => setScreen(n.id)}
              className="obk-nav-item"
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                padding: "10px 12px",
                borderRadius: 8,
                marginBottom: 2,
                cursor: "pointer",
                background: active ? "var(--amber)" : "transparent",
                color: active ? "#1E2A38" : "#D7D2C4",
                fontWeight: active ? 600 : 500,
                fontSize: 14,
              }}
            >
              <Icon size={16} />
              {n.label}
            </div>
          );
        })}
        <div style={{ marginTop: "auto", padding: "10px 12px", fontSize: 11, color: "#6B7480" }}>
          {orders.length} order{orders.length !== 1 ? "s" : ""} saved · offline
        </div>
      </div>

      {/* ---------------- Main content ---------------- */}
      <div style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
        {screen === "dashboard" && <Dashboard orders={orders} shops={shops} products={products} setScreen={setScreen} />}

        {screen === "order" && (
          <NewOrder
            shop={shop}
            shops={shops}
            shopQuery={shopQuery}
            setShopQuery={setShopQuery}
            setShopId={setShopId}
            filteredShops={filteredShops}
            invoiceNo={invoiceNo}
            lines={lines}
            updateLine={updateLine}
            removeLine={removeLine}
            grandTotal={grandTotal}
            saveOrder={saveOrder}
            productPicker={productPicker}
            setProductPicker={setProductPicker}
            products={products}
            addProductToOrder={addProductToOrder}
            setScreen={setScreen}
          />
        )}

        {screen === "shops" && <ShopsScreen shops={shops} setShops={setShops} orders={orders} />}

        {screen === "products" && (
          <ProductsScreen products={products} setProducts={setProducts} showToast={showToast} />
        )}

        {screen === "bills" && (
          <BillsScreen orders={orders} setPreviewOrder={setPreviewOrder} />
        )}

        {screen === "loadsheet" && (
          <LoadSheetScreen
            orders={orders}
            rows={loadSheetRows}
            selectedForLoad={selectedForLoad}
            setSelectedForLoad={setSelectedForLoad}
          />
        )}
      </div>

      {previewOrder && <InvoicePreviewModal order={previewOrder} onClose={() => setPreviewOrder(null)} />}

      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 24,
            left: "50%",
            transform: "translateX(-50%)",
            background: "var(--ink)",
            color: "#EDE9DD",
            padding: "10px 18px",
            borderRadius: 8,
            fontSize: 13,
            display: "flex",
            alignItems: "center",
            gap: 8,
            boxShadow: "0 8px 24px rgba(0,0,0,.25)",
          }}
        >
          <Check size={14} color="#8FD4A6" /> {toast}
        </div>
      )}
    </div>
  );
}

// ================= Dashboard =================
function Dashboard({ orders, shops, products, setScreen }) {
  const totalValue = orders.reduce((s, o) => s + o.total, 0);
  const cards = [
    { label: "Orders today", value: orders.length, icon: FileText },
    { label: "Shops visited", value: new Set(orders.map((o) => o.shopName)).size, icon: Store },
    { label: "Total value", value: `Rs ${totalValue.toLocaleString()}`, icon: LayoutGrid },
  ];
  return (
    <div>
      <h1 style={{ fontFamily: "Space Grotesk", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Dashboard</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 24 }}>
        Today's booking summary — syncs to spreadsheet when online.
      </p>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14, marginBottom: 28 }}>
        {cards.map((c) => (
          <div
            key={c.label}
            style={{
              background: "var(--paper-raised)",
              border: "1px solid var(--line)",
              borderRadius: 12,
              padding: 18,
            }}
          >
            <c.icon size={16} color="var(--amber-deep)" />
            <div className="obk-num" style={{ fontSize: 24, fontWeight: 600, marginTop: 10 }}>
              {c.value}
            </div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginTop: 2 }}>{c.label}</div>
          </div>
        ))}
      </div>
      <button
        className="obk-btn"
        onClick={() => setScreen("order")}
        style={{
          background: "var(--amber)",
          border: "none",
          padding: "11px 18px",
          borderRadius: 8,
          fontWeight: 600,
          fontSize: 14,
          color: "#1E2A38",
          display: "inline-flex",
          alignItems: "center",
          gap: 6,
        }}
      >
        <Plus size={16} /> Start new order
      </button>
    </div>
  );
}

// ================= New Order =================
function NewOrder(props) {
  const {
    shop, shopQuery, setShopQuery, setShopId, filteredShops, invoiceNo,
    lines, updateLine, removeLine, grandTotal, saveOrder,
    productPicker, setProductPicker, products, addProductToOrder,
  } = props;

  return (
    <div style={{ maxWidth: 780 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20 }}>
        <div>
          <h1 style={{ fontFamily: "Space Grotesk", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>New Order</h1>
          <p style={{ color: "var(--muted)", fontSize: 14 }}>Editable at the time of taking the order.</p>
        </div>
        <div
          style={{
            background: "#1E2A38",
            color: "#EDE9DD",
            borderRadius: 8,
            padding: "8px 14px",
            textAlign: "right",
          }}
        >
          <div style={{ fontSize: 10.5, color: "#9CA6AF", letterSpacing: 0.5 }}>INVOICE NO.</div>
          <div className="obk-num" style={{ fontSize: 18, fontWeight: 600 }}>
            #{invoiceNo}
          </div>
        </div>
      </div>

      {/* Shop selector */}
      <div style={{ marginBottom: 18, position: "relative" }}>
        <label style={labelStyle}>Shop</label>
        <div style={{ position: "relative" }}>
          <Search size={15} style={{ position: "absolute", left: 12, top: 13, color: "var(--muted)" }} />
          <input
            value={shopQuery || shop?.name || ""}
            onChange={(e) => setShopQuery(e.target.value)}
            onFocus={() => setShopQuery(shopQuery || "")}
            placeholder="Search or select a shop..."
            style={{ ...inputStyle, paddingLeft: 34 }}
          />
        </div>
        {shopQuery.length > 0 && (
          <div
            style={{
              position: "absolute",
              zIndex: 5,
              top: 62,
              left: 0,
              right: 0,
              background: "#fff",
              border: "1px solid var(--line)",
              borderRadius: 8,
              boxShadow: "0 8px 20px rgba(0,0,0,.08)",
              maxHeight: 180,
              overflowY: "auto",
            }}
          >
            {filteredShops.map((s) => (
              <div
                key={s.id}
                className="obk-row"
                onClick={() => {
                  setShopId(s.id);
                  setShopQuery("");
                }}
                style={{ padding: "9px 14px", fontSize: 14, cursor: "pointer" }}
              >
                {s.name}
              </div>
            ))}
            {filteredShops.length === 0 && (
              <div style={{ padding: "9px 14px", fontSize: 13, color: "var(--muted)" }}>No matching shop</div>
            )}
          </div>
        )}
      </div>

      {/* Product lines */}
      <div style={{ background: "var(--paper-raised)", border: "1px solid var(--line)", borderRadius: 12, overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.6fr .7fr .6fr .8fr .8fr 32px",
            padding: "10px 14px",
            fontSize: 11.5,
            color: "var(--muted)",
            letterSpacing: 0.4,
            textTransform: "uppercase",
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div>Product</div>
          <div>Size/Var</div>
          <div>Qty</div>
          <div>Price</div>
          <div style={{ textAlign: "right" }}>Line total</div>
          <div />
        </div>
        {lines.map((l) => (
          <div
            key={l.lineId}
            className="obk-row"
            style={{
              display: "grid",
              gridTemplateColumns: "1.6fr .7fr .6fr .8fr .8fr 32px",
              padding: "9px 14px",
              alignItems: "center",
              borderBottom: "1px solid var(--line)",
              fontSize: 14,
            }}
          >
            <div style={{ fontWeight: 500 }}>{l.name}</div>
            <div style={{ color: "var(--muted)" }}>{l.variant}</div>
            <input
              type="number"
              min={0}
              value={l.qty}
              onChange={(e) => updateLine(l.lineId, { qty: Number(e.target.value) })}
              className="obk-num"
              style={miniInput}
            />
            <input
              type="number"
              min={0}
              value={l.price}
              onChange={(e) => updateLine(l.lineId, { price: Number(e.target.value) })}
              className="obk-num"
              style={miniInput}
            />
            <div className="obk-num" style={{ textAlign: "right", fontWeight: 600 }}>
              {(l.qty * l.price).toLocaleString()}
            </div>
            <div onClick={() => removeLine(l.lineId)} style={{ cursor: "pointer", textAlign: "center" }}>
              <Trash2 size={14} color="var(--red)" />
            </div>
          </div>
        ))}
        <div
          onClick={() => setProductPicker(true)}
          className="obk-btn"
          style={{
            padding: "11px 14px",
            fontSize: 13.5,
            color: "var(--amber-deep)",
            fontWeight: 600,
            display: "flex",
            alignItems: "center",
            gap: 6,
            cursor: "pointer",
          }}
        >
          <Plus size={15} /> Add product
        </div>
      </div>

      {/* Totals + save */}
      <div style={{ display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 20, marginTop: 18 }}>
        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: 12, color: "var(--muted)" }}>Grand total</div>
          <div className="obk-num" style={{ fontSize: 24, fontWeight: 700 }}>
            Rs {grandTotal.toLocaleString()}
          </div>
        </div>
        <button
          className="obk-btn"
          onClick={saveOrder}
          style={{
            background: "var(--green)",
            color: "#fff",
            border: "none",
            padding: "13px 24px",
            borderRadius: 9,
            fontWeight: 600,
            fontSize: 14.5,
          }}
        >
          Save order &amp; next invoice
        </button>
      </div>

      {productPicker && (
        <ProductPickerModal
          products={products}
          onPick={addProductToOrder}
          onClose={() => setProductPicker(false)}
          setScreen={props.setScreen}
        />
      )}
    </div>
  );
}

function ProductPickerModal({ products, onPick, onClose, setScreen }) {
  const [q, setQ] = useState("");
  const filtered = products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <ModalShell onClose={onClose} title="Add product" width={420}>
      <div style={{ position: "relative", marginBottom: 10 }}>
        <Search size={15} style={{ position: "absolute", left: 10, top: 11, color: "var(--muted)" }} />
        <input
          autoFocus
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search product master..."
          style={{ ...inputStyle, paddingLeft: 32 }}
        />
      </div>
      <div style={{ maxHeight: 320, overflowY: "auto" }}>
        {filtered.map((p) => (
          <div
            key={p.id}
            className="obk-row"
            onClick={() => onPick(p)}
            style={{
              display: "flex",
              justifyContent: "space-between",
              padding: "10px 10px",
              cursor: "pointer",
              borderRadius: 8,
              fontSize: 14,
            }}
          >
            <span>
              {p.name} <span style={{ color: "var(--muted)" }}>· {p.variant}</span>
            </span>
            <span className="obk-num" style={{ fontWeight: 600 }}>
              Rs {p.price}
            </span>
          </div>
        ))}
        {filtered.length === 0 && (
          <div style={{ padding: 10, fontSize: 13, color: "var(--muted)" }}>No product matches "{q}".</div>
        )}
      </div>
      <div
        onClick={() => {
          onClose();
          setScreen?.("products");
        }}
        className="obk-btn"
        style={{
          marginTop: 10,
          paddingTop: 10,
          borderTop: "1px solid var(--line)",
          display: "flex",
          alignItems: "center",
          gap: 6,
          fontSize: 13.5,
          fontWeight: 600,
          color: "var(--amber-deep)",
          cursor: "pointer",
        }}
      >
        <Plus size={14} /> New product not in list? Add it in Product Master <ChevronRight size={14} />
      </div>
    </ModalShell>
  );
}

// ================= Shops =================
function ShopsScreen({ shops, setShops, orders }) {
  const [name, setName] = useState("");
  return (
    <div style={{ maxWidth: 560 }}>
      <h1 style={{ fontFamily: "Space Grotesk", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Shop Master</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>
        Enter once, reuse on every order. Shop names can repeat visits.
      </p>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New shop name..."
          style={{ ...inputStyle, flex: 1 }}
        />
        <button
          className="obk-btn"
          onClick={() => {
            if (!name.trim()) return;
            setShops((prev) => [...prev, { id: Math.random().toString(36).slice(2), name: name.trim() }]);
            setName("");
          }}
          style={{ background: "var(--amber)", border: "none", borderRadius: 8, padding: "0 16px", fontWeight: 600 }}
        >
          Add
        </button>
      </div>
      <div style={{ background: "var(--paper-raised)", border: "1px solid var(--line)", borderRadius: 12 }}>
        {shops.map((s) => {
          const visits = orders.filter((o) => o.shopName === s.name).length;
          return (
            <div
              key={s.id}
              className="obk-row"
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "12px 16px",
                borderBottom: "1px solid var(--line)",
                fontSize: 14,
              }}
            >
              <span style={{ fontWeight: 500 }}>{s.name}</span>
              <span style={{ color: "var(--muted)", fontSize: 12.5 }}>{visits} order{visits !== 1 ? "s" : ""}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ================= Products =================
function ProductsScreen({ products, setProducts, showToast }) {
  const [name, setName] = useState("");
  const [variant, setVariant] = useState("");
  const [price, setPrice] = useState("");
  const [confirmId, setConfirmId] = useState(null);

  function addProduct() {
    if (!name.trim()) return;
    setProducts((prev) => [
      ...prev,
      {
        id: Math.random().toString(36).slice(2),
        name: name.trim(),
        variant: variant.trim() || "-",
        price: Number(price) || 0,
      },
    ]);
    showToast?.(`"${name.trim()}" added to Product Master`);
    setName("");
    setVariant("");
    setPrice("");
  }

  function deleteProduct(id) {
    const p = products.find((x) => x.id === id);
    setProducts((prev) => prev.filter((x) => x.id !== id));
    setConfirmId(null);
    if (p) showToast?.(`"${p.name}" removed from Product Master`);
  }

  return (
    <div style={{ maxWidth: 660 }}>
      <h1 style={{ fontFamily: "Space Grotesk", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Product Master</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 18 }}>
        Loaded from your Shaikh Store workbook (Sheet1). Default prices can be overridden per order.
      </p>

      {/* Add product form */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1.6fr .8fr .8fr auto",
          gap: 8,
          marginBottom: 18,
          alignItems: "center",
        }}
      >
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addProduct()}
          placeholder="Product name..."
          style={inputStyle}
        />
        <input
          value={variant}
          onChange={(e) => setVariant(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addProduct()}
          placeholder="Size/Variant"
          style={inputStyle}
        />
        <input
          type="number"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && addProduct()}
          placeholder="Price"
          className="obk-num"
          style={inputStyle}
        />
        <button
          className="obk-btn"
          onClick={addProduct}
          style={{
            background: "var(--amber)",
            border: "none",
            borderRadius: 8,
            padding: "11px 16px",
            fontWeight: 600,
            fontSize: 13.5,
            display: "flex",
            alignItems: "center",
            gap: 5,
            whiteSpace: "nowrap",
          }}
        >
          <Plus size={14} /> Add
        </button>
      </div>

      <div style={{ background: "var(--paper-raised)", border: "1px solid var(--line)", borderRadius: 12, overflow: "hidden" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1.6fr .8fr .8fr 40px",
            padding: "10px 16px",
            fontSize: 11.5,
            color: "var(--muted)",
            textTransform: "uppercase",
            letterSpacing: 0.4,
            borderBottom: "1px solid var(--line)",
          }}
        >
          <div>Product</div>
          <div>Size/Variant</div>
          <div>Default price</div>
          <div />
        </div>
        {products.length === 0 && (
          <div style={{ padding: 16, fontSize: 13, color: "var(--muted)" }}>No products yet. Add one above.</div>
        )}
        {products.map((p) => (
          <div
            key={p.id}
            className="obk-row"
            style={{
              display: "grid",
              gridTemplateColumns: "1.6fr .8fr .8fr 40px",
              padding: "10px 16px",
              borderBottom: "1px solid var(--line)",
              fontSize: 14,
              alignItems: "center",
            }}
          >
            <div>{p.name}</div>
            <div style={{ color: "var(--muted)" }}>{p.variant}</div>
            <div className="obk-num">Rs {p.price}</div>
            {confirmId === p.id ? (
              <div style={{ display: "flex", gap: 6 }}>
                <Check
                  size={15}
                  color="var(--green)"
                  style={{ cursor: "pointer" }}
                  onClick={() => deleteProduct(p.id)}
                />
                <X
                  size={15}
                  color="var(--muted)"
                  style={{ cursor: "pointer" }}
                  onClick={() => setConfirmId(null)}
                />
              </div>
            ) : (
              <Trash2
                size={14}
                color="var(--red)"
                style={{ cursor: "pointer" }}
                onClick={() => setConfirmId(p.id)}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ================= Bills =================
function BillsScreen({ orders, setPreviewOrder }) {
  return (
    <div>
      <h1 style={{ fontFamily: "Space Grotesk", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Bills</h1>
      <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 20 }}>
        Each order becomes one A5/2 bill — 4 to 6 print per legal page.
      </p>
      {orders.length === 0 && (
        <EmptyState text="No bills yet. Save an order from New Order to see it here." />
      )}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 14 }}>
        {orders.map((o) => (
          <div
            key={o.id}
            onClick={() => setPreviewOrder(o)}
            className="obk-btn"
            style={{
              background: "var(--paper-raised)",
              border: "1px solid var(--line)",
              borderRadius: 10,
              padding: 14,
              cursor: "pointer",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
              <span className="obk-num" style={{ fontWeight: 700, color: "var(--amber-deep)" }}>
                #{o.invoiceNo}
              </span>
              <span style={{ fontSize: 11.5, color: "var(--muted)" }}>{o.date}</span>
            </div>
            <div style={{ fontWeight: 600, marginBottom: 4 }}>{o.shopName}</div>
            <div style={{ fontSize: 12.5, color: "var(--muted)", marginBottom: 8 }}>
              {o.lines.length} item{o.lines.length !== 1 ? "s" : ""}
            </div>
            <div className="obk-num" style={{ fontWeight: 700, fontSize: 16 }}>
              Rs {o.total.toLocaleString()}
            </div>
          </div>
        ))}
      </div>
      {orders.length > 0 && (
        <div style={{ marginTop: 20, display: "flex", alignItems: "center", gap: 8, color: "var(--muted)", fontSize: 13 }}>
          <Printer size={14} /> Tap a bill to preview the printable A5 layout.
        </div>
      )}
    </div>
  );
}

function InvoicePreviewModal({ order, onClose }) {
  return (
    <ModalShell onClose={onClose} title={`Invoice #${order.invoiceNo}`} width={420}>
      {/* legal-page context strip */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 14,
          padding: 8,
          background: "#F1EEE3",
          borderRadius: 8,
          alignItems: "center",
        }}
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 26,
              borderRadius: 3,
              background: i === 0 ? "var(--amber)" : "#E1DBC9",
              border: i === 0 ? "1.5px solid var(--amber-deep)" : "1px dashed var(--line)",
            }}
          />
        ))}
        <span style={{ fontSize: 11, color: "var(--muted)", marginLeft: 6, whiteSpace: "nowrap" }}>
          1 of 4 per legal page
        </span>
      </div>

      {/* A5/2 bill */}
      <div
        style={{
          border: "1.5px solid var(--ink)",
          borderRadius: 6,
          padding: 16,
          background: "#fff",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", borderBottom: "1px dashed var(--line)", paddingBottom: 10, marginBottom: 10 }}>
          <div>
            <div style={{ width: 34, height: 34, borderRadius: 6, background: "var(--ink)", color: "#EDE9DD", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Space Grotesk", fontWeight: 700, fontSize: 14, marginBottom: 6 }}>
              OB
            </div>
            <div style={{ fontWeight: 700, fontSize: 14, fontFamily: "Space Grotesk" }}>Your Company Name</div>
            <div style={{ fontSize: 10.5, color: "var(--muted)" }}>Wholesale distribution</div>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={{ fontSize: 10, color: "var(--muted)" }}>INVOICE</div>
            <div className="obk-num" style={{ fontWeight: 700, fontSize: 15 }}>#{order.invoiceNo}</div>
            <div style={{ fontSize: 10.5, color: "var(--muted)" }}>{order.date}</div>
          </div>
        </div>
        <div style={{ fontSize: 12, marginBottom: 8 }}>
          <span style={{ color: "var(--muted)" }}>Bill to: </span>
          <strong>{order.shopName}</strong>
        </div>
        <div style={{ fontSize: 11.5 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr .5fr .6fr .7fr", color: "var(--muted)", paddingBottom: 4, borderBottom: "1px solid var(--line)" }}>
            <div>Item</div><div>Qty</div><div>Price</div><div style={{ textAlign: "right" }}>Total</div>
          </div>
          {order.lines.map((l) => (
            <div key={l.lineId} className="obk-num" style={{ display: "grid", gridTemplateColumns: "1.6fr .5fr .6fr .7fr", padding: "3px 0" }}>
              <div style={{ fontFamily: "Inter" }}>{l.name} {l.variant !== "-" ? l.variant : ""}</div>
              <div>{l.qty}</div>
              <div>{l.price}</div>
              <div style={{ textAlign: "right" }}>{l.qty * l.price}</div>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px dashed var(--line)", marginTop: 8, paddingTop: 8, display: "flex", justifyContent: "space-between" }}>
          <span style={{ fontWeight: 600, fontSize: 12.5 }}>Grand total</span>
          <span className="obk-num" style={{ fontWeight: 700, fontSize: 15 }}>Rs {order.total.toLocaleString()}</span>
        </div>
      </div>

      <button
        className="obk-btn"
        style={{
          marginTop: 14,
          width: "100%",
          background: "var(--ink)",
          color: "#EDE9DD",
          border: "none",
          borderRadius: 8,
          padding: "11px 0",
          fontWeight: 600,
          fontSize: 13.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
        }}
      >
        <FileText size={14} /> Export as PDF (this is where the Flutter app generates the print file)
      </button>
    </ModalShell>
  );
}

// ================= Load Sheet =================
function LoadSheetScreen({ orders, rows, selectedForLoad, setSelectedForLoad }) {
  function toggle(id) {
    setSelectedForLoad((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }
  const totalQty = rows.reduce((s, r) => s + r.qty, 0);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 24 }}>
      <div>
        <h1 style={{ fontFamily: "Space Grotesk", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>Load Sheet</h1>
        <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 14 }}>
          Select orders to include. Leave empty to include all.
        </p>
        <div style={{ background: "var(--paper-raised)", border: "1px solid var(--line)", borderRadius: 10, maxHeight: 380, overflowY: "auto" }}>
          {orders.length === 0 && <div style={{ padding: 14, fontSize: 13, color: "var(--muted)" }}>No orders saved yet.</div>}
          {orders.map((o) => {
            const checked = selectedForLoad.includes(o.id);
            return (
              <div
                key={o.id}
                onClick={() => toggle(o.id)}
                className="obk-row"
                style={{ display: "flex", gap: 8, alignItems: "center", padding: "9px 12px", borderBottom: "1px solid var(--line)", cursor: "pointer", fontSize: 13 }}
              >
                <div style={{
                  width: 15, height: 15, borderRadius: 4, border: "1.5px solid " + (checked ? "var(--green)" : "var(--line)"),
                  background: checked ? "var(--green)" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0
                }}>
                  {checked && <Check size={10} color="#fff" />}
                </div>
                <div>
                  <div className="obk-num" style={{ fontWeight: 600 }}>#{o.invoiceNo}</div>
                  <div style={{ color: "var(--muted)", fontSize: 11.5 }}>{o.shopName}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
          <div style={{ fontWeight: 600, fontSize: 15 }}>Consolidated stock to load</div>
          <div className="obk-num" style={{ fontSize: 13, color: "var(--muted)" }}>Total units: <strong style={{ color: "var(--ink)" }}>{totalQty}</strong></div>
        </div>
        <div style={{ background: "var(--paper-raised)", border: "1px solid var(--line)", borderRadius: 12, overflow: "hidden" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1.6fr .8fr .8fr", padding: "10px 16px", fontSize: 11.5, color: "var(--muted)", textTransform: "uppercase", letterSpacing: 0.4, borderBottom: "1px solid var(--line)" }}>
            <div>Product</div><div>Size/Variant</div><div style={{ textAlign: "right" }}>Total qty</div>
          </div>
          {rows.length === 0 && <div style={{ padding: 16, fontSize: 13, color: "var(--muted)" }}>Nothing to load yet.</div>}
          {rows.map((r) => (
            <div key={r.name + r.variant} className="obk-row" style={{ display: "grid", gridTemplateColumns: "1.6fr .8fr .8fr", padding: "10px 16px", borderBottom: "1px solid var(--line)", fontSize: 14 }}>
              <div>{r.name}</div>
              <div style={{ color: "var(--muted)" }}>{r.variant}</div>
              <div className="obk-num" style={{ textAlign: "right", fontWeight: 600 }}>{r.qty}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ================= shared bits =================
function ModalShell({ children, onClose, title, width = 400 }) {
  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(30,42,56,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 50 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "var(--paper)", borderRadius: 14, padding: 20, width, maxHeight: "86vh", overflowY: "auto", boxShadow: "0 20px 60px rgba(0,0,0,.25)" }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
          <div style={{ fontWeight: 700, fontFamily: "Space Grotesk", fontSize: 16 }}>{title}</div>
          <X size={18} style={{ cursor: "pointer" }} onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

function EmptyState({ text }) {
  return (
    <div style={{ border: "1px dashed var(--line)", borderRadius: 12, padding: 30, textAlign: "center", color: "var(--muted)", fontSize: 13.5, marginBottom: 16 }}>
      {text}
    </div>
  );
}

const labelStyle = { fontSize: 12, color: "#8A8578", fontWeight: 600, display: "block", marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 };
const inputStyle = { width: "100%", padding: "11px 12px", borderRadius: 8, border: "1px solid #DCD6C8", fontSize: 14, background: "#fff", outline: "none", boxSizing: "border-box" };
const miniInput = { width: "100%", padding: "6px 8px", borderRadius: 6, border: "1px solid #DCD6C8", fontSize: 13.5, background: "#fff", outline: "none", boxSizing: "border-box" };

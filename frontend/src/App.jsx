import { useEffect, useMemo, useRef, useState } from "react";

const API = "http://localhost:5000/api/products";
const DEFAULT_THRESHOLD = 10;

const inr = (n) => "₹" + Number(n).toLocaleString("en-IN", { maximumFractionDigits: 2 });
const thr = (p) => p.lowStockThreshold ?? DEFAULT_THRESHOLD;
const statusOf = (p) => (p.quantity <= 0 ? "out" : p.quantity < thr(p) ? "low" : "ok");

async function api(url, opts) {
  const res = await fetch(url, { headers: { "Content-Type": "application/json" }, ...opts });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || "Request failed (" + res.status + ")");
  return data;
}

function ProductForm({ product, categories, onSave, onClose }) {
  const ref = useRef(null);
  const [f, setF] = useState({
    name: product?.name ?? "",
    price: product?.price ?? "",
    quantity: product?.quantity ?? 0,
    category: product?.category ?? "",
    description: product?.description ?? "",
    lowStockThreshold: product ? thr(product) : DEFAULT_THRESHOLD,
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => { ref.current.showModal(); }, []);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        name: f.name.trim(),
        price: Number(f.price),
        quantity: Number(f.quantity),
        category: f.category.trim(),
        description: f.description.trim(),
        lowStockThreshold: Number(f.lowStockThreshold),
      });
    } catch (e2) {
      setErr(e2.message);
      setSaving(false);
    }
  }

  return (
    <dialog ref={ref} onClose={onClose}>
      <form onSubmit={submit}>
        <h2>{product ? "Edit product" : "Add product"}</h2>
        <label>Name<input value={f.name} onChange={set("name")} required /></label>
        <div className="row">
          <label>Price (₹)<input type="number" min="0" step="0.01" value={f.price} onChange={set("price")} required /></label>
          <label>Quantity<input type="number" min="0" step="1" value={f.quantity} onChange={set("quantity")} required /></label>
        </div>
        <div className="row">
          <label>Category<input list="catList" value={f.category} onChange={set("category")} required /></label>
          <label>Low stock alert at<input type="number" min="0" step="1" value={f.lowStockThreshold} onChange={set("lowStockThreshold")} /></label>
        </div>
        <datalist id="catList">{categories.map((c) => <option key={c} value={c} />)}</datalist>
        <label>Description<textarea rows="2" value={f.description} onChange={set("description")} /></label>
        <p className="err" role="alert">{err}</p>
        <div className="foot">
          <button type="button" className="btn" onClick={() => ref.current.close()}>Cancel</button>
          <button type="submit" className="btn primary" disabled={saving}>Save product</button>
        </div>
      </form>
    </dialog>
  );
}

function DeleteDialog({ product, onConfirm, onClose }) {
  const ref = useRef(null);
  useEffect(() => { ref.current.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={onClose}>
      <form method="dialog">
        <h2>Delete this product?</h2>
        <p style={{ marginTop: 0, color: "var(--muted)" }}>“{product.name}” will be removed permanently.</p>
        <div className="foot">
          <button type="button" className="btn" onClick={() => ref.current.close()}>Keep it</button>
          <button type="button" className="btn danger" onClick={onConfirm}>Delete product</button>
        </div>
      </form>
    </dialog>
  );
}

export default function App() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [cat, setCat] = useState("All");
  const [lowOnly, setLowOnly] = useState(false);
  const [editing, setEditing] = useState(undefined); // undefined = closed, null = new, object = edit
  const [deleting, setDeleting] = useState(null);
  const [toast, setToast] = useState("");

  async function load() {
    try {
      setProducts(await api(API));
      setError(false);
    } catch {
      setError(true);
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const categories = useMemo(() => [...new Set(products.map((p) => p.category).filter(Boolean))], [products]);
  const activeCat = cat === "All" || categories.includes(cat) ? cat : "All";

  const stats = useMemo(() => ({
    count: products.length,
    value: products.reduce((s, p) => s + p.price * p.quantity, 0),
    low: products.filter((p) => statusOf(p) === "low").length,
    out: products.filter((p) => statusOf(p) === "out").length,
  }), [products]);

  const list = products.filter((p) => {
    const q = query.trim().toLowerCase();
    return (
      (activeCat === "All" || p.category === activeCat) &&
      (!lowOnly || statusOf(p) !== "ok") &&
      (!q || (p.name + " " + (p.description || "")).toLowerCase().includes(q))
    );
  });

  async function save(body) {
    const isEdit = editing && editing._id;
    await api(isEdit ? `${API}/${editing._id}` : API, { method: isEdit ? "PUT" : "POST", body: JSON.stringify(body) });
    setEditing(undefined);
    setToast(isEdit ? "Product updated" : "Product added");
    load();
  }

  async function remove() {
    try {
      await api(`${API}/${deleting._id}`, { method: "DELETE" });
      setToast("Product deleted");
      load();
    } catch (e) {
      setToast(e.message);
    }
    setDeleting(null);
  }

  return (
    <div className="wrap">
      <header>
        <div>
          <h1>StockEase</h1>
          <p>Track what you have, and what's running out.</p>
        </div>
        <button className="btn primary" onClick={() => setEditing(null)}>Add product</button>
      </header>

      <section className="stats" aria-label="Summary">
        <div className="stat"><span>Products</span><b>{stats.count}</b></div>
        <div className="stat"><span>Stock value</span><b>{inr(stats.value)}</b></div>
        <div className="stat alert"><span>Low stock</span><b>{stats.low}</b></div>
        <div className="stat alert bad"><span>Out of stock</span><b>{stats.out}</b></div>
      </section>

      <div className="tools">
        <input type="search" placeholder="Search by name or description" aria-label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} />
        <button className="chip" aria-pressed={lowOnly} onClick={() => setLowOnly(!lowOnly)}>Needs restock</button>
      </div>
      <div className="chips" style={{ marginBottom: 14 }}>
        {["All", ...categories].map((c) => (
          <button key={c} className="chip" aria-pressed={c === activeCat} onClick={() => setCat(c)}>{c}</button>
        ))}
      </div>

      <div className="panel"><div className="scroll">
        <table>
          <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th></th></tr></thead>
          <tbody>
            {list.map((p) => {
              const s = statusOf(p);
              const pct = Math.min(100, Math.round((p.quantity / (thr(p) * 3 || 1)) * 100));
              return (
                <tr key={p._id} className={s}>
                  <td><div className="name">{p.name}</div><div className="desc">{p.description}</div></td>
                  <td><span className="tag">{p.category}</span></td>
                  <td className="num">{inr(p.price)}</td>
                  <td>
                    <div className="level">
                      <b className="num">{p.quantity}</b>
                      <div className="bar"><i style={{ width: pct + "%" }} /></div>
                      <span className="pill">{s === "out" ? "Out" : s === "low" ? "Low" : "In stock"}</span>
                    </div>
                  </td>
                  <td>
                    <div className="actions">
                      <button className="btn sm" onClick={() => setEditing(p)}>Edit</button>
                      <button className="btn sm" onClick={() => setDeleting(p)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {loading && <div className="state">Loading products…</div>}
        {!loading && error && (
          <div className="state"><h2>Can't reach the server</h2>Start the backend with <code>npm run dev</code> and check that it runs on <code>{API}</code>.</div>
        )}
        {!loading && !error && list.length === 0 && (
          <div className="state">
            {products.length
              ? <><h2>No matching products</h2>Try a different search or category.</>
              : <><h2>No products yet</h2>Click “Add product” to add your first item.</>}
          </div>
        )}
      </div></div>

      {editing !== undefined && (
        <ProductForm product={editing} categories={categories} onSave={save} onClose={() => setEditing(undefined)} />
      )}
      {deleting && <DeleteDialog product={deleting} onConfirm={remove} onClose={() => setDeleting(null)} />}
      <div id="toast" className={toast ? "show" : ""} role="status">{toast}</div>
    </div>
  );
}

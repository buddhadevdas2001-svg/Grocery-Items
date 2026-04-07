"use client";

import React, { useMemo, useState } from "react";

type GroceryItem = {
  id: string;
  name: string;
  price: number;
};

const currencyFormatter = new Intl.NumberFormat("India", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
});

const formatCurrency = (value: number) => currencyFormatter.format(value);

const createId = (): string => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}_${Math.random().toString(16).slice(2)}`;
};

const parsePrice = (raw: string): { ok: true; value: number } | { ok: false; error: string } => {
  const value = Number(raw);
  if (!Number.isFinite(value)) return { ok: false, error: "Price must be a number." };
  if (value < 0) return { ok: false, error: "Price must be 0 or more." };
  return { ok: true, value: Math.round(value * 100) / 100 };
};

const initialItems: GroceryItem[] = [
  { id: createId(), name: "Rice", price: 19 },
  { id: createId(), name: "Milk", price: 35 },
  { id: createId(), name: "Eggs", price: 60 },
  { id: createId(), name: "Bread", price: 25 },
];

export default function GroceryList() {
  const [items, setItems] = useState<GroceryItem[]>(initialItems);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [formError, setFormError] = useState("");

  const { itemCount, selectedCount, total } = useMemo(() => {
    let computedTotal = 0;
    for (const item of items) {
      if (selectedIds.has(item.id)) computedTotal += item.price;
    }
    return {
      itemCount: items.length,
      selectedCount: selectedIds.size,
      total: computedTotal,
    };
  }, [items, selectedIds]);

  const clearSelection = () => setSelectedIds(new Set());

  const toggleSelected = (id: string, nextChecked: boolean) => {
    setSelectedIds((previous) => {
      const next = new Set(previous);
      if (nextChecked) next.add(id);
      else next.delete(id);
      return next;
    });
  };

  const deleteItem = (id: string) => {
    setItems((previous) => previous.filter((i) => i.id !== id));
    setSelectedIds((previous) => {
      if (!previous.has(id)) return previous;
      const next = new Set(previous);
      next.delete(id);
      return next;
    });
  };

  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const trimmed = name.trim();
    if (!trimmed) {
      setFormError("Product name is required.");
      return;
    }

    const parsed = parsePrice(price);
    if (!parsed.ok) {
      setFormError(parsed.error);
      return;
    }

    setItems((previous) => [{ id: createId(), name: trimmed, price: parsed.value }, ...previous]);
    setName("");
    setPrice("");
  };

  return (
    <main className="container">
      <header className="header">
        <div className="brand">
          <div className="brand__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none">
              <path
                d="M7 9h14l-1.2 10.2a2 2 0 0 1-2 1.8H9.3a2 2 0 0 1-2-1.8L6 5H3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9 9l1.2-3a2 2 0 0 1 1.86-1.26h3.05A2 2 0 0 1 16.98 6l1.02 3"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M9.5 13.25h.01M13 13.25h.01M16.5 13.25h.01"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
            </svg>
          </div>
          <div className="brand__text">
            <h1>Grocery Items</h1>
            <p className="subtitle">
              Select multiple items to see the total. Add or delete items and the total updates
              automatically.
            </p>
          </div>
        </div>
      </header>

      <section className="card" aria-label="Summary">
        <div className="summary">
          <div className="summary__item">
            <div className="summary__label">Items</div>
            <div className="summary__value">{itemCount}</div>
          </div>
          <div className="summary__item">
            <div className="summary__label">Selected</div>
            <div className="summary__value">{selectedCount}</div>
          </div>
          <div className="summary__item">
            <div className="summary__label">Total</div>
            <div className="summary__value summary__value--total">{formatCurrency(total)}</div>
          </div>
        </div>
      </section>

      <section className="grid">
        <section className="card" aria-label="Grocery list">
          <div className="card__header">
            <h2 className="card__title">List</h2>
            <button
              className="btn btn--ghost"
              type="button"
              onClick={clearSelection}
              disabled={selectedCount === 0}
            >
              Clear selection
            </button>
          </div>

          <div className="tableWrap">
            <table className="table" aria-label="Grocery items table">
              <thead>
                <tr>
                  <th className="col--select">Select</th>
                  <th>Product</th>
                  <th className="col--price">Price</th>
                  <th className="col--actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="emptyCell">
                      <div className="empty">
                        <div className="empty__title">No items</div>
                        <div className="empty__text">Add a product to start building your list.</div>
                      </div>
                    </td>
                  </tr>
                ) : null}
                {items.map((item) => (
                  <tr
                    key={item.id}
                    className={selectedIds.has(item.id) ? "row row--selected" : "row"}
                  >
                    <td className="col--select">
                      <input
                        className="checkbox"
                        type="checkbox"
                        checked={selectedIds.has(item.id)}
                        onChange={(e) => toggleSelected(item.id, e.target.checked)}
                      />
                    </td>
                    <td>{item.name}</td>
                    <td className="col--price price">{formatCurrency(item.price)}</td>
                    <td className="col--actions">
                      <button className="btn btn--danger" type="button" onClick={() => deleteItem(item.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="hint">Tip: You can select multiple items using the checkboxes.</div>
        </section>

        <section className="card" aria-label="Add item">
          <div className="card__header">
            <h2 className="card__title">Add Item</h2>
          </div>

          <form className="form" autoComplete="off" noValidate onSubmit={onSubmit}>
            <label className="field">
              <span className="field__label">Product name</span>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Milk"
                required
              />
            </label>

            <label className="field">
              <span className="field__label">Price</span>
              <input
                className="input"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                type="number"
                inputMode="decimal"
                placeholder="e.g., 19"
                min="0"
                step="0.01"
                required
              />
            </label>

            <button className="btn" type="submit">
              Add to list
            </button>
            <div className="error" role="alert" aria-live="polite">
              {formError}
            </div>
          </form>
        </section>
      </section>

      <footer className="footer">
        <span className="muted">Tip: Total updates instantly.</span>
      </footer>
    </main>
  );
}

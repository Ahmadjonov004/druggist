import React, { useEffect, useMemo, useState } from "react";

type Medicine = {
  id: string;
  name: string;
  qty: number;
  pricePerUnit: number;
  paid: number; // how much paid for this medicine
};

type Sale = {
  id: string;
  medicineId?: string;
  qty: number;
  totalPrice: number;
  date: string; // ISO date string
};

type Pharmacy = {
  id: string;
  name: string;
  address?: string;
  phone?: string;
  debt: number;
  openedAt?: string;
  medicines?: Medicine[];
  sales?: Sale[];
};

const MOCK_PHARMACIES: Pharmacy[] = [
  {
    id: "1",
    name: "Tinchlik Dorixonasi",
    address: "Toshkent sh., Amir Temur ko'chasi 12",
    phone: "+998901234567",
    debt: 120000,
    openedAt: "2018-05-10",
    medicines: [
      { id: "m1", name: "Paracetamol", qty: 10, pricePerUnit: 5000, paid: 20000 },
      { id: "m2", name: "Amoksilin", qty: 5, pricePerUnit: 15000, paid: 0 },
    ],
    sales: [
      // some sales this month and previous month
      { id: "s1", medicineId: "m1", qty: 3, totalPrice: 3 * 5000, date: new Date().toISOString() },
      { id: "s2", medicineId: "m2", qty: 1, totalPrice: 1 * 15000, date: new Date(new Date().setDate(new Date().getDate() - 40)).toISOString() },
    ],
  },
  {
    id: "2",
    name: "Sog'liq Dorixonasi",
    address: "Toshkent sh., Mustaqillik ko'chasi 45",
    phone: "+998931112233",
    debt: 0,
    openedAt: "2020-11-02",
    medicines: [{ id: "m3", name: "Ibuprofen", qty: 8, pricePerUnit: 7000, paid: 56000 }],
    sales: [
      { id: "s3", medicineId: "m3", qty: 5, totalPrice: 5 * 7000, date: new Date().toISOString() },
    ],
  },
  {
    id: "3",
    name: "Maqsad Dorixonasi",
    address: "Samarqand sh., Registon 3",
    phone: "+998997776655",
    debt: 45000,
    openedAt: "2015-02-20",
    medicines: [
      { id: "m4", name: "Vitamin C", qty: 20, pricePerUnit: 2000, paid: 10000 },
      { id: "m5", name: "Metformin", qty: 2, pricePerUnit: 50000, paid: 0 },
    ],
    sales: [
      { id: "s4", medicineId: "m4", qty: 10, totalPrice: 10 * 2000, date: new Date().toISOString() },
      { id: "s5", medicineId: "m5", qty: 1, totalPrice: 1 * 50000, date: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString() },
    ],
  },
];

function formatCurrency(amount: number) {
  return amount.toLocaleString("uz-UZ", { style: "currency", currency: "UZS", maximumFractionDigits: 0 });
}

export default function Pharmacies() {
  const [items, setItems] = useState<Pharmacy[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // modal editing state
  const [selected, setSelected] = useState<Pharmacy | null>(null);
  const [editing, setEditing] = useState<Pharmacy | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const t = setTimeout(() => {
      try {
        setItems(MOCK_PHARMACIES);
      } catch (e) {
        setError("Ma'lumotlarni yuklashda xatolik.");
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(t);
  }, []);

  // close modal on Escape
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setSelected(null);
        setEditing(null);
      }
    }
    if (selected) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.address && p.address.toLowerCase().includes(q)) ||
        (p.phone && p.phone.toLowerCase().includes(q)) ||
        (p.medicines || []).some((m) => m.name.toLowerCase().includes(q)) ||
        (p.sales || []).some((s) => s.totalPrice.toString().includes(q))
    );
  }, [items, query]);

  // helpers per pharmacy
  function calcTotals(ph: Pharmacy) {
    const meds = ph.medicines || [];
    const totalValue = meds.reduce((s, m) => s + m.qty * m.pricePerUnit, 0);
    const paid = meds.reduce((s, m) => s + (m.paid || 0), 0);
    const remaining = totalValue - paid;
    return { totalValue, paid, remaining, medsCount: meds.length };
  }

  const totalDebtField = useMemo(() => items.reduce((s, p) => s + (p.debt || 0), 0), [items]);

  // total remaining computed from medicines (inventory value - paid)
  const totalRemainingFromMedicines = useMemo(
    () => items.reduce((acc, p) => acc + calcTotals(p).remaining, 0),
    [items]
  );

  // monthly sales across all pharmacies (this month)
  const monthlySales = useMemo(() => {
    const now = new Date();
    const thisMonth = now.getMonth();
    const thisYear = now.getFullYear();
    return items.reduce((sum, ph) => {
      const s = (ph.sales || []).reduce((ss, sale) => {
        const d = new Date(sale.date);
        if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) return ss + (sale.totalPrice || 0);
        return ss;
      }, 0);
      return sum + s;
    }, 0);
  }, [items]);

  function removePharmacy(id: string) {
    if (!confirm("Dorixonani o'chirishni xohlaysizmi?")) return;
    setItems((prev) => prev.filter((p) => p.id !== id));
    if (selected?.id === id) setSelected(null);
  }
  

  // open modal for viewing/editing
  function openPharmacy(ph: Pharmacy) {
    setSelected(ph);
    // create deep copy for editing
    setEditing(JSON.parse(JSON.stringify(ph)));
  }

  function updateEditingField<K extends keyof Pharmacy>(key: K, value: Pharmacy[K]) {
    if (!editing) return;
    setEditing({ ...editing, [key]: value });
  }

  function updateMedicineField(medId: string, field: keyof Medicine, value: string | number) {
    if (!editing) return;
    setEditing({
      ...editing,
      medicines: (editing.medicines || []).map((m) =>
        m.id === medId ? { ...m, [field]: typeof value === "string" && field === "name" ? value : Number(value) } : m
      ),
    });
  }

  function addMedicine() {
    if (!editing) return;
    const newMed: Medicine = {
      id: String(Date.now()) + Math.floor(Math.random() * 1000),
      name: "Yangi dori",
      qty: 1,
      pricePerUnit: 0,
      paid: 0,
    };
    setEditing({ ...editing, medicines: [...(editing.medicines || []), newMed] });
  }

  function removeMedicineFromEditing(medId: string) {
    if (!editing) return;
    setEditing({ ...editing, medicines: (editing.medicines || []).filter((m) => m.id !== medId) });
  }

  // sales editing helpers (allow adding manual sale in modal when editing)
  function addSaleToEditing() {
    if (!editing) return;
    const newSale: Sale = {
      id: String(Date.now()) + Math.floor(Math.random() * 1000),
      medicineId: undefined,
      qty: 1,
      totalPrice: 0,
      date: new Date().toISOString(),
    };
    setEditing({ ...editing, sales: [...(editing.sales || []), newSale] });
  }

  function updateSaleField(saleId: string, field: keyof Sale, value: string | number) {
    if (!editing) return;
    setEditing({
      ...editing,
      sales: (editing.sales || []).map((s) => (s.id === saleId ? { ...s, [field]: typeof value === "string" && field === "date" ? value : Number(value) } : s)),
    });
  }

  function removeSaleFromEditing(saleId: string) {
    if (!editing) return;
    setEditing({ ...editing, sales: (editing.sales || []).filter((s) => s.id !== saleId) });
  }

  function saveEditing() {
    if (!editing) return;
    setItems((prev) => prev.map((p) => (p.id === editing.id ? editing : p)));
    setSelected(editing);
    setEditing(null);
  }

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
        <div>
          <h2 className="text-lg font-semibold">Dorixonalar</h2>
          <p className="text-sm text-gray-500">Dorixonalarning ma’lumotlari, dorilari, narxlari va to'lovlari.</p>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Qidirish: nom, manzil, telefon yoki dori nomi..."
            className="border rounded-md px-3 py-2 text-sm w-full sm:w-64"
          />
          <div className="flex gap-2">
            <button
              onClick={() => {
                const newItem: Pharmacy = {
                  id: String(Date.now()),
                  name: "Yangi Dorixona",
                  address: "Manzil yo'q",
                  phone: "",
                  debt: 0,
                  openedAt: new Date().toISOString().slice(0, 10),
                  medicines: [],
                  sales: [],
                };
                setItems((s) => [newItem, ...s]);
              }}
              className="bg-blue-600 text-white px-3 py-2 rounded-md text-sm"
            >
              Yangi qo'shish
            </button>
          </div>
        </div>
      </div>

      {/* summary cards responsive */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
        <div className="p-3 bg-gray-50 rounded shadow-sm">
          <div className="text-xs text-gray-500">Jami dorixonalar</div>
          <div className="text-lg font-semibold">{items.length}</div>
        </div>
        <div className="p-3 bg-gray-50 rounded shadow-sm">
          <div className="text-xs text-gray-500">Bu oy sotuvlar</div>
          <div className="text-lg font-semibold">{formatCurrency(monthlySales)}</div>
        </div>
        <div className="p-3 bg-gray-50 rounded shadow-sm">
          <div className="text-xs text-gray-500">Jami qoldiq (dorilar bo'yicha)</div>
          <div className="text-lg font-semibold">{formatCurrency(totalRemainingFromMedicines)}</div>
        </div>
      </div>

      {loading ? (
        <div className="text-sm text-gray-600">Yuklanmoqda...</div>
      ) : error ? (
        <div className="text-sm text-red-600">{error}</div>
      ) : (
        <>
          <div className="mb-3 text-sm">
            Jami qarz (field): <strong>{formatCurrency(totalDebtField)}</strong> — Jami dorilarga qoldiq:{" "}
            <strong>{formatCurrency(totalRemainingFromMedicines)}</strong>
          </div>

          {filtered.length === 0 ? (
            <div className="text-sm text-gray-600">Dorixona topilmadi.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left border-b">
                    <th className="py-2">Nomi</th>
                    <th className="py-2">Manzil</th>
                    <th className="py-2">Telefon</th>
                    <th className="py-2">Dori soni</th>
                    <th className="py-2">Jami qiymat</th>
                    <th className="py-2">To'langan</th>
                    <th className="py-2">Qoldiq</th>
                    <th className="py-2">Harakat</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((p) => {
                    const totals = calcTotals(p);
                    return (
                      <tr
                        key={p.id}
                        className="border-b last:border-b-0 hover:bg-gray-50 cursor-pointer"
                        onClick={() => openPharmacy(p)}
                        title="Tahrirlash uchun bosing"
                      >
                        <td className="py-2">{p.name}</td>
                        <td className="py-2 text-gray-600">{p.address || "-"}</td>
                        <td className="py-2">{p.phone || "-"}</td>
                        <td className="py-2">{totals.medsCount}</td>
                        <td className="py-2">{formatCurrency(totals.totalValue)}</td>
                        <td className="py-2">{formatCurrency(totals.paid)}</td>
                        <td className="py-2">{formatCurrency(totals.remaining)}</td>
                        <td className="py-2">
                          <div className="flex gap-2">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                openPharmacy(p);
                              }}
                              className="text-xs px-2 py-1 bg-gray-200 rounded"
                              title="Ko'rish / Tahrirlash"
                            >
                              Ko'rish
                            </button>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                removePharmacy(p.id);
                              }}
                              className="text-xs px-2 py-1 bg-red-600 text-white rounded"
                              title="O'chirish"
                            >
                              O'chirish
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}

      {/* Modal */}
      {selected && (
        <div
          className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          onClick={() => {
            setSelected(null);
            setEditing(null);
          }}
        >
          <div
            className="bg-white rounded-lg shadow-lg w-full max-w-3xl p-5"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pharmacy-modal-title"
          >
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-3 gap-3">
              <h3 id="pharmacy-modal-title" className="text-lg font-semibold">
                {editing ? editing.name : selected.name}
              </h3>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setSelected(null);
                    setEditing(null);
                  }}
                  className="text-gray-500 hover:text-gray-700"
                  aria-label="Yopish"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Basic info editable */}
            {editing && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4 text-sm">
                <input
                  className="border px-2 py-1 rounded"
                  value={editing.name}
                  onChange={(e) => updateEditingField("name", e.target.value)}
                />
                <input
                  className="border px-2 py-1 rounded"
                  value={editing.address || ""}
                  onChange={(e) => updateEditingField("address", e.target.value)}
                />
                <input
                  className="border px-2 py-1 rounded"
                  value={editing.phone || ""}
                  onChange={(e) => updateEditingField("phone", e.target.value)}
                />
              </div>
            )}

            {/* Medicines list */}
            <div className="text-sm text-gray-700">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-2 gap-2">
                <strong>Dori ro'yxati</strong>
                <div className="flex gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      addMedicine();
                    }}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm"
                  >
                    Dori qo'shish
                  </button>
                  <button
                    onClick={() => {
                      if (editing) {
                        setSelected(editing);
                        setEditing(null);
                      } else {
                        setSelected(selected);
                      }
                    }}
                    className="px-3 py-1 bg-gray-200 rounded text-sm"
                  >
                    Qayta hisoblash
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="py-2">Dori nomi</th>
                      <th className="py-2">Miqdori</th>
                      <th className="py-2">Birlik narxi</th>
                      <th className="py-2">Jami</th>
                      <th className="py-2">To'langan</th>
                      <th className="py-2">Harakat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(editing ? editing.medicines || [] : selected.medicines || []).map((m) => {
                      const total = m.qty * m.pricePerUnit;
                      return (
                        <tr key={m.id} className="border-b last:border-b-0">
                          <td className="py-2">
                            {editing ? (
                              <input
                                className="border px-2 py-1 rounded w-full"
                                value={m.name}
                                onChange={(e) => updateMedicineField(m.id, "name", e.target.value)}
                              />
                            ) : (
                              m.name
                            )}
                          </td>
                          <td className="py-2">
                            {editing ? (
                              <input
                                type="number"
                                className="border px-2 py-1 rounded w-24"
                                value={String(m.qty)}
                                onChange={(e) => updateMedicineField(m.id, "qty", Number(e.target.value || 0))}
                              />
                            ) : (
                              m.qty
                            )}
                          </td>
                          <td className="py-2">
                            {editing ? (
                              <input
                                type="number"
                                className="border px-2 py-1 rounded w-32"
                                value={String(m.pricePerUnit)}
                                onChange={(e) =>
                                  updateMedicineField(m.id, "pricePerUnit", Number(e.target.value || 0))
                                }
                              />
                            ) : (
                              formatCurrency(m.pricePerUnit)
                            )}
                          </td>
                          <td className="py-2">{formatCurrency(total)}</td>
                          <td className="py-2">
                            {editing ? (
                              <input
                                type="number"
                                className="border px-2 py-1 rounded w-32"
                                value={String(m.paid)}
                                onChange={(e) => updateMedicineField(m.id, "paid", Number(e.target.value || 0))}
                              />
                            ) : (
                              formatCurrency(m.paid)
                            )}
                          </td>
                          <td className="py-2">
                            {editing ? (
                              <button
                                onClick={() => removeMedicineFromEditing(m.id)}
                                className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                              >
                                O'chirish
                              </button>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* totals */}
              <div className="mt-3 text-sm">
                <div>
                  <strong>Jami qiymat:</strong>{" "}
                  {formatCurrency(
                    (editing ? editing.medicines || [] : selected.medicines || []).reduce(
                      (s, m) => s + m.qty * m.pricePerUnit,
                      0
                    )
                  )}
                </div>
                <div>
                  <strong>To'langan:</strong>{" "}
                  {formatCurrency(
                    (editing ? editing.medicines || [] : selected.medicines || []).reduce((s, m) => s + (m.paid || 0), 0)
                  )}
                </div>
                <div>
                  <strong>Qoldiq:</strong>{" "}
                  {formatCurrency(
                    (editing ? editing.medicines || [] : selected.medicines || []).reduce(
                      (s, m) => s + m.qty * m.pricePerUnit - m.paid,
                      0
                    )
                  )}
                </div>
              </div>
            </div>

            {/* Sales section (editable) */}
            <div className="mt-4 text-sm border-t pt-3">
              <div className="flex items-center justify-between mb-2">
                <strong>Sotuvlar</strong>
                <div className="flex gap-2">
                  {editing && (
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addSaleToEditing();
                      }}
                      className="px-3 py-1 bg-indigo-600 text-white rounded text-sm"
                    >
                      Sotuv qo'shish
                    </button>
                  )}
                  <div className="px-3 py-1 text-xs text-gray-500">Bu oy jami: {formatCurrency(monthlySales)}</div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="py-2">Sana</th>
                      <th className="py-2">Dori</th>
                      <th className="py-2">Miqdor</th>
                      <th className="py-2">Jami narx</th>
                      <th className="py-2">Harakat</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(editing ? editing.sales || [] : selected.sales || []).map((s) => (
                      <tr key={s.id} className="border-b last:border-b-0">
                        <td className="py-2">
                          {editing ? (
                            <input
                              type="date"
                              className="border px-2 py-1 rounded"
                              value={s.date ? s.date.slice(0, 10) : ""}
                              onChange={(e) => updateSaleField(s.id, "date", e.target.value)}
                            />
                          ) : (
                            (s.date || "").slice(0, 10)
                          )}
                        </td>
                        <td className="py-2">
                          {editing ? (
                            <input
                              className="border px-2 py-1 rounded w-full"
                              value={s.medicineId || ""}
                              onChange={(e) => updateSaleField(s.id, "medicineId", e.target.value)}
                              placeholder="medicineId yoki nom"
                            />
                          ) : (
                            s.medicineId || "-"
                          )}
                        </td>
                        <td className="py-2">
                          {editing ? (
                            <input
                              type="number"
                              className="border px-2 py-1 rounded w-24"
                              value={String(s.qty)}
                              onChange={(e) => updateSaleField(s.id, "qty", Number(e.target.value || 0))}
                            />
                          ) : (
                            s.qty
                          )}
                        </td>
                        <td className="py-2">
                          {editing ? (
                            <input
                              type="number"
                              className="border px-2 py-1 rounded w-32"
                              value={String(s.totalPrice)}
                              onChange={(e) => updateSaleField(s.id, "totalPrice", Number(e.target.value || 0))}
                            />
                          ) : (
                            formatCurrency(s.totalPrice)
                          )}
                        </td>
                        <td className="py-2">
                          {editing ? (
                            <button
                              onClick={() => removeSaleFromEditing(s.id)}
                              className="px-2 py-1 bg-red-600 text-white rounded text-xs"
                            >
                              O'chirish
                            </button>
                          ) : null}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* actions */}
            <div className="mt-4 flex justify-end gap-2">
              {editing ? (
                <>
                  <button
                    onClick={() => {
                      saveEditing();
                    }}
                    className="px-3 py-2 bg-green-600 text-white rounded text-sm"
                  >
                    Saqlash
                  </button>
                  <button
                    onClick={() => {
                      // cancel editing
                      setEditing(null);
                      setSelected(items.find((it) => it.id === selected.id) || null);
                    }}
                    className="px-3 py-2 bg-gray-200 rounded text-sm"
                  >
                    Bekor qilish
                  </button>
                </>
              ) : (
                <>
                  <button
                    onClick={() => {
                      // start editing copy
                      setEditing(JSON.parse(JSON.stringify(selected)));
                    }}
                    className="px-3 py-2 bg-blue-600 text-white rounded text-sm"
                  >
                    Tahrirlash
                  </button>
                  <button
                    onClick={() => {
                      setSelected(null);
                      setEditing(null);
                    }}
                    className="px-3 py-2 bg-gray-200 rounded text-sm"
                  >
                    Yopish
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
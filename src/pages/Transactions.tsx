import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../components/ui/Table";


interface Transaction {
  id: number;
  pharmacy: string;
  medicine: string;
  amount: number;
  price: number;
  type: "kirim" | "chiqim";
  date: string;
  note?: string;
}

export default function Transactions() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [form, setForm] = useState({
    pharmacy: "",
    medicine: "",
    amount: "",
    price: "",
    type: "kirim",
    note: "",
  });
  const [showForm, setShowForm] = useState(false);

  const totalKirim = transactions
    .filter((t) => t.type === "kirim")
    .reduce((sum, t) => sum + t.price * t.amount, 0);
  const totalChiqim = transactions
    .filter((t) => t.type === "chiqim")
    .reduce((sum, t) => sum + t.price * t.amount, 0);
  const balance = totalKirim - totalChiqim;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.pharmacy || !form.medicine || !form.amount || !form.price) return;

    const newTransaction: Transaction = {
      id: Date.now(),
      pharmacy: form.pharmacy,
      medicine: form.medicine,
      amount: Number(form.amount),
      price: Number(form.price),
      type: form.type as "kirim" | "chiqim",
      date: new Date().toLocaleDateString(),
      note: form.note,
    };

    setTransactions([newTransaction, ...transactions]);
    setForm({
      pharmacy: "",
      medicine: "",
      amount: "",
      price: "",
      type: "kirim",
      note: "",
    });
    setShowForm(false);
  };

  return (
    <div className="p-6 space-y-6">
      {/* Statistikalar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Umumiy Kirim</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-green-600 text-2xl font-semibold">
              {totalKirim.toLocaleString()} so'm
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Umumiy Chiqim</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600 text-2xl font-semibold">
              {totalChiqim.toLocaleString()} so'm
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Balans</CardTitle>
          </CardHeader>
          <CardContent>
            <p
              className={`text-2xl font-semibold ${
                balance >= 0 ? "text-blue-600" : "text-red-600"
              }`}
            >
              {balance.toLocaleString()} so'm
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Tugma */}
      <div className="flex justify-between items-center">
        <h1 className="text-xl font-semibold">Tranzaksiyalar</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
        >
          {showForm ? "Bekor qilish" : "➕ Yangi tranzaksiya"}
        </button>
      </div>

      {/* Forma */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 md:grid-cols-6 gap-4 bg-white border p-4 rounded-xl shadow-sm"
        >
          <input
            type="text"
            placeholder="Dorixona nomi"
            value={form.pharmacy}
            onChange={(e) => setForm({ ...form, pharmacy: e.target.value })}
            className="border p-2 rounded-md"
            required
          />
          <input
            type="text"
            placeholder="Dori nomi"
            value={form.medicine}
            onChange={(e) => setForm({ ...form, medicine: e.target.value })}
            className="border p-2 rounded-md"
            required
          />
          <input
            type="number"
            placeholder="Miqdori"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="border p-2 rounded-md"
            required
          />
          <input
            type="number"
            placeholder="Narxi (so'm)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            className="border p-2 rounded-md"
            required
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="border p-2 rounded-md"
          >
            <option value="kirim">Kirim</option>
            <option value="chiqim">Chiqim</option>
          </select>
          <input
            type="text"
            placeholder="Izoh (ixtiyoriy)"
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            className="border p-2 rounded-md"
          />
          <button
            type="submit"
            className="md:col-span-6 bg-green-600 hover:bg-green-700 text-white py-2 rounded-md"
          >
            Saqlash
          </button>
        </form>
      )}

      {/* Jadval */}
      <Card>
        <CardHeader>
          <CardTitle>Tranzaksiya ro‘yxati</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Dorixona</TableHead>
                <TableHead>Dori</TableHead>
                <TableHead>Miqdori</TableHead>
                <TableHead>Narxi</TableHead>
                <TableHead>Turi</TableHead>
                <TableHead>Sana</TableHead>
                <TableHead>Izoh</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center text-gray-500">
                    Hozircha hech qanday tranzaksiya yo‘q
                  </TableCell>
                </TableRow>
              ) : (
                transactions.map((t) => (
                  <TableRow key={t.id}>
                    <TableCell>{t.pharmacy}</TableCell>
                    <TableCell>{t.medicine}</TableCell>
                    <TableCell>{t.amount}</TableCell>
                    <TableCell>{t.price.toLocaleString()} so'm</TableCell>
                    <TableCell
                      className={
                        t.type === "kirim" ? "text-green-600" : "text-red-600"
                      }
                    >
                      {t.type.toUpperCase()}
                    </TableCell>
                    <TableCell>{t.date}</TableCell>
                    <TableCell>{t.note || "-"}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}

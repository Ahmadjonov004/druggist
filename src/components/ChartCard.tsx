import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function ChartCard({ data }: { data: any[] }) {
  return (
    <div className="bg-white p-5 rounded-2xl shadow-sm">
      <h3 className="font-semibold mb-4">Oylik kirim / chiqim</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="oy" />
          <YAxis />
          <Tooltip />
          <Line type="monotone" dataKey="kirim" stroke="#3b82f6" />
          <Line type="monotone" dataKey="chiqim" stroke="#ef4444" />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

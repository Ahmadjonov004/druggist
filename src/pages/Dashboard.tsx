import StatsCard from "../components/StatsCard";
import ChartCard from "../components/ChartCard";
import { FaPills, FaStore, FaTruck, FaUsers } from "react-icons/fa";
import { chartData, stats } from "../data/mockdata";

export default function Dashboard() {
  const icons = [<FaPills />, <FaTruck />, <FaStore />, <FaUsers />];

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((item, i) => (
          <StatsCard
            key={i}
            title={item.title}
            value={item.value}
            icon={icons[i]}
          />
        ))}
      </div>
      <ChartCard data={chartData} />
    </div>
  );
}

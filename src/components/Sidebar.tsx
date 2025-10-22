import { motion } from "framer-motion";
import { FaPills, FaChartLine, FaFileInvoice, FaStore, FaHome } from "react-icons/fa";

interface SidebarProps {
  setPage: (page: string) => void;
  currentPage: string;
}

const Sidebar = ({ setPage, currentPage }: SidebarProps) => {
  const items = [
    { id: "dashboard", label: "Bosh sahifa", icon: <FaHome /> },
    { id: "products", label: "Dorilar", icon: <FaPills /> },
    { id: "pharmacies", label: "Dorixonalar", icon: <FaStore /> },
    { id: "transactions", label: "Tranzaksiyalar", icon: <FaFileInvoice /> },
    { id: "reports", label: "Hisobotlar", icon: <FaChartLine /> },
  ];

  return (
    <motion.aside
      initial={{ x: -200 }}
      animate={{ x: 0 }}
      transition={{ duration: 0.4 }}
      className="w-64 bg-white shadow-md flex flex-col"
    >
      <div className="p-4 text-xl font-bold text-blue-600 border-b">
        🧪 PharmaSoft
      </div>
      <nav className="flex-1 p-4 space-y-2">
        {items.map((item) => (
          <button
            key={item.id}
            onClick={() => setPage(item.id)}
            className={`flex items-center gap-3 w-full p-3 rounded-lg text-left transition ${
              currentPage === item.id
                ? "bg-blue-600 text-white"
                : "hover:bg-blue-50 text-gray-700"
            }`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>
    </motion.aside>
  );
};

export default Sidebar;

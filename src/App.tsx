import { useState } from "react";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import Pharmacies from "./pages/Pharmacies";
import Transactions from "./pages/Transactions";
import Reports from "./pages/Reports";
import Sidebar from "./components/Sidebar";
import Header from "./components/Header";

export default function App() {
  const [page, setPage] = useState("dashboard");

  const renderPage = () => {
    switch (page) {
      case "dashboard":
        return <Dashboard />;
      case "products":
        return <Products />;
      case "pharmacies":
        return <Pharmacies />;
      case "transactions":
        return <Transactions />;
      case "reports":
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar setPage={setPage} currentPage={page} />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="flex-1 overflow-y-auto p-6 bg-gray-50">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

import { FaUserCircle } from "react-icons/fa";

export default function Header() {
  return (
    <header className="h-16 bg-white shadow flex items-center justify-between px-6">
      <h1 className="text-xl font-semibold">Farmatseft Panel</h1>
      <div className="flex items-center gap-3">
        <FaUserCircle className="text-3xl text-blue-600" />
        <span className="text-gray-800 font-medium">Admin</span>
      </div>
    </header>
  );
}

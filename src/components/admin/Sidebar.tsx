import Link from 'next/link';
import { LayoutDashboard, Ticket, Settings, MapPin, Layers, Users } from 'lucide-react';

export function Sidebar() {
  return (
    <div className="h-screen w-64 bg-gray-900 text-white flex flex-col fixed left-0 top-0">
      <div className="p-6">
        <h1 className="text-2xl font-bold">TicketBot 🤖</h1>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        <Link href="/admin/dashboard" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800 rounded-lg transition-colors">
          <LayoutDashboard size={20} />
          <span>Dashboard</span>
        </Link>
        <Link href="/admin/tickets" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800 rounded-lg transition-colors">
          <Ticket size={20} />
          <span>Tickets</span>
        </Link>
        <div className="pt-4 pb-2 px-4 text-xs text-gray-500 uppercase font-semibold">Masters</div>
        <Link href="/admin/masters/categories" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800 rounded-lg transition-colors">
          <Layers size={20} />
          <span>Categories</span>
        </Link>
        <Link href="/admin/masters/locations" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800 rounded-lg transition-colors">
          <MapPin size={20} />
          <span>Locations</span>
        </Link>
        <Link href="/admin/masters/agencies" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800 rounded-lg transition-colors">
          <Users size={20} />
          <span>Agencies</span>
        </Link>
        <Link href="/admin/settings" className="flex items-center gap-3 px-4 py-3 hover:bg-gray-800 rounded-lg transition-colors">
          <Settings size={20} />
          <span>Settings</span>
        </Link>
      </nav>
      <div className="p-4 border-t border-gray-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold">A</div>
          <div>
            <div className="text-sm font-medium">Admin User</div>
            <div className="text-xs text-gray-400">admin@example.com</div>
          </div>
        </div>
      </div>
    </div>
  );
}

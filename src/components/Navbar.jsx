import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCycles } from "../hooks/useCycles";
import { 
  Flame, 
  LogOut, 
  LayoutDashboard, 
  CalendarRange, 
  Users, 
  FileSpreadsheet, 
  Settings, 
  PlusCircle, 
  Coins 
} from "lucide-react";

export const Navbar = () => {
  const { user, logout } = useAuth();
  const { activeCycle } = useCycles();
  const navigate = useNavigate();
  const location = useLocation();
  const [dark, setDark] = useState(() => localStorage.getItem("theme") === "dark");

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  }, [dark]);

  const handleLogout = async () => {
    if (window.confirm("Are you sure you want to log out?")) {
      try {
        await logout();
        navigate("/login");
      } catch (err) {
        console.error("Logout failed:", err);
      }
    }
  };

  const navLinks = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Cycles", path: "/cycles", icon: CalendarRange },
    { name: "Families", path: "/families", icon: Users },
    { name: "Brick Entry", path: "/entry", icon: PlusCircle },
    { name: "Advances", path: "/advances", icon: Coins },
    { name: "Reports", path: "/reports", icon: FileSpreadsheet },
    { name: "Settings", path: "/settings", icon: Settings },
  ];

  return (
    <header className="sticky top-0 z-30 w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <Link to="/dashboard" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-orange-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-orange-500/20 group-hover:scale-105 transition-transform duration-200">
            <Flame className="w-6 h-6 fill-orange-200 animate-pulse" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-lg text-slate-800 dark:text-white leading-none">
              {user?.factoryName || "Brick Factory"}
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 font-semibold tracking-wider uppercase mt-0.5">
              Owner Panel
            </span>
          </div>
        </Link>

        {/* Active Cycle Status Pill (Desktop/Mobile) */}
        {activeCycle ? (
          <div className="flex items-center gap-2 px-3 py-1 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-900/50 rounded-full">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
            <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              Active: {activeCycle.name}
            </span>
          </div>
        ) : (
          <Link to="/cycles" className="flex items-center gap-1.5 px-3 py-1 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 rounded-full">
            <span className="w-2 h-2 bg-amber-500 rounded-full" />
            <span className="text-xs font-semibold text-amber-700 dark:text-amber-400">
              No Active Cycle
            </span>
          </Link>
        )}

        {/* Navigation Links - Desktop Only */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.name}
                to={link.path}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  isActive 
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/10" 
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Controls: Theme & Logout */}
        <div className="flex items-center gap-2">
          {/* Logout Icon */}
          <button
            onClick={handleLogout}
            className="w-10 h-10 rounded-xl flex items-center justify-center border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-red-500 transition-colors"
            title="Log out"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>

      </div>
    </header>
  );
};

export default Navbar;

import React from "react";
import { Link, useLocation } from "react-router-dom";
import { 
  LayoutDashboard, 
  Users, 
  Plus, 
  Coins, 
  FileSpreadsheet 
} from "lucide-react";

export const BottomNav = () => {
  const location = useLocation();

  const tabs = [
    { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
    { name: "Families", path: "/families", icon: Users },
    { name: "Entry", path: "/entry", icon: Plus, isAction: true },
    { name: "Advances", path: "/advances", icon: Coins },
    { name: "Reports", path: "/reports", icon: FileSpreadsheet },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 shadow-[0_-2px_12px_rgba(0,0,0,0.06)] md:hidden flex justify-around items-center h-16 pb-safe">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = location.pathname === tab.path;

        if (tab.isAction) {
          return (
            <Link
              key={tab.name}
              to={tab.path}
              className="relative -top-3 flex items-center justify-center w-14 h-14 bg-orange-500 rounded-full text-white shadow-lg shadow-orange-500/30 hover:scale-105 active:scale-95 transition-transform duration-150"
              title="Daily Entry"
            >
              <Icon className="w-8 h-8 stroke-[3]" />
            </Link>
          );
        }

        return (
          <Link
            key={tab.name}
            to={tab.path}
            className={`flex flex-col items-center justify-center flex-1 h-full py-1.5 transition-colors ${
              isActive 
                ? "text-orange-500 font-bold" 
                : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            <Icon className={`w-5.5 h-5.5 ${isActive ? "stroke-[2.5]" : "stroke-[2]"}`} />
            <span className="text-[10px] mt-0.5 tracking-wide">{tab.name}</span>
          </Link>
        );
      })}
    </div>
  );
};

export default BottomNav;

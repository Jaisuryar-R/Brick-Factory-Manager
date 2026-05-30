import React from "react";
import Navbar from "./Navbar";
import BottomNav from "./BottomNav";
import { useAuth } from "../hooks/useAuth";

export const Layout = ({ children }) => {
  const { user } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-850 dark:text-slate-100">
      {user && <Navbar />}
      
      <main className={`flex-1 flex flex-col w-full max-w-6xl mx-auto px-4 py-6 ${user ? "pb-24 md:pb-8" : "py-4"}`}>
        {children}
      </main>

      {user && <BottomNav />}
    </div>
  );
};

export default Layout;

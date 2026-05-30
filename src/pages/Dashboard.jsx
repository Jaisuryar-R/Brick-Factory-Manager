import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCycles } from "../hooks/useCycles";
import { useFamilies } from "../hooks/useFamilies";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useAdvances } from "../hooks/useAdvances";
import { 
  getFamilyStats, 
  getTopProducers 
} from "../utils/calculations";
import SummaryCard from "../components/SummaryCard";
import TopProducerBadge from "../components/TopProducerBadge";
import WhatsAppShare from "../components/WhatsAppShare";
import { 
  Layers, 
  Users, 
  TrendingUp, 
  Coins, 
  Calendar, 
  Flame, 
  ArrowRight, 
  Eye
} from "lucide-react";

export const Dashboard = () => {
  const { user } = useAuth();
  const { activeCycle } = useCycles();
  const { families, loading: loadingFam } = useFamilies();
  const { brickEntries, loading: loadingEnt } = useBrickEntries();
  const { advances, loading: loadingAdv } = useAdvances();

  const isDataLoading = loadingFam || loadingEnt || loadingAdv;

  // Compute all metrics when data changes
  const stats = useMemo(() => {
    if (!activeCycle || isDataLoading) return null;

    const cycleId = activeCycle.cycleId;
    const todayStr = new Date().toISOString().split("T")[0];

    // Filter brick entries and advances for active cycle
    const cycleEntries = brickEntries.filter(e => e.cycleId === cycleId);
    const cycleAdvances = advances.filter(a => a.cycleId === cycleId);

    // TODAY METRICS
    const todayEntries = cycleEntries.filter(e => e.date === todayStr);
    const todayBricks = todayEntries.reduce((sum, e) => sum + (Number(e.brickCount) || 0), 0);
    const todayEarned = todayEntries.reduce((sum, e) => sum + (Number(e.earned) || 0), 0);
    const familiesWorkedToday = new Set(todayEntries.map(e => e.familyId)).size;

    // CYCLE METRICS
    const totalBricks = cycleEntries.reduce((sum, e) => sum + (Number(e.brickCount) || 0), 0);
    const totalEarned = cycleEntries.reduce((sum, e) => sum + (Number(e.earned) || 0), 0);
    const totalAdvances = cycleAdvances.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
    const pendingBalance = totalEarned - totalAdvances;

    // TOP PRODUCERS
    const { todayTop, cycleTop } = getTopProducers(cycleId, brickEntries);

    // FAMILY STATISTICS ROWS
    const familyRows = families.map((family) => {
      const familyStats = getFamilyStats(family.familyId, cycleId, brickEntries, advances);
      const famTodayEntries = todayEntries.filter(e => e.familyId === family.familyId);
      const todayCount = famTodayEntries.reduce((sum, e) => sum + (Number(e.brickCount) || 0), 0);
      const todayCash = famTodayEntries.reduce((sum, e) => sum + (Number(e.earned) || 0), 0);

      return {
        family,
        todayBricks: todayCount,
        todayEarned: todayCash,
        ...familyStats
      };
    });

    return {
      todayBricks,
      todayEarned,
      familiesWorkedToday,
      totalBricks,
      totalEarned,
      totalAdvances,
      pendingBalance,
      todayTop,
      cycleTop,
      familyRows
    };
  }, [activeCycle, families, brickEntries, advances, isDataLoading]);

  if (isDataLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 font-bold text-slate-500 dark:text-slate-400">Loading data from database...</p>
      </div>
    );
  }

  // If there is no active cycle, show prompt to create one
  if (!activeCycle) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 max-w-md mx-auto my-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg">
        <div className="w-16 h-16 bg-orange-100 dark:bg-orange-950/20 rounded-2xl flex items-center justify-center text-orange-500 mb-6">
          <Calendar className="w-9 h-9" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-800 dark:text-white leading-tight">No Active Work Cycle</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 mb-6 px-4">
          All daily brick logs, salary computations, and worker advances are tracked within an active work cycle. Start one now to begin.
        </p>
        <Link
          to="/cycles"
          className="flex items-center justify-center gap-2 px-6 py-3.5 bg-orange-500 text-white rounded-2xl font-bold shadow-md shadow-orange-500/20 hover:bg-orange-600 transition-colors w-full min-h-[48px]"
        >
          Create Work Cycle
          <ArrowRight className="w-5 h-5" />
        </Link>
      </div>
    );
  }

  // Define status badge class
  const badgeClasses = {
    green: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-400 border-emerald-100 dark:border-emerald-900/50",
    yellow: "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400 border-amber-100 dark:border-amber-900/50",
    red: "bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-400 border-rose-100 dark:border-rose-900/50"
  };

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
        <div className="flex flex-col">
          <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight">
            Factory Dashboard
          </h2>
          <p className="text-sm font-semibold text-slate-500 dark:text-slate-400 mt-1">
            Running Cycle: <span className="text-orange-500 font-bold">{activeCycle.name}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            to="/entry"
            className="flex items-center justify-center gap-1.5 px-4 py-2.5 bg-orange-500 hover:bg-orange-650 text-white font-bold text-sm rounded-xl shadow-md shadow-orange-500/10 min-h-[44px]"
          >
            <Flame className="w-4 h-4 fill-white/10" />
            Daily Entry
          </Link>
        </div>
      </div>

      {/* TODAY SUMMARY */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
          Today's Operations Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <SummaryCard 
            title="Families Active Today" 
            value={stats?.familiesWorkedToday || 0} 
            icon={Users} 
            color="blue"
            description="Active teams logging bricks"
          />
          <SummaryCard 
            title="Bricks Made Today" 
            value={(stats?.todayBricks || 0).toLocaleString("en-IN")} 
            icon={Flame} 
            color="orange"
            description="Total count recorded today"
          />
          <SummaryCard 
            title="Total Earned Today" 
            value={`₹${(stats?.todayEarned || 0).toLocaleString("en-IN")}`} 
            icon={TrendingUp} 
            color="green"
            description="Gross earnings for today"
          />
        </div>
      </div>

      {/* CYCLE SUMMARY */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
          Active Cycle Summary
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <SummaryCard 
            title="Total Cycle Bricks" 
            value={(stats?.totalBricks || 0).toLocaleString("en-IN")} 
            icon={Layers} 
            color="orange"
            description="Total production in cycle"
          />
          <SummaryCard 
            title="Total Cycle Earnings" 
            value={`₹${(stats?.totalEarned || 0).toLocaleString("en-IN")}`} 
            icon={TrendingUp} 
            color="green"
            description="Total workers gross earnings"
          />
          <SummaryCard 
            title="Total Advances Given" 
            value={`₹${(stats?.totalAdvances || 0).toLocaleString("en-IN")}`} 
            icon={Coins} 
            color="blue"
            description="Advances + food + medical expenses"
          />
          <SummaryCard 
            title="Pending Payout Balance" 
            value={`₹${(stats?.pendingBalance || 0).toLocaleString("en-IN")}`} 
            icon={Coins} 
            color="red"
            description="Total due to be settled"
          />
        </div>
      </div>

      {/* TOP PRODUCERS BADGES */}
      {(stats?.todayTop || stats?.cycleTop) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {stats?.todayTop && (
            <TopProducerBadge 
              type="today" 
              name={stats.todayTop.familyName} 
              count={stats.todayTop.brickCount} 
            />
          )}
          {stats?.cycleTop && (
            <TopProducerBadge 
              type="cycle" 
              name={stats.cycleTop.familyName} 
              count={stats.cycleTop.brickCount} 
            />
          )}
        </div>
      )}

      {/* FAMILY LEDGER INDEX */}
      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
            Worker Family Summary
          </h3>
          <span className="text-xs font-bold text-slate-500 dark:text-slate-400">
            Total Families: {families.length}
          </span>
        </div>

        {families.length === 0 ? (
          <div className="p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <Users className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <p className="font-bold text-slate-500 dark:text-slate-400">No worker families found.</p>
            <Link to="/families" className="text-orange-500 font-bold hover:underline text-sm inline-block mt-2">
              Add worker family
            </Link>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase select-none">
                    <th className="py-4 px-5">Family Name</th>
                    <th className="py-4 px-4 text-center">Today Bricks</th>
                    <th className="py-4 px-4 text-center">Total Bricks</th>
                    <th className="py-4 px-4 text-right">Earned</th>
                    <th className="py-4 px-4 text-right">Advance Taken</th>
                    <th className="py-4 px-4 text-right">Balance Due</th>
                    <th className="py-4 px-4 text-center">Days Worked</th>
                    <th className="py-4 px-4 text-center">Status</th>
                    <th className="py-4 px-5 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                  {stats?.familyRows.map(({ family, todayBricks, todayEarned, totalBricks, totalEarned, totalAdvances, balanceDue, workingDays, status }) => (
                    <tr key={family.familyId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      {/* Name */}
                      <td className="py-4 px-5 font-bold text-slate-900 dark:text-white">
                        <Link to={`/family/${family.familyId}`} className="hover:text-orange-500 hover:underline">
                          {family.name}
                        </Link>
                      </td>
                      
                      {/* Today Bricks */}
                      <td className="py-4 px-4 text-center font-bold">
                        {todayBricks > 0 ? (
                          <span className="text-orange-500 font-extrabold">{todayBricks.toLocaleString("en-IN")}</span>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>
                      
                      {/* Total Bricks */}
                      <td className="py-4 px-4 text-center">{totalBricks.toLocaleString("en-IN")}</td>
                      
                      {/* Earned */}
                      <td className="py-4 px-4 text-right">₹{totalEarned.toLocaleString("en-IN")}</td>
                      
                      {/* Advance */}
                      <td className="py-4 px-4 text-right text-sky-600 dark:text-sky-400">₹{totalAdvances.toLocaleString("en-IN")}</td>
                      
                      {/* Balance Due */}
                      <td className="py-4 px-4 text-right text-orange-600 dark:text-orange-400 font-black">
                        ₹{balanceDue.toLocaleString("en-IN")}
                      </td>
                      
                      {/* Days Worked */}
                      <td className="py-4 px-4 text-center">{workingDays}</td>
                      
                      {/* Status Badge */}
                      <td className="py-4 px-4 text-center">
                        <span className={`px-2.5 py-0.5 border rounded-full text-[10px] font-extrabold uppercase ${badgeClasses[status]}`}>
                          {status === "green" ? "Settled" : status === "yellow" ? "Pending" : "High Due"}
                        </span>
                      </td>
                      
                      {/* Actions */}
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-center gap-2">
                          <Link
                            to={`/family/${family.familyId}`}
                            className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center justify-center transition-colors"
                            title="View passbook ledger"
                          >
                            <Eye className="w-4 h-4" />
                          </Link>
                          
                          {/* WhatsApp Share Button inline */}
                          <WhatsAppShare 
                            familyName={family.name}
                            todayBricks={todayBricks}
                            todayEarned={todayEarned}
                            totalBricks={totalBricks}
                            totalEarned={totalEarned}
                            totalAdvances={totalAdvances}
                            balanceDue={balanceDue}
                            workingDays={workingDays}
                            factoryName={user?.factoryName}
                            variant="icon-only"
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default Dashboard;

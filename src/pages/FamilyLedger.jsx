import { useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { useCycles } from "../hooks/useCycles";
import { useFamilies } from "../hooks/useFamilies";
import { useBrickEntries } from "../hooks/useBrickEntries";
import { useAdvances } from "../hooks/useAdvances";
import { getFamilyStats, getTopProducers } from "../utils/calculations";
import WhatsAppShare from "../components/WhatsAppShare";
import TopProducerBadge from "../components/TopProducerBadge";
import { 
  ArrowLeft, 
  BookOpen, 
  Phone, 
  MapPin, 
  Trophy
} from "lucide-react";

export const FamilyLedger = () => {
  const { id: familyId } = useParams();
  const { user } = useAuth();
  const { activeCycle } = useCycles();
  const { families, loading: loadingFam } = useFamilies();
  const { brickEntries, loading: loadingEnt } = useBrickEntries();
  const { advances, loading: loadingAdv } = useAdvances();

  const isDataLoading = loadingFam || loadingEnt || loadingAdv;

  const family = useMemo(() => {
    return families.find(f => f.familyId === familyId);
  }, [families, familyId]);

  // Compute family statistics for the active cycle
  const stats = useMemo(() => {
    if (!activeCycle || !familyId || isDataLoading) return null;
    return getFamilyStats(familyId, activeCycle.cycleId, brickEntries, advances);
  }, [familyId, activeCycle, brickEntries, advances, isDataLoading]);

  // Determine if this family is the top producer in the current cycle
  const isTopCycleProducer = useMemo(() => {
    if (!activeCycle || isDataLoading) return false;
    const { cycleTop } = getTopProducers(activeCycle.cycleId, brickEntries);
    return cycleTop && cycleTop.familyName === family?.name;
  }, [activeCycle, brickEntries, families, family, isDataLoading]);

  // Assemble chronological passbook ledger (merged brick entries & advances)
  const ledgerRows = useMemo(() => {
    if (!activeCycle || !familyId) return [];

    const cycleId = activeCycle.cycleId;

    // 1. Gather family entries in this cycle
    const familyEntries = brickEntries.filter(
      (e) => e.familyId === familyId && e.cycleId === cycleId
    );

    // 2. Gather family advances in this cycle
    const familyAdvances = advances.filter(
      (a) => a.familyId === familyId && a.cycleId === cycleId
    );

    // 3. Map to common row structure
    const rows = [];
    familyEntries.forEach((e) => {
      rows.push({
        id: e.entryId,
        date: e.date,
        bricks: Number(e.brickCount),
        rate: Number(e.rate),
        earned: Number(e.earned),
        advance: 0,
        expense: 0,
        notes: e.notes || "",
        type: "brick"
      });
    });

    familyAdvances.forEach((a) => {
      rows.push({
        id: a.advanceId,
        date: a.date,
        bricks: 0,
        rate: 0,
        earned: 0,
        advance: a.category === "advance" ? Number(a.amount) : 0,
        expense: a.category !== "advance" ? Number(a.amount) : 0,
        notes: `${a.category.toUpperCase()}: ${a.notes || ""}`,
        type: "advance"
      });
    });

    // 4. Sort ascending by date so we can compute running balance correctly
    rows.sort((a, b) => new Date(a.date) - new Date(b.date));

    // 5. Compute running balance
    let runningBalance = 0;
    const finalRows = rows.map((row) => {
      runningBalance += row.earned - row.advance - row.expense;
      return {
        ...row,
        balance: runningBalance
      };
    });

    // 6. Return descending order for display (newest first)
    return finalRows.reverse();
  }, [activeCycle, familyId, brickEntries, advances]);

  // Find today's specific brick counts for WhatsApp share
  const todayStats = useMemo(() => {
    const todayStr = new Date().toISOString().split("T")[0];
    const todayEntries = brickEntries.filter(
      (e) => e.familyId === familyId && e.date === todayStr && (activeCycle && e.cycleId === activeCycle.cycleId)
    );
    const bricks = todayEntries.reduce((sum, e) => sum + (Number(e.brickCount) || 0), 0);
    const earned = todayEntries.reduce((sum, e) => sum + (Number(e.earned) || 0), 0);
    return { bricks, earned };
  }, [familyId, brickEntries, activeCycle]);

  if (isDataLoading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-[300px]">
        <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 font-bold text-slate-500 dark:text-slate-400">Loading family passbook...</p>
      </div>
    );
  }

  if (!family) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 my-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg max-w-sm mx-auto">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">Family Not Found</h2>
        <p className="text-xs text-slate-500 mt-2">The requested worker family could not be loaded.</p>
        <Link to="/families" className="mt-4 text-orange-500 font-bold hover:underline">
          Back to Directory
        </Link>
      </div>
    );
  }

  if (!activeCycle) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 my-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg max-w-sm mx-auto">
        <h2 className="text-lg font-bold text-slate-800 dark:text-white">No Active Cycle</h2>
        <p className="text-xs text-slate-500 mt-2">Historical passbook ledgers can be accessed on the Reports page.</p>
        <Link to="/dashboard" className="mt-4 text-orange-500 font-bold hover:underline">
          Go to Dashboard
        </Link>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      
      {/* Header back link */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/dashboard"
          className="flex items-center gap-1 text-sm font-bold text-slate-500 hover:text-slate-850 dark:hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4 stroke-[2.5]" />
          Back to Dashboard
        </Link>

        {/* Share Section */}
        {stats && (
          <WhatsAppShare 
            familyName={family.name}
            todayBricks={todayStats.bricks}
            todayEarned={todayStats.earned}
            totalBricks={stats.totalBricks}
            totalEarned={stats.totalEarned}
            totalAdvances={stats.totalAdvances}
            balanceDue={stats.balanceDue}
            workingDays={stats.workingDays}
            factoryName={user?.factoryName}
          />
        )}
      </div>

      {/* Family profile header */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Profile Details */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 shadow-sm flex flex-col gap-4 md:col-span-2">
          <div className="flex justify-between items-start gap-2">
            <div className="flex flex-col">
              <h2 className="text-2xl font-black text-slate-800 dark:text-white tracking-tight flex items-center gap-2">
                <BookOpen className="w-6 h-6 text-orange-500" />
                {family.name}
              </h2>
              {family.phone && (
                <a 
                  href={`tel:${family.phone}`} 
                  className="text-xs font-bold text-slate-500 hover:text-orange-500 mt-1.5 flex items-center gap-1.5 w-fit"
                >
                  <Phone className="w-4 h-4 text-slate-400" />
                  {family.phone}
                </a>
              )}
              {family.address && (
                <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 mt-1.5 flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-slate-400" />
                  {family.address}
                </p>
              )}
            </div>
          </div>
          
          {family.notes && (
            <div className="text-xs font-medium text-slate-500 dark:text-slate-450 italic p-3 bg-slate-50 dark:bg-slate-850/30 border border-slate-100 dark:border-slate-800/80 rounded-2xl">
              <span className="font-bold text-[10px] uppercase text-slate-400 block mb-1">Crew Details</span>
              {family.notes}
            </div>
          )}
        </div>

        {/* Top Trophy badge or cycle stats card */}
        <div className="flex flex-col">
          {isTopCycleProducer ? (
            <TopProducerBadge 
              type="cycle" 
              name={family.name} 
              count={stats?.totalBricks || 0} 
            />
          ) : (
            <div className="bg-gradient-to-br from-orange-500 to-red-500 text-white rounded-3xl p-6 shadow-md flex flex-col justify-between h-full min-h-[140px]">
              <div className="flex justify-between items-start">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[10px] font-bold text-orange-100 uppercase tracking-wide">Active Cycle</span>
                  <span className="text-lg font-black">{activeCycle.name}</span>
                </div>
                <Trophy className="w-8 h-8 opacity-20" />
              </div>
              <div className="flex justify-between items-end mt-4">
                <div className="flex flex-col">
                  <span className="text-[9px] font-bold text-orange-100 uppercase">Payout Due</span>
                  <span className="text-2xl font-black">₹{stats?.balanceDue.toLocaleString("en-IN")}</span>
                </div>
                <span className="text-xs font-bold text-orange-100">
                  {stats?.workingDays} days worked
                </span>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Passbook Table */}
      <div className="flex flex-col gap-3">
        <h3 className="text-xs font-bold text-slate-400 dark:text-slate-500 tracking-wider uppercase">
          Passbook Ledger History
        </h3>

        {ledgerRows.length === 0 ? (
          <div className="p-12 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl">
            <p className="font-bold text-slate-500 dark:text-slate-400">No logs found in this cycle yet.</p>
            <p className="text-xs text-slate-450 dark:text-slate-500 mt-1">Record a daily brick log or cash advance to see logs here.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-500 font-bold text-xs uppercase select-none">
                    <th className="py-4 px-5">Date</th>
                    <th className="py-4 px-4 text-center">Bricks Made</th>
                    <th className="py-4 px-4 text-center">Rate</th>
                    <th className="py-4 px-4 text-right">Earned</th>
                    <th className="py-4 px-4 text-right text-sky-600">Advance</th>
                    <th className="py-4 px-4 text-right text-rose-500">Expenses</th>
                    <th className="py-4 px-4">Notes / Details</th>
                    <th className="py-4 px-5 text-right text-orange-500">Running Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-150 dark:divide-slate-800">
                  {ledgerRows.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-sm font-semibold text-slate-700 dark:text-slate-350">
                      
                      {/* Date */}
                      <td className="py-4 px-5">
                        {new Date(row.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                      </td>
                      
                      {/* Bricks */}
                      <td className="py-4 px-4 text-center font-bold">
                        {row.bricks > 0 ? row.bricks.toLocaleString("en-IN") : <span className="text-slate-300 dark:text-slate-800">-</span>}
                      </td>

                      {/* Rate */}
                      <td className="py-4 px-4 text-center font-medium">
                        {row.rate > 0 ? `₹${row.rate.toFixed(2)}` : <span className="text-slate-300 dark:text-slate-800">-</span>}
                      </td>

                      {/* Earned */}
                      <td className="py-4 px-4 text-right text-emerald-600 dark:text-emerald-450 font-bold">
                        {row.earned > 0 ? `₹${row.earned.toLocaleString("en-IN")}` : <span className="text-slate-300 dark:text-slate-850">-</span>}
                      </td>

                      {/* Advance */}
                      <td className="py-4 px-4 text-right text-sky-600 dark:text-sky-400 font-bold">
                        {row.advance > 0 ? `₹${row.advance.toLocaleString("en-IN")}` : <span className="text-slate-300 dark:text-slate-850">-</span>}
                      </td>

                      {/* Expense */}
                      <td className="py-4 px-4 text-right text-rose-500 dark:text-rose-400 font-bold">
                        {row.expense > 0 ? `₹${row.expense.toLocaleString("en-IN")}` : <span className="text-slate-300 dark:text-slate-850">-</span>}
                      </td>

                      {/* Notes */}
                      <td className="py-4 px-4 text-xs font-normal text-slate-500 dark:text-slate-400 truncate max-w-xs">
                        {row.notes || "-"}
                      </td>

                      {/* Running Balance */}
                      <td className="py-4 px-5 text-right font-black text-slate-900 dark:text-white">
                        ₹{row.balance.toLocaleString("en-IN")}
                      </td>

                    </tr>
                  ))}
                  
                  {/* Totals Summary Row */}
                  {stats && (
                    <tr className="bg-orange-500/5 dark:bg-orange-500/2 border-t border-slate-200 dark:border-slate-800 text-sm font-extrabold text-slate-850 dark:text-white select-none">
                      <td className="py-5 px-5 text-orange-500 font-black">TOTALS:</td>
                      <td className="py-5 px-4 text-center text-base">{stats.totalBricks.toLocaleString("en-IN")}</td>
                      <td className="py-5 px-4 text-center">-</td>
                      <td className="py-5 px-4 text-right text-emerald-600 dark:text-emerald-400 text-base">₹{stats.totalEarned.toLocaleString("en-IN")}</td>
                      <td className="py-5 px-4 text-right text-sky-600 dark:text-sky-400 text-base">₹{stats.totalDirectAdvances.toLocaleString("en-IN")}</td>
                      <td className="py-5 px-4 text-right text-rose-500 dark:text-rose-450 text-base">₹{stats.totalExpenses.toLocaleString("en-IN")}</td>
                      <td className="py-5 px-4 text-xs font-semibold text-slate-550 dark:text-slate-400">
                        {stats.workingDays} Active Working Days
                      </td>
                      <td className="py-5 px-5 text-right text-lg text-orange-500 font-black">
                        ₹{stats.balanceDue.toLocaleString("en-IN")}
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default FamilyLedger;

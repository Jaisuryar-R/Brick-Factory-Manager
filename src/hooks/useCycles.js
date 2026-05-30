import { useState, useEffect } from "react";
import { subscribeCycles, createCycle as dbCreateCycle, endCycle as dbEndCycle } from "../firebase/db";
import { useAuth } from "./useAuth";

export const useCycles = () => {
  const { user } = useAuth();
  const [cycles, setCycles] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setCycles([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeCycles(user.uid, (data) => {
      setCycles(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const startNewCycle = async (name, startDate) => {
    if (!user) throw new Error("User not logged in");
    
    // Auto-complete existing active cycles
    const activeCycle = cycles.find(c => c.status === "active");
    if (activeCycle) {
      await dbEndCycle(activeCycle.cycleId);
    }
    
    return await dbCreateCycle(user.uid, name, startDate);
  };

  const endCurrentCycle = async (cycleId) => {
    if (!user) throw new Error("User not logged in");
    return await dbEndCycle(cycleId);
  };

  const activeCycle = cycles.find(c => c.status === "active") || null;

  return { cycles, activeCycle, loading, startNewCycle, endCurrentCycle };
};
export default useCycles;

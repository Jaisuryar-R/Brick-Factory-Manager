import { useState, useEffect } from "react";
import { subscribeAdvances, addAdvance as dbAddAdvance, deleteAdvance as dbDeleteAdvance } from "../firebase/db";
import { useAuth } from "./useAuth";

export const useAdvances = () => {
  const { user } = useAuth();
  const [advances, setAdvances] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setAdvances([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeAdvances(user.uid, (data) => {
      setAdvances(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addAdvance = async (cycleId, familyId, familyName, date, amount, category, notes) => {
    if (!user) throw new Error("User not logged in");
    return await dbAddAdvance(user.uid, cycleId, familyId, familyName, date, amount, category, notes);
  };

  const deleteAdvance = async (advanceId) => {
    if (!user) throw new Error("User not logged in");
    return await dbDeleteAdvance(advanceId);
  };

  return { advances, loading, addAdvance, deleteAdvance };
};
export default useAdvances;

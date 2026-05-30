import { useState, useEffect } from "react";
import { subscribeFamilies, addFamily as dbAddFamily, updateFamily as dbUpdateFamily, deleteFamily as dbDeleteFamily } from "../firebase/db";
import { useAuth } from "./useAuth";

export const useFamilies = () => {
  const { user } = useAuth();
  const [families, setFamilies] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setFamilies([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsubscribe = subscribeFamilies(user.uid, (data) => {
      setFamilies(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const addFamily = async (name, phone, address, notes) => {
    if (!user) throw new Error("User not logged in");
    return await dbAddFamily(user.uid, name, phone, address, notes);
  };

  const updateFamily = async (familyId, name, phone, address, notes) => {
    if (!user) throw new Error("User not logged in");
    return await dbUpdateFamily(familyId, name, phone, address, notes);
  };

  const deleteFamily = async (familyId) => {
    if (!user) throw new Error("User not logged in");
    return await dbDeleteFamily(familyId);
  };

  return { families, loading, addFamily, updateFamily, deleteFamily };
};
export default useFamilies;

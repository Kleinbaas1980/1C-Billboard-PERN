"use client";
import { useEffect, useState } from "react";
import { getAssets } from "@/services/assets";
import { RequireAuth, useAuth } from "@/contexts/auth-context";
import Labels from "./labels";
export default function DemoLabels() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<any[]>([]),
    [error, setError] = useState("");
  useEffect(() => {
    if (user)
      getAssets()
        .then((a) => setAssets(a.filter((a: any) => a.demo)))
        .catch((e) => setError(e.message));
  }, [user]);
  return (
    <RequireAuth>
      <main className="demo-label-page">
        {error ? <p role="alert">{error}</p> : <Labels assets={assets} />}
      </main>
    </RequireAuth>
  );
}

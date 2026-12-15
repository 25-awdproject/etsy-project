
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function AuthGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isChecking, setIsChecking] = useState(true);

  useEffect(() => {
    const sessionStarted = sessionStorage.getItem("auth-session");

    if (!sessionStarted) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      sessionStorage.setItem("auth-session", "true");
    }

    const token = localStorage.getItem("token");

    if (!token) {
      router.replace("/login");
    } else {
      setIsAuthenticated(true);
    }

    setIsChecking(false);
  }, [router]);

  if (isChecking || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-950">
        <p className="text-orange-500">
          Checking authentication...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

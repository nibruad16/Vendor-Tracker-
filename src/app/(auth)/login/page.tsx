import { Suspense } from "react";
import LoginPage from "./LoginForm";

export default function Page() {
  return (
    <Suspense fallback={<div className="text-center text-sm text-muted">Loading...</div>}>
      <LoginPage />
    </Suspense>
  );
}

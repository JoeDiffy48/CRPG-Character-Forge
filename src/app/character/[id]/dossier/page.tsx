import { Suspense } from "react";
import DossierView from "@/components/DossierView";

export default function DossierPage() {
  return (
    <Suspense fallback={null}>
      <DossierView />
    </Suspense>
  );
}

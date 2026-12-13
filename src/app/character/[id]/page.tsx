import { Suspense } from "react";
import CharacterView from "@/components/CharacterView";

export default function CharacterPage() {
  return (
    <Suspense fallback={null}>
      <CharacterView />
    </Suspense>
  );
}

"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import CharacterEditor from "./CharacterEditor";
import { useCharacters } from "@/lib/storage";

export default function CharacterView() {
  const { id } = useParams<{ id: string }>();
  const characters = useCharacters();

  if (characters === null) return null;
  const character = characters.find((c) => c.id === id);
  if (!character)
    return (
      <p className="text-stone-400">
        Character not found.{" "}
        <Link href="/" className="text-amber-400 underline">Back to your characters</Link>
      </p>
    );
  return <CharacterEditor key={id} initial={character} />;
}

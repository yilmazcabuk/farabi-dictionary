"use client";
import { preload } from "react-dom";
import Dictionary from "../components/Dictionary";
import { load, loadEntry, loadExample } from "../infrastructure/dictionary";
import { usePreference } from "../infrastructure/preferences";
import { useRoute } from "../infrastructure/navigation";
export default function Client({ preview, initial = null }) {
  if (!initial)
    preload("/bosphorus.svg", { as: "image", fetchPriority: "high" });
  return (
    <Dictionary
      preview={preview}
      initial={initial}
      loadEntry={loadEntry}
      loadExample={loadExample}
      load={load}
      usePreference={usePreference}
      useRoute={useRoute}
    />
  );
}

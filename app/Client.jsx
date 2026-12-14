"use client";
import { preload } from "react-dom";
import Dictionary from "../components/Dictionary";
import { load } from "../infrastructure/dictionary";
import { usePreference } from "../infrastructure/preferences";
import { useRoute } from "../infrastructure/navigation";
export default function Client({ preview }) {
  preload("/bosphorus.svg", { as: "image", fetchPriority: "high" });
  return (
    <Dictionary
      preview={preview}
      load={load}
      usePreference={usePreference}
      useRoute={useRoute}
    />
  );
}

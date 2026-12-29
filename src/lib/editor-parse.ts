const TOKENS: Record<string, string> = {
  MONIKA: "monika",
  MONIKAN: "monika",
  MON: "monika",
  RITA: "rita",
  RITAB: "rita",
  ANNA: "anna",
  RAWAN: "rawan",
  HAIBARA: "haibara",
};

export function stripCopySuffix(name: string) {
  return name.replace(/\s+-\s+Copy\s+\d+$/i, "").trim();
}

export function parseEditorFromAdName(raw: string): { editorId: string | null; method: string; creativeKey: string | null } {
  const name = stripCopySuffix(raw);
  const pipe = name.split("|").map((p) => p.trim()).filter(Boolean);
  if (pipe.length >= 8) {
    const code = pipe[7].toUpperCase();
    return { editorId: TOKENS[code] ?? null, method: "pipe", creativeKey: pipe[0] ?? null };
  }
  if (name.includes("_")) {
    const parts = name.split("_").filter(Boolean);
    const editorToken = (parts[parts.length - 4] || "").toUpperCase();
    const batch = parts[1];
    const variation = parts[2];
    return {
      editorId: TOKENS[editorToken] ?? null,
      method: "underscore",
      creativeKey: batch && variation ? `${batch}-${variation}` : null,
    };
  }
  if (name.includes(" - ")) {
    const parts = name.split(" - ").map((p) => p.trim());
    const last = (parts[parts.length - 1] || "").toUpperCase();
    const batch = parts[0]?.match(/^\d+/)?.[0] ?? null;
    return { editorId: TOKENS[last] ?? null, method: "dash", creativeKey: batch };
  }
  const batch = name.match(/^(\d+)/)?.[1] ?? null;
  return { editorId: null, method: batch ? "batch" : "unmatched", creativeKey: batch };
}

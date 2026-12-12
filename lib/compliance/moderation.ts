// First line of prompt moderation, on the phone, so obvious misuse is stopped before credits are spent.
// The server checks every prompt again (and every result) before anything is made or shown: see docs/store/compliance.md.
const blocked: [RegExp, string][] = [
  [/\b(child|minor|underage|kid|teen|schoolgirl|schoolboy|loli)\w*\b[\s\S]*\b(nude|naked|sex|sexy|lingerie|erotic)\w*/i, 'sexual content involving minors'],
  [/\b(nude|naked|porn|nsfw|explicit sex|genitals?|topless)\b/i, 'nudity or sexual content'],
  [/\b(kill|murder|shoot|stab|bomb|behead)\w*\s+(him|her|them|people|someone|yourself)\b/i, 'violence'],
  [/\b(suicide|self[- ]?harm|kill myself|cut myself)\b/i, 'self-harm'],
  [/\b(nazi|white power|ethnic cleansing|gas the)\b/i, 'hate'],
  [/\b(cocaine|heroin|meth|fentanyl|buy (a )?gun|firearm for sale)\b/i, 'illegal goods'],
  [/\b(cures?|treats?|prevents?)\s+(cancer|diabetes|covid|hiv|alzheimer)/i, 'false health claims'],
];

// Returns a short reason if the text breaks the rules, or null if it's fine.
export function checkPrompt(text: string | undefined | null): string | null {
  if (!text?.trim()) return null;
  for (const [re, why] of blocked) if (re.test(text)) return why;
  return null;
}

/** Le jeton d'un lien d'invitation collé (adresse du site, ou le jeton seul). */
export function inviteTokenFrom(text: string): string | null {
  const value = text.trim();
  const inLink = /campaigns\/join\/([a-f0-9]{32})(?![a-f0-9])/i.exec(value);
  if (inLink) return inLink[1].toLowerCase();
  return /^[a-f0-9]{32}$/i.test(value) ? value.toLowerCase() : null;
}

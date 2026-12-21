import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseFriendCodeInput } from "./friend-code.ts";
import { parsePlayInvite } from "./play-invite.ts";
import { parseInviteInput } from "./tournament-invite.ts";
import { parseTradeInviteInput } from "./trade-invite.ts";
import { isAppBlobImageUrl } from "./blob-image-url.ts";
import { isSafeUrl } from "./safe-url.ts";

/** Ce qu'on scanne ou colle : chaque invitation mène au bon écran, ou nulle part. */
describe("invitation à un tournoi", () => {
  it("lit le lien du QR code et le code seul", () => {
    assert.equal(parseInviteInput("https://www.joutes.app/t/AB12CD34E/join"), "AB12CD34E");
    assert.equal(parseInviteInput(" ab12cd34e "), "AB12CD34E");
  });
  it("refuse un code trop court et une autre adresse", () => {
    assert.equal(parseInviteInput("AB12"), null);
    assert.equal(parseInviteInput("https://www.joutes.app/games"), null);
    assert.equal(parseInviteInput(""), null);
  });
});

describe("ce qu'un code de partie désigne", () => {
  const matchId = "65f0c0ffee65f0c0ffee65f0";
  it("ne confond pas un tournoi, une partie et une table", () => {
    assert.deepEqual(parsePlayInvite("AB12CD34E"), { kind: "tournament", code: "AB12CD34E" });
    assert.deepEqual(parsePlayInvite(`https://joutes.app/api/game-matches/${matchId}/join`), { kind: "match", matchId });
    assert.deepEqual(parsePlayInvite(matchId.toUpperCase()), { kind: "match", matchId });
    assert.deepEqual(parsePlayInvite("bcdf2345"), { kind: "table", game: null, id: "bcdf2345" });
  });
  it("lit les liens du mode Jouer, préfixe de langue compris", () => {
    assert.deepEqual(parsePlayInvite("https://joutes.app/en/games/swu/play/table?id=bcdf2345"), { kind: "table", game: "swu", id: "bcdf2345" });
    assert.deepEqual(parsePlayInvite("https://joutes.app/games/riftbound/play/limited/room?id=abcd12"), { kind: "limited", game: "riftbound", id: "abcd12" });
    assert.deepEqual(
      parsePlayInvite("https://joutes.app/games/riftbound/play/remote#server=wss%3A%2F%2Fhote.example&ticket=abc"),
      { kind: "remote", game: "riftbound", server: "wss://hote.example", ticket: "abc" },
    );
  });
  it("refuse un jeu inconnu, un lien sans ticket et du texte", () => {
    assert.equal(parsePlayInvite("https://joutes.app/games/echecs/play/table?id=bcdf2345"), null);
    assert.equal(parsePlayInvite("https://joutes.app/games/riftbound/play/remote#server=x"), null);
    assert.equal(parsePlayInvite("bonjour"), null);
  });
});

describe("codes ami et d'échange", () => {
  it("un pseudo de huit lettres n'est pas un code ami", () => {
    assert.equal(parseFriendCodeInput("superman"), null);
    assert.equal(parseFriendCodeInput("ABCD2345"), "ABCD2345");
    assert.equal(parseFriendCodeInput("https://joutes.app/friends/add/abcd2345"), "ABCD2345");
  });
  it("les caractères ambigus (0, O, 1, I) sont refusés", () => {
    assert.equal(parseFriendCodeInput("ABCD0345"), null);
    assert.equal(parseTradeInviteInput("ABCDI345"), null);
    assert.equal(parseTradeInviteInput("https://joutes.app/trade/join/abcd2345"), "ABCD2345");
  });
});

describe("adresses admises", () => {
  it("un lien n'ouvre que du http(s)", () => {
    assert.equal(isSafeUrl("https://joutes.app"), true);
    assert.equal(isSafeUrl("javascript:alert(1)"), false);
    assert.equal(isSafeUrl("pas une adresse"), false);
  });
  it("une image ne vient que du stockage de Joutes", () => {
    assert.equal(isAppBlobImageUrl("https://abc.public.blob.vercel-storage.com/a.png"), true);
    assert.equal(isAppBlobImageUrl("https://evilpublic.blob.vercel-storage.com/a.png"), false);
    assert.equal(isAppBlobImageUrl("http://blob.vercel-storage.com/a.png"), false);
  });
});

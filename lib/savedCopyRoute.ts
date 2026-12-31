// The plain steps of the saved-copy route.
//
// The route file itself is short: it asks the sign-in service who the
// person is, then hands the request to one of the three functions at
// the end of this file. Everything else is here, as plain code, so it
// can be tested with a made-up request, a made-up user id and a
// stand-in store.
//
// The order of the checks, the same for save, load and delete:
//   1. Is somebody signed in? If not: "not signed in".
//   2. Does the request come from another website? If so: "another website".
//   3. Save only: is the request too big? If so: "too large".
//   4. Only then are the rules for a saved copy run, and only they use
//      the store.
//
// Every answer is a short fixed text. No answer holds an error's own
// words, a user id, or an address. Nothing is written to a log.
//
// This file reads no settings and imports no sign-in or database package.

import type { SavedCopyStore } from "./savedCopy.ts";
import { deleteCopy, loadCopy, saveCopy } from "./savedCopy.ts";

// The most bytes a request may carry. This is the one place the number
// is written.
export const MAX_REQUEST_BYTES = 1_000_000;

// Every reason the route can give for saying no.
export type Refusal =
  | "not signed in"
  | "another website"
  | "too large"
  | "not a saved copy"
  | "no saved copy"
  | "database did not answer";

// The status code for each reason.
export const STATUS_FOR: Record<Refusal, number> = {
  "not signed in": 401,
  "another website": 403,
  "too large": 413,
  "not a saved copy": 400,
  "no saved copy": 404,
  "database did not answer": 503,
};

// The short fixed message for each reason.
export const MESSAGE_FOR: Record<Refusal, string> = {
  "not signed in": "Nobody is signed in.",
  "another website": "This request came from another website.",
  "too large": "This is too large to save.",
  "not a saved copy": "This is not a saved copy.",
  "no saved copy": "There is no saved copy.",
  "database did not answer": "The database did not answer.",
};

// Answers are about one person, so nothing may keep a copy of them.
const NO_STORE = { "Cache-Control": "no-store" };

// Turn the sign-in service's answer into a user id, or null when nobody
// is signed in. Anything that is not text, and text that is empty or
// only blanks, counts as nobody.
export function signedInUserId(value: unknown): string | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  return value;
}

// true when the request comes from another website.
//
// A browser adds two headers that a page cannot change:
//   - "Sec-Fetch-Site" says how the page that sent the request relates
//     to this site. "same-origin" is this site. "none" is a person
//     typing the address. Anything else is another website.
//   - "Origin" names the website the request comes from. It must name
//     the same host as the request's own "Host" header.
// A request with neither header does not come from a page in a current
// browser, and is not refused here. It still needs a signed-in person.
export function isFromAnotherWebsite(headers: Headers): boolean {
  const relation = headers.get("sec-fetch-site");
  if (relation !== null && relation !== "same-origin" && relation !== "none") return true;

  const origin = headers.get("origin");
  if (origin === null) return false;

  const host = headers.get("host");
  if (host === null || host === "") return true;

  try {
    return new URL(origin).host.toLowerCase() !== host.toLowerCase();
  } catch {
    // The origin is not an address at all, for example the word "null".
    return true;
  }
}

// The answer for a no: its status code, the reason, and its fixed message.
export function refuse(reason: Refusal): Response {
  return Response.json(
    { ok: false, reason, message: MESSAGE_FOR[reason] },
    { status: STATUS_FOR[reason], headers: NO_STORE },
  );
}

// The answer for a yes. For a load, the saved copy goes with it.
function accept(extra: object = {}): Response {
  return Response.json({ ok: true, ...extra }, { status: 200, headers: NO_STORE });
}

// The checks that come before anything is read or the store is used.
// Gives the reason for a no, or null when the request may go on.
export function refusalBeforeTheStore(userId: string | null, headers: Headers): Refusal | null {
  if (userId === null) return "not signed in";
  if (isFromAnotherWebsite(headers)) return "another website";
  return null;
}

// What reading the request's body can give.
export type BodyText = { ok: true; text: string } | { ok: false; reason: "too large" | "not a saved copy" };

// Read the request's body as text, but never more than the limit.
// First the size the request states is checked. Then the bytes are
// counted as they arrive, in case the stated size is missing or wrong,
// and the reading stops as soon as the limit is passed.
export async function readBodyUpTo(request: Request, maxBytes: number): Promise<BodyText> {
  const stated = Number(request.headers.get("content-length") ?? "0");
  if (stated > maxBytes) return { ok: false, reason: "too large" };

  if (request.body === null) return { ok: true, text: "" };

  try {
    const reader = request.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let bytes = 0;

    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;

      bytes += value.byteLength;
      if (bytes > maxBytes) {
        await reader.cancel();
        return { ok: false, reason: "too large" };
      }
      text += decoder.decode(value, { stream: true });
    }

    return { ok: true, text: text + decoder.decode() };
  } catch {
    // The body could not be read to the end.
    return { ok: false, reason: "not a saved copy" };
  }
}

// Save. userId is what the sign-in service said for this request.
export async function answerSave(
  request: Request,
  userId: string | null,
  store: SavedCopyStore,
): Promise<Response> {
  const early = refusalBeforeTheStore(userId, request.headers);
  if (early !== null) return refuse(early);

  // The size is checked before the body is read as data.
  const body = await readBodyUpTo(request, MAX_REQUEST_BYTES);
  if (!body.ok) return refuse(body.reason);

  let data: unknown;
  try {
    data = JSON.parse(body.text);
  } catch {
    return refuse("not a saved copy");
  }

  const answer = await saveCopy(data, () => userId, store);
  return answer.ok ? accept() : refuse(answer.reason);
}

// Load. userId is what the sign-in service said for this request.
export async function answerLoad(
  request: Request,
  userId: string | null,
  store: SavedCopyStore,
): Promise<Response> {
  const early = refusalBeforeTheStore(userId, request.headers);
  if (early !== null) return refuse(early);

  const answer = await loadCopy(() => userId, store);
  return answer.ok ? accept({ data: answer.data }) : refuse(answer.reason);
}

// Delete. userId is what the sign-in service said for this request.
export async function answerDelete(
  request: Request,
  userId: string | null,
  store: SavedCopyStore,
): Promise<Response> {
  const early = refusalBeforeTheStore(userId, request.headers);
  if (early !== null) return refuse(early);

  const answer = await deleteCopy(() => userId, store);
  return answer.ok ? accept() : refuse(answer.reason);
}

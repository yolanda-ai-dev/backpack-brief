// The saved-copy route: one address on the server, three methods.
//
//   POST    saves the signed-in person's copy
//   GET     loads it
//   DELETE  deletes it
//
// Each method does the same first thing on every request: it asks the
// sign-in service (Clerk) who the person is. That answer is the only
// user id ever used. No user id is read from the request: not from its
// body, not from its address, not from a header.
//
// The rest of the steps are plain code in lib/savedCopyRoute.ts. They
// refuse a request from nobody, from another website, or that is too
// big, before the database is used.
//
// This file sets no caching and no runtime option, and nothing here is
// kept in a cache: every answer is worked out for the one request.

import { auth } from "@clerk/nextjs/server";
import { databaseStore } from "../../../lib/database";
import { answerDelete, answerLoad, answerSave, signedInUserId } from "../../../lib/savedCopyRoute";

// Save.
export async function POST(request: Request): Promise<Response> {
  // First, on every request: who is signed in?
  const { userId } = await auth();
  return answerSave(request, signedInUserId(userId), databaseStore());
}

// Load.
export async function GET(request: Request): Promise<Response> {
  // First, on every request: who is signed in?
  const { userId } = await auth();
  return answerLoad(request, signedInUserId(userId), databaseStore());
}

// Delete.
export async function DELETE(request: Request): Promise<Response> {
  // First, on every request: who is signed in?
  const { userId } = await auth();
  return answerDelete(request, signedInUserId(userId), databaseStore());
}

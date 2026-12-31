import { clerkMiddleware } from "@clerk/nextjs/server";

// Clerk runs the optional sign-in. No page is protected, so the whole
// app also works without an account.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Skip the files Next.js serves itself, such as pictures and styles.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for the path Clerk uses to reach its own service.
    "/__clerk/:path*",
    // Always run for API routes.
    "/(api|trpc)(.*)",
  ],
};

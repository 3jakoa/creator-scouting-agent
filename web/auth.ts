import NextAuth from "next-auth";
import Google from "next-auth/providers/google";

// Same rule as the other MeetMinded apps: only @meetminded.com Google accounts.
const ALLOWED_DOMAIN = "meetminded.com";
const EXTRA = (process.env.ALLOWED_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [Google],
  pages: { signIn: "/login", error: "/login" },
  callbacks: {
    signIn({ profile }) {
      const email = (profile?.email ?? "").toLowerCase();
      return Boolean(profile?.email_verified) && (email.endsWith(`@${ALLOWED_DOMAIN}`) || EXTRA.includes(email));
    },
  },
});

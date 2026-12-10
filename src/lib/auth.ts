import NextAuth from "next-auth";
import GitHub from "next-auth/providers/github";
import { env } from "@/lib/env";
import { query } from "@/lib/db";

type GitHubProfile = { id?: number; login?: string };

export const { handlers, auth, signIn, signOut } = NextAuth({
  secret: env.AUTH_SECRET,
  trustHost: true,
  session: { strategy: "jwt" },
  providers: [
    GitHub({
      clientId: env.AUTH_GITHUB_ID,
      clientSecret: env.AUTH_GITHUB_SECRET,
    }),
  ],
  callbacks: {
    async jwt({ token, account, profile }) {
      // Only hit the DB on the initial sign-in (account is present then).
      if (!account) return token;

      const p = (profile ?? {}) as GitHubProfile;
      const email =
        token.email ??
        (p.id
          ? `${p.id}+${p.login ?? "user"}@users.noreply.github.com`
          : undefined);

      if (!email) return token;

      const rows = await query<{ id: string }>(
        `insert into users (email, name)
         values ($1, $2)
         on conflict (email) do update set name = excluded.name
         returning id`,
        [email, token.name ?? null],
      );

      token.userId = rows[0]?.id;
      return token;
    },
    async session({ session, token }) {
      if (session.user && typeof token.userId === "string") {
        session.user.id = token.userId;
      }
      return session;
    },
  },
});

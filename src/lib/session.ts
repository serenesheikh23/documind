import { auth } from "@/lib/auth";

export type CurrentUser = {
  id: string;
  email: string | null;
  name: string | null;
};

export class UnauthorizedError extends Error {
  constructor() {
    super("Unauthorized");
    this.name = "UnauthorizedError";
  }
}

export async function requireUser(): Promise<CurrentUser> {
  const session = await auth();
  const id = session?.user?.id;
  if (!id) throw new UnauthorizedError();
  return {
    id,
    email: session.user.email ?? null,
    name: session.user.name ?? null,
  };
}

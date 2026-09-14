import { PrismaAdapter } from "@auth/prisma-adapter";
import type { NextAuthOptions } from "next-auth";
import EmailProvider from "next-auth/providers/email";
import { isAdminEmail } from "@/lib/admin";
import { prisma } from "@/lib/prismaDB";

const emailPort = Number(process.env.EMAIL_SERVER_PORT ?? 587);

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    EmailProvider({
      server: {
        host: process.env.EMAIL_SERVER_HOST,
        port: emailPort,
        secure: emailPort === 465,
        auth: {
          user: process.env.EMAIL_SERVER_USER,
          pass: process.env.EMAIL_SERVER_PASSWORD,
        },
      },
      from: process.env.EMAIL_FROM,
    }),
  ],
  pages: {
    signIn: "/admin/login",
    error: "/admin/login",
    verifyRequest: "/admin/login?sent=1",
  },
  callbacks: {
    async signIn({ user }) {
      return isAdminEmail(user.email);
    },
  },
  session: { strategy: "database" },
};

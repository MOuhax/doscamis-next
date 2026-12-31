import { getCloudflareContext } from "@opennextjs/cloudflare";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

function createClient(worker = false) {
  const adapter = new PrismaPg({
    connectionString: process.env.DATABASE_URL,
    ...(worker ? { maxUses: 1 } : {}),
  });
  return new PrismaClient({ adapter });
}

function nodeClient() {
  const scope = globalThis as typeof globalThis & { prisma?: PrismaClient };
  const client = scope.prisma ?? createClient();
  if (process.env.NODE_ENV !== "production") scope.prisma = client;
  return client;
}

// Workers sockets belong to one request. Resolve delegates lazily so even
// module-level consumers such as the auth adapter get the current client.
function workerClient() {
  const clients = new WeakMap<object, PrismaClient>();
  return new Proxy({} as PrismaClient, {
    get(_target, key) {
      const { ctx } = getCloudflareContext();
      let client = clients.get(ctx);
      if (!client) {
        if (!process.env.DATABASE_URL) throw new Error("Missing Worker DATABASE_URL");
        client = createClient(true);
        clients.set(ctx, client);
      }
      const value = Reflect.get(client, key);
      return typeof value === "function" ? value.bind(client) : value;
    },
  });
}

export const prisma = process.env.DOSCAMIS_WORKERS_RUNTIME === "1"
  ? workerClient()
  : nodeClient();

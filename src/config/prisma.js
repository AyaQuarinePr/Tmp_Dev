import { PrismaClient } from "@prisma/client";

// Une seule instance, partagée par les repositories.
export const prisma = new PrismaClient();

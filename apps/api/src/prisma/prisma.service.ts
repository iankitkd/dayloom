import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient, PrismaPg } from '@repo/db';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    const adapter = new PrismaPg({
      connectionString: process.env.DATABASE_URL as string,
    });
    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  // not use it
  // async onModuleDestroy() {
  //   await this.$disconnect();
  // }
}

// --- 2 ---
// import { Injectable } from "@nestjs/common";
// import { PrismaClient } from "@repo/db";
// import { PrismaPg } from "@prisma/adapter-pg";

// @Injectable()
// export class PrismaService extends PrismaClient {
//   constructor() {
//     const adapter = new PrismaPg({
//       connectionString: process.env.DATABASE_URL as string,
//     });
//     super({ adapter });
//   }
// }

// ---- 3 ---- 
// import { Injectable, OnModuleDestroy, OnModuleInit, } from "@nestjs/common";
// import { prisma } from "@repo/db";

// @Injectable()
// export class PrismaService implements OnModuleInit, OnModuleDestroy {
//   client = prisma;

//   async onModuleInit() {
//     await prisma.$connect();
//   }

//   async onModuleDestroy() {
//     await prisma.$disconnect();
//   }
// }
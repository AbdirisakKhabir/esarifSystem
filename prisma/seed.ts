import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { getDbAdapter } from "../src/lib/db-adapter";
import bcrypt from "bcryptjs";

const adapter = getDbAdapter();
const prisma = new PrismaClient({ adapter });

const DEFAULT_PERMISSIONS = [
  { name: "users.view", description: "View users", module: "users" },
  { name: "users.create", description: "Create users", module: "users" },
  { name: "users.edit", description: "Edit users", module: "users" },
  { name: "users.delete", description: "Delete users", module: "users" },
  { name: "roles.view", description: "View roles", module: "roles" },
  { name: "roles.create", description: "Create roles", module: "roles" },
  { name: "roles.edit", description: "Edit roles", module: "roles" },
  { name: "roles.delete", description: "Delete roles", module: "roles" },
  { name: "permissions.view", description: "View permissions", module: "permissions" },
  { name: "dashboard.view", description: "View dashboard", module: "dashboard" },
  { name: "members.view", description: "View members", module: "members" },
  { name: "members.create", description: "Create members", module: "members" },
  { name: "members.edit", description: "Edit members", module: "members" },
  { name: "members.delete", description: "Delete members", module: "members" },
  { name: "payments.view", description: "View payments", module: "payments" },
  { name: "payments.create", description: "Create payments", module: "payments" },
  { name: "payments.edit", description: "Edit payments", module: "payments" },
  { name: "payments.delete", description: "Delete payments", module: "payments" },
];

async function main() {
  // Create permissions
  for (const p of DEFAULT_PERMISSIONS) {
    await prisma.permission.upsert({
      where: { name: p.name },
      create: p,
      update: {},
    });
  }

  const allPermissions = await prisma.permission.findMany();
  const adminRole = await prisma.role.upsert({
    where: { name: "Admin" },
    create: {
      name: "Admin",
      description: "Full system access",
    },
    update: {},
  });

  // Assign all permissions to Admin
  for (const perm of allPermissions) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: {
          roleId: adminRole.id,
          permissionId: perm.id,
        },
      },
      create: {
        roleId: adminRole.id,
        permissionId: perm.id,
      },
      update: {},
    });
  }

  const hashed = await bcrypt.hash("admin123", 10);
  await prisma.user.upsert({
    where: { email: "admin@abaarsotech.edu" },
    create: {
      email: "admin@abaarsotech.edu",
      password: hashed,
      name: "System Admin",
      roleId: adminRole.id,
    },
    update: {},
  });

  console.log("Seed completed. Admin user: admin@abaarsotech.edu / admin123");
}

main()
  .then(() => prisma.$disconnect())
  .catch((e) => {
    console.error(e);
    prisma.$disconnect();
    process.exit(1);
  });

import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";

const client = new pg.Client("postgresql://grh:grh@localhost:5432/grh");
await client.connect();

const res = await client.query(
  `SELECT id, email, "isActive", "loginAttempts", "lockedUntil", "passwordHash" FROM "User" WHERE email = 'admin@grh.dz'`
);

if (res.rows.length === 0) {
  console.log("No admin user found!");
} else {
  const user = res.rows[0];
  console.log("User found:", {
    id: user.id,
    email: user.email,
    isActive: user.isActive,
    loginAttempts: user.loginAttempts,
    lockedUntil: user.lockedUntil,
  });

  const passwordValid = await bcrypt.compare("Admin@2026!", user.passwordHash);
  console.log("Password 'Admin@2026!' matches:", passwordValid);

  if (user.loginAttempts > 0 || user.lockedUntil) {
    console.log("Resetting login attempts and lockout...");
    await client.query(
      `UPDATE "User" SET "loginAttempts" = 0, "lockedUntil" = NULL WHERE email = 'admin@grh.dz'`
    );
    console.log("Done — lockout cleared.");
  }

  if (!passwordValid) {
    console.log("Re-hashing password...");
    const hash = await bcrypt.hash("Admin@2026!", 12);
    await client.query(
      `UPDATE "User" SET "passwordHash" = $1 WHERE email = 'admin@grh.dz'`,
      [hash]
    );
    console.log("Password reset to Admin@2026!");
  }
}

await client.end();

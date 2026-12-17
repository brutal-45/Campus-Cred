/**
 * Seed script to create the admin user for CampusCred
 * Run with: npm run db:seed
 */
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { createClient } from '@supabase/supabase-js';

const prisma = new PrismaClient();

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'creatorsports81@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    throw new Error('Set ADMIN_PASSWORD before running the admin seed script.');
  }
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  // Upsert admin user — create if not exists, update if exists
  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      passwordHash,         // Update password in case it changed
      role: 'admin',
      isVerified: true,
      fullName: 'CampusCred Admin',
    },
    create: {
      email: adminEmail,
      passwordHash,
      fullName: 'CampusCred Admin',
      role: 'admin',
      isVerified: true,
      campusCredScore: 1000,
      level: 'Legend',
    },
  });

  const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to sync the admin with Supabase Auth.');
  }

  const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: users, error: listError } = await supabaseAdmin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (listError) throw listError;
  const authUser = users.users.find((user) => user.email?.toLowerCase() === adminEmail);

  const { error: authSyncError } = authUser
    ? await supabaseAdmin.auth.admin.updateUserById(authUser.id, {
        password: adminPassword,
        email_confirm: true,
        user_metadata: { full_name: 'CampusCred Admin', role: 'admin' },
      })
    : await supabaseAdmin.auth.admin.createUser({
        email: adminEmail,
        password: adminPassword,
        email_confirm: true,
        user_metadata: { full_name: 'CampusCred Admin', role: 'admin' },
      });
  if (authSyncError) throw authSyncError;

  console.log('✅ Admin profile and Supabase Auth credentials synced for:', admin.email);
}

main()
  .catch((e) => {
    console.error('❌ Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

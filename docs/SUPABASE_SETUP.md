# Supabase Setup for ServiceSyndicat

## 1. Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a project.
2. Copy the project URL and anon key from Settings → API.

## 2. Environment Variables

Add to your `.env` or `.env.local` (see root `.env.example`):

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

`vite.config.ts` also reads `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` if you already use those names (e.g. from another template) and maps them to the same client config.

## 3. Run the Migration

Apply `supabase/migrations/20260101000000_service_syndicat_setup.sql`:

**Option A – Supabase CLI:**
```bash
supabase link --project-ref your-project-ref
supabase db push
```

**Option B – SQL Editor:**
Copy the contents of the migration file and run it in Supabase Dashboard → SQL Editor.

## 4. User–Unit Mapping

For RLS to work, `co_owners.user_id` must be set for each co-owner. Options:

- **Manual**: Update `co_owners` when creating user accounts.
- **Trigger**: Create a trigger on `auth.users` to populate `co_owners.user_id` from a sync table.
- **ManagerSyndicat**: Manager portal can set `user_id` when linking co-owner to Supabase auth.

Ensure each co-owner row has `user_id = auth.uid()` for the logged-in user.

## 5. Storage Buckets

The migration creates `tenant-documents` and `grievance-attachments`. If you create them manually:

- **tenant-documents**: Public read, authenticated upload, max 5 MB, PDF/JPEG/PNG
- **grievance-attachments**: Public read, authenticated upload, max 5 MB, PDF/JPEG/PNG

# Setting up Glynn Gains

## 1. Put the app online (GitHub Pages), about 2 minutes

1. On GitHub, open the **Glynn-Gains** repository → **Settings**.
2. On a free GitHub plan, Pages needs a **public** repository: **Settings → General → Danger Zone → Change visibility → Public**. Only the app's code is visible. Your training data is never stored in the repository.
3. **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, choose the branch that holds the app (for example `main`) and the **/ (root)** folder, then **Save**.
4. After a minute the page shows the address, which will be **https://aglynn1111.github.io/Glynn-Gains/**.

## 2. Install it on your Android phone

1. Open that address in **Chrome** on the phone.
2. Tap the **⋮** menu → **Install app** (or **Add to Home screen**).
3. The **GG** icon appears on your home screen and opens full screen as **Glynn Gains**.

The app saves everything on the phone and works with no signal in the gym. Use **Settings → Export** for a backup file at any time.

## 3. Optional: back up and sync with your Google account

Without this step your data lives only on the device it was entered on. To sync your phone and Chromebook and keep a cloud backup, connect a free Supabase project. This is a one-off setup of about 15 minutes.

### 3a. Create the project
1. Sign up at supabase.com with your Google account and create a project (free tier).
2. In the project, open **SQL Editor**, paste the following and click **Run**:

```sql
create table gg_state (
  user_id uuid primary key references auth.users on delete cascade,
  data jsonb not null,
  updated_at timestamptz default now()
);
alter table gg_state enable row level security;
create policy "Only the owner can read and write"
  on gg_state for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
```

### 3b. Turn on Google sign-in
1. **Authentication → Sign In / Providers → Google**: switch it on. Supabase links to Google's instructions for creating the OAuth client ID and secret in Google Cloud Console, and shows the callback URL to paste there.
2. **Authentication → URL Configuration**: set **Site URL** to `https://aglynn1111.github.io/Glynn-Gains/` and add the same address under **Redirect URLs**.

### 3c. Connect the app
1. In Supabase, open **Project Settings → API** and copy the **Project URL** and the **anon public** key. The anon key is designed to be public; row-level security means only you can read your data.
2. Either enter them in the app under **Settings → Account, sync and backup** on each device, or put them in `js/config.js` once so every device picks them up.
3. Tap **Sign in with Google**. From then on, the app syncs automatically whenever you finish a set or open the app.

## Running it locally

```bash
python3 -m http.server 8080
```

Then open http://localhost:8080. Run the progression tests with `npm test`.

-- Categories table (public)
create table if not exists categories (
  id uuid default gen_random_uuid() primary key,
  name text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Cards table (public)
create table if not exists cards (
  id uuid default gen_random_uuid() primary key,
  category_id uuid references categories on delete cascade,
  question text not null,
  answer text not null,
  correct_count int default 0,
  wrong_count int default 0,
  last_reviewed timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

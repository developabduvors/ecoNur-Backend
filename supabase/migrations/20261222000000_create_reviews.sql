create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  author text not null check (char_length(author) between 1 and 60),
  rating smallint not null check (rating between 1 and 5),
  text text not null check (char_length(text) between 5 and 500),
  service text not null default 'Umumiy' check (char_length(service) <= 60),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  -- Samples are written by the business, not customers: the site labels them
  -- and keeps them out of the rating and structured data.
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);

create index reviews_status_created_at_idx on public.reviews (status, created_at desc);

-- No policies on purpose: only the backend (secret key) may read or write.
alter table public.reviews enable row level security;
revoke all on public.reviews from anon, authenticated;
grant select, insert, update on public.reviews to service_role;

insert into public.reviews (author, rating, text, service, status, is_sample) values
  ('Dilnoza Karimova', 5, 'Gilamni uydan olib ketishdi, ikki kunda yangidek qilib qaytarishdi. Hidi ham, dog''lari ham qolmagan. Juda mamnunman, rahmat!', 'Gilam yuvish', 'approved', true),
  ('Sardor To''xtayev', 5, 'Divan va kreslolarni tozalatdim. Natija ajoyib, eski mebel yangidek bo''ldi. Ustalar o''z ishini biladi, vaqtida kelishdi.', 'Yumshoq mebel', 'approved', true);

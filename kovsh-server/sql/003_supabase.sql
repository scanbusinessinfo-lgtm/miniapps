-- только для Supabase: хранилище фото
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('kovsh-media','kovsh-media',true,8388608,array['image/jpeg','image/png','image/webp']) on conflict(id) do nothing;

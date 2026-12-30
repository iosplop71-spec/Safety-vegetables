-- If an older seed stored image_file as .jpg/.png, point rows at the bundled WebP files.
-- Safe to re-run. Current supabase/seed.sql already inserts *.webp.
update public.products
set image_file = regexp_replace(image_file, '\.(jpe?g|png)$', '.webp', 'i')
where image_file ~* '\.(jpe?g|png)$';

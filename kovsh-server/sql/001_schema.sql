-- «Большой Ковш»: группы, товары, заявки. Чистый PostgreSQL 14+, без расширений: одинаково работает в Supabase и на своём сервере.
create table if not exists kovsh_groups(
 id text primary key default 'g'||substr(md5(random()::text||clock_timestamp()::text),1,10),
 kind text not null default 'mat' check(kind in('tech','mat')),
 name text not null check(length(name) between 1 and 80), note text not null default '', image text not null default '',
 section text not null default '', -- якорь 3D-раздела на главной, если он есть
 sort int not null default 0, active boolean not null default true, deleted_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table kovsh_groups add column if not exists pair text not null default ''; -- id группы, с которой эта продаётся вместе (связь взаимная)
create table if not exists kovsh_products(
 id text primary key default 'p'||substr(md5(random()::text||clock_timestamp()::text),1,12),
 group_id text not null references kovsh_groups(id),
 title text not null check(length(title) between 1 and 160), sku text not null default '',
 price numeric(14,2) check(price is null or price>0), unit text not null default '',
 excerpt text not null default '', description text not null default '', specs text not null default '',
 images text[] not null default '{}', wall boolean not null default false, -- wall: показать рисунок на стене
 sort int not null default 0, active boolean not null default true, deleted_at timestamptz, created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table kovsh_products add column if not exists mates text[] not null default '{}'; -- id сопутствующих товаров; пусто: берём группу-пару
create index if not exists kovsh_products_group on kovsh_products(group_id,sort);
create table if not exists kovsh_orders(
 id bigint generated always as identity primary key, name text not null default '', contact text not null, city text not null default '', comment text not null default '',
 items jsonb not null default '[]', total numeric(16,2), status text not null default 'new' check(status in('new','work','done','cancel')), note text not null default '', created_at timestamptz not null default now());
create table if not exists kovsh_keys(hash text primary key, label text not null default '', created_at timestamptz not null default now()); -- sha256 ключа, сам ключ не хранится
alter table kovsh_groups enable row level security; alter table kovsh_products enable row level security; alter table kovsh_orders enable row level security; alter table kovsh_keys enable row level security;

create or replace function kovsh_is_admin(p_token text) returns boolean language sql stable security definer set search_path=public as $$
 select length(coalesce(p_token,''))>=24 and exists(select 1 from kovsh_keys where hash=encode(sha256(convert_to(p_token,'UTF8')),'hex')) $$;
create or replace function kovsh_guard(p_token text) returns void language plpgsql stable security definer set search_path=public as $$
begin if not kovsh_is_admin(p_token) then raise exception 'forbidden' using errcode='42501'; end if; end $$;

create or replace function kovsh_public() returns jsonb language sql stable security definer set search_path=public as $$
 select jsonb_build_object(
 'groups',coalesce((select jsonb_agg(to_jsonb(g)-'deleted_at'-'created_at'-'updated_at'-'active' order by g.sort,g.created_at) from kovsh_groups g where g.active and g.deleted_at is null),'[]'),
 'products',coalesce((select jsonb_agg(to_jsonb(p)-'deleted_at'-'updated_at'-'active' order by g.sort,p.sort,p.created_at) from kovsh_products p join kovsh_groups g on g.id=p.group_id where p.active and p.deleted_at is null and g.active and g.deleted_at is null),'[]')) $$;

create or replace function kovsh_admin_data(p_token text) returns jsonb language plpgsql stable security definer set search_path=public as $$
begin perform kovsh_guard(p_token);
 return jsonb_build_object('groups',coalesce((select jsonb_agg(to_jsonb(g) order by g.sort,g.created_at) from kovsh_groups g),'[]'),
 'products',coalesce((select jsonb_agg(to_jsonb(p) order by p.sort,p.created_at) from kovsh_products p),'[]'),
 'orders',coalesce((select jsonb_agg(to_jsonb(o) order by o.id desc) from (select * from kovsh_orders order by id desc limit 1000) o),'[]'));
end $$;

create or replace function kovsh_group_save(p_token text,p_row jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb; v text:=nullif(p_row->>'id',''); w text;
begin perform kovsh_guard(p_token);
 if trim(coalesce(p_row->>'name',''))='' then raise exception 'Напишите название группы'; end if;
 if v is null then
  insert into kovsh_groups(kind,name,note,image,active,sort) values(coalesce(p_row->>'kind','mat'),trim(p_row->>'name'),coalesce(p_row->>'note',''),coalesce(p_row->>'image',''),coalesce((p_row->>'active')::boolean,true),(select coalesce(max(sort),0)+10 from kovsh_groups)) returning to_jsonb(kovsh_groups.*) into r;
 else
  update kovsh_groups set kind=coalesce(p_row->>'kind',kind),name=trim(p_row->>'name'),note=coalesce(p_row->>'note',note),image=coalesce(p_row->>'image',image),active=coalesce((p_row->>'active')::boolean,active),updated_at=now() where id=v returning to_jsonb(kovsh_groups.*) into r;
  if r is null then raise exception 'Группа не найдена'; end if;
 end if;
 if p_row ? 'pair' then -- связь взаимная: у второй группы ставим то же самое, прежние связи обеих снимаем
  v:=r->>'id'; w:=coalesce(p_row->>'pair','');
  if w<>'' and (w=v or not exists(select 1 from kovsh_groups where id=w and deleted_at is null)) then raise exception 'Выберите другую группу для пары'; end if;
  update kovsh_groups set pair='' where pair<>'' and id not in(v,w) and pair in(v,w); if w='' then update kovsh_groups set pair='' where pair=v; end if;
  update kovsh_groups set pair=w,updated_at=now() where id=v; if w<>'' then update kovsh_groups set pair=v,updated_at=now() where id=w; end if;
  select to_jsonb(g) into r from kovsh_groups g where id=v;
 end if; return r; end $$;

create or replace function kovsh_product_save(p_token text,p_row jsonb) returns jsonb language plpgsql security definer set search_path=public as $$
declare r jsonb; v text:=nullif(p_row->>'id',''); im text[]:=array(select jsonb_array_elements_text(coalesce(p_row->'images','[]'))); mt text[]:=array(select x from jsonb_array_elements_text(coalesce(p_row->'mates','[]')) x where x<>coalesce(p_row->>'id','') limit 30);
begin perform kovsh_guard(p_token);
 if trim(coalesce(p_row->>'title',''))='' then raise exception 'Напишите название товара'; end if;
 if not exists(select 1 from kovsh_groups where id=p_row->>'group_id' and deleted_at is null) then raise exception 'Выберите группу'; end if;
 if v is null then
  insert into kovsh_products(group_id,title,sku,price,unit,excerpt,description,specs,images,mates,wall,active,sort)
  values(p_row->>'group_id',trim(p_row->>'title'),coalesce(p_row->>'sku',''),nullif(p_row->>'price','')::numeric,coalesce(p_row->>'unit',''),coalesce(p_row->>'excerpt',''),coalesce(p_row->>'description',''),coalesce(p_row->>'specs',''),im,mt,coalesce((p_row->>'wall')::boolean,false),coalesce((p_row->>'active')::boolean,true),(select coalesce(max(sort),0)+10 from kovsh_products)) returning to_jsonb(kovsh_products.*) into r;
 else
  update kovsh_products set group_id=p_row->>'group_id',title=trim(p_row->>'title'),sku=coalesce(p_row->>'sku',''),price=nullif(p_row->>'price','')::numeric,unit=coalesce(p_row->>'unit',''),excerpt=coalesce(p_row->>'excerpt',''),description=coalesce(p_row->>'description',''),specs=coalesce(p_row->>'specs',''),images=im,mates=case when p_row ? 'mates' then mt else mates end,wall=coalesce((p_row->>'wall')::boolean,false),active=coalesce((p_row->>'active')::boolean,true),updated_at=now() where id=v returning to_jsonb(kovsh_products.*) into r;
  if r is null then raise exception 'Товар не найден'; end if;
 end if; return r; end $$;

create or replace function kovsh_reorder(p_token text,p_what text,p_ids text[]) returns void language plpgsql security definer set search_path=public as $$
begin perform kovsh_guard(p_token);
 if p_what='groups' then update kovsh_groups t set sort=o.n*10 from unnest(p_ids) with ordinality o(id,n) where t.id=o.id;
 else update kovsh_products t set sort=o.n*10 from unnest(p_ids) with ordinality o(id,n) where t.id=o.id; end if; end $$;

create or replace function kovsh_product_trash(p_token text,p_id text,p_restore boolean default false) returns void language plpgsql security definer set search_path=public as $$
begin perform kovsh_guard(p_token);
 if p_restore and exists(select 1 from kovsh_products p join kovsh_groups g on g.id=p.group_id where p.id=p_id and g.deleted_at is not null) then raise exception 'Сначала верните группу этого товара'; end if;
 update kovsh_products set deleted_at=case when p_restore then null else now() end,updated_at=now() where id=p_id; end $$;
-- удаление группы: товары переносим в p_move_to или убираем вместе с ней; возврат группы возвращает и товары, удалённые вместе с ней
create or replace function kovsh_group_trash(p_token text,p_id text,p_restore boolean default false,p_move_to text default null) returns void language plpgsql security definer set search_path=public as $$
declare d timestamptz;
begin perform kovsh_guard(p_token);
 if p_restore then select deleted_at into d from kovsh_groups where id=p_id; update kovsh_groups set deleted_at=null where id=p_id; update kovsh_products set deleted_at=null where group_id=p_id and deleted_at=d; return; end if;
 if p_move_to is not null then
  if p_move_to=p_id or not exists(select 1 from kovsh_groups where id=p_move_to and deleted_at is null) then raise exception 'Группа для переноса не найдена'; end if;
  update kovsh_products set group_id=p_move_to,updated_at=now() where group_id=p_id and deleted_at is null;
 else update kovsh_products set deleted_at=now() where group_id=p_id and deleted_at is null; end if;
 update kovsh_groups set deleted_at=now() where id=p_id; end $$;

create or replace function kovsh_order_status(p_token text,p_id bigint,p_status text,p_note text default null) returns void language plpgsql security definer set search_path=public as $$
begin perform kovsh_guard(p_token); update kovsh_orders set status=p_status,note=left(coalesce(p_note,note),2000) where id=p_id; end $$;
create or replace function kovsh_order_delete(p_token text,p_id bigint) returns void language plpgsql security definer set search_path=public as $$
begin perform kovsh_guard(p_token); delete from kovsh_orders where id=p_id; end $$;

-- заявка с сайта: названия и цены берём из базы, а не из браузера
create or replace function kovsh_order(p_row jsonb) returns bigint language plpgsql security definer set search_path=public as $$
declare v bigint; it jsonb; tot numeric; c text:=trim(coalesce(p_row->>'contact',''));
begin
 if length(c)<4 or length(c)>120 then raise exception 'Напишите телефон или Telegram'; end if;
 if coalesce(p_row->>'consent','')<>'true' then raise exception 'Нужно согласие на обработку данных'; end if;
 if jsonb_typeof(coalesce(p_row->'items','[]'))<>'array' or jsonb_array_length(coalesce(p_row->'items','[]'))>100 then raise exception 'Слишком много товаров'; end if;
 if (select count(*) from kovsh_orders where contact=c and created_at>now()-interval '1 hour')>=5 or (select count(*) from kovsh_orders where created_at>now()-interval '1 day')>=300 then raise exception 'Слишком много заявок. Попробуйте позже'; end if;
 select jsonb_agg(jsonb_build_object('id',p.id,'title',p.title,'sku',p.sku,'price',p.price,'unit',p.unit,'qty',x.q)),sum(p.price*x.q) into it,tot
 from (select e->>'id' id,least(greatest((e->>'qty')::numeric::int,1),1000000) q from jsonb_array_elements(coalesce(p_row->'items','[]')) e where e->>'qty' ~ '^\d{1,7}$') x join kovsh_products p on p.id=x.id and p.active and p.deleted_at is null;
 insert into kovsh_orders(name,contact,city,comment,items,total) values(left(coalesce(p_row->>'name',''),120),c,left(coalesce(p_row->>'city',''),120),left(coalesce(p_row->>'comment',''),2000),coalesce(it,'[]'),tot) returning id into v; return v; end $$;

revoke execute on function kovsh_is_admin(text),kovsh_guard(text) from public;
do $$ begin if exists(select 1 from pg_roles where rolname='anon') then
 execute 'revoke execute on function kovsh_is_admin(text),kovsh_guard(text) from anon,authenticated';
 execute 'grant execute on function kovsh_is_admin(text) to service_role';
 execute 'revoke all on kovsh_groups,kovsh_products,kovsh_orders,kovsh_keys from anon,authenticated'; end if; end $$;

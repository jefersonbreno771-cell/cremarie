-- CreMarie: banco de dados (Supabase)
create table public.donos (user_id uuid primary key references auth.users(id) on delete cascade);
create table public.loja (
  id int primary key check (id = 1),
  modo text not null default 'auto' check (modo in ('auto','aberto','fechado')),
  adicionais jsonb not null default '[]');
create table public.produtos (
  id text primary key check (id ~ '^[a-z0-9-]{1,80}$'),
  cat text not null, nome text not null, preco numeric(10,2) check (preco >= 0),
  descricao text not null default '', detalhes text, nota text, foto text,
  grupos jsonb not null default '[]', adicionais boolean not null default false,
  ativo boolean not null default true, estoque int check (estoque >= 0),
  ordem int not null default 0);
create table public.pedidos (
  id uuid primary key default gen_random_uuid(),
  numero bigint generated always as identity,
  criado_em timestamptz not null default now(),
  cliente text not null, telefone text not null, modo text not null,
  endereco text, pagamento text, observacoes text,
  itens jsonb not null, total numeric(10,2) not null,
  status text not null default 'recebido' check (status in ('recebido','preparo','caminho','entregue','cancelado')));
create index on public.pedidos (criado_em desc);
create table public.movimentos (
  id bigint generated always as identity primary key,
  produto_id text not null references public.produtos(id) on delete cascade,
  delta int not null, motivo text not null, criado_em timestamptz not null default now());
create index on public.movimentos (produto_id);
insert into public.loja (id) values (1);

create function public.sou_dono() returns boolean language sql stable security definer set search_path = '' as
$$ select exists (select 1 from public.donos where user_id = (select auth.uid())) $$;

alter table public.donos enable row level security;
alter table public.loja enable row level security;
alter table public.produtos enable row level security;
alter table public.pedidos enable row level security;
alter table public.movimentos enable row level security;
revoke all on public.donos, public.loja, public.produtos, public.pedidos, public.movimentos from anon, authenticated;
grant select on public.loja, public.produtos to anon, authenticated;
grant update on public.loja to authenticated;
grant insert, update, delete on public.produtos to authenticated;
grant select on public.pedidos, public.movimentos to authenticated;
create policy loja_ler on public.loja for select using (true);
create policy loja_dono on public.loja for update to authenticated using (public.sou_dono()) with check (public.sou_dono());
create policy prod_ler on public.produtos for select using (ativo or public.sou_dono());
create policy prod_ins on public.produtos for insert to authenticated with check (public.sou_dono());
create policy prod_upd on public.produtos for update to authenticated using (public.sou_dono()) with check (public.sou_dono());
create policy prod_del on public.produtos for delete to authenticated using (public.sou_dono());
create policy ped_dono on public.pedidos for select to authenticated using (public.sou_dono());
create policy mov_dono on public.movimentos for select to authenticated using (public.sou_dono());

-- Pedido do cliente: o servidor confere preço e estoque
create function public.criar_pedido(p jsonb) returns jsonb language plpgsql security definer set search_path = '' as $$
declare r record; x jsonb; g jsonb; pr public.produtos; esc text; op numeric; unit numeric; tot numeric := 0;
  tel text := regexp_replace(coalesce(p->>'telefone',''), '\D', '', 'g'); num bigint; its jsonb := '[]'; ads jsonb;
begin
  select adicionais into ads from public.loja where id = 1;
  if (select l.modo from public.loja l where l.id = 1) = 'fechado' then raise exception 'LOJA_FECHADA'; end if;
  if jsonb_typeof(p->'itens') is distinct from 'array' or jsonb_array_length(p->'itens') not between 1 and 40
    or length(p::text) > 30000 or length(tel) not between 10 and 13
    or length(trim(coalesce(p->>'cliente',''))) < 2 then raise exception 'DADOS'; end if;
  if (select count(*) from public.pedidos o where o.telefone = tel and o.criado_em > now() - interval '10 minutes') >= 5
    or (select count(*) from public.pedidos o where o.criado_em > now() - interval '10 minutes') >= 60 then raise exception 'MUITOS'; end if;
  for r in select i->>'produtoId' pid, sum((i->>'qtd')::int) q, min((i->>'qtd')::int) mi, max((i->>'qtd')::int) ma
           from jsonb_array_elements(p->'itens') i group by 1 order by 1 loop
    if r.mi is null or r.mi < 1 or r.ma > 50 then raise exception 'DADOS'; end if;
    select * into pr from public.produtos where id = r.pid and ativo and preco is not null for update;
    if not found then raise exception 'INDISPONIVEL'; end if;
    if pr.estoque is not null then
      if pr.estoque < r.q then raise exception 'ESGOTADO:%', pr.nome; end if;
      update public.produtos set estoque = estoque - r.q where id = r.pid;
    end if;
  end loop;
  for x in select * from jsonb_array_elements(p->'itens') loop
    select * into pr from public.produtos where id = x->>'produtoId';
    unit := pr.preco;
    for g in select * from jsonb_array_elements(pr.grupos) loop
      esc := null; op := null;
      select o->>'escolha' into esc from jsonb_array_elements(x->'opcoes') o where o->>'rotulo' = g->>'rotulo' limit 1;
      select coalesce((o->>'preco')::numeric, 0) into op from jsonb_array_elements(g->'opcoes') o where o->>'nome' = esc limit 1;
      if op is null and (esc is not null or coalesce((g->>'obrigatorio')::boolean, false)) then raise exception 'INDISPONIVEL'; end if;
      unit := unit + coalesce(op, 0);
    end loop;
    if pr.adicionais then
      unit := unit + coalesce((select sum((a->>'preco')::numeric) from jsonb_array_elements(ads) a
        where a->>'nome' in (select z->>'nome' from jsonb_array_elements(x->'adicionais') z)), 0);
    end if;
    tot := tot + unit * (x->>'qtd')::int;
    its := its || jsonb_build_object('produtoId', pr.id, 'nome', pr.nome, 'qtd', (x->>'qtd')::int, 'unit', unit,
      'controlado', pr.estoque is not null, 'opcoes', x->'opcoes', 'adicionais', x->'adicionais', 'obs', left(x->>'obs', 140));
  end loop;
  if abs(tot - coalesce((p->>'total')::numeric, -1)) > 0.009 then raise exception 'PRECO'; end if;
  insert into public.pedidos (cliente, telefone, modo, endereco, pagamento, observacoes, itens, total)
  values (left(trim(p->>'cliente'), 80), tel, case when p->>'modo' = 'entrega' then 'entrega' else 'retirada' end,
    left(p->>'endereco', 300), left(p->>'pagamento', 60), left(p->>'observacoes', 300), its, tot) returning numero into num;
  insert into public.movimentos (produto_id, delta, motivo)
    select i->>'produtoId', -sum((i->>'qtd')::int), 'Pedido #' || num from jsonb_array_elements(its) i
    where (i->>'controlado')::boolean group by 1;
  return jsonb_build_object('numero', num, 'total', tot);
end $$;

create function public.mudar_status(p_id uuid, p_status text) returns void language plpgsql security definer set search_path = '' as $$
declare o public.pedidos; r record;
begin
  if not public.sou_dono() then raise exception 'SEM_PERMISSAO'; end if;
  select * into o from public.pedidos where id = p_id for update;
  if not found or o.status = 'cancelado' then raise exception 'DADOS'; end if;
  update public.pedidos set status = p_status where id = p_id;
  if p_status = 'cancelado' then
    for r in select i->>'produtoId' pid, sum((i->>'qtd')::int)::int q from jsonb_array_elements(o.itens) i
             where (i->>'controlado')::boolean group by 1 order by 1 loop
      update public.produtos set estoque = estoque + r.q where id = r.pid and estoque is not null;
      if found then insert into public.movimentos (produto_id, delta, motivo) values (r.pid, r.q, 'Pedido #' || o.numero || ' cancelado'); end if;
    end loop;
  end if;
end $$;

-- p_delta: soma ou tira unidades; sem p_delta, p_novo define a quantidade (nulo = sem controle)
create function public.ajustar_estoque(p_id text, p_delta int default null, p_novo int default null) returns int language plpgsql security definer set search_path = '' as $$
declare a int; n int;
begin
  if not public.sou_dono() then raise exception 'SEM_PERMISSAO'; end if;
  select estoque into a from public.produtos where id = p_id for update;
  if not found then raise exception 'DADOS'; end if;
  n := case when p_delta is null then p_novo else greatest(0, coalesce(a, 0) + p_delta) end;
  update public.produtos set estoque = n where id = p_id;
  if n is distinct from a then
    insert into public.movimentos (produto_id, delta, motivo)
    values (p_id, coalesce(n, 0) - coalesce(a, 0), case when n is null then 'Controle desligado' else 'Ajuste manual' end);
  end if;
  return n;
end $$;
revoke execute on function public.mudar_status(uuid, text), public.ajustar_estoque(text, int, int), public.criar_pedido(jsonb) from public, anon;
grant execute on function public.criar_pedido(jsonb) to anon, authenticated;
grant execute on function public.mudar_status(uuid, text), public.ajustar_estoque(text, int, int) to authenticated;
grant execute on function public.sou_dono() to anon, authenticated;

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('fotos', 'fotos', true, 2097152, array['image/jpeg']);
create policy fotos_ins on storage.objects for insert to authenticated with check (bucket_id = 'fotos' and public.sou_dono());

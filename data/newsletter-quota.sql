create or replace function public.reserve_newsletter_delivery(p_subscriber uuid,p_campaign text,p_limit integer)
returns setof public.newsletter_deliveries
language plpgsql security invoker set search_path = public as $$
begin
 if p_limit is null or p_limit < 1 then raise exception 'Invalid quota'; end if;
 perform pg_advisory_xact_lock(748213901);
 if (select count(*) from public.newsletter_deliveries where created_at >= (date_trunc('day',now() at time zone 'UTC') at time zone 'UTC')) >= p_limit then return; end if;
 return query insert into public.newsletter_deliveries(subscriber_id,campaign_key)
 select p_subscriber,p_campaign where exists(select 1 from public.newsletter_subscribers where id=p_subscriber and status='active')
 on conflict(subscriber_id,campaign_key) do nothing returning *;
end;
$$;
revoke all on function public.reserve_newsletter_delivery(uuid,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_newsletter_delivery(uuid,text,integer) to service_role;

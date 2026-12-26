-- Limit profile visibility to non-sensitive public fields.
revoke select on public.profiles from anon,authenticated;
grant select (id,display_name,avatar_url,bio) on public.profiles to authenticated;
revoke insert,update,delete on public.profiles from anon,authenticated;
grant update (display_name,avatar_url,bio,country_code,preferred_language,updated_at) on public.profiles to authenticated;
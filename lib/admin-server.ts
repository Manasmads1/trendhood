import { getSupabaseAdmin } from '@/lib/supabase-server';
import { originAllowed, privateJson } from '@/lib/api-security';

export async function requireAdmin(request: Request) {
  const supabase = getSupabaseAdmin();
  if (!supabase) {
    return { supabase: null, response: privateJson({ error: 'Shared admin storage is not configured.' }, { status: 503 }) };
  }

  if (!originAllowed(request)) return { supabase: null, response: privateJson({ error: 'This origin is not allowed.' }, { status: 403 }) };

  const authorization = request.headers.get('authorization');
  const token = authorization?.match(/^Bearer\s+([^\s]+)$/i)?.[1] ?? '';
  if (!token || token.length > 4096) return { supabase: null, response: privateJson({ error: 'Admin sign-in required.' }, { status: 401 }) };

  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) return { supabase: null, response: privateJson({ error: 'Admin session expired. Sign in again.' }, { status: 401 }) };

  const { data: profile, error: profileError } = await supabase
    .from('admin_profiles')
    .select('is_admin')
    .eq('user_id', userData.user.id)
    .maybeSingle();
  if (profileError || !profile?.is_admin) return { supabase: null, response: privateJson({ error: 'This account is not approved for the owner studio.' }, { status: 403 }) };

  return { supabase, user: userData.user, response: null };
}

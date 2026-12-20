// auth.js — player accounts: "Sign in with Google" through Supabase.
//
// How signing in works:
//   1. The player taps the button → the browser leaves the game and opens Google's sign-in page.
//   2. Google sends them to Supabase, and Supabase sends them back to the game with "?code=..." in the address.
//   3. The Supabase library swaps that code for a session (proof of who the player is) and
//      remembers it in this browser, so they stay signed in next time.
//
// Signing in is required to play (see TitleScene). The first time someone signs in,
// Supabase creates their account, so "sign up" and "sign in" are the same button.
// Their progress is kept in the account by js/cloudSave.js.

// These two values are meant to be public. NEVER put the secret / service_role key here.
const SUPABASE_URL = 'https://xtvzcdhqpxiyiqkzbnvm.supabase.co';
const SUPABASE_KEY = 'sb_publishable_XP9P52EQX0YFkpGQBru5OA_OQ8cZkJg';
const LIBRARY = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.1/+esm';

// If signing in failed or was cancelled, we come back with "?error=..." in the address.
// Remember that, then clean the address so a reload doesn't show the error again.
const query = new URLSearchParams(window.location.search);
let returnedWithError = query.has('error');
if (returnedWithError) window.history.replaceState(null, '', window.location.pathname);

// True once after a failed sign-in, then false.
export function takeSignInError() {
  const failed = returnedWithError;
  returnedWithError = false;
  return failed;
}

// The Supabase library is loaded the first time it is needed. Loading it here, and not with a
// normal import at the top, means the title screen can show a message if it can't be reached.
let clientPromise = null;

export function getClient() {
  if (!clientPromise) {
    clientPromise = import(LIBRARY).then(({ createClient }) => (
      createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { flowType: 'pkce' } })
    ));
    clientPromise.catch(() => { clientPromise = null; });  // if it failed, "Try again" loads it again
  }
  return clientPromise;
}

// Who is signed in? Returns { id, name }, or null if nobody is.
export async function getUser() {
  const supabase = await getClient();
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) return null;
  const { id, email, user_metadata: google } = data.session.user;
  return { id, name: google.full_name || google.name || email || 'Player' };
}

// Opens Google's sign-in page. The browser leaves the game and comes back to this same page.
export async function signInWithGoogle() {
  const supabase = await getClient();
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin + window.location.pathname,
      queryParams: { prompt: 'select_account' },  // always let the player pick which Google account
    },
  });
  if (error) throw error;
}

// Signs out on this device only.
export async function signOut() {
  const supabase = await getClient();
  const { error } = await supabase.auth.signOut({ scope: 'local' });
  if (error) throw error;
}

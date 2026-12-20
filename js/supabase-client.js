
const SUPABASE_URL = "https://vbekswohctuccecpogxa.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "PASTE_YOUR_PUBLISHABLE_KEY_HERE";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("KindLink connected to Supabase!");

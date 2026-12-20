
const SUPABASE_URL = "https://vbekswohctuccecpogxa.supabase.co/rest/v1/";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_kghmEWtoNPsMOrsWI-hKmQ_MZi7qN0r";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("KindLink connected to Supabase!");

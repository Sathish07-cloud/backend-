const { createClient } = require("@supabase/supabase-js");

let supabaseClient = null;

function getSupabaseConfig() {
  const supabaseUrl = process.env.SUPABASE_URL || process.env.URL;
  const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_KEY ||
    process.env.dbname;

  return { supabaseUrl, supabaseKey };
}

function getSupabase() {
  if (supabaseClient) {
    return supabaseClient;
  }

  const { supabaseUrl, supabaseKey } = getSupabaseConfig();

  if (!supabaseUrl || !supabaseKey) {
    throw new Error(
      "Missing Supabase credentials. Set SUPABASE_URL (or URL) and SUPABASE_SERVICE_ROLE_KEY (or SUPABASE_KEY / dbname) in .env",
    );
  }

  supabaseClient = createClient(supabaseUrl, supabaseKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  return supabaseClient;
}

exports.getSupabase = getSupabase;

exports.connect = async () => {
  try {
    const supabase = getSupabase();
    const { error } = await supabase
      .from("users")
      .select("id", { count: "exact", head: true });

    if (error) {
      throw new Error(error.message);
    }

    console.log("Supabase connection is successful");
  } catch (e) {
    console.log("Supabase connection failed:");
    console.log(e.message);
    process.exit(1);
  }
};

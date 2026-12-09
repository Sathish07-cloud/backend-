const { getSupabase } = require("../db/db");

const PUBLIC_USER_FIELDS = "id, email, name, status, role, created_at";

function formatUser(row, includePassword = true) {
  if (!row) return null;

  const user = {
    _id: row.id,
    id: row.id,
    email: row.email,
    name: row.name,
    status: row.status,
    role: row.role,
    createdAt: row.created_at,
  };

  if (includePassword && row.password !== undefined) {
    user.password = row.password;
  }

  return user;
}

exports.formatUser = formatUser;

exports.findById = async (id, options = {}) => {
  const { excludePassword = false } = options;
  const supabase = getSupabase();
  const columns = excludePassword ? PUBLIC_USER_FIELDS : "*";

  const { data, error } = await supabase
    .from("users")
    .select(columns)
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return formatUser(data, !excludePassword);
};

exports.findOne = async ({ email, excludeId } = {}) => {
  const supabase = getSupabase();
  let query = supabase.from("users").select("*");

  if (email !== undefined) {
    query = query.eq("email", email);
  }
  if (excludeId !== undefined) {
    query = query.neq("id", excludeId);
  }

  const { data, error } = await query.maybeSingle();
  if (error) throw new Error(error.message);
  return formatUser(data, true);
};

exports.find = async ({ role } = {}) => {
  const supabase = getSupabase();
  let query = supabase.from("users").select(PUBLIC_USER_FIELDS);

  if (role !== undefined) {
    query = query.eq("role", role);
  }

  const { data, error } = await query.order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data || []).map((row) => formatUser(row, false));
};

exports.create = async ({ email, name, password, status = true, role = "user" }) => {
  const supabase = getSupabase();
  const payload = {
    email,
    name,
    password,
    status: status === undefined ? true : status,
    role: role === undefined ? "user" : role,
  };

  const { data, error } = await supabase
    .from("users")
    .insert(payload)
    .select(PUBLIC_USER_FIELDS)
    .single();

  if (error) throw new Error(error.message);
  return formatUser(data, false);
};

exports.findByIdAndUpdate = async (id, updates, options = {}) => {
  const { excludePassword = false } = options;
  const supabase = getSupabase();
  const columns = excludePassword ? PUBLIC_USER_FIELDS : "*";

  const { data, error } = await supabase
    .from("users")
    .update(updates)
    .eq("id", id)
    .select(columns)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return formatUser(data, !excludePassword);
};

exports.findByIdAndDelete = async (id) => {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("users")
    .delete()
    .eq("id", id)
    .select(PUBLIC_USER_FIELDS)
    .maybeSingle();

  if (error) throw new Error(error.message);
  return formatUser(data, false);
};

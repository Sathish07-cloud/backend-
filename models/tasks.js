const { getSupabase } = require("../db/db");

const TASK_WITH_ASSIGNEE =
  "*, assigned_to_user:users!tasks_assigned_to_fkey(id, name, email)";

function formatTask(row) {
  if (!row) return null;

  const assignedTo = row.assigned_to_user
    ? {
        _id: row.assigned_to_user.id,
        id: row.assigned_to_user.id,
        name: row.assigned_to_user.name,
        email: row.assigned_to_user.email,
      }
    : row.assigned_to;

  return {
    _id: row.id,
    id: row.id,
    title: row.title,
    description: row.description,
    priority: row.priority,
    status: row.status,
    assignedTo,
    assignedBy: row.assigned_by,
    createdAt: row.created_at,
  };
}

function applyTaskFilters(query, filter = {}) {
  if (filter.assignedBy !== undefined) {
    query = query.eq("assigned_by", filter.assignedBy);
  }
  if (filter.assignedTo !== undefined) {
    query = query.eq("assigned_to", filter.assignedTo);
  }
  if (filter.status !== undefined) {
    query = query.eq("status", filter.status);
  }
  if (filter.priority !== undefined) {
    query = query.eq("priority", filter.priority);
  }
  return query;
}

exports.formatTask = formatTask;

exports.create = async ({
  title,
  description,
  priority = "low",
  status = "pending",
  assignedTo,
  assignedBy,
}) => {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      title,
      description,
      priority,
      status,
      assigned_to: assignedTo,
      assigned_by: assignedBy,
    })
    .select("*")
    .single();

  if (error) throw new Error(error.message);
  return formatTask(data);
};

exports.find = async (filter = {}, options = {}) => {
  const {
    populateAssignedTo = false,
    sortDesc = false,
    limit = null,
  } = options;
  const supabase = getSupabase();
  const columns = populateAssignedTo ? TASK_WITH_ASSIGNEE : "*";

  let query = supabase.from("tasks").select(columns);
  query = applyTaskFilters(query, filter);

  if (sortDesc) {
    query = query.order("created_at", { ascending: false });
  }
  if (limit !== null && limit !== undefined) {
    query = query.limit(limit);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);
  return (data || []).map(formatTask);
};

exports.countDocuments = async (filter = {}) => {
  const supabase = getSupabase();
  let query = supabase
    .from("tasks")
    .select("id", { count: "exact", head: true });
  query = applyTaskFilters(query, filter);

  const { count, error } = await query;
  if (error) throw new Error(error.message);
  return count || 0;
};

exports.findOneAndDelete = async ({ id, assignedBy }) => {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", id)
    .eq("assigned_by", assignedBy)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return formatTask(data);
};

exports.findOneAndUpdate = async ({ id, assignedTo }, { status }) => {
  const supabase = getSupabase();

  const { data, error } = await supabase
    .from("tasks")
    .update({ status })
    .eq("id", id)
    .eq("assigned_to", assignedTo)
    .select("*")
    .maybeSingle();

  if (error) throw new Error(error.message);
  return formatTask(data);
};

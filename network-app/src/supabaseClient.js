import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://jnpbxaqrazeqfyfifgnk.supabase.co";
const supabaseAnonKey = "sb_publishable_MAMMsRrc7wP1NXA8T7bTaA_yqp3mVvN";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

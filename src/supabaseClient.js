import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://kjuajawzosrdquucgjac.supabase.co";
const supabaseKey =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImtqdWFqYXd6b3NyZHF1dWNnamFjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY2NDUwMDIsImV4cCI6MjA3MjIyMTAwMn0.G5FSEjJFg47IWNLYEbXyrEpXPYoLdB5UQcHor5TBVdg";
const supabase = createClient(supabaseUrl, supabaseKey);
export default supabase;
const {createClient} = require("@supabase/supabase-js")
const dotenv = require('dotenv')

dotenv.config();

const superbaseStorageUrl = process.env.SUPABASE_STORAGE_URL;
const superbaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(superbaseStorageUrl, superbaseKey)

module.exports = supabase;
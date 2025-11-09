import { createClient } from '@supabase/supabase-js'
import bcrypt from 'bcryptjs'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

// Load environment variables from .env file
const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
dotenv.config({ path: join(__dirname, '..', '.env') })

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseServiceKey = process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing required environment variables')
  console.error('Please set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey)

async function createAdminUser() {
  const email = process.argv[2]
  const password = process.argv[3]
  const firstName = process.argv[4] || 'Admin'
  const lastName = process.argv[5] || 'User'
  const role = process.argv[6] || 'admin'

  if (!email || !password) {
    console.error('Usage: node create-admin.mjs <email> <password> [firstName] [lastName] [role]')
    console.error('Example: node create-admin.mjs admin@example.com password123 "John" "Doe" "super_admin"')
    process.exit(1)
  }

  try {
    // Hash the password
    const saltRounds = 10
    const passwordHash = await bcrypt.hash(password, saltRounds)

    // Create admin user in database
    const { data: adminUser, error: adminError } = await supabase
      .from('admin_users')
      .insert({
        email,
        password_hash: passwordHash,
        first_name: firstName,
        last_name: lastName,
        role,
        active: true
      })
      .select()
      .single()

    if (adminError) {
      console.error('Error creating admin user:', adminError)
      process.exit(1)
    }

    console.log('Admin user created successfully!')
    console.log('Email:', adminUser.email)
    console.log('Name:', adminUser.first_name, adminUser.last_name)
    console.log('Role:', adminUser.role)
    console.log('ID:', adminUser.id)

    // Create auth user
    const { data: authUser, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true
    })

    if (authError) {
      console.warn('Warning: Could not create auth user:', authError.message)
      console.log('You may need to create the auth user manually in Supabase dashboard')
    } else {
      console.log('Auth user created successfully!')
      console.log('Auth ID:', authUser.user.id)
    }

  } catch (error) {
    console.error('Unexpected error:', error)
    process.exit(1)
  }
}

createAdminUser()

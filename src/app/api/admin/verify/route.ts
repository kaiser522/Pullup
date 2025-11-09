import { createClient } from '@supabase/supabase-js'
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  const { email, password } = await request.json()
  const cookieStore = await cookies()

  console.log('process.env.NEXT_PUBLIC_SUPABASE_URL', process.env.NEXT_PUBLIC_SUPABASE_URL)
  console.log('process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY', process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY)

  const supabase = createServerClient(
    `${process.env.NEXT_PUBLIC_SUPABASE_URL}`!,
    `${process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY}`!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options)
          })
        },
      },
    }
  )

  console.log('supabase auth debugging1')

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  console.log('supabase auth debugging1')


  if (error) {
    return NextResponse.json({ error: error.message }, { status: 401 })
  }

  // CHANGED: Use createClient (not createServerClient) with service role
  // This properly bypasses RLS
  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    }
  )

  console.log('Checking admin user for email:', data.user.email)

  const { data: adminUser, error: adminError } = await supabaseAdmin
    .from('admin_users')
    .select('*')
    .eq('email', data.user.email)
    .eq('active', true)
    .maybeSingle()

  console.log('Admin query result:', { adminUser, adminError })

  if (adminError) {
    console.error('Admin query error:', adminError)
    await supabase.auth.signOut()
    return NextResponse.json(
      { error: 'Error verifying admin status', details: adminError.message },
      { status: 500 }
    )
  }

  if (!adminUser) {
    console.log('No admin user found for:', data.user.email)
    await supabase.auth.signOut()
    return NextResponse.json(
      { error: 'Unauthorized access. Admin privileges required.' },
      { status: 403 }
    )
  }

  // Update last login
  await supabaseAdmin
    .from('admin_users')
    .update({ last_login: new Date().toISOString() })
    .eq('id', adminUser.id)

  return NextResponse.json({ success: true, admin: { email: adminUser.email, role: adminUser.role } })
}
# Admin Panel Setup Guide

This guide will help you set up the secure admin panel for the PullUp website.

## Prerequisites

1. Supabase project configured with the migrations
2. Environment variables set up
3. Dependencies installed

## Database Setup

### 1. Run Migrations

First, run the database migrations to create the admin users table:

```bash
# If using Supabase CLI
supabase db push

# Or run the migration manually in Supabase SQL Editor
```

The migration file `supabase/migrations/20250121000000_create_admin_users_table.sql` will:
- Create the `admin_users` table
- Set up Row Level Security (RLS) policies
- Create appropriate indexes

### 2. Create Your First Admin User

Use the provided script to create your first admin user:

```bash
# Install dependencies first
npm install

# Create admin user
node scripts/create-admin.js admin@yourdomain.com yourpassword "Admin" "User" "super_admin"
```

Replace the parameters:
- `admin@yourdomain.com` - Admin email
- `yourpassword` - Admin password
- `Admin` - First name (optional)
- `User` - Last name (optional)  
- `super_admin` - Role (optional, defaults to "admin")

Available roles:
- `super_admin` - Full access to everything
- `admin` - Standard admin access
- `moderator` - Limited admin access

## Environment Variables

Make sure you have these environment variables set:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY=your_NEXT_PUBLIC_SUPABASE_SERVICE_ROLE_KEY
```

## Accessing the Admin Panel

1. Start your development server:
   ```bash
   npm run dev
   ```

2. Navigate to `/admin/login`
3. Use the credentials you created with the script
4. You'll be redirected to `/admin/dashboard`

## Admin Panel Features

### Dashboard (`/admin/dashboard`)
- Overview statistics
- Recent driver registrations
- Quick access to key metrics

### Driver Management (`/admin/drivers`)
- View all registered drivers
- Search and filter drivers
- View driver details
- Export driver data

### Driver Verification (`/admin/verification`)
- Review pending driver applications
- Approve or reject drivers
- View driver documents and information

### Settings (`/admin/settings`)
- Admin profile management
- Security settings
- System configuration

## Security Features

### Authentication
- Supabase Auth integration
- Secure password hashing with bcrypt
- Session management

### Authorization
- Role-based access control
- Middleware protection for admin routes
- Admin user verification

### Route Protection
- All `/admin/*` routes are protected
- Automatic redirect to login if not authenticated
- Admin role verification

## API Endpoints

### Admin APIs
- `POST /api/admin/verify-driver` - Approve/reject drivers
- `GET /api/admin/drivers` - Get drivers with filters
- `PUT /api/admin/drivers` - Update driver information
- `DELETE /api/admin/drivers` - Soft delete drivers

## Customization

### Adding New Admin Features
1. Create new pages in `src/app/admin/`
2. Add navigation items to `AdminLayout.tsx`
3. Create API endpoints in `src/app/api/admin/`
4. Update middleware if needed

### Styling
- Uses Tailwind CSS
- Responsive design
- Dark/light mode ready
- Customizable color scheme

## Troubleshooting

### Common Issues

1. **"Unauthorized" error on admin routes**
   - Check if admin user exists in `admin_users` table
   - Verify email matches between auth and admin_users
   - Ensure admin user is active

2. **Migration errors**
   - Check Supabase project permissions
   - Verify SQL syntax in migration files
   - Run migrations in correct order

3. **Login not working**
   - Verify environment variables
   - Check Supabase Auth settings
   - Ensure admin user was created properly

### Debug Steps

1. Check browser console for errors
2. Verify Supabase connection
3. Check admin_users table data
4. Test API endpoints directly

## Production Deployment

### Security Checklist
- [ ] Change default admin credentials
- [ ] Set up proper environment variables
- [ ] Enable RLS policies
- [ ] Configure HTTPS
- [ ] Set up monitoring and logging
- [ ] Regular security updates

### Environment Setup
- Use production Supabase project
- Set secure admin passwords
- Configure proper CORS settings
- Set up backup procedures

## Support

For issues or questions:
1. Check this documentation
2. Review Supabase documentation
3. Check project issues
4. Contact development team

## Updates

Keep the admin panel updated:
- Regular dependency updates
- Security patches
- Feature enhancements
- Performance optimizations

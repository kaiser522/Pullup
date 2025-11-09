import { createPageSupabaseClient } from "@/lib/supabase";
import {
  Settings as SettingsIcon,
  User,
  Shield,
  Bell,
  Database,
} from "lucide-react";

async function getAdminUser() {
  const supabase = createPageSupabaseClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    const { data: adminUser } = await supabase
      .from("admin_users")
      .select("*")
      .eq("email", user.email)
      .single();

    return adminUser;
  }

  return null;
}

export default async function AdminSettings() {
  const adminUser = await getAdminUser();

  const settingsSections = [
    {
      name: "Profile Settings",
      description: "Manage your admin profile information",
      icon: User,
      href: "/admin/settings/profile",
    },
    {
      name: "Security Settings",
      description: "Configure security and authentication settings",
      icon: Shield,
      href: "/admin/settings/security",
    },
    {
      name: "Notification Settings",
      description: "Manage email and system notifications",
      icon: Bell,
      href: "/admin/settings/notifications",
    },
    {
      name: "System Settings",
      description: "Configure system-wide settings and preferences",
      icon: Database,
      href: "/admin/settings/system",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your admin account and system preferences
        </p>
      </div>

      {/* Admin info card */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="h-12 w-12 rounded-full bg-blue-600 flex items-center justify-center">
                <span className="text-lg font-medium text-white">
                  {adminUser?.first_name[0]}
                  {adminUser?.last_name[0]}
                </span>
              </div>
            </div>
            <div className="ml-4">
              <h3 className="text-lg font-medium text-gray-900">
                {adminUser?.first_name} {adminUser?.last_name}
              </h3>
              <p className="text-sm text-gray-500">{adminUser?.email}</p>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 capitalize">
                {adminUser?.role}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Settings sections */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
        {settingsSections.map((section) => {
          const Icon = section.icon;
          return (
            <div
              key={section.name}
              className="bg-white shadow rounded-lg hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-10 w-10 rounded-md bg-blue-100 flex items-center justify-center">
                      <Icon className="h-6 w-6 text-blue-600" />
                    </div>
                  </div>
                  <div className="ml-4 flex-1">
                    <h3 className="text-lg font-medium text-gray-900">
                      {section.name}
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                      {section.description}
                    </p>
                  </div>
                </div>
                <div className="mt-4">
                  <a
                    href={section.href}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-blue-600 bg-blue-50 hover:bg-blue-100"
                  >
                    Configure
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* System information */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            System Information
          </h3>
          <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm font-medium text-gray-500">Admin Role</dt>
              <dd className="mt-1 text-sm text-gray-900 capitalize">
                {adminUser?.role}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">
                Account Status
              </dt>
              <dd className="mt-1">
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    adminUser?.active
                      ? "bg-green-100 text-green-800"
                      : "bg-red-100 text-red-800"
                  }`}
                >
                  {adminUser?.active ? "Active" : "Inactive"}
                </span>
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">Last Login</dt>
              <dd className="mt-1 text-sm text-gray-900">
                {adminUser?.last_login
                  ? new Date(adminUser.last_login).toLocaleString()
                  : "Never"}
              </dd>
            </div>
            <div>
              <dt className="text-sm font-medium text-gray-500">
                Account Created
              </dt>
              <dd className="mt-1 text-sm text-gray-900">
                {new Date(adminUser?.created_at || "").toLocaleDateString()}
              </dd>
            </div>
          </dl>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Quick Actions
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <SettingsIcon className="h-4 w-4 mr-2" />
              Change Password
            </button>
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <Bell className="h-4 w-4 mr-2" />
              Test Notifications
            </button>
            <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
              <Database className="h-4 w-4 mr-2" />
              System Health Check
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

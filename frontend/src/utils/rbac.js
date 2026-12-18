export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  sector_admin: 'Sector Admin',
  employer_admin: 'Employer Admin',
  user_admin: 'User Admin',
  viewer_admin: 'Viewer Admin (Read-Only)',
};

export const PERMISSIONS = {
  manageAdmins: ['super_admin'],
  approveJobGivers: ['super_admin', 'employer_admin'],
  approveJobs: ['super_admin', 'sector_admin'],
  blockJobSeekers: ['super_admin', 'user_admin'],
  decideApplications: ['super_admin', 'sector_admin', 'employer_admin'],
  updateSettings: ['super_admin'],
};

export const hasPermission = (role, allowedRoles = []) => {
  if (!role) return false;
  return allowedRoles.includes(role);
};

import { useState, useEffect } from 'react';
import { Users, Plus, Edit, Trash2, Shield, User as UserIcon } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import { ConfirmDialog } from './ConfirmDialog';
import { db } from '../lib/supabase';

interface UserData {
  id: string;
  name: string;
  email: string;
  role: string;
  permissions: string[];
  status: 'active' | 'inactive';
  avatar?: string;
}

export function UserManagement() {
  const toast = useToast();
  const [users, setUsers] = useState<UserData[]>([]);
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserData | null>(null);
  const [deleteUser, setDeleteUser] = useState<UserData | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'developer',
    permissions: [] as string[],
    password: ''
  });

  const roles = [
    { value: 'admin', label: 'مدیر سیستم', color: 'text-red-400' },
    { value: 'project-manager', label: 'مدیر پروژه', color: 'text-blue-400' },
    { value: 'developer', label: 'توسعه‌دهنده', color: 'text-green-400' },
    { value: 'designer', label: 'طراح', color: 'text-purple-400' },
    { value: 'viewer', label: 'مشاهده‌گر', color: 'text-gray-400' }
  ];

  const allPermissions = [
    { id: 'projects', label: 'پروژه‌ها' },
    { id: 'tasks', label: 'تسک‌ها' },
    { id: 'crm', label: 'مشتریان' },
    { id: 'finance', label: 'امور مالی' },
    { id: 'team', label: 'تیم' },
    { id: 'settings', label: 'تنظیمات' }
  ];

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await db.users.getAll();
      
      if (error) {
        console.error('Error loading users:', error);
        // استفاده از داده‌های نمونه
        setUsers([
          {
            id: '1',
            name: 'شاهرام رضایی',
            email: 'admin@loris.studio',
            role: 'admin',
            permissions: ['all'],
            status: 'active'
          },
          {
            id: '2',
            name: 'سارا احمدی',
            email: 'sara@loris.studio',
            role: 'project-manager',
            permissions: ['projects', 'tasks', 'team'],
            status: 'active'
          }
        ]);
      } else if (data) {
        setUsers(data.map(u => ({
          id: u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          permissions: ['projects', 'tasks'], // برای سادگی
          status: u.status as 'active' | 'inactive'
        })));
      }
    } catch (error) {
      console.error('Error loading users:', error);
    }
  };

  const handleOpenModal = (user?: UserData) => {
    if (user) {
      setEditingUser(user);
      setFormData({
        name: user.name,
        email: user.email,
        role: user.role,
        permissions: user.permissions,
        password: ''
      });
    } else {
      setEditingUser(null);
      setFormData({
        name: '',
        email: '',
        role: 'developer',
        permissions: [],
        password: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingUser(null);
    setFormData({
      name: '',
      email: '',
      role: 'developer',
      permissions: [],
      password: ''
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name || !formData.email) {
      toast.warning('لطفا نام و ایمیل را وارد کنید');
      return;
    }

    if (!editingUser && !formData.password) {
      toast.warning('لطفا رمز عبور را وارد کنید');
      return;
    }

    try {
      if (editingUser) {
        // ویرایش کاربر
        const { data, error } = await db.users.update(editingUser.id, {
          name: formData.name,
          email: formData.email,
          role: formData.role
        });
        
        if (error) throw error;

        setUsers(users.map(u => 
          u.id === editingUser.id 
            ? { ...u, name: formData.name, email: formData.email, role: formData.role, permissions: formData.permissions }
            : u
        ));
        toast.success('کاربر با موفقیت ویرایش شد');
      } else {
        // افزودن کاربر جدید
        const { data, error } = await db.users.create({
          name: formData.name,
          email: formData.email,
          role: formData.role,
          password: formData.password,
          status: 'active'
        });
        
        if (error) throw error;

        const newUser: UserData = data ? {
          id: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          permissions: formData.permissions,
          status: 'active'
        } : {
          id: Date.now().toString(),
          name: formData.name,
          email: formData.email,
          role: formData.role,
          permissions: formData.permissions,
          status: 'active'
        };

        setUsers([...users, newUser]);
        toast.success('کاربر جدید با موفقیت اضافه شد');
      }

      handleCloseModal();
    } catch (error: any) {
      console.error('Error saving user:', error);
      toast.error(editingUser ? 'خطا در ویرایش کاربر' : 'خطا در افزودن کاربر');
    }
  };

  const handleDelete = async (userId: string) => {
    try {
      const { error } = await db.users.delete(userId);
      
      if (error) throw error;

      setUsers(users.filter(u => u.id !== userId));
      toast.success('کاربر با موفقیت حذف شد');
    } catch (error: any) {
      console.error('Error deleting user:', error);
      toast.error('خطا در حذف کاربر');
    }
    setDeleteUser(null);
  };

  const togglePermission = (permissionId: string) => {
    if (formData.permissions.includes(permissionId)) {
      setFormData({
        ...formData,
        permissions: formData.permissions.filter(p => p !== permissionId)
      });
    } else {
      setFormData({
        ...formData,
        permissions: [...formData.permissions, permissionId]
      });
    }
  };

  const getRoleLabel = (role: string) => {
    return roles.find(r => r.value === role)?.label || role;
  };

  const getRoleColor = (role: string) => {
    return roles.find(r => r.value === role)?.color || 'text-gray-400';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h4>مدیریت کاربران</h4>
          <p className="text-sm text-[hsl(var(--color-text-secondary))] mt-1">
            {users.length} کاربر فعال
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="btn-primary flex items-center gap-2"
        >
          <Plus className="w-5 h-5" />
          <span>کاربر جدید</span>
        </button>
      </div>

      {/* Users List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {users.map((user) => (
          <div key={user.id} className="card p-4 hover:shadow-lg transition-shadow">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center text-white flex-shrink-0">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  <UserIcon className="w-6 h-6" />
                )}
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex-1 min-w-0">
                    <h5 className="truncate">{user.name}</h5>
                    <p className="text-sm text-[hsl(var(--color-text-secondary))] truncate">
                      {user.email}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => handleOpenModal(user)}
                      className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setDeleteUser(user)}
                      className="p-2 hover:bg-red-500/10 rounded-lg transition-colors text-red-500"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className={`text-sm ${getRoleColor(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                  <span className="text-xs text-[hsl(var(--color-text-tertiary))]">•</span>
                  <span className="text-xs text-[hsl(var(--color-text-tertiary))]">
                    {user.permissions.includes('all') 
                      ? 'دسترسی کامل' 
                      : `${user.permissions.length} دسترسی`
                    }
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Add/Edit User Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="card-elevated w-full max-w-2xl max-h-[90vh] overflow-y-auto custom-scrollbar animate-scale-in">
            <div className="sticky top-0 bg-[hsl(var(--color-card-elevated))] border-b border-[hsl(var(--color-border-subtle))] p-6 flex items-center justify-between">
              <h3>{editingUser ? 'ویرایش کاربر' : 'افزودن کاربر جدید'}</h3>
              <button
                onClick={handleCloseModal}
                className="p-2 hover:bg-[hsl(var(--color-bg-tertiary))] rounded-lg transition-colors"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Basic Info */}
              <div className="space-y-4">
                <h4 className="flex items-center gap-2">
                  <UserIcon className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                  اطلاعات پایه
                </h4>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2">نام و نام خانوادگی *</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="input-field"
                      placeholder="نام کامل"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm mb-2">ایمیل *</label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      className="input-field"
                      placeholder="email@example.com"
                      dir="ltr"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm mb-2">نقش *</label>
                    <select
                      value={formData.role}
                      onChange={(e) => {
                        const role = e.target.value;
                        setFormData({ 
                          ...formData, 
                          role,
                          permissions: role === 'admin' ? ['all'] : []
                        });
                      }}
                      className="input-field"
                    >
                      {roles.map(role => (
                        <option key={role.value} value={role.value}>
                          {role.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {!editingUser && (
                    <div>
                      <label className="block text-sm mb-2">رمز عبور *</label>
                      <input
                        type="password"
                        value={formData.password}
                        onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                        className="input-field"
                        placeholder="حداقل 8 کاراکتر"
                        dir="ltr"
                        minLength={8}
                      />
                    </div>
                  )}
                </div>
              </div>

              {/* Permissions */}
              {formData.role !== 'admin' && (
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-[hsl(var(--color-accent))]" />
                    دسترسی‌ها
                  </h4>

                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {allPermissions.map(permission => (
                      <label
                        key={permission.id}
                        className="flex items-center gap-2 p-3 bg-[hsl(var(--color-bg))] rounded-lg cursor-pointer hover:bg-[hsl(var(--color-bg-tertiary))] transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={formData.permissions.includes(permission.id)}
                          onChange={() => togglePermission(permission.id)}
                          className="w-4 h-4 rounded border-[hsl(var(--color-border))] text-[hsl(var(--color-accent))]"
                        />
                        <span className="text-sm">{permission.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  className="btn-primary flex-1"
                >
                  {editingUser ? 'ذخیره تغییرات' : 'افزودن کاربر'}
                </button>
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="btn-outline"
                >
                  لغو
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={deleteUser !== null}
        title="حذف کاربر"
        message={`آیا مطمئن هستید که می‌خواهید کاربر "${deleteUser?.name}" را حذف کنید؟`}
        onConfirm={() => {
          if (deleteUser) handleDelete(deleteUser.id);
        }}
        onCancel={() => setDeleteUser(null)}
      />
    </div>
  );
}
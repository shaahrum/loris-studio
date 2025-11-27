import { createClient } from '@supabase/supabase-js';

// 🔑 اطلاعات Supabase
const supabaseUrl = 'https://eewyzibbjncfuvzkgfay.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImVld3l6aWJiam5jZnV2emtnZmF5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQxODI4ODAsImV4cCI6MjA3OTc1ODg4MH0.-leVDcO3PTZo8J_AlnlKbUxXm7ImqEZkp0cYNhZX6is';

export const isSupabaseConfigured = 
  supabaseUrl !== 'YOUR_SUPABASE_URL' && 
  supabaseAnonKey !== 'YOUR_SUPABASE_ANON_KEY' &&
  supabaseUrl.startsWith('https://');

const tempUrl = 'https://example.supabase.co';
const tempKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV4YW1wbGUiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYxMjM0NTY3OCwiZXhwIjoxOTI3OTIxNjc4fQ.example';

export const supabase = createClient(
  isSupabaseConfigured ? supabaseUrl : tempUrl,
  isSupabaseConfigured ? supabaseAnonKey : tempKey
);

// 🔄 Helper function برای ترکیب داده‌های Supabase با localStorage
function mergePaymentsWithLocalStorage(payments: any[]) {
  try {
    const stored = localStorage.getItem('loris_payments_extended');
    if (!stored) return payments;
    
    const paymentsExt = JSON.parse(stored);
    
    return payments.map(payment => {
      const extData = paymentsExt[payment.id];
      if (extData) {
        return {
          ...payment,
          ...extData,
          // اولویت با داده‌های اصلی Supabase
          id: payment.id,
          amount: payment.amount,
          status: payment.status,
          created_at: payment.created_at,
        };
      }
      return payment;
    });
  } catch (e) {
    console.error('Error merging payments with localStorage:', e);
    return payments;
  }
}

// 🔄 Helper function برای ترکیب contracts با localStorage (برای فیلد description)
function mergeContractsWithLocalStorage(contracts: any[]) {
  try {
    const stored = localStorage.getItem('loris_contracts_extended');
    if (!stored) return contracts;
    
    const contractsExt = JSON.parse(stored);
    
    return contracts.map(contract => {
      const extData = contractsExt[contract.id];
      if (extData) {
        return {
          ...contract,
          description: extData.description || contract.description || '',
        };
      }
      return contract;
    });
  } catch (e) {
    console.error('Error merging contracts with localStorage:', e);
    return contracts;
  }
}

// 🔄 Helper function برای ترکیب team_members با localStorage (فقط برای فیلدهای اضافی)
function mergeTeamMembersWithLocalStorage(members: any[]) {
  try {
    const stored = localStorage.getItem('loris_team_members_extended');
    if (!stored) return members;
    
    const membersExt = JSON.parse(stored);
    
    return members.map(member => {
      const extData = membersExt[member.id];
      if (extData) {
        return {
          ...member,
          // فقط فیلدهای واقعاً اضافی که در جدول Supabase نیستن
          avatar: extData.avatar || member.avatar || '',
          skills: extData.skills || member.skills || '',
          bio: extData.bio || member.bio || '',
          status: extData.status || member.status || 'active',
        };
      }
      // اضافه کردن فیلدهای پیش‌فرض
      return {
        ...member,
        status: member.status || 'active',
      };
    });
  } catch (e) {
    console.error('Error merging team_members with localStorage:', e);
    return members;
  }
}

// 🔄 Helper function برای نرمال‌سازی status جلسات (تبدیل pending به scheduled)
function normalizeStatus(status: string | undefined | null): string {
  if (!status || status === 'pending') return 'scheduled';
  return status;
}

// 🔄 Helper function برای ترکیب جلسات با localStorage (برای فیلدهای minutes و status)
function mergeMeetingsWithLocalStorage(meetings: any[]) {
  try {
    const stored = localStorage.getItem('loris_meetings_extended');
    const meetingsExt = stored ? JSON.parse(stored) : {};
    
    console.log('📦 localStorage meetings_extended:', meetingsExt);
    
    return meetings.map(meeting => {
      const extData = meetingsExt[meeting.id];
      const rawStatus = extData?.status || meeting.status;
      const normalizedStatus = normalizeStatus(rawStatus);
      
      console.log(`🔄 Meeting ${meeting.id}: rawStatus="${rawStatus}" → normalized="${normalizedStatus}"`);
      
      return {
        ...meeting,
        minutes: extData?.minutes || meeting.minutes || '',
        status: normalizedStatus,
      };
    });
  } catch (e) {
    console.error('Error merging meetings with localStorage:', e);
    // حتی اگه خطا داشتیم، همیشه status پیش‌فرض رو برگردون
    return meetings.map(meeting => ({
      ...meeting,
      status: normalizeStatus(meeting.status),
      minutes: meeting.minutes || '',
    }));
  }
}

// Helper functions برای کار راحت‌تر با دیتابیس
export const db = {
  // مشتریان
  customers: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .order('created_at', { ascending: false });
      return { data, error };
    },
    
    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },
    
    create: async (customer: any) => {
      const { data, error } = await supabase
        .from('customers')
        .insert(customer)
        .select()
        .single();
      return { data, error };
    },
    
    update: async (id: string, updates: any) => {
      // 🔥 اگه دیتابیس وضعیت جدید رو نداره، از localStorage استفاده می‌کنیم
      if (updates.status && !['active', 'inactive', 'lead'].includes(updates.status)) {
        console.log(`📦 Status "${updates.status}" will be stored in localStorage`);
        
        // ذخیره در localStorage
        const stored = localStorage.getItem('loris_customers');
        if (stored) {
          try {
            const customers = JSON.parse(stored);
            const index = customers.findIndex((c: any) => c.id === id);
            if (index !== -1) {
              customers[index] = { ...customers[index], ...updates };
              localStorage.setItem('loris_customers', JSON.stringify(customers));
            }
          } catch (e) {
            console.error('Error updating localStorage:', e);
          }
        }
        
        // برگشت موفقیت برای UI
        return { data: { id, ...updates }, error: null };
      }
      
      const { data, error } = await supabase
        .from('customers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },
    
    delete: async (id: string) => {
      const { error } = await supabase
        .from('customers')
        .delete()
        .eq('id', id);
      return { error };
    }
  },
  
  // پروژه‌ها
  projects: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .order('created_at', { ascending: false });
      return { data, error };
    },
    
    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('projects')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },
    
    create: async (project: any) => {
      const { data, error } = await supabase
        .from('projects')
        .insert(project)
        .select()
        .single();
      return { data, error };
    },
    
    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('projects')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },
    
    delete: async (id: string) => {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', id);
      return { error };
    }
  },
  
  // تسک‌ها
  tasks: {
    getByProject: async (projectId: string) => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false });
      return { data, error };
    },

    getAll: async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('created_at', { ascending: false });
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },
    
    create: async (task: any) => {
      const { data, error } = await supabase
        .from('tasks')
        .insert(task)
        .select()
        .single();
      return { data, error };
    },
    
    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('tasks')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('tasks')
        .delete()
        .eq('id', id);
      return { error };
    }
  },
  
  // اعضای تیم
  team: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('name', { ascending: true });
      return { data, error };
    },
    
    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },
    
    create: async (member: any) => {
      const { data, error } = await supabase
        .from('team_members')
        .insert(member)
        .select()
        .single();
      return { data, error };
    },

    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('team_members')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', id);
      return { error };
    }
  },

  // Alias برای team
  teamMembers: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .order('name', { ascending: true });
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeTeamMembersWithLocalStorage(data);
        return { data: extendedData, error };
      }
      
      return { data, error };
    },
    
    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('team_members')
        .select('*')
        .eq('id', id)
        .single();
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeTeamMembersWithLocalStorage([data]);
        return { data: extendedData[0], error };
      }
      
      return { data, error };
    },
    
    create: async (member: any) => {
      // لیست role های معتبر در Supabase
      const validRoles = ['developer', 'designer', 'product-designer', 'digital-marketer', 'project-manager', 'admin', 'viewer'];
      
      // فیلدهای پایه که در جدول Supabase هستند
      const baseFields: any = {
        id: member.id,
        name: member.name,
        role: member.role && validRoles.includes(member.role) ? member.role : 'developer',
        email: member.email || `member-${member.id}@loris.local`, // مقدار پیش‌فرض برای email
        salary: member.salary || null,
        hire_date: member.hire_date || null,
        created_at: member.created_at,
      };
      
      // اگه phone در جدول هست، اضافه کن
      if (member.phone) {
        baseFields.phone = member.phone;
      }
      
      // فیلدهای اضافی که باید در localStorage ذخیره شوند (بدون avatar برای جلوگیری از QuotaExceeded)
      const extendedFields: any = {
        skills: member.skills || '',
        bio: member.bio || '',
        status: member.status || 'active',
      };
      
      // فقط اگه avatar کوچیک باشه (URL یا base64 کوچک)، ذخیره کن
      if (member.avatar && member.avatar.length < 10000) {
        extendedFields.avatar = member.avatar;
      }
      
      // ذخیره فیلدهای اضافی در localStorage
      try {
        const stored = localStorage.getItem('loris_team_members_extended');
        const membersExt = stored ? JSON.parse(stored) : {};
        membersExt[member.id] = extendedFields;
        localStorage.setItem('loris_team_members_extended', JSON.stringify(membersExt));
        console.log('💾 Extended fields saved to localStorage for member:', member.id);
      } catch (e) {
        console.error('Error saving extended fields to localStorage:', e);
        // در ��ورت خطا، حداقل بدون avatar ذخیره کن
        try {
          const stored = localStorage.getItem('loris_team_members_extended');
          const membersExt = stored ? JSON.parse(stored) : {};
          membersExt[member.id] = {
            skills: member.skills || '',
            bio: member.bio || '',
            status: member.status || 'active',
          };
          localStorage.setItem('loris_team_members_extended', JSON.stringify(membersExt));
          console.log('💾 Extended fields saved without avatar');
        } catch (err) {
          console.error('Failed to save even without avatar:', err);
        }
      }
      
      // ارسال فقط فیلدهای پایه به Supabase
      const { data, error } = await supabase
        .from('team_members')
        .insert(baseFields)
        .select()
        .single();
      
      // اگر خطای constraint داد (نقش در دیتابیس تعریف نشده)، در localStorage ذخیره کن
      if (error && error.code === '23514') {
        console.log('⚠️ Role constraint error, saving to localStorage only');
        try {
          const fullMemberData = { ...baseFields, ...extendedFields };
          const stored = localStorage.getItem('loris_team_members');
          const members = stored ? JSON.parse(stored) : [];
          members.push(fullMemberData);
          localStorage.setItem('loris_team_members', JSON.stringify(members));
          return { data: fullMemberData, error: null }; // بدون خطا برگردون
        } catch (e) {
          console.error('Failed to save to localStorage:', e);
          return { data: null, error };
        }
      }
      
      // ترکیب با فیلدهای اضافی برای برگشت
      if (data) {
        return { data: { ...data, ...extendedFields }, error };
      }
      
      return { data, error };
    },

    update: async (id: string, updates: any) => {
      // لیست role های معتبر
      const validRoles = ['developer', 'designer', 'product-designer', 'digital-marketer', 'project-manager', 'admin', 'viewer'];
      
      // فیلدهای پایه که در جدول Supabase هستند
      const baseFields: any = {};
      if (updates.name !== undefined) baseFields.name = updates.name;
      if (updates.role !== undefined) {
        baseFields.role = validRoles.includes(updates.role) ? updates.role : updates.role; // حتی اگه در لیست نباشه، همون رو ذخیره کن
      }
      if (updates.salary !== undefined) baseFields.salary = updates.salary;
      if (updates.hire_date !== undefined) baseFields.hire_date = updates.hire_date;
      if (updates.email !== undefined) baseFields.email = updates.email;
      if (updates.phone !== undefined) baseFields.phone = updates.phone;
      
      // فیلدهای اضافی که باید در localStorage ذخیره شوند
      const extendedFields: any = {};
      if (updates.skills !== undefined) extendedFields.skills = updates.skills;
      if (updates.bio !== undefined) extendedFields.bio = updates.bio;
      if (updates.status !== undefined) extendedFields.status = updates.status;
      
      // فقط اگه avatar کوچیک باشه (URL یا base64 کوچک)، ذخیره کن
      if (updates.avatar !== undefined && updates.avatar.length < 10000) {
        extendedFields.avatar = updates.avatar;
      }
      
      // اگه فیلدهای اضافی وجود داره، ذخیره در localStorage
      if (Object.keys(extendedFields).length > 0) {
        try {
          const stored = localStorage.getItem('loris_team_members_extended');
          const membersExt = stored ? JSON.parse(stored) : {};
          membersExt[id] = { ...(membersExt[id] || {}), ...extendedFields };
          localStorage.setItem('loris_team_members_extended', JSON.stringify(membersExt));
          console.log('💾 Extended fields updated in localStorage for member:', id);
        } catch (e) {
          console.error('Error updating extended fields in localStorage:', e);
          // در صورت خطا، بدون avatar ذخیره کن
          try {
            const stored = localStorage.getItem('loris_team_members_extended');
            const membersExt = stored ? JSON.parse(stored) : {};
            const fieldsWithoutAvatar = { ...extendedFields };
            delete fieldsWithoutAvatar.avatar;
            membersExt[id] = { ...(membersExt[id] || {}), ...fieldsWithoutAvatar };
            localStorage.setItem('loris_team_members_extended', JSON.stringify(membersExt));
            console.log('💾 Extended fields updated without avatar');
          } catch (err) {
            console.error('Failed to save even without avatar:', err);
          }
        }
      }
      
      // اگه فیلد پایه‌ای برای آپدیت نداریم، فقط موفقیت برگردون
      if (Object.keys(baseFields).length === 0) {
        return { data: { id, ...updates }, error: null };
      }
      
      // آپدیت فیلدهای پایه در Supabase
      const { data, error } = await supabase
        .from('team_members')
        .update(baseFields)
        .eq('id', id)
        .select()
        .single();
      
      // اگر خطای constraint داد، در localStorage آپدیت کن
      if (error && error.code === '23514') {
        console.log('⚠️ Role constraint error on update, updating localStorage only');
        try {
          const stored = localStorage.getItem('loris_team_members');
          const members = stored ? JSON.parse(stored) : [];
          const index = members.findIndex((m: any) => m.id === id);
          if (index !== -1) {
            members[index] = { ...members[index], ...baseFields, ...extendedFields };
            localStorage.setItem('loris_team_members', JSON.stringify(members));
            return { data: members[index], error: null };
          }
        } catch (e) {
          console.error('Failed to update in localStorage:', e);
        }
      }
      
      // ترکیب با فیلدهای اضافی برای برگشت
      if (data) {
        return { data: { ...data, ...extendedFields }, error };
      }
      
      return { data, error };
    },

    delete: async (id: string) => {
      // حذف از localStorage هم
      try {
        const stored = localStorage.getItem('loris_team_members_extended');
        if (stored) {
          const membersExt = JSON.parse(stored);
          delete membersExt[id];
          localStorage.setItem('loris_team_members_extended', JSON.stringify(membersExt));
          console.log('🗑️ Extended fields deleted from localStorage for member:', id);
        }
      } catch (e) {
        console.error('Error deleting extended fields from localStorage:', e);
      }
      
      const { error } = await supabase
        .from('team_members')
        .delete()
        .eq('id', id);
      return { error };
    }
  },
  
  // قراردادها
  contracts: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .order('created_at', { ascending: false });
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeContractsWithLocalStorage(data);
        return { data: extendedData, error };
      }
      
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('contracts')
        .select('*')
        .eq('id', id)
        .single();
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeContractsWithLocalStorage([data]);
        return { data: extendedData[0], error };
      }
      
      return { data, error };
    },
    
    create: async (contract: any) => {
      // جدا کردن description از باقی فیلدها (چون در دیتابیس Supabase نیست)
      const { description, ...contractData } = contract;
      
      console.log('📝 Creating contract without description field:', contractData);
      
      const { data, error } = await supabase
        .from('contracts')
        .insert(contractData)
        .select()
        .single();
      
      // ذ��یره description در localStorage
      if (data && description !== undefined) {
        try {
          const stored = localStorage.getItem('loris_contracts_extended') || '{}';
          const contractsExt = JSON.parse(stored);
          contractsExt[data.id] = { 
            description: description || ''
          };
          localStorage.setItem('loris_contracts_extended', JSON.stringify(contractsExt));
          console.log('✅ Contract description saved to localStorage');
        } catch (e) {
          console.error('Error saving to localStorage:', e);
        }
      }
      
      return { data: data ? { ...data, description } : data, error };
    },

    update: async (id: string, updates: any) => {
      // جدا کردن description از باقی فیلدها
      const { description, ...contractData } = updates;
      
      console.log('📝 Updating contract without description field:', contractData);
      
      const { data, error } = await supabase
        .from('contracts')
        .update(contractData)
        .eq('id', id)
        .select()
        .single();
      
      // ذخیره/آپدیت description در localStorage
      if (!error && description !== undefined) {
        try {
          const stored = localStorage.getItem('loris_contracts_extended') || '{}';
          const contractsExt = JSON.parse(stored);
          
          // حفظ داده‌های قبلی و فقط آپدیت فیلدهای جدید
          const existingData = contractsExt[id] || {};
          contractsExt[id] = {
            ...existingData,
            description: description || '',
          };
          
          localStorage.setItem('loris_contracts_extended', JSON.stringify(contractsExt));
          console.log('✅ Contract description updated in localStorage');
        } catch (e) {
          console.error('Error updating in localStorage:', e);
        }
      }
      
      return { data: data ? { ...data, description } : data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('contracts')
        .delete()
        .eq('id', id);
      
      // حذف از localStorage هم
      if (!error) {
        try {
          const stored = localStorage.getItem('loris_contracts_extended');
          if (stored) {
            const contractsExt = JSON.parse(stored);
            delete contractsExt[id];
            localStorage.setItem('loris_contracts_extended', JSON.stringify(contractsExt));
          }
        } catch (e) {
          console.error('Error removing from localStorage:', e);
        }
      }
      
      return { error };
    }
  },
  
  // پرداخت‌ها
  payments: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('due_date', { ascending: false });
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergePaymentsWithLocalStorage(data);
        return { data: extendedData, error };
      }
      
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('id', id)
        .single();
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergePaymentsWithLocalStorage([data]);
        return { data: extendedData[0], error };
      }
      
      return { data, error };
    },

    getByProject: async (projectId: string) => {
      // چون فیلد project_id در جدول payments موجود نیست،
      // از localStorage استفاده می‌کنیم برای فیلتر کردن
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .order('due_date', { ascending: false });
      
      if (error) return { data: null, error };
      
      // ترکیب با داده‌های localStorage
      const extendedData = mergePaymentsWithLocalStorage(data || []);
      
      // فیلتر کردن بر اساس project_id از localStorage
      const filtered = extendedData.filter(payment => payment.project_id === projectId);
      
      return { data: filtered, error: null };
    },
    
    getPending: async () => {
      const { data, error } = await supabase
        .from('payments')
        .select('*')
        .eq('status', 'pending')
        .order('due_date', { ascending: true });
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergePaymentsWithLocalStorage(data);
        return { data: extendedData, error };
      }
      
      return { data, error };
    },

    create: async (payment: any) => {
      const { data, error } = await supabase
        .from('payments')
        .insert(payment)
        .select()
        .single();
      return { data, error };
    },

    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('payments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('payments')
        .delete()
        .eq('id', id);
      
      // حذف از localStorage هم
      if (!error) {
        try {
          const storedPayments = localStorage.getItem('loris_payments_extended');
          if (storedPayments) {
            const paymentsExt = JSON.parse(storedPayments);
            delete paymentsExt[id];
            localStorage.setItem('loris_payments_extended', JSON.stringify(paymentsExt));
          }
        } catch (e) {
          console.error('Error removing from localStorage:', e);
        }
      }
      
      return { error };
    }
  },
  
  // ایده‌ها
  ideas: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('ideas')
        .select('*')
        .order('created_at', { ascending: false });
      return { data, error };
    },
    
    create: async (idea: any) => {
      const { data, error } = await supabase
        .from('ideas')
        .insert(idea)
        .select()
        .single();
      return { data, error };
    },
    
    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('ideas')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },
    
    delete: async (id: string) => {
      const { error } = await supabase
        .from('ideas')
        .delete()
        .eq('id', id);
      return { error };
    }
  },
  
  // محصولات
  products: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });
      return { data, error };
    },
    
    create: async (product: any) => {
      const { data, error } = await supabase
        .from('products')
        .insert(product)
        .select()
        .single();
      return { data, error };
    },
    
    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('products')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },
    
    delete: async (id: string) => {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', id);
      return { error };
    }
  },

  // حقوق و دستمزد
  salaries: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('salaries')
        .select('*')
        .order('payment_month', { ascending: false });
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('salaries')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },

    getByMember: async (memberId: string) => {
      const { data, error } = await supabase
        .from('salaries')
        .select('*')
        .eq('team_member_id', memberId)
        .order('payment_month', { ascending: false });
      return { data, error };
    },

    create: async (salary: any) => {
      const { data, error } = await supabase
        .from('salaries')
        .insert(salary)
        .select()
        .single();
      return { data, error };
    },

    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('salaries')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('salaries')
        .delete()
        .eq('id', id);
      return { error };
    }
  },

  // گزارش کارها
  workReports: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('work_reports')
        .select('*')
        .order('report_date', { ascending: false });
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('work_reports')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },

    getByMember: async (memberId: string) => {
      const { data, error } = await supabase
        .from('work_reports')
        .select('*')
        .eq('team_member_id', memberId)
        .order('report_date', { ascending: false });
      return { data, error };
    },

    getByDateRange: async (startDate: string, endDate: string) => {
      const { data, error } = await supabase
        .from('work_reports')
        .select('*')
        .gte('report_date', startDate)
        .lte('report_date', endDate)
        .order('report_date', { ascending: false });
      return { data, error };
    },

    create: async (report: any) => {
      const { data, error } = await supabase
        .from('work_reports')
        .insert(report)
        .select()
        .single();
      return { data, error };
    },

    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('work_reports')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('work_reports')
        .delete()
        .eq('id', id);
      return { error };
    }
  },

  // تنظیمات
  settings: {
    get: async (key: string) => {
      const { data, error } = await supabase
        .from('settings')
        .select('*')
        .eq('key', key)
        .single();
      return { data, error };
    },

    getAll: async () => {
      const { data, error } = await supabase
        .from('settings')
        .select('*');
      return { data, error };
    },

    upsert: async (key: string, value: any) => {
      const { data, error } = await supabase
        .from('settings')
        .upsert({ key, value, updated_at: new Date().toISOString() })
        .select()
        .single();
      return { data, error };
    }
  },

  // جلسات
  meetings: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .order('date', { ascending: false });
      
      console.log('🔍 Raw meetings from Supabase:', data);
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeMeetingsWithLocalStorage(data);
        console.log('🔍 Meetings after merge with localStorage:', extendedData);
        return { data: extendedData, error };
      }
      
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .eq('id', id)
        .single();
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeMeetingsWithLocalStorage([data]);
        return { data: extendedData[0], error };
      }
      
      return { data, error };
    },

    getByProject: async (projectId: string) => {
      // ⚠️ meetings table does NOT have project_id column
      // Getting all meetings and filtering in memory
      const { data, error } = await supabase
        .from('meetings')
        .select('*')
        .order('date', { ascending: false });
      
      // ترکیب با داده‌های localStorage
      if (data) {
        const extendedData = mergeMeetingsWithLocalStorage(data);
        // فیلتر در حافظه بر اساس localStorage metadata
        // اگر meeting ها project_id در localStorage دارند
        return { data: extendedData, error };
      }
      
      return { data, error };
    },

    create: async (meeting: any) => {
      // جدا کردن minutes از باقی فیلدها (چون در دیتابیس نیست)
      // status رو نگه می‌داریم چون احتمالاً در دیتابیس هست
      const { minutes, ...meetingData } = meeting;
      
      // نرمال‌سازی status قبل از ارسال
      if (meetingData.status) {
        meetingData.status = normalizeStatus(meetingData.status);
      }
      
      console.log('📤 Sending meeting data to Supabase:', meetingData);
      
      const { data, error } = await supabase
        .from('meetings')
        .insert(meetingData)
        .select()
        .single();
      
      if (error) {
        console.error('❌ Supabase error:', error);
      }
      
      // ذخیره minutes در localStorage
      if (data) {
        try {
          const stored = localStorage.getItem('loris_meetings_extended') || '{}';
          const meetingsExt = JSON.parse(stored);
          meetingsExt[data.id] = { 
            minutes: minutes || '',
            status: data.status || 'scheduled'
          };
          localStorage.setItem('loris_meetings_extended', JSON.stringify(meetingsExt));
          console.log(`✅ Meeting created with status: ${data.status}`);
        } catch (e) {
          console.error('Error saving to localStorage:', e);
        }
      }
      
      return { data: data ? { ...data, minutes } : data, error };
    },

    update: async (id: string, updates: any) => {
      // جدا کردن minutes از باقی فیلدها
      const { minutes, ...meetingData } = updates;
      
      // نرمال‌سازی status قبل از ارسال
      if (meetingData.status) {
        meetingData.status = normalizeStatus(meetingData.status);
      }
      
      console.log('📤 Updating meeting in Supabase:', meetingData);
      
      const { data, error } = await supabase
        .from('meetings')
        .update(meetingData)
        .eq('id', id)
        .select()
        .single();
      
      if (error) {
        console.error('❌ Supabase update error:', error);
      }
      
      // ذخیره/آپدیت minutes در localStorage
      if (!error) {
        try {
          const stored = localStorage.getItem('loris_meetings_extended') || '{}';
          const meetingsExt = JSON.parse(stored);
          
          // حفظ داده‌های قبلی و فقط آپدیت فیلدهای جدید
          const existingData = meetingsExt[id] || {};
          meetingsExt[id] = {
            ...existingData,
            ...(minutes !== undefined && { minutes }),
            status: data?.status || existingData.status || 'scheduled',
          };
          
          localStorage.setItem('loris_meetings_extended', JSON.stringify(meetingsExt));
          console.log(`✅ Meeting updated with status: ${data?.status}`);
        } catch (e) {
          console.error('Error updating in localStorage:', e);
        }
      }
      
      return { data: data ? { ...data, minutes } : data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('meetings')
        .delete()
        .eq('id', id);
      
      // حذف از localStorage هم
      if (!error) {
        try {
          const stored = localStorage.getItem('loris_meetings_extended');
          if (stored) {
            const meetingsExt = JSON.parse(stored);
            delete meetingsExt[id];
            localStorage.setItem('loris_meetings_extended', JSON.stringify(meetingsExt));
          }
        } catch (e) {
          console.error('Error removing from localStorage:', e);
        }
      }
      
      return { error };
    }
  },

  // فعالیت‌های مشتریان
  activities: {
    getByCustomer: async (customerId: string) => {
      const { data, error } = await supabase
        .from('activities')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false });
      return { data, error };
    },

    create: async (activity: any) => {
      const { data, error } = await supabase
        .from('activities')
        .insert(activity)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id);
      return { error };
    }
  },

  // کاربران
  users: {
    getAll: async () => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .order('name', { ascending: true });
      return { data, error };
    },

    getById: async (id: string) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', id)
        .single();
      return { data, error };
    },

    getByEmail: async (email: string) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .single();
      return { data, error };
    },

    login: async (email: string, password: string) => {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .eq('status', 'active')
        .single();
      return { data, error };
    },

    create: async (user: any) => {
      const { data, error } = await supabase
        .from('users')
        .insert(user)
        .select()
        .single();
      return { data, error };
    },

    update: async (id: string, updates: any) => {
      const { data, error } = await supabase
        .from('users')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
      return { data, error };
    },

    delete: async (id: string) => {
      const { error } = await supabase
        .from('users')
        .delete()
        .eq('id', id);
      return { error };
    }
  },

  // فایل‌های پروژه (با Dual Storage: KV Store + localStorage fallback)
  files: {
    getAll: async () => {
      try {
        // تلاش برای دریافت از KV Store (از طریق Backend)
        const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/files`,
          { headers: { 'Authorization': `Bearer ${publicAnonKey}` } }
        );
        
        if (response.ok) {
          const files = await response.json();
          return { data: files, error: null };
        }
      } catch (e) {
        console.log('⚠️ KV Store not available, using localStorage');
      }
      
      // Fallback: localStorage
      const stored = localStorage.getItem('loris_files');
      const data = stored ? JSON.parse(stored) : [];
      return { data, error: null };
    },

    getById: async (id: string) => {
      const { data: allFiles } = await db.files.getAll();
      const file = allFiles?.find((f: any) => f.id === id);
      return { data: file || null, error: file ? null : { message: 'File not found' } };
    },

    getByProject: async (projectId: string) => {
      const { data: allFiles } = await db.files.getAll();
      const filtered = allFiles?.filter((f: any) => f.project_id === projectId) || [];
      return { data: filtered, error: null };
    },

    create: async (file: any) => {
      const newFile = {
        ...file,
        id: file.id || crypto.randomUUID(),
        uploaded_at: file.uploaded_at || new Date().toISOString(),
      };
      
      try {
        // تلاش برای ذخیره در KV Store (از طریق Backend)
        const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/files`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(newFile),
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          console.log('✅ File metadata saved to KV Store');
          return { data, error: null };
        }
      } catch (e) {
        console.log('⚠️ KV Store not available, using localStorage');
      }
      
      // Fallback: localStorage
      const stored = localStorage.getItem('loris_files');
      const files = stored ? JSON.parse(stored) : [];
      files.push(newFile);
      localStorage.setItem('loris_files', JSON.stringify(files));
      return { data: newFile, error: null };
    },

    update: async (id: string, updates: any) => {
      try {
        // تلاش برای آپدیت در KV Store
        const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/files/${id}`,
          {
            method: 'PUT',
            headers: {
              'Authorization': `Bearer ${publicAnonKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(updates),
          }
        );
        
        if (response.ok) {
          const data = await response.json();
          return { data, error: null };
        }
      } catch (e) {
        console.log('⚠️ KV Store not available, using localStorage');
      }
      
      // Fallback: localStorage
      const stored = localStorage.getItem('loris_files');
      const files = stored ? JSON.parse(stored) : [];
      const index = files.findIndex((f: any) => f.id === id);
      if (index !== -1) {
        files[index] = { ...files[index], ...updates };
        localStorage.setItem('loris_files', JSON.stringify(files));
        return { data: files[index], error: null };
      }
      return { data: null, error: { message: 'File not found' } };
    },

    delete: async (id: string) => {
      try {
        // تلاش برای حذف از KV Store
        const { projectId, publicAnonKey } = await import('../utils/supabase/info.tsx');
        const response = await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-7bc9c930/files/${id}`,
          {
            method: 'DELETE',
            headers: { 'Authorization': `Bearer ${publicAnonKey}` },
          }
        );
        
        if (response.ok) {
          return { error: null };
        }
      } catch (e) {
        console.log('⚠️ KV Store not available, using localStorage');
      }
      
      // Fallback: localStorage
      const stored = localStorage.getItem('loris_files');
      const files = stored ? JSON.parse(stored) : [];
      const filtered = files.filter((f: any) => f.id !== id);
      localStorage.setItem('loris_files', JSON.stringify(filtered));
      return { error: null };
    }
  },

  // 📤 Storage - آپلود فایل‌ها
  storage: {
    // آپلود عکس آواتار
    uploadAvatar: async (file: File): Promise<{ url: string | null; error: any }> => {
      try {
        // بررسی نوع فایل
        if (!file.type.startsWith('image/')) {
          return { url: null, error: { message: 'فایل باید یک تصویر باشد' } };
        }

        // بررسی حجم فایل (حداکثر 2MB)
        if (file.size > 2 * 1024 * 1024) {
          return { url: null, error: { message: 'حجم فایل نباید بیشتر از 2 مگابایت باشد' } };
        }

        // اگر Supabase پیکربندی شده، سعی کن از Storage استفاده کنی
        if (isSupabaseConfigured) {
          try {
            // ایجاد نام یونیک برای فایل
            const fileExt = file.name.split('.').pop();
            const fileName = `${crypto.randomUUID()}.${fileExt}`;
            const filePath = `avatars/${fileName}`;

            // بررسی وجود bucket
            const { data: buckets } = await supabase.storage.listBuckets();
            const bucketExists = buckets?.some(bucket => bucket.name === 'loris-avatars-7bc9c930');
            
            if (!bucketExists) {
              console.warn('⚠️ Bucket does not exist. Please create "loris-avatars-7bc9c930" bucket in Supabase Storage.');
              console.warn('⚠️ Falling back to base64 storage in localStorage');
              // ادامه به روش base64
            } else {
              // آپلود فایل
              const { data, error } = await supabase.storage
                .from('loris-avatars-7bc9c930')
                .upload(filePath, file, {
                  cacheControl: '3600',
                  upsert: false
                });

              if (!error && data) {
                // دریافت URL عمومی
                const { data: { publicUrl } } = supabase.storage
                  .from('loris-avatars-7bc9c930')
                  .getPublicUrl(filePath);

                console.log('✅ Avatar uploaded successfully to Supabase Storage:', publicUrl);
                return { url: publicUrl, error: null };
              }
            }
          } catch (storageError) {
            console.warn('⚠️ Supabase Storage upload failed, falling back to base64:', storageError);
            // ادامه به روش base64
          }
        }

        // Fallback: تبدیل به base64 بدون ذخیره در localStorage (برای جلوگیری از QuotaExceeded)
        return new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64String = reader.result as string;
            console.log('✅ Avatar converted to base64 (not stored in localStorage)');
            resolve({ url: base64String, error: null });
          };
          reader.onerror = () => {
            resolve({ url: null, error: { message: 'خطا در خواندن فایل' } });
          };
          reader.readAsDataURL(file);
        });
      } catch (error) {
        console.error('Error in uploadAvatar:', error);
        return { url: null, error };
      }
    },

    // حذف عکس آواتار
    deleteAvatar: async (url: string): Promise<{ error: any }> => {
      try {
        // اگر URL از Supabase Storage است
        if (url.includes('/storage/v1/object/public/loris-avatars-7bc9c930/')) {
          if (!isSupabaseConfigured) {
            return { error: null };
          }

          const urlParts = url.split('/storage/v1/object/public/loris-avatars-7bc9c930/');
          if (urlParts.length < 2) {
            return { error: { message: 'Invalid URL' } };
          }

          const filePath = urlParts[1];

          const { error } = await supabase.storage
            .from('loris-avatars-7bc9c930')
            .remove([filePath]);

          if (error) {
            console.error('Error deleting file:', error);
            return { error };
          }

          console.log('✅ Avatar deleted successfully from Supabase Storage');
          return { error: null };
        }
        
        // اگر base64 است، از localStorage حذف نمی‌کنیم چون ممکنه در چند جا استفاده شده باشه
        console.log('✅ Avatar removal skipped (base64 or external URL)');
        return { error: null };
      } catch (error) {
        console.error('Error in deleteAvatar:', error);
        return { error };
      }
    }
  }
};

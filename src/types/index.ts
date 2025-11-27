export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  location?: string;
  phone?: string;
  bio?: string;
}

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'lead' | 'follow-up' | 'reminder';
  stage: 'qualification' | 'proposal' | 'negotiation' | 'closed';
  value?: number;
  assignedTo: string;
  createdAt: string;
  brief?: string;
  notes?: string;
}

export interface Project {
  id: string;
  name: string;
  customer: string;
  status: 'planning' | 'in-progress' | 'review' | 'completed' | 'on-hold';
  progress: number;
  startDate: string;
  endDate: string;
  budget: number;
  team: string[];
  description?: string;
}

export interface Meeting {
  id: string;
  title: string;
  date: string;
  time: string;
  duration: number;
  attendees: string[];
  location?: string;
  type: 'internal' | 'client' | 'planning';
  status: 'scheduled' | 'completed' | 'cancelled';
}

export interface Contract {
  id: string;
  title: string;
  customer: string;
  amount: number;
  status: 'draft' | 'sent' | 'signed' | 'expired';
  startDate: string;
  endDate: string;
  paymentTerms: string;
}

export interface Payment {
  id: string;
  contract: string;
  amount: number;
  dueDate: string;
  paidDate?: string;
  status: 'pending' | 'paid' | 'overdue';
}

export interface TeamMember {
  id: string;
  name: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  avatar?: string;
  startDate: string;
  status: 'active' | 'on-leave' | 'inactive';
}

export interface Idea {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  status: 'new' | 'reviewing' | 'approved' | 'rejected';
  createdBy: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  status: 'concept' | 'development' | 'testing' | 'launched';
  version: string;
  roadmap: RoadmapItem[];
}

export interface RoadmapItem {
  id: string;
  title: string;
  status: 'planned' | 'in-progress' | 'completed';
  dueDate: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  projectId: string;
  assignedTo: string;
  status: 'todo' | 'in-progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high';
  dueDate: string;
}

export interface KPIData {
  title: string;
  value: string | number;
  change?: number;
  icon: string;
  trend?: 'up' | 'down';
}
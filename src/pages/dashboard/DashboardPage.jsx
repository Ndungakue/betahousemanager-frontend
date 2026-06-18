import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { adminAPI, propertiesAPI, leasesAPI, paymentsAPI, maintenanceAPI } from '../../services/api';
import {
  Building2, Users, FileText, CreditCard, Wrench,
  TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Clock
} from 'lucide-react';
import './Dashboard.css';

// ─── Role-specific dashboards ─────────────────────────────────────────────────
import AdminDashboard  from './AdminDashboard';
import OwnerDashboard  from './OwnerDashboard';
import TenantDashboard from './TenantDashboard';

export default function DashboardPage() {
  const { user, isAdmin, isOwner, isTenant } = useAuth();

  if (isAdmin)  return <AdminDashboard />;
  if (isOwner)  return <OwnerDashboard />;
  if (isTenant) return <TenantDashboard />;
  return null;
}

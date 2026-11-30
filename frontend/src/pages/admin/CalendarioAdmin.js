import React from 'react';
import AdminDashboard from '../../components/AdminDashboard';
import CalendarioTareas from '../../components/CalendarioTareas';

export default function CalendarioAdmin() {
  return (
    <AdminDashboard>
      <CalendarioTareas role="admin" />
    </AdminDashboard>
  );
}

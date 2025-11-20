import React from 'react';
import { useAuth } from '../context/AuthContext';

function DashboardPage() {
  const { user } = useAuth();

  return (
    <div>
      <h1 className="mb-3">Dashboard</h1>
      {user && (
        <>
          <p className="lead">Welcome, {user.name}.</p>
          {user.role === 'Admin' && (
            <p>You can manage all tasks and user accounts.</p>
          )}
          {user.role === 'Manager' && (
            <p>You can create and assign tasks to your team and manage their tasks.</p>
          )}
          {user.role === 'User' && (
            <p>You can view and update the tasks assigned to you.</p>
          )}
        </>
      )}
      <p className="mt-4">
        Use the navigation bar to manage tasks and, if you are an Admin, users.
      </p>
    </div>
  );
}

export default DashboardPage;

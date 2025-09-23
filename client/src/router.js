import { createBrowserRouter } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ReportsList from './pages/ReportsList';
import ReportWaste from './pages/ReportWaste';
import ReportDetails from './pages/ReportDetails';
import InteractiveMap from './pages/InteractiveMap';
import CollectionCalendar from './pages/CollectionCalendar';
import Statistics from './pages/Statistics';
import AdminDashboard from './pages/AdminDashboard';
import AdminPlanning from './pages/AdminPlanning';
import AdminUsers from './pages/AdminUsers';
import AdminArticles from './pages/AdminArticles';
import ArticlesList from './pages/ArticlesList';
import CollectionHistory from './pages/CollectionHistory';
import TestPlanning from './pages/TestPlanning';
import Profile from './pages/Profile';
import TestPage from './pages/TestPage';
import TestRegister from './pages/TestRegister';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import DynamicDemo from './pages/DynamicDemo';
import NotFound from './pages/NotFound';

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        index: true,
        element: <Home />
      },
      {
        path: "reports",
        element: <ReportsList />
      },
      {
        path: "reports/create",
        element: (
          <ProtectedRoute>
            <ReportWaste />
          </ProtectedRoute>
        )
      },
      {
        path: "reports/:id",
        element: <ReportDetails />
      },
      {
        path: "map",
        element: <InteractiveMap />
      },
      {
        path: "calendar",
        element: <CollectionCalendar />
      },
      {
        path: "statistics",
        element: <Statistics />
      },
      {
        path: "articles",
        element: <ArticlesList />
      },
      {
        path: "test",
        element: <TestPage />
      },
      {
        path: "profile",
        element: (
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        )
      },
      {
        path: "admin",
        element: (
          <ProtectedRoute requiredRole="admin">
            <AdminDashboard />
          </ProtectedRoute>
        )
      },
      {
        path: "admin/planning",
        element: (
          <ProtectedRoute requiredRole="admin">
            <AdminPlanning />
          </ProtectedRoute>
        )
      },
      {
        path: "admin/users",
        element: (
          <ProtectedRoute requiredRole="admin">
            <AdminUsers />
          </ProtectedRoute>
        )
      },
      {
        path: "admin/articles",
        element: (
          <ProtectedRoute requiredRole="admin">
            <AdminArticles />
          </ProtectedRoute>
        )
      },
      {
        path: "admin/history",
        element: (
          <ProtectedRoute requiredRole="admin">
            <CollectionHistory />
          </ProtectedRoute>
        )
      }
    ]
  },
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "/register",
    element: <Register />
  },
  {
    path: "/forgot-password",
    element: <ForgotPassword />
  },
  {
    path: "/reset-password",
    element: <ResetPassword />
  },
  {
    path: "/test",
    element: <TestPage />
  },
  {
    path: "/test-register",
    element: <TestRegister />
  },
  {
    path: "/test-planning",
    element: <TestPlanning />
  },
  {
    path: "/dynamic-demo",
    element: <DynamicDemo />
  },
  {
    path: "*",
    element: <NotFound />
  }
], {
  future: {
    v7_startTransition: true,
    v7_relativeSplatPath: true
  }
});

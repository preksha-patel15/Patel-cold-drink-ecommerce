import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import CustomerDashboard from './pages/CustomerDashboard';
import ShopkeeperDashboard from './pages/ShopkeeperDashboard';
import ProtectedRoute from './components/ProtectedRoute';

function App() {
  React.useEffect(() => {
    const savedTheme = localStorage.getItem('appTheme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
  }, []);

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Customer Protected Routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="overview" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/profile"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/menu"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="menu" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/cart"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="cart" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/orders"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="orders" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/location"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="location" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/offers"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="offers" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/settings"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="settings" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/wishlist"
          element={
            <ProtectedRoute requiredRole="CUSTOMER">
              <CustomerDashboard activeSection="wishlist" />
            </ProtectedRoute>
          }
        />

        {/* Shopkeeper Protected Routes */}
        <Route
          path="/shopkeeper/dashboard"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="overview" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/profile"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="profile" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/location"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="location" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/add-product"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="add-product" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/manage-products"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="manage-products" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/orders"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="orders" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/offers"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="offers" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/settings"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="settings" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/payment-settings"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="payment-settings" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/messages"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="messages" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/coupons"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="coupons" />
            </ProtectedRoute>
          }
        />
        <Route
          path="/shopkeeper/sales-dashboard"
          element={
            <ProtectedRoute requiredRole="SHOPKEEPER">
              <ShopkeeperDashboard activeSection="sales-dashboard" />
            </ProtectedRoute>
          }
        />

        {/* Catch-All Redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

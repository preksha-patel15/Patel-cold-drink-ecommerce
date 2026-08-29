import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
    getMyProfile, updateMyProfile, getShopLocation, updateShopLocation,
    getProducts, addProduct, editProduct, deleteProduct,
    getOrders, acceptOrder, prepareOrder, markOrderReady, completeOrder, rejectOrder,
    getOffers, addOffer, editOffer, deleteOffer, logoutUser,
    getContactMessages, markContactMessageRead,
    getPaymentSettings, updatePaymentSettings, updateOrderPaymentStatus,
    getCoupons, createCoupon, updateCoupon, deleteCoupon,
    getSalesDashboard, getLowStockAlerts
} from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ShopMap from '../components/ShopMap';
import {
    User, MapPin, PlusCircle, LayoutGrid, ClipboardList,
    Tag, Settings, LogOut, CheckCircle, AlertTriangle,
    Trash2, Edit, Check, X, ShieldAlert, Sun, Moon, Info,
    MessageSquare, CreditCard
} from 'lucide-react';

const ShopkeeperDashboard = ({ activeSection: propActiveSection }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Resolve url path 
    const getActiveSectionFromPath = () => {
        const path = location.pathname;
        if (path.includes('/shopkeeper/profile')) return 'profile';
        if (path.includes('/shopkeeper/location')) return 'location';
        if (path.includes('/shopkeeper/add-product')) return 'add-product';
        if (path.includes('/shopkeeper/manage-products')) return 'manage-products';
        if (path.includes('/shopkeeper/orders')) return 'orders';
        if (path.includes('/shopkeeper/offers')) return 'offers';
        if (path.includes('/shopkeeper/messages')) return 'messages';
        if (path.includes('/shopkeeper/settings')) return 'settings';
        if (path.includes('/shopkeeper/payment-settings')) return 'payment-settings';
        return 'overview';
    };

    const activeSection = propActiveSection || getActiveSectionFromPath();

    // State Hooks
    const [profile, setProfile] = useState({
        full_name: '',
        mobile_number: '',
        address: '',
        profile_completed: false
    });

    const [shopLocation, setShopLocation] = useState({
        shop_name: 'Patel Cold Drink & Ice Cream',
        mobile_number: '',
        address: '',
        city: '',
        state: '',
        pincode: '',
        latitude: '',
        longitude: ''
    });

    const [paymentSettings, setPaymentSettings] = useState({
        shop_name: 'Patel Cold Drink & Ice Cream',
        upi_id: '',
        qr_code: null,
        updated_at: ''
    });
    const [paymentQRFile, setPaymentQRFile] = useState(null);

    // Inventory & Offers & Orders Lists
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [offers, setOffers] = useState([]);

    // Stats Counters
    const [stats, setStats] = useState({
        totalProducts: 0,
        availableProducts: 0,
        pendingOrders: 0,
        acceptedOrders: 0,
        completedOrders: 0,
        activeOffers: 0
    });

    // Form states - Products
    const [productForm, setProductForm] = useState({
        name: '',
        description: '',
        price: '',
        category: 'COLD_DRINK',
        is_available: true,
        stock_quantity: 0
    });
    const [productImage, setProductImage] = useState(null);
    const [editingProductId, setEditingProductId] = useState(null);

    // Form states - Offers
    const [offerForm, setOfferForm] = useState({
        title: '',
        description: '',
        start_date: '',
        end_date: '',
        is_active: true
    });
    const [offerImage, setOfferImage] = useState(null);
    const [editingOfferId, setEditingOfferId] = useState(null);

    // Contact Messages states
    const [messages, setMessages] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [selectedMessage, setSelectedMessage] = useState(null); // Detail modal

    // Coupon states
    const [coupons, setCoupons] = useState([]);
    const [couponForm, setCouponForm] = useState({
        code: '',
        discount_type: 'PERCENTAGE',
        discount_value: '',
        max_discount: '',
        minimum_order_amount: '0.00',
        start_date: '',
        expiry_date: '',
        is_active: true
    });
    const [editingCouponId, setEditingCouponId] = useState(null);

    // Alert states
    const [lowStockAlerts, setLowStockAlerts] = useState({ low_stock: [], out_of_stock: [] });

    // Sales dashboard state
    const [salesDashboard, setSalesDashboard] = useState(null);

    // UI Utilities
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    const [theme, setTheme] = useState(localStorage.getItem('appTheme') || 'dark');

    useEffect(() => {
        if (error) {
            const timer = setTimeout(() => {
                setError(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [error]);

    useEffect(() => {
        if (successMsg) {
            const timer = setTimeout(() => {
                setSuccessMsg(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [successMsg]);

    // Load Dashboard Parameters
    const loadDashboardData = async () => {
        try {
            // 1. Profile
            const prof = await getMyProfile();
            setProfile(prof);

            // 2. Shop Location
            const loc = await getShopLocation();
            setShopLocation(loc);

            // 3. Products
            const prodsList = await getProducts();
            setProducts(prodsList);

            // 4. Orders
            const orderList = await getOrders();
            setOrders(orderList);

            // 5. Offers
            const offersList = await getOffers();
            setOffers(offersList);

            // 6. Contact Messages
            try {
                const msgsList = await getContactMessages();
                setMessages(msgsList);
                const unread = msgsList.filter(m => !m.is_read).length;
                setUnreadCount(unread);
            } catch (msgErr) {
                console.error("Error loading contact messages in dashboard:", msgErr);
            }

            // 7. Payment Settings
            try {
                const paySet = await getPaymentSettings();
                setPaymentSettings({
                    shop_name: paySet.shop_name || 'Patel Cold Drink & Ice Cream',
                    upi_id: paySet.upi_id || '',
                    qr_code: paySet.qr_code || null,
                    updated_at: paySet.updated_at || ''
                });
            } catch (payErr) {
                console.error("Error loading payment settings:", payErr);
            }

            // 8. Coupons
            try {
                const couponList = await getCoupons();
                setCoupons(couponList);
            } catch (cErr) {
                console.error("Error loading coupons:", cErr);
            }

            // 9. Sales Dashboard Analytics
            try {
                const salesData = await getSalesDashboard();
                setSalesDashboard(salesData);
            } catch (sErr) {
                console.error("Error loading sales dashboard:", sErr);
            }

            // 10. Low Stock Alerts
            try {
                const alerts = await getLowStockAlerts();
                setLowStockAlerts(alerts);
            } catch (aErr) {
                console.error("Error loading low stock alerts:", aErr);
            }

            // Calculate stats
            const total = prodsList.length;
            const avail = prodsList.filter(p => p.is_available).length;
            const pend = orderList.filter(o => o.status === 'PENDING').length;
            const acc = orderList.filter(o => o.status === 'ACCEPTED').length;
            const comp = orderList.filter(o => o.status === 'COMPLETED').length;

            const today = new Date().toISOString().split('T')[0];
            const activeO = offersList.filter(o => {
                return o.is_active && o.start_date <= today && o.end_date >= today;
            }).length;

            setStats({
                totalProducts: total,
                availableProducts: avail,
                pendingOrders: pend,
                acceptedOrders: acc,
                completedOrders: comp,
                activeOffers: activeO
            });

        } catch (err) {
            console.error(err);
            setError("Unable to sync dashboard registers. Please check backend environment status.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        setLoading(true);
        loadDashboardData();
    }, []);

    // Theme Sync
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('appTheme', theme);
    }, [theme]);

    // Auth Logout
    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (e) {
            console.warn("Logout failed on server, cleaning store.");
        }
        localStorage.clear();
        window.dispatchEvent(new Event('storage'));
        navigate('/login');
    };

    // Submit Profile update
    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        try {
            const updated = await updateMyProfile(profile);
            setProfile(updated);
            setSuccessMsg("Shopkeeper User Profile updated successfully!");
        } catch (err) {
            setError("Failed to update profile details.");
        }
    };

    // Submit Shop Location update
    const handleLocationSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        try {
            const updated = await updateShopLocation(shopLocation);
            setShopLocation(updated);
            setSuccessMsg("Shop location parameters saved successfully!");
        } catch (err) {
            setError("Failed to save location data.");
        }
    };

    // Submit Payment Settings update
    const handlePaymentSettingsSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);
        try {
            const formData = new FormData();
            formData.append('shop_name', paymentSettings.shop_name);
            formData.append('upi_id', paymentSettings.upi_id);
            if (paymentQRFile) {
                formData.append('qr_code', paymentQRFile);
            }
            const updated = await updatePaymentSettings(formData);
            setPaymentSettings({
                shop_name: updated.shop_name || 'Patel Cold Drink & Ice Cream',
                upi_id: updated.upi_id || '',
                qr_code: updated.qr_code || null,
                updated_at: updated.updated_at || ''
            });
            setPaymentQRFile(null);
            setSuccessMsg("Payment settings details saved successfully!");
        } catch (err) {
            setError(err.response?.data?.detail || "Failed to save payment settings data.");
        }
    };

    // Add/Edit Product Submission
    const handleProductSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);

        const formData = new FormData();
        formData.append('name', productForm.name);
        formData.append('description', productForm.description);
        formData.append('price', productForm.price);
        formData.append('category', productForm.category);
        formData.append('is_available', productForm.is_available);
        formData.append('stock_quantity', productForm.stock_quantity);

        if (productImage) {
            formData.append('image', productImage);
        }

        try {
            if (editingProductId) {
                await editProduct(editingProductId, formData);
                setSuccessMsg(`Modified product details successfully.`);
            } else {
                await addProduct(formData);
                setSuccessMsg(`Added new item "${productForm.name}" to menu.`);
            }

            // Reset form
            setProductForm({ name: '', description: '', price: '', category: 'COLD_DRINK', is_available: true, stock_quantity: 0 });
            setProductImage(null);
            setEditingProductId(null);

            // Reload lists
            await loadDashboardData();

            // Auto redirect to Manage products
            navigate('/shopkeeper/manage-products');
        } catch (err) {
            console.error(err);
            setError("Failed to submit product details. Make sure fields are valid.");
        }
    };

    // Set form values for editing product
    const startEditProduct = (prod) => {
        setProductForm({
            name: prod.name,
            description: prod.description,
            price: prod.price,
            category: prod.category,
            is_available: prod.is_available,
            stock_quantity: prod.stock_quantity || 0
        });
        setEditingProductId(prod.id);
        navigate('/shopkeeper/add-product');
    };

    const handleDeleteProduct = async (id) => {
        if (!window.confirm("Are you sure you want to delete this menu item?")) return;
        try {
            await deleteProduct(id);
            setSuccessMsg("Product deleted successfully.");
            await loadDashboardData();
        } catch (err) {
            setError("Failed to delete product.");
        }
    };

    const handleToggleProductAvail = async (prod, targetStatus) => {
        try {
            const form = new FormData();
            form.append('is_available', targetStatus);
            await editProduct(prod.id, form);
            setSuccessMsg(`Marked ${prod.name} as ${targetStatus ? 'Available' : 'Unavailable'}.`);
            await loadDashboardData();
        } catch (err) {
            setError("Failed to update availability.");
        }
    };

    // Order Actions
    const handleAcceptOrder = async (id) => {
        try {
            await acceptOrder(id);
            setSuccessMsg(`Order #${id} has been accepted.`);
            await loadDashboardData();
        } catch (err) {
            setError("Failed to accept order.");
        }
    };

    const handleRejectOrder = async (id) => {
        const reason = prompt("Enter a reason for rejecting/cancelling this order:");
        if (reason === null) return; // cancelled
        if (!reason.trim()) {
            setError("A rejection reason is required.");
            return;
        }
        try {
            await rejectOrder(id, reason.trim());
            setSuccessMsg(`Order #${id} has been rejected.`);
            await loadDashboardData();
        } catch (err) {
            const errMsg = err.response?.data?.error || "Failed to reject order.";
            setError(errMsg);
        }
    };

    const handlePrepareOrder = async (id) => {
        try {
            await prepareOrder(id);
            setSuccessMsg(`Order #${id} is now being prepared.`);
            await loadDashboardData();
        } catch (err) {
            const errMsg = err.response?.data?.error || "Failed to prepare order.";
            setError(errMsg);
        }
    };

    const handleMarkOrderReady = async (id) => {
        try {
            await markOrderReady(id);
            setSuccessMsg(`Order #${id} is now marked as ready.`);
            await loadDashboardData();
        } catch (err) {
            const errMsg = err.response?.data?.error || "Failed to mark order as ready.";
            setError(errMsg);
        }
    };

    const handleCompleteOrder = async (id) => {
        try {
            await completeOrder(id);
            setSuccessMsg(`Order #${id} marked as completed successfully.`);
            await loadDashboardData();
        } catch (err) {
            const errMsg = err.response?.data?.error || "Failed to complete order.";
            setError(errMsg);
        }
    };

    // Offer Submission
    const handleOfferSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);

        const formData = new FormData();
        formData.append('title', offerForm.title);
        formData.append('description', offerForm.description);
        formData.append('start_date', offerForm.start_date);
        formData.append('end_date', offerForm.end_date);
        formData.append('is_active', offerForm.is_active);

        if (offerImage) {
            formData.append('image', offerImage);
        }

        try {
            if (editingOfferId) {
                await editOffer(editingOfferId, formData);
                setSuccessMsg("Promo Offer updated.");
            } else {
                await addOffer(formData);
                setSuccessMsg(`Offer "${offerForm.title}" added successfully.`);
            }

            setOfferForm({ title: '', description: '', start_date: '', end_date: '', is_active: true });
            setOfferImage(null);
            setEditingOfferId(null);
            await loadDashboardData();
        } catch (err) {
            setError("Failed to submit promo offer.");
        }
    };

    const startEditOffer = (off) => {
        setOfferForm({
            title: off.title,
            description: off.description,
            start_date: off.start_date,
            end_date: off.end_date,
            is_active: off.is_active
        });
        setEditingOfferId(off.id);
    };

    const handleDeleteOffer = async (id) => {
        if (!window.confirm("Delete this promotional offer?")) return;
        try {
            await deleteOffer(id);
            setSuccessMsg("Offer deleted.");
            await loadDashboardData();
        } catch (err) {
            setError("Failed to delete offer.");
        }
    };

    const handleToggleOffer = async (off, targetState) => {
        try {
            const fd = new FormData();
            fd.append('is_active', targetState);
            await editOffer(off.id, fd);
            setSuccessMsg(`Offer status toggled.`);
            await loadDashboardData();
        } catch (err) {
            setError("Failed to toggle offer state.");
        }
    };

    // Coupon Submission
    const handleCouponSubmit = async (e) => {
        e.preventDefault();
        setError(null);
        setSuccessMsg(null);

        try {
            const payload = {
                code: couponForm.code.trim().toUpperCase(),
                discount_type: couponForm.discount_type,
                discount_value: parseFloat(couponForm.discount_value),
                minimum_order_amount: parseFloat(couponForm.minimum_order_amount) || 0,
                start_date: couponForm.start_date,
                expiry_date: couponForm.expiry_date,
                is_active: couponForm.is_active
            };
            if (couponForm.max_discount) {
                payload.max_discount = parseFloat(couponForm.max_discount);
            } else {
                payload.max_discount = null;
            }

            if (editingCouponId) {
                await updateCoupon(editingCouponId, payload);
                setSuccessMsg("Coupon modified successfully.");
            } else {
                await createCoupon(payload);
                setSuccessMsg(`Created coupon code "${payload.code}" successfully.`);
            }

            setCouponForm({
                code: '',
                discount_type: 'PERCENTAGE',
                discount_value: '',
                max_discount: '',
                minimum_order_amount: '0.00',
                start_date: '',
                expiry_date: '',
                is_active: true
            });
            setEditingCouponId(null);
            await loadDashboardData();
        } catch (err) {
            const errMsg = err.response?.data?.error || JSON.stringify(err.response?.data) || "Failed to submit coupon. Check that fields are valid.";
            setError(errMsg);
        }
    };

    const startEditCoupon = (coupon) => {
        setCouponForm({
            code: coupon.code,
            discount_type: coupon.discount_type,
            discount_value: coupon.discount_value,
            max_discount: coupon.max_discount || '',
            minimum_order_amount: coupon.minimum_order_amount,
            start_date: coupon.start_date,
            expiry_date: coupon.expiry_date,
            is_active: coupon.is_active
        });
        setEditingCouponId(coupon.id);
    };

    const handleDeleteCoupon = async (id) => {
        if (!window.confirm("Are you sure you want to delete this coupon?")) return;
        try {
            await deleteCoupon(id);
            setSuccessMsg("Coupon deleted successfully.");
            await loadDashboardData();
        } catch (err) {
            setError("Failed to delete coupon.");
        }
    };

    // Sidebar Items
    const navItems = [
        { id: 'overview', label: 'Dashboard Overview', icon: Info, path: '/shopkeeper/dashboard' },
        { id: 'sales-dashboard', label: 'Sales Analytics', icon: LayoutGrid, path: '/shopkeeper/sales-dashboard' },
        { id: 'profile', label: 'Complete Profile', icon: User, path: '/shopkeeper/profile' },
        { id: 'location', label: 'Shop Location', icon: MapPin, path: '/shopkeeper/location' },
        { id: 'add-product', label: editingProductId ? 'Edit Menu Item' : 'Add Items to Menu', icon: PlusCircle, path: '/shopkeeper/add-product' },
        { id: 'manage-products', label: 'Manage Menu', icon: LayoutGrid, path: '/shopkeeper/manage-products' },
        { id: 'orders', label: 'Customer Orders', icon: ClipboardList, path: '/shopkeeper/orders', badge: stats.pendingOrders },
        { id: 'offers', label: 'Promotional Offers', icon: Tag, path: '/shopkeeper/offers' },
        { id: 'coupons', label: 'Discount Coupons', icon: Tag, path: '/shopkeeper/coupons' },
        { id: 'messages', label: 'Messages', icon: MessageSquare, path: '/shopkeeper/messages', badge: unreadCount },
        { id: 'payment-settings', label: 'Payment Settings', icon: CreditCard, path: '/shopkeeper/payment-settings' },
        { id: 'settings', label: 'Settings', icon: Settings, path: '/shopkeeper/settings' },
    ];

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', color: 'var(--primary-pink)' }}>
                    Loading shopkeeper management desk...
                </p>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <div className="dashboard-container" style={{ display: 'flex', flex: 1, padding: '100px 0 40px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

                {/* Sidebar */}
                <aside className="dashboard-sidebar" style={{ width: '280px', padding: '20px', borderRight: '1px solid rgba(0, 0, 0, 0.05)' }}>
                    <div className="sidebar-profile-info" style={{ padding: '0 10px 20px', borderBottom: '1px solid rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>
                            Hello, {profile.full_name || 'Admin'}
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--secondary-mint)', fontWeight: 600 }}>Shopkeeper</span>
                    </div>

                    <nav className="dashboard-nav">
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {navItems.map((item) => {
                                const IconComponent = item.icon;
                                const isSelected = activeSection === item.id;
                                return (
                                    <li key={item.id} style={{ marginBottom: '8px' }}>
                                        <Link
                                            to={item.path}
                                            className={`dashboard-nav-link ${isSelected ? 'active' : ''}`}
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'space-between',
                                                padding: '12px 16px',
                                                borderRadius: '12px',
                                                textDecoration: 'none',
                                                color: isSelected ? 'white' : 'var(--text-main)',
                                                backgroundColor: isSelected ? 'var(--secondary-mint)' : 'transparent',
                                                fontWeight: isSelected ? 600 : 500,
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <IconComponent size={18} />
                                                <span>{item.label}</span>
                                            </div>

                                            {item.badge !== undefined && item.badge > 0 ? (
                                                <span style={{ backgroundColor: 'var(--primary-pink)', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 'bold' }}>
                                                    {item.badge}
                                                </span>
                                            ) : null}
                                        </Link>
                                    </li>
                                );
                            })}

                            <li style={{ marginTop: '20px' }}>
                                <button
                                    onClick={handleLogout}
                                    style={{
                                        width: '100%',
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '12px 16px',
                                        borderRadius: '12px',
                                        border: 'none',
                                        backgroundColor: 'rgba(235, 87, 87, 0.1)',
                                        color: '#eb5757',
                                        fontWeight: 600,
                                        cursor: 'pointer'
                                    }}
                                >
                                    <LogOut size={18} />
                                    <span>Logout</span>
                                </button>
                            </li>
                        </ul>
                    </nav>
                </aside>

                {/* Content View */}
                <main className="dashboard-content" style={{ flex: 1, padding: '0 30px' }}>

                    {successMsg && (
                        <div className="form-success-alert" style={{ marginBottom: '20px' }}>
                            <CheckCircle size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            {successMsg}
                        </div>
                    )}

                    {error && (
                        <div className="form-error-alert" style={{ marginBottom: '20px' }}>
                            <AlertTriangle size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                            {error}
                        </div>
                    )}

                    {/* SECTION RENDERERS */}

                    {/* 1. OVERVIEW STATS */}
                    {activeSection === 'overview' && (
                        <div>
                            <h2 style={{ fontSize: '2rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                Shopkeeper Control Center
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Manage Patel Cold Drink & Ice Cream operations, monitor orders, update offers, and manage menu items.
                            </p>

                            {/* Stats Counters Grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>Total Products</h4>
                                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--secondary-mint)' }}>{stats.totalProducts}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>({stats.availableProducts} available)</span>
                                </div>

                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: '#ffbe3c', fontSize: '0.9rem', marginBottom: '8px' }}>Pending Orders</h4>
                                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: '#ffbe3c' }}>{stats.pendingOrders}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Awaiting decision</span>
                                </div>

                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: 'var(--primary-pink)', fontSize: '0.9rem', marginBottom: '8px' }}>Accepted Orders</h4>
                                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--primary-pink)' }}>{stats.acceptedOrders}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>In production</span>
                                </div>

                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: 'var(--secondary-mint)', fontSize: '0.9rem', marginBottom: '8px' }}>Completed</h4>
                                    <p style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'var(--secondary-mint)' }}>{stats.completedOrders}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Orders delivered</span>
                                </div>
                            </div>

                            {/* Interactive Options Cards Grid */}
                            <h3 style={{ marginTop: '35px', marginBottom: '15px', fontFamily: 'var(--font-heading)' }}>Helpful Operations Shortcuts</h3>
                            <div className="dashboard-cards-grid">
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/profile')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <User size={24} />
                                    </div>
                                    <h4>Complete Profile</h4>
                                    <p>Manage your administrative profile coordinates</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/location')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <MapPin size={24} />
                                    </div>
                                    <h4>Shop Location</h4>
                                    <p>Configure shop address, coordinates & interactive map</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/add-product')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <PlusCircle size={24} />
                                    </div>
                                    <h4>Add Menu Item</h4>
                                    <p>Introduce new refreshing drinks or desserts</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/manage-products')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <LayoutGrid size={24} />
                                    </div>
                                    <h4>Manage Menu</h4>
                                    <p>Update product availability, rates & details</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/orders')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <ClipboardList size={24} />
                                    </div>
                                    <h4>Customer Orders</h4>
                                    <p>View, accept, prepare and deliver orders</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/offers')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <Tag size={24} />
                                    </div>
                                    <h4>Promotional Offers</h4>
                                    <p>Launch or delete active campaigns & deals</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/messages')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <MessageSquare size={24} />
                                    </div>
                                    <h4>Messages</h4>
                                    <p>View visitor contact messages ({unreadCount} new)</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/shopkeeper/settings')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <Settings size={24} />
                                    </div>
                                    <h4>Settings</h4>
                                    <p>Toggle theme switch & view profile details</p>
                                </div>
                            </div>

                            {/* Low Stock Alerts Section */}
                            {((lowStockAlerts?.low_stock?.length > 0) || (lowStockAlerts?.out_of_stock?.length > 0)) && (
                                <div className="glass-card" style={{ padding: '24px', marginTop: '30px', borderLeft: '4px solid #ef4444', backgroundColor: 'rgba(239, 68, 68, 0.05)', textAlign: 'left' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '15px' }}>
                                        <AlertTriangle size={20} color="#ef4444" />
                                        <h4 style={{ margin: 0, fontSize: '1.2rem', color: '#ef4444', fontFamily: 'var(--font-heading)' }}>Critical Inventory Alerts</h4>
                                    </div>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
                                        {lowStockAlerts.out_of_stock?.length > 0 && (
                                            <div>
                                                <h5 style={{ margin: '0 0 8px', color: '#ef4444', fontSize: '0.95rem', fontWeight: 'bold' }}>🚫 Out of Stock</h5>
                                                <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                    {lowStockAlerts.out_of_stock.map(p => (
                                                        <li key={p.id} style={{ marginBottom: '4px' }}>
                                                            <strong>{p.name}</strong> - Out of stock! Please update menu.
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                        {lowStockAlerts.low_stock?.length > 0 && (
                                            <div>
                                                <h5 style={{ margin: '0 0 8px', color: '#f59e0b', fontSize: '0.95rem', fontWeight: 'bold' }}>⚠️ Low Stock (5 or less)</h5>
                                                <ul style={{ paddingLeft: '20px', margin: 0, fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                    {lowStockAlerts.low_stock.map(p => (
                                                        <li key={p.id} style={{ marginBottom: '4px' }}>
                                                            <strong>{p.name}</strong> (Only {p.stock_quantity} left)
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 2. PROFILE SECTION */}
                    {activeSection === 'profile' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                Complete Shopkeeper Profile
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Enter your administrative profile details. The Shop name is locked to **Patel Cold Drink & Ice Cream**.
                            </p>

                            <form onSubmit={handleProfileSubmit}>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Shopkeeper Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="E.g. Rajesh Patel"
                                        value={profile.full_name}
                                        onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Shop Name (Locked)</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        value="Patel Cold Drink & Ice Cream"
                                        disabled
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Mobile Number</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        placeholder="Contact number"
                                        value={profile.mobile_number}
                                        onChange={(e) => setProfile({ ...profile, mobile_number: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '25px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Shop Address</label>
                                    <textarea
                                        className="form-control"
                                        placeholder="MG Road, Anand..."
                                        value={profile.address}
                                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                                        style={{ minHeight: '100px' }}
                                        required
                                    ></textarea>
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                                    Save Profile Details
                                </button>
                            </form>
                        </div>
                    )}

                    {/* 3. SHOP LOCATION SETTINGS */}
                    {activeSection === 'location' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                Configure Shop Location
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Set store physical details and geographic parameters. You can click on the map or drag the red marker to set coordinates automatically.
                            </p>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '40px' }}>
                                {/* Form panel */}
                                <form onSubmit={handleLocationSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                                    <div className="form-group">
                                        <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Shop Address</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            placeholder="Opposite Town Hall, MG Road..."
                                            value={shopLocation.address}
                                            onChange={(e) => setShopLocation({ ...shopLocation, address: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>City</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={shopLocation.city}
                                                onChange={(e) => setShopLocation({ ...shopLocation, city: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>State</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={shopLocation.state}
                                                onChange={(e) => setShopLocation({ ...shopLocation, state: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="form-group">
                                        <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Pincode</label>
                                        <input
                                            type="text"
                                            className="form-control"
                                            value={shopLocation.pincode}
                                            onChange={(e) => setShopLocation({ ...shopLocation, pincode: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Latitude</label>
                                            <input
                                                type="number"
                                                step="any"
                                                className="form-control"
                                                placeholder="e.g. 22.3072"
                                                value={shopLocation.latitude || ''}
                                                onChange={(e) => setShopLocation({ ...shopLocation, latitude: e.target.value })}
                                                required
                                            />
                                        </div>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Longitude</label>
                                            <input
                                                type="number"
                                                step="any"
                                                className="form-control"
                                                placeholder="e.g. 73.1812"
                                                value={shopLocation.longitude || ''}
                                                onChange={(e) => setShopLocation({ ...shopLocation, longitude: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px', alignSelf: 'start', marginTop: '10px' }}>
                                        Save Shop Parameters
                                    </button>
                                </form>

                                {/* Map panel */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    <h4 style={{ margin: 0, fontFamily: 'var(--font-heading)' }}>Interactive Map Selector</h4>
                                    <ShopMap
                                        latitude={shopLocation.latitude || 22.3072}
                                        longitude={shopLocation.longitude || 73.1812}
                                        address={shopLocation.address}
                                        isEditable={true}
                                        onLocationChange={(lat, lng) => {
                                            setShopLocation(prev => ({
                                                ...prev,
                                                latitude: lat.toFixed(6),
                                                longitude: lng.toFixed(6)
                                            }));
                                        }}
                                    />
                                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', margin: 0 }}>
                                        💡 <strong>Tip:</strong> Click anywhere on the map or drag the pin to set the latitude and longitude instantly!
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 4. ADD / EDIT MENU PRODUCT ITEM */}
                    {activeSection === 'add-product' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                {editingProductId ? 'Edit Product Item' : 'Add Items to Menu'}
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Fill out product information. Items marked unavailable will be hidden from customer menus.
                            </p>

                            <form onSubmit={handleProductSubmit}>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Product Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="E.g. Coco Almond Deluxe"
                                        value={productForm.name}
                                        onChange={(e) => setProductForm({ ...productForm, name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Product Photo (Image File)</label>
                                    <input
                                        type="file"
                                        className="form-control"
                                        accept="image/*"
                                        onChange={(e) => setProductImage(e.target.files[0])}
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Description</label>
                                    <textarea
                                        className="form-control"
                                        placeholder="Enter short appetizing description of the food item..."
                                        value={productForm.description}
                                        onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                                        style={{ minHeight: '80px' }}
                                        required
                                    ></textarea>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                                    <div className="form-group">
                                        <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Price (INR)</label>
                                        <input
                                            type="number"
                                            step="0.01"
                                            className="form-control"
                                            placeholder="INR"
                                            value={productForm.price}
                                            onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                                            required
                                        />
                                    </div>

                                    <div className="form-group">
                                        <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Category</label>
                                        <select
                                            className="form-control"
                                            value={productForm.category}
                                            onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                                            required
                                        >
                                            <option value="COLD_DRINK">Cold Drink</option>
                                            <option value="ICE_CREAM">Ice Cream</option>
                                            <option value="COCO">Coco</option>
                                            <option value="MILKSHAKE">Milkshake</option>
                                            <option value="LASSI">Lassi</option>
                                        </select>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                                    <div className="form-group">
                                        <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Availability</label>
                                        <select
                                            className="form-control"
                                            value={productForm.is_available ? 'true' : 'false'}
                                            onChange={(e) => setProductForm({ ...productForm, is_available: e.target.value === 'true' })}
                                        >
                                            <option value="true">Available</option>
                                            <option value="false">Unavailable</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Stock Quantity</label>
                                        <input
                                            type="number"
                                            className="form-control"
                                            placeholder="E.g. 25"
                                            value={productForm.stock_quantity ?? ''}
                                            onChange={(e) => setProductForm({ ...productForm, stock_quantity: parseInt(e.target.value) || 0 })}
                                            required
                                            min="0"
                                        />
                                    </div>
                                </div>

                                <div style={{ display: 'flex', gap: '15px' }}>
                                    <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                                        {editingProductId ? 'Apply Modifications' : 'Add Product'}
                                    </button>
                                    {editingProductId && (
                                        <button
                                            type="button"
                                            className="btn btn-secondary"
                                            onClick={() => {
                                                setEditingProductId(null);
                                                setProductForm({ name: '', description: '', price: '', category: 'COLD_DRINK', is_available: true });
                                                navigate('/shopkeeper/manage-products');
                                            }}
                                        >
                                            Cancel Edit
                                        </button>
                                    )}
                                </div>
                            </form>
                        </div>
                    )}

                    {/* 5. MANAGE MENU ITEMS */}
                    {activeSection === 'manage-products' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Manage Menu Items
                            </h2>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                {products.map((prod) => (
                                    <div key={prod.id} className="glass-card" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '15px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1 }}>
                                            {prod.image ? (
                                                <img src={prod.image} alt={prod.name} style={{ width: '60px', height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                                            ) : (
                                                <div style={{ width: '60px', height: '60px', borderRadius: '8px', backgroundColor: '#ffe9ef', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                                    <LayoutGrid size={20} color="var(--primary-pink)" />
                                                </div>
                                            )}

                                            <div>
                                                <h4 style={{ margin: 0, fontSize: '1.1rem' }}>{prod.name}</h4>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px', flexWrap: 'wrap' }}>
                                                    <span style={{ fontSize: '0.75rem', background: '#eee', color: '#333', padding: '2px 6px', borderRadius: '4px' }}>
                                                        {prod.category_display || prod.category}
                                                    </span>
                                                    <span style={{ fontSize: '0.9rem', color: 'var(--primary-pink)', fontWeight: 'bold' }}>
                                                        ₹{prod.price}
                                                    </span>
                                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: prod.is_available ? '#2e7d32' : '#c62828', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        {prod.is_available ? '🟢 Available' : '🔴 Unavailable'}
                                                    </span>
                                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-main)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                                                        Stock: <strong style={{ color: prod.stock_quantity <= 5 ? '#ff4d6d' : '#2e7d32' }}>{prod.stock_quantity ?? 0}</strong>
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                            <button
                                                className={`btn ${prod.is_available ? 'btn-secondary' : 'btn-primary'}`}
                                                style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                                onClick={() => handleToggleProductAvail(prod, !prod.is_available)}
                                            >
                                                {prod.is_available ? 'Mark Unavailable' : 'Mark Available'}
                                            </button>

                                            <button
                                                className="btn btn-secondary"
                                                style={{ padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                onClick={() => startEditProduct(prod)}
                                            >
                                                <Edit size={16} />
                                            </button>

                                            <button
                                                className="btn btn-secondary"
                                                style={{ padding: '8px', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#ff7695' }}
                                                onClick={() => handleDeleteProduct(prod.id)}
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 6. CUSTOMER ORDERS */}
                    {activeSection === 'orders' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Incoming Customer Orders
                            </h2>

                            {orders.length === 0 ? (
                                <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                                    <ClipboardList size={48} style={{ color: 'rgba(0,0,0,0.1)', marginBottom: '15px' }} />
                                    <p style={{ color: 'var(--text-muted)' }}>No customer orders placed yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    {orders.map((order) => {
                                        let statusColor = '#3a96ff'; // PENDING
                                        if (order.status === 'ACCEPTED') statusColor = '#a855f7'; // Purple
                                        if (order.status === 'PREPARING') statusColor = '#f59e0b'; // Amber/Orange
                                        if (order.status === 'READY') statusColor = '#06b6d4'; // Cyan
                                        if (order.status === 'COMPLETED') statusColor = 'var(--secondary-mint)'; // Green/Mint
                                        if (order.status === 'REJECTED') statusColor = '#94a3b8'; // Slate/Gray
                                        if (order.status === 'CANCELLED') statusColor = '#ef4444'; // Red

                                        return (
                                            <div key={order.id} className="glass-card" style={{ padding: '24px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f8f8f8', paddingBottom: '12px', marginBottom: '15px' }}>
                                                    <div>
                                                        <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Order #{order.id}</span>
                                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '10px' }}>
                                                            {new Date(order.created_at).toLocaleString()}
                                                        </span>
                                                    </div>

                                                    <span style={{
                                                        backgroundColor: statusColor,
                                                        color: 'white',
                                                        padding: '4px 12px',
                                                        borderRadius: '30px',
                                                        fontWeight: 'bold',
                                                        fontSize: '0.8rem'
                                                    }}>
                                                        {order.status}
                                                    </span>
                                                </div>

                                                {/* Customer Metadata */}
                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', background: 'var(--bg-cream)', border: '1px solid var(--border-light)', padding: '12px', borderRadius: '8px', marginBottom: '15px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                    <p style={{ margin: 0 }}><strong>Customer:</strong> {order.customer_name || 'N/A'} ({order.customer_username || 'N/A'})</p>
                                                    <p style={{ margin: 0 }}><strong>Phone No:</strong> {order.customer_phone || 'N/A'}</p>
                                                    <p style={{ margin: 0 }}>
                                                        <strong>Payment Method:</strong> {order.payment_method === 'UPI' ? 'Online UPI' : 'Cash on Delivery'}
                                                    </p>
                                                    <p style={{ margin: 0 }}>
                                                        <strong>Payment Status:</strong>{' '}
                                                        <span style={{
                                                            fontWeight: 'bold',
                                                            color: order.payment_status === 'PAID' ? 'var(--secondary-mint)' :
                                                                order.payment_status === 'PENDING' ? '#ffbe3c' :
                                                                    order.payment_status === 'FAILED' ? '#ff7695' : 'var(--text-main)'
                                                        }}>
                                                            {order.payment_status === 'PAID' ? '🟢 Paid' :
                                                                order.payment_status === 'PENDING' ? '🟡 Pending' :
                                                                    order.payment_status === 'COD' ? 'COD' : order.payment_status}
                                                        </span>
                                                    </p>
                                                    <p style={{ margin: 0, gridColumn: 'span 2' }}>
                                                        <strong>Shipping Address:</strong> {order.customer_address || 'N/A'}
                                                    </p>
                                                </div>

                                                {/* Items */}
                                                <div style={{ marginBottom: '15px' }}>
                                                    <h5 style={{ margin: '0 0 8px', color: 'var(--text-main)' }}>Ordered Items:</h5>
                                                    {order.items && order.items.map((item) => (
                                                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '5px', color: 'var(--text-main)' }}>
                                                            <span>{item.product_name} <strong>x {item.quantity}</strong> <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>(₹{item.price} each)</span></span>
                                                            <span>₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Customer Note */}
                                                {order.customer_note && (
                                                    <div style={{
                                                        marginTop: '12px',
                                                        padding: '12.5px',
                                                        borderRadius: '8px',
                                                        backgroundColor: 'var(--bg-cream)',
                                                        border: '1px solid var(--border-light)',
                                                        fontSize: '0.9rem',
                                                        marginBottom: '15px',
                                                        borderLeft: '4px solid var(--primary-pink)',
                                                        textAlign: 'left'
                                                    }}>
                                                        <strong style={{ color: 'var(--primary-pink)', display: 'block', marginBottom: '4px' }}>
                                                            Customer Note:
                                                        </strong>
                                                        <span style={{ color: 'var(--text-main)', fontStyle: 'italic' }}>
                                                            "{order.customer_note}"
                                                        </span>
                                                    </div>
                                                )}

                                                {/* Rejection Reason */}
                                                {order.status === 'REJECTED' && order.rejection_reason && (
                                                    <div style={{
                                                        marginTop: '12px',
                                                        padding: '12.5px',
                                                        borderRadius: '8px',
                                                        backgroundColor: 'rgba(239, 68, 68, 0.1)',
                                                        border: '1px solid rgba(239, 68, 68, 0.2)',
                                                        fontSize: '0.9rem',
                                                        marginBottom: '15px',
                                                        borderLeft: '4px solid #ef4444',
                                                        textAlign: 'left'
                                                    }}>
                                                        <strong style={{ color: '#ef4444', display: 'block', marginBottom: '4px' }}>
                                                            Rejection Reason:
                                                        </strong>
                                                        <span style={{ color: 'var(--text-main)', fontStyle: 'italic' }}>
                                                            "{order.rejection_reason}"
                                                        </span>
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f8f8f8', paddingTop: '15px' }}>
                                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                                                        {Number(order.discount_amount) > 0 ? (
                                                            <>
                                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                                    Subtotal: ₹{Number(order.total_amount).toFixed(2)}
                                                                </span>
                                                                <span style={{ fontSize: '0.85rem', color: '#ff7695', fontWeight: 'bold' }}>
                                                                    Coupon Discount: -₹{Number(order.discount_amount).toFixed(2)}
                                                                </span>
                                                                <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--secondary-mint)' }}>
                                                                    Final Bill: ₹{Number(order.final_amount).toFixed(2)}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            <span style={{ fontSize: '1.1rem', fontWeight: 'bold', color: 'var(--primary-pink)' }}>
                                                                Total Bill: ₹{Number(order.total_amount).toFixed(2)}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        {order.payment_method === 'UPI' && order.payment_status === 'PENDING' && (
                                                            <button
                                                                className="btn btn-outline"
                                                                style={{ padding: '8px 16px', fontSize: '0.85rem', color: '#ffbe3c', borderColor: '#ffbe3c', display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}
                                                                onClick={async () => {
                                                                    if (!window.confirm("Verify that you have received this payment on your UPI app/bank account before marking as PAID. Continue?")) return;
                                                                    try {
                                                                        await updateOrderPaymentStatus(order.id, 'PAID');
                                                                        setSuccessMsg("Payment status marked as PAID.");
                                                                        await loadDashboardData();
                                                                    } catch (err) {
                                                                        setError("Failed to update payment status.");
                                                                    }
                                                                }}
                                                            >
                                                                Mark Paid
                                                            </button>
                                                        )}

                                                        {order.status === 'PENDING' && (
                                                            <>
                                                                <button
                                                                    className="btn btn-primary"
                                                                    style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
                                                                    onClick={() => handleAcceptOrder(order.id)}
                                                                >
                                                                    <Check size={14} /> Accept Order
                                                                </button>
                                                                <button
                                                                    className="btn btn-secondary"
                                                                    style={{ padding: '8px 16px', fontSize: '0.85rem', color: '#ff7695', display: 'flex', alignItems: 'center', gap: '6px' }}
                                                                    onClick={() => handleRejectOrder(order.id)}
                                                                >
                                                                    <X size={14} /> Reject Order
                                                                </button>
                                                            </>
                                                        )}

                                                        {order.status === 'ACCEPTED' && (
                                                            <button
                                                                className="btn btn-primary"
                                                                style={{ padding: '8px 16px', fontSize: '0.85rem', backgroundColor: '#a855f7', borderColor: '#a855f7', display: 'flex', alignItems: 'center', gap: '6px' }}
                                                                onClick={() => handlePrepareOrder(order.id)}
                                                            >
                                                                <CheckCircle size={14} /> Start Preparing
                                                            </button>
                                                        )}

                                                        {order.status === 'PREPARING' && (
                                                            <button
                                                                className="btn btn-primary"
                                                                style={{ padding: '8px 16px', fontSize: '0.85rem', backgroundColor: '#f59e0b', borderColor: '#f59e0b', display: 'flex', alignItems: 'center', gap: '6px', color: 'white' }}
                                                                onClick={() => handleMarkOrderReady(order.id)}
                                                            >
                                                                <CheckCircle size={14} /> Mark Ready
                                                            </button>
                                                        )}

                                                        {order.status === 'READY' && (
                                                            <button
                                                                className="btn btn-primary"
                                                                style={{ padding: '8px 16px', fontSize: '0.85rem', backgroundColor: 'var(--secondary-mint)', borderColor: 'var(--secondary-mint)', display: 'flex', alignItems: 'center', gap: '6px' }}
                                                                onClick={() => handleCompleteOrder(order.id)}
                                                            >
                                                                <CheckCircle size={14} /> Mark Completed
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 7. SHOPKEEPER OFFERS */}
                    {activeSection === 'offers' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Manage Promotional Offers
                            </h2>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '30px', alignItems: 'start' }}>
                                {/* Form to add offers */}
                                <div className="glass-card" style={{ padding: '24px' }}>
                                    <h3 style={{ marginBottom: '15px' }}>{editingOfferId ? 'Edit Offer Campaign' : 'Create Offer Campaign'}</h3>
                                    <form onSubmit={handleOfferSubmit}>
                                        <div className="form-group" style={{ marginBottom: '15px' }}>
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Offer Title</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="E.g. Buy 2 Mocktails Get 1 Free"
                                                value={offerForm.title}
                                                onChange={(e) => setOfferForm({ ...offerForm, title: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group" style={{ marginBottom: '15px' }}>
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Image File</label>
                                            <input
                                                type="file"
                                                className="form-control"
                                                onChange={(e) => setOfferImage(e.target.files[0])}
                                            />
                                        </div>

                                        <div className="form-group" style={{ marginBottom: '15px' }}>
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Description</label>
                                            <textarea
                                                className="form-control"
                                                placeholder="Detail the specifications of this promo..."
                                                value={offerForm.description}
                                                onChange={(e) => setOfferForm({ ...offerForm, description: e.target.value })}
                                                style={{ minHeight: '70px' }}
                                                required
                                            ></textarea>
                                        </div>

                                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginBottom: '15px' }}>
                                            <div className="form-group">
                                                <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Start Date</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    value={offerForm.start_date}
                                                    onChange={(e) => setOfferForm({ ...offerForm, start_date: e.target.value })}
                                                    required
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>End Date</label>
                                                <input
                                                    type="date"
                                                    className="form-control"
                                                    value={offerForm.end_date}
                                                    onChange={(e) => setOfferForm({ ...offerForm, end_date: e.target.value })}
                                                    required
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group" style={{ marginBottom: '20px' }}>
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '6px' }}>Offer Status</label>
                                            <select
                                                className="form-control"
                                                value={offerForm.is_active ? 'true' : 'false'}
                                                onChange={(e) => setOfferForm({ ...offerForm, is_active: e.target.value === 'true' })}
                                            >
                                                <option value="true">Active & Visible</option>
                                                <option value="false">Inactive / Draft</option>
                                            </select>
                                        </div>

                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <button type="submit" className="btn btn-primary" style={{ padding: '10px 20px' }}>
                                                {editingOfferId ? 'Update Campaign' : 'Create Campaign'}
                                            </button>
                                            {editingOfferId && (
                                                <button
                                                    type="button"
                                                    className="btn btn-secondary"
                                                    onClick={() => {
                                                        setEditingOfferId(null);
                                                        setOfferForm({ title: '', description: '', start_date: '', end_date: '', is_active: true });
                                                    }}
                                                >
                                                    Cancel
                                                </button>
                                            )}
                                        </div>
                                    </form>
                                </div>

                                {/* List of current campaign offers */}
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {offers.map((off) => (
                                        <div key={off.id} className="glass-card" style={{ padding: '15px' }}>
                                            <h4 style={{ color: 'var(--primary-pink)', margin: '0 0 5px' }}>{off.title}</h4>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-main)', margin: '0 0 10px' }}>{off.description}</p>

                                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                Validity: {off.start_date} to {off.end_date}
                                            </span>

                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', borderTop: '1px solid #f8f8f8', paddingTop: '10px' }}>
                                                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: off.is_active ? 'var(--secondary-mint)' : '#ffcb6b' }}>
                                                    ● {off.is_active ? 'Active' : 'Inactive'}
                                                </span>

                                                <div style={{ display: 'flex', gap: '8px' }}>
                                                    <button
                                                        className="btn btn-secondary"
                                                        style={{ padding: '6px', borderRadius: '6px' }}
                                                        onClick={() => startEditOffer(off)}
                                                    >
                                                        <Edit size={12} />
                                                    </button>

                                                    <button
                                                        className="btn btn-secondary"
                                                        style={{ padding: '6px', borderRadius: '6px', color: '#ff7695' }}
                                                        onClick={() => handleDeleteOffer(off.id)}
                                                    >
                                                        <Trash2 size={12} />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 7.5. MESSAGES SECTION */}
                    {activeSection === 'messages' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Customer Messages
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                View and filter inquiries submitted through the "Send Us a Message" contact form.
                            </p>

                            {messages.length === 0 ? (
                                <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                                    <p style={{ color: 'var(--text-muted)' }}>No messages received yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '20px' }}>
                                    {messages.map((msg) => {
                                        const dateFormatted = new Date(msg.created_at).toLocaleString('en-IN', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: 'numeric',
                                            minute: '2-digit',
                                            hour12: true
                                        });
                                        return (
                                            <div
                                                key={msg.id}
                                                className="glass-card"
                                                style={{
                                                    padding: '24px',
                                                    borderLeft: msg.is_read ? '4px solid var(--border-light)' : '4px solid var(--primary-pink)',
                                                    transition: 'all 0.2s',
                                                    opacity: msg.is_read ? 0.85 : 1,
                                                    cursor: 'pointer'
                                                }}
                                                onClick={() => navigate('/')}
                                            >
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', flexWrap: 'wrap', gap: '10px', marginBottom: '15px' }}>
                                                    <div>
                                                        <h4 style={{ fontSize: '1.2rem', margin: '0 0 5px', color: 'var(--text-main)' }}>
                                                            {msg.name}
                                                        </h4>
                                                        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                                            Email: <span style={{ color: 'var(--primary-pink)' }}>{msg.email}</span>
                                                            {msg.phone && ` | Phone: ${msg.phone}`}
                                                        </p>
                                                    </div>

                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                            {dateFormatted}
                                                        </span>
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            fontWeight: 'bold',
                                                            backgroundColor: msg.is_read ? 'rgba(0,0,0,0.05)' : 'rgba(255, 87, 127, 0.1)',
                                                            color: msg.is_read ? 'var(--text-muted)' : 'var(--primary-pink)',
                                                            padding: '4px 10px',
                                                            borderRadius: '20px',
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '5px'
                                                        }}>
                                                            {msg.is_read ? '✓ Read' : '🔵 Unread'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div style={{
                                                    backgroundColor: 'var(--bg-cream)',
                                                    padding: '15px',
                                                    borderRadius: '8px',
                                                    border: '1px solid var(--border-light)',
                                                    fontSize: '0.95rem',
                                                    lineHeight: '1.5',
                                                    color: 'var(--text-main)',
                                                    marginBottom: '15px',
                                                    display: '-webkit-box',
                                                    WebkitLineClamp: 3,
                                                    WebkitBoxOrient: 'vertical',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis'
                                                }}>
                                                    {msg.message}
                                                </div>

                                                <div style={{ display: 'flex', gap: '10px' }}>
                                                    <button
                                                        className="btn btn-outline"
                                                        style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            setSelectedMessage(msg);
                                                        }}
                                                    >
                                                        View Full Message
                                                    </button>
                                                    {!msg.is_read && (
                                                        <button
                                                            className="btn btn-primary"
                                                            style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                                                            onClick={async (e) => {
                                                                e.stopPropagation();
                                                                try {
                                                                    await markContactMessageRead(msg.id);
                                                                    setSuccessMsg("Message marked as read.");
                                                                    await loadDashboardData();
                                                                } catch (err) {
                                                                    setError("Failed to mark message as read.");
                                                                }
                                                            }}
                                                        >
                                                            Mark as Read
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {/* Message Details Modal */}
                            {selectedMessage && (() => {
                                const msgDate = new Date(selectedMessage.created_at).toLocaleString('en-IN', {
                                    day: 'numeric',
                                    month: 'short',
                                    year: 'numeric',
                                    hour: 'numeric',
                                    minute: '2-digit',
                                    hour12: true
                                });
                                return (
                                    <div style={{
                                        position: 'fixed',
                                        top: 0,
                                        left: 0,
                                        right: 0,
                                        bottom: 0,
                                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                                        zIndex: 1000,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        padding: '20px',
                                        backdropFilter: 'blur(4px)'
                                    }} onClick={() => setSelectedMessage(null)}>
                                        <div style={{
                                            backgroundColor: 'var(--bg-main)',
                                            border: '1px solid var(--border-light)',
                                            borderRadius: '16px',
                                            maxWidth: '600px',
                                            width: '100%',
                                            padding: '30px',
                                            position: 'relative',
                                            boxShadow: '0 20px 40px rgba(0, 0, 0, 0.3)'
                                        }} onClick={(e) => e.stopPropagation()}>
                                            <button
                                                style={{
                                                    position: 'absolute',
                                                    right: '20px',
                                                    top: '20px',
                                                    background: 'none',
                                                    border: 'none',
                                                    fontSize: '1.5rem',
                                                    cursor: 'pointer',
                                                    color: 'var(--text-muted)'
                                                }}
                                                onClick={() => setSelectedMessage(null)}
                                            >
                                                ✕
                                            </button>

                                            <h3 style={{ fontSize: '1.5rem', marginBottom: '20px', color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
                                                Contact Message Details
                                            </h3>

                                            <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '25px' }}>
                                                <div>
                                                    <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Sender Name</strong>
                                                    <span style={{ fontSize: '1.1rem', fontWeight: '600', color: 'var(--text-main)' }}>{selectedMessage.name}</span>
                                                </div>
                                                <div>
                                                    <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Sender Email</strong>
                                                    <a href={`mailto:${selectedMessage.email}`} style={{ color: 'var(--primary-pink)', fontSize: '1rem', textDecoration: 'none' }}>{selectedMessage.email}</a>
                                                </div>
                                                {selectedMessage.phone && (
                                                    <div>
                                                        <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Phone Number</strong>
                                                        <span style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{selectedMessage.phone}</span>
                                                    </div>
                                                )}
                                                <div>
                                                    <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Submit Date & Time</strong>
                                                    <span style={{ fontSize: '1rem', color: 'var(--text-main)' }}>{msgDate}</span>
                                                </div>
                                                <div>
                                                    <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Status</strong>
                                                    <span style={{
                                                        fontSize: '0.85rem',
                                                        fontWeight: 'bold',
                                                        backgroundColor: selectedMessage.is_read ? 'rgba(0,0,0,0.05)' : 'rgba(255, 87, 127, 0.1)',
                                                        color: selectedMessage.is_read ? 'var(--text-muted)' : 'var(--primary-pink)',
                                                        padding: '4px 12px',
                                                        borderRadius: '20px'
                                                    }}>
                                                        {selectedMessage.is_read ? '✓ Read' : '🔵 Unread'}
                                                    </span>
                                                </div>
                                                <div>
                                                    <strong style={{ color: 'var(--text-muted)', fontSize: '0.85rem', display: 'block', marginBottom: '4px' }}>Full Message</strong>
                                                    <div style={{
                                                        backgroundColor: 'var(--bg-cream)',
                                                        border: '1px solid var(--border-light)',
                                                        padding: '20px',
                                                        borderRadius: '12px',
                                                        fontSize: '1rem',
                                                        lineHeight: '1.6',
                                                        color: 'var(--text-main)',
                                                        whiteSpace: 'pre-wrap',
                                                        maxHeight: '200px',
                                                        overflowY: 'auto'
                                                    }}>
                                                        {selectedMessage.message}
                                                    </div>
                                                </div>
                                            </div>

                                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px' }}>
                                                {!selectedMessage.is_read && (
                                                    <button
                                                        className="btn btn-primary"
                                                        onClick={async () => {
                                                            try {
                                                                await markContactMessageRead(selectedMessage.id);
                                                                setSuccessMsg("Message marked as read.");
                                                                setSelectedMessage(null);
                                                                await loadDashboardData();
                                                            } catch (err) {
                                                                setError("Failed to mark message as read.");
                                                            }
                                                        }}
                                                    >
                                                        Mark as Read
                                                    </button>
                                                )}
                                                <button
                                                    className="btn btn-secondary"
                                                    onClick={() => setSelectedMessage(null)}
                                                >
                                                    Close
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>
                    )}

                    {/* 8. SETTINGS */}
                    {activeSection === 'settings' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '25px', fontFamily: 'var(--font-heading)' }}>
                                App Settings
                            </h2>

                            <div style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', paddingBottom: '20px', marginBottom: '20px' }}>
                                <h4 style={{ marginBottom: '10px' }}>Application Theme</h4>
                                <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '15px' }}>
                                    Choose your visual interface style preference. Your selection will auto-persist for subsequent visits.
                                </p>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                                    <button
                                        className={`btn ${theme === 'light' ? 'btn-primary' : 'btn-outline'}`}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 20px',
                                            fontWeight: 600,
                                            borderWidth: '2px'
                                        }}
                                        onClick={() => setTheme('light')}
                                    >
                                        Light ☀️
                                    </button>

                                    <span style={{ fontSize: '1.2rem', color: 'var(--text-muted)' }}>↔</span>

                                    <button
                                        className={`btn ${theme === 'dark' ? 'btn-primary' : 'btn-outline'}`}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                            padding: '10px 20px',
                                            fontWeight: 600,
                                            borderWidth: '2px'
                                        }}
                                        onClick={() => setTheme('dark')}
                                    >
                                        Dark 🌙
                                    </button>
                                </div>
                            </div>

                            <div>
                                <h4 style={{ marginBottom: '10px' }}>Account Information</h4>
                                <p style={{ fontSize: '0.95rem', margin: '4px 0' }}>
                                    <strong>Username:</strong> {localStorage.getItem('username')}
                                </p>
                                <p style={{ fontSize: '0.95rem', margin: '4px 0' }}>
                                    <strong>Email/Login:</strong> {localStorage.getItem('email')}
                                </p>
                                <p style={{ fontSize: '0.95rem', margin: '4px 0' }}>
                                    <strong>Role:</strong> SHOPKEEPER (Administrator)
                                </p>
                            </div>
                        </div>
                    )}

                    {/* 9. PAYMENT SETTINGS */}
                    {activeSection === 'payment-settings' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '25px', fontFamily: 'var(--font-heading)' }}>
                                Payment Settings
                            </h2>
                            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px' }}>
                                Manage payments for the online store. Customers choosing online payment will pay parameters defined below.
                            </p>

                            <form onSubmit={handlePaymentSettingsSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px', maxWidth: '500px' }}>
                                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label htmlFor="shop-name-input" style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>Shop Name</label>
                                    <input
                                        id="shop-name-input"
                                        type="text"
                                        className="form-control"
                                        value={paymentSettings.shop_name}
                                        onChange={(e) => setPaymentSettings({ ...paymentSettings, shop_name: e.target.value })}
                                        required
                                        placeholder="e.g. Patel Cold Drink & Ice Cream"
                                        style={{ width: '100%' }}
                                    />
                                </div>

                                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label htmlFor="upi-id-input" style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>UPI ID</label>
                                    <input
                                        id="upi-id-input"
                                        type="text"
                                        className="form-control"
                                        value={paymentSettings.upi_id}
                                        onChange={(e) => setPaymentSettings({ ...paymentSettings, upi_id: e.target.value })}
                                        required
                                        placeholder="e.g. patelcoldrink@upi"
                                        style={{ width: '100%' }}
                                    />
                                </div>

                                <div className="form-group" style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                    <label style={{ fontWeight: 600, color: 'var(--text-main)', fontSize: '0.95rem' }}>QR Code</label>

                                    {paymentSettings.qr_code && (
                                        <div style={{ marginBottom: '15px' }}>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>Current QR Code:</p>
                                            <div style={{ padding: '15px', border: '1px solid var(--border-light)', borderRadius: '12px', display: 'inline-block', backgroundColor: 'white' }}>
                                                <img
                                                    src={paymentSettings.qr_code}
                                                    alt="Current QR Code"
                                                    style={{ maxWidth: '200px', height: 'auto', display: 'block', borderRadius: '8px' }}
                                                />
                                            </div>
                                        </div>
                                    )}

                                    <input
                                        id="qr-code-file-input"
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) => {
                                            if (e.target.files && e.target.files[0]) {
                                                setPaymentQRFile(e.target.files[0]);
                                            }
                                        }}
                                        style={{ marginTop: '8px' }}
                                    />
                                    <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                                        Upload your official UPI QR code graphic.
                                    </small>
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '15px' }}>
                                    Save Payment Settings
                                </button>
                            </form>
                        </div>
                    )}

                    {/* 10. SALES DASHBOARD SECTION */}
                    {activeSection === 'sales-dashboard' && salesDashboard && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                Sales & Operations Analytics
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25.5px' }}>
                                Real-time tracking of revenue metrics, product popularity, and weekly sales trends.
                            </p>

                            {/* Stats grid */}
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '8px' }}>Total Revenue</h4>
                                    <p style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'var(--secondary-mint)' }}>₹{salesDashboard.total_revenue.toFixed(2)}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Cumulative earnings</span>
                                </div>

                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: 'var(--primary-pink)', fontSize: '0.9rem', marginBottom: '8px' }}>Monthly Sales</h4>
                                    <p style={{ fontSize: '2.2rem', fontWeight: 'bold', color: 'var(--primary-pink)' }}>₹{salesDashboard.monthly_sales.toFixed(2)}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Current month</span>
                                </div>

                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: '#ffbe3c', fontSize: '0.9rem', marginBottom: '8px' }}>Today's Sales</h4>
                                    <p style={{ fontSize: '2.2rem', fontWeight: 'bold', color: '#ffbe3c' }}>₹{salesDashboard.today_sales.toFixed(2)}</p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Last 24 hours</span>
                                </div>

                                <div className="glass-card" style={{ padding: '20px', textAlign: 'center' }}>
                                    <h4 style={{ color: '#ff7695', fontSize: '0.9rem', marginBottom: '8px' }}>Most Popular</h4>
                                    <p style={{ fontSize: '1.2rem', fontWeight: 'bold', marginTop: '10px', color: '#ff7695', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                        {salesDashboard.most_ordered_item?.name !== "None" ? salesDashboard.most_ordered_item?.name : 'No sales yet'}
                                    </p>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {salesDashboard.most_ordered_item?.quantity > 0 ? `${salesDashboard.most_ordered_item?.quantity} units sold` : 'N/A'}
                                    </span>
                                </div>
                            </div>

                            {/* Weekly Chart */}
                            <div className="glass-card" style={{ padding: '30px', marginBottom: '30px' }}>
                                <h3 style={{ margin: '0 0 20px', fontSize: '1.3rem', fontFamily: 'var(--font-heading)' }}>Weekly Revenue Trend</h3>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', height: '240px', padding: '10px 0', borderBottom: '2px solid var(--border-light)' }}>
                                    {(() => {
                                        const maxRevenue = Math.max(...(salesDashboard.weekly_chart?.map(d => d.revenue) || []), 1);
                                        return salesDashboard.weekly_chart?.map((dayData, idx) => {
                                            const pct = (dayData.revenue / maxRevenue) * 80 + 10; // minimum height 10%
                                            return (
                                                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flex: 1, height: '100%', justifyContent: 'flex-end' }}>
                                                    <div style={{ position: 'relative', width: '60%', display: 'flex', justifyContent: 'center' }}>
                                                        {/* Tooltip */}
                                                        <div className="chart-tooltip" style={{
                                                            position: 'absolute',
                                                            bottom: '105%',
                                                            backgroundColor: 'var(--text-main)',
                                                            color: 'white',
                                                            fontSize: '0.75rem',
                                                            padding: '4px 8px',
                                                            borderRadius: '4px',
                                                            whiteSpace: 'nowrap',
                                                            opacity: 0,
                                                            transition: 'opacity 0.2s',
                                                            pointerEvents: 'none',
                                                            zIndex: 10
                                                        }}>
                                                            ₹{dayData.revenue.toFixed(2)}
                                                        </div>
                                                        {/* Custom CSS Bar */}
                                                        <div
                                                            className="chart-bar"
                                                            style={{
                                                                width: '100%',
                                                                height: `${pct}%`,
                                                                background: 'linear-gradient(135deg, var(--primary-pink), var(--primary-light))',
                                                                borderRadius: '6px 6px 0 0',
                                                                cursor: 'pointer',
                                                                transition: 'all 0.3s ease-in-out'
                                                            }}
                                                            onMouseEnter={(e) => {
                                                                e.currentTarget.style.transform = 'scaleY(1.05)';
                                                                // Tooltip is the previous sibling
                                                                if (e.currentTarget.previousSibling) {
                                                                    e.currentTarget.previousSibling.style.opacity = 1;
                                                                }
                                                            }}
                                                            onMouseLeave={(e) => {
                                                                e.currentTarget.style.transform = 'none';
                                                                if (e.currentTarget.previousSibling) {
                                                                    e.currentTarget.previousSibling.style.opacity = 0;
                                                                }
                                                            }}
                                                        />
                                                    </div>
                                                    <span style={{ fontSize: '0.8rem', marginTop: '10px', fontWeight: 600, color: 'var(--text-muted)' }}>
                                                        {dayData.day.substring(0, 3)}
                                                    </span>
                                                </div>
                                            );
                                        });
                                    })()}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 11. COUPONS SECTION */}
                    {activeSection === 'coupons' && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }}>

                            {/* Add / Edit Coupons Form */}
                            <div className="glass-card" style={{ padding: '30px' }}>
                                <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                    {editingCouponId ? 'Edit Discount Coupon' : 'Create Discount Coupon'}
                                </h2>
                                <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                                    Add promo codes that customers can apply at checkout.
                                </p>

                                <form onSubmit={handleCouponSubmit}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Coupon Code</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="E.g. SUMMER50"
                                                value={couponForm.code}
                                                onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value.toUpperCase() })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Discount Type</label>
                                            <select
                                                className="form-control"
                                                value={couponForm.discount_type}
                                                onChange={(e) => setCouponForm({ ...couponForm, discount_type: e.target.value })}
                                                required
                                            >
                                                <option value="PERCENTAGE">Percentage (%)</option>
                                                <option value="FIXED">Fixed Amount (₹)</option>
                                            </select>
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Discount Value</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                className="form-control"
                                                placeholder={couponForm.discount_type === 'PERCENTAGE' ? 'E.g. 10' : 'E.g. 50'}
                                                value={couponForm.discount_value}
                                                onChange={(e) => setCouponForm({ ...couponForm, discount_value: e.target.value })}
                                                required
                                                min="0.01"
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px', marginBottom: '20px' }}>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Max Discount (Optional)</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                className="form-control"
                                                placeholder="E.g. 100"
                                                value={couponForm.max_discount}
                                                onChange={(e) => setCouponForm({ ...couponForm, max_discount: e.target.value })}
                                                min="0"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Minimum Order Amount</label>
                                            <input
                                                type="number"
                                                step="0.01"
                                                className="form-control"
                                                placeholder="E.g. 150"
                                                value={couponForm.minimum_order_amount}
                                                onChange={(e) => setCouponForm({ ...couponForm, minimum_order_amount: e.target.value })}
                                                required
                                                min="0"
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Status</label>
                                            <select
                                                className="form-control"
                                                value={couponForm.is_active ? 'true' : 'false'}
                                                onChange={(e) => setCouponForm({ ...couponForm, is_active: e.target.value === 'true' })}
                                            >
                                                <option value="true">Active & Usable</option>
                                                <option value="false">Inactive / Disabled</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '25px' }}>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Start Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={couponForm.start_date}
                                                onChange={(e) => setCouponForm({ ...couponForm, start_date: e.target.value })}
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Expiry Date</label>
                                            <input
                                                type="date"
                                                className="form-control"
                                                value={couponForm.expiry_date}
                                                onChange={(e) => setCouponForm({ ...couponForm, expiry_date: e.target.value })}
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                                            {editingCouponId ? 'Modify Coupon' : 'Create Coupon'}
                                        </button>
                                        {editingCouponId && (
                                            <button
                                                type="button"
                                                className="btn btn-secondary"
                                                onClick={() => {
                                                    setEditingCouponId(null);
                                                    setCouponForm({
                                                        code: '',
                                                        discount_type: 'PERCENTAGE',
                                                        discount_value: '',
                                                        max_discount: '',
                                                        minimum_order_amount: '0.00',
                                                        start_date: '',
                                                        expiry_date: '',
                                                        is_active: true
                                                    });
                                                }}
                                            >
                                                Cancel
                                            </button>
                                        )}
                                    </div>
                                </form>
                            </div>

                            {/* Coupons list */}
                            <div className="glass-card" style={{ padding: '30px' }}>
                                <h3 style={{ margin: '0 0 20px', fontFamily: 'var(--font-heading)' }}>Configure Store Coupons</h3>

                                {coupons.length === 0 ? (
                                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>No discount coupons configured yet.</p>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                        {coupons.map((coupon) => (
                                            <div key={coupon.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '15px 20px', border: '1px solid var(--border-light)', borderRadius: '12px', background: 'var(--bg-cream)' }}>
                                                <div style={{ textAlign: 'left' }}>
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                        <span style={{ fontSize: '1.1rem', fontWeight: 'bold', letterSpacing: '0.5px', color: 'var(--primary-pink)' }}>
                                                            {coupon.code}
                                                        </span>
                                                        <span style={{
                                                            fontSize: '0.75rem',
                                                            fontWeight: 'bold',
                                                            backgroundColor: coupon.is_active ? 'rgba(46, 125, 50, 0.1)' : 'rgba(198, 40, 40, 0.1)',
                                                            color: coupon.is_active ? '#2e7d32' : '#c62828',
                                                            padding: '2px 8px',
                                                            borderRadius: '8px'
                                                        }}>
                                                            {coupon.is_active ? 'Active' : 'Disabled'}
                                                        </span>
                                                    </div>
                                                    <div style={{ marginTop: '5px', fontSize: '0.9rem', color: 'var(--text-main)', textAlign: 'left' }}>
                                                        <span><strong>Discount:</strong> {coupon.discount_value}{coupon.discount_type === 'PERCENTAGE' ? '%' : ' INR'}</span>
                                                        {coupon.max_discount && <span style={{ marginLeft: '15px' }}><strong>Max discount:</strong> ₹{coupon.max_discount}</span>}
                                                        <span style={{ marginLeft: '15px' }}><strong>Min bill:</strong> ₹{coupon.minimum_order_amount}</span>
                                                    </div>
                                                    <div style={{ marginTop: '4px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                                        Validity: {coupon.start_date} to {coupon.expiry_date}
                                                    </div>
                                                </div>

                                                <div style={{ display: 'flex', gap: '10px' }}>
                                                    <button
                                                        className="btn btn-outline"
                                                        style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                                                        onClick={() => startEditCoupon(coupon)}
                                                    >
                                                        Edit
                                                    </button>
                                                    <button
                                                        className="btn btn-secondary"
                                                        style={{ padding: '6px 12px', fontSize: '0.8rem', color: '#ff7695' }}
                                                        onClick={() => handleDeleteCoupon(coupon.id)}
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </main>
            </div>

            <Footer />
        </div>
    );
};

export default ShopkeeperDashboard;

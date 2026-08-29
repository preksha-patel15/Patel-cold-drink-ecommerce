import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import {
    getMyProfile, updateMyProfile, getCustomerMenu,
    createOrder, getOrders, getActiveOffers,
    getShopLocation, logoutUser, getPaymentSettings,
    getWishlist, addToWishlist, removeFromWishlist,
    getReviews, addReview, validateCouponCode
} from '../services/api';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ShopMap from '../components/ShopMap';
import {
    User, BookOpen, MapPin, History, Gift, Settings,
    LogOut, ShoppingCart, CheckCircle, AlertTriangle,
    Plus, Minus, Trash2, Sun, Moon, Info, CreditCard,
    Heart, Star
} from 'lucide-react';

const CustomerDashboard = ({ activeSection: propActiveSection }) => {
    const navigate = useNavigate();
    const location = useLocation();

    // Resolve active section from prop or URL path
    const getActiveSectionFromPath = () => {
        const path = location.pathname;
        if (path.includes('/customer/profile')) return 'profile';
        if (path.includes('/customer/menu')) return 'menu';
        if (path.includes('/customer/cart')) return 'cart';
        if (path.includes('/customer/orders')) return 'orders';
        if (path.includes('/customer/location')) return 'location';
        if (path.includes('/customer/offers')) return 'offers';
        if (path.includes('/customer/settings')) return 'settings';
        return 'overview';
    };

    const activeSection = propActiveSection || getActiveSectionFromPath();

    // State
    const [profile, setProfile] = useState({
        full_name: '',
        mobile_number: '',
        address: '',
        profile_completed: false
    });

    const [menu, setMenu] = useState({});
    const [cart, setCart] = useState([]);
    const [customerNote, setCustomerNote] = useState('');
    const [orders, setOrders] = useState([]);
    const [offers, setOffers] = useState([]);
    const [shopLocation, setShopLocation] = useState({});
    const [shopPaymentSettings, setShopPaymentSettings] = useState({
        shop_name: '',
        upi_id: '',
        qr_code: null
    });
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [wishlist, setWishlist] = useState([]);
    const [couponCode, setCouponCode] = useState('');
    const [couponError, setCouponError] = useState(null);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [submittingReview, setSubmittingReview] = useState(false);
    const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '', product_id: '', order_id: '' });
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [viewingReviewsProduct, setViewingReviewsProduct] = useState(null);
    const [productReviewsList, setProductReviewsList] = useState([]);

    // Menu search and filters state
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [priceRange, setPriceRange] = useState({ min: 0, max: 500 });

    const getAllProducts = () => {
        let all = [];
        Object.keys(menu).forEach(cat => {
            if (Array.isArray(menu[cat])) {
                all = [...all, ...menu[cat]];
            }
        });
        return all;
    };

    const getFilteredProducts = () => {
        const productsList = getAllProducts();
        return productsList.filter(prod => {
            const matchSearch = searchTerm.trim() === '' ||
                prod.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                prod.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                (prod.category_display || prod.category)?.toLowerCase().includes(searchTerm.toLowerCase());

            const matchCategory = selectedCategory === 'All' ||
                prod.category === selectedCategory ||
                prod.category_display?.toLowerCase() === selectedCategory.toLowerCase();

            const price = parseFloat(prod.price) || 0;
            const matchPrice = price >= priceRange.min && price <= priceRange.max;

            return matchSearch && matchCategory && matchPrice;
        });
    };

    const filteredProducts = getFilteredProducts();
    const groupedFiltered = {};
    filteredProducts.forEach(prod => {
        const catLabel = prod.category_display || prod.category;
        if (!groupedFiltered[catLabel]) {
            groupedFiltered[catLabel] = [];
        }
        groupedFiltered[catLabel].push(prod);
    });

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [successMsg, setSuccessMsg] = useState(null);
    const [profileMessage, setProfileMessage] = useState(null);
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

    useEffect(() => {
        if (profileMessage) {
            const timer = setTimeout(() => {
                setProfileMessage(null);
            }, 3000);
            return () => clearTimeout(timer);
        }
    }, [profileMessage]);

    // Load baseline parameters
    useEffect(() => {
        const fetchBaseData = async () => {
            setLoading(true);
            try {
                // 1. Fetch Profile
                const profileData = await getMyProfile();
                setProfile(profileData);

                // 2. Fetch Active Offers to determine if section is available
                const offersData = await getActiveOffers();
                setOffers(offersData);

                // 3. Fetch menu
                const menuData = await getCustomerMenu();
                setMenu(menuData);

                // 4. Fetch orders
                const ordersData = await getOrders();
                setOrders(ordersData);

                // 5. Fetch shop location
                const locationData = await getShopLocation();
                setShopLocation(locationData);

                // 5b. Fetch public shop payment settings
                try {
                    const paySet = await getPaymentSettings();
                    setShopPaymentSettings(paySet);
                } catch (paySetErr) {
                    console.error("Error loading payment settings for customer checkout:", paySetErr);
                }

                // 5c. Fetch customer wishlist details
                try {
                    const wishlistData = await getWishlist();
                    setWishlist(wishlistData);
                } catch (wlErr) {
                    console.error("Error loading customer wishlist:", wlErr);
                }

                // 6. Restore local cart if exists
                const storedCart = localStorage.getItem('localCart');
                if (storedCart) {
                    try {
                        setCart(JSON.parse(storedCart));
                    } catch (e) {
                        localStorage.removeItem('localCart');
                    }
                }
            } catch (err) {
                console.error("Dashboard fetch error:", err);
                setError("Could not retrieve dashboard parameters. Please verify Django services.");
            } finally {
                setLoading(false);
            }
        };
        fetchBaseData();
    }, []);

    // Theme Sync on load/update
    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('appTheme', theme);
    }, [theme]);

    // Sync Cart to storage
    const syncCart = (newCart) => {
        setCart(newCart);
        localStorage.setItem('localCart', JSON.stringify(newCart));
    };

    const handleLogout = async () => {
        try {
            await logoutUser();
        } catch (e) {
            console.warn("Logout request failed on server, continuing client cleanup.");
        }
        localStorage.clear();
        window.dispatchEvent(new Event('storage'));
        navigate('/login');
    };

    // Profile Update Submission
    const handleProfileSubmit = async (e) => {
        e.preventDefault();
        setProfileMessage(null);
        setError(null);

        if (!profile.full_name.trim() || !profile.mobile_number.trim() || !profile.address.trim()) {
            setError("All profile fields (Name, Mobile, Address) are required to complete your profile.");
            return;
        }

        try {
            const updated = await updateMyProfile(profile);
            setProfile(updated);
            setProfileMessage({ type: 'success', text: 'Profile updated successfully!' });

            // Update Name in localStorage
            localStorage.setItem('full_name', updated.full_name);
            window.dispatchEvent(new Event('storage'));
        } catch (err) {
            console.error(err);
            setError("Failed to update profile. Please try again.");
        }
    };

    // Cart Operations helper functions
    const getLatestProductStatus = (productId) => {
        if (!menu) return null;
        for (const cat of Object.keys(menu)) {
            const list = menu[cat];
            if (Array.isArray(list)) {
                const found = list.find(p => p.id === productId);
                if (found) return found;
            }
        }
        return null;
    };

    const isCartItemAvailable = (item) => {
        const latestInfo = getLatestProductStatus(item.product.id);
        return latestInfo ? latestInfo.is_available : item.product.is_available;
    };

    const hasUnavailableItems = cart.some(item => !isCartItemAvailable(item));

    // Cart Operations
    const addToCart = (product) => {
        // Enforce availability check on Add to Cart
        const latestInfo = getLatestProductStatus(product.id) || product;
        if (!latestInfo.is_available) {
            setError(`${product.name} is currently unavailable.`);
            return;
        }

        const existingIndex = cart.findIndex((item) => item.product.id === product.id);
        const newCart = [...cart];

        if (existingIndex > -1) {
            newCart[existingIndex].quantity += 1;
        } else {
            newCart.push({ product, quantity: 1 });
        }
        syncCart(newCart);
        setSuccessMsg(`Added ${product.name} to cart.`);
        setTimeout(() => setSuccessMsg(null), 2500);
    };

    const updateQuantity = (productId, delta) => {
        const productLatest = getLatestProductStatus(productId);
        if (delta > 0 && productLatest && !productLatest.is_available) {
            setError(`${productLatest.name} is currently unavailable.`);
            return;
        }

        const newCart = cart.map((item) => {
            if (item.product.id === productId) {
                const newQty = item.quantity + delta;
                return newQty > 0 ? { ...item, quantity: newQty } : null;
            }
            return item;
        }).filter(Boolean);
        syncCart(newCart);
    };

    const removeFromCart = (productId) => {
        const newCart = cart.filter((item) => item.product.id !== productId);
        syncCart(newCart);
    };

    const getCartTotal = () => {
        return cart.reduce((tot, item) => tot + Number(item.product.price) * item.quantity, 0).toFixed(2);
    };

    // Order Placement
    const handlePlaceOrder = async () => {
        setError(null);
        setSuccessMsg(null);

        // Enforce cart item availability validation checks on place order
        const unavailableItem = cart.find(item => !isCartItemAvailable(item));
        if (unavailableItem) {
            setError(`${unavailableItem.product.name} is currently unavailable.`);
            return;
        }

        // Business Rules: Profile complete guard
        if (!profile.profile_completed || !profile.full_name || !profile.address || !profile.mobile_number) {
            setError("Please complete your profile before placing an order.");
            return;
        }

        if (cart.length === 0) {
            setError("Your cart is empty.");
            return;
        }

        if (paymentMethod === 'UPI') {
            const isUpiEnabled = shopPaymentSettings.upi_id && shopPaymentSettings.shop_name && shopPaymentSettings.qr_code;
            if (!isUpiEnabled) {
                setError("Online payment is currently unavailable. Please choose Cash on Delivery.");
                return;
            }
        }

        try {
            const orderPayload = {
                items: cart.map(item => ({
                    product_id: item.product.id,
                    quantity: item.quantity
                })),
                customer_note: customerNote.trim() || undefined,
                payment_method: paymentMethod,
                coupon_code: appliedCoupon ? appliedCoupon.code : undefined
            };

            const newOrderObj = await createOrder(orderPayload);
            setSuccessMsg("Order placed successfully! Status: PENDING");
            syncCart([]); // Clear cart
            setCustomerNote(''); // Clear note
            setAppliedCoupon(null);
            setCouponCode('');

            // Refresh Orders history
            const freshOrders = await getOrders();
            setOrders(freshOrders);

            // Redirect to Order History
            setTimeout(() => {
                navigate('/customer/orders');
            }, 2000);
        } catch (err) {
            console.error(err);
            if (err.response && err.response.data && err.response.data.error) {
                setError(err.response.data.error);
            } else {
                setError("Failed to place order. A product in your cart may have become unavailable.");
            }
        }
    };

    const handleApplyCoupon = async () => {
        setCouponError(null);
        if (!couponCode.trim()) {
            setCouponError("Please enter a coupon code.");
            return;
        }
        try {
            const tot = getCartTotal();
            const res = await validateCouponCode(couponCode, tot);
            if (res.valid) {
                setAppliedCoupon(res);
                setSuccessMsg(`Coupon '${res.code}' applied successfully! Discount: ₹${res.discount_amount.toFixed(2)}`);
            } else {
                setCouponError(res.error || "Invalid coupon.");
            }
        } catch (err) {
            console.error("Coupon validation error:", err);
            setCouponError(err.response?.data?.error || "Failed to validate coupon.");
        }
    };

    const toggleWishlist = async (product) => {
        try {
            const existing = wishlist.find(item => item.product === product.id);
            if (existing) {
                await removeFromWishlist(existing.id);
                setWishlist(wishlist.filter(item => item.id !== existing.id));
                setSuccessMsg(`Removed ${product.name} from wishlist.`);
            } else {
                const val = await addToWishlist(product.id);
                setWishlist([...wishlist, val]);
                setSuccessMsg(`Added ${product.name} to wishlist.`);
            }
        } catch (err) {
            console.error("Wishlist error:", err);
            setError("Failed to update wishlist.");
        }
    };

    const handleOpenReviewModal = (productId, orderId) => {
        setReviewForm({ rating: 5, comment: '', product_id: productId, order_id: orderId });
        setShowReviewModal(true);
    };

    const handleReviewSubmit = async (e) => {
        e.preventDefault();
        setSubmittingReview(true);
        setError(null);
        setSuccessMsg(null);
        try {
            const payload = {
                product: reviewForm.product_id,
                order: reviewForm.order_id,
                rating: reviewForm.rating,
                review: reviewForm.comment
            };
            await addReview(payload);
            setSuccessMsg("Your review has been submitted successfully!");
            setShowReviewModal(false);

            // Reload orders to reflect updated state/reviews
            const ordersData = await getOrders();
            setOrders(ordersData);

            // Reload menu to update average ratings
            const menuData = await getCustomerMenu();
            setMenu(menuData);
        } catch (err) {
            console.error("Review submit error:", err);
            setError(err.response?.data?.error || err.response?.data?.order || err.response?.data?.product || "Failed to submit review.");
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleViewProductReviews = async (product) => {
        setViewingReviewsProduct(product);
        try {
            const reviews = await getReviews(product.id);
            setProductReviewsList(reviews);
        } catch (err) {
            console.error("Error fetching reviews:", err);
            setProductReviewsList([]);
        }
    };

    // Section Nav Links
    const navItems = [
        { id: 'overview', label: 'Dashboard Overview', icon: Info, path: '/customer/dashboard' },
        { id: 'profile', label: 'Complete Profile', icon: User, path: '/customer/profile', alert: !profile.profile_completed },
        { id: 'menu', label: 'Check Menu', icon: BookOpen, path: '/customer/menu' },
        { id: 'cart', label: 'My Cart', icon: ShoppingCart, path: '/customer/cart', badge: cart.length },
        { id: 'orders', label: 'Order History', icon: History, path: '/customer/orders' },
        { id: 'wishlist', label: 'My Wishlist', icon: Heart, path: '/customer/wishlist', badge: wishlist.length },
        { id: 'location', label: 'Shop Location', icon: MapPin, path: '/customer/location' },
    ];

    // Dynamically add Offers section to navigation ONLY if active offers exist
    if (offers && offers.length > 0) {
        navItems.splice(6, 0, { id: 'offers', label: 'Special Offers', icon: Gift, path: '/customer/offers' });
    }

    navItems.push({ id: 'settings', label: 'Settings', icon: Settings, path: '/customer/settings' });

    if (loading) {
        return (
            <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
                <p style={{ fontFamily: 'var(--font-heading)', fontSize: '1.2rem', color: 'var(--primary-pink)' }}>
                    Loading your sweet dashboard panel...
                </p>
            </div>
        );
    }

    return (
        <div style={{ backgroundColor: 'var(--bg-main)', minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Navbar />

            <div className="dashboard-container" style={{ display: 'flex', flex: 1, padding: '100px 0 40px', maxWidth: '1200px', margin: '0 auto', width: '100%' }}>

                {/* Left Side: Sidebar */}
                <aside className="dashboard-sidebar" style={{ width: '280px', padding: '20px', borderRight: '1px solid rgba(0, 0, 0, 0.05)' }}>
                    <div className="sidebar-profile-info" style={{ padding: '0 10px 20px', borderBottom: '1px solid rgba(0,0,0,0.05)', marginBottom: '20px' }}>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-main)', wordBreak: 'break-all' }}>
                            Hello, {profile.full_name || 'Valued Customer'}
                        </h3>
                        <span style={{ fontSize: '0.8rem', color: 'var(--primary-pink)', fontWeight: 600 }}>Customer</span>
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
                                                backgroundColor: isSelected ? 'var(--primary-pink)' : 'transparent',
                                                fontWeight: isSelected ? 600 : 500,
                                                transition: 'all 0.2s'
                                            }}
                                        >
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                                <IconComponent size={18} />
                                                <span>{item.label}</span>
                                            </div>

                                            {item.alert && (
                                                <span style={{ backgroundColor: '#ffbe3c', color: '#1a1a1a', padding: '2px 8px', borderRadius: '10px', fontSize: '0.7rem', fontWeight: 'bold' }}>
                                                    ⚠ Need Info
                                                </span>
                                            )}

                                            {item.badge !== undefined && item.badge > 0 ? (
                                                <span style={{ backgroundColor: 'var(--secondary-mint)', color: 'white', padding: '2px 8px', borderRadius: '10px', fontSize: '0.75rem', fontWeight: 'bold' }}>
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

                {/* Right Side: Content Area */}
                <main className="dashboard-content" style={{ flex: 1, padding: '0 30px' }}>

                    {/* Global Alert Notification block */}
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

                            {/* If user gets blocked from placing order due to incomplete profile, show custom button */}
                            {error.includes("complete your profile") && (
                                <button
                                    className="btn btn-secondary"
                                    onClick={() => navigate('/customer/profile')}
                                    style={{ marginLeft: '15px', padding: '6px 12px', fontSize: '0.8rem' }}
                                >
                                    Complete Profile
                                </button>
                            )}
                        </div>
                    )}

                    {/* SECTION RENDERERS */}

                    {/* 1. OVERVIEW SECTION */}
                    {activeSection === 'overview' && (
                        <div>
                            <h2 style={{ fontSize: '2rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                Welcome to your Dashboard
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Select one of the parameters below to configure your profile or browse Patel Cold Drink & Ice Cream.
                            </p>

                            {/* Summary Stats Row */}
                            <div style={{ display: 'flex', gap: '15px', flexWrap: 'wrap', marginBottom: '30px' }}>
                                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', padding: '10px 18px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: profile.profile_completed ? 'var(--secondary-mint)' : '#ffbe3c' }}></span>
                                    <span style={{ color: 'var(--text-muted)' }}>Profile:</span>
                                    <strong style={{ color: 'var(--text-main)' }}>{profile.profile_completed ? 'Completed' : 'Action Required'}</strong>
                                </div>
                                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', padding: '10px 18px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                                    <ShoppingCart size={14} color="var(--primary-pink)" />
                                    <span style={{ color: 'var(--text-muted)' }}>Cart:</span>
                                    <strong style={{ color: 'var(--text-main)' }}>{cart.length} items</strong>
                                </div>
                                <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-light)', padding: '10px 18px', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
                                    <History size={14} color="var(--primary-pink)" />
                                    <span style={{ color: 'var(--text-muted)' }}>Total Orders:</span>
                                    <strong style={{ color: 'var(--text-main)' }}>{orders.length} placed</strong>
                                </div>
                            </div>

                            {/* Interactive Options Cards Grid */}
                            <div className="dashboard-cards-grid">
                                <div className="dashboard-card" onClick={() => navigate('/customer/profile')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <User size={24} />
                                    </div>
                                    <h4>Complete Profile</h4>
                                    <p>Manage your delivery coordinates & details</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/customer/menu')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <BookOpen size={24} />
                                    </div>
                                    <h4>Check Menu</h4>
                                    <p>Browse chilling fresh drinks & ice creams</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/customer/location')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <MapPin size={24} />
                                    </div>
                                    <h4>Shop Location</h4>
                                    <p>Find our physical location on real map</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/customer/orders')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <History size={24} />
                                    </div>
                                    <h4>Order History</h4>
                                    <p>Track your past and pending order statuses</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/customer/offers')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <Gift size={24} />
                                    </div>
                                    <h4>Special Offers</h4>
                                    <p>Maximize savings with current discounts</p>
                                </div>
                                <div className="dashboard-card" onClick={() => navigate('/customer/settings')}>
                                    <div className="dashboard-card-icon-wrapper">
                                        <Settings size={24} />
                                    </div>
                                    <h4>App Settings</h4>
                                    <p>Modify light/dark preferences & account credentials</p>
                                </div>
                            </div>

                            {/* Quick info */}
                            <div className="glass-card" style={{ padding: '25px' }}>
                                <h4 style={{ marginBottom: '12px' }}>Latest active promo!</h4>
                                {offers.length > 0 ? (
                                    <div>
                                        <h5 style={{ color: 'var(--primary-pink)', fontSize: '1.2rem', marginBottom: '8px' }}>{offers[0].title}</h5>
                                        <p style={{ color: 'var(--text-muted)' }}>{offers[0].description}</p>
                                    </div>
                                ) : (
                                    <p style={{ color: 'var(--text-muted)' }}>No promotional offers available right now. Check back later!</p>
                                )}
                            </div>
                        </div>
                    )}

                    {/* 2. COMPLETE PROFILE SECTION */}
                    {activeSection === 'profile' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                Complete Your Profile
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                Please fill in your primary details. These are required to accept and deliver your cold drink and ice cream orders.
                            </p>

                            {profileMessage && (
                                <div className="form-success-alert" style={{ marginBottom: '20px' }}>
                                    <CheckCircle size={18} style={{ marginRight: '8px', verticalAlign: 'middle' }} />
                                    {profileMessage.text}
                                </div>
                            )}

                            <form onSubmit={handleProfileSubmit}>
                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Full Name</label>
                                    <input
                                        type="text"
                                        className="form-control"
                                        placeholder="Enter your full name"
                                        value={profile.full_name}
                                        onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '20px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Mobile Number</label>
                                    <input
                                        type="tel"
                                        className="form-control"
                                        placeholder="e.g. +91 99988 77665"
                                        value={profile.mobile_number}
                                        onChange={(e) => setProfile({ ...profile, mobile_number: e.target.value })}
                                        required
                                    />
                                </div>

                                <div className="form-group" style={{ marginBottom: '25px' }}>
                                    <label style={{ display: 'block', fontWeight: 650, marginBottom: '8px' }}>Delivery Address</label>
                                    <textarea
                                        className="form-control"
                                        placeholder="Enter your complete home/office address details"
                                        value={profile.address}
                                        onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                                        style={{ minHeight: '100px' }}
                                        required
                                    ></textarea>
                                </div>

                                <button type="submit" className="btn btn-primary" style={{ padding: '12px 24px' }}>
                                    Update Profile Details
                                </button>
                            </form>
                        </div>
                    )}

                    {/* 3. MENU SECTION */}
                    {activeSection === 'menu' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Check Menu & Shop Specialties
                            </h2>

                            {Object.keys(menu).length === 0 ? (
                                <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                                    <p style={{ color: 'var(--text-muted)' }}>There are currently no products available in the menu.</p>
                                </div>
                            ) : (
                                <>
                                    {/* Search and Filters panel */}
                                    <div className="glass-card" style={{ padding: '24px', marginBottom: '35px', borderRadius: '16px', border: '1px solid var(--border-light)' }}>
                                        <div style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                                            gap: '20px',
                                            alignItems: 'end'
                                        }}>
                                            {/* Search Bar */}
                                            <div className="form-group" style={{ margin: 0 }}>
                                                <label htmlFor="menuSearch" style={{ display: 'block', fontWeight: '700', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                    Search
                                                </label>
                                                <div style={{ position: 'relative' }}>
                                                    <input
                                                        type="text"
                                                        id="menuSearch"
                                                        className="form-control"
                                                        style={{ paddingLeft: '40px', paddingRight: '40px', width: '100%' }}
                                                        placeholder="Search drinks, ice cream, milkshake..."
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                    />
                                                    <span style={{ position: 'absolute', left: '14px', top: '14px', color: 'var(--text-muted)', fontSize: '1rem' }}>🔍</span>
                                                    {searchTerm && (
                                                        <button
                                                            onClick={() => setSearchTerm('')}
                                                            style={{
                                                                position: 'absolute',
                                                                right: '12px',
                                                                top: '12px',
                                                                background: 'none',
                                                                border: 'none',
                                                                color: 'var(--text-muted)',
                                                                cursor: 'pointer',
                                                                fontSize: '1rem',
                                                                fontWeight: 'bold',
                                                                padding: '2px 6px'
                                                            }}
                                                            aria-label="Clear search"
                                                        >
                                                            ✕
                                                        </button>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Category Filter */}
                                            <div className="form-group" style={{ margin: 0 }}>
                                                <label htmlFor="categoryFilter" style={{ display: 'block', fontWeight: '700', marginBottom: '8px', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                    Category
                                                </label>
                                                <select
                                                    id="categoryFilter"
                                                    className="form-control"
                                                    value={selectedCategory}
                                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                                    style={{ cursor: 'pointer', width: '100%' }}
                                                >
                                                    <option value="All">All Categories</option>
                                                    <option value="COLD_DRINK">Cold Drink</option>
                                                    <option value="ICE_CREAM">Ice Cream</option>
                                                    <option value="COCO">Coco</option>
                                                    <option value="MILKSHAKE">Milkshake</option>
                                                    <option value="LASSI">Lassi</option>
                                                </select>
                                            </div>

                                            {/* Price Range Slider */}
                                            <div className="form-group" style={{ margin: 0 }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                                                    <label style={{ fontWeight: '700', fontSize: '0.9rem', color: 'var(--text-main)' }}>Price Range</label>
                                                    <span style={{ fontSize: '0.9rem', color: 'var(--primary-pink)', fontWeight: '700' }}>
                                                        ₹{priceRange.min} - ₹{priceRange.max}
                                                    </span>
                                                </div>
                                                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                    <input
                                                        type="range"
                                                        min="0"
                                                        max="500"
                                                        step="5"
                                                        value={priceRange.max}
                                                        onChange={(e) => setPriceRange({ ...priceRange, max: parseInt(e.target.value) })}
                                                        style={{
                                                            accentColor: 'var(--primary-pink)',
                                                            cursor: 'pointer',
                                                            width: '100%'
                                                        }}
                                                    />
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                        <span>₹0</span>
                                                        <span>₹250</span>
                                                        <span>₹500</span>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Clear Filters Button */}
                                            <div>
                                                <button
                                                    className="btn btn-outline"
                                                    style={{
                                                        width: '100%',
                                                        padding: '12px',
                                                        borderRadius: '12px',
                                                        borderColor: 'rgba(255, 87, 127, 0.3)',
                                                        color: 'var(--text-main)',
                                                        fontWeight: 600,
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        gap: '8px'
                                                    }}
                                                    onClick={() => {
                                                        setSearchTerm('');
                                                        setSelectedCategory('All');
                                                        setPriceRange({ min: 0, max: 500 });
                                                    }}
                                                >
                                                    Clear Filters
                                                </button>
                                            </div>
                                        </div>

                                        {/* Active Filters Bar */}
                                        {(searchTerm || selectedCategory !== 'All' || priceRange.max < 500) && (
                                            <div style={{
                                                marginTop: '15px',
                                                paddingTop: '15px',
                                                borderTop: '1px solid rgba(255, 87, 127, 0.1)',
                                                display: 'flex',
                                                alignItems: 'center',
                                                gap: '10px',
                                                flexWrap: 'wrap'
                                            }}>
                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 'bold' }}>Active Filters:</span>
                                                {searchTerm && (
                                                    <span style={{ backgroundColor: 'rgba(255, 87, 127, 0.1)', border: '1px solid rgba(255, 87, 127, 0.2)', color: 'var(--text-main)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                        Search: "{searchTerm}"
                                                        <span style={{ cursor: 'pointer', color: 'var(--primary-pink)', fontWeight: 'bold' }} onClick={() => setSearchTerm('')}>✕</span>
                                                    </span>
                                                )}
                                                {selectedCategory !== 'All' && (
                                                    <span style={{ backgroundColor: 'rgba(255, 87, 127, 0.1)', border: '1px solid rgba(255, 87, 127, 0.2)', color: 'var(--text-main)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                        Category: {selectedCategory === 'COLD_DRINK' ? 'Cold Drink' : selectedCategory === 'ICE_CREAM' ? 'Ice Cream' : selectedCategory.charAt(0) + selectedCategory.slice(1).toLowerCase()}
                                                        <span style={{ cursor: 'pointer', color: 'var(--primary-pink)', fontWeight: 'bold' }} onClick={() => setSelectedCategory('All')}>✕</span>
                                                    </span>
                                                )}
                                                {priceRange.max < 500 && (
                                                    <span style={{ backgroundColor: 'rgba(255, 87, 127, 0.1)', border: '1px solid rgba(255, 87, 127, 0.2)', color: 'var(--text-main)', padding: '4px 10px', borderRadius: '20px', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                                                        Max Price: ₹{priceRange.max}
                                                        <span style={{ cursor: 'pointer', color: 'var(--primary-pink)', fontWeight: 'bold' }} onClick={() => setPriceRange({ ...priceRange, max: 500 })}>✕</span>
                                                    </span>
                                                )}
                                            </div>
                                        )}
                                    </div>

                                    {/* Products Grid */}
                                    {filteredProducts.length === 0 ? (
                                        <div className="glass-card" style={{ padding: '60px', textAlign: 'center', borderRadius: '16px' }}>
                                            <p style={{ color: 'var(--text-muted)', fontSize: '1.2rem', fontWeight: '500' }}>
                                                No products found.
                                            </p>
                                        </div>
                                    ) : (
                                        Object.keys(groupedFiltered).map((catName) => (
                                            <div key={catName} style={{ marginBottom: '40px' }}>
                                                <h3 style={{ fontSize: '1.5rem', color: 'var(--primary-pink)', borderBottom: '2px solid rgba(255, 87, 127, 0.1)', paddingBottom: '8px', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                                    {catName}
                                                </h3>

                                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                                                    {groupedFiltered[catName].map((prod) => (
                                                        <div key={prod.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', borderRadius: '16px' }}>
                                                            <div style={{ height: '180px', width: '100%', overflow: 'hidden', position: 'relative' }}>
                                                                {/* Wishlist toggle badge */}
                                                                <button
                                                                    onClick={() => toggleWishlist(prod)}
                                                                    style={{
                                                                        position: 'absolute',
                                                                        top: '12px',
                                                                        right: '12px',
                                                                        background: 'white',
                                                                        border: 'none',
                                                                        borderRadius: '50%',
                                                                        width: '36px',
                                                                        height: '36px',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        cursor: 'pointer',
                                                                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                                                        zIndex: 5,
                                                                        color: wishlist.some(item => item.product === prod.id) ? 'var(--primary-pink)' : 'var(--text-muted)',
                                                                        transition: 'all 0.2s'
                                                                    }}
                                                                    title={wishlist.some(item => item.product === prod.id) ? "Remove from Wishlist" : "Add to Wishlist"}
                                                                >
                                                                    <Heart size={20} fill={wishlist.some(item => item.product === prod.id) ? "var(--primary-pink)" : "none"} />
                                                                </button>
                                                                {prod.image ? (
                                                                    <img
                                                                        src={prod.image}
                                                                        alt={prod.name}
                                                                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                                    />
                                                                ) : (
                                                                    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffe9ef', color: 'var(--primary-pink)' }}>
                                                                        <Gift size={40} />
                                                                    </div>
                                                                )}
                                                            </div>

                                                            <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                                <h4 style={{ fontSize: '1.2rem', marginBottom: '4px', color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>{prod.name}</h4>

                                                                {/* Ratings/reviews */}
                                                                <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '8px' }}>
                                                                    {prod.average_rating > 0 ? (
                                                                        <button
                                                                            onClick={() => handleViewProductReviews(prod)}
                                                                            style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#ffbe3c', fontSize: '0.8rem', background: 'transparent', border: 'none', cursor: 'pointer', padding: 0 }}
                                                                            title="Click to view all reviews"
                                                                        >
                                                                            <Star size={12} fill="#ffbe3c" />
                                                                            <span style={{ fontWeight: 600 }}>{parseFloat(prod.average_rating).toFixed(1)}</span>
                                                                            <span style={{ color: 'var(--text-muted)' }}>({prod.total_reviews} reviews)</span>
                                                                        </button>
                                                                    ) : (
                                                                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>No reviews yet</span>
                                                                    )}
                                                                </div>

                                                                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', flex: 1, marginBottom: '15px' }}>
                                                                    {prod.description}
                                                                </p>

                                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto' }}>
                                                                    <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary-pink)' }}>
                                                                        ₹{prod.price}
                                                                    </span>
                                                                    <span style={{ fontSize: '0.8rem', fontWeight: '600', color: prod.is_available ? '#2e7d32' : '#c62828', display: 'block', marginTop: '4px' }}>
                                                                        {prod.is_available ? '🟢 Available' : '🔴 Currently Unavailable'}
                                                                    </span>

                                                                    {prod.is_available ? (
                                                                        (() => {
                                                                            const cartItem = cart.find(item => item.product.id === prod.id);
                                                                            const qty = cartItem ? cartItem.quantity : 0;
                                                                            if (qty === 0) {
                                                                                return (
                                                                                    <button
                                                                                        className="btn btn-primary"
                                                                                        style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                                                                                        onClick={() => addToCart(prod)}
                                                                                    >
                                                                                        Add to Cart
                                                                                    </button>
                                                                                );
                                                                            }
                                                                            return (
                                                                                <div className="menu-qty-control">
                                                                                    <button
                                                                                        className="menu-qty-btn"
                                                                                        onClick={() => {
                                                                                            const existingIndex = cart.findIndex(item => item.product.id === prod.id);
                                                                                            if (existingIndex > -1) {
                                                                                                const newCart = [...cart];
                                                                                                const newQty = newCart[existingIndex].quantity - 1;
                                                                                                if (newQty > 0) {
                                                                                                    newCart[existingIndex].quantity = newQty;
                                                                                                    syncCart(newCart);
                                                                                                } else {
                                                                                                    removeFromCart(prod.id);
                                                                                                }
                                                                                            }
                                                                                        }}
                                                                                    >
                                                                                        −
                                                                                    </button>
                                                                                    <span className="menu-qty-val">{qty}</span>
                                                                                    <button
                                                                                        className="menu-qty-btn"
                                                                                        onClick={() => addToCart(prod)}
                                                                                    >
                                                                                        +
                                                                                    </button>
                                                                                </div>
                                                                            );
                                                                        })()
                                                                    ) : (
                                                                        <span style={{ fontSize: '0.85rem', color: '#c62828', fontWeight: 'bold' }}>
                                                                            ❌ Unavailable
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        ))
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {/* 4. CART SECTION */}
                    {activeSection === 'cart' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '25px', fontFamily: 'var(--font-heading)' }}>
                                Your Shopping Cart
                            </h2>

                            {cart.length === 0 ? (
                                <div style={{ textAlign: 'center', padding: '40px 0' }}>
                                    <ShoppingCart size={64} style={{ color: 'rgba(0,0,0,0.1)', marginBottom: '15px' }} />
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>Your cart is empty.</p>
                                    <button className="btn btn-primary" onClick={() => navigate('/customer/menu')}>
                                        Browse Menu
                                    </button>
                                </div>
                            ) : (
                                <div>
                                    {hasUnavailableItems && (
                                        <div className="form-error-alert" style={{ marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                            <AlertTriangle size={18} />
                                            <span>Some products in your cart are currently unavailable. Please remove them before placing the order.</span>
                                        </div>
                                    )}

                                    <div style={{ borderBottom: '1px solid rgba(0,0,0,0.05)', marginBottom: '25px' }}>
                                        {cart.map((item) => {
                                            const isAvailable = isCartItemAvailable(item);
                                            return (
                                                <div
                                                    key={item.product.id}
                                                    style={{
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'space-between',
                                                        padding: '15px',
                                                        borderBottom: '1px solid var(--border-light)',
                                                        flexWrap: 'wrap',
                                                        gap: '15px',
                                                        borderRadius: '12px',
                                                        marginBottom: '10px',
                                                        border: isAvailable ? '1px solid transparent' : '2px solid #ff7695',
                                                        backgroundColor: isAvailable ? 'transparent' : 'rgba(255, 118, 149, 0.05)'
                                                    }}
                                                >
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px', flex: 1, minWidth: '220px' }}>
                                                        {item.product.image ? (
                                                            <img src={item.product.image} alt={item.product.name} style={{ width: '70px', height: '70px', borderRadius: '10px', objectFit: 'cover', border: '1px solid var(--border-light)' }} />
                                                        ) : (
                                                            <div style={{ width: '70px', height: '70px', borderRadius: '10px', backgroundColor: '#ffe9ef', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-light)' }}>
                                                                <ShoppingCart size={24} color="var(--primary-pink)" />
                                                            </div>
                                                        )}
                                                        <div>
                                                            <h4 style={{ fontSize: '1.1rem', margin: 0, color: 'var(--text-main)' }}>{item.product.name}</h4>
                                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center', marginTop: '4px' }}>
                                                                <span style={{ fontSize: '0.7rem', background: 'rgba(255, 87, 127, 0.1)', color: 'var(--primary-pink)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
                                                                    {item.product.category_display || item.product.category}
                                                                </span>
                                                                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                                    ₹{item.product.price} each
                                                                </span>
                                                                {!isAvailable && (
                                                                    <span style={{ fontSize: '0.8rem', fontWeight: 'bold', color: '#c62828' }}>
                                                                        🔴 Currently Unavailable
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                                                        {/* Qty edit buttons */}
                                                        <div className="menu-qty-control" style={{ opacity: isAvailable ? 1 : 0.5 }}>
                                                            <button
                                                                className="menu-qty-btn"
                                                                onClick={() => updateQuantity(item.product.id, -1)}
                                                                title="Decrease quantity"
                                                            >
                                                                −
                                                            </button>
                                                            <span className="menu-qty-val">{item.quantity}</span>
                                                            <button
                                                                className="menu-qty-btn"
                                                                onClick={() => isAvailable && updateQuantity(item.product.id, 1)}
                                                                disabled={!isAvailable}
                                                                style={{ cursor: isAvailable ? 'pointer' : 'not-allowed' }}
                                                                title={isAvailable ? "Increase quantity" : "Unavailable product cannot be increased"}
                                                            >
                                                                +
                                                            </button>
                                                        </div>

                                                        <div style={{ textAlign: 'right', minWidth: '120px' }}>
                                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                                                                ₹{item.product.price} × {item.quantity}
                                                            </div>
                                                            <span style={{ fontWeight: 'bold', color: 'var(--primary-pink)', fontSize: '1rem' }}>
                                                                Subtotal: ₹{(Number(item.product.price) * item.quantity).toFixed(2)}
                                                            </span>
                                                        </div>

                                                        <button
                                                            onClick={() => removeFromCart(item.product.id)}
                                                            style={{ border: 'none', background: 'transparent', color: '#ff7695', cursor: 'pointer', padding: '5px' }}
                                                            title="Remove from Cart"
                                                        >
                                                            <Trash2 size={20} />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>

                                    {/* Order Note Area */}
                                    <div style={{ marginBottom: '25px' }}>
                                        <label htmlFor="customer-note-textarea" style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>
                                            Order Note / Special Instructions
                                        </label>
                                        <textarea
                                            id="customer-note-textarea"
                                            className="form-control"
                                            placeholder="Anything you want to tell the shopkeeper? Write it here..."
                                            value={customerNote}
                                            onChange={(e) => setCustomerNote(e.target.value)}
                                            style={{ minHeight: '90px', resize: 'vertical', borderRadius: '12px', padding: '12px', width: '100%' }}
                                        ></textarea>
                                        <small style={{ color: 'var(--text-muted)', display: 'block', marginTop: '4px' }}>
                                            Optional: Less ice, extra chocolate, no sugar, etc.
                                        </small>
                                    </div>

                                    {/* Coupon application area */}
                                    <div style={{ marginBottom: '25px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                                        <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)', fontSize: '0.95rem' }}>
                                            Apply Promo Coupon Code
                                        </label>
                                        <div style={{ display: 'flex', gap: '10px' }}>
                                            <input
                                                type="text"
                                                className="form-control"
                                                placeholder="Enter coupon code (e.g. SPECIAL20)"
                                                value={couponCode}
                                                onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                                                style={{ flex: 1, padding: '12px' }}
                                                disabled={!!appliedCoupon}
                                            />
                                            {appliedCoupon ? (
                                                <button
                                                    type="button"
                                                    className="btn btn-outline"
                                                    style={{ border: '2px solid #eb5757', color: '#eb5757', padding: '10px 20px', fontWeight: 600 }}
                                                    onClick={() => {
                                                        setAppliedCoupon(null);
                                                        setCouponCode('');
                                                        setCouponError(null);
                                                    }}
                                                >
                                                    Remove
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    className="btn btn-primary"
                                                    style={{ padding: '10px 20px' }}
                                                    onClick={handleApplyCoupon}
                                                >
                                                    Apply
                                                </button>
                                            )}
                                        </div>
                                        {couponError && (
                                            <div style={{ color: '#eb5757', fontSize: '0.85rem', marginTop: '6px', fontWeight: 500 }}>
                                                {couponError}
                                            </div>
                                        )}
                                        {appliedCoupon && (
                                            <div style={{ color: 'var(--secondary-mint)', fontSize: '0.85rem', marginTop: '6px', fontWeight: 600 }}>
                                                ✓ Coupon code '{appliedCoupon.code}' applied successfully! Saved ₹{appliedCoupon.discount_amount.toFixed(2)}.
                                            </div>
                                        )}
                                    </div>

                                    {/* Payment Selection and UPI details */}
                                    {(() => {
                                        const isUpiEnabled = !!(shopPaymentSettings.upi_id && shopPaymentSettings.shop_name && shopPaymentSettings.qr_code);
                                        const checkoutTotal = appliedCoupon ? appliedCoupon.final_amount : Number(getCartTotal());
                                        return (
                                            <>
                                                <div style={{ marginBottom: '25px', borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                                                    <label style={{ display: 'block', fontWeight: 600, marginBottom: '12px', color: 'var(--text-main)', fontSize: '1rem' }}>
                                                        Select Payment Method
                                                    </label>
                                                    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer', padding: '12px', border: '1px solid var(--border-light)', borderRadius: '12px', backgroundColor: paymentMethod === 'COD' ? 'var(--bg-cream)' : 'transparent', transition: 'all 0.2s' }}>
                                                            <input
                                                                type="radio"
                                                                name="paymentMethod"
                                                                value="COD"
                                                                checked={paymentMethod === 'COD'}
                                                                onChange={() => setPaymentMethod('COD')}
                                                                style={{ accentColor: 'var(--primary-pink)', width: '18px', height: '18px' }}
                                                            />
                                                            <div>
                                                                <strong style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.95rem' }}>Cash on Delivery</strong>
                                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Pay in cash upon food receipt</span>
                                                            </div>
                                                        </label>

                                                        <label style={{ display: 'flex', alignItems: 'center', gap: '12px', cursor: isUpiEnabled ? 'pointer' : 'not-allowed', padding: '12px', border: '1px solid var(--border-light)', borderRadius: '12px', backgroundColor: paymentMethod === 'UPI' ? 'var(--bg-cream)' : 'transparent', opacity: isUpiEnabled ? 1 : 0.6, transition: 'all 0.2s' }}>
                                                            <input
                                                                type="radio"
                                                                name="paymentMethod"
                                                                value="UPI"
                                                                checked={paymentMethod === 'UPI'}
                                                                disabled={!isUpiEnabled}
                                                                onChange={() => {
                                                                    if (isUpiEnabled) {
                                                                        setPaymentMethod('UPI');
                                                                    }
                                                                }}
                                                                style={{ accentColor: 'var(--primary-pink)', width: '18px', height: '18px' }}
                                                            />
                                                            <div>
                                                                <strong style={{ display: 'block', color: 'var(--text-main)', fontSize: '0.95rem' }}>Online Payment (UPI)</strong>
                                                                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Scan QR code from any UPI app</span>
                                                            </div>
                                                        </label>
                                                    </div>

                                                    {!isUpiEnabled && (
                                                        <div style={{ marginTop: '12px', padding: '10px 15px', borderRadius: '8px', backgroundColor: '#fff3cd', color: '#856404', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                                            <AlertTriangle size={16} />
                                                            Online payment is currently unavailable. Please choose Cash on Delivery.
                                                        </div>
                                                    )}
                                                </div>

                                                {paymentMethod === 'UPI' && isUpiEnabled && (
                                                    <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '24px', gap: '16px', marginBottom: '25px', backgroundColor: 'var(--bg-cream)', border: '1px solid var(--border-light)', borderRadius: '16px' }}>
                                                        <h4 style={{ margin: 0, fontWeight: 600, color: 'var(--text-main)', textAlign: 'center', fontSize: '1.05rem' }}>
                                                            Scan & Pay using any UPI App
                                                        </h4>

                                                        <div style={{ padding: '15px', backgroundColor: 'white', borderRadius: '12px', border: '1px solid var(--border-light)', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                                                            <img
                                                                src={shopPaymentSettings.qr_code}
                                                                alt="UPI QR Code"
                                                                style={{ maxWidth: '180px', height: 'auto', display: 'block', borderRadius: '8px' }}
                                                            />
                                                        </div>

                                                        <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--text-main)' }}>
                                                            <p style={{ margin: '4px 0' }}><strong>Payee Name:</strong> {shopPaymentSettings.shop_name}</p>
                                                            <p style={{ margin: '4px 0' }}><strong>UPI ID:</strong> {shopPaymentSettings.upi_id}</p>
                                                            <p style={{ margin: '6px 0 4px', fontSize: '1.15rem', fontWeight: 'bold', color: 'var(--primary-pink)' }}>
                                                                Amount to Pay: ₹{checkoutTotal.toFixed(2)}
                                                            </p>
                                                        </div>

                                                        <div style={{ width: '100%', marginTop: '5px' }}>
                                                            <a
                                                                href={`upi://pay?pa=${encodeURIComponent(shopPaymentSettings.upi_id)}&pn=${encodeURIComponent(shopPaymentSettings.shop_name)}&am=${checkoutTotal.toFixed(2)}&cu=INR`}
                                                                className="btn btn-primary"
                                                                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '12px', width: '100%', textDecoration: 'none', gap: '8px', fontSize: '0.95rem' }}
                                                            >
                                                                Pay using UPI App 📱
                                                            </a>
                                                            <small style={{ display: 'block', textAlign: 'center', color: 'var(--text-muted)', marginTop: '6px', fontSize: '0.75rem' }}>
                                                                (Works on mobile devices with installed payment apps)
                                                            </small>
                                                        </div>
                                                    </div>
                                                )}
                                            </>
                                        );
                                    })()}

                                    {/* Summary Block */}
                                    <div style={{ margin: '30px 0', borderTop: '1px solid var(--border-light)', paddingTop: '20px', display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'flex-end', width: '100%' }}>
                                        {appliedCoupon ? (
                                            <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '1.05rem', color: 'var(--text-main)' }}>
                                                    <span>Subtotal:</span>
                                                    <span>₹{Number(getCartTotal()).toFixed(2)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', fontSize: '1.05rem', color: 'var(--secondary-mint)', fontWeight: 600 }}>
                                                    <span>Discount ({appliedCoupon.code}):</span>
                                                    <span>-₹{Number(appliedCoupon.discount_amount).toFixed(2)}</span>
                                                </div>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', borderTop: '1px dashed var(--border-light)', paddingTop: '8px', marginTop: '5px' }}>
                                                    <span style={{ fontSize: '1.25rem', fontWeight: 600, color: 'var(--text-main)' }}>Final Total:</span>
                                                    <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-pink)' }}>
                                                        ₹{Number(appliedCoupon.final_amount).toFixed(2)}
                                                    </span>
                                                </div>
                                            </div>
                                        ) : (
                                            <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }}>
                                                <span style={{ fontSize: '1.2rem', fontWeight: 600, color: 'var(--text-main)' }}>Total Amount:</span>
                                                <span style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--primary-pink)' }}>
                                                    ₹{getCartTotal()}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    <div style={{ display: 'flex', gap: '15px' }}>
                                        <button className="btn btn-secondary" onClick={() => navigate('/customer/menu')}>
                                            Add More Items
                                        </button>

                                        <button
                                            className="btn btn-primary"
                                            style={{ flex: 1, cursor: hasUnavailableItems ? 'not-allowed' : 'pointer', opacity: hasUnavailableItems ? 0.6 : 1 }}
                                            onClick={handlePlaceOrder}
                                            disabled={hasUnavailableItems}
                                        >
                                            Place Order
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* 5. ORDERS HISTORY */}
                    {activeSection === 'orders' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Your Order History
                            </h2>

                            {orders.length === 0 ? (
                                <div className="glass-card" style={{ padding: '40px', textAlign: 'center' }}>
                                    <History size={48} style={{ color: 'rgba(0,0,0,0.1)', marginBottom: '15px' }} />
                                    <p style={{ color: 'var(--text-muted)' }}>You haven't placed any orders yet.</p>
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                    {orders.map((order) => {
                                        let statusColor = '#3a96ff'; // PENDING
                                        if (order.status === 'ACCEPTED') statusColor = '#ffbe3c';
                                        if (order.status === 'REJECTED') statusColor = '#ff7695';
                                        if (order.status === 'COMPLETED') statusColor = 'var(--secondary-mint)';

                                        return (
                                            <div key={order.id} className="glass-card" style={{ padding: '20px' }}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid #f8f8f8', paddingBottom: '12px', marginBottom: '12px' }}>
                                                    <div>
                                                        <span style={{ fontWeight: 'bold', color: 'var(--text-main)' }}>Order #{order.id}</span>
                                                        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginLeft: '15px' }}>
                                                            {new Date(order.created_at).toLocaleDateString()} {new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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

                                                {/* Order Items list */}
                                                <div style={{ marginBottom: '12px' }}>
                                                    {order.items && order.items.map((item) => (
                                                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', marginBottom: '6px' }}>
                                                            <span>{item.product_name} <strong>x {item.quantity}</strong></span>
                                                            <span>₹{(Number(item.price) * item.quantity).toFixed(2)}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {order.customer_note && (
                                                    <div style={{
                                                        marginTop: '12px',
                                                        padding: '12px',
                                                        borderRadius: '8px',
                                                        background: 'var(--bg-cream)',
                                                        border: '1px solid var(--border-light)',
                                                        fontSize: '0.9rem',
                                                        marginBottom: '12px'
                                                    }}>
                                                        <strong style={{ color: 'var(--primary-pink)', display: 'block', marginBottom: '4px' }}>
                                                            Special Instructions:
                                                        </strong>
                                                        <span style={{ color: 'var(--text-main)', fontStyle: 'italic' }}>
                                                            "{order.customer_note}"
                                                        </span>
                                                    </div>
                                                )}

                                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f8f8f8', paddingTop: '12px', marginTop: '12px' }}>
                                                    <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                        Payment: {order.payment_method === 'UPI' ? 'Online UPI' : 'Cash on Delivery'} ({
                                                            order.payment_status === 'PAID' ? '🟢 Paid' :
                                                                order.payment_status === 'PENDING' ? '🟡 Pending' :
                                                                    order.payment_status === 'COD' ? 'COD' : order.payment_status
                                                        })
                                                    </span>
                                                    <span style={{ fontWeight: 'bold', color: 'var(--primary-pink)' }}>
                                                        Total Paid: ₹{order.total_amount}
                                                    </span>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {/* 6. SHOP LOCATION */}
                    {activeSection === 'location' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Shop Location
                            </h2>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '30px' }}>
                                <div>
                                    <h3 style={{ color: 'var(--primary-pink)', fontSize: '1.4rem', marginBottom: '15px', fontFamily: 'var(--font-heading)' }}>
                                        Patel Cold Drink & Ice Cream
                                    </h3>

                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '20px', background: 'var(--bg-cream)', padding: '20px', borderRadius: '15px', border: '1px solid var(--border-light)' }}>
                                        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                                            <strong>📍 Full Address:</strong> <br />
                                            {shopLocation.address || 'Opposite Town Hall, MG Road'}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                                            <strong>🏙 City:</strong> <br />
                                            {shopLocation.city || 'Anand'}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                                            <strong>🏛 State:</strong> <br />
                                            {shopLocation.state || 'Gujarat'}
                                        </p>
                                        <p style={{ margin: 0, fontSize: '0.95rem', color: 'var(--text-main)' }}>
                                            <strong>📮 Pincode:</strong> <br />
                                            {shopLocation.pincode || '388001'}
                                        </p>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '15px', marginBottom: '20px' }}>
                                        <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                                            Latitude: <strong>{shopLocation.latitude || '22.307200'}</strong> | Longitude: <strong>{shopLocation.longitude || '73.181200'}</strong>
                                        </span>

                                        <a
                                            href={`https://www.google.com/maps/search/?api=1&query=${shopLocation.latitude || '22.307200'},${shopLocation.longitude || '73.181200'}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="btn btn-primary"
                                            style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', textDecoration: 'none' }}
                                        >
                                            📍 Open in Google Maps
                                        </a>
                                    </div>
                                </div>

                                <div style={{ minHeight: '350px' }}>
                                    <h4 style={{ marginBottom: '15px', fontFamily: 'var(--font-heading)' }}>Interactive Real Map</h4>
                                    <ShopMap
                                        latitude={shopLocation.latitude || '22.307200'}
                                        longitude={shopLocation.longitude || '73.181200'}
                                        address={shopLocation.address}
                                        isEditable={false}
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {/* 7. OFFERS LIST */}
                    {activeSection === 'offers' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '20px', fontFamily: 'var(--font-heading)' }}>
                                Special Promotional Offers
                            </h2>

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                                {offers.map((off) => (
                                    <div key={off.id} className="glass-card" style={{ display: 'flex', padding: 0, overflow: 'hidden' }}>
                                        {off.image && (
                                            <div style={{ width: '200px', flexShrink: 0 }}>
                                                <img src={off.image} alt={off.title} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                                            </div>
                                        )}
                                        <div style={{ padding: '24px', flex: 1 }}>
                                            <span style={{
                                                backgroundColor: 'var(--secondary-mint)',
                                                color: 'white',
                                                padding: '2px 8px',
                                                borderRadius: '30px',
                                                fontSize: '0.75rem',
                                                fontWeight: 'bold',
                                                display: 'inline-block',
                                                marginBottom: '8px'
                                            }}>
                                                ACTIVE PROMO
                                            </span>
                                            <h3 style={{ color: 'var(--primary-pink)', fontSize: '1.4rem', marginBottom: '10px' }}>{off.title}</h3>
                                            <p style={{ color: 'var(--text-main)', marginBottom: '15px' }}>{off.description}</p>

                                            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                                                Valid from {new Date(off.start_date).toLocaleDateString()} to {new Date(off.end_date).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* 8. SETTINGS */}
                    {activeSection === 'settings' && (
                        <div className="glass-card" style={{ padding: '30px' }}>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '25px', fontFamily: 'var(--font-heading)' }}>
                                App Settings
                            </h2>

                            {/* Theme Settings switcher */}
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

                            {/* Account properties display/edit */}
                            <div style={{ marginTop: '30px', borderTop: '1px solid rgba(0,0,0,0.05)', paddingTop: '20px' }}>
                                <h3 style={{ fontSize: '1.4rem', marginBottom: '15px', fontFamily: 'var(--font-heading)', color: 'var(--text-main)' }}>
                                    Account Information
                                </h3>

                                <form onSubmit={async (e) => {
                                    e.preventDefault();
                                    setSuccessMsg(null);
                                    setError(null);

                                    if (!profile.full_name?.trim() || !profile.mobile_number?.trim() || !profile.address?.trim()) {
                                        setError("Please fill out Name, Mobile and Address.");
                                        return;
                                    }

                                    try {
                                        const payload = {
                                            username: profile.username,
                                            email: profile.email,
                                            full_name: profile.full_name,
                                            mobile_number: profile.mobile_number,
                                            address: profile.address
                                        };
                                        const updated = await updateMyProfile(payload);
                                        setProfile(updated);
                                        setSuccessMsg("Settings updated successfully!");

                                        // Sync localStorage keys
                                        if (updated.username) localStorage.setItem('username', updated.username);
                                        if (updated.email) localStorage.setItem('email', updated.email);
                                        if (updated.full_name) localStorage.setItem('full_name', updated.full_name);

                                        window.dispatchEvent(new Event('storage'));
                                    } catch (err) {
                                        console.error(err);
                                        if (err.response && err.response.data) {
                                            const errors = err.response.data;
                                            if (typeof errors === 'object') {
                                                const firstErrKey = Object.keys(errors)[0];
                                                const firstErrVal = errors[firstErrKey];
                                                setError(`${firstErrKey}: ${Array.isArray(firstErrVal) ? firstErrVal[0] : firstErrVal}`);
                                            } else {
                                                setError(err.response.data.error || "Failed to update profile settings.");
                                            }
                                        } else {
                                            setError("Failed to update account settings.");
                                        }
                                    }
                                }}>
                                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px' }}>
                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Name</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={profile.full_name || ''}
                                                onChange={(e) => setProfile({ ...profile, full_name: e.target.value })}
                                                placeholder="Enter your full name"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Username</label>
                                            <input
                                                type="text"
                                                className="form-control"
                                                value={profile.username || ''}
                                                onChange={(e) => setProfile({ ...profile, username: e.target.value })}
                                                placeholder="Enter username"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Email</label>
                                            <input
                                                type="email"
                                                className="form-control"
                                                value={profile.email || ''}
                                                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                                                placeholder="Enter email address"
                                                required
                                            />
                                        </div>

                                        <div className="form-group">
                                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Mobile Number</label>
                                            <input
                                                type="tel"
                                                className="form-control"
                                                value={profile.mobile_number || ''}
                                                onChange={(e) => setProfile({ ...profile, mobile_number: e.target.value })}
                                                placeholder="Enter mobile number"
                                                required
                                            />
                                        </div>

                                        <div className="form-group" style={{ gridColumn: 'span 2' }}>
                                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Address</label>
                                            <textarea
                                                className="form-control"
                                                value={profile.address || ''}
                                                onChange={(e) => setProfile({ ...profile, address: e.target.value })}
                                                placeholder="Enter complete office/delivery address details"
                                                style={{ minHeight: '80px', resize: 'vertical' }}
                                                required
                                            ></textarea>
                                        </div>
                                    </div>

                                    <button type="submit" className="btn btn-primary" style={{ marginTop: '20px', padding: '10px 24px' }}>
                                        Save Changes
                                    </button>
                                </form>
                            </div>
                        </div>
                    )}

                    {/* 8. WISHLIST SECTION */}
                    {activeSection === 'wishlist' && (
                        <div>
                            <h2 style={{ fontSize: '1.8rem', marginBottom: '10px', fontFamily: 'var(--font-heading)' }}>
                                My Sweet Wishlist 💖
                            </h2>
                            <p style={{ color: 'var(--text-muted)', marginBottom: '25px' }}>
                                A designated corner for your most desired refreshing beverages & cold desserts.
                            </p>

                            {wishlist.length === 0 ? (
                                <div className="glass-card" style={{ padding: '60px 30px', textAlign: 'center' }}>
                                    <Heart size={60} style={{ color: 'rgba(255, 87, 127, 0.2)', marginBottom: '20px' }} />
                                    <h3 style={{ fontSize: '1.3rem', marginBottom: '10px', color: 'var(--text-main)' }}>Your Wishlist is Empty</h3>
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '25px', maxWidth: '400px', margin: '0 auto 25px' }}>
                                        Explore our menu of tasty beverages and cold drinks, and save your favorites here.
                                    </p>
                                    <Link to="/customer/menu" className="btn btn-primary" style={{ textDecoration: 'none', display: 'inline-block' }}>
                                        Browse Sweet Menu
                                    </Link>
                                </div>
                            ) : (
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                                    {wishlist.map((item) => {
                                        const prod = item.product_details;
                                        if (!prod) return null;

                                        const cartItem = cart.find(ci => ci.product.id === prod.id);
                                        const qty = cartItem ? cartItem.quantity : 0;

                                        return (
                                            <div key={item.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden', borderRadius: '16px', position: 'relative' }}>

                                                {/* Wishlist toggle badge */}
                                                <button
                                                    onClick={() => toggleWishlist(prod)}
                                                    style={{
                                                        position: 'absolute',
                                                        top: '12px',
                                                        right: '12px',
                                                        background: 'white',
                                                        border: 'none',
                                                        borderRadius: '50%',
                                                        width: '36px',
                                                        height: '36px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        cursor: 'pointer',
                                                        boxShadow: '0 2px 8px rgba(0,0,0,0.15)',
                                                        zIndex: 5,
                                                        color: 'var(--primary-pink)',
                                                        transition: 'all 0.2s'
                                                    }}
                                                >
                                                    <Heart size={20} fill="var(--primary-pink)" />
                                                </button>

                                                <div style={{ height: '180px', width: '100%', overflow: 'hidden' }}>
                                                    {prod.image ? (
                                                        <img
                                                            src={prod.image}
                                                            alt={prod.name}
                                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                        />
                                                    ) : (
                                                        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#ffe9ef', color: 'var(--primary-pink)' }}>
                                                            <Gift size={40} />
                                                        </div>
                                                    )}
                                                </div>

                                                <div style={{ padding: '18px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                                                        <h4 style={{ fontSize: '1.2rem', margin: 0, color: 'var(--text-main)', fontFamily: 'var(--font-heading)' }}>
                                                            {prod.name}
                                                        </h4>
                                                        <span style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary-pink)' }}>
                                                            ₹{prod.price}
                                                        </span>
                                                    </div>

                                                    {/* Ratings representation */}
                                                    <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '10px' }}>
                                                        {prod.average_rating > 0 ? (
                                                            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#ffbe3c', fontSize: '0.85rem' }}>
                                                                <Star size={14} fill="#ffbe3c" />
                                                                <span style={{ fontWeight: 600 }}>{parseFloat(prod.average_rating).toFixed(1)}</span>
                                                                <span style={{ color: 'var(--text-muted)' }}>({prod.total_reviews} reviews)</span>
                                                            </div>
                                                        ) : (
                                                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No reviews yet</span>
                                                        )}
                                                    </div>

                                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '15px', flex: 1 }}>
                                                        {prod.description}
                                                    </p>

                                                    {/* Availability Check status details */}
                                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                                                        <span style={{ fontSize: '0.8rem', fontWeight: 600, color: prod.is_available && prod.stock_quantity > 0 ? '#2e7d32' : '#c62828' }}>
                                                            {prod.is_available && prod.stock_quantity > 0 ? '🟢 Available' : '🔴 Out of Stock'}
                                                        </span>
                                                        {prod.is_available && prod.stock_quantity > 0 && (
                                                            <span style={{ fontSize: '0.8rem', color: prod.stock_quantity <= 5 ? '#f59e0b' : 'var(--text-muted)', fontWeight: 'bold' }}>
                                                                {prod.stock_quantity <= 5 ? `Only ${prod.stock_quantity} left!` : `${prod.stock_quantity} in stock`}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div style={{ display: 'flex', gap: '10px' }}>
                                                        <button
                                                            className="btn btn-outline"
                                                            style={{ flex: 1, padding: '8px 12px', fontSize: '0.8rem', borderWidth: '1px' }}
                                                            onClick={() => handleViewProductReviews(prod)}
                                                        >
                                                            Reviews
                                                        </button>

                                                        {prod.is_available && prod.stock_quantity > 0 ? (
                                                            qty === 0 ? (
                                                                <button
                                                                    className="btn btn-primary"
                                                                    style={{ flex: 2, padding: '8px 12px', fontSize: '0.8rem' }}
                                                                    onClick={() => addToCart(prod)}
                                                                >
                                                                    Add to Cart
                                                                </button>
                                                            ) : (
                                                                <div className="menu-qty-control" style={{ flex: 2, justifyContent: 'space-between' }}>
                                                                    <button
                                                                        className="menu-qty-btn"
                                                                        onClick={() => {
                                                                            const idx = cart.findIndex(ci => ci.product.id === prod.id);
                                                                            if (idx > -1) {
                                                                                const newCart = [...cart];
                                                                                const newQty = newCart[idx].quantity - 1;
                                                                                if (newQty > 0) {
                                                                                    newCart[idx].quantity = newQty;
                                                                                    syncCart(newCart);
                                                                                } else {
                                                                                    removeFromCart(prod.id);
                                                                                }
                                                                            }
                                                                        }}
                                                                    >
                                                                        −
                                                                    </button>
                                                                    <span className="menu-qty-val" style={{ margin: '0 8px' }}>{qty}</span>
                                                                    <button
                                                                        className="menu-qty-btn"
                                                                        onClick={() => addToCart(prod)}
                                                                    >
                                                                        +
                                                                    </button>
                                                                </div>
                                                            )
                                                        ) : (
                                                            <button className="btn" style={{ flex: 2, padding: '8px 12px', fontSize: '0.8rem', backgroundColor: '#e0e0e0', color: '#9e9e9e', cursor: 'not-allowed' }} disabled>
                                                                Unavailable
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
                </main>
            </div>

            {/* Reviews Viewer Modal */}
            {viewingReviewsProduct && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <div className="glass-card" style={{
                        maxWidth: '520px',
                        width: '100%',
                        maxHeight: '80vh',
                        display: 'flex',
                        flexDirection: 'column',
                        padding: '25px',
                        backgroundColor: 'var(--bg-card)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)',
                        overflow: 'hidden'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: 'var(--text-main)' }}>
                                Customer Reviews
                            </h3>
                            <button
                                onClick={() => setViewingReviewsProduct(null)}
                                style={{ border: 'none', background: 'transparent', fontSize: '1.5rem', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}
                            >
                                &times;
                            </button>
                        </div>

                        <div style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '15px', marginBottom: '15px' }}>
                            <h4 style={{ margin: '0 0 5px', color: 'var(--primary-pink)' }}>{viewingReviewsProduct.name}</h4>
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-muted)' }}>{viewingReviewsProduct.description}</p>
                        </div>

                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            {productReviewsList.length === 0 ? (
                                <p style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                                    No reviews yet. Be the first to try it and write a review!
                                </p>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                                    {productReviewsList.map((rev) => (
                                        <div key={rev.id} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '12px' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                                                <strong style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{rev.customer_name || 'Anonymous Customer'}</strong>
                                                <div style={{ display: 'flex', gap: '2px', color: '#ffbe3c' }}>
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star key={i} size={12} fill={i < rev.rating ? "#ffbe3c" : "none"} color="#ffbe3c" />
                                                    ))}
                                                </div>
                                            </div>
                                            <p style={{ margin: '5px 0 0', fontSize: '0.85rem', color: 'var(--text-main)', fontStyle: 'italic' }}>
                                                "{rev.review}"
                                            </p>
                                            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'block', marginTop: '6px' }}>
                                                {new Date(rev.created_at).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Submit Review Modal */}
            {showReviewModal && (
                <div style={{
                    position: 'fixed',
                    top: 0,
                    left: 0,
                    width: '100%',
                    height: '100%',
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    zIndex: 1000,
                    padding: '20px'
                }}>
                    <form onSubmit={handleReviewSubmit} className="glass-card" style={{
                        maxWidth: '500px',
                        width: '100%',
                        padding: '25px',
                        backgroundColor: 'var(--bg-card)',
                        boxShadow: '0 8px 32px rgba(0,0,0,0.2)'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px' }}>
                            <h3 style={{ margin: 0, fontSize: '1.4rem', fontFamily: 'var(--font-heading)', color: 'var(--text-main)' }}>
                                Write a Review
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowReviewModal(false)}
                                style={{ border: 'none', background: 'transparent', fontSize: '1.5rem', color: 'var(--text-muted)', cursor: 'pointer', outline: 'none' }}
                            >
                                &times;
                            </button>
                        </div>

                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Rating</label>
                            <div style={{ display: 'flex', gap: '8px' }}>
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <button
                                        key={num}
                                        type="button"
                                        onClick={() => setReviewForm({ ...reviewForm, rating: num })}
                                        style={{
                                            border: 'none',
                                            background: 'transparent',
                                            cursor: 'pointer',
                                            color: '#ffbe3c',
                                            padding: '4px'
                                        }}
                                    >
                                        <Star size={28} fill={num <= reviewForm.rating ? "#ffbe3c" : "none"} color="#ffbe3c" />
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="form-group" style={{ marginBottom: '20px' }}>
                            <label style={{ display: 'block', fontWeight: 600, marginBottom: '8px', color: 'var(--text-main)' }}>Review Comment</label>
                            <textarea
                                className="form-control"
                                placeholder="Share your experience with this cold drink/ice cream... How was the taste?"
                                value={reviewForm.comment}
                                onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                                style={{ minHeight: '100px', resize: 'vertical', width: '100%', padding: '12px' }}
                                required
                            />
                        </div>

                        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                            <button
                                type="button"
                                className="btn btn-outline"
                                onClick={() => setShowReviewModal(false)}
                                disabled={submittingReview}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="btn btn-primary"
                                disabled={submittingReview}
                            >
                                {submittingReview ? "Submitting..." : "Submit Review"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <Footer />
        </div >
    );
};

export default CustomerDashboard;

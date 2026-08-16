import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCategories, getProducts } from '../services/api';
import { CupSoda, Loader, ArrowRight, Sparkles } from 'lucide-react';

const FALLBACK_CATEGORIES = [
    { id: 'all', name: 'All' },
    { id: 1, name: 'Cold Drinks' },
    { id: 2, name: 'Ice Cream' },
    { id: 3, name: 'Milkshakes' },
    { id: 4, name: 'Mocktails' },
    { id: 5, name: 'Ice Cream Sundaes' },
    { id: 6, name: 'Special Combos' }
];

const FALLBACK_PRODUCTS = [
    {
        id: 1,
        name: "Shahi Jaljira Soda",
        category_name: "Cold Drinks",
        price: "30.00",
        description: "A zesty, refreshing Indian summer drink loaded with spices, mint, and lemon juice.",
        category: 1
    },
    {
        id: 2,
        name: "Mango Lassi Frost",
        category_name: "Cold Drinks",
        price: "50.00",
        description: "Thick sweet yogurt blended with juicy mango pulp and finished with cardamoms.",
        category: 1
    },
    {
        id: 3,
        name: "Kesar Pista Royal",
        category_name: "Ice Cream",
        price: "60.00",
        description: "Rich cream blended with saffron (Kesar) and chunks of green pistachios.",
        category: 2
    },
    {
        id: 4,
        name: "Rajbhog Deluxe",
        category_name: "Ice Cream",
        price: "70.00",
        description: "Traditional royal dry fruit flavor with sweet honeyed textures and saffron aroma.",
        category: 2
    },
    {
        id: 5,
        name: "Chocolate Brownie Shake",
        category_name: "Milkshakes",
        price: "80.00",
        description: "Decadent chocolate milkshake blended with thick fudge brownie chunks.",
        category: 3
    },
    {
        id: 6,
        name: "Rose Badam Shake",
        category_name: "Milkshakes",
        price: "75.00",
        description: "A luxurious blend of rose syrup and ground almond paste with chilled milk.",
        category: 3
    },
    {
        id: 7,
        name: "Blue Lagoon Sparkler",
        category_name: "Mocktails",
        price: "90.00",
        description: "Curacao syrup mixed with soda, lemonade, mint leaves and lime wheels.",
        category: 4
    },
    {
        id: 8,
        name: "Minty Virgin Mojito",
        category_name: "Mocktails",
        price: "85.00",
        description: "Muddled fresh mint leaves, lime juice, brown sugar, topped with fizzy club soda.",
        category: 4
    },
    {
        id: 9,
        name: "Chocolate Lava Sundae",
        category_name: "Ice Cream Sundaes",
        price: "120.00",
        description: "Double scoop vanilla served with hot chocolate mud cake and chocolate syrup.",
        category: 5
    },
    {
        id: 10,
        name: "Dry Fruit Carnival",
        category_name: "Ice Cream Sundaes",
        price: "140.00",
        description: "Trio of butterscotch, vanilla and rajbhog scoops loaded with mixed berries and toasted walnuts.",
        category: 5
    },
    {
        id: 11,
        name: "Monsoon Delight Combo",
        category_name: "Special Combos",
        price: "150.00",
        description: "A perfect sharing pair of Rose Badam Shake and a double-scoop Kesar Pista ice cream.",
        category: 6
    },
    {
        id: 12,
        name: "Triple Chocolate Combo",
        category_name: "Special Combos",
        price: "180.00",
        description: "Chocolate Brownie Shake served alongside our famous Chocolate Lava Sundae at a discounted price.",
        category: 6
    }
];

const CategoryFallbackSvgIcon = ({ categoryName }) => {
    const name = categoryName.toLowerCase();

    if (name.includes('drink')) {
        return (
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--primary-pink)" strokeWidth="2">
                <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
                <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                <path d="M6 1v3M10 1v3M14 1v3" />
            </svg>
        );
    }

    if (name.includes('ice cream') || name.includes('sundae')) {
        return (
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--mango-gold)" strokeWidth="2">
                <path d="M12 22a7 7 0 0 0 7-7c0-2-3-6-7-11-4 5-7 9-7 11a7 7 0 0 0 7 7z" />
            </svg>
        );
    }

    if (name.includes('shake')) {
        return (
            <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--ocean-blue)" strokeWidth="2">
                <path d="M17 22l-2-12H9l-2 12M12 2v6" />
                <circle cx="12" cy="2" r="1.5" />
            </svg>
        );
    }

    // default / combo / mocktail
    return (
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--secondary-mint)" strokeWidth="2">
            <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
    );
};

const Specialities = () => {
    const navigate = useNavigate();
    const [categories, setCategories] = useState(FALLBACK_CATEGORIES);
    const [products, setProducts] = useState(FALLBACK_PRODUCTS);
    const [activeCategory, setActiveCategory] = useState('all');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        const loadData = async () => {
            setIsLoading(true);
            setError(false);
            try {
                const fetchedCats = await getCategories();
                const fullCats = [{ id: 'all', name: 'All' }, ...fetchedCats];
                setCategories(fullCats);

                // Fetch products mapping
                const fetchedProds = await getProducts();
                if (fetchedProds && fetchedProds.length > 0) {
                    setProducts(fetchedProds);
                }
            } catch (err) {
                console.warn("Could not connect to Django API, using high-quality mock local data. Server runs on localhost:8000.", err);
                // Error state doesn't break the app, we fallback elegantly
                setCategories(FALLBACK_CATEGORIES);
                setProducts(FALLBACK_PRODUCTS);
            } finally {
                setIsLoading(false);
            }
        };

        loadData();
    }, []);

    const handleCategorySelect = async (categoryId) => {
        setActiveCategory(categoryId);
        setIsLoading(true);
        try {
            if (categoryId === 'all') {
                const fetchedProds = await getProducts();
                setProducts(fetchedProds);
            } else {
                const fetchedProds = await getProducts({ category: categoryId });
                setProducts(fetchedProds);
            }
        } catch (err) {
            console.warn("Unable to filter via Django API, filtering locally instead.", err);
            if (categoryId === 'all') {
                setProducts(FALLBACK_PRODUCTS);
            } else {
                const filtered = FALLBACK_PRODUCTS.filter(p => p.category === categoryId);
                setProducts(filtered);
            }
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <section id="specialities" className="specialities">
            <div className="container">
                <div className="section-title">
                    <h2>Our Specialities</h2>
                    <p>Handcrafted sweets, chilling soft sodas, thick milkshakes, and delicious ice cream sundaes.</p>
                </div>

                {/* Category Tabs */}
                <div className="specialities-tabs">
                    {categories.map((cat) => (
                        <button
                            key={cat.id}
                            className={`tab-btn ${activeCategory === cat.id ? 'active' : ''}`}
                            onClick={() => handleCategorySelect(cat.id)}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>

                {/* Products Grid */}
                {isLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '250px' }}>
                        <Loader className="nav-logo-icon" size={40} color="var(--primary-pink)" />
                        <p style={{ marginTop: '15px', color: 'var(--text-muted)' }}>Refreshing menu list...</p>
                    </div>
                ) : (
                    <div className="specialities-grid">
                        {products.map((product) => {
                            // Convert image relative path to absolute
                            const imageUrl = product.image && product.image.startsWith('http')
                                ? product.image
                                : product.image
                                    ? `http://127.0.0.1:8000${product.image}`
                                    : null;

                            return (
                                <div key={product.id} className="glass-card speciality-card">
                                    <div className="speciality-image-wrapper">
                                        {imageUrl ? (
                                            <img
                                                src={imageUrl}
                                                alt={product.name}
                                                onError={(e) => {
                                                    // Falls back to inline graphic if image asset missing
                                                    e.target.style.display = 'none';
                                                    e.target.nextSibling.style.display = 'flex';
                                                }}
                                            />
                                        ) : null}

                                        <div className="fallback-vector-overlay" style={{ display: imageUrl ? 'none' : 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, var(--bg-cream), var(--border-light))' }}>
                                            <CategoryFallbackSvgIcon categoryName={product.category_name || ''} />
                                        </div>

                                        <span className="speciality-badge">{product.category_name}</span>
                                    </div>

                                    <div className="speciality-content">
                                        <div className="speciality-header">
                                            <h3>{product.name}</h3>
                                            <span className="speciality-price">₹{parseInt(product.price)}</span>
                                        </div>
                                        <p className="speciality-desc">{product.description}</p>

                                        <button
                                            className="btn btn-outline"
                                            style={{ width: '100%', padding: '10px 20px', fontSize: '0.9rem', justifyContent: 'center' }}
                                            onClick={() => {
                                                const token = localStorage.getItem('token');
                                                const role = localStorage.getItem('role');
                                                if (!token) {
                                                    navigate('/login?redirect=order');
                                                } else {
                                                    if (role === 'SHOPKEEPER') {
                                                        navigate('/shopkeeper/dashboard');
                                                    } else {
                                                        navigate('/customer/dashboard');
                                                    }
                                                }
                                            }}
                                        >
                                            Order / Inquiry <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </section>
    );
};

export default Specialities;

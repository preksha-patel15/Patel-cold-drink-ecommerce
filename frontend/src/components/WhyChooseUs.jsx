import React from 'react';
import { Award, Zap, Award as DollarIcon, Users } from 'lucide-react';

const WhyChooseUs = () => {
    const cards = [
        {
            icon: <Award size={36} />,
            title: "Fresh & Quality Products",
            desc: "We prioritize local dairy farms and top fruit providers to deliver high-quality treats."
        },
        {
            icon: <Zap size={36} />,
            title: "Great Taste",
            desc: "Our unique custom recipes ensure index-topping mouthfeels and lingering smiles."
        },
        {
            icon: <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10" /><path d="M16 8h-6a2 2 0 1 0 0 4h4a2 2 0 1 1 0 4H9" /><path d="M12 6v12" /></svg>,
            title: "Affordable Prices",
            desc: "We pack massive premium flavor into pocket-friendly offerings. Delights for everyone."
        },
        {
            icon: <Users size={36} />,
            title: "Friendly Service",
            desc: "Vibrant atmospheres with clean, fast, and warm customer care experiences."
        }
    ];

    return (
        <section id="why-choose-us" className="why-choose-us container">
            <div className="section-title">
                <h2>Why Choose Patel Cold Drink & Ice Cream?</h2>
                <p>We combine local heritage with authentic taste recipes to bring you absolute coolness.</p>
            </div>

            <div className="wcu-grid">
                {cards.map((card, index) => (
                    <div className="glass-card wcu-card" key={index}>
                        <div className="wcu-icon-box">
                            {card.icon}
                        </div>
                        <h3>{card.title}</h3>
                        <p>{card.desc}</p>
                    </div>
                ))}
            </div>
        </section>
    );
};

export default WhyChooseUs;

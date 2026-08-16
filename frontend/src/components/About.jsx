import React from 'react';
import { CupSoda, Award, Smile, Heart, ThumbsUp, Sparkles } from 'lucide-react';

const About = () => {
    const highlights = [
        {
            icon: <CupSoda size={26} />,
            title: "Fresh & Refreshing Drinks",
            desc: "Chilled sodas, shakes & mocktails to quench your summer thirst instantly."
        },
        {
            icon: <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22a7 7 0 0 0 7-7c0-2-3-6-7-11-4 5-7 9-7 11a7 7 0 0 0 7 7z" /></svg>,
            title: "Delicious Ice Creams",
            desc: "Rich, creamy scoops, sundaes, and classic cones made with pure love."
        },
        {
            icon: <Award size={26} />,
            title: "Quality Products",
            desc: "We strictly use premium milk, rich syrups, and authentic fresh ingredients."
        },
        {
            icon: <Smile size={26} />,
            title: "Friendly Service",
            desc: "Welcoming hospitality that treats every single customer like beloved family."
        },
        {
            icon: <Heart size={26} />,
            title: "Family Friendly",
            desc: "A warm, pleasant seating setup where kids, teens, and parents make memories."
        },
        {
            icon: <ThumbsUp size={26} />,
            title: "Affordable Prices",
            desc: "Joy doesn't have to be expensive. Enjoy top quality menus at smart prices."
        }
    ];

    return (
        <section id="about" className="about">
            <div className="container">
                <div className="section-title">
                    <h2>About Patel Cold Drink & Ice Cream</h2>
                    <p>Serving Happiness and Chilled Sweetness to Our Beloved Community Since Day One.</p>
                </div>

                <div className="about-layout">
                    <div className="about-description">
                        <h3>Our Refreshing Story</h3>
                        <p>
                            Welcome to <strong>Patel Cold Drink & Ice Cream</strong>, your perfect destination for refreshing beverages and delicious ice creams.
                            We believe every visit should bring a little happiness, whether you're enjoying a chilled cold drink with friends or treating yourself to your favorite ice cream.
                        </p>
                        <p>
                            Founded on the belief that local gathers deserve premium quality without premium tags, we have meticulously built our menu. From traditional spice-loaded jaljira sodas to mouth-melting kesar pista gelatos, our craft hits the sweet spot every time.
                        </p>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '20px', padding: '12px 18px', background: 'rgba(211, 123, 140, 0.1)', borderRadius: '15px', borderLeft: '4px solid var(--primary-pink)' }}>
                            <Sparkles size={20} color="var(--primary-pink)" />
                            <span style={{ fontWeight: '500', color: 'var(--text-main)', fontSize: '0.95rem' }}>
                                Every scoop has a story. Every sip is a celebration!
                            </span>
                        </div>
                    </div>

                    <div className="about-highlights-grid">
                        {highlights.map((item, index) => (
                            <div className="highlight-card" key={index}>
                                <div className="highlight-icon-wrapper">
                                    {item.icon}
                                </div>
                                <h4>{item.title}</h4>
                                <p>{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default About;

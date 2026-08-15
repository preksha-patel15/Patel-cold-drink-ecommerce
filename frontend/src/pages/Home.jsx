import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Specialities from '../components/Specialities';
import WhyChooseUs from '../components/WhyChooseUs';
import ShopInfo from '../components/ShopInfo';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

const Home = () => {
    const location = useLocation();

    useEffect(() => {
        if (location.hash) {
            const targetId = location.hash.replace('#', '');
            const targetSection = document.getElementById(targetId);
            if (targetSection) {
                const timer = setTimeout(() => {
                    const offsetTop = targetSection.offsetTop - 80;
                    window.scrollTo({
                        top: offsetTop,
                        behavior: 'smooth'
                    });
                }, 200);
                return () => clearTimeout(timer);
            }
        }
    }, [location]);

    return (
        <div className="home-page-wrapper">
            <Navbar />
            <main>
                <Hero />
                <About />
                <Specialities />
                <WhyChooseUs />
                <ShopInfo />
                <Contact />
            </main>
            <Footer />
        </div>
    );
};

export default Home;

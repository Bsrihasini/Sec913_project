import { useEffect, useMemo, useState } from 'react';
import { AMAZON_DEMO_ORDERS_UPDATED_EVENT, readAmazonDemoOrders, saveAmazonDemoOrders } from './amazonDemoData';

const rides = [
    {
        id: 'OLA-MINI',
        name: 'Ola Mini',
        category: 'Cab',
        price: 186,
        eta: '4 min',
        image: 'https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'OLA-PRIME',
        name: 'Ola Prime Sedan',
        category: 'Premium Cab',
        price: 284,
        eta: '6 min',
        image: 'https://images.unsplash.com/photo-1502877338535-766e1452684a?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'OLA-AUTO',
        name: 'Ola Auto',
        category: 'Auto',
        price: 96,
        eta: '3 min',
        image: '/ola-auto.svg'
    },
    {
        id: 'OLA-BIKE',
        name: 'Ola Bike',
        category: 'Bike Taxi',
        price: 64,
        eta: '2 min',
        image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=600&q=80'
    }
];

function formatPrice(value) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(value);
}

const OlaDemo = ({ currentUser, onRideBooked }) => {
    const sessionKey = `olaDemoSession:${currentUser?.userId ?? 'guest'}`;
    const [loginData, setLoginData] = useState({
        phone: currentUser?.phone ?? '',
        password: ''
    });
    const [tripForm, setTripForm] = useState({
        pickup: 'Home',
        drop: 'Office'
    });
    const [isSignedIn, setIsSignedIn] = useState(() => localStorage.getItem(sessionKey) === 'true');
    const [orders, setOrders] = useState(() => readAmazonDemoOrders());
    const [message, setMessage] = useState('');

    const userRides = useMemo(() => {
        return orders.filter((order) => order.service === 'Ola' && Number(order.userId) === Number(currentUser?.userId));
    }, [currentUser?.userId, orders]);

    useEffect(() => {
        function syncOrders() {
            setOrders(readAmazonDemoOrders());
        }

        window.addEventListener(AMAZON_DEMO_ORDERS_UPDATED_EVENT, syncOrders);
        window.addEventListener('storage', syncOrders);

        return () => {
            window.removeEventListener(AMAZON_DEMO_ORDERS_UPDATED_EVENT, syncOrders);
            window.removeEventListener('storage', syncOrders);
        };
    }, []);

    function handleLoginInput(event) {
        const { name, value } = event.target;
        setLoginData((data) => ({ ...data, [name]: value }));
    }

    function handleTripInput(event) {
        const { name, value } = event.target;
        setTripForm((data) => ({ ...data, [name]: value }));
    }

    function login(event) {
        event.preventDefault();

        if (!loginData.phone.trim() || !loginData.password.trim()) {
            setMessage('Enter demo Ola mobile number and password.');
            return;
        }

        localStorage.setItem(sessionKey, 'true');
        setIsSignedIn(true);
        setMessage('Demo Ola login successful. Choose a ride and book it.');
    }

    function bookRide(ride) {
        if (!tripForm.pickup.trim() || !tripForm.drop.trim()) {
            setMessage('Enter pickup and drop locations before booking.');
            return;
        }

        const bookedAt = new Date().toISOString();
        const order = {
            orderId: `OLA-${bookedAt.replace(/\D/g, '')}`,
            service: 'Ola',
            userId: currentUser?.userId,
            buyerName: currentUser?.name,
            buyerEmail: currentUser?.email,
            productId: ride.id,
            productName: ride.name,
            category: ride.category,
            price: ride.price,
            quantity: 1,
            status: `Driver arriving in ${ride.eta}`,
            payment: 'Demo Cash',
            deliveryAddress: `${tripForm.pickup} to ${tripForm.drop}`,
            orderedAt: bookedAt
        };
        const nextOrders = [order, ...readAmazonDemoOrders()];
        saveAmazonDemoOrders(nextOrders);
        setOrders(nextOrders);
        setMessage(`${ride.name} booked from ${tripForm.pickup} to ${tripForm.drop}.`);
        onRideBooked?.(order);
    }

    if (!isSignedIn) {
        return (
            <section className='amazon-demo-shell ola-demo-shell'>
                <div className='amazon-demo-header ola-demo-header'>
                    <strong>ola</strong>
                    <span>rides demo app</span>
                </div>

                <form className='amazon-login-card' onSubmit={login}>
                    <h2>Login</h2>
                    <label>Mobile number</label>
                    <input name='phone' value={loginData.phone} onChange={handleLoginInput} />

                    <label>Password</label>
                    <input name='password' type='password' value={loginData.password} onChange={handleLoginInput} />

                    {message && <p className='amazon-demo-message'>{message}</p>}

                    <button className='amazon-buy-btn ola-buy-btn'>Continue</button>
                    <small>This is a local dummy Ola app for onboarding. Use any password.</small>
                </form>
            </section>
        );
    }

    return (
        <section className='amazon-demo-shell ola-demo-shell'>
            <div className='amazon-demo-header ola-demo-header'>
                <strong>ola</strong>
                <span>book a ride demo</span>
                <div>
                    <small>Hello, {currentUser?.name || 'rider'}</small>
                    <button
                        type='button'
                        onClick={() => {
                            localStorage.removeItem(sessionKey);
                            setIsSignedIn(false);
                        }}
                    >
                        Sign out
                    </button>
                </div>
            </div>

            {message && <p className='amazon-demo-message'>{message}</p>}

            <div className='amazon-store-layout'>
                <div>
                    <div className='ola-location-card'>
                        <label>Pickup</label>
                        <input name='pickup' value={tripForm.pickup} onChange={handleTripInput} />
                        <label>Drop</label>
                        <input name='drop' value={tripForm.drop} onChange={handleTripInput} />
                    </div>

                    <div className='amazon-product-grid'>
                        {rides.map((ride) => (
                            <article className='amazon-product-card' key={ride.id}>
                                <img src={ride.image} alt={ride.name} />
                                <div>
                                    <span>{ride.category} - {ride.eta}</span>
                                    <h3>{ride.name}</h3>
                                    <strong>{formatPrice(ride.price)}</strong>
                                    <div className='amazon-product-actions'>
                                        <button type='button' className='amazon-buy-btn ola-buy-btn' onClick={() => bookRide(ride)}>
                                            Book Ride
                                        </button>
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

                <aside className='amazon-order-panel'>
                    <h3>Your rides</h3>
                    {userRides.length === 0 ? (
                        <p>No rides booked yet. Book a ride to show it to admin.</p>
                    ) : (
                        userRides.map((ride) => (
                            <div className='amazon-order-card' key={ride.orderId}>
                                <strong>{ride.productName}</strong>
                                <span>{formatPrice(ride.price)} - {ride.status}</span>
                                <small>{ride.deliveryAddress}</small>
                                <small>{new Date(ride.orderedAt).toLocaleString()}</small>
                            </div>
                        ))
                    )}
                </aside>
            </div>
        </section>
    );
};

export default OlaDemo;

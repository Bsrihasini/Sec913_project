import { useEffect, useMemo, useState } from 'react';
import { AMAZON_DEMO_ORDERS_UPDATED_EVENT, readAmazonDemoOrders, saveAmazonDemoOrders } from './amazonDemoData';

const products = [
    {
        id: 'BLK-MILK-1',
        name: 'Fresh Toned Milk',
        category: 'Dairy',
        price: 68,
        eta: '8 min',
        image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'BLK-FRUIT-2',
        name: 'Banana Robusta 1 kg',
        category: 'Fruits',
        price: 74,
        eta: '10 min',
        image: 'https://images.unsplash.com/photo-1603833665858-e61d17a86224?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'BLK-SNACK-3',
        name: 'Party Chips Combo',
        category: 'Snacks',
        price: 149,
        eta: '9 min',
        image: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'BLK-CARE-4',
        name: 'Daily Essentials Kit',
        category: 'Household',
        price: 329,
        eta: '12 min',
        image: 'https://images.unsplash.com/photo-1583947581924-860bda6a26df?auto=format&fit=crop&w=600&q=80'
    }
];

function formatPrice(value) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(value);
}

function getSavedAddress(user) {
    return user?.profileAddress || user?.profileBio || '';
}

const BlinkitDemo = ({ currentUser, onOrderCreated }) => {
    const sessionKey = `blinkitDemoSession:${currentUser?.userId ?? 'guest'}`;
    const [loginData, setLoginData] = useState({
        phone: currentUser?.phone ?? '',
        password: ''
    });
    const [isSignedIn, setIsSignedIn] = useState(() => localStorage.getItem(sessionKey) === 'true');
    const [cart, setCart] = useState([]);
    const [orders, setOrders] = useState(() => readAmazonDemoOrders());
    const [message, setMessage] = useState('');

    const userOrders = useMemo(() => {
        return orders.filter((order) => order.service === 'Blinkit' && Number(order.userId) === Number(currentUser?.userId));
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

    function login(event) {
        event.preventDefault();

        if (!loginData.phone.trim() || !loginData.password.trim()) {
            setMessage('Enter demo Blinkit mobile number and password.');
            return;
        }

        localStorage.setItem(sessionKey, 'true');
        setIsSignedIn(true);
        setMessage('Demo Blinkit login successful. Grocery catalog is ready.');
    }

    function addToCart(product) {
        setCart((items) => {
            const existingItem = items.find((item) => item.id === product.id);

            if (existingItem) {
                return items.map((item) => (
                    item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
                ));
            }

            return [...items, { ...product, quantity: 1 }];
        });
        setMessage(`${product.name} added to basket.`);
    }

    function updateCartQuantity(productId, change) {
        setCart((items) => (
            items
                .map((item) => (
                    item.id === productId ? { ...item, quantity: item.quantity + change } : item
                ))
                .filter((item) => item.quantity > 0)
        ));
    }

    function removeFromCart(productId) {
        setCart((items) => items.filter((item) => item.id !== productId));
        setMessage('Basket item removed.');
    }

    function placeOrder(product, quantity = 1) {
        const savedAddress = getSavedAddress(currentUser);

        if (!savedAddress.trim()) {
            window.alert('Please add address in User Profile before placing an order.');
            setMessage('Add address in User Profile before placing a grocery order.');
            return;
        }

        const order = {
            orderId: `BLK-${Date.now()}`,
            service: 'Blinkit',
            userId: currentUser?.userId,
            buyerName: currentUser?.name,
            buyerEmail: currentUser?.email,
            productId: product.id,
            productName: product.name,
            category: product.category,
            price: product.price,
            quantity,
            status: `Arriving in ${product.eta}`,
            payment: 'Demo Wallet',
            deliveryAddress: savedAddress,
            deliveryNotes: currentUser?.profileBio || '',
            orderedAt: new Date().toISOString()
        };
        const nextOrders = [order, ...readAmazonDemoOrders()];
        saveAmazonDemoOrders(nextOrders);
        setOrders(nextOrders);
        setMessage(`${product.name} ordered for quick delivery.`);
        onOrderCreated?.(order);
    }

    if (!isSignedIn) {
        return (
            <section className='amazon-demo-shell blinkit-demo-shell'>
                <div className='amazon-demo-header blinkit-demo-header'>
                    <strong>blinkit</strong>
                    <span>instant demo</span>
                </div>

                <form className='amazon-login-card' onSubmit={login}>
                    <h2>Login</h2>
                    <label>Mobile number</label>
                    <input name='phone' value={loginData.phone} onChange={handleLoginInput} />

                    <label>Password</label>
                    <input name='password' type='password' value={loginData.password} onChange={handleLoginInput} />

                    {message && <p className='amazon-demo-message'>{message}</p>}

                    <button className='amazon-buy-btn blinkit-buy-btn'>Continue</button>
                    <small>This is a local dummy Blinkit website for onboarding. Use any password.</small>
                </form>
            </section>
        );
    }

    return (
        <section className='amazon-demo-shell blinkit-demo-shell'>
            <div className='amazon-demo-header blinkit-demo-header'>
                <strong>blinkit</strong>
                <span>10-minute grocery demo</span>
                <div>
                    <small>Hello, {currentUser?.name || 'customer'}</small>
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
                <div className='amazon-product-grid'>
                    {products.map((product) => (
                        <article className='amazon-product-card' key={product.id}>
                            <img src={product.image} alt={product.name} />
                            <div>
                                <span>{product.category} - {product.eta}</span>
                                <h3>{product.name}</h3>
                                <strong>{formatPrice(product.price)}</strong>
                                <div className='amazon-product-actions'>
                                    <button type='button' onClick={() => addToCart(product)}>
                                        Add
                                    </button>
                                    <button type='button' className='amazon-buy-btn blinkit-buy-btn' onClick={() => placeOrder(product)}>
                                        Buy Now
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                <aside className='amazon-order-panel'>
                    <h3>Your basket</h3>
                    {cart.length === 0 ? (
                        <p>No basket items yet.</p>
                    ) : (
                        cart.map((item) => (
                            <div className='amazon-cart-row' key={item.id}>
                                <div>
                                    <strong>{item.name}</strong>
                                    <span>{formatPrice(item.price)} each</span>
                                </div>
                                <div className='amazon-cart-controls'>
                                    <button type='button' onClick={() => updateCartQuantity(item.id, -1)}>-</button>
                                    <span>{item.quantity}</span>
                                    <button type='button' onClick={() => updateCartQuantity(item.id, 1)}>+</button>
                                </div>
                                <div className='amazon-cart-actions'>
                                    <button type='button' onClick={() => placeOrder(item, item.quantity)}>Buy</button>
                                    <button type='button' onClick={() => removeFromCart(item.id)}>Remove</button>
                                </div>
                            </div>
                        ))
                    )}

                    <h3>Your grocery orders</h3>
                    {userOrders.length === 0 ? (
                        <p>No Blinkit orders yet. Buy groceries to show them to admin.</p>
                    ) : (
                        userOrders.map((order) => (
                            <div className='amazon-order-card' key={order.orderId}>
                                <strong>{order.productName}</strong>
                                <span>{formatPrice(order.price)} - {order.status}</span>
                                <small>{order.deliveryAddress}</small>
                                <small>{new Date(order.orderedAt).toLocaleString()}</small>
                            </div>
                        ))
                    )}
                </aside>
            </div>
        </section>
    );
};

export default BlinkitDemo;

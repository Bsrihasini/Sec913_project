import { useEffect, useMemo, useState } from 'react';
import { AMAZON_DEMO_ORDERS_UPDATED_EVENT, readAmazonDemoOrders, saveAmazonDemoOrders } from './amazonDemoData';

const products = [
    {
        id: 'AMZ-ECHO-5',
        name: 'Echo Dot Smart Speaker',
        category: 'Electronics',
        price: 4499,
        image: 'https://images.unsplash.com/photo-1543512214-318c7553f230?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'AMZ-KINDLE-11',
        name: 'Kindle Paperwhite Reader',
        category: 'Books and Devices',
        price: 13999,
        image: 'https://images.unsplash.com/photo-1512820790803-83ca734da794?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'AMZ-BAG-22',
        name: 'Everyday Laptop Backpack',
        category: 'Fashion',
        price: 2199,
        image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80'
    },
    {
        id: 'AMZ-MIXER-8',
        name: 'Kitchen Stand Mixer',
        category: 'Home and Kitchen',
        price: 7990,
        image: 'https://images.unsplash.com/photo-1570222094114-d054a817e56b?auto=format&fit=crop&w=600&q=80'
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

const AmazonDemo = ({ currentUser, onOrderCreated }) => {
    const sessionKey = `amazonDemoSession:${currentUser?.userId ?? 'guest'}`;
    const [loginData, setLoginData] = useState({
        email: currentUser?.email ?? '',
        password: ''
    });
    const [isSignedIn, setIsSignedIn] = useState(() => localStorage.getItem(sessionKey) === 'true');
    const [cart, setCart] = useState([]);
    const [orders, setOrders] = useState(() => readAmazonDemoOrders());
    const [message, setMessage] = useState('');

    const userOrders = useMemo(() => {
        return orders.filter((order) => (order.service ?? 'Amazon') === 'Amazon' && Number(order.userId) === Number(currentUser?.userId));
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
        setLoginData((data) => ({
            ...data,
            [name]: value
        }));
    }

    function login(event) {
        event.preventDefault();

        if (!loginData.email.trim() || !loginData.password.trim()) {
            setMessage('Enter demo Amazon email and password.');
            return;
        }

        localStorage.setItem(sessionKey, 'true');
        setIsSignedIn(true);
        setMessage('Demo Amazon login successful. Products and orders are now visible.');
    }

    function addToCart(product) {
        setCart((items) => {
            const existingItem = items.find((item) => item.id === product.id);

            if (existingItem) {
                return items.map((item) => (
                    item.id === product.id
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                ));
            }

            return [...items, { ...product, quantity: 1 }];
        });
        setMessage(`${product.name} added to cart.`);
    }

    function updateCartQuantity(productId, change) {
        setCart((items) => (
            items
                .map((item) => (
                    item.id === productId
                        ? { ...item, quantity: item.quantity + change }
                        : item
                ))
                .filter((item) => item.quantity > 0)
        ));
    }

    function removeFromCart(productId) {
        setCart((items) => items.filter((item) => item.id !== productId));
        setMessage('Item removed from cart.');
    }

    function buyNow(product, quantity = 1) {
        const savedAddress = getSavedAddress(currentUser);

        if (!savedAddress.trim()) {
            window.alert('Please add address in User Profile before placing an order.');
            setMessage('Add address in User Profile before placing an order.');
            return;
        }

        const order = {
            orderId: `AMZ-${Date.now()}`,
            userId: currentUser?.userId,
            buyerName: currentUser?.name,
            buyerEmail: currentUser?.email,
            productId: product.id,
            productName: product.name,
            category: product.category,
            price: product.price,
            quantity,
            status: 'Ordered',
            payment: 'Demo UPI',
            deliveryAddress: savedAddress,
            deliveryNotes: currentUser?.profileBio || '',
            orderedAt: new Date().toISOString()
        };
        const nextOrders = [order, ...readAmazonDemoOrders()];
        saveAmazonDemoOrders(nextOrders);
        setOrders(nextOrders);
        setMessage(`${product.name} ordered successfully.`);
        onOrderCreated?.(order);
    }

    function buyCartItem(item) {
        buyNow(item, item.quantity);
        removeFromCart(item.id);
    }

    if (!isSignedIn) {
        return (
            <section className='amazon-demo-shell'>
                <div className='amazon-demo-header'>
                    <strong>amazon</strong>
                    <span>.in demo</span>
                </div>

                <form className='amazon-login-card' onSubmit={login}>
                    <h2>Sign in</h2>
                    <label>Email or mobile phone number</label>
                    <input name='email' value={loginData.email} onChange={handleLoginInput} />

                    <label>Password</label>
                    <input name='password' type='password' value={loginData.password} onChange={handleLoginInput} />

                    {message && <p className='amazon-demo-message'>{message}</p>}

                    <button className='amazon-buy-btn'>Continue</button>
                    <small>This is a local dummy Amazon website for onboarding. Use any password.</small>
                </form>
            </section>
        );
    }

    return (
        <section className='amazon-demo-shell'>
            <div className='amazon-demo-header'>
                <strong>amazon</strong>
                <span>.in demo</span>
                <div>
                    <small>Hello, {currentUser?.name || 'buyer'}</small>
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
                                <span>{product.category}</span>
                                <h3>{product.name}</h3>
                                <strong>{formatPrice(product.price)}</strong>
                                <div className='amazon-product-actions'>
                                    <button type='button' onClick={() => addToCart(product)}>
                                        Add to Cart
                                    </button>
                                    <button type='button' className='amazon-buy-btn' onClick={() => buyNow(product)}>
                                        Buy Now
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>

                <aside className='amazon-order-panel'>
                    <h3>Your cart</h3>
                    {cart.length === 0 ? (
                        <p>No cart items yet.</p>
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
                                    <button type='button' onClick={() => buyCartItem(item)}>Buy</button>
                                    <button type='button' onClick={() => removeFromCart(item.id)}>Remove</button>
                                </div>
                            </div>
                        ))
                    )}

                    <h3>Your orders</h3>
                    {userOrders.length === 0 ? (
                        <p>No orders yet. Buy a product to show it to admin.</p>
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

export default AmazonDemo;

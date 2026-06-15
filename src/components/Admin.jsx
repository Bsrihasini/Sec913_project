import { useCallback, useEffect, useMemo, useState } from 'react';
import { apibaseurl } from '../lib';
import {
    addHelpMessages,
    AMAZON_DEMO_ORDERS_UPDATED_EVENT,
    readAmazonDemoOrders,
    readHelpMessages,
    updateAmazonDemoOrder
} from './amazonDemoData';

function toSafeUser(data) {
    return {
        userId: Number(data?.userId ?? data?.id ?? 0),
        username: data?.username ?? '',
        name: data?.name ?? '',
        email: data?.email ?? '',
        phone: data?.phone ?? '',
        role: Number(data?.role ?? 1),
        status: Number(data?.status ?? 1),
        profileAddress: data?.profileAddress ?? data?.address ?? '',
        profileBio: data?.profileBio ?? ''
    };
}

function readStoredUser() {
    try {
        return JSON.parse(localStorage.getItem('onboardingUser') ?? 'null');
    } catch {
        return null;
    }
}

function mergeUniqueUsers(...groups) {
    const usersById = new Map();

    groups.flat().forEach((item) => {
        const user = toSafeUser(item);
        const key = user.userId || user.email || user.username;

        if (key) {
            usersById.set(String(key), user);
        }
    });

    return [...usersById.values()];
}

function getUserMessageKey(user) {
    return String(user?.userId || user?.email || user?.username || 'guest');
}

function createAdminOrderMessage(user, order, action) {
    const actionLabel = action === 'return' ? 'return request' : 'order cancellation';
    const status = action === 'return' ? 'Return requested by admin' : 'Cancelled by admin';

    return {
        messageId: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        userId: user?.userId ?? 0,
        userKey: getUserMessageKey(user),
        userName: user?.name || user?.username || user?.email || 'User',
        userEmail: user?.email ?? '',
        sender: 'admin',
        category: 'order-action',
        orderId: order.orderId,
        text: `Admin processed your ${actionLabel} for ${order.productName}.\nOrder ID: ${order.orderId}.\nStatus: ${status}.\nAddress: ${order.deliveryAddress || 'Address not added'}.`,
        createdAt: new Date().toISOString()
    };
}

function formatPrice(value) {
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(Number(value) || 0);
}

const Admin = ({ currentUser, onNotice }) => {
    const [users, setUsers] = useState([]);
    const [selectedUserId, setSelectedUserId] = useState(null);
    const [loadingUsers, setLoadingUsers] = useState(false);
    const [adminMessage, setAdminMessage] = useState('');
    const [helpMessages, setHelpMessages] = useState(() => readHelpMessages());
    const [orders, setOrders] = useState(() => readAmazonDemoOrders());

    const selectedUser = useMemo(() => {
        return users.find((item) => Number(item.userId) === Number(selectedUserId));
    }, [selectedUserId, users]);

    const fetchUsers = useCallback(async (path, headers = {}) => {
        const response = await fetch(`${apibaseurl}${path}`, { headers });
        const text = await response.text();
        let data = text;

        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = text;
            }
        }

        if (!response.ok || typeof data === 'string') {
            throw new Error(typeof data === 'string' ? data : 'Unable to load users');
        }

        return Array.isArray(data) ? data : [];
    }, []);

    const loadUsers = useCallback(async () => {
        setLoadingUsers(true);
        setAdminMessage('');

        try {
            let sourceMessage = 'Accounts loaded.';
            let data = [];

            try {
                data = await fetchUsers('/user/admin/all', {
                    'X-Admin-User-Id': String(currentUser?.userId ?? '')
                });
            } catch {
                data = await fetchUsers('/user/all');
                sourceMessage = 'Accounts loaded from users.';
            }

            const list = mergeUniqueUsers(data, [currentUser, readStoredUser()].filter(Boolean));

            setUsers(list);
            setSelectedUserId((currentId) => currentId ?? list[0]?.userId ?? null);
            setAdminMessage(list.length > 0 ? sourceMessage : 'No accounts found yet.');
        } catch {
            const fallbackList = mergeUniqueUsers([currentUser, readStoredUser()].filter(Boolean));

            setUsers(fallbackList);
            setSelectedUserId((currentId) => currentId ?? fallbackList[0]?.userId ?? null);
            setAdminMessage(
                fallbackList.length > 0
                    ? 'Backend user list is unavailable. Showing saved accounts.'
                    : 'Unable to load users. Start the Spring Boot backend on port 8001.'
            );
        } finally {
            setLoadingUsers(false);
        }
    }, [currentUser, fetchUsers]);

    useEffect(() => {
        loadUsers();
    }, [loadUsers]);

    useEffect(() => {
        function syncHelpMessages() {
            setHelpMessages(readHelpMessages());
        }

        window.addEventListener('help-center-messages-updated', syncHelpMessages);
        window.addEventListener('storage', syncHelpMessages);

        return () => {
            window.removeEventListener('help-center-messages-updated', syncHelpMessages);
            window.removeEventListener('storage', syncHelpMessages);
        };
    }, []);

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

    const selectedUserMessages = useMemo(() => {
        const selectedKey = String(selectedUser?.userId || selectedUser?.email || selectedUser?.username || '');

        return helpMessages.filter((message) => {
            return Number(message.userId) === Number(selectedUserId) || message.userKey === selectedKey;
        });
    }, [helpMessages, selectedUser, selectedUserId]);

    const selectedUserOrders = useMemo(() => {
        return orders.filter((order) => Number(order.userId) === Number(selectedUserId));
    }, [orders, selectedUserId]);

    function handleOrderAction(order, action) {
        if (!selectedUser) {
            return;
        }

        const updatedOrder = updateAmazonDemoOrder(order.orderId, {
            status: action === 'return' ? 'Return requested by admin' : 'Cancelled by admin',
            actionBy: 'admin'
        });

        if (!updatedOrder) {
            setAdminMessage('Unable to update selected order.');
            return;
        }

        setOrders(readAmazonDemoOrders());
        setHelpMessages(addHelpMessages([createAdminOrderMessage(selectedUser, updatedOrder, action)]));
        setAdminMessage(action === 'return' ? 'Return request saved and user notified.' : 'Order cancelled and user notified.');
        onNotice?.(action === 'return' ? 'Return request saved for selected user.' : 'Order cancelled for selected user.');
    }

    return (
        <div className='admin-manager'>
            <section className='workflow-card admin-profile-card'>
                <div className='section-title'>
                    <div>
                        <p className='eyebrow'>User Messages</p>
                        <h2>Selected user help requests</h2>
                    </div>
                    <button className='secondary-btn' type='button' onClick={loadUsers} disabled={loadingUsers}>
                        {loadingUsers ? 'Loading...' : 'Refresh users'}
                    </button>
                </div>

                {adminMessage && <div className='admin-message'>{adminMessage}</div>}

                <div className='admin-user-layout'>
                    <div className='admin-user-list'>
                        {users.length === 0 && (
                            <div className='admin-message'>No registered accounts are visible yet.</div>
                        )}
                        {users.map((item) => (
                            <button
                                className={`admin-user-row ${selectedUserId === item.userId ? 'active' : ''}`}
                                key={item.userId}
                                type='button'
                                onClick={() => setSelectedUserId(item.userId)}
                            >
                                <span>{item.name || item.username || item.email}</span>
                                <small>{item.role === 2 ? 'Admin' : 'User'} - {item.status === 1 ? 'Active' : 'Inactive'}</small>
                            </button>
                        ))}
                    </div>

                    <div className='admin-detail-stack'>
                        {selectedUser && (
                            <section className='admin-readonly-card'>
                                <div className='section-title compact'>
                                    <div>
                                        <p className='eyebrow'>Read only user data</p>
                                        <h3>{selectedUser.role === 2 ? 'Admin details' : 'User details'}</h3>
                                    </div>
                                </div>
                                <div className='admin-readonly-grid'>
                                    <article><span>Name</span><strong>{selectedUser.name || 'Not added'}</strong></article>
                                    <article><span>Username</span><strong>{selectedUser.username || 'Not added'}</strong></article>
                                    <article><span>Email</span><strong>{selectedUser.email || 'Not added'}</strong></article>
                                    <article><span>Phone</span><strong>{selectedUser.phone || 'Not added'}</strong></article>
                                    <article className='wide'><span>Address</span><strong>{selectedUser.profileAddress || selectedUser.profileBio || 'Not added'}</strong></article>
                                    <article className='wide'><span>Delivery notes</span><strong>{selectedUser.profileBio || 'Not added'}</strong></article>
                                </div>
                            </section>
                        )}

                        <section className='admin-readonly-card'>
                            <div className='section-title compact'>
                                <div>
                                    <p className='eyebrow'>Orders and rides</p>
                                    <h3>Selected account activity</h3>
                                </div>
                            </div>

                            {selectedUserOrders.length === 0 ? (
                                <div className='admin-message'>No orders or rides for the selected account yet.</div>
                            ) : (
                                <div className='admin-order-list'>
                                    {selectedUserOrders.map((order) => (
                                        <article className='admin-order-row' key={order.orderId}>
                                            <div>
                                                <span>{order.service ?? 'Amazon'}</span>
                                                <strong>{order.productName}</strong>
                                                <small>{order.orderId}</small>
                                            </div>
                                            <div>
                                                <span>{formatPrice(order.price)} x {order.quantity ?? 1}</span>
                                                <strong>{order.status}</strong>
                                            </div>
                                            <p>{order.deliveryAddress || 'Address not added'}</p>
                                            <div className='admin-order-actions'>
                                                <button type='button' className='secondary-btn' onClick={() => handleOrderAction(order, 'cancel')}>
                                                    Cancel
                                                </button>
                                                <button type='button' className='secondary-btn' onClick={() => handleOrderAction(order, 'return')}>
                                                    Return
                                                </button>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>

                        <section className='admin-readonly-card'>
                            <div className='section-title compact'>
                                <div>
                                    <p className='eyebrow'>Messages</p>
                                    <h3>Help requests and notifications</h3>
                                </div>
                            </div>

                            <div className='admin-message-thread'>
                                {selectedUserMessages.length === 0 ? (
                                    <div className='admin-message'>No saved messages for the selected user yet.</div>
                                ) : (
                                    selectedUserMessages.map((message) => (
                                        <article
                                            className={`admin-message-bubble ${message.sender === 'user' ? 'from-user' : 'from-admin'}`}
                                            key={message.messageId}
                                        >
                                            <span>
                                                {message.sender === 'user'
                                                    ? 'User question'
                                                    : message.category === 'order'
                                                        ? 'Order confirmation'
                                                        : message.category === 'order-action'
                                                            ? 'Order action'
                                                            : 'Automatic admin answer'}
                                            </span>
                                            <p>{message.text}</p>
                                            <small>{new Date(message.createdAt).toLocaleString()}</small>
                                        </article>
                                    ))
                                )}
                            </div>
                        </section>
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Admin;

export const AMAZON_DEMO_ORDERS_KEY = 'amazonDemoOrders';
export const AMAZON_DEMO_ORDERS_UPDATED_EVENT = 'amazon-demo-orders-updated';
export const HELP_MESSAGES_KEY = 'helpCenterMessages';
export const HELP_MESSAGES_UPDATED_EVENT = 'help-center-messages-updated';

export function readAmazonDemoOrders() {
    const stored = localStorage.getItem(AMAZON_DEMO_ORDERS_KEY);

    if (!stored) {
        return [];
    }

    try {
        const list = JSON.parse(stored);
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

export function saveAmazonDemoOrders(orders) {
    localStorage.setItem(AMAZON_DEMO_ORDERS_KEY, JSON.stringify(orders));
    window.dispatchEvent(new Event(AMAZON_DEMO_ORDERS_UPDATED_EVENT));
}

export function updateAmazonDemoOrder(orderId, updates) {
    const nextOrders = readAmazonDemoOrders().map((order) => (
        order.orderId === orderId
            ? { ...order, ...updates, updatedAt: new Date().toISOString() }
            : order
    ));

    saveAmazonDemoOrders(nextOrders);
    return nextOrders.find((order) => order.orderId === orderId);
}

export function readHelpMessages() {
    const stored = localStorage.getItem(HELP_MESSAGES_KEY);

    if (!stored) {
        return [];
    }

    try {
        const list = JSON.parse(stored);
        return Array.isArray(list) ? list : [];
    } catch {
        return [];
    }
}

export function saveHelpMessages(messages) {
    localStorage.setItem(HELP_MESSAGES_KEY, JSON.stringify(messages));
    window.dispatchEvent(new Event(HELP_MESSAGES_UPDATED_EVENT));
}

export function addHelpMessages(messages) {
    const nextMessages = [...readHelpMessages(), ...messages];
    saveHelpMessages(nextMessages);
    return nextMessages;
}

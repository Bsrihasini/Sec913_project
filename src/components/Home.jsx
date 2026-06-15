import { useEffect, useMemo, useState } from 'react';
import './Home.css';
import { apibaseurl, helpApiBaseUrl } from '../lib';
import Admin from './Admin';
import AmazonDemo from './AmazonDemo';
import BlinkitDemo from './BlinkitDemo';
import OlaDemo from './OlaDemo';
import ProgressBar from './ProgressBar';
import { addHelpMessages, readAmazonDemoOrders, readHelpMessages, updateAmazonDemoOrder } from './amazonDemoData';

const fallbackSteps = [
    {
        stepId: 1,
        title: 'Account setup',
        description: 'Verify the buyer account so orders, addresses, and payments stay linked.',
        instruction: 'Confirm your name, phone number, email, and account status before browsing products.',
        actionLabel: 'Account verified'
    },
    {
        stepId: 2,
        title: 'Buyer profile configuration',
        description: 'Complete the customer profile with contact details and a photo.',
        instruction: 'Open User Profile, add a photo, delivery preferences, and save your profile.',
        actionLabel: 'Buyer profile saved'
    },
    {
        stepId: 3,
        title: 'Marketplace feature tour',
        description: 'Explore shopping, cart, orders, returns, deals, and account support.',
        instruction: 'Open Dashboard, Workflow, Help Center, Preferences, User Profile, and Admin Profile once.',
        actionLabel: 'Marketplace reviewed'
    },
    {
        stepId: 4,
        title: 'Amazon demo website',
        description: 'Sign in to the dummy Amazon site, add items, and place a demo order.',
        instruction: 'Open Amazon Demo, sign in with any password, buy a product, and confirm the order appears in your order panel.',
        actionLabel: 'Amazon demo reviewed'
    },
    {
        stepId: 5,
        title: 'Blinkit demo website',
        description: 'Try the instant grocery flow with basket, checkout, and quick delivery status.',
        instruction: 'Open Blinkit Demo, sign in with any password, add groceries, and place a demo grocery order.',
        actionLabel: 'Blinkit demo reviewed'
    },
    {
        stepId: 6,
        title: 'Ola demo Website',
        description: 'Book a dummy ride with pickup, drop, fare, and driver-arrival status.',
        instruction: 'Open Ola Demo, sign in with any password, enter pickup and drop locations, and book a demo ride.',
        actionLabel: 'Ola demo reviewed'
    },
    {
        stepId: 7,
        title: 'Customer help assistance',
        description: 'Ask shopping, delivery, payment, return, and onboarding questions.',
        instruction: 'Open Help Center and send questions like "How to complete Amazon onboarding?" or "How do I set a delivery address?".',
        actionLabel: 'Help reviewed'
    }
];

const adminFallbackSteps = [
    {
        stepId: 1,
        title: 'Add users data',
        description: 'Create or update user records directly from the admin manager.',
        instruction: 'Open Admin Profile, review the user manager, and add or update user account data.',
        actionLabel: 'User data added'
    },
    {
        stepId: 2,
        title: 'Link user data',
        description: 'Connect each user profile with saved account details and demo activity.',
        instruction: 'Use Admin Profile to select a user and confirm that profile, role, status, and order data are linked.',
        actionLabel: 'User data linked'
    },
    {
        stepId: 3,
        title: 'User information in admin ',
        description: 'Review user name, username, email, phone, role, status, and profile notes from user details only.',
        instruction: 'Open Admin Profile and confirm the selected user information is loaded from the admin endpoint.',
        actionLabel: 'user info reviewed'
    },
    {
        stepId: 4,
        title: 'Access user details',
        description: 'Open the admin user-details panel and inspect each user profile from users.',
        instruction: 'Open User Details from the left panel and review name, username, email, phone, role, status, and profile info.',
        actionLabel: 'User details checked'
    },
];

const guidanceLibrary = [
    {
        title: 'How to complete Amazon onboarding?',
        content: 'Complete account setup, buyer profile, marketplace tour, order journey tracking, and customer help. Each completed step updates the guide progress.',
        keywords: ['amazon', 'complete', 'onboarding', 'buyer', 'marketplace']
    },
    {
        title: 'How to complete Blinkit onboarding?',
        content: 'Complete account setup, buyer profile, marketplace tour, order journey tracking, and customer help. Each completed step updates the guide progress.',
        keywords: ['blinkit', 'complete', 'onboarding', 'buyer', 'marketplace']
    },
    {
        title: 'How to complete Ola onboarding?',
        content: 'Complete account setup, buyer profile, marketplace tour, order journey tracking, and customer help. Each completed step updates the guide progress.',
        keywords: ['ola', 'complete', 'onboarding', 'buyer', 'marketplace']
    },
    {
        title: 'How do I set a delivery address?',
        content: 'Open User Profile, add your phone number, delivery notes in the bio field, and save the profile. This represents the delivery address setup for the Amazon-style app.',
        keywords: ['delivery', 'address', 'profile', 'buyer', 'phone']
    },
    {
        title: 'What does the admin profile manage?',
        content: 'The Admin Profile summarizes catalog moderation, seller approvals, order support queues, returns, and onboarding step management for the marketplace team.',
        keywords: ['admin', 'profile', 'catalog', 'seller', 'orders', 'returns']
    },
    {
        title: 'How does checkout readiness work?',
        content: 'Checkout readiness is shown through profile completion, notification preferences, and the current onboarding step. Finish the buyer profile before marking it complete.',
        keywords: ['checkout', 'ready', 'payment', 'profile', 'preferences']
    },
    {
        title: 'How to complete onboarding?',
        content: 'Complete each guided step in order. Your progress card updates after every saved step and shows when the Amazon-style shopping account is ready.',
        keywords: ['complete', 'onboarding', 'finish', 'workflow']
    },
    {
        title: 'Steps to configure profile',
        content: 'Go to User Profile, add your profile photo, verify your contact information, save changes, and return to the workflow to mark profile configuration complete.',
        keywords: ['profile', 'photo', 'configure', 'details']
    },
    {
        title: 'Progress tracking',
        content: 'The Progress Tracking table stores one record per user and onboarding step. Completed steps are restored when the same user signs in again.',
        keywords: ['progress', 'tracking', 'status', 'saved','orders checking', 'order']
    },
    {
        title: 'Contextual instructions',
        content: 'Each page shows guidance for the current action, such as uploading a profile photo, adding a bio, and enabling notifications.',
        keywords: ['instruction', 'context', 'help', 'guide', 'notifications']
    },
    {
        title: 'Intelligent help assistance',
        content: 'The guidance screen accepts natural questions such as "How to complete onboarding?" and "Steps to configure profile" and returns matching onboarding help from the app.',
        keywords: ['intelligent', 'help', 'assistance', 'search']
    },
    {
        title: 'How do I upload a profile photo?',
        content: 'Click on "User Profile" in the side menu. In the Profile Photo section, click "Upload Photo" or the camera icon to select an image from your device. The photo will be displayed as a preview, then click "Save Profile" to store it permanently.',
        keywords: ['upload', 'photo', 'image', 'profile', 'camera']
    },
    {
        title: 'What information do I need to provide?',
        content: 'You need to provide your full name, email address, phone number, and a professional bio. A profile photo is also recommended. All fields must be completed to successfully finish the profile configuration step.',
        keywords: ['information', 'provide', 'name', 'email', 'phone', 'bio', 'fields', 'required']
    },
    {
        title: 'How do I enable notifications?',
        content: 'Go to the "Preferences" section and click "Enable notifications". Your browser will ask for permission. Once approved, you will receive reminders about pending onboarding steps. This step is required to complete the Preferences requirement.',
        keywords: ['enable', 'notification', 'reminder', 'preferences', 'permission', 'browser']
    },
    {
        title: 'What does the dashboard show?',
        content: 'The Dashboard displays your onboarding progress as a percentage, your current step, the next action required, and your completion flow status. It serves as your main hub for tracking progress throughout the onboarding journey.',
        keywords: ['dashboard', 'show', 'display', 'progress', 'percentage', 'current', 'step']
    },
    {
        title: 'How do I mark steps as complete?',
        content: 'Navigate to the "Workflow" section. Review the requirements for each step shown in the instruction card. Once you have met all requirements, click the "Complete step" button. The progress bar will update automatically.',
        keywords: ['mark', 'complete', 'step', 'requirement', 'button', 'workflow']
    },
    {
        title: 'Can I reset my progress?',
        content: 'Yes! Go to "User Profile", scroll to the "Danger Zone" section, and click "Reset Progress". This will clear all tracking records and restart the onboarding path from scratch. This action cannot be undone.',
        keywords: ['reset', 'progress', 'clear', 'restart', 'danger', 'undo']
    },
    {
        title: 'What is the account setup step?',
        content: 'The Account Setup step requires verifying your user details: name, phone number, and email. These details should match your account registration. Once confirmed, this step marks as complete and you can proceed to profile configuration.',
        keywords: ['account', 'setup', 'verify', 'details', 'name', 'phone', 'email']
    },
    {
        title: 'How do I explore workspace features?',
        content: 'Visit each menu at least once: Dashboard, Workflow, Help Center, Preferences, User Profile, and Admin Profile. The system tracks your visits and marks this step complete once you have opened all menus.',
        keywords: ['explore', 'workspace', 'features', 'menu', 'visit', 'open']
    },
    {
        title: 'What if I need help during a task?',
        content: 'Open Help Center and send your question. You can ask natural language questions like "How do I save my profile?" and the system will reply automatically from the knowledge base.',
        keywords: ['help', 'need', 'assistance', 'question', 'search', 'guidance', 'task']
    },
    {
        title: 'Can I delete my account?',
        content: 'Yes. Go to "User Profile" and in the "Danger Zone" section, click "Delete Account". You will be asked to confirm this action. Once deleted, your account will be deactivated and all progress records will be cleared. This action cannot be undone.',
        keywords: ['delete', 'account', 'deactivate', 'remove', 'danger']
    },
    {
    title: 'How do I save my profile?',
    content: 'Open User Profile, fill all required fields including name, email, phone number, and delivery notes. Then click the Save Profile button to store your information.',
    keywords: ['save', 'profile', 'store', 'details', 'submit']
},
{
    title: 'Why is my onboarding progress not updating?',
    content: 'Progress updates only after completing all required fields for a step. Make sure you meet the requirements before clicking Complete Step.',
    keywords: ['progress', 'update', 'tracking', 'step', 'complete']
},
{
    title: 'How do I complete the preferences step?',
    content: 'Go to Preferences and enable browser notifications. Once notifications are enabled, the Preferences requirement will be marked complete.',
    keywords: ['preferences', 'notifications', 'enable', 'browser']
},
{
    title: 'What happens after onboarding completion?',
    content: 'After completing onboarding, your account becomes fully active and you can access all workflow and dashboard features normally.',
    keywords: ['after', 'completion', 'finished', 'active', 'workflow']
},
{
    title: 'How do I reopen incomplete steps?',
    content: 'Open the Workflow menu and select the pending step from the step manager list. You can continue from where you stopped.',
    keywords: ['reopen', 'pending', 'continue', 'workflow', 'steps']
},
{
    title: 'Can I edit my profile later?',
    content: 'Yes. You can return to User Profile anytime and update your name, email, delivery notes, phone number, or profile photo.',
    keywords: ['edit', 'update', 'profile', 'later']
},
{
    title: 'How do I logout safely?',
    content: 'Click the Logout button at the top-right corner. Your onboarding progress will automatically save before sign out.',
    keywords: ['logout', 'signout', 'exit', 'save']
},
{
    title: 'Why am I not receiving notifications?',
    content: 'Make sure browser notifications are allowed in your browser settings and enabled inside the Preferences section.',
    keywords: ['notification', 'browser', 'permission', 'alerts']
},
{
    title: 'How do I upload documents?',
    content: 'Go to User Profile or the requested onboarding section and click Upload. Select your file from the device and save changes.',
    keywords: ['upload', 'documents', 'file', 'attachment']
},
{
    title: 'What is the workflow panel?',
    content: 'The workflow panel shows your onboarding steps, progress percentage, pending tasks, and completion status.',
    keywords: ['workflow', 'panel', 'tasks', 'progress']
},
{
    title: 'Can admins create onboarding steps?',
    content: 'Yes. Admin users can use the Workflow Builder section to add, edit, or delete onboarding steps dynamically.',
    keywords: ['admin', 'builder', 'create', 'steps']
},
{
    title: 'How does intelligent guidance work?',
    content: 'The guidance system searches onboarding questions using keywords and displays matching answers instantly.',
    keywords: ['guidance', 'intelligent', 'search', 'questions']
},
{
    title: 'How do I reset my password?',
    content: 'Contact the administrator or use the Forgot Password option if enabled in your authentication system.',
    keywords: ['password', 'reset', 'forgot', 'login']
},
{
    title: 'Can I use onboarding on mobile?',
    content: 'Yes. The onboarding workflow is responsive and works on desktop, tablet, and mobile devices.',
    keywords: ['mobile', 'responsive', 'tablet', 'phone']
},
{
    title: 'Why is profile photo required?',
    content: 'A profile photo helps identify users and improves onboarding verification and personalization.',
    keywords: ['photo', 'profile', 'required', 'verification']
},
{
    title: 'What does the dashboard percentage mean?',
    content: 'The dashboard percentage shows how many onboarding steps you have completed successfully.',
    keywords: ['dashboard', 'percentage', 'progress', 'completed']
}
];

const helpStopWords = new Set([
    'a',
    'an',
    'and',
    'are',
    'can',
    'do',
    'does',
    'for',
    'how',
    'i',
    'is',
    'me',
    'my',
    'of',
    'on',
    'the',
    'to',
    'what',
    'when',
    'where',
    'why',
    'with'
]);

function getUserMessageKey(user) {
    return String(user?.userId || user?.email || user?.username || 'guest');
}

function createHelpMessage(user, sender, text, meta = {}) {
    return {
        messageId: `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        userId: user?.userId ?? 0,
        userKey: getUserMessageKey(user),
        userName: user?.name || user?.username || user?.email || 'User',
        userEmail: user?.email ?? '',
        sender,
        text,
        createdAt: new Date().toISOString(),
        ...meta
    };
}

function buildAutomaticAnswer(query, library = guidanceLibrary, matchedAnswer = null) {
    const normalizedQuery = normalizeHelpText(query);

    if (matchedAnswer?.source === 'mongodb-vector' && matchedAnswer?.content) {
        return `MongoDB semantic result:\n1. ${matchedAnswer.content}\nIf you have any other query, ask me 🙂`;
    }

    if (normalizedQuery.includes('order') || normalizedQuery.includes('ordered') || normalizedQuery.includes('orders')) {
        return '📦 1. Open the left side menu.\n🛒 2. Click Amazon Demo, Blinkit Demo, or Ola Demo.\n📋 3. Look at the order panel on the right side.\n👤 4. If you are admin, open Admin Profile and select the user name.\n✅ 5. You can see the product name, price, quantity, status, and address there.\nIf you have any other query, ask me 🙂';
    }

    if (normalizedQuery.includes('profile') || normalizedQuery.includes('save')) {
        return '👤 1. Open User Profile from the left side menu.\n✍️ 2. Fill your name, email, phone number, and delivery notes.\n🖼️ 3. Add a profile photo.\n💾 4. Click Save profile.\n✅ 5. Go back to Workflow and complete the profile step.\nIf you have any other query, ask me 🙂';
    }

    if (normalizedQuery.includes('onboarding') || normalizedQuery.includes('complete') || normalizedQuery.includes('finish')) {
        return '📊 1. Open Dashboard and check your progress.\n👤 2. Open User Profile and save your details.\n💬 3. Open Help Center and send one question.\n🔔 4. Open Preferences and enable alerts.\n🛒 5. Open the demo apps and place an order.\n✅ 6. Go to Workflow and complete each step.\nIf you have any other query, ask me 🙂';
    }

    if (normalizedQuery.includes('address') || normalizedQuery.includes('delivery')) {
        return '👤 1. Open User Profile.\n📍 2. Go to Delivery notes and shopping preferences.\n✍️ 3. Type your delivery address or notes.\n💾 4. Click Save profile.\n🛒 5. Use the demo app to place an order.\nIf you have any other query, ask me 🙂';
    }

    if (normalizedQuery.includes('notification') || normalizedQuery.includes('alert')) {
        return '🔔 1. Open Preferences.\n✅ 2. Click Enable alerts.\n👍 3. Allow notification permission if the browser asks.\n📋 4. Go back to Workflow.\n✅ 5. Complete the preferences step.\nIf you have any other query, ask me 🙂';
    }

    if (matchedAnswer?.content) {
        return `💬 1. ${matchedAnswer.content}\nIf you have any other query, ask me 🙂`;
    }

    const results = getRelevantHelpResults(query, library, 1);

    if (results.length > 0) {
        return `💬 1. ${results[0].content}\nIf you have any other query, ask me 🙂`;
    }

    return '📊 1. Open Dashboard to check your progress.\n👤 2. Open User Profile and save your details.\n💬 3. Open Help Center and ask your question.\n✅ 4. Open Workflow and complete the pending step.\nIf you have any other query, ask me 🙂';
}

function buildOrderMessage(order) {
    const service = order.service ?? 'Amazon';
    const price = Number(order.price) || 0;
    const quantity = Number(order.quantity) || 1;
    const total = price * quantity;

    return `✅ You successfully ordered ${order.productName}.\n🏬 1. Service: ${service}.\n🧾 2. Order ID: ${order.orderId}.\n📦 3. Category: ${order.category}.\n🔢 4. Quantity: ${quantity}.\n💰 5. Total: Rs ${total.toLocaleString('en-IN')}.\n🚚 6. Status: ${order.status}.\n📍 7. Delivery details: ${order.deliveryAddress}.\nIf you have any other query, ask me 🙂`;
}

function getUserAddress(user) {
    return user?.profileAddress || user?.address || user?.profileBio || '';
}

function findRequestedOrder(query, user) {
    const normalizedQuery = normalizeHelpText(query);
    const userOrders = readAmazonDemoOrders().filter((order) => Number(order.userId) === Number(user?.userId));

    return userOrders.find((order) => {
        const orderText = normalizeHelpText(`${order.orderId} ${order.productName} ${order.service ?? 'Amazon'} ${order.category}`);
        return orderText.split(' ').some((word) => word.length > 2 && normalizedQuery.includes(word));
    }) ?? userOrders[0];
}

function buildOrderActionReply(order, action) {
    const service = order.service ?? 'Amazon';
    const actionLabel = action === 'return' ? 'return request' : 'cancellation';
    const status = action === 'return' ? 'Return requested by admin' : 'Cancelled by admin';

    return `Admin processed your ${actionLabel} for ${order.productName}.\nService: ${service}.\nOrder ID: ${order.orderId}.\nStatus: ${status}.\nAddress: ${order.deliveryAddress}.\nIf you have any other query, ask me 🙂`;
}

function normalizeHelpText(value) {
    return String(value)
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
}

function getQueryTokens(query) {
    return normalizeHelpText(query)
        .split(' ')
        .filter((word) => word.length > 1 && !helpStopWords.has(word));
}

function getRelevantHelpResults(query, library, limit = 3) {
    const normalizedQuery = normalizeHelpText(query);
    const queryTokens = getQueryTokens(query);

    if (!normalizedQuery || queryTokens.length === 0) {
        return library.slice(0, limit);
    }

    const scoredResults = library
        .map((item) => {
            const title = normalizeHelpText(item.title);
            const content = normalizeHelpText(item.content);
            const keywords = (item.keywords ?? []).map(normalizeHelpText);
            const searchable = `${title} ${content} ${keywords.join(' ')}`;

            let score = 0;

            if (title === normalizedQuery) {
                score += 100;
            } else if (title.includes(normalizedQuery) || normalizedQuery.includes(title)) {
                score += 70;
            }

            queryTokens.forEach((word) => {
                if (title.split(' ').includes(word)) {
                    score += 10;
                }

                if (keywords.includes(word)) {
                    score += 6;
                }

                if (content.split(' ').includes(word)) {
                    score += 2;
                } else if (searchable.includes(word)) {
                    score += 1;
                }
            });

            return { item, score };
        })
        .filter((result) => result.score > 0)
        .sort((a, b) => b.score - a.score);

    if (scoredResults.length === 0) {
        return [];
    }

    const [bestResult, secondResult] = scoredResults;
    const exactOrClearMatch = bestResult.score >= 45 || bestResult.score >= (secondResult?.score ?? 0) + 12;

    if (exactOrClearMatch) {
        return [bestResult.item];
    }

    return scoredResults.slice(0, limit).map((result) => result.item);
}

function readStoredUser() {
    const saved = localStorage.getItem('onboardingUser');

    if (saved) {
        return applyAdminOverride(toSafeUser(JSON.parse(saved), {}));
    }

    return null;
}

function applyAdminOverride(user) {
    const stored = localStorage.getItem('adminUserRoleOverrides');

    if (!stored) {
        return user;
    }

    try {
        const overrides = JSON.parse(stored);
        const keys = [user.userId, user.email, user.username].filter(Boolean).map(String);
        const override = keys.map((key) => overrides[key]).find(Boolean);

        if (!override) {
            return user;
        }

        return {
            ...user,
            role: Number(override.role ?? user.role),
            status: Number(override.status ?? user.status)
        };
    } catch {
        return user;
    }
}

function normalizeSteps(data) {
    const list = Array.isArray(data) ? data : data?.steps;

    if (!Array.isArray(list) || list.length === 0) {
        return fallbackSteps;
    }

    return list
        .map((step, index) => ({
            stepId: Number(step.stepId ?? step.id ?? index + 1),
            title: step.title ?? `Step ${index + 1}`,
            description: step.description ?? 'Complete this onboarding action.',
            instruction: step.instruction ?? 'Follow this instruction and continue.',
            actionLabel: step.actionLabel ?? 'Complete step',
            stepOrder: step.stepOrder ?? index + 1
        }))
        .sort((a, b) => a.stepOrder - b.stepOrder);
}

function ensureDemoSteps(list) {
    const existingTitles = new Set(list.map((step) => step.title.toLowerCase()));
    const requiredDemoSteps = fallbackSteps.filter((step) => (
        step.title.toLowerCase().includes('amazon demo')
        || step.title.toLowerCase().includes('blinkit demo')
        || step.title.toLowerCase().includes('ola demo')
    ));
    let nextOrder = list.length + 1;

    const missingSteps = requiredDemoSteps
        .filter((step) => !existingTitles.has(step.title.toLowerCase()))
        .map((step) => ({
            ...step,
            stepId: list.some((item) => Number(item.stepId) === Number(step.stepId)) ? Date.now() + nextOrder : step.stepId,
            stepOrder: nextOrder++
        }));

    return [...list, ...missingSteps];
}

function normalizeProgress(data) {
    const list = Array.isArray(data) ? data : data?.completedSteps;

    if (!Array.isArray(list)) {
        return [];
    }

    return list
        .filter((item) => item.completed !== false && item.status !== 'PENDING')
        .map((item) => Number(item.stepId ?? item.id ?? item));
}

function progressStorageKey(userId) {
    return `onboardingProgress:${userId}`;
}

function saveProgressLocally(userId, completedSteps) {
    if (!userId) {
        return;
    }

    localStorage.setItem(progressStorageKey(userId), JSON.stringify(completedSteps));
}

function loadProgressLocally(userId) {
    if (!userId) {
        return [];
    }

    const stored = localStorage.getItem(progressStorageKey(userId));

    if (!stored) {
        return [];
    }

    try {
        return JSON.parse(stored);
    } catch {
        return [];
    }
}

function clearLocalProgress(userId) {
    if (!userId) {
        return;
    }

    localStorage.removeItem(progressStorageKey(userId));
}

async function saveProgressBatch(userId, completedSteps) {
    if (!userId) {
        return false;
    }

    try {
        const response = await fetch(`${apibaseurl}/api/onboarding/progress`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId, completedSteps })
        });

        return response.ok;
    } catch {
        return false;
    }
}

function toSafeUser(data, fallback) {
    const username = data?.username ?? fallback.username ?? '';
    const email = data?.email ?? fallback.email ?? '';
    const inferredRole = username.toLowerCase() === 'admin' || email.toLowerCase() === 'admin@gmail.com' ? 2 : 1;

    return {
        userId: Number(data?.userId ?? data?.id ?? fallback.userId ?? 1),
        username,
        name: data?.name ?? data?.fullname ?? fallback.name ?? '',
        email,
        phone: data?.phone ?? fallback.phone ?? '',
        role: inferredRole === 2 ? 2 : Number(data?.role ?? fallback.role ?? 1),
        status: Number(data?.status ?? fallback.status ?? 1),
        profilePhoto: data?.profilePhoto ?? fallback.profilePhoto ?? '',
        profileAddress: data?.profileAddress ?? data?.address ?? fallback.profileAddress ?? '',
        profileBio: data?.profileBio ?? fallback.profileBio ?? '',
        notificationsEnabled: Boolean(data?.notificationsEnabled ?? fallback.notificationsEnabled ?? false)
    };
}

const Home = () => {
    const [user, setUser] = useState(readStoredUser);
    const isMarketplaceAdmin = user?.role === 2;
    const [activeMenu, setActiveMenu] = useState(() => (readStoredUser()?.role === 2 ? 'Admin Profile' : 'Dashboard'));
    const [steps, setSteps] = useState(fallbackSteps);
    const [completedSteps, setCompletedSteps] = useState([]);
    const [visitedMenus, setVisitedMenus] = useState(['Dashboard']);
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [helpCenterQuery, setHelpCenterQuery] = useState('');
    const [helpCenterResults, setHelpCenterResults] = useState([]);
    const [helpMessages, setHelpMessages] = useState(() => readHelpMessages());
    const [logEntries, setLogEntries] = useState([
        { time: new Date().toLocaleTimeString(), message: 'App loaded and onboarding workflow initialized.' }
    ]);
    const [hasSearchedHelp, setHasSearchedHelp] = useState(false);
    const [isProgress, setIsProgress] = useState(false);
    const [notice, setNotice] = useState('');
    const [showBuilderModal, setShowBuilderModal] = useState(false);
    const [newStepData, setNewStepData] = useState({
        title: '',
        instruction: '',
        targetRoute: '',
        orderIndex: ''
    });
    const [builderNotice, setBuilderNotice] = useState('');
    const [isAdminPanel, setIsAdminPanel] = useState(false);
    const [profileForm, setProfileForm] = useState(() => readStoredUser() ?? {});
    const [notificationsEnabled, setNotificationsEnabled] = useState(() => {
        const storedUser = readStoredUser();
        return Boolean(storedUser?.notificationsEnabled) || localStorage.getItem(`notificationsEnabled:${storedUser?.userId ?? 'guest'}`) === 'true';
    });
    const [panelMenu, setPanelMenu] = useState(null);

    const activeStep = steps[currentStepIndex];
    const verifiedCompletedSteps = completedSteps.filter((stepId) => {
        const step = steps.find((item) => Number(item.stepId) === Number(stepId));
        return step ? isStepRequirementMet(step) : false;
    });
    const progress = steps.length === 0 ? 0 : Math.round((verifiedCompletedSteps.length / steps.length) * 100);
    const isFinished = steps.length > 0 && verifiedCompletedSteps.length === steps.length;

    const nextStep = useMemo(() => {
        return steps.find((step) => !verifiedCompletedSteps.includes(Number(step.stepId)));
    }, [verifiedCompletedSteps, steps]);

    const accountTypeLabel = isMarketplaceAdmin ? 'Admin' : 'User';
    const userMenus = [
        { menu: 'Dashboard', icon: '/dashboard.png' },
        { menu: 'Workflow', icon: '/taskmanager.png' },
        { menu: 'Amazon Demo', icon: '/a-logo.svg' },
        { menu: 'Blinkit Demo', icon: '/blinkit-logo.svg' },
        { menu: 'Ola Demo', icon: '/ola-logo.svg' },
        { menu: 'Help Center', icon: '/email.png' },
        { menu: 'Preferences', icon: '/padlock.png' },
        { menu: 'User Profile', icon: '/myprofile.png' }
    ];
    const adminMenus = [
        { menu: 'Admin Profile', icon: '/usermanager.png' },
        { menu: 'User Details', icon: '/user.png' },
        { menu: 'Workflow', icon: '/taskmanager.png' },
        { menu: 'Dashboard', icon: '/dashboard.png' }
    ];
    const sideMenus = isMarketplaceAdmin ? adminMenus : userMenus;
    const panelMenus = sideMenus
        .map((item) => item.menu)
        .filter((menu) => menu !== 'Dashboard');

    useEffect(() => {
        if (!user) {
            window.location.replace('/');
            return;
        }

        localStorage.setItem('onboardingUser', JSON.stringify(user));
        setProfileForm(user);
    }, [user]);

    useEffect(() => {
        if (user?.userId) {
            localStorage.setItem(`notificationsEnabled:${user.userId}`, String(notificationsEnabled));
        }
    }, [notificationsEnabled, user?.userId]);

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
        if (!user?.userId || isMarketplaceAdmin) {
            return;
        }

        const currentUserKey = getUserMessageKey(user);
        const adminUpdateMessages = helpMessages.filter((message) => (
            message.category === 'admin-update'
            && (message.userKey === currentUserKey || Number(message.userId) === Number(user.userId))
        ));

        adminUpdateMessages.forEach((message) => {
            const notificationKey = `adminUpdateNotified:${currentUserKey}:${message.messageId}`;

            if (localStorage.getItem(notificationKey) === 'true') {
                return;
            }

            sendNotification('Profile updated by admin', 'Admin changed your profile details.');
            localStorage.setItem(notificationKey, 'true');
        });
    }, [helpMessages, isMarketplaceAdmin, notificationsEnabled, user]);

    useEffect(() => {
        async function loadSteps() {
            if (isMarketplaceAdmin) {
                setSteps(adminFallbackSteps);
                return;
            }

            try {
                const response = await fetch(`${apibaseurl}/api/onboarding/steps`);
                const data = await response.json();
                setSteps(ensureDemoSteps(normalizeSteps(data)));
            } catch {
                setSteps(fallbackSteps);
            }
        }

        loadSteps();
    }, [isMarketplaceAdmin]);

    useEffect(() => {
        setIsAdminPanel(user?.role === 2);
    }, [user?.role]);

    useEffect(() => {
        if (isMarketplaceAdmin && (activeMenu === 'User Profile' || activeMenu === 'Amazon Demo' || activeMenu === 'Blinkit Demo' || activeMenu === 'Ola Demo' || activeMenu === 'Preferences')) {
            setActiveMenu('Admin Profile');
        }
    }, [activeMenu, isMarketplaceAdmin]);

    useEffect(() => {
        async function loadProgress() {
            if (!user?.userId) {
                return;
            }

            try {
                const response = await fetch(`${apibaseurl}/api/onboarding/progress/${user.userId}`);
                const data = await response.json();
                const serverSteps = normalizeProgress(data);

                if (serverSteps.length > 0) {
                    setCompletedSteps(serverSteps);
                    saveProgressLocally(user.userId, serverSteps);
                    return;
                }
            } catch {
                // backend may be unavailable; fallback to local progress storage
            }

            setCompletedSteps(loadProgressLocally(user.userId));
        }

        loadProgress();
    }, [user?.userId]);

    useEffect(() => {
        if (nextStep) {
            setCurrentStepIndex(steps.findIndex((step) => step.stepId === nextStep.stepId));
        }
    }, [nextStep, steps]);

    async function logout() {
        if (user?.userId && completedSteps.length > 0) {
            await saveProgressBatch(user.userId, completedSteps);
        }

        localStorage.removeItem('onboardingUser');
        window.location.replace('/');
    }

    function isStepRequirementMet(step) {
        const title = step.title.toLowerCase();

        if (isMarketplaceAdmin) {
            if (title.includes('add users data')) {
                return visitedMenus.includes('Admin Profile');
            }

            if (title.includes('link user data')) {
                return visitedMenus.includes('Admin Profile');
            }

            if (title.includes('admin ')) {
                return visitedMenus.includes('Admin Profile');
            }

            if (title.includes('user details')) {
                return visitedMenus.includes('User Details');
            }

            return false;
        }

        if (title.includes('account')) {
            return Boolean(user?.userId && user?.name && user?.email);
        }

        if (title.includes('profile')) {
            return Boolean(profileForm.name && profileForm.email && profileForm.phone && getUserAddress(profileForm) && profileForm.profilePhoto);
        }

        if (title.includes('feature') || title.includes('marketplace')) {
            const requiredMenus = isMarketplaceAdmin
                ? ['Dashboard', 'Workflow', 'Help Center', 'Preferences', 'User Profile', 'Admin Profile']
                : ['Dashboard', 'Workflow', 'Help Center', 'Preferences', 'User Profile'];

            return requiredMenus.every((menu) => visitedMenus.includes(menu));
        }

        if (title.includes('amazon demo')) {
            return visitedMenus.includes('Amazon Demo');
        }

        if (title.includes('blinkit demo')) {
            return visitedMenus.includes('Blinkit Demo');
        }

        if (title.includes('ola demo')) {
            return visitedMenus.includes('Ola Demo');
        }

        if (title.includes('progress') || title.includes('order journey')) {
            return visitedMenus.includes('Workflow') && ['Amazon Demo', 'Blinkit Demo', 'Ola Demo'].every((menu) => visitedMenus.includes(menu));
        }

        if (title.includes('help') || title.includes('assistance')) {
            return visitedMenus.includes('Help Center') && hasSearchedHelp;
        }

        return false;
    }

    function getStepRequirement(step) {
        const title = step.title.toLowerCase();

        if (isMarketplaceAdmin) {
            if (title.includes('add users data')) {
                return 'Requirement: open Admin Profile and add or update user data from the user manager.';
            }

            if (title.includes('link user data')) {
                return 'Requirement: select a user in Admin Profile and confirm profile, role, status, and activity are linked.';
            }

            if (title.includes('admin ')) {
                return 'Requirement: review user information from the admin endpoint only.';
            }

            if (title.includes('user details')) {
                return 'Requirement: open User Details from the admin left panel and review user information.';
            }

            return 'Requirement: complete the admin user-management action.';
        }

        if (title.includes('account')) {
            return 'Requirement: signed-in Amazon shopper must have name and email.';
        }

        if (title.includes('profile')) {
            return 'Requirement: save buyer name, email, phone, address, delivery notes, and profile photo.';
        }

        if (title.includes('feature') || title.includes('marketplace')) {
            return isMarketplaceAdmin
                ? 'Requirement: open Dashboard, Workflow, Help Center, Preferences, User Profile, and Admin Profile.'
                : 'Requirement: open Dashboard, Workflow, Help Center, Preferences, and User Profile.';
        }

        if (title.includes('amazon demo')) {
            return 'Requirement: open Amazon Demo and review the dummy marketplace shopping website.';
        }

        if (title.includes('blinkit demo')) {
            return 'Requirement: open Blinkit Demo and review the dummy quick-commerce grocery website.';
        }

        if (title.includes('ola demo')) {
            return 'Requirement: open Ola Demo and review the dummy ride-booking app.';
        }

        if (title.includes('progress')) {
            return 'Requirement: open Workflow, launch Amazon Demo, Blinkit Demo, and Ola Demo, then review the activity.';
        }

        return 'Requirement: open Help Center and send an Amazon marketplace question.';
    }

    function sendNotification(title, body) {
        if (!notificationsEnabled || !('Notification' in window) || Notification.permission !== 'granted') {
            return;
        }

        new Notification(title, { body });
    }

    async function enableNotifications() {
        if (!('Notification' in window)) {
            setNotice('This browser does not support notifications.');
            return;
        }

        const permission = await Notification.requestPermission();

        if (permission === 'granted') {
            setNotificationsEnabled(true);
            const nextUser = {
                ...user,
                notificationsEnabled: true
            };
            setUser(nextUser);

            try {
                await fetch(`${apibaseurl}/user/profile/${user.userId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(nextUser)
                });
            } catch {
                // The browser setting still works; the next profile save can persist it.
            }

            setNotice('Notifications enabled. Preference requirement is now complete.');
            new Notification('Onboarding notifications enabled', {
                body: 'You will receive reminders during the onboarding workflow.'
            });
        } else {
            setNotificationsEnabled(false);
            setNotice('Notification permission was not granted, so this step is still pending.');
        }
    }

    async function completeStep(step = activeStep) {
        if (!step) {
            return;
        }

        const stepId = Number(step.stepId);

        if (completedSteps.includes(stepId)) {
            return;
        }

        if (!isStepRequirementMet(step)) {
            setNotice(`Cannot complete "${step.title}" yet. ${getStepRequirement(step)}`);
            return;
        }

        setIsProgress(true);

        try {
            await fetch(`${apibaseurl}/api/onboarding/complete`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.userId, stepId })
            });
            setNotice('Step saved successfully.');
            sendNotification('Onboarding step completed', `${step.title} is now complete.`);
        } catch {
            setNotice('Step completed locally.');
        } finally {
            setCompletedSteps((items) => {
                const next = [...new Set([...items, stepId])];
                saveProgressLocally(user?.userId, next);
                saveProgressBatch(user?.userId, next);
                return next;
            });
            setIsProgress(false);
        }
    }

    async function resetProgress() {
        setIsProgress(true);

        try {
            await fetch(`${apibaseurl}/api/onboarding/progress/${user.userId}`, {
                method: 'DELETE'
            });
            setNotice('Progress reset. Now completion will only count when each requirement is done.');
            appendLogEntry('Progress tracking records were cleared for the current user.');
        } catch {
            setNotice('Progress reset locally. Backend reset endpoint is needed to clear saved database progress.');
            appendLogEntry('Progress reset attempted locally without backend persistence.');
        } finally {
            setCompletedSteps([]);
            clearLocalProgress(user?.userId);
            setIsProgress(false);
        }
    }

    useEffect(() => {
        if (!user?.userId) {
            return;
        }

        saveProgressLocally(user.userId, completedSteps);
        saveProgressBatch(user.userId, completedSteps);
    }, [completedSteps, user?.userId]);

    function appendLogEntry(message) {
        setLogEntries((entries) => [
            { time: new Date().toLocaleTimeString(), message },
            ...entries.slice(0, 19)
        ]);
    }

    function saveOrderAutoMessage(order) {
        const orderMessage = createHelpMessage(user, 'admin', buildOrderMessage(order), {
            category: 'order',
            orderId: order.orderId
        });

        setHelpMessages(addHelpMessages([orderMessage]));
    }

    function goToProfile() {
    setActiveMenu('User Profile');
    setPanelMenu(null);

    setVisitedMenus((items) => [
        ...new Set([...items, 'User Profile'])
    ]);

    appendLogEntry(
        'Navigated to the User Profile page from Help Center or workflow action.'
    );
}

    function goToAdminUserSection(step) {
        const title = step.title.toLowerCase();
        const targetMenu = title.includes('orders')
            ? 'User Orders'
            : title.includes('details') || title.includes('information') || title.includes('link')
                ? 'User Details'
                : 'Admin Profile';

        setActiveMenu(targetMenu);
        setPanelMenu(null);
        setVisitedMenus((items) => [...new Set([...items, targetMenu, 'Admin Profile'])]);
        appendLogEntry(`Admin opened ${targetMenu} from the workflow step manager.`);
    }

    function removeProfilePhoto() {
        setProfileForm((prev) => ({ ...prev, profilePhoto: '' }));
        appendLogEntry('Profile photo removed from the current account.');
        setNotice('Profile photo cleared. Save profile to persist changes.');
    }

    async function deleteAccount() {
        if (!window.confirm('Delete your account and all onboarding progress? This cannot be undone.')) {
            return;
        }

        setIsProgress(true);

        try {
            await fetch(`${apibaseurl}/api/onboarding/progress/${user.userId}`, {
                method: 'DELETE'
            });

            const deleteResponse = await fetch(`${apibaseurl}/user/delete/${user.userId}`, {
                method: 'DELETE'
            });

            if (!deleteResponse.ok) {
                await fetch(`${apibaseurl}/user/status/${user.userId}`, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: 0 })
                });
            }

            appendLogEntry('Account deleted and progress tracking cleared.');
            setNotice('Account deleted successfully. Redirecting to sign in...');
        } catch {
            appendLogEntry('Account deletion attempted locally without backend persistence.');
            setNotice('Account deletion executed locally. Backend endpoints are required for full deactivation.');
        } finally {
            setIsProgress(false);
            clearLocalProgress(user?.userId);
            localStorage.removeItem('onboardingUser');
            window.location.replace('/');
        }
    }

    function handleBuilderInput(event) {
        const { name, value } = event.target;
        setNewStepData((prev) => ({
            ...prev,
            [name]: value
        }));
    }

    function resetNewStepForm() {
        setNewStepData({
            title: '',
            instruction: '',
            targetRoute: '',
            orderIndex: ''
        });
        setBuilderNotice('');
    }

    async function createStep(event) {
        event.preventDefault();
        const { title, instruction, targetRoute, orderIndex } = newStepData;

        if (!title.trim() || !instruction.trim() || !targetRoute.trim() || !orderIndex.trim()) {
            setBuilderNotice('Please fill in all fields to add a new step.');
            return;
        }

        const payload = {
            title: title.trim(),
            instruction: instruction.trim(),
            targetRoute: targetRoute.trim(),
            stepOrder: Number(orderIndex)
        };

        try {
            const response = await fetch(`${apibaseurl}/api/onboarding/steps`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error('Failed to save the step.');
            }

            const data = await response.json();
            const addedStep = {
                stepId: Number(data.stepId ?? data.id ?? Date.now()),
                title: data.title ?? payload.title,
                instruction: data.instruction ?? payload.instruction,
                targetRoute: data.targetRoute ?? payload.targetRoute,
                stepOrder: Number(data.stepOrder ?? payload.stepOrder),
                description: data.description ?? 'Complete this onboarding action.',
                actionLabel: data.actionLabel ?? 'Complete step'
            };
            setSteps((prev) => normalizeSteps([...prev, addedStep]));
            setBuilderNotice('New step added successfully.');
        } catch {
            setBuilderNotice('New step was added locally. Backend insert endpoint is needed for persistence.');
            setSteps((prev) => normalizeSteps([
                ...prev,
                {
                    stepId: Date.now(),
                    title: payload.title,
                    instruction: payload.instruction,
                    targetRoute: payload.targetRoute,
                    stepOrder: payload.stepOrder,
                    description: 'Complete this onboarding action.',
                    actionLabel: 'Complete step'
                }
            ]));
        } finally {
            setShowBuilderModal(false);
            resetNewStepForm();
        }
    }

    async function deleteStep(stepId) {
        const id = Number(stepId);

        try {
            await fetch(`${apibaseurl}/api/onboarding/steps/${id}`, {
                method: 'DELETE'
            });
            setBuilderNotice('Step removed successfully.');
        } catch {
            setBuilderNotice('Step removed locally. Backend delete endpoint is needed for persistence.');
        } finally {
            setSteps((prev) => prev.filter((step) => Number(step.stepId) !== id));
            setCompletedSteps((prev) => prev.filter((completedId) => Number(completedId) !== id));
        }
    }

    async function searchHelpCenter(event) {
        event?.preventDefault();
        const query = helpCenterQuery.trim();

        if (query === '') {
            return;
        }

        const smartAnswers = [
            {
                title: 'How to check my orders?',
                content: '📦 1. Open the demo app where you placed the order.\n📋 2. Check the order panel on the right side.\n👤 3. Admin can open Admin Profile and select your name.\n✅ 4. The order details will show product name, price, quantity, status, and address.\nIf you have any other query, ask me 🙂',
                keywords: ['check', 'orders', 'order', 'ordered', 'product', 'details']
            },
            {
                title: 'Configure your profile',
                content: '👤 1. Open User Profile.\n✍️ 2. Fill your name, email, phone, and delivery notes.\n🖼️ 3. Add a profile photo.\n💾 4. Click Save profile.\nIf you have any other query, ask me 🙂',
                keywords: ['profile', 'save', 'configure', 'details'],
                action: 'viewProfile'
            },
            {
                title: 'Finish onboarding steps',
                content: '📊 1. Open Dashboard.\n👤 2. Open User Profile and save your details.\n💬 3. Open Help Center and send one question.\n🔔 4. Open Preferences and enable alerts.\n🛒 5. Open demo apps and place an order.\n✅ 6. Open Workflow and complete each step.\nIf you have any other query, ask me 🙂',
                keywords: ['finish', 'complete', 'onboarding', 'steps']
            },
            {
                title: 'Reset onboarding progress',
                content: '👤 1. Open User Profile.\n⚠️ 2. Go to Danger zone.\n🔄 3. Click Reset progress.\n📊 4. Start the steps again from Dashboard.\nIf you have any other query, ask me 🙂',
                keywords: ['reset', 'progress', 'restart']
            },
            {
                title: 'Delete account',
                content: '👤 1. Open User Profile.\n⚠️ 2. Go to Danger zone.\n🗑️ 3. Click Delete account.\n✅ 4. Confirm only if you really want to remove the account.\nIf you have any other query, ask me 🙂',
                keywords: ['delete', 'account', 'remove']
            }
        ];

        smartAnswers.splice(1, 0, {
            title: 'Cancel or return an order',
            content: 'Send a message such as "cancel my Amazon order" or "return my Blinkit item". Admin can update the saved order status and the notification will appear here.',
            keywords: ['cancel', 'return', 'refund', 'order', 'ride']
        });

        const normalizedQuery = normalizeHelpText(query);
        const requestedOrderAction = normalizedQuery.includes('cancel') || normalizedQuery.includes('return') || normalizedQuery.includes('refund')
            ? (normalizedQuery.includes('return') || normalizedQuery.includes('refund') ? 'return' : 'cancel')
            : null;
        let handledOrder = null;
        const helpLibrary = [...smartAnswers, ...guidanceLibrary];
        const exactMatch = getRelevantHelpResults(query, helpLibrary, 1)[0];
        let backendMatch = null;

        try {
            const response = await fetch(`${helpApiBaseUrl}/api/help/search`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    query,
                    userId: user?.userId,
                    currentStepId: activeStep?.stepId
                })
            });
            const data = await response.json();
            backendMatch = Array.isArray(data?.results) ? data.results[0] : null;
        } catch {
            backendMatch = null;
        }

        if (requestedOrderAction) {
            const requestedOrder = findRequestedOrder(query, user);

            if (requestedOrder) {
                handledOrder = updateAmazonDemoOrder(requestedOrder.orderId, {
                    status: requestedOrderAction === 'return' ? 'Return requested by admin' : 'Cancelled by admin',
                    actionBy: 'admin',
                    actionReason: query
                });
            }
        }

        const answerText = handledOrder
            ? buildOrderActionReply(handledOrder, requestedOrderAction)
            : buildAutomaticAnswer(query, helpLibrary, backendMatch ?? exactMatch);
        const newMessages = [
            createHelpMessage(user, 'user', query, { category: 'help' }),
            createHelpMessage(user, 'admin', answerText, {
                category: handledOrder ? 'order-action' : 'auto-reply',
                relatedQuestion: query,
                orderId: handledOrder?.orderId,
                action: exactMatch?.action
            })
        ];
        const profileStep = steps.find((step) => step.title.toLowerCase().includes('profile'));

        setHelpMessages(addHelpMessages(newMessages));
        setHelpCenterResults(exactMatch ? [exactMatch] : []);
        setHelpCenterQuery('');
        setHasSearchedHelp(true);
        appendLogEntry(handledOrder ? `Admin ${requestedOrderAction} action saved for ${handledOrder.productName}.` : `Help center message saved for admin profile: "${query}"`);

        if (exactMatch?.action === 'viewProfile' && profileStep && !completedSteps.includes(Number(profileStep.stepId))) {
            setCompletedSteps((items) => [...new Set([...items, Number(profileStep.stepId)])]);
            appendLogEntry('Profile configuration step auto-marked complete from help center FAQ.');
        }
    }

    function handleProfileInput(event) {
        const { name, value } = event.target;
        setProfileForm({ ...profileForm, [name]: value });
    }

    function handlePhotoUpload(event) {
        const file = event.target.files?.[0];

        if (!file) {
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            setProfileForm((form) => ({
                ...form,
                profilePhoto: String(reader.result)
            }));
        };
        reader.readAsDataURL(file);
    }

    async function saveProfile() {
        if (!getUserAddress(profileForm).trim()) {
            window.alert('Please add address in User Profile.');
            setNotice('Address is required. Please add your address before saving the profile.');
            return;
        }

        setIsProgress(true);

        try {
            const response = await fetch(`${apibaseurl}/user/profile/${user.userId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    ...profileForm,
                    notificationsEnabled
                })
            });
            const data = await response.json();
            const nextUser = toSafeUser(data, profileForm);
            setUser(nextUser);
            setNotice('Profile saved with photo in the database.');
            sendNotification('Profile saved', 'Your onboarding profile details were saved.');
        } catch {
            setUser(toSafeUser(profileForm, user));
            setNotice('Profile saved locally. Backend profile endpoint is needed for database photo storage.');
        } finally {
            setIsProgress(false);
        }
    }

    function renderWorkflowBuilder() {
        if (!isAdminPanel) {
            return null;
        }

        return (
            <section className='workflow-card builder-panel'>
                <div className='section-title compact'>
                    <div>
                        <p className='eyebrow'>Workflow Builder</p>
                        <h2>Manage onboarding steps</h2>
                    </div>
                    <button
                        className='primary-btn'
                        onClick={() => {
                            resetNewStepForm();
                            setShowBuilderModal(true);
                        }}
                    >
                        Add New Step
                    </button>
                </div>
                <p className='builder-copy'>Create steps with title, instruction text, target route, and ordering. Use the trash icon next to each step to remove it from the workflow.</p>
                <div className='builder-step-list'>
                    {steps.map((step) => (
                        <div className='builder-step-row' key={`builder-${step.stepId}`}>
                            <div>
                                <strong>{step.title}</strong>
                                <small>{step.instruction}</small>
                            </div>
                            <button className='step-delete-btn' type='button' onClick={() => deleteStep(step.stepId)} aria-label={`Delete ${step.title}`}>
                                x
                            </button>
                        </div>
                    ))}
                </div>
                {showBuilderModal && (
                    <div className='modal-backdrop' onClick={() => setShowBuilderModal(false)}>
                        <div className='modal' onClick={(event) => event.stopPropagation()}>
                            <div className='modal-header'>
                                <div>
                                    <p className='eyebrow'>Admin workflow builder</p>
                                    <h3>Add a new onboarding step</h3>
                                </div>
                                <button className='modal-close' onClick={() => setShowBuilderModal(false)}>
                                    ×
                                </button>
                            </div>

                            <form className='builder-form' onSubmit={createStep}>
                                <label>Step title</label>
                                <input name='title' value={newStepData.title} onChange={handleBuilderInput} />

                                <label>Instruction text</label>
                                <textarea name='instruction' value={newStepData.instruction} onChange={handleBuilderInput} />

                                <label>Target page route</label>
                                <input name='targetRoute' value={newStepData.targetRoute} onChange={handleBuilderInput} placeholder='/dashboard' />

                                <label>Order index</label>
                                <input name='orderIndex' type='number' min='1' value={newStepData.orderIndex} onChange={handleBuilderInput} />

                                <div className='modal-actions'>
                                    <button type='button' className='secondary-btn' onClick={() => setShowBuilderModal(false)}>
                                        Cancel
                                    </button>
                                    <button type='submit' className='primary-btn'>
                                        Save step
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
                {builderNotice && <div className='builder-notice'>{builderNotice}</div>}
            </section>
        );
    }

    function renderHelpCenter() {
        const currentUserKey = getUserMessageKey(user);
        const userHelpMessages = helpMessages.filter((message) => (
            message.userKey === currentUserKey || Number(message.userId) === Number(user?.userId)
        ));

        return (
            <div className='guidance-page help-center-page'>
                <section className='workflow-card help-center-card'>
                    <div className='message-box'>
                        <div className='message-header'>
                            <div className='message-avatar'>
                                {(user.name || user.username || 'U').slice(0, 1).toUpperCase()}
                            </div>
                            <div>
                                <strong>Admin Help Center</strong>
                                <span>Automatic replies saved to your profile</span>
                            </div>
                        </div>

                        <div className='message-thread'>
                            {userHelpMessages.length === 0 ? (
                                <div className='message-empty'>
                                    <p>Send a question to admin. The answer will appear automatically and stay saved here.</p>
                                </div>
                            ) : (
                                userHelpMessages.map((message) => (
                                    <article
                                        className={`message-bubble ${message.sender === 'user' ? 'from-user' : 'from-admin'}`}
                                        key={message.messageId}
                                    >
                                        <p>{message.text}</p>
                                        <span>{new Date(message.createdAt).toLocaleString()}</span>
                                        {message.action === 'viewProfile' && (
                                            <button
                                                className='view-profile-btn'
                                                type='button'
                                                onClick={(event) => {
                                                    event.stopPropagation();
                                                    setActiveMenu('User Profile');
                                                    setPanelMenu(null);
                                                }}
                                            >
                                                View profile
                                            </button>
                                        )}
                                    </article>
                                ))
                            )}
                        </div>

                        <form className='message-composer' onSubmit={searchHelpCenter}>
                            <input
                                value={helpCenterQuery}
                                onChange={(event) => setHelpCenterQuery(event.target.value)}
                                placeholder='Type a message...'
                            />
                            <button className='primary-btn'>Send</button>
                        </form>
                    </div>

                    {helpCenterResults.some((item) => item.action === 'viewProfile') && (
                        <div className='help-results compact-results'>
                            {helpCenterResults.map((item, index) => (
                                item.action === 'viewProfile' && (
                                    <article className='help-card' key={`${item.title}-${index}`}>
                                        <h3>{item.title}</h3>
                                        <p>{item.content}</p>
                                        <button
                                            className='view-profile-btn'
                                            type='button'
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                setActiveMenu('User Profile');
                                                setPanelMenu(null);
                                            }}
                                        >
                                            View profile
                                        </button>
                                    </article>
                                )
                            ))
                            }
                        </div>
                    )}

                    <div className='log-viewer'>
                        <div className='section-title compact'>
                            <div>
                                <p className='eyebrow'>Activity log</p>
                                <h3>Recent help center events</h3>
                            </div>
                        </div>
                        <div className='log-list'>
                            {logEntries.map((log, index) => (
                                <div className='log-entry' key={`${log.time}-${index}`}>
                                    <span>{log.time}</span>
                                    <p>{log.message}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>
            </div>
        );
    }

    function renderDashboard() {
        return (
            <div className='dashboard-page'>
                <section className='hero-panel'>
                    <div>
                        <p className='eyebrow'>{isMarketplaceAdmin ? 'Admin guide' : 'Amazon-style marketplace guide'}</p>
                        <h1>{isFinished ? (isMarketplaceAdmin ? 'Admin user data ready' : 'Shopping account ready') : `Continue: ${nextStep?.title ?? 'Workflow'}`}</h1>
                        <p>
                            {isMarketplaceAdmin
                                ? 'Manage user data, linked profile information, roles, status, and user activity through the admin workflow.'
                                : 'Guide shoppers through account setup, delivery preferences, checkout readiness, order tracking, returns, and customer support before they start buying.'}
                        </p>
                    </div>

                    <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                        <div className='hero-score'>
                            <strong>{progress}%</strong>
                            <span>{verifiedCompletedSteps.length}/{steps.length} steps</span>
                        </div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '50px' }}>
                            {isMarketplaceAdmin && (
                                <>
                                    <button className='primary-btn' onClick={() => setPanelMenu('Admin Profile')} style={{ minHeight: '42px' }}>
                                        Admin
                                    </button>
                                    <button className='primary-btn' onClick={() => setPanelMenu('Workflow')} style={{ minHeight: '42px' }}>
                                        Workflow
                                    </button>
                                </>
                            )}
                            {!isMarketplaceAdmin && (
                                <>
                                    <button className='primary-btn' onClick={() => setPanelMenu('Workflow')} style={{ minHeight: '42px' }}>
                                        Workflow
                                    </button>
                                    <button className='primary-btn' onClick={() => setPanelMenu('Preferences')} style={{ minHeight: '42px' }}>
                                        Preferences
                                    </button>
                                    <button className='primary-btn' onClick={() => setPanelMenu('User Profile')} style={{ minHeight: '42px' }}>
                                        User Profile
                                    </button>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                <section className='metric-grid'>
                    <article>
                        <span>Current step</span>
                        <strong>{nextStep?.title ?? 'Done'}</strong>
                    </article>
                    <article>
                        <span>{isMarketplaceAdmin ? ' data status' : 'Checkout readiness'}</span>
                        <strong>{notificationsEnabled ? 'Ready' : 'Pending'}</strong>
                    </article>
                    <article>
                        <span>{isMarketplaceAdmin ? 'Access level' : 'Marketplace role'}</span>
                        <strong>{isMarketplaceAdmin ? 'Admin' : 'Buyer'}</strong>
                    </article>
                </section>

                {renderWorkflowBuilder()}
                {renderWorkflow()}
            </div>
        );
    }

    function renderWorkflow() {
        return (
            <div className='workflow-page'>
                <section className='workflow-card primary-workflow'>
                    <div className='section-title'>
                        <div>
                            <p className='eyebrow'>{isMarketplaceAdmin ? 'Admin-user tracking' : 'Order journey tracking'}</p>
                            <h2>{isFinished ? 'All steps completed' : activeStep?.title}</h2>
                        </div>
                        <strong>{progress}%</strong>
                    </div>

                    <ProgressBar progress={progress} />

                    <div className='instruction-card'>
                        <span className={isFinished ? 'pulse-dot complete' : 'pulse-dot'}></span>
                        <div>
                            <h3>{isFinished ? 'Completion flow ready' : 'Contextual instruction'}</h3>
                            {!isFinished && <strong className='step-status'>Step {currentStepIndex + 1} in progress</strong>}
                            <p>
                                {isFinished
                                    ? (isMarketplaceAdmin
                                        ? 'The admin user-data workflow is complete.'
                                        : 'The shopper has completed onboarding and can use the marketplace independently.')
                                    : activeStep?.instruction}
                            </p>
                            {!isFinished && <p className='requirement-text'>{getStepRequirement(activeStep)}</p>}
                        </div>
                    </div>

                    {isMarketplaceAdmin ? (
                        <div className='amazon-workflow-launch'>
                            <div>
                                <h3>user data</h3>
                                <p>Open Admin Profile to add users data, link user details, and review profile info from users only.</p>
                            </div>
                            <button
                                className='primary-btn'
                                type='button'
                                onClick={() => {
                                    setActiveMenu('Admin Profile');
                                    setVisitedMenus((items) => [...new Set([...items, 'Admin Profile'])]);
                                }}
                            >
                                Open Admin 
                            </button>
                        </div>
                    ) : (
                        <div className='demo-launch-grid'>
                            {[
                                {
                                    menu: 'Amazon Demo',
                                    title: 'Amazon demo website',
                                    text: "Open the dummy Amazon site, sign in, buy products, and let admin review the user's order activity.",
                                    button: 'Open Amazon Demo'
                                },
                                {
                                    menu: 'Blinkit Demo',
                                    title: 'Blinkit demo website',
                                    text: 'Open the dummy Blinkit quick-commerce website, add groceries, and place instant delivery orders.',
                                    button: 'Open Blinkit Demo'
                                },
                                {
                                    menu: 'Ola Demo',
                                    title: 'Ola demo app',
                                    text: 'Open the dummy Ola ride app, enter pickup and drop, book a ride, and let admin review ride activity.',
                                    button: 'Open Ola Demo'
                                }
                            ].map((item) => (
                                <div className='amazon-workflow-launch' key={item.menu}>
                                    <div>
                                        <h3>{item.title}</h3>
                                        <p>{item.text}</p>
                                    </div>
                                    <button
                                        className='primary-btn'
                                        type='button'
                                        onClick={() => {
                                            setActiveMenu(item.menu);
                                            setVisitedMenus((items) => [...new Set([...items, item.menu])]);
                                        }}
                                    >
                                        {item.button}
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {!isFinished && (
                        <button className='primary-btn' onClick={() => completeStep()} disabled={!isStepRequirementMet(activeStep)}>
                            {activeStep?.actionLabel ?? 'Complete step'}
                        </button>
                    )}

                    <button className='secondary-btn' onClick={resetProgress}>
                        Reset progress
                    </button>
                </section>

                <section className='workflow-card'>
                    <div className='section-title compact'>
                        <div>
                            <p className='eyebrow'>{isMarketplaceAdmin ? 'Admin guide' : 'user guide'}</p>
                            <h2>{isMarketplaceAdmin ? 'User data step manager' : 'Onboarding step manager'}</h2>
                        </div>
                    </div>

                    <div className='step-list'>
                        {steps.map((step, index) => {
                            const isDone = verifiedCompletedSteps.includes(Number(step.stepId));
                            const isActive = index === currentStepIndex;

                            return (
                                <div
                                    key={step.stepId}
                                    className={`step-row ${isActive ? 'active' : ''} ${isDone ? 'done' : ''}`}
                                    onClick={() => setCurrentStepIndex(index)}
                                >
                                    <span>{isDone ? 'OK' : index + 1}</span>
                                    <div>
                                        <strong>{step.title}</strong>
                                        <small>{step.description}</small>
                                        <em className='status-pill'>{isDone ? 'Completed' : isActive ? 'In progress' : 'Pending'}</em>
                                    </div>
                                    {isMarketplaceAdmin && (
                                        <button
                                            className='view-profile-btn'
                                            type='button'
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                goToAdminUserSection(step);
                                            }}
                                        >
                                            {step.title.toLowerCase().includes('orders') ? 'User orders' : 'User details'}
                                        </button>
                                    )}
                                    {!isMarketplaceAdmin && step.title.toLowerCase().includes('profile') && (
                                        <button
                                            className='view-profile-btn'
                                            type='button'
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                goToProfile();
                                            }}
                                        >
                                            View profile
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </section>
            </div>
        );
    }

    function renderAmazonDemo() {
        return (
            <div className='amazon-demo-page'>
                <AmazonDemo
                    currentUser={user}
                    onOrderCreated={(order) => {
                        saveOrderAutoMessage(order);
                        appendLogEntry(`Amazon demo order created: ${order.productName}`);
                        setNotice('Amazon demo order placed. A saved confirmation message was sent to the user.');
                    }}
                />
            </div>
        );
    }

    function renderBlinkitDemo() {
        return (
            <div className='amazon-demo-page'>
                <BlinkitDemo
                    currentUser={user}
                    onOrderCreated={(order) => {
                        saveOrderAutoMessage(order);
                        appendLogEntry(`Blinkit demo order created: ${order.productName}`);
                        setNotice('Blinkit demo order placed. A saved confirmation message was sent to the user.');
                    }}
                />
            </div>
        );
    }

    function renderOlaDemo() {
        return (
            <div className='amazon-demo-page'>
                <OlaDemo
                    currentUser={user}
                    onRideBooked={(order) => {
                        saveOrderAutoMessage(order);
                        appendLogEntry(`Ola demo ride booked: ${order.productName}`);
                        setNotice('Ola demo ride booked. A saved confirmation message was sent to the user.');
                    }}
                />
            </div>
        );
    }

    function renderPreferences() {
        return (
            <div className='preferences-page'>
                <section className='workflow-card'>
                    <div className='section-title'>
                        <div>
                            <p className='eyebrow'>Shopping preferences</p>
                            <h2>Delivery and deal alerts</h2>
                        </div>
                    </div>

                    <div className='notification-box'>
                        <div>
                            <h3>Order, delivery, and deal alerts</h3>
                            <p>Enable notifications so the app can remind shoppers about order updates, delivery changes, and pending onboarding steps.</p>
                        </div>
                        <button className='primary-btn' onClick={enableNotifications}>
                            {notificationsEnabled ? 'Alerts enabled' : 'Enable alerts'}
                        </button>
                    </div>

                    <div className='context-tips'>
                        <h3>Shopping preference tips</h3>
                        <p>Turn on alerts before checkout readiness is marked complete.</p>
                        <p>Review buyer and admin profiles to understand both app roles.</p>
                        <p>Use Reset progress if the onboarding demo needs a fresh start.</p>
                    </div>
                </section>
            </div>
        );
    }

    function renderProfile() {
        return (
            <div className='profile-page'>
                <section className='workflow-card profile-card'>
                    <div className='profile-photo-panel'>
                        <div className='avatar-preview'>
                            {profileForm.profilePhoto ? (
                                <img src={profileForm.profilePhoto} alt='Profile preview' />
                            ) : (
                                <span>{(profileForm.name || 'U').slice(0, 1).toUpperCase()}</span>
                            )}
                        </div>

                        <div className='photo-actions'>
                            <label className='upload-btn'>
                                Add photo
                                <input type='file' accept='image/*' onChange={handlePhotoUpload} />
                            </label>
                            <button type='button' className='secondary-btn' onClick={removeProfilePhoto}>
                                Remove photo
                            </button>
                        </div>
                    </div>

                    <div className='profile-form'>
                        <div className='section-title compact'>
                            <div>
                                <p className='eyebrow'>User Profile</p>
                                <h2>Buyer account details</h2>
                            </div>
                        </div>

                        <label>Full name</label>
                        <input name='name' value={profileForm.name ?? ''} onChange={handleProfileInput} />

                        <label>Username</label>
                        <input name='username' value={profileForm.username ?? ''} onChange={handleProfileInput} />

                        <label>Email</label>
                        <input name='email' type='email' value={profileForm.email ?? ''} onChange={handleProfileInput} />

                        <label>Phone</label>
                        <input name='phone' value={profileForm.phone ?? ''} onChange={handleProfileInput} />

                        <label>Address</label>
                        <textarea name='profileAddress' value={profileForm.profileAddress ?? ''} onChange={handleProfileInput} placeholder='House number, street, city, pincode' />

                        <label>Delivery notes and shopping preferences</label>
                        <textarea name='profileBio' value={profileForm.profileBio ?? ''} onChange={handleProfileInput} />

                        <button className='primary-btn' onClick={saveProfile}>Save profile</button>

                        <div className='context-tips'>
                            <h3>Buyer profile tips</h3>
                            <p>Upload profile photo</p>
                            <p>Add your full address for Amazon and Blinkit demo orders</p>
                            <p>Add delivery notes or preferred categories</p>
                            <p>Enable order and deal alerts</p>
                        </div>
                    </div>
                </section>

                <section className='workflow-card danger-zone'>
                    <div className='section-title compact'>
                        <div>
                            <p className='eyebrow danger-label'>Danger zone</p>
                            <h2>Account deletion & recovery</h2>
                        </div>
                    </div>
                    <p className='builder-copy'>Clear tracking records and restart the Amazon-style onboarding path from scratch, or deactivate the buyer account entirely.</p>
                    <div className='danger-actions'>
                        <button className='secondary-btn' onClick={resetProgress}>
                            Reset progress
                        </button>
                        <button className='delete-btn' onClick={deleteAccount}>
                            Delete account
                        </button>
                    </div>
                </section>
            </div>
        );
    }

    function renderAdminProfile() {
        const adminSectionText = {
            'User Details': {
                eyebrow: 'User Details',
                title: 'Admin access to user profile data'
            },
            'User Orders': {
                eyebrow: 'User Orders',
                title: 'Admin access to user order activity'
            },
            'Admin Profile': {
                eyebrow: 'Admin Profile',
                title: 'User data console'
            }
        };
        const sectionText = adminSectionText[activeMenu] ?? adminSectionText['Admin Profile'];
        const adminCards = [
            { label: 'User access', value: 'Role only', detail: 'Admin can change selected user role and status. Name, username, email, phone, and profile info stay view-only.' },
            { label: 'Link user data', value: 'User profile', detail: 'Connect each selected user with saved messages, role, status, and demo activity.' },
            { label: 'User info in admins DB', value: 'Admin only', detail: 'Load user details from the admins database endpoint so regular users cannot access admin data.' }
        ];

        return (
            <div className='profile-page'>
                <section className='workflow-card admin-profile-card'>
                    <div className='section-title'>
                        <div>
                            <p className='eyebrow'>{sectionText.eyebrow}</p>
                            <h2>{sectionText.title}</h2>
                        </div>
                        <span className='admin-badge'>{isMarketplaceAdmin ? 'Admin access' : 'Demo view'}</span>
                    </div>

                    <div className='admin-profile-grid'>
                        <article>
                            <span>Name</span>
                            <strong>{user.name || 'Marketplace Admin'}</strong>
                        </article>
                        <article>
                            <span>Username</span>
                            <strong>{user.username || 'admin'}</strong>
                        </article>
                        <article>
                            <span>Email</span>
                            <strong>{user.email || 'admin@amazon-demo.com'}</strong>
                        </article>
                        <article>
                            <span>Phone</span>
                            <strong>{user.phone || 'Not added'}</strong>
                        </article>
                        <article>
                            <span>Role</span>
                            <strong>{isMarketplaceAdmin ? 'Administrator' : 'Buyer preview'}</strong>
                        </article>
                        <article>
                            <span>Address</span>
                            <strong>{getUserAddress(user) || 'Not added'}</strong>
                        </article>
                    </div>

                    <div className='admin-action-grid'>
                        {adminCards.map((item) => (
                            <article className='help-card' key={item.label}>
                                <span className='admin-card-label'>{item.label}</span>
                                <h3>{item.value}</h3>
                                <p>{item.detail}</p>
                            </article>
                        ))}
                    </div>
                </section>

                <Admin currentUser={user} onNotice={setNotice} />
            </div>
        );
    }

    
   function renderContent() {
    switch (activeMenu) {
        case 'Dashboard':
            return renderDashboard();

        case 'Workflow':
            return renderWorkflow();

        case 'Amazon Demo':
            return isMarketplaceAdmin ? renderAdminProfile() : renderAmazonDemo();

        case 'Blinkit Demo':
            return isMarketplaceAdmin ? renderAdminProfile() : renderBlinkitDemo();

        case 'Ola Demo':
            return isMarketplaceAdmin ? renderAdminProfile() : renderOlaDemo();

        case 'Help Center':
            return renderHelpCenter();

        case 'Preferences':
            return isMarketplaceAdmin ? renderAdminProfile() : renderPreferences();

        case 'User Profile':
            return isMarketplaceAdmin ? renderAdminProfile() : renderProfile();

        case 'Admin Profile':
            return isMarketplaceAdmin ? renderAdminProfile() : renderDashboard();

        case 'User Details':
            return isMarketplaceAdmin ? renderAdminProfile() : renderDashboard();

        case 'User Orders':
            return isMarketplaceAdmin ? renderAdminProfile() : renderDashboard();

        default:
            return renderDashboard();
    }
}

    function renderPanel() {
        if (!panelMenu) {
            return null;
        }

        let content = null;
        if (panelMenu === 'Workflow') {
            content = renderWorkflow();
        } else if (panelMenu === 'Amazon Demo' && !isMarketplaceAdmin) {
            content = renderAmazonDemo();
        } else if (panelMenu === 'Blinkit Demo' && !isMarketplaceAdmin) {
            content = renderBlinkitDemo();
        } else if (panelMenu === 'Ola Demo' && !isMarketplaceAdmin) {
            content = renderOlaDemo();
        } else if (panelMenu === 'Help Center') {
            content = renderHelpCenter();
        } else if (panelMenu === 'Preferences' && !isMarketplaceAdmin) {
            content = renderPreferences();
        } else if (panelMenu === 'User Profile' && !isMarketplaceAdmin) {
            content = renderProfile();
        } else if ((panelMenu === 'Admin Profile' || panelMenu === 'User Details' || panelMenu === 'User Orders') && isMarketplaceAdmin) {
            content = renderAdminProfile();
        } else if (isMarketplaceAdmin) {
            content = renderAdminProfile();
        }

        return (
            <>
                <div className='workflow-panel-backdrop' onClick={() => setPanelMenu(null)} />
                <aside className='workflow-side-panel'>
                    <div className='panel-header'>
                        <h2>{panelMenu}</h2>
                        <button 
                            className='close-btn' 
                            onClick={() => setPanelMenu(null)}
                            aria-label='Close panel'
                        >
                            ✕
                        </button>
                    </div>
                    <div className='panel-tabs'>
                        {panelMenus.map((menu) => (
                            <button
                                key={menu}
                                className={`panel-tab ${panelMenu === menu ? 'active' : ''}`}
                                onClick={() => {
                                    setPanelMenu(menu);
                                    setVisitedMenus((items) => [...new Set([...items, menu])]);
                                }}
                            >
                                {menu}
                            </button>
                        ))}
                    </div>
                    <div className='panel-content'>
                        {content}
                    </div>
                </aside>
            </>
        );
    }

    return (
        user && (
        <div className='home'>
            <header className='home-header'>
                <div className='brand'>
                    <img src='/onboarding-workflow.svg' alt='Onboarding Workflow' />
                    <div>
                        <span>{isMarketplaceAdmin ? 'Amazon Admin ' : 'User Guide For Websites'}</span>
                        <strong>{isMarketplaceAdmin ? 'User Console' : 'Marketplace Onboarding'}</strong>
                    </div>
                </div>

                <div className='info'>
                    <span>{user.name}</span>
                    <strong className={`role-badge ${isMarketplaceAdmin ? 'admin' : 'user'}`}>
                        {accountTypeLabel}
                    </strong>
                    <button onClick={logout}>Logout</button>
                </div>
            </header>

            <div className='home-workspace'>
                <aside className='home-menus'>
                    <ul>
                        {sideMenus.map((menu) => {
                            const isLightIcon = menu.menu === 'Preferences' || menu.menu === 'Help Center';
                            return (
                                <li
                                    key={menu.menu}
                                    className={`${activeMenu === menu.menu ? 'active' : ''}${isLightIcon ? ' light-icon-menu' : ''}`}
                                    onClick={() => {
                                     setActiveMenu(menu.menu);

                                     setPanelMenu(null);

                                    setVisitedMenus((items) => [
                                     ...new Set([...items, menu.menu])
                                                               ]);
                              }}
                                >
                                    <img
                                        src={menu.icon}
                                        alt=''
                                        className={isLightIcon ? 'menu-icon light-logo' : 'menu-icon'}
                                    />
                                    <span>{menu.menu}</span>
                                </li>
                            );
                        })}
                    </ul>
                </aside>

                <main className='home-content'>
                    {notice && <div className='notice'>{notice}</div>}
                    {renderContent()}
                </main>
            </div>

            {renderPanel()}

            <footer className='home-footer'>
                {isMarketplaceAdmin ? 'copyright DEMO admin@ 454-704-722.' : 'copyright DEMO user@ 454-704-722.'}
            </footer>
            <ProgressBar isProgress={isProgress} />
        </div>
        )
    );
};

export default Home;

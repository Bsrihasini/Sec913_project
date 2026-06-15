import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './App.css';
import ProgressBar from './components/ProgressBar.jsx';
import { apibaseurl } from './lib.js';

function toSafeUser(data, fallback = {}) {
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
        profileBio: data?.profileBio ?? fallback.profileBio ?? ''
    };
}

function inferRoleFromLogin(loginId) {
    const normalizedLogin = loginId.trim().toLowerCase();
    return normalizedLogin === 'admin' || normalizedLogin === 'admin@gmail.com' ? 2 : 1;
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

const App = () => {
    const navigate = useNavigate();
    const firstInputRef = useRef(null);
    const [mode, setMode] = useState('signin');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    const [errors, setErrors] = useState({});
    const [userCount, setUserCount] = useState(null);
    const [signinData, setSigninData] = useState({
        loginId: '',
        password: ''
    });
    const [forgotData, setForgotData] = useState({
        loginId: '',
        newPassword: '',
        confirmPassword: ''
    });
    const [signupData, setSignupData] = useState({
        username: '',
        name: '',
        phone: '',
        email: '',
        password: '',
        confirmPassword: '',
        role: 1
    });

    useEffect(() => {
        const savedUser = localStorage.getItem('onboardingUser');

        if (savedUser) {
            navigate('/home', { replace: true });
        }
    }, [navigate]);

    useEffect(() => {
        async function loadUserCount() {
            try {
                const data = await request('/user/all');
                setUserCount(Array.isArray(data) ? data.length : 0);
            } catch {
                setUserCount(null);
            }
        }

        loadUserCount();
    }, []);

    useEffect(() => {
        firstInputRef.current?.focus();
        setErrors({});
        setMessage('');
    }, [mode]);

    async function request(path, options = {}) {
        const response = await fetch(`${apibaseurl}${path}`, {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        });

        const text = await response.text();
        let data = text;

        if (text) {
            try {
                data = JSON.parse(text);
            } catch {
                data = text;
            }
        }

        if (!response.ok) {
            throw new Error(data?.message ?? data ?? 'Request failed');
        }

        return data;
    }

    function handleSigninInput(event) {
        const { name, value } = event.target;
        setSigninData({ ...signinData, [name]: value });
    }

    function handleSignupInput(event) {
        const { name, value } = event.target;
        setSignupData({ ...signupData, [name]: name === 'role' ? Number(value) : value });
    }

    function handleForgotInput(event) {
        const { name, value } = event.target;
        setForgotData({ ...forgotData, [name]: value });
    }

    function validateSignin() {
        const nextErrors = {};

        if (signinData.loginId.trim() === '') {
            nextErrors.loginId = true;
        }

        if (signinData.password.trim() === '') {
            nextErrors.password = true;
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    }

    function validateSignup() {
        const nextErrors = {};

        if (signupData.username.trim() === '') {
            nextErrors.username = true;
        }

        if (signupData.name.trim() === '') {
            nextErrors.name = true;
        }

        if (signupData.phone.trim() === '') {
            nextErrors.phone = true;
        }

        if (signupData.email.trim() === '') {
            nextErrors.email = true;
        }

        if (signupData.password.trim() === '') {
            nextErrors.password = true;
        }

        if (signupData.confirmPassword !== signupData.password || signupData.confirmPassword.trim() === '') {
            nextErrors.confirmPassword = true;
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    }

    function validateForgotPassword() {
        const nextErrors = {};

        if (forgotData.loginId.trim() === '') {
            nextErrors.loginId = true;
        }

        if (forgotData.newPassword.trim() === '') {
            nextErrors.newPassword = true;
        }

        if (forgotData.confirmPassword !== forgotData.newPassword || forgotData.confirmPassword.trim() === '') {
            nextErrors.confirmPassword = true;
        }

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    }

    async function signin(event) {
        event.preventDefault();

        if (!validateSignin()) {
            setMessage('Enter email, username, or full name with password.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const data = await request('/user/signin', {
                method: 'POST',
                body: JSON.stringify({
                    email: signinData.loginId,
                    username: signinData.loginId,
                    password: signinData.password
                })
            });

            if (typeof data === 'string') {
                setMessage(data);
                return;
            }

            const user = applyAdminOverride(toSafeUser(data, {
                email: signinData.loginId.includes('@') ? signinData.loginId : '',
                username: signinData.loginId,
                name: signinData.loginId.split('@')[0],
                role: inferRoleFromLogin(signinData.loginId)
            }));

            localStorage.setItem('onboardingUser', JSON.stringify(user));
            navigate('/home', { replace: true });
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function signup(event) {
        event.preventDefault();

        if (!validateSignup()) {
            setMessage('Fill all details and confirm the password correctly.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const data = await request('/user/signup', {
                method: 'POST',
                body: JSON.stringify({
                    username: signupData.username,
                    name: signupData.name,
                    phone: signupData.phone,
                    email: signupData.email,
                    password: signupData.password,
                    role: signupData.role,
                    status: 1
                })
            });

            if (typeof data === 'string' && data.toLowerCase().includes('exists')) {
                setMessage(data);
                return;
            }

            setMode('signin');
            setSigninData({
                loginId: signupData.username,
                password: ''
            });
            setMessage(`${signupData.role === 2 ? 'Admin' : 'User'} account created and stored in database. Sign in to continue.`);
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    async function forgotPassword(event) {
        event.preventDefault();

        if (!validateForgotPassword()) {
            setMessage('Enter your email or username and confirm the new password correctly.');
            return;
        }

        setLoading(true);
        setMessage('');

        try {
            const data = await request('/user/forgot-password', {
                method: 'PUT',
                body: JSON.stringify({
                    email: forgotData.loginId,
                    username: forgotData.loginId,
                    password: forgotData.newPassword
                })
            });

            if (typeof data === 'string' && !data.toLowerCase().includes('updated')) {
                setMessage(data);
                return;
            }

            setSigninData({
                loginId: forgotData.loginId,
                password: ''
            });
            setForgotData({
                loginId: '',
                newPassword: '',
                confirmPassword: ''
            });
            setMode('signin');
            setMessage('Password updated. Sign in with your new password.');
        } catch (error) {
            setMessage(error.message);
        } finally {
            setLoading(false);
        }
    }

    function getHeaderText() {
        if (mode === 'forgot') {
            return {
                eyebrow: 'Account recovery',
                title: 'Forgot password'
            };
        }

        return {
            eyebrow: mode === 'signin' ? 'Welcome back' : 'Create account',
            title: mode === 'signin' ? 'Sign in' : 'Register profile'
        };
    }

    const headerText = getHeaderText();

    return (
        <div className='auth-shell'>
            <main className='auth-layout'>
                <section className='auth-hero'>
                    <p className='eyebrow'>Guided app learning</p>
                    <h1>User Onboarding Guide</h1>
                    <p className='hero-copy'>
                        Practice shopping, grocery delivery, and ride booking with simple steps, instant help, and admin-visible progress.
                    </p>
                    <div className='user-count-card'>
                        <span>Marketplace users</span>
                        <strong>{userCount === null ? '...' : userCount}</strong>
                    </div>
                    <div className='auth-feature-row'>
                        <span>Amazon demo</span>
                        <span>Blinkit demo</span>
                        <span>Ola rides</span>
                    </div>
                    <a className='about-scroll-link' href='#about-onboarding'>
                        Scroll to About
                    </a>
                </section>

                <section className='auth-card'>
                    <div className='auth-card-header'>
                        <div>
                            <p className='eyebrow'>{headerText.eyebrow}</p>
                            <h2>{headerText.title}</h2>
                        </div>

                        <div className='mode-switch'>
                            <button className={mode === 'signin' ? 'active' : ''} onClick={() => setMode('signin')}>
                                Login
                            </button>
                            <button className={mode === 'signup' ? 'active' : ''} onClick={() => setMode('signup')}>
                                Signup
                            </button>
                        </div>
                    </div>

                    {message && <div className='auth-notice'>{message}</div>}

                    {mode === 'signin' ? (
                        <form className='auth-form' onSubmit={signin}>
                            <label>Email, username, or full name</label>
                            <input
                                ref={firstInputRef}
                                className={errors.loginId ? 'error' : ''}
                                name='loginId'
                                placeholder='admin@gmail.com, admin, or full name'
                                value={signinData.loginId}
                                onChange={handleSigninInput}
                            />

                            <label>Password</label>
                            <input
                                className={errors.password ? 'error' : ''}
                                name='password'
                                type='password'
                                placeholder='admin123'
                                value={signinData.password}
                                onChange={handleSigninInput}
                            />

                            <div className='form-link-row'>
                                <button type='button' className='text-link' onClick={() => setMode('forgot')}>
                                    Forgot password?
                                </button>
                            </div>

                            <button className='auth-primary' disabled={loading}>
                                {loading ? 'Checking database...' : 'Lets Begin!!'}
                            </button>
                        </form>
                    ) : mode === 'forgot' ? (
                        <form className='auth-form' onSubmit={forgotPassword}>
                            <label>Email or username</label>
                            <input
                                ref={firstInputRef}
                                className={errors.loginId ? 'error' : ''}
                                name='loginId'
                                placeholder='Enter registered email or username'
                                value={forgotData.loginId}
                                onChange={handleForgotInput}
                            />

                            <label>New password</label>
                            <input
                                className={errors.newPassword ? 'error' : ''}
                                name='newPassword'
                                type='password'
                                placeholder='Create new password'
                                value={forgotData.newPassword}
                                onChange={handleForgotInput}
                            />

                            <label>Confirm new password</label>
                            <input
                                className={errors.confirmPassword ? 'error' : ''}
                                name='confirmPassword'
                                type='password'
                                placeholder='Retype new password'
                                value={forgotData.confirmPassword}
                                onChange={handleForgotInput}
                            />

                            <button className='auth-primary' disabled={loading}>
                                {loading ? 'Updating password...' : 'Reset password'}
                            </button>

                            <button type='button' className='auth-secondary' onClick={() => setMode('signin')}>
                                Back to login
                            </button>
                        </form>
                    ) : (
                        <form className='auth-form' onSubmit={signup}>
                            <label>Profile type</label>
                            <div className='role-choice' role='group' aria-label='Profile type'>
                                <label className={signupData.role === 1 ? 'active' : ''}>
                                    <input
                                        type='radio'
                                        name='role'
                                        value={1}
                                        checked={signupData.role === 1}
                                        onChange={handleSignupInput}
                                    />
                                    User profile
                                </label>
                                <label className={signupData.role === 2 ? 'active' : ''}>
                                    <input
                                        type='radio'
                                        name='role'
                                        value={2}
                                        checked={signupData.role === 2}
                                        onChange={handleSignupInput}
                                    />
                                    Admin profile
                                </label>
                            </div>

                            <label>Username</label>
                            <input
                                ref={firstInputRef}
                                className={errors.username ? 'error' : ''}
                                name='username'
                                placeholder='Choose username'
                                value={signupData.username}
                                onChange={handleSignupInput}
                            />

                            <label>Full name</label>
                            <input
                                className={errors.name ? 'error' : ''}
                                name='name'
                                placeholder='Full name'
                                value={signupData.name}
                                onChange={handleSignupInput}
                            />

                            <label>Phone</label>
                            <input
                                className={errors.phone ? 'error' : ''}
                                name='phone'
                                placeholder='Phone number'
                                value={signupData.phone}
                                onChange={handleSignupInput}
                            />

                            <label>Email</label>
                            <input
                                className={errors.email ? 'error' : ''}
                                name='email'
                                type='email'
                                placeholder='user@example.com'
                                value={signupData.email}
                                onChange={handleSignupInput}
                            />

                            <label>Password</label>
                            <input
                                className={errors.password ? 'error' : ''}
                                name='password'
                                type='password'
                                placeholder='Create password'
                                value={signupData.password}
                                onChange={handleSignupInput}
                            />

                            <label>Confirm password</label>
                            <input
                                className={errors.confirmPassword ? 'error' : ''}
                                name='confirmPassword'
                                type='password'
                                placeholder='Retype password'
                                value={signupData.confirmPassword}
                                onChange={handleSignupInput}
                            />

                            <button className='auth-primary' disabled={loading}>
                                {loading ? 'Saving user...' : 'Create account'}
                            </button>
                            
                        </form>
                    )}
                </section>
            </main>

            <section className='about-section' id='about-onboarding' aria-labelledby='about-onboarding-title'>
                <div className='about-inner'>
                    <div className='about-copy'>
                        <p className='eyebrow'>About this guide</p>
                        <h2 id='about-onboarding-title'>What is user onboarding?</h2>
                        <p>
                            User onboarding is a step-by-step guide that helps new users understand how to use an app from the first screen to the final action. This project is mainly for people who do not know how to use apps such as online shopping, grocery delivery, or ride booking platforms.
                        </p>
                        <p>
                            The guide includes demo flows for Amazon, Blinkit, and Ola. Users can practice signing in, choosing items or rides, placing demo orders, checking progress, and asking questions without fear of making a mistake.
                        </p>
                    </div>

                    <div className='about-demo-grid' aria-label='Demo apps included'>
                        <article>
                            <img src='/a-logo.svg' alt='' />
                            <div>
                                <h3>Amazon demo app</h3>
                                <p>Practice browsing products, adding items, and placing a sample order.</p>
                            </div>
                        </article>
                        <article>
                            <img src='/blinkit-logo.svg' alt='' />
                            <div>
                                <h3>Blinkit demo app</h3>
                                <p>Learn the instant grocery flow with basket, checkout, and delivery status.</p>
                            </div>
                        </article>
                        <article>
                            <img src='/ola-logo.svg' alt='' />
                            <div>
                                <h3>Ola demo app</h3>
                                <p>Follow pickup, drop location, fare, and ride booking steps in a safe demo.</p>
                            </div>
                        </article>
                    </div>

                    <div className='about-support-grid'>
                        <article>
                            <span>Step by step</span>
                            <p>The app guides users through each task in order, so beginners can learn without confusion.</p>
                        </article>
                        <article>
                            <span>Help desk</span>
                            <p>For any query, the Help Center provides instant replies with clear instructions.</p>
                        </article>
                        <article>
                            <span>Admin access</span>
                            <p>Admins can access user data, review user details, and manage onboarding progress.</p>
                        </article>
                    </div>
                </div>
            </section>

            <footer className='home-footer'>copyright userguide@ 454-704-722.</footer>
            <ProgressBar isProgress={loading} />
        </div>
    );
};

export default App;

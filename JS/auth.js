"use strict";

const AUTH_CONFIG = {

    storageKey: "contribution_users",

    sessionKey: "contribution_session",

    rememberKey: "contribution_remembered_email",

    minPasswordLength: 8,

    maxPasswordLength: 100

};

const AUTH_DOM = {


    loginForm:
        document.getElementById("loginForm"),

    loginEmail:
        document.getElementById("loginEmail"),

    loginPassword:
        document.getElementById("loginPassword"),

    loginPasswordToggle:
        document.getElementById(
            "loginPasswordToggle"
        ),

    rememberMe:
        document.getElementById("rememberMe"),

    loginButton:
        document.getElementById("loginButton"),

    loginAlert:
        document.getElementById("loginAlert"),

    loginAlertMessage:
        document.getElementById(
            "loginAlertMessage"
        ),

    loginEmailError:
        document.getElementById(
            "loginEmailError"
        ),

    loginPasswordError:
        document.getElementById(
            "loginPasswordError"
        ),

    registerForm:
        document.getElementById(
            "registerForm"
        ),

    firstName:
        document.getElementById(
            "firstName"
        ),

    lastName:
        document.getElementById(
            "lastName"
        ),

    registerEmail:
        document.getElementById(
            "registerEmail"
        ),

    phone:
        document.getElementById(
            "phone"
        ),

    registerPassword:
        document.getElementById(
            "registerPassword"
        ),

    confirmPassword:
        document.getElementById(
            "confirmPassword"
        ),

    acceptTerms:
        document.getElementById(
            "acceptTerms"
        ),

    registerButton:
        document.getElementById(
            "registerButton"
        ),

    registerAlert:
        document.getElementById(
            "registerAlert"
        ),

    registerAlertMessage:
        document.getElementById(
            "registerAlertMessage"
        ),

    firstNameError:
        document.getElementById(
            "firstNameError"
        ),

    lastNameError:
        document.getElementById(
            "lastNameError"
        ),

    registerEmailError:
        document.getElementById(
            "registerEmailError"
        ),

    phoneError:
        document.getElementById(
            "phoneError"
        ),

    registerPasswordError:
        document.getElementById(
            "registerPasswordError"
        ),

    confirmPasswordError:
        document.getElementById(
            "confirmPasswordError"
        ),

    termsError:
        document.getElementById(
            "termsError"
        ),

    registerPasswordToggle:
        document.getElementById(
            "registerPasswordToggle"
        ),

    confirmPasswordToggle:
        document.getElementById(
            "confirmPasswordToggle"
        ),

    passwordStrength:
        document.getElementById(
            "passwordStrength"
        ),

    strengthProgress:
        document.getElementById(
            "strengthProgress"
        ),

    strengthText:
        document.getElementById(
            "strengthText"
        ),

    loginYear:
        document.getElementById(
            "loginYear"
        ),

    registerYear:
        document.getElementById(
            "registerYear"
        )

};

const AuthStorage = {

    getUsers() {

        try {

            const data =
                localStorage.getItem(
                    AUTH_CONFIG.storageKey
                );

            if (!data) {
                return [];
            }

            const users =
                JSON.parse(data);

            return Array.isArray(users)
                ? users
                : [];

        } catch (error) {

            console.error(
                "Unable to read users.",
                error
            );

            return [];
        }
    },


    saveUsers(users) {

        try {

            if (!Array.isArray(users)) {

                throw new Error(
                    "Users must be an array."
                );

            }

            localStorage.setItem(
                AUTH_CONFIG.storageKey,
                JSON.stringify(users)
            );

            return true;

        } catch (error) {

            console.error(
                "Unable to save users.",
                error
            );

            return false;
        }
    },


    getSession() {

        try {

            const session =
                localStorage.getItem(
                    AUTH_CONFIG.sessionKey
                );

            return session
                ? JSON.parse(session)
                : null;

        } catch (error) {

            console.error(
                "Unable to read session.",
                error
            );

            return null;
        }
    },


    saveSession(session) {

        try {

            sessionStorage.setItem(
                AUTH_CONFIG.sessionKey,
                JSON.stringify(session)
            );

            return true;

        } catch (error) {

            console.error(
                "Unable to save session.",
                error
            );

            return false;
        }
    },


    saveRememberedEmail(email) {

        localStorage.setItem(
            AUTH_CONFIG.rememberKey,
            email
        );
    },


    getRememberedEmail() {

        return localStorage.getItem(
            AUTH_CONFIG.rememberKey
        );
    },


    clearRememberedEmail() {

        localStorage.removeItem(
            AUTH_CONFIG.rememberKey
        );
    }

};

const UserRepository = {

    getAll() {

        return AuthStorage.getUsers();
    },


    findByEmail(email) {

        const normalizedEmail =
            email.trim().toLowerCase();

        return this.getAll().find(
            user =>
                user.email === normalizedEmail
        );
    },


    findById(id) {

        return this.getAll().find(
            user =>
                user.id === id
        );
    },


    emailExists(email) {

        return Boolean(
            this.findByEmail(email)
        );
    },


    create(user) {

        const users =
            this.getAll();

        users.push(user);

        return AuthStorage.saveUsers(
            users
        );
    }

};

const AuthSession = {

    create(user, rememberMe = false) {


        const session = {

            id: user.id,
            userId: user.id,

            firstName: user.firstName,

            lastName: user.lastName,

            fullName: user.fullName,

            email: user.email,

            role: user.role,

            loggedInAt:
                new Date().toISOString()

        };


        if (rememberMe) {


            localStorage.setItem(
                AUTH_CONFIG.sessionKey,
                JSON.stringify(session)
            );

        } else {

            sessionStorage.setItem(
                AUTH_CONFIG.sessionKey,
                JSON.stringify(session)
            );
        }


        return session;
    },


    get() {

        try {

            const sessionData =
                sessionStorage.getItem(
                    AUTH_CONFIG.sessionKey
                ) ||
                localStorage.getItem(
                    AUTH_CONFIG.sessionKey
                );

            return sessionData
                ? JSON.parse(sessionData)
                : null;

        } catch (error) {

            console.error(
                "Unable to retrieve session.",
                error
            );

            return null;
        }
    },


    clear() {

        sessionStorage.removeItem(
            AUTH_CONFIG.sessionKey
        );

        localStorage.removeItem(
            AUTH_CONFIG.sessionKey
        );
    }

};

const CryptoService = {

    async hashPassword(password) {

        const encoder =
            new TextEncoder();

        const data =
            encoder.encode(password);

        const hashBuffer =
            await crypto.subtle.digest(
                "SHA-256",
                data
            );

        const hashArray =
            Array.from(
                new Uint8Array(hashBuffer)
            );

        return hashArray
            .map(
                byte =>
                    byte
                        .toString(16)
                        .padStart(2, "0")
            )
            .join("");
    }

};

const Validator = {

    email(email) {

        const value =
            email.trim().toLowerCase();

        const pattern =
            /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

        return pattern.test(value);
    },

    name(name) {

        const value =
            name.trim();


        const pattern =
            /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/;

        return pattern.test(value);
    },

    phone(phone) {


        const cleaned =
            phone
                .trim()
                .replace(/[\s()-]/g, "");

        const pattern =
            /^\+?[0-9]{9,15}$/;

        return pattern.test(cleaned);
    },

    password(password) {

        return (
            typeof password === "string" &&
            password.length >=
                AUTH_CONFIG.minPasswordLength &&
            password.length <=
                AUTH_CONFIG.maxPasswordLength
        );
    },

    passwordStrength(password) {

        if (!password) {
            return {
                score: 0,
                label: "Password strength"
            };
        }


        let score = 0;


        if (password.length >= 8) {
            score++;
        }

        if (password.length >= 12) {
            score++;
        }

        if (/[a-z]/.test(password)) {
            score++;
        }

        if (/[A-Z]/.test(password)) {
            score++;
        }

        if (/[0-9]/.test(password)) {
            score++;
        }

        if (/[^A-Za-z0-9]/.test(password)) {
            score++;
        }


        if (score <= 2) {

            return {
                score,
                label: "Weak"
            };

        }


        if (score <= 4) {

            return {
                score,
                label: "Moderate"
            };

        }


        return {

            score,

            label: "Strong"

        };
    }

};

const FormUI = {


    showAlert(element, message) {

        if (!element) {
            return;
        }

        const messageElement =
            element.querySelector(
                "span"
            );

        if (messageElement) {

            messageElement.textContent =
                message;

        }

        element.hidden = false;
    },


    hideAlert(element) {

        if (!element) {
            return;
        }

        element.hidden = true;
    },


    setError(input, errorElement, message) {

        if (!input) {
            return false;
        }


        const wrapper =
            input.closest(
                ".input-wrapper"
            );


        if (message) {

            wrapper?.classList.add(
                "has-error"
            );

            if (errorElement) {

                errorElement.textContent =
                    message;
            }

            return false;

        }


        wrapper?.classList.remove(
            "has-error"
        );


        if (errorElement) {

            errorElement.textContent =
                "";
        }


        return true;
    },


    clearFormErrors(form) {

        if (!form) {
            return;
        }

        form
            .querySelectorAll(
                ".input-wrapper.has-error"
            )
            .forEach(
                wrapper =>
                    wrapper.classList.remove(
                        "has-error"
                    )
            );


        form
            .querySelectorAll(
                ".field-error"
            )
            .forEach(
                element =>
                    element.textContent = ""
            );
    },


    setButtonLoading(
        button,
        loading,
        normalText,
        loadingText
    ) {

        if (!button) {
            return;
        }


        const normal =
            button.querySelector(
                ".button-content"
            );

        const loader =
            button.querySelector(
                ".button-loader"
            );


        button.disabled =
            loading;


        if (normal) {

            normal.hidden =
                loading;

        }


        if (loader) {

            loader.hidden =
                !loading;

            const text =
                loader.querySelector(
                    "span"
                );

            if (text) {

                text.textContent =
                    loadingText;

            }
        }
    },


    setSuccessMessage(
        element,
        message
    ) {

        if (!element) {
            return;
        }


        element.classList.remove(
            "form-alert-error"
        );

        element.classList.add(
            "form-alert-success"
        );


        const messageElement =
            element.querySelector(
                "span"
            );


        if (messageElement) {

            messageElement.textContent =
                message;

        }


        element.hidden = false;
    }

};

function setupPasswordToggle(
    button,
    input
) {

    if (!button || !input) {
        return;
    }


    button.addEventListener(
        "click",
        () => {

            const showingPassword =
                input.type === "text";


            input.type =
                showingPassword
                    ? "password"
                    : "text";


            const icon =
                button.querySelector(
                    "i"
                );


            if (icon) {

                icon.classList.toggle(
                    "fa-eye",
                    showingPassword
                );

                icon.classList.toggle(
                    "fa-eye-slash",
                    !showingPassword
                );

            }


            button.setAttribute(
                "aria-label",
                showingPassword
                    ? "Show password"
                    : "Hide password"
            );

        }
    );
}

function updatePasswordStrength() {

    const password =
        AUTH_DOM.registerPassword?.value ||
        "";


    const result =
        Validator.passwordStrength(
            password
        );


    if (
        !AUTH_DOM.strengthProgress ||
        !AUTH_DOM.strengthText
    ) {
        return;
    }


    const percentage =
        Math.min(
            (result.score / 6) * 100,
            100
        );


    AUTH_DOM.strengthProgress.style.width =
        `${percentage}%`;


    AUTH_DOM.strengthText.textContent =
        result.label;


    if (!password) {

        AUTH_DOM.strengthProgress.style.width =
            "0%";

        return;
    }


    if (result.label === "Weak") {

        AUTH_DOM.strengthText.style.color =
            "#dc3545";

    } else if (
        result.label === "Moderate"
    ) {

        AUTH_DOM.strengthText.style.color =
            "#c77a00";

    } else {

        AUTH_DOM.strengthText.style.color =
            "#16835d";

    }
}

function validateRegistration() {

    FormUI.clearFormErrors(
        AUTH_DOM.registerForm
    );

    FormUI.hideAlert(
        AUTH_DOM.registerAlert
    );


    let valid = true;


    const firstName =
        AUTH_DOM.firstName.value.trim();


    const lastName =
        AUTH_DOM.lastName.value.trim();


    const email =
        AUTH_DOM.registerEmail.value
            .trim()
            .toLowerCase();


    const phone =
        AUTH_DOM.phone.value.trim();


    const password =
        AUTH_DOM.registerPassword.value;


    const confirmPassword =
        AUTH_DOM.confirmPassword.value;

    if (!Validator.name(firstName)) {

        FormUI.setError(
            AUTH_DOM.firstName,
            AUTH_DOM.firstNameError,
            "Enter a valid first name."
        );

        valid = false;
    }

    if (!Validator.name(lastName)) {

        FormUI.setError(
            AUTH_DOM.lastName,
            AUTH_DOM.lastNameError,
            "Enter a valid last name."
        );

        valid = false;
    }

    if (!Validator.email(email)) {

        FormUI.setError(
            AUTH_DOM.registerEmail,
            AUTH_DOM.registerEmailError,
            "Enter a valid email address."
        );

        valid = false;

    } else if (
        UserRepository.emailExists(
            email
        )
    ) {

        FormUI.setError(
            AUTH_DOM.registerEmail,
            AUTH_DOM.registerEmailError,
            "An account with this email already exists."
        );

        valid = false;
    }

    if (!Validator.phone(phone)) {

        FormUI.setError(
            AUTH_DOM.phone,
            AUTH_DOM.phoneError,
            "Enter a valid phone number."
        );

        valid = false;
    }

    if (
        !Validator.password(
            password
        )
    ) {

        FormUI.setError(
            AUTH_DOM.registerPassword,
            AUTH_DOM.registerPasswordError,
            `Password must contain at least ${
                AUTH_CONFIG.minPasswordLength
            } characters.`
        );

        valid = false;
    }

    if (
        password !== confirmPassword
    ) {

        FormUI.setError(
            AUTH_DOM.confirmPassword,
            AUTH_DOM.confirmPasswordError,
            "Passwords do not match."
        );

        valid = false;
    }

    if (
        !AUTH_DOM.acceptTerms.checked
    ) {

        AUTH_DOM.termsError.textContent =
            "You must accept the Terms and Privacy Policy.";

        valid = false;
    }


    return {

        valid,

        data: {

            firstName,

            lastName,

            email,

            phone,

            password

        }

    };
}

function validateLogin() {

    FormUI.clearFormErrors(
        AUTH_DOM.loginForm
    );

    FormUI.hideAlert(
        AUTH_DOM.loginAlert
    );


    let valid = true;


    const email =
        AUTH_DOM.loginEmail.value
            .trim()
            .toLowerCase();


    const password =
        AUTH_DOM.loginPassword.value;


    if (!Validator.email(email)) {

        FormUI.setError(
            AUTH_DOM.loginEmail,
            AUTH_DOM.loginEmailError,
            "Enter a valid email address."
        );

        valid = false;
    }


    if (!password) {

        FormUI.setError(
            AUTH_DOM.loginPassword,
            AUTH_DOM.loginPasswordError,
            "Enter your password."
        );

        valid = false;
    }


    return {

        valid,

        data: {

            email,

            password

        }

    };
}

async function registerUser(data) {

    const passwordHash =
        await CryptoService.hashPassword(
            data.password
        );


    const now =
        new Date().toISOString();


    const user = {

        id:
            `USR-${Date.now()}`,

        firstName:
            data.firstName,

        lastName:
            data.lastName,

        fullName:
            `${data.firstName} ${data.lastName}`,

        email:
            data.email,

        phone:
            data.phone,

        passwordHash,

        role:
            "Member",

        status:
            "active",

        emailVerified:
            false,

        phoneVerified:
            false,

        createdAt:
            now,

        updatedAt:
            now,

        lastLogin:
            null

    };


    const created =
        UserRepository.create(
            user
        );


    if (!created) {

        throw new Error(
            "Unable to create the account."
        );
    }


    return user;
}

async function authenticateUser(
    email,
    password
) {

    const user =
        UserRepository.findByEmail(
            email
        );

    if (!user) {

        throw new Error(
            "Invalid email or password."
        );
    }


    if (
        user.status !== "active"
    ) {

        throw new Error(
            "This account is currently unavailable."
        );
    }


    const passwordHash =
        await CryptoService.hashPassword(
            password
        );


    if (
        passwordHash !==
        user.passwordHash
    ) {

        throw new Error(
            "Invalid email or password."
        );
    }


    return user;
}

async function handleRegistration(
    event
) {

    event.preventDefault();


    const validation =
        validateRegistration();


    if (!validation.valid) {

        return;
    }


    FormUI.setButtonLoading(
        AUTH_DOM.registerButton,
        true,
        "Create Account",
        "Creating account..."
    );


    try {


        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    500
                )
        );


        const user =
            await registerUser(
                validation.data
            );

        AuthSession.create(
            user,
            false
        );


        FormUI.setSuccessMessage(
            AUTH_DOM.registerAlert,
            "Account created successfully. Redirecting..."
        );


        setTimeout(
            () => {

                window.location.href =
                    "dashboard.html";

            },
            900
        );


    } catch (error) {

        console.error(
            "Registration error:",
            error
        );


        FormUI.showAlert(
            AUTH_DOM.registerAlert,
            error.message ||
            "Unable to create your account."
        );


    } finally {

        FormUI.setButtonLoading(
            AUTH_DOM.registerButton,
            false,
            "Create Account",
            "Creating account..."
        );

    }
}

async function handleLogin(
    event
) {

    event.preventDefault();


    const validation =
        validateLogin();


    if (!validation.valid) {

        return;
    }


    FormUI.setButtonLoading(
        AUTH_DOM.loginButton,
        true,
        "Sign In",
        "Signing in..."
    );


    try {

        await new Promise(
            resolve =>
                setTimeout(
                    resolve,
                    500
                )
        );


        const user =
            await authenticateUser(
                validation.data.email,
                validation.data.password
            );

        const users =
            UserRepository.getAll();


        const storedUser =
            users.find(
                item =>
                    item.id === user.id
            );


        if (storedUser) {

            storedUser.lastLogin =
                new Date().toISOString();

            storedUser.updatedAt =
                new Date().toISOString();

            AuthStorage.saveUsers(
                users
            );
        }


        const rememberMe =
            AUTH_DOM.rememberMe?.checked ||
            false;


        if (rememberMe) {

            AuthStorage.saveRememberedEmail(
                user.email
            );

        } else {

            AuthStorage.clearRememberedEmail();

        }


        AuthSession.create(
            user,
            rememberMe
        );


        FormUI.setSuccessMessage(
            AUTH_DOM.loginAlert,
            "Login successful. Redirecting..."
        );


        setTimeout(
            () => {

                window.location.href =
                    "dashboard.html";

            },
            700
        );


    } catch (error) {

        console.error(
            "Login error:",
            error
        );


        FormUI.showAlert(
            AUTH_DOM.loginAlert,
            error.message ||
            "Unable to sign in."
        );


    } finally {

        FormUI.setButtonLoading(
            AUTH_DOM.loginButton,
            false,
            "Sign In",
            "Signing in..."
        );

    }
}

function loadRememberedEmail() {

    if (
        !AUTH_DOM.loginEmail ||
        !AUTH_DOM.rememberMe
    ) {
        return;
    }


    const email =
        AuthStorage.getRememberedEmail();


    if (!email) {
        return;
    }


    AUTH_DOM.loginEmail.value =
        email;


    AUTH_DOM.rememberMe.checked =
        true;
}

function setupLiveValidation() {

    AUTH_DOM.loginEmail?.addEventListener(
        "blur",
        () => {

            const email =
                AUTH_DOM.loginEmail.value
                    .trim()
                    .toLowerCase();


            if (!email) {

                FormUI.setError(
                    AUTH_DOM.loginEmail,
                    AUTH_DOM.loginEmailError,
                    "Email address is required."
                );

                return;
            }


            if (!Validator.email(email)) {

                FormUI.setError(
                    AUTH_DOM.loginEmail,
                    AUTH_DOM.loginEmailError,
                    "Enter a valid email address."
                );

                return;
            }


            FormUI.setError(
                AUTH_DOM.loginEmail,
                AUTH_DOM.loginEmailError,
                ""
            );

        }
    );

    AUTH_DOM.registerEmail?.addEventListener(
        "blur",
        () => {

            const email =
                AUTH_DOM.registerEmail.value
                    .trim()
                    .toLowerCase();


            if (!Validator.email(email)) {

                FormUI.setError(
                    AUTH_DOM.registerEmail,
                    AUTH_DOM.registerEmailError,
                    "Enter a valid email address."
                );

                return;
            }


            if (
                UserRepository.emailExists(
                    email
                )
            ) {

                FormUI.setError(
                    AUTH_DOM.registerEmail,
                    AUTH_DOM.registerEmailError,
                    "An account with this email already exists."
                );

                return;
            }


            FormUI.setError(
                AUTH_DOM.registerEmail,
                AUTH_DOM.registerEmailError,
                ""
            );

        }
    );

    AUTH_DOM.phone?.addEventListener(
        "blur",
        () => {

            const phone =
                AUTH_DOM.phone.value.trim();


            if (!Validator.phone(phone)) {

                FormUI.setError(
                    AUTH_DOM.phone,
                    AUTH_DOM.phoneError,
                    "Enter a valid phone number."
                );

                return;
            }


            FormUI.setError(
                AUTH_DOM.phone,
                AUTH_DOM.phoneError,
                ""
            );

        }
    );

    AUTH_DOM.registerPassword?.addEventListener(
        "input",
        updatePasswordStrength
    );


    AUTH_DOM.registerPassword?.addEventListener(
        "blur",
        () => {

            if (
                !Validator.password(
                    AUTH_DOM.registerPassword.value
                )
            ) {

                FormUI.setError(
                    AUTH_DOM.registerPassword,
                    AUTH_DOM.registerPasswordError,
                    `Password must contain at least ${
                        AUTH_CONFIG.minPasswordLength
                    } characters.`
                );

            } else {

                FormUI.setError(
                    AUTH_DOM.registerPassword,
                    AUTH_DOM.registerPasswordError,
                    ""
                );
            }

        }
    );

    AUTH_DOM.confirmPassword?.addEventListener(
        "blur",
        () => {

            if (
                AUTH_DOM.confirmPassword.value !==
                AUTH_DOM.registerPassword.value
            ) {

                FormUI.setError(
                    AUTH_DOM.confirmPassword,
                    AUTH_DOM.confirmPasswordError,
                    "Passwords do not match."
                );

            } else {

                FormUI.setError(
                    AUTH_DOM.confirmPassword,
                    AUTH_DOM.confirmPasswordError,
                    ""
                );

            }

        }
    );

}

function preventDoubleSubmission() {

    let registrationSubmitting = false;

    let loginSubmitting = false;


    AUTH_DOM.registerForm?.addEventListener(
        "submit",
        async event => {

            if (registrationSubmitting) {

                event.preventDefault();

                return;
            }


            registrationSubmitting = true;


            try {

                await handleRegistration(
                    event
                );

            } finally {


                registrationSubmitting =
                    false;

            }

        }
    );


    AUTH_DOM.loginForm?.addEventListener(
        "submit",
        async event => {

            if (loginSubmitting) {

                event.preventDefault();

                return;
            }


            loginSubmitting = true;


            try {

                await handleLogin(
                    event
                );

            } finally {

                loginSubmitting =
                    false;

            }

        }
    );

}

function redirectAuthenticatedUser() {

    const session =
        AuthSession.get();


    if (!session) {
        return;
    }


    const currentPage =
        window.location.pathname
            .split("/")
            .pop();


    if (
        currentPage === "login.html" ||
        currentPage === "register.html"
    ) {


        window.location.href =
            "dashboard.html";
    }
}

function updateAuthYear() {

    const year =
        new Date().getFullYear();


    if (AUTH_DOM.loginYear) {

        AUTH_DOM.loginYear.textContent =
            year;

    }


    if (AUTH_DOM.registerYear) {

        AUTH_DOM.registerYear.textContent =
            year;

    }

}

function initializeLogin() {

    if (!AUTH_DOM.loginForm) {
        return;
    }


    setupPasswordToggle(
        AUTH_DOM.loginPasswordToggle,
        AUTH_DOM.loginPassword
    );


    loadRememberedEmail();


    setupLiveValidation();

}

function initializeRegistration() {

    if (!AUTH_DOM.registerForm) {
        return;
    }


    setupPasswordToggle(
        AUTH_DOM.registerPasswordToggle,
        AUTH_DOM.registerPassword
    );


    setupPasswordToggle(
        AUTH_DOM.confirmPasswordToggle,
        AUTH_DOM.confirmPassword
    );


    setupLiveValidation();

}

function initializeAuth() {

    console.log(
        "ContriEase authentication initializing..."
    );


    updateAuthYear();


    initializeLogin();


    initializeRegistration();


    preventDoubleSubmission();

    console.log(
        "Authentication initialized successfully."
    );

}

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeAuth
    );

} else {

    initializeAuth();

}


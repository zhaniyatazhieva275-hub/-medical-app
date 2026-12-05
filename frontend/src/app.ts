const root = document.getElementById("app");
let splashTimer: number | undefined;

function renderSplashScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="splash" aria-label="medical-app opening screen">
            <div class="brand">
                <img
                    class="logo"
                    src="/assets/logo.png"
                    alt="Medical cross logo"
                >
                <h1>medical-app</h1>
                <p>Dermatology Center</p>
            </div>
            <button class="splash-skip" type="button" id="continue-button">
                Continue
            </button>
        </main>
    `;

    document.getElementById("continue-button")?.addEventListener(
        "click",
        openWelcomeScreen
    );

    splashTimer = window.setTimeout(openWelcomeScreen, 1800);
}

function openWelcomeScreen(): void {
    window.clearTimeout(splashTimer);
    window.location.hash = "welcome";
    renderWelcomeScreen();
}

function renderWelcomeScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="welcome" aria-labelledby="welcome-title">
            <div class="welcome-brand brand">
                <img
                    class="logo"
                    src="/assets/logo.png"
                    alt="Medical cross logo"
                >
                <h1 id="welcome-title">medical-app</h1>
                <p>Dermatology Center</p>
            </div>

            <section class="welcome-actions" aria-label="Get started">
                <p class="welcome-description">
                    Find dermatology specialists and plan your next appointment
                    in our educational demo.
                </p>
                <button class="primary-button" id="login-button" type="button">
                    Log In
                </button>
                <button class="secondary-button" id="register-button" type="button">
                    Sign Up
                </button>
                <p class="stage-message" id="stage-message" role="status" aria-live="polite"></p>
            </section>
        </main>
    `;

    document.getElementById("login-button")?.addEventListener("click", () => {
        window.location.hash = "login";
    });

    document.getElementById("register-button")?.addEventListener("click", () => {
        showStageMessage("The Sign Up page will be added in stage 4.");
    });
}

function showStageMessage(message: string): void {
    const messageElement = document.getElementById("stage-message");

    if (messageElement) {
        messageElement.textContent = message;
    }
}

function renderLoginScreen(): void {
    if (!root) {
        return;
    }

    root.innerHTML = `
        <main class="auth-screen" aria-labelledby="login-title">
            <header class="auth-header">
                <a class="back-link" href="#welcome" aria-label="Go back">‹</a>
                <h1 id="login-title">Log In</h1>
            </header>

            <section class="auth-intro">
                <h2>Welcome</h2>
                <p>Sign in to manage your appointments and favorite doctors.</p>
                <p class="demo-notice">Demo form only. Use fictional information.</p>
            </section>

            <form class="auth-form" id="login-form">
                <label for="login-identifier">Email or Mobile Number</label>
                <input id="login-identifier" type="text" autocomplete="off"
                    placeholder="example@example.com" required>

                <label for="login-password">Password</label>
                <div class="password-field">
                    <input id="login-password" type="password" autocomplete="off"
                        placeholder="Enter demo password" minlength="8" required>
                    <button id="toggle-password" type="button"
                        aria-controls="login-password" aria-pressed="false">Show</button>
                </div>

                <button class="text-button forgot-password" id="forgot-password"
                    type="button">Forgot Password?</button>
                <button class="primary-button" type="submit">Log In</button>
                <p class="stage-message" id="stage-message" role="status"></p>
            </form>

            <p class="auth-footer">
                Don't have an account?
                <button class="text-button" id="register-link" type="button">Sign Up</button>
            </p>
        </main>
    `;

    const password = document.getElementById("login-password") as HTMLInputElement;
    const toggle = document.getElementById("toggle-password") as HTMLButtonElement;

    toggle.addEventListener("click", () => {
        const visible = password.type === "password";
        password.type = visible ? "text" : "password";
        toggle.textContent = visible ? "Hide" : "Show";
        toggle.setAttribute("aria-pressed", String(visible));
    });

    document.getElementById("login-form")?.addEventListener("submit", (event) => {
        event.preventDefault();
        showStageMessage("Form validated. Database authentication will be added in stage 5.");
        password.value = "";
    });

    document.getElementById("forgot-password")?.addEventListener("click", () => {
        showStageMessage("Password recovery is not connected in this stage.");
    });

    document.getElementById("register-link")?.addEventListener("click", () => {
        showStageMessage("The Sign Up page will be added in stage 4.");
    });
}

function renderCurrentScreen(): void {
    window.clearTimeout(splashTimer);

    switch (window.location.hash) {
        case "#welcome":
            renderWelcomeScreen();
            break;
        case "#login":
            renderLoginScreen();
            break;
        default:
            renderSplashScreen();
    }
}

window.addEventListener("hashchange", renderCurrentScreen);
renderCurrentScreen();

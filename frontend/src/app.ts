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
        showStageMessage("The Log In page will be added in the next stage.");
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

window.addEventListener("hashchange", () => {
    window.clearTimeout(splashTimer);

    if (window.location.hash === "#welcome") {
        renderWelcomeScreen();
    } else {
        renderSplashScreen();
    }
});

if (window.location.hash === "#welcome") {
    renderWelcomeScreen();
} else {
    renderSplashScreen();
}

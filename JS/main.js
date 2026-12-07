"use strict";

const APP_CONFIG = {

    appName: "ContriEase",

    currency: "ZMW",

    currencySymbol: "K",

    storage: {

        users: "contribution_users",

        campaigns: "contriease_campaigns",

        contributions: "contriease_contributions",

        transactions: "contribution_transactions",

        notifications: "contribution_notifications",

        session: "contribution_session"

    }

};

const DOM = {

    menuButton:
        document.getElementById("menuButton"),

    notificationButton:
        document.getElementById("notificationButton"),

    notificationBadge:
        document.getElementById("notificationBadge"),

    userMenuButton:
        document.getElementById("userMenuButton"),

    headerUserName:
        document.getElementById("headerUserName"),

    headerUserRole:
        document.getElementById("headerUserRole"),

    userAvatar:
        document.getElementById("userAvatar"),


    sidebar:
        document.getElementById("sidebar"),

    closeSidebarButton:
        document.getElementById("closeSidebarButton"),

    sidebarBackdrop:
        document.getElementById("sidebarBackdrop"),

    logoutButton:
        document.getElementById("logoutButton"),


    welcomeUserName:
        document.getElementById("welcomeUserName"),

    totalContributed:
        document.getElementById("totalContributed"),

    campaignsJoined:
        document.getElementById("campaignsJoined"),

    campaignsCreated:
        document.getElementById("campaignsCreated"),

    pendingContributions:
        document.getElementById("pendingContributions"),

    activeCampaigns:
        document.getElementById("activeCampaigns"),

    campaignsEmptyState:
        document.getElementById("campaignsEmptyState"),

    recentContributions:
        document.getElementById("recentContributions"),

    contributionsEmptyState:
        document.getElementById("contributionsEmptyState"),


    userDropdown:
        document.getElementById("userDropdown"),

    dropdownLogoutButton:
        document.getElementById("dropdownLogoutButton"),


    notificationPanel:
        document.getElementById("notificationPanel"),

    closeNotificationButton:
        document.getElementById("closeNotificationButton"),

    notificationCount:
        document.getElementById("notificationCount"),

    notificationList:
        document.getElementById("notificationList"),


    globalModal:
        document.getElementById("globalModal"),

    modalTitle:
        document.getElementById("modalTitle"),

    modalOverline:
        document.getElementById("modalOverline"),

    modalBody:
        document.getElementById("modalBody"),

    modalFooter:
        document.getElementById("modalFooter"),

    closeModalButton:
        document.getElementById("closeModalButton"),


    loadingOverlay:
        document.getElementById("loadingOverlay"),

    loadingMessage:
        document.getElementById("loadingMessage"),


    currentYear:
        document.getElementById("currentYear")

};

const StorageService = {

    getArray(key) {

        try {

            const data = localStorage.getItem(key);

            if (!data) {
                return [];
            }

            const parsed = JSON.parse(data);

            return Array.isArray(parsed)
                ? parsed
                : [];

        } catch (error) {

            console.error(
                `Unable to read storage key: ${key}`,
                error
            );

            return [];
        }
    },


    setArray(key, data) {

        try {

            if (!Array.isArray(data)) {

                throw new Error(
                    "Storage data must be an array."
                );
            }

            localStorage.setItem(
                key,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                `Unable to save storage key: ${key}`,
                error
            );

            return false;
        }
    },


    getObject(key) {

        try {

            const data = localStorage.getItem(key);

            if (!data) {
                return null;
            }

            return JSON.parse(data);

        } catch (error) {

            console.error(
                `Unable to read object: ${key}`,
                error
            );

            return null;
        }
    },


    setObject(key, data) {

        try {

            localStorage.setItem(
                key,
                JSON.stringify(data)
            );

            return true;

        } catch (error) {

            console.error(
                `Unable to save object: ${key}`,
                error
            );

            return false;
        }
    },


    remove(key) {

        localStorage.removeItem(key);
    }

};

const SessionService = {

    getCurrentUser() {

        const tabSession = sessionStorage.getItem(
            APP_CONFIG.storage.session
        );

        return tabSession
            ? JSON.parse(tabSession)
            : StorageService.getObject(APP_CONFIG.storage.session);
    },


    isLoggedIn() {

        return this.getCurrentUser() !== null;
    },


    setUser(user) {

        if (!user || typeof user !== "object") {
            return false;
        }

        return StorageService.setObject(
            APP_CONFIG.storage.session,
            user
        );
    },


    logout() {

        sessionStorage.removeItem(APP_CONFIG.storage.session);
        StorageService.remove(APP_CONFIG.storage.session);

        window.location.href = "login.html";
    }

};

const CampaignRepository = {

    getAll() {

        return StorageService.getArray(
            APP_CONFIG.storage.campaigns
        ).filter(campaign => campaign.deleted !== true);
    },


    getById(id) {

        return this.getAll().find(
            campaign => campaign.id === id
        );
    },


    getByCreator(userId) {

        return this.getAll().filter(
            campaign =>
                campaign.creatorId === userId
        );
    },


    getJoinedByUser(userId) {

        return this.getAll().filter(
            campaign =>
                campaign.creatorId === userId ||
                (Array.isArray(campaign.members) &&
                    campaign.members.includes(userId))
        );
    },


    getActiveByUser(userId) {

        return this.getJoinedByUser(userId)
            .filter(
                campaign =>
                    campaign.status === "active"
            );
    }

};


const ContributionRepository = {

    getAll() {

        return StorageService.getArray(
            APP_CONFIG.storage.contributions
        );
    },


    getByUser(userId) {

        return this.getAll().filter(
            contribution =>
                contribution.contributorId === userId 
        );
    },


    getByCampaign(campaignId) {

        return this.getAll().filter(
            contribution =>
                contribution.campaignId === campaignId
        );
    },


    getPendingByUser(userId) {

        return this.getByUser(userId)
            .filter(
                contribution =>
                    contribution.status === "pending"
            );
    }

};


const NotificationRepository = {

    getByUser(userId) {

        return StorageService
            .getArray(
                APP_CONFIG.storage.notifications
            )
            .filter(
                notification =>
                    notification.userId === userId
            );
    },


    markAsRead(id) {

        const notifications =
            StorageService.getArray(
                APP_CONFIG.storage.notifications
            );

        const notification =
            notifications.find(
                item => item.id === id
            );

        if (!notification) {
            return false;
        }

        notification.read = true;

        return StorageService.setArray(
            APP_CONFIG.storage.notifications,
            notifications
        );
    }

};

const Formatters = {

    currency(amount) {

        const numericAmount =
            Number(amount) || 0;

        return new Intl.NumberFormat(
            "en-ZM",
            {
                style: "currency",
                currency: APP_CONFIG.currency,
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        ).format(numericAmount)
            .replace("ZMW", "K");
    },


    number(value) {

        return new Intl.NumberFormat(
            "en-ZM"
        ).format(
            Number(value) || 0
        );
    },


    date(dateValue) {

        if (!dateValue) {
            return "—";
        }

        const date = new Date(dateValue);

        if (Number.isNaN(date.getTime())) {
            return "—";
        }

        return new Intl.DateTimeFormat(
            "en-ZM",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        ).format(date);
    },


    initials(firstName, lastName) {

        const first =
            firstName?.trim()?.charAt(0) || "";

        const last =
            lastName?.trim()?.charAt(0) || "";

        return (
            first + last
        ).toUpperCase() || "U";
    },


    escapeHTML(value) {

        const element =
            document.createElement("div");

        element.textContent =
            String(value ?? "");

        return element.innerHTML;
    }

};

const SidebarController = {

    open() {

        DOM.sidebar?.classList.add("show");

        DOM.sidebarBackdrop?.classList.add("show");

        DOM.menuButton?.setAttribute(
            "aria-expanded",
            "true"
        );

        document.body.style.overflow = "hidden";
    },


    close() {

        DOM.sidebar?.classList.remove("show");

        DOM.sidebarBackdrop?.classList.remove("show");

        DOM.menuButton?.setAttribute(
            "aria-expanded",
            "false"
        );

        document.body.style.overflow = "";
    },


    toggle() {


        if (window.matchMedia("(min-width: 900px)").matches) {
            const collapsed =
                document.body.classList.toggle("sidebar-collapsed");

            DOM.menuButton?.setAttribute(
                "aria-expanded",
                String(!collapsed)
            );

            return;
        }


        if (
            DOM.sidebar?.classList.contains("show")
        ) {

            this.close();

        } else {

            this.open();

        }
    }

};

const UserMenuController = {

    open() {

        if (!DOM.userDropdown) {
            return;
        }

        DOM.userDropdown.hidden = false;

        DOM.userMenuButton?.setAttribute(
            "aria-expanded",
            "true"
        );
    },


    close() {

        if (!DOM.userDropdown) {
            return;
        }

        DOM.userDropdown.hidden = true;

        DOM.userMenuButton?.setAttribute(
            "aria-expanded",
            "false"
        );
    },


    toggle() {

        if (
            DOM.userDropdown?.hidden
        ) {

            this.open();

        } else {

            this.close();

        }
    }

};

const NotificationController = {

    open() {

        if (!DOM.notificationPanel) {
            return;
        }

        DOM.notificationPanel.hidden = false;
    },


    close() {

        if (!DOM.notificationPanel) {
            return;
        }

        DOM.notificationPanel.hidden = true;
    },


    toggle() {

        if (
            DOM.notificationPanel?.hidden
        ) {

            this.open();

        } else {

            this.close();

        }
    },


    load() {

        const user =
            SessionService.getCurrentUser();

        if (!user) {
            return;
        }

        const notifications =
            NotificationRepository.getByUser(
                user.id
            );

        const unread =
            notifications.filter(
                notification =>
                    !notification.read
            );

        this.updateBadge(
            unread.length
        );

        this.render(
            notifications
        );
    },


    updateBadge(count) {

        if (!DOM.notificationBadge) {
            return;
        }

        DOM.notificationBadge.textContent =
            count > 99
                ? "99+"
                : String(count);

        DOM.notificationBadge.hidden =
            count === 0;
    },


    render(notifications) {

        if (!DOM.notificationList) {
            return;
        }

        if (!notifications.length) {

            DOM.notificationList.innerHTML = `
                <div class="empty-state small">

                    <div class="empty-state-icon">
                        <i class="fa-solid fa-check"></i>
                    </div>

                    <p>
                        You're all caught up.
                    </p>

                </div>
            `;

            if (DOM.notificationCount) {

                DOM.notificationCount.textContent =
                    "0 notifications";
            }

            return;
        }


        if (DOM.notificationCount) {

            DOM.notificationCount.textContent =
                `${notifications.length} notification${
                    notifications.length === 1
                        ? ""
                        : "s"
                }`;
        }


        DOM.notificationList.innerHTML =
            notifications
                .sort(
                    (a, b) =>
                        new Date(b.createdAt) -
                        new Date(a.createdAt)
                )
                .map(
                    notification => `

                        <article
                            class="notification-item ${
                                notification.read
                                    ? ""
                                    : "unread"
                            }"
                            data-notification-id="${
                                Formatters.escapeHTML(
                                    notification.id
                                )
                            }"
                        >

                            <div class="notification-icon">
                                <i class="fa-solid fa-bell"></i>
                            </div>

                            <div class="notification-content">

                                <strong>
                                    ${
                                        Formatters.escapeHTML(
                                            notification.title ||
                                            "Notification"
                                        )
                                    }
                                </strong>

                                <p>
                                    ${
                                        Formatters.escapeHTML(
                                            notification.message ||
                                            ""
                                        )
                                    }
                                </p>

                                <small>
                                    ${
                                        Formatters.date(
                                            notification.createdAt
                                        )
                                    }
                                </small>

                            </div>

                        </article>

                    `
                )
                .join("");
    }

};

const ModalController = {

    open({
        title = "Information",
        overline = "Message",
        content = "",
        footer = ""
    } = {}) {

        if (!DOM.globalModal) {
            return;
        }

        DOM.modalTitle.textContent =
            title;

        DOM.modalOverline.textContent =
            overline;

        DOM.modalBody.innerHTML =
            content;

        DOM.modalFooter.innerHTML =
            footer;

        DOM.globalModal.hidden = false;

        document.body.style.overflow = "hidden";
    },


    close() {

        if (!DOM.globalModal) {
            return;
        }

        DOM.globalModal.hidden = true;

        DOM.modalBody.innerHTML = "";

        DOM.modalFooter.innerHTML = "";

        document.body.style.overflow = "";
    }

};

const LoadingController = {

    show(message = "Processing...") {

        if (!DOM.loadingOverlay) {
            return;
        }

        DOM.loadingMessage.textContent =
            message;

        DOM.loadingOverlay.hidden = false;
    },


    hide() {

        if (!DOM.loadingOverlay) {
            return;
        }

        DOM.loadingOverlay.hidden = true;
    }

};

const DashboardController = {

    init() {

        const user =
            SessionService.getCurrentUser();

        if (!user || user.id === "USR-DEMO-001") {

            this.handleGuest();

            return;
        }

        this.loadUserInformation(user);

        this.loadStatistics(user);

        this.loadCampaigns(user);

        this.loadRecentContributions(user);
    },


    handleGuest() {


        sessionStorage.removeItem(APP_CONFIG.storage.session);
        StorageService.remove(APP_CONFIG.storage.session);

        window.location.replace("login.html");

    },


    loadUserInformation(user) {

        const firstName =
            user.firstName ||
            user.fullName?.split(" ")[0] ||
            "User";

        const fullName =
            user.fullName ||
            `${user.firstName || ""} ${
                user.lastName || ""
            }`.trim() ||
            "User";


        if (DOM.headerUserName) {

            DOM.headerUserName.textContent =
                fullName;
        }


        if (DOM.headerUserRole) {

            DOM.headerUserRole.textContent =
                user.role ||
                "Member";
        }


        if (DOM.welcomeUserName) {

            DOM.welcomeUserName.textContent =
                firstName;
        }


        if (DOM.userAvatar) {

            DOM.userAvatar.textContent =
                Formatters.initials(
                    user.firstName,
                    user.lastName
                );
        }
    },


    loadStatistics(user) {

        const contributions =
            ContributionRepository.getByUser(
                user.id
            );


        const campaigns =
            CampaignRepository.getAll();


        const joinedCampaigns =
            CampaignRepository.getJoinedByUser(
                user.id
            );


        const createdCampaigns =
            CampaignRepository.getByCreator(
                user.id
            );


        const completedContributions =
            contributions.filter(
                contribution =>
                    contribution.status === "paid"
            );


        const pendingContributions =
            contributions.filter(
                contribution =>
                    contribution.status ===
                    "pending"
            );


        const totalContributed =
            completedContributions.reduce(
                (
                    total,
                    contribution
                ) =>
                    total +
                    Number(
                        contribution.amount
                    ),

                0
            );


        const pendingAmount =
            pendingContributions.reduce(
                (
                    total,
                    contribution
                ) =>
                    total +
                    Number(
                        contribution.amount
                    ),

                0
            );


        if (DOM.totalContributed) {

            DOM.totalContributed.textContent =
                Formatters.currency(
                    totalContributed
                );
        }


        if (DOM.campaignsJoined) {

            DOM.campaignsJoined.textContent =
                Formatters.number(
                    joinedCampaigns.length
                );
        }


        if (DOM.campaignsCreated) {

            DOM.campaignsCreated.textContent =
                Formatters.number(
                    createdCampaigns.length
                );
        }


        if (DOM.pendingContributions) {

            DOM.pendingContributions.textContent =
                Formatters.currency(
                    pendingAmount
                );
        }
    },


    loadCampaigns(user) {

        const campaigns =
            CampaignRepository
                .getActiveByUser(user.id)
                .slice(0, 6);


        if (!DOM.activeCampaigns) {
            return;
        }


        if (!campaigns.length) {

            DOM.activeCampaigns.innerHTML = "";

            DOM.activeCampaigns.appendChild(
                DOM.campaignsEmptyState
            );

            return;
        }


        DOM.activeCampaigns.innerHTML =
            campaigns
                .map(
                    campaign =>
                        this.createCampaignCard(
                            campaign
                        )
                )
                .join("");
    },


    createCampaignCard(campaign) {

        const target =
            Number(campaign.targetAmount) || 0;

        const raised =
            Number(campaign.raisedAmount) || 0;


        const percentage =
            target > 0
                ? Math.min(
                    (raised / target) * 100,
                    100
                )
                : 0;


        return `

            <article
                class="campaign-card"
                data-campaign-id="${
                    Formatters.escapeHTML(
                        campaign.id
                    )
                }"
            >

                <span class="campaign-category">

                    ${
                        Formatters.escapeHTML(
                            campaign.type ||
                            "General"
                        )
                    }

                </span>


                <h3>

                    ${
                        Formatters.escapeHTML(
                            campaign.title ||
                            "Untitled Campaign"
                        )
                    }

                </h3>


                <p class="campaign-card-description">

                    ${
                        Formatters.escapeHTML(
                            campaign.description ||
                            "No campaign description available."
                        )
                    }

                </p>


                <div class="progress-container">

                    <div class="progress-header">

                        <span>
                            Raised
                            <strong>
                                ${Formatters.currency(
                                    raised
                                )}
                            </strong>
                        </span>

                        <span>
                            ${Math.round(
                                percentage
                            )}%
                        </span>

                    </div>


                    <div class="progress-bar">

                        <div
                            class="progress-value"
                            style="width: ${
                                percentage
                            }%"
                        ></div>

                    </div>

                </div>


                <div class="campaign-footer">

                    <span>
                        Goal:
                        ${Formatters.currency(
                            target
                        )}
                    </span>

                    <a
                        href="campaign-details.html?id=${
                            encodeURIComponent(
                                campaign.id
                            )
                        }"
                        class="text-link"
                    >
                        View
                    </a>

                </div>

            </article>

        `;
    },


    loadRecentContributions(user) {

        if (!DOM.recentContributions) {
            return;
        }


        const contributions =
            ContributionRepository
                .getByUser(user.id)
                .sort(
                    (a, b) =>
                        new Date(b.createdAt) -
                        new Date(a.createdAt)
                )
                .slice(0, 5);


        if (!contributions.length) {

            DOM.recentContributions.innerHTML = `
                <tr>
                    <td
                        colspan="5"
                        class="table-empty"
                    >
                        No contribution records found.
                    </td>
                </tr>
            `;

            return;
        }


        DOM.recentContributions.innerHTML =
            contributions
                .map(
                    contribution => {

                        const status =
                            contribution.status ||
                            "pending";


                        const statusClass =
                            status === "paid" ? "status-success"
                                : status === "failed" || status === "rejected"
                                    ? "status-failed"
                                    : "status-pending";


                        const campaign =
                            CampaignRepository
                                .getById(
                                    contribution.campaignId
                                );


                        return `

                            <tr>

                                <td>

                                    ${
                                        Formatters.escapeHTML(
                                            campaign?.title ||
                                            contribution.campaignName ||
                                            "Unknown Campaign"
                                        )
                                    }

                                </td>


                                <td>

                                    ${
                                        Formatters.escapeHTML(
                                            contribution.reference ||
                                            "—"
                                        )
                                    }

                                </td>


                                <td>

                                    <strong>

                                        ${
                                            Formatters.currency(
                                                contribution.amount
                                            )
                                        }

                                    </strong>

                                </td>


                                <td>

                                    ${
                                        Formatters.date(
                                            contribution.createdAt
                                        )
                                    }

                                </td>


                                <td>

                                    <span
                                        class="status ${
                                            statusClass
                                        }"
                                    >

                                        ${
                                            Formatters.escapeHTML(
                                                status === "review"
                                                    ? "Awaiting confirmation"
                                                    : status
                                            )
                                        }

                                    </span>

                                </td>

                            </tr>

                        `;
                    }
                )
                .join("");
    }

};

function confirmLogout() {

    ModalController.open({

        title: "Logout",

        overline: "Account",

        content: `
            <p>
                Are you sure you want to log out
                of your account?
            </p>
        `,

        footer: `

            <button
                type="button"
                class="button button-secondary"
                id="cancelLogoutButton"
            >
                Cancel
            </button>


            <button
                type="button"
                class="button button-primary"
                id="confirmLogoutButton"
            >
                <i class="fa-solid fa-right-from-bracket"></i>
                Logout
            </button>

        `
    });


    setTimeout(() => {

        document
            .getElementById(
                "cancelLogoutButton"
            )
            ?.addEventListener(
                "click",
                () => ModalController.close()
            );


        document
            .getElementById(
                "confirmLogoutButton"
            )
            ?.addEventListener(
                "click",
                () => SessionService.logout()
            );

    }, 0);
}

function initializeEvents() {

    DOM.menuButton?.addEventListener(
        "click",
        () =>
            SidebarController.toggle()
    );


    DOM.closeSidebarButton?.addEventListener(
        "click",
        () =>
            SidebarController.close()
    );


    DOM.sidebarBackdrop?.addEventListener(
        "click",
        () =>
            SidebarController.close()
    );

    document
        .querySelectorAll(
            ".navigation-link"
        )
        .forEach(
            link => {

                link.addEventListener(
                    "click",
                    () => {

                        if (
                            window.innerWidth < 900
                        ) {

                            SidebarController.close();

                        }

                    }
                );

            }
        );

    DOM.userMenuButton?.addEventListener(
        "click",
        event => {

            event.stopPropagation();

            UserMenuController.toggle();

        }
    );

    document.addEventListener(
        "click",
        event => {

            if (
                DOM.userDropdown &&
                !DOM.userDropdown.contains(
                    event.target
                ) &&
                !DOM.userMenuButton?.contains(
                    event.target
                )
            ) {

                UserMenuController.close();

            }

        }
    );

    DOM.notificationButton?.addEventListener(
        "click",
        () =>
            NotificationController.toggle()
    );


    DOM.closeNotificationButton?.addEventListener(
        "click",
        () =>
            NotificationController.close()
    );

    DOM.logoutButton?.addEventListener(
        "click",
        confirmLogout
    );


    DOM.dropdownLogoutButton?.addEventListener(
        "click",
        () => {

            UserMenuController.close();

            confirmLogout();

        }
    );

    DOM.closeModalButton?.addEventListener(
        "click",
        () =>
            ModalController.close()
    );

    DOM.globalModal?.addEventListener(
        "click",
        event => {

            if (
                event.target ===
                DOM.globalModal
            ) {

                ModalController.close();

            }

        }
    );

    document.addEventListener(
        "keydown",
        event => {

            if (
                event.key === "Escape"
            ) {

                SidebarController.close();

                UserMenuController.close();

                NotificationController.close();

                ModalController.close();

            }

        }
    );

    window.addEventListener(
        "resize",
        () => {

            if (
                window.innerWidth >= 900
            ) {

                SidebarController.close();

            }

        }
    );

}

function initializeApplication() {

    console.log(
        `${APP_CONFIG.appName} initializing...`
    );

    if (DOM.currentYear) {

        DOM.currentYear.textContent =
            new Date().getFullYear();

    }

    initializeEvents();

    DashboardController.init();

    NotificationController.load();


    console.log(
        `${APP_CONFIG.appName} initialized successfully.`
    );
}

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initializeApplication
    );

} else {

    initializeApplication();

}


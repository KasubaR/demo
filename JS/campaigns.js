"use strict";

const STORAGE_KEYS = Object.freeze({

    campaigns: "contriease_campaigns",
    currentUser: "contriease_current_user"

});

function generateCampaignId() {
    return "CAM-" + Date.now() + "-" +
        Math.random().toString(36).substring(2, 8).toUpperCase();
}

const CampaignRepository = {

    getAll() {

        try {

            const stored =
                localStorage.getItem(STORAGE_KEYS.campaigns);

            if (!stored) {
                return [];
            }

            const campaigns = JSON.parse(stored);

            if (!Array.isArray(campaigns)) {
                return [];
            }

            return campaigns;

        } catch (error) {

            console.error(
                "Failed to load campaigns:",
                error
            );

            return [];

        }

    },


    saveAll(campaigns) {

        if (!Array.isArray(campaigns)) {

            throw new Error(
                "Campaign data must be an array."
            );

        }

        localStorage.setItem(
            STORAGE_KEYS.campaigns,
            JSON.stringify(campaigns)
        );

    },


    getById(id) {

        if (!id) {
            return null;
        }

        return this.getAll().find(
            campaign => campaign.id === id
        ) || null;

    },


    getByCreatorId(creatorId) {

        if (!creatorId) {
            return [];
        }

        return this.getAll().filter(
            campaign =>
                campaign.creatorId === creatorId &&
                campaign.deleted !== true
        );

    },


    create(campaignData) {

        const campaigns =
            this.getAll();

        const campaign = {

            id: generateCampaignId(),

            creatorId:
                campaignData.creatorId,

            title:
                campaignData.title,

            type:
                campaignData.type,

            description:
                campaignData.description,

            targetAmount:
                campaignData.targetAmount,

            raisedAmount:
                0,

            startDate:
                campaignData.startDate,

            endDate:
                campaignData.endDate || null,

            minimumContribution:
                campaignData.minimumContribution || 0,

            allowAnonymous:
                Boolean(campaignData.allowAnonymous),

            status:
                "active",

            deleted:
                false,

            createdAt:
                new Date().toISOString(),

            updatedAt:
                new Date().toISOString()

        };


        campaigns.push(campaign);

        this.saveAll(campaigns);

        return campaign;

    },


    update(id, updates) {

        const campaigns =
            this.getAll();

        const index =
            campaigns.findIndex(
                campaign => campaign.id === id
            );

        if (index === -1) {

            throw new Error(
                "Campaign not found."
            );

        }


        campaigns[index] = {

            ...campaigns[index],

            ...updates,

            updatedAt:
                new Date().toISOString()

        };


        this.saveAll(campaigns);

        return campaigns[index];

    },


    delete(id) {

        return this.update(
            id,
            {
                deleted: true,
                status: "closed"
            }
        );

    }

};

const SessionManager = {

    getCurrentUser() {

        try {

            const stored =
                sessionStorage.getItem("contribution_session") ||
                localStorage.getItem("contribution_session");

            if (!stored) {
                return null;
            }

            const user =
                JSON.parse(stored);

            if (
                !user ||
                typeof user !== "object"
            ) {

                return null;

            }

            return user;

        } catch (error) {

            console.error(
                "Failed to read current user:",
                error
            );

            return null;

        }

    },


    isAuthenticated() {

        return Boolean(
            this.getCurrentUser()
        );

    },


    requireAuthentication() {

        const user =
            this.getCurrentUser();

        if (!user || user.id === "USR-DEMO-001") {

            window.location.replace("login.html");

            return null;

        }

        return user;

    },


    logout() {

        sessionStorage.removeItem("contribution_session");
        localStorage.removeItem("contribution_session");

        window.location.href =
            "login.html";

    }

};

const DOM = {

    sidebar:
        document.getElementById("sidebar"),

    sidebarOverlay:
        document.getElementById("sidebarOverlay"),

    menuButton:
        document.getElementById("menuButton"),

    logoutButton:
        document.getElementById("logoutButton"),

    profileButton:
        document.getElementById("profileButton"),

    notificationButton:
        document.getElementById("notificationButton"),

    profileName:
        document.getElementById("profileName"),

    profileAvatar:
        document.getElementById("profileAvatar"),

    sidebarUserName:
        document.getElementById("sidebarUserName"),

    sidebarUserRole:
        document.getElementById("sidebarUserRole"),

    sidebarAvatar:
        document.getElementById("sidebarAvatar"),

    openCampaignModal:
        document.getElementById("openCampaignModal"),

    emptyCreateCampaign:
        document.getElementById("emptyCreateCampaign"),

    campaignModal:
        document.getElementById("campaignModal"),

    closeCampaignModal:
        document.getElementById("closeCampaignModal"),

    cancelCampaign:
        document.getElementById("cancelCampaign"),

    campaignForm:
        document.getElementById("campaignForm"),

    campaignGrid:
        document.getElementById("campaignGrid"),

    campaignEmptyState:
        document.getElementById("campaignEmptyState"),

    campaignSearch:
        document.getElementById("campaignSearch"),

    campaignTypeFilter:
        document.getElementById("campaignTypeFilter"),

    campaignStatusFilter:
        document.getElementById("campaignStatusFilter"),

    totalCampaigns:
        document.getElementById("totalCampaigns"),

    activeCampaigns:
        document.getElementById("activeCampaigns"),

    totalRaised:
        document.getElementById("totalRaised"),

    totalTargets:
        document.getElementById("totalTargets"),

    campaignTitle:
        document.getElementById("campaignTitle"),

    campaignType:
        document.getElementById("campaignType"),

    targetAmount:
        document.getElementById("targetAmount"),

    campaignDescription:
        document.getElementById("campaignDescription"),

    descriptionCount:
        document.getElementById("descriptionCount"),

    startDate:
        document.getElementById("startDate"),

    endDate:
        document.getElementById("endDate"),

    minimumContribution:
        document.getElementById("minimumContribution"),

    allowAnonymous:
        document.getElementById("allowAnonymous"),

    saveCampaign:
        document.getElementById("saveCampaign"),

    confirmationModal:
        document.getElementById("confirmationModal"),

    confirmationMessage:
        document.getElementById("confirmationMessage"),

    closeConfirmation:
        document.getElementById("closeConfirmation")

};

const CampaignState = {

    currentUser: null,

    campaigns: [],

    filteredCampaigns: []

};

document.addEventListener(
    "DOMContentLoaded",
    initializeCampaignPage
);


function initializeCampaignPage() {


    const user =
        SessionManager.requireAuthentication();

    if (!user) {
        return;
    }


    CampaignState.currentUser =
        user;


    loadUserInformation();

    setMinimumDate();

    loadCampaigns();

    updateSummary();

    renderCampaigns();

    bindEvents();

    if (new URLSearchParams(window.location.search).has("new")) {
        openCampaignModal();
        window.history.replaceState(null, "", window.location.pathname);
    }

}

function loadUserInformation() {

    const user =
        CampaignState.currentUser;


    const fullName =
        getUserDisplayName(user);


    const initials =
        getInitials(fullName);


    if (DOM.profileName) {

        DOM.profileName.textContent =
            fullName;

    }


    if (DOM.profileAvatar) {

        DOM.profileAvatar.textContent =
            initials;

    }


    if (DOM.sidebarUserName) {

        DOM.sidebarUserName.textContent =
            fullName;

    }


    if (DOM.sidebarAvatar) {

        DOM.sidebarAvatar.textContent =
            initials;

    }


    if (
        DOM.sidebarUserRole &&
        user.role
    ) {

        DOM.sidebarUserRole.textContent =
            user.role;

    }

}


function getUserDisplayName(user) {

    if (!user) {
        return "User";
    }


    if (user.fullName) {
        return user.fullName;
    }


    if (
        user.firstName ||
        user.lastName
    ) {

        return [
            user.firstName,
            user.lastName
        ]
            .filter(Boolean)
            .join(" ");

    }


    if (user.username) {
        return user.username;
    }


    return "User";

}


function getInitials(name) {

    if (!name) {
        return "U";
    }


    const parts =
        name
            .trim()
            .split(/\s+/)
            .filter(Boolean);


    if (parts.length === 1) {

        return parts[0]
            .substring(0, 2)
            .toUpperCase();

    }


    return (
        parts[0][0] +
        parts[parts.length - 1][0]
    ).toUpperCase();

}

function loadCampaigns() {

    const user =
        CampaignState.currentUser;


    CampaignState.campaigns =
        CampaignRepository.getByCreatorId(
            getUserId(user)
        );

}

function getUserId(user) {

    if (!user) {
        return null;
    }

    return (
        user.id ||
        user.userId ||
        user.uid ||
        null
    );

}

function setMinimumDate() {

    if (!DOM.startDate) {
        return;
    }


    const today =
        new Date();


    const year =
        today.getFullYear();


    const month =
        String(
            today.getMonth() + 1
        ).padStart(2, "0");


    const day =
        String(
            today.getDate()
        ).padStart(2, "0");


    const todayString =
        `${year}-${month}-${day}`;


    DOM.startDate.min =
        todayString;


    if (DOM.endDate) {

        DOM.endDate.min =
            todayString;

    }

}

function bindEvents() {

    bindHeaderMenus();

    DOM.menuButton?.addEventListener(
        "click",
        openSidebar
    );


    DOM.sidebarOverlay?.addEventListener(
        "click",
        closeSidebar
    );

    DOM.logoutButton?.addEventListener(
        "click",
        handleLogout
    );

    DOM.openCampaignModal?.addEventListener(
        "click",
        openCampaignModal
    );


    DOM.emptyCreateCampaign?.addEventListener(
        "click",
        openCampaignModal
    );


    DOM.closeCampaignModal?.addEventListener(
        "click",
        closeCampaignModal
    );


    DOM.cancelCampaign?.addEventListener(
        "click",
        closeCampaignModal
    );

    DOM.campaignForm?.addEventListener(
        "submit",
        handleCampaignSubmit
    );

    DOM.campaignSearch?.addEventListener(
        "input",
        applyCampaignFilters
    );

    DOM.campaignTypeFilter?.addEventListener(
        "change",
        applyCampaignFilters
    );


    DOM.campaignStatusFilter?.addEventListener(
        "change",
        applyCampaignFilters
    );

    DOM.campaignDescription?.addEventListener(
        "input",
        updateDescriptionCount
    );

    DOM.startDate?.addEventListener(
        "change",
        validateEndDate
    );


    DOM.endDate?.addEventListener(
        "change",
        validateEndDate
    );

    DOM.closeConfirmation?.addEventListener(
        "click",
        closeConfirmation
    );

    document.addEventListener(
        "keydown",
        handleKeyboard
    );

}

function bindHeaderMenus() {

    const menus = [
        ["notificationButton", "notificationMenu"],
        ["profileButton", "profileMenu"]
    ].map(ids => ids.map(id => document.getElementById(id)));

    function show(openMenu) {
        menus.forEach(([button, menu]) => {
            menu.hidden = menu !== openMenu;
            button.setAttribute("aria-expanded", String(!menu.hidden));
        });
    }

    menus.forEach(([button, menu]) => {
        button.addEventListener("click", event => {
            event.stopPropagation();
            show(menu.hidden ? menu : null);
        });
    });

    document.addEventListener("click", event => {
        if (!event.target.closest(".header-menu")) {
            show(null);
        }
    });

    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            show(null);
        }
    });

    document.getElementById("profileSignOut")
        .addEventListener("click", handleLogout);

}


function openSidebar() {

    DOM.sidebar?.classList.add("show");

    DOM.sidebarOverlay?.classList.add("show");

    document.body.style.overflow =
        "hidden";

}


function closeSidebar() {

    DOM.sidebar?.classList.remove("show");

    DOM.sidebarOverlay?.classList.remove("show");

    document.body.style.overflow =
        "";

}

function handleLogout() {

    const confirmed =
        window.confirm(
            "Are you sure you want to sign out?"
        );


    if (!confirmed) {
        return;
    }


    SessionManager.logout();

}

function openCampaignModal() {

    resetCampaignForm();

    DOM.campaignModal.hidden =
        false;

    document.body.style.overflow =
        "hidden";


    setTimeout(() => {

        DOM.campaignTitle?.focus();

    }, 50);

}


function closeCampaignModal() {

    DOM.campaignModal.hidden =
        true;

    document.body.style.overflow =
        "";

}

function resetCampaignForm() {

    DOM.campaignForm?.reset();


    clearValidationErrors();

    updateDescriptionCount();


    if (DOM.saveCampaign) {

        DOM.saveCampaign.disabled =
            false;

        const content =
            DOM.saveCampaign.querySelector(
                ".button-content"
            );

        const loader =
            DOM.saveCampaign.querySelector(
                ".button-loader"
            );


        if (content) {
            content.hidden = false;
        }


        if (loader) {
            loader.hidden = true;
        }

    }


    setMinimumDate();

}

function updateDescriptionCount() {

    if (
        !DOM.campaignDescription ||
        !DOM.descriptionCount
    ) {
        return;
    }


    const length =
        DOM.campaignDescription.value.length;


    DOM.descriptionCount.textContent =
        `${length} / 1000`;

}

function validateEndDate() {

    if (
        !DOM.startDate ||
        !DOM.endDate
    ) {
        return true;
    }


    const start =
        DOM.startDate.value;


    const end =
        DOM.endDate.value;


    if (!start || !end) {
        return true;
    }


    if (end < start) {

        showFieldError(
            "endDateError",
            "End date cannot be before the start date."
        );

        return false;

    }


    clearFieldError(
        "endDateError"
    );


    return true;

}

function validateCampaignForm() {

    clearValidationErrors();


    let valid = true;

    const title =
        DOM.campaignTitle.value.trim();


    if (!title) {

        showFieldError(
            "campaignTitleError",
            "Campaign title is required."
        );

        valid = false;

    } else if (title.length < 5) {

        showFieldError(
            "campaignTitleError",
            "Campaign title must contain at least 5 characters."
        );

        valid = false;

    }

    if (!DOM.campaignType.value) {

        showFieldError(
            "campaignTypeError",
            "Please select a campaign type."
        );

        valid = false;

    }

    const target =
        Number(
            DOM.targetAmount.value
        );


    if (
        !Number.isFinite(target) ||
        target <= 0
    ) {

        showFieldError(
            "targetAmountError",
            "Enter a valid target amount greater than zero."
        );

        valid = false;

    }

    const description =
        DOM.campaignDescription.value.trim();


    if (!description) {

        showFieldError(
            "campaignDescriptionError",
            "Campaign description is required."
        );

        valid = false;

    } else if (description.length < 20) {

        showFieldError(
            "campaignDescriptionError",
            "Please provide at least 20 characters."
        );

        valid = false;

    }

    if (!DOM.startDate.value) {

        showFieldError(
            "startDateError",
            "Start date is required."
        );

        valid = false;

    }

    if (!validateEndDate()) {
        valid = false;
    }

    const minimum =
        Number(
            DOM.minimumContribution.value || 0
        );


    if (
        !Number.isFinite(minimum) ||
        minimum < 0
    ) {

        valid = false;

    }


    if (
        Number.isFinite(target) &&
        minimum > target
    ) {


        showFieldError(
            "targetAmountError",
            "Minimum contribution cannot exceed the target amount."
        );

        valid = false;

    }


    return valid;

}

function showFieldError(
    elementId,
    message
) {

    const element =
        document.getElementById(elementId);


    if (!element) {
        return;
    }


    element.textContent =
        message;

}


function clearFieldError(
    elementId
) {

    const element =
        document.getElementById(elementId);


    if (element) {
        element.textContent = "";
    }

}


function clearValidationErrors() {

    const errors =
        document.querySelectorAll(
            ".field-error"
        );


    errors.forEach(
        error => {
            error.textContent = "";
        }
    );

}

function handleCampaignSubmit(event) {

    event.preventDefault();


    const user =
        SessionManager.requireAuthentication();


    if (!user) {
        return;
    }


    if (!validateCampaignForm()) {

        focusFirstError();

        return;

    }


    const creatorId =
        getUserId(user);

    if (!creatorId) {

        showApplicationError(
            "Your account does not have a valid user ID. Please sign in again."
        );

        return;

    }


    const campaignData = {

        creatorId:

            creatorId,

        title:

            DOM.campaignTitle.value.trim(),

        type:

            DOM.campaignType.value,

        description:

            DOM.campaignDescription.value.trim(),

        targetAmount:

            roundMoney(
                Number(
                    DOM.targetAmount.value
                )
            ),

        startDate:

            DOM.startDate.value,

        endDate:

            DOM.endDate.value || null,

        minimumContribution:

            roundMoney(
                Number(
                    DOM.minimumContribution.value || 0
                )
            ),

        allowAnonymous:

            DOM.allowAnonymous.checked

    };


    setSubmitLoading(true);


    try {

        const campaign =
            CampaignRepository.create(
                campaignData
            );

        loadCampaigns();

        updateSummary();

        renderCampaigns();


        closeCampaignModal();

        showConfirmation(
            campaign
        );


    } catch (error) {

        console.error(
            "Campaign creation failed:",
            error
        );


        showApplicationError(
            "The campaign could not be created. Please try again."
        );


    } finally {

        setSubmitLoading(false);

    }

}

function setSubmitLoading(isLoading) {

    if (!DOM.saveCampaign) {
        return;
    }


    const content =
        DOM.saveCampaign.querySelector(
            ".button-content"
        );


    const loader =
        DOM.saveCampaign.querySelector(
            ".button-loader"
        );


    DOM.saveCampaign.disabled =
        isLoading;


    if (content) {

        content.hidden =
            isLoading;

    }


    if (loader) {

        loader.hidden =
            !isLoading;

    }

}

function applyCampaignFilters() {

    const searchTerm =
        DOM.campaignSearch.value
            .trim()
            .toLowerCase();


    const type =
        DOM.campaignTypeFilter.value;


    const status =
        DOM.campaignStatusFilter.value;


    CampaignState.filteredCampaigns =
        CampaignState.campaigns.filter(
            campaign => {

                const matchesSearch =
                    !searchTerm ||
                    campaign.title
                        .toLowerCase()
                        .includes(searchTerm) ||
                    campaign.description
                        .toLowerCase()
                        .includes(searchTerm);


                const matchesType =
                    type === "all" ||
                    campaign.type === type;


                const matchesStatus =
                    status === "all" ||
                    campaign.status === status;


                return (
                    matchesSearch &&
                    matchesType &&
                    matchesStatus
                );

            }
        );


    renderCampaigns(
        CampaignState.filteredCampaigns
    );

}

function renderCampaigns(
    campaigns = CampaignState.campaigns
) {

    if (!DOM.campaignGrid) {
        return;
    }


    DOM.campaignGrid.innerHTML = "";


    if (!campaigns.length) {

        DOM.campaignEmptyState.hidden =
            false;

        return;

    }


    DOM.campaignEmptyState.hidden =
        true;


    const fragment =
        document.createDocumentFragment();


    campaigns.forEach(
        campaign => {

            const card =
                createCampaignCard(
                    campaign
                );

            fragment.appendChild(card);

        }
    );


    DOM.campaignGrid.appendChild(
        fragment
    );

}

function createCampaignCard(campaign) {

    const article =
        document.createElement("article");


    article.className =
        "campaign-card";


    const percentage =
        calculatePercentage(
            campaign.raisedAmount,
            campaign.targetAmount
        );


    const typeLabel =
        getCampaignTypeLabel(
            campaign.type
        );


    const typeIcon =
        getCampaignTypeIcon(
            campaign.type
        );


    const statusLabel =
        capitalize(
            campaign.status
        );


    const formattedRaised =
        formatCurrency(
            campaign.raisedAmount
        );


    const formattedTarget =
        formatCurrency(
            campaign.targetAmount
        );


    const endDate =
        campaign.endDate
            ? formatDate(campaign.endDate)
            : "No end date";


    article.innerHTML = `

        <div class="campaign-card-header">

            <span class="campaign-type">

                <i class="${typeIcon}"></i>

                ${escapeHTML(typeLabel)}

            </span>


            <span
                class="campaign-status ${escapeHTML(campaign.status)}"
            >

                ${escapeHTML(statusLabel)}

            </span>

        </div>


        <div class="campaign-card-body">

            <h3 class="campaign-card-title">

                ${escapeHTML(campaign.title)}

            </h3>


            <p class="campaign-card-description">

                ${escapeHTML(campaign.description)}

            </p>


            <div class="campaign-progress">

                <div class="progress-values">

                    <span class="progress-raised">

                        ${formattedRaised}

                    </span>

                    <span class="progress-target">

                        Target ${formattedTarget}

                    </span>

                </div>


                <div class="progress-track">

                    <div
                        class="progress-bar"
                        style="width: ${percentage}%"
                    ></div>

                </div>


                <div class="progress-meta">

                    <span>

                        ${percentage}% funded

                    </span>

                    <span class="progress-percentage">

                        ${percentage}%

                    </span>

                </div>

            </div>

        </div>


        <div class="campaign-card-footer">

            <span class="campaign-date">

                <i class="fa-regular fa-calendar"></i>

                ${escapeHTML(endDate)}

            </span>


            <button
                type="button"
                class="campaign-view-button"
                data-campaign-id="${escapeHTML(campaign.id)}"
            >

                View Details

                <i class="fa-solid fa-arrow-right"></i>

            </button>

        </div>

    `;


    const viewButton =
        article.querySelector(
            ".campaign-view-button"
        );


    viewButton?.addEventListener(
        "click",
        () => {

            openCampaignDetails(
                campaign.id
            );

        }
    );


    return article;

}

function openCampaignDetails(id) {


    if (!id) {
        return;
    }


    window.location.href =
        `campaign-details.html?id=${encodeURIComponent(id)}`;

}

function updateSummary() {

    const campaigns =
        CampaignState.campaigns;


    const active =
        campaigns.filter(
            campaign =>
                campaign.status === "active"
        );


    const raised =
        campaigns.reduce(
            (
                total,
                campaign
            ) =>
                total +
                Number(
                    campaign.raisedAmount || 0
                ),
            0
        );


    const targets =
        campaigns.reduce(
            (
                total,
                campaign
            ) =>
                total +
                Number(
                    campaign.targetAmount || 0
                ),
            0
        );


    if (DOM.totalCampaigns) {

        DOM.totalCampaigns.textContent =
            campaigns.length;

    }


    if (DOM.activeCampaigns) {

        DOM.activeCampaigns.textContent =
            active.length;

    }


    if (DOM.totalRaised) {

        DOM.totalRaised.textContent =
            formatCurrency(raised);

    }


    if (DOM.totalTargets) {

        DOM.totalTargets.textContent =
            formatCurrency(targets);

    }

}

function getCampaignTypeLabel(type) {

    const labels = {

        funeral:
            "Funeral",

        wedding:
            "Wedding",

        school:
            "School",

        medical:
            "Medical",

        community:
            "Community",

        other:
            "Other"

    };


    return (
        labels[type] ||
        "Other"
    );

}


function getCampaignTypeIcon(type) {

    const icons = {

        funeral:
            "fa-solid fa-heart-crack",

        wedding:
            "fa-solid fa-ring",

        school:
            "fa-solid fa-graduation-cap",

        medical:
            "fa-solid fa-notes-medical",

        community:
            "fa-solid fa-people-group",

        other:
            "fa-solid fa-hand-holding-heart"

    };


    return (
        icons[type] ||
        icons.other
    );

}

function formatCurrency(amount) {

    const number =
        Number(amount) || 0;


    return (
        "K" +
        number.toLocaleString(
            "en-ZM",
            {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            }
        )
    );

}


function roundMoney(amount) {

    return Math.round(
        (Number(amount) + Number.EPSILON) *
        100
    ) / 100;

}


function calculatePercentage(
    raised,
    target
) {

    const raisedAmount =
        Number(raised) || 0;


    const targetAmount =
        Number(target) || 0;


    if (targetAmount <= 0) {
        return 0;
    }

    return Math.min(
        100,
        Math.round(
            (raisedAmount / targetAmount) *
            100
        )
    );

}


function formatDate(dateValue) {

    if (!dateValue) {
        return "—";
    }


    const date =
        new Date(
            `${dateValue}T00:00:00`
        );


    if (Number.isNaN(date.getTime())) {
        return "—";
    }


    return date.toLocaleDateString(
        "en-ZM",
        {
            day: "2-digit",
            month: "short",
            year: "numeric"
        }
    );

}


function capitalize(value) {

    if (!value) {
        return "";
    }


    return (
        value.charAt(0).toUpperCase() +
        value.slice(1)
    );

}

function showConfirmation(campaign) {

    if (!DOM.confirmationModal) {
        return;
    }


    if (DOM.confirmationMessage) {

        DOM.confirmationMessage.textContent =
            `"${campaign.title}" has been created successfully.`;

    }


    DOM.confirmationModal.hidden =
        false;

    document.body.style.overflow =
        "hidden";

}


function closeConfirmation() {

    DOM.confirmationModal.hidden =
        true;

    document.body.style.overflow =
        "";

}

function showApplicationError(message) {


    window.alert(message);

}

function focusFirstError() {

    const firstError =
        document.querySelector(
            ".field-error:not(:empty)"
        );


    if (!firstError) {
        return;
    }


    const group =
        firstError.closest(
            ".form-group"
        );


    const input =
        group?.querySelector(
            "input, textarea, select"
        );


    input?.focus();

}

function handleKeyboard(event) {

    if (event.key !== "Escape") {
        return;
    }


    if (
        DOM.campaignModal &&
        !DOM.campaignModal.hidden
    ) {

        closeCampaignModal();

        return;

    }


    if (
        DOM.confirmationModal &&
        !DOM.confirmationModal.hidden
    ) {

        closeConfirmation();

        return;

    }


    closeSidebar();

}

function escapeHTML(value) {

    return String(value ?? "")
        .replaceAll("&", "&amp;")
        .replaceAll("<", "&lt;")
        .replaceAll(">", "&gt;")
        .replaceAll('"', "&quot;")
        .replaceAll("'", "&#039;");

}

window.ContriEase = {

    CampaignRepository,

    SessionManager,

    CampaignState,

    formatCurrency,

    calculatePercentage

};


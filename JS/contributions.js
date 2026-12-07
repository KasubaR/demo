"use strict";

const CONTRIBUTION_STORAGE_KEYS = Object.freeze({

    campaigns: "contriease_campaigns",

    contributions: "contriease_contributions",

    seededUsers: "contriease_demo_seeded_users",

    currentUser: "contriease_current_user"

});

const ContributionRepository = {

    getAll() {

        try {

            const stored = localStorage.getItem(
                CONTRIBUTION_STORAGE_KEYS.contributions
            );

            if (!stored) {
                return [];
            }

            const records = JSON.parse(stored);

            return Array.isArray(records) ? records : [];

        } catch (error) {

            console.error(
                "Failed to load contributions:",
                error
            );

            return [];

        }

    },


    saveAll(contributions) {

        if (!Array.isArray(contributions)) {

            throw new Error(
                "Contribution data must be an array."
            );

        }

        localStorage.setItem(
            CONTRIBUTION_STORAGE_KEYS.contributions,
            JSON.stringify(contributions)
        );

    },


    getById(id) {

        if (!id) {
            return null;
        }

        return this.getAll().find(
            contribution => contribution.id === id
        ) || null;

    },


    getByCampaignId(campaignId) {

        if (!campaignId) {
            return [];
        }

        return this.getAll().filter(
            contribution =>
                contribution.campaignId === campaignId
        );

    },


    getByContributorId(contributorId) {

        if (!contributorId) {
            return [];
        }

        return this.getAll().filter(
            contribution =>
                contribution.contributorId === contributorId
        );

    },


    create(contributionData) {

        const contributions = this.getAll();

        const contribution = {

            id: contributionData.id ||
                generateContributionId(),

            campaignId: contributionData.campaignId,

            contributorId:
                contributionData.contributorId || null,

            contributorName:
                contributionData.contributorName,

            contributorEmail:
                contributionData.contributorEmail || "",

            amount:
                Number(contributionData.amount),

            reference:
                contributionData.reference,

            paymentMethod:
                contributionData.paymentMethod || "Unknown",

            status:
                contributionData.status || "pending",

            isAnonymous:
                Boolean(contributionData.isAnonymous),

            isDemo:
                Boolean(contributionData.isDemo),

            createdAt:
                contributionData.createdAt ||
                new Date().toISOString(),

            updatedAt:
                new Date().toISOString()

        };


        if (
            !contribution.campaignId ||
            !contribution.contributorName ||
            !Number.isFinite(contribution.amount) ||
            contribution.amount <= 0
        ) {

            throw new Error(
                "Invalid contribution information."
            );

        }


        contributions.push(contribution);

        this.saveAll(contributions);

        return contribution;

    },


    update(id, updates) {

        const contributions = this.getAll();

        const index = contributions.findIndex(
            contribution => contribution.id === id
        );

        if (index === -1) {

            throw new Error(
                "Contribution record not found."
            );

        }


        contributions[index] = {

            ...contributions[index],

            ...updates,

            updatedAt: new Date().toISOString()

        };


        this.saveAll(contributions);

        return contributions[index];

    },


    getSuccessfulByCampaignId(campaignId) {

        return this.getByCampaignId(campaignId).filter(
            contribution =>
                contribution.status === "paid"
        );

    },


    getCampaignTotal(campaignId) {

        return this.getSuccessfulByCampaignId(
            campaignId
        ).reduce(
            (total, contribution) =>
                total + Number(contribution.amount || 0),
            0
        );

    },


    getCampaignCount(campaignId) {

        return this.getSuccessfulByCampaignId(
            campaignId
        ).length;

    }

};

function generateContributionId() {

    return (
        "CON-" +
        Date.now() +
        "-" +
        Math.random().toString(36).substring(2, 8).toUpperCase()
    );

}

const DemoDataSeeder = {

    getCampaignTemplates() {

        return [

            {
                title: "Community Funeral Support",
                type: "funeral",
                description:
                    "A community fundraising campaign to support a family with funeral arrangements and related expenses.",
                targetAmount: 15000,
                minimumContribution: 50
            },

            {
                title: "Sarah & Daniel Wedding",
                type: "wedding",
                description:
                    "Help Sarah and Daniel prepare for their wedding celebration and begin their new life together.",
                targetAmount: 25000,
                minimumContribution: 100
            },

            {
                title: "School Fees Assistance",
                type: "school",
                description:
                    "A fundraising initiative to help learners from families facing financial challenges continue their education.",
                targetAmount: 12000,
                minimumContribution: 50
            },

            {
                title: "Medical Support Fund",
                type: "medical",
                description:
                    "Support a family with medical expenses, treatment costs and essential healthcare needs.",
                targetAmount: 30000,
                minimumContribution: 100
            },

            {
                title: "Clean Water Community Project",
                type: "community",
                description:
                    "Contribute towards improving access to clean and safe water for members of the local community.",
                targetAmount: 20000,
                minimumContribution: 50
            }

        ];

    },


    getSampleContributors() {

        return [

            {
                name: "John Banda",
                email: "john@example.com",
                amount: 250
            },

            {
                name: "Mary Phiri",
                email: "mary@example.com",
                amount: 500
            },

            {
                name: "Peter Mwansa",
                email: "peter@example.com",
                amount: 150
            },

            {
                name: "Grace Zulu",
                email: "grace@example.com",
                amount: 300
            },

            {
                name: "David Tembo",
                email: "david@example.com",
                amount: 200
            }

        ];

    },


    getSeededUsers() {

        try {

            const stored = localStorage.getItem(
                CONTRIBUTION_STORAGE_KEYS.seededUsers
            );

            if (!stored) {
                return [];
            }

            const users = JSON.parse(stored);

            return Array.isArray(users) ? users : [];

        } catch (error) {

            console.error(
                "Failed to read demo seed records:",
                error
            );

            return [];

        }

    },


    markUserAsSeeded(userId) {

        const seededUsers = this.getSeededUsers();

        if (!seededUsers.includes(userId)) {

            seededUsers.push(userId);

            localStorage.setItem(
                CONTRIBUTION_STORAGE_KEYS.seededUsers,
                JSON.stringify(seededUsers)
            );

        }

    },


    seedForUser(user) {

        if (!user) {
            return;
        }

        const userId =
            user.id || user.userId || user.uid;

        if (!userId) {

            console.warn(
                "Demo data was not seeded because the user ID is missing."
            );

            return;

        }


        const seededUsers = this.getSeededUsers();

        if (seededUsers.includes(String(userId))) {
            return;
        }


        const campaigns = this.getStoredCampaigns();

        const contributions = ContributionRepository.getAll();

        const templates = this.getCampaignTemplates();

        const contributors = this.getSampleContributors();

        const now = new Date();

        const startDate = new Date(now);

        startDate.setDate(startDate.getDate() - 7);

        const endDate = new Date(now);

        endDate.setDate(endDate.getDate() + 30);


        const safeUserId = String(userId).replace(
            /[^a-zA-Z0-9_-]/g,
            ""
        );


        templates.forEach((template, campaignIndex) => {

            const campaignId =
                `DEMO-${safeUserId}-${campaignIndex + 1}`;

            const existingCampaign = campaigns.find(
                campaign => campaign.id === campaignId
            );

            if (existingCampaign) {
                return;
            }


            const campaignContributions = contributors.map(
                (contributor, contributorIndex) => {

                    const contributionDate = new Date(now);

                    contributionDate.setDate(
                        contributionDate.getDate() -
                        (contributorIndex + 1)
                    );


                    return {

                        id:
                            `${campaignId}-CON-${contributorIndex + 1}`,

                        campaignId,

                        contributorId: null,

                        contributorName:
                            contributor.name,

                        contributorEmail:
                            contributor.email,

                        amount:
                            contributor.amount,

                        reference:
                            `DEMO-${campaignIndex + 1}-${contributorIndex + 1}`,

                        paymentMethod:
                            "Demo payment",

                        status:
                            "paid",

                        isAnonymous:
                            false,

                        isDemo:
                            true,

                        createdAt:
                            contributionDate.toISOString(),

                        updatedAt:
                            contributionDate.toISOString()

                    };

                }
            );


            const raisedAmount =
                campaignContributions.reduce(
                    (total, contribution) =>
                        total + contribution.amount,
                    0
                );


            const campaign = {

                id: campaignId,

                creatorId: userId,

                title: template.title,

                type: template.type,

                description: template.description,

                targetAmount: template.targetAmount,

                raisedAmount,

                startDate: startDate.toISOString().split("T")[0],

                endDate: endDate.toISOString().split("T")[0],

                minimumContribution:
                    template.minimumContribution,

                allowAnonymous: true,

                status: "active",

                deleted: false,

                isDemo: true,

                createdAt: startDate.toISOString(),

                updatedAt: now.toISOString()

            };


            campaigns.push(campaign);

            contributions.push(...campaignContributions);

        });


        this.saveCampaigns(campaigns);

        ContributionRepository.saveAll(contributions);

        this.markUserAsSeeded(String(userId));


        console.info(
            "ContriEase demonstration data seeded successfully."
        );

    },


    getStoredCampaigns() {

        try {

            const stored = localStorage.getItem(
                CONTRIBUTION_STORAGE_KEYS.campaigns
            );

            if (!stored) {
                return [];
            }

            const campaigns = JSON.parse(stored);

            return Array.isArray(campaigns) ? campaigns : [];

        } catch (error) {

            console.error(
                "Failed to load campaigns for demo seeding:",
                error
            );

            return [];

        }

    },


    saveCampaigns(campaigns) {

        localStorage.setItem(
            CONTRIBUTION_STORAGE_KEYS.campaigns,
            JSON.stringify(campaigns)
        );

    }

};

document.addEventListener(
    "DOMContentLoaded",
    function initializeDemoData() {

        try {

            const storedUser = sessionStorage.getItem("contribution_session") ||
                localStorage.getItem("contribution_session");

            if (!storedUser) {
                return;
            }

            const user = JSON.parse(storedUser);

            DemoDataSeeder.seedForUser(user);

        } catch (error) {

            console.error(
                "ContriEase demo initialization failed:",
                error
            );

        }

    }
);

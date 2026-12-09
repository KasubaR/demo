"use strict";

(() => {
    const user = SessionService.getCurrentUser();

    if (!user || user.id === "USR-DEMO-001") return;

    const page = document.body.dataset.page;
    const params = new URLSearchParams(window.location.search);
    const safe = value => Formatters.escapeHTML(value).replace(/"/g, "&quot;");
    const money = value => Formatters.currency(value);
    const byId = id => document.getElementById(id);
    const newest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
    const sum = list => list.reduce((total, item) => total + Number(item.amount || 0), 0);

    const campaigns = () => CampaignRepository.getAll();
    const contributions = () => ContributionRepository.getAll().sort(newest);
    const mine = () => campaigns().filter(campaign => campaign.creatorId === user.id);
    const titleOf = (list, id) => list.find(campaign => campaign.id === id)?.title || "Removed campaign";

    function percent(campaign) {
        const target = Number(campaign.targetAmount) || 0;
        const raised = Number(campaign.raisedAmount) || 0;
        return target > 0 ? Math.min(Math.round((raised / target) * 100), 100) : 0;
    }

    const statuses = {
        paid: ["Paid", "status-success"],
        pending: ["Pledged", "status-pending"],
        review: ["Awaiting confirmation", "status-pending"],
        rejected: ["Rejected", "status-failed"]
    };

    function badge(status) {
        const [label, style] = statuses[status] || statuses.pending;
        return `<span class="status ${style}">${label}</span>`;
    }

    async function shrinkImage(file) {
        const image = await createImageBitmap(file);
        const scale = Math.min(1, 1000 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext("2d");
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);

        return canvas.toDataURL("image/jpeg", 0.7);
    }

    function fill(id, rows, columns, message) {
        byId(id).innerHTML = rows.length
            ? rows.join("")
            : `<tr><td colspan="${columns}" class="table-empty">${message}</td></tr>`;
    }

    function link(campaign) {
        return `campaign-details.html?id=${encodeURIComponent(campaign.id)}`;
    }

    function card(campaign) {
        return `
            <article class="campaign-card">
                <span class="campaign-category">${safe(campaign.type || "General")}${campaign.status === "cancelled" ? " · Cancelled" : ""}</span>
                <h3>${safe(campaign.title)}</h3>
                <p class="campaign-card-description">${safe(campaign.description)}</p>
                <div class="progress-container">
                    <div class="progress-header">
                        <span>Raised <strong>${money(campaign.raisedAmount)}</strong></span>
                        <span>${percent(campaign)}%</span>
                    </div>
                    <div class="progress-bar">
                        <div class="progress-value" style="width: ${percent(campaign)}%"></div>
                    </div>
                </div>
                <div class="campaign-footer">
                    <span>Goal: ${money(campaign.targetAmount)}</span>
                    <a href="${link(campaign)}" class="text-link">View</a>
                </div>
            </article>`;
    }

    function say(id, text, isError = false) {
        const message = byId(id);
        message.textContent = text;
        message.className = `form-message${isError ? " error" : ""}`;
    }

    function readUsers() {
        return StorageService.getArray(APP_CONFIG.storage.users);
    }

    async function hash(text) {
        const buffer = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return [...new Uint8Array(buffer)].map(byte => byte.toString(16).padStart(2, "0")).join("");
    }

    const pages = {
        contributions() {
            const list = campaigns();
            const records = contributions().filter(item => item.contributorId === user.id);
            const paid = records.filter(item => item.status === "paid");
            const pledged = records.filter(item => item.status === "pending");

            byId("paidTotal").textContent = money(sum(paid));
            byId("pledgedTotal").textContent = money(sum(pledged));
            byId("recordCount").textContent = records.length;

            const draw = () => {
                const status = byId("statusFilter").value;
                const rows = records
                    .filter(item => status === "all" || item.status === status)
                    .map(item => `
                        <tr>
                            <td><a class="text-link" href="campaign-details.html?id=${encodeURIComponent(item.campaignId)}">${safe(titleOf(list, item.campaignId))}</a></td>
                            <td>${safe(item.reference)}</td>
                            <td>${safe(item.paymentMethod)}</td>
                            <td><strong>${money(item.amount)}</strong></td>
                            <td>${Formatters.date(item.createdAt)}</td>
                            <td>${badge(item.status)}</td>
                        </tr>`);
                fill("rows", rows, 6, "No contributions yet. Open a campaign to record one.");
            };

            byId("statusFilter").addEventListener("change", draw);
            draw();
        },

        transactions() {
            const list = campaigns();
            const myIds = new Set(mine().map(campaign => campaign.id));
            const records = contributions()
                .filter(item => item.contributorId === user.id || myIds.has(item.campaignId))
                .map(item => ({
                    ...item,
                    direction: item.contributorId === user.id ? "given" : "received",
                    who: item.isAnonymous ? "Anonymous" : item.contributorName,
                    campaign: titleOf(list, item.campaignId)
                }));
            const paid = records.filter(item => item.status === "paid");

            byId("receivedTotal").textContent = money(sum(paid.filter(item => myIds.has(item.campaignId))));
            byId("givenTotal").textContent = money(sum(paid.filter(item => item.direction === "given")));
            byId("recordCount").textContent = records.length;

            const draw = () => {
                const direction = byId("directionFilter").value;
                const search = byId("searchInput").value.trim().toLowerCase();
                const rows = records
                    .filter(item => direction === "all" || item.direction === direction)
                    .filter(item => `${item.who} ${item.campaign} ${item.reference}`.toLowerCase().includes(search))
                    .map(item => `
                        <tr>
                            <td>${Formatters.date(item.createdAt)}</td>
                            <td>${safe(item.who)}</td>
                            <td>${safe(item.campaign)}</td>
                            <td>${item.direction === "given" ? "Given" : "Received"}</td>
                            <td><strong>${money(item.amount)}</strong></td>
                            <td>${badge(item.status)}</td>
                        </tr>`);
                fill("rows", rows, 6, "No transactions found.");
            };

            byId("directionFilter").addEventListener("change", draw);
            byId("searchInput").addEventListener("input", draw);
            draw();
        },

        reports() {
            const list = mine();
            const records = contributions();
            const raised = list.reduce((total, campaign) => total + Number(campaign.raisedAmount || 0), 0);
            const target = list.reduce((total, campaign) => total + Number(campaign.targetAmount || 0), 0);

            byId("campaignCount").textContent = list.length;
            byId("raisedTotal").textContent = money(raised);
            byId("targetTotal").textContent = money(target);
            byId("progressTotal").textContent = `${target ? Math.round((raised / target) * 100) : 0}%`;

            fill("rows", list.map(campaign => `
                <tr>
                    <td><a class="text-link" href="${link(campaign)}">${safe(campaign.title)}</a></td>
                    <td>${records.filter(item => item.campaignId === campaign.id && item.status === "paid").length}</td>
                    <td>${money(campaign.raisedAmount)}</td>
                    <td>${money(campaign.targetAmount)}</td>
                    <td>
                        <div class="progress-bar"><div class="progress-value" style="width: ${percent(campaign)}%"></div></div>
                        <small>${percent(campaign)}%</small>
                    </td>
                </tr>`), 5, "Create a campaign to see a report.");

            const types = {};
            list.forEach(campaign => {
                const type = campaign.type || "other";
                types[type] = (types[type] || 0) + Number(campaign.raisedAmount || 0);
            });

            byId("typeBars").innerHTML = Object.entries(types)
                .sort((a, b) => b[1] - a[1])
                .map(([type, amount]) => `
                    <div class="type-row">
                        <div class="progress-header">
                            <span class="capital">${safe(type)}</span>
                            <strong>${money(amount)}</strong>
                        </div>
                        <div class="progress-bar"><div class="progress-value" style="width: ${raised ? (amount / raised) * 100 : 0}%"></div></div>
                    </div>`)
                .join("") || "<p>Nothing to show yet.</p>";

            byId("printButton").addEventListener("click", () => window.print());
        },

        "joined-campaigns"() {
            const given = new Set(contributions().filter(item => item.contributorId === user.id).map(item => item.campaignId));
            const others = campaigns().filter(campaign => campaign.creatorId !== user.id);
            const joined = others.filter(campaign => given.has(campaign.id) || campaign.members?.includes(user.id));
            const open = others.filter(campaign => !joined.includes(campaign) && campaign.status === "active");

            const draw = (id, list, message) => {
                byId(id).innerHTML = list.length
                    ? list.map(card).join("")
                    : `<div class="empty-state"><p>${message}</p></div>`;
            };

            draw("joinedList", joined, "You have not joined another person's campaign yet.");
            draw("openList", open, "No other campaigns are saved in this browser.");
        },

        "campaign-details"() {
            const id = params.get("id");
            const campaign = campaigns().find(item => item.id === id);

            if (!campaign) {
                byId("campaignView").hidden = true;
                byId("missingView").hidden = false;
                return;
            }

            const minimum = Number(campaign.minimumContribution) || 0;
            const form = byId("contributionForm");

            const draw = () => {
                const current = campaigns().find(item => item.id === id);
                const records = contributions().filter(item => item.campaignId === id);

                byId("campaignTitle").textContent = current.title;
                byId("campaignType").textContent = current.type || "General";
                byId("campaignDescription").textContent = current.description || "";
                byId("raisedAmount").textContent = money(current.raisedAmount);
                byId("targetAmount").textContent = money(current.targetAmount);
                byId("minimumAmount").textContent = money(minimum);
                byId("endDate").textContent = current.endDate ? Formatters.date(current.endDate) : "No end date";
                byId("progressBar").style.width = `${percent(current)}%`;
                byId("progressText").textContent = `${percent(current)}% of the goal`;

                const active = current.status === "active";

                form.hidden = !active;
                byId("closedNote").hidden = active;
                byId("closedNote").textContent = current.status === "cancelled"
                    ? "This campaign was cancelled. It is no longer taking contributions."
                    : "This campaign is no longer taking contributions.";
                byId("cancelButton").hidden = !isOrganiser || !active;

                fill("rows", records.map(item => `
                    <tr>
                        <td>${safe(item.isAnonymous ? "Anonymous" : item.contributorName)}</td>
                        <td>${safe(item.paymentMethod)}</td>
                        <td><strong>${money(item.amount)}</strong></td>
                        <td>${Formatters.date(item.createdAt)}</td>
                        <td>${proofCell(item)}</td>
                        <td>${badge(item.status)}${reviewButtons(item)}</td>
                    </tr>`), 6, "No contributions recorded yet.");
            };

            const isOrganiser = campaign.creatorId === user.id;

            const proofCell = item => {
                if (!isOrganiser && item.contributorId !== user.id) return "—";

                const view = item.proofImage
                    ? `<button type="button" class="text-link proof-action" data-view="${safe(item.id)}">View</button>`
                    : "";

                return `${safe(item.transactionId || "—")} ${view}`;
            };

            const reviewButtons = item => isOrganiser && item.status === "review"
                ? `<div class="review-actions">
                       <button type="button" class="button button-primary" data-id="${safe(item.id)}" data-decision="paid">Confirm</button>
                       <button type="button" class="button button-secondary" data-id="${safe(item.id)}" data-decision="rejected">Reject</button>
                   </div>`
                : "";

            const decide = (recordId, decision) => {
                const records = ContributionRepository.getAll();
                const record = records.find(item => item.id === recordId);

                if (!record || record.status !== "review") return;

                record.status = decision;
                record.updatedAt = new Date().toISOString();
                StorageService.setArray(APP_CONFIG.storage.contributions, records);

                if (decision === "paid") {
                    const all = StorageService.getArray(APP_CONFIG.storage.campaigns);
                    const stored = all.find(item => item.id === id);
                    stored.raisedAmount = (Number(stored.raisedAmount) || 0) + Number(record.amount);
                    StorageService.setArray(APP_CONFIG.storage.campaigns, all);
                }

                draw();
            };

            byId("rows").addEventListener("click", event => {
                const button = event.target.closest("button");

                if (!button) return;

                if (button.dataset.decision && isOrganiser) {
                    decide(button.dataset.id, button.dataset.decision);
                } else if (button.dataset.view) {
                    const record = ContributionRepository.getAll()
                        .find(item => item.id === button.dataset.view);

                    ModalController.open({
                        overline: `Transaction ID: ${record.transactionId || "none"}`,
                        title: "Proof of payment",
                        content: `<img class="proof-image" src="${safe(record.proofImage)}" alt="Proof of payment">`
                    });
                }
            });

            const needsProof = () => byId("statusInput").value === "paid"
                && byId("methodInput").value !== "Cash";

            const proofDialog = byId("proofDialog");
            const missingProof = "Enter the transaction ID and attach your proof of payment.";
            const hasProof = () => {
                const transaction = Boolean(byId("transactionInput").value.trim());
                const file = Boolean(byId("proofInput").files[0]);
                return isOrganiser ? transaction || file : transaction && file;
            };

            const showFields = () => {
                byId("proofRow").hidden = byId("statusInput").value !== "paid";
                byId("proofStatus").textContent = hasProof()
                    ? `Proof added: ${byId("proofInput").files[0]?.name || byId("transactionInput").value.trim()}`
                    : "No proof of payment added.";
                byId("openProof").textContent = hasProof() ? "Change proof" : "Upload proof of payment";
                byId("reviewNote").hidden = isOrganiser || byId("statusInput").value !== "paid";
            };

            const openProof = (message = "") => {
                byId("proofMessage").textContent = message;
                proofDialog.showModal();
            };

            const choosePayment = () => {
                showFields();
            };

            const saveProof = () => {
                if (isOrganiser || hasProof()) {
                    proofDialog.close();
                } else {
                    byId("proofMessage").textContent = missingProof;
                }
            };

            byId("methodInput").addEventListener("change", choosePayment);
            byId("statusInput").addEventListener("change", choosePayment);
            byId("openProof").addEventListener("click", () => openProof());
            byId("saveProof").addEventListener("click", saveProof);
            byId("closeProof").addEventListener("click", () => proofDialog.close());
            proofDialog.addEventListener("close", showFields);
            byId("transactionInput").addEventListener("keydown", event => {
                if (event.key !== "Enter") return;
                event.preventDefault();
                saveProof();
            });
            showFields();

            byId("anonymousRow").hidden = !campaign.allowAnonymous;
            byId("amountInput").min = Math.max(minimum, 1);

            const cancelCampaign = () => {
                const all = StorageService.getArray(APP_CONFIG.storage.campaigns);
                const stored = all.find(item => item.id === id);

                stored.status = "cancelled";
                stored.updatedAt = new Date().toISOString();
                StorageService.setArray(APP_CONFIG.storage.campaigns, all);

                ModalController.close();
                draw();
            };

            byId("cancelButton").addEventListener("click", () => {
                ModalController.open({
                    overline: "Cancel campaign",
                    title: "Cancel this campaign?",
                    content: "<p>It will stop taking contributions. Existing records are kept. This cannot be undone.</p>",
                    footer: `<button type="button" class="button button-secondary" id="keepCampaign">Keep campaign</button>
                             <button type="button" class="button button-primary" id="confirmCancel">Cancel campaign</button>`
                });
                byId("keepCampaign").addEventListener("click", () => ModalController.close());
                byId("confirmCancel").addEventListener("click", cancelCampaign);
            });

            let saving = false;

            form.addEventListener("submit", async event => {
                event.preventDefault();

                if (saving || campaigns().find(item => item.id === id)?.status !== "active") return;

                const amount = Number(byId("amountInput").value);

                if (!Number.isFinite(amount) || amount <= 0 || amount < minimum) {
                    say("formMessage", `Enter an amount of at least ${money(Math.max(minimum, 1))}.`, true);
                    return;
                }

                let status = byId("statusInput").value;
                let transactionId = "";
                let proofImage = "";

                const gaveProof = Boolean(byId("proofInput").files[0] || byId("transactionInput").value.trim());
                if (needsProof() || (status === "paid" && gaveProof)) {
                    transactionId = byId("transactionInput").value.trim();
                    const file = byId("proofInput").files[0];

                    if (!isOrganiser && !hasProof()) {
                        say("formMessage", missingProof, true);
                        openProof(missingProof);
                        return;
                    }

                    if (file) {
                        saving = true;
                        try {
                            proofImage = await shrinkImage(file);
                        } catch (error) {
                            say("formMessage", "That file could not be read. Use a JPG, PNG or WebP image.", true);
                            return;
                        } finally {
                            saving = false;
                        }
                    }
                }

                if (status === "paid" && !isOrganiser) status = "review";

                const now = new Date().toISOString();
                const records = ContributionRepository.getAll();

                records.push({
                    id: `CON-${Date.now()}`,
                    campaignId: id,
                    contributorId: user.id,
                    contributorName: user.fullName || user.firstName,
                    contributorEmail: user.email || "",
                    amount,
                    reference: `CE-${Date.now().toString().slice(-8)}`,
                    paymentMethod: byId("methodInput").value,
                    status,
                    transactionId,
                    proofImage,
                    isAnonymous: Boolean(campaign.allowAnonymous && byId("anonymousInput").checked),
                    createdAt: now,
                    updatedAt: now
                });

                if (!StorageService.setArray(APP_CONFIG.storage.contributions, records)) {
                    say("formMessage", "Could not save. Browser storage may be full.", true);
                    return;
                }

                const all = StorageService.getArray(APP_CONFIG.storage.campaigns);
                const stored = all.find(item => item.id === id);

                if (status === "paid") {
                    stored.raisedAmount = (Number(stored.raisedAmount) || 0) + amount;
                }
                if (stored.creatorId !== user.id) {
                    stored.members = [...new Set([...(stored.members || []), user.id])];
                }
                StorageService.setArray(APP_CONFIG.storage.campaigns, all);

                form.reset();
                showFields();
                say("formMessage", status === "review"
                    ? `Sent ${money(amount)} to the organiser for confirmation.`
                    : `Saved ${money(amount)} to this campaign.`);
                draw();
            });

            draw();
        },

        profile() {
            const account = readUsers().find(item => item.id === user.id) || user;

            byId("firstNameInput").value = account.firstName || "";
            byId("lastNameInput").value = account.lastName || "";
            byId("emailInput").value = account.email || "";
            byId("phoneInput").value = account.phone || "";
            byId("memberSince").textContent = Formatters.date(account.createdAt);

            byId("profileForm").addEventListener("submit", event => {
                event.preventDefault();

                const firstName = byId("firstNameInput").value.trim();
                const lastName = byId("lastNameInput").value.trim();
                const phone = byId("phoneInput").value.trim();
                const namePattern = /^[A-Za-zÀ-ÖØ-öø-ÿ' -]{2,50}$/;

                if (!namePattern.test(firstName) || !namePattern.test(lastName)) {
                    say("formMessage", "Enter your first and last name using letters only.", true);
                    return;
                }
                if (!/^\+?[0-9]{9,15}$/.test(phone.replace(/[\s()-]/g, ""))) {
                    say("formMessage", "Enter a valid phone number.", true);
                    return;
                }

                const users = readUsers();
                const stored = users.find(item => item.id === user.id);

                if (!stored) {
                    say("formMessage", "Your account was not found in this browser.", true);
                    return;
                }

                const changes = { firstName, lastName, fullName: `${firstName} ${lastName}` };
                Object.assign(stored, changes, { phone, updatedAt: new Date().toISOString() });
                StorageService.setArray(APP_CONFIG.storage.users, users);

                Object.assign(user, changes);
                const store = sessionStorage.getItem(APP_CONFIG.storage.session) ? sessionStorage : localStorage;
                store.setItem(APP_CONFIG.storage.session, JSON.stringify(user));

                DashboardController.loadUserInformation(user);
                say("formMessage", "Profile saved.");
            });
        },

        settings() {
            byId("passwordForm").addEventListener("submit", async event => {
                event.preventDefault();

                const current = byId("currentPassword").value;
                const next = byId("newPassword").value;
                const users = readUsers();
                const stored = users.find(item => item.id === user.id);

                if (!stored || await hash(current) !== stored.passwordHash) {
                    say("formMessage", "Your current password is not correct.", true);
                    return;
                }
                if (next.length < 8 || next.length > 100) {
                    say("formMessage", "Use at least 8 characters for the new password.", true);
                    return;
                }
                if (next !== byId("confirmPassword").value) {
                    say("formMessage", "The new passwords do not match.", true);
                    return;
                }

                stored.passwordHash = await hash(next);
                stored.updatedAt = new Date().toISOString();
                StorageService.setArray(APP_CONFIG.storage.users, users);

                event.target.reset();
                say("formMessage", "Password changed.");
            });
        }
    };

    pages[page]?.();
})();

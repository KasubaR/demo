"use strict";

// Made-up campaigns for the public demo. Nothing here is saved or sent.
(() => {
    const campaigns = [
        { title: "Community Funeral Support", image: "faith", target: 15000, raised: 6200, minimum: 50,
          text: "Support a family with funeral arrangements and related expenses." },
        { title: "Sarah & Daniel Wedding", image: "celebrations", target: 25000, raised: 11500, minimum: 100,
          text: "Help Sarah and Daniel prepare for their wedding celebration." },
        { title: "School Fees Assistance", image: "youth", target: 12000, raised: 4300, minimum: 50,
          text: "Help learners from struggling families continue their education." },
        { title: "Medical Support Fund", image: "medical", target: 30000, raised: 9800, minimum: 100,
          text: "Support a family with treatment costs and healthcare needs." },
        { title: "Clean Water Community Project", image: "community", target: 20000, raised: 7400, minimum: 50,
          text: "Improve access to clean and safe water in the community." }
    ];

    const byId = id => document.getElementById(id);
    const money = value => `K ${value.toLocaleString("en-ZM")}`;
    const form = byId("demoForm");

    let selected = null;
    let pending = null;

    function drawList() {
        byId("demoList").innerHTML = campaigns.map((campaign, index) => {
            const percent = Math.min(Math.round((campaign.raised / campaign.target) * 100), 100);

            return `
                <article class="gallery-card demo-card">
                    <img src="images/gallery/${campaign.image}.jpg" alt="">
                    <div class="demo-body">
                        <strong>${campaign.title}</strong>
                        <p>${campaign.text}</p>
                        <div class="demo-bar"><span style="width: ${percent}%"></span></div>
                        <small>${money(campaign.raised)} of ${money(campaign.target)} (${percent}%)</small>
                        <button type="button" class="button button-small button-primary" data-index="${index}">Contribute</button>
                    </div>
                </article>`;
        }).join("");
    }

    function clearReview() {
        const preview = byId("demoPreview");

        if (preview.src) URL.revokeObjectURL(preview.src);
        preview.removeAttribute("src");
        preview.hidden = true;
        byId("demoReview").hidden = true;
        pending = null;
    }

    function showProofFields() {
        byId("demoProofFields").hidden = byId("demoMethod").value === "Cash";
    }

    byId("demoList").addEventListener("click", event => {
        const button = event.target.closest("[data-index]");

        if (!button) return;

        selected = campaigns[button.dataset.index];
        form.reset();
        clearReview();
        showProofFields();

        byId("demoTitle").textContent = selected.title;
        byId("demoAmount").value = selected.minimum;
        byId("demoMessage").textContent = "";
        byId("demoPanel").hidden = false;
        byId("demoPanel").scrollIntoView({ behavior: "smooth" });
    });

    byId("demoMethod").addEventListener("change", showProofFields);

    form.addEventListener("submit", event => {
        event.preventDefault();

        const amount = Number(byId("demoAmount").value);
        const method = byId("demoMethod").value;
        const transaction = byId("demoTransaction").value.trim();
        const file = byId("demoFile").files[0];
        const message = byId("demoMessage");

        if (!Number.isFinite(amount) || amount < selected.minimum) {
            message.textContent = `Enter at least ${money(selected.minimum)}.`;
            return;
        }
        if (method !== "Cash" && (!transaction || !file)) {
            message.textContent = "Add a made-up transaction ID and a test picture.";
            return;
        }

        clearReview();
        pending = { campaign: selected, amount };
        message.textContent = "Demo contribution awaiting confirmation.";

        byId("demoSummary").textContent = method === "Cash"
            ? `${money(amount)} in cash`
            : `${money(amount)} by ${method.toLowerCase()}, transaction ID ${transaction}`;

        if (method !== "Cash") {
            byId("demoPreview").src = URL.createObjectURL(file);
            byId("demoPreview").hidden = false;
        }

        byId("demoStatus").textContent = "Awaiting confirmation";
        byId("demoActions").hidden = false;
        byId("demoReview").hidden = false;
    });

    function decide(confirmed) {
        if (!pending) return;

        if (confirmed) {
            pending.campaign.raised += pending.amount;
            drawList();
        }

        byId("demoStatus").textContent = confirmed
            ? "Confirmed. The campaign total has gone up."
            : "Rejected. The campaign total has not changed.";
        byId("demoMessage").textContent = "";
        byId("demoActions").hidden = true;
        pending = null;
    }

    byId("demoConfirm").addEventListener("click", () => decide(true));
    byId("demoReject").addEventListener("click", () => decide(false));

    drawList();
})();

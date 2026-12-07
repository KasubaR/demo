document.getElementById("contactForm").addEventListener("submit", event => {
    event.preventDefault();

    const name = document.getElementById("contactName").value.trim();

    document.getElementById("contactResult").textContent =
        `Thank you${name ? `, ${name}` : ""}. This is a demonstration, so your message was not sent.`;

    event.target.reset();
});

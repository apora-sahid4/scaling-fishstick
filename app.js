/* Shared App Logic: Theme, Language Switcher, Profile Sync, Notice Board, Nova AI */

const translations = {
    bn: {
        nav_home: "হোম",
        nav_posts: "পোস্ট",
        nav_shop: "শপ",
        nav_payment: "পেমেন্ট",
        nav_tools: "টুলস",
        nav_chat: "গ্রুপ চ্যাট",
        nav_profile: "প্রোফাইল",
        nav_contact: "যোগাযোগ",
        hero_title: "স্বাগতম <span>পাইটু ৪২০</span>-এর অফিশিয়াল ডিজিটাল প্ল্যাটফর্মে",
        hero_desc: "এটি আমার ব্যক্তিগত ওয়েবসাইট, ব্লগ ও অনলাইন স্টোর। প্রতিটি সুবিধা আলাদা আলাদা পাতায় সুন্দরভাবে সাজানো রয়েছে।",
        btn_shop: "🛒 প্রোডাক্ট শপ",
        btn_chat: "💬 গ্রুপ চ্যাট",
        btn_tools: "🧮 নোট ও ক্যালকুলেটর"
    },
    en: {
        nav_home: "Home",
        nav_posts: "Posts",
        nav_shop: "Shop",
        nav_payment: "Payment",
        nav_tools: "Tools",
        nav_chat: "Group Chat",
        nav_profile: "Profile",
        nav_contact: "Contact",
        hero_title: "Welcome to <span>Paitu 420</span> Official Digital Platform",
        hero_desc: "This is my personal website, blog, and online store. Every feature is cleanly organized into separate pages.",
        btn_shop: "🛒 Product Shop",
        btn_chat: "💬 Group Chat",
        btn_tools: "🧮 Notes & Calculator"
    }
};

document.addEventListener("DOMContentLoaded", () => {
    const savedTheme = localStorage.getItem("paitu_theme") || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const themeSelect = document.getElementById("theme-switcher");
    if (themeSelect) themeSelect.value = savedTheme;

    const savedLang = localStorage.getItem("paitu_lang") || "bn";
    const langSelect = document.getElementById("lang-switcher");
    if (langSelect) langSelect.value = savedLang;
    applyLanguage(savedLang);

    syncHeaderProfile();
    loadNoticeBoard();
    injectNovaWidget();
    checkOfflineNotice();
});

function changeLanguage(lang) {
    localStorage.setItem("paitu_lang", lang);
    applyLanguage(lang);
    showToast(lang === "en" ? "Language switched to English!" : "ভাষা বাংলায় পরিবর্তন করা হয়েছে!");
}

function applyLanguage(lang) {
    const dict = translations[lang] || translations.bn;
    document.querySelectorAll("[data-i18n]").forEach(el => {
        const key = el.getAttribute("data-i18n");
        if (dict[key]) el.innerHTML = dict[key];
    });
}

function syncHeaderProfile() {
    const raw = localStorage.getItem("paitu_profile");
    const navBtn = document.getElementById("header-profile-btn");
    if (!navBtn || !raw) return;
    try {
        const p = JSON.parse(raw);
        const img = navBtn.querySelector("img");
        const span = navBtn.querySelector("span");
        if (img && p.avatar) img.src = p.avatar;
        if (span) span.innerText = p.name ? p.name.split(" ")[0] : "প্রোফাইল";
    } catch (e) {}
}

function loadNoticeBoard() {
    const el = document.getElementById("live-notice-text");
    if (!el) return;
    const saved = localStorage.getItem("paitu_notice");
    /* [এখানে আপনার ডিফল্ট নোটিশ পরিবর্তন করতে পারেন] */
    el.innerText = saved || "স্বাগতম! আমাদের নতুন মাল্টি-পেজ ওয়েবসাইট, গ্রুপ চ্যাট ও Nova AI হেল্প সার্ভিস এখন চালু রয়েছে।";
}

function checkOfflineNotice() {
    window.addEventListener("offline", () => showToast("You are offline — saved notes & notices still work."));
    window.addEventListener("online", () => showToast("Internet connection restored!"));
    if (!sessionStorage.getItem("paitu_welcome_notified")) {
        const notice = localStorage.getItem("paitu_notice");
        if (notice) setTimeout(() => showToast("📢 Notice: " + notice), 1200);
        sessionStorage.setItem("paitu_welcome_notified", "1");
    }
}

function changeTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("paitu_theme", theme);
    showToast("Theme updated!");
}

function toggleMenu() {
    const nav = document.getElementById("main-nav");
    if (nav) nav.classList.toggle("open");
}

function showToast(message) {
    let toast = document.getElementById("toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "toast";
        document.body.appendChild(toast);
    }
    toast.innerText = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3500);
}

function copyText(text) {
    if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => showToast("Copied: " + text));
    } else {
        showToast("Number: " + text);
    }
}

function injectNovaWidget() {
    const fab = document.createElement("button");
    fab.className = "nova-fab";
    fab.innerHTML = "💬 Help / Nova AI";
    fab.onclick = () => document.getElementById("nova-popup").classList.toggle("open");

    const popup = document.createElement("div");
    popup.id = "nova-popup";
    popup.className = "nova-popup";
    popup.innerHTML = `
        <div class="nova-head">
            <span>🤖 Nova AI Help</span>
            <button onclick="document.getElementById('nova-popup').classList.remove('open')" style="background:none;border:none;color:var(--text-main);font-size:1.1rem;cursor:pointer;">✕</button>
        </div>
        <div id="nova-messages" class="nova-messages">
            <div class="nova-msg ai">Hello! I am Nova AI. How can I help you today?</div>
        </div>
        <div class="nova-input">
            <input type="text" id="nova-input" placeholder="Ask a question..." onkeypress="if(event.key==='Enter') sendNovaMsg()">
            <button class="btn btn-primary" style="padding:8px 14px;" onclick="sendNovaMsg()">Send</button>
        </div>
    `;
    document.body.appendChild(fab);
    document.body.appendChild(popup);
}

function sendNovaMsg() {
    const input = document.getElementById("nova-input");
    const text = input.value.trim();
    if (!text) return;

    const box = document.getElementById("nova-messages");
    const uDiv = document.createElement("div");
    uDiv.className = "nova-msg user";
    uDiv.innerText = text;
    box.appendChild(uDiv);
    input.value = "";
    box.scrollTop = box.scrollHeight;

    let reply = "Thank you! Your message has been saved for the Admin.";
    const low = text.toLowerCase();
    if (low.includes("hi") || low.includes("hello") || low.includes("হ্যালো")) {
        reply = "Hello! How can I assist you on Paitu 420?";
    } else if (low.includes("payment") || low.includes("bkash") || low.includes("পেমেন্ট")) {
        reply = "Please visit the Payment page for bKash, Nagad, and Rocket numbers.";
    } else if (low.includes("shop") || low.includes("order") || low.includes("অর্ডার")) {
        reply = "Check out our Shop page to browse all available products and services.";
    }

    setTimeout(() => {
        const aDiv = document.createElement("div");
        aDiv.className = "nova-msg ai";
        aDiv.innerText = reply;
        box.appendChild(aDiv);
        box.scrollTop = box.scrollHeight;
        saveNovaChatLog(text, reply);
    }, 500);
}

function saveNovaChatLog(userText, aiReply) {
    const logs = JSON.parse(localStorage.getItem("paitu_nova_chats") || "[]");
    const uRaw = localStorage.getItem("paitu_profile");
    const userName = uRaw ? JSON.parse(uRaw).name : "Guest User";
    logs.push({
        user: userName,
        question: userText,
        reply: aiReply,
        time: new Date().toLocaleString()
    });
    localStorage.setItem("paitu_nova_chats", JSON.stringify(logs));
}

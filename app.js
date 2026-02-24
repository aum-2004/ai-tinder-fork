// app.js
// Plain global JS, no modules.

// -------------------
// Data generator
// -------------------
const TAGS = [
  "Coffee","Hiking","Movies","Live Music","Board Games","Cats","Dogs","Traveler",
  "Foodie","Tech","Art","Runner","Climbing","Books","Yoga","Photography"
];
const FIRST_NAMES = [
  "Alex","Sam","Jordan","Taylor","Casey","Avery","Riley","Morgan","Quinn","Cameron",
  "Jamie","Drew","Parker","Reese","Emerson","Rowan","Shawn","Harper","Skyler","Devon"
];
const CITIES = [
  "Brooklyn","Manhattan","Queens","Jersey City","Hoboken","Astoria",
  "Williamsburg","Bushwick","Harlem","Lower East Side"
];
const JOBS = [
  "Product Designer","Software Engineer","Data Analyst","Barista","Teacher",
  "Photographer","Architect","Chef","Nurse","Marketing Manager","UX Researcher"
];
const BIOS = [
  "Weekend hikes and weekday lattes.",
  "Dog parent. Amateur chef. Karaoke enthusiast.",
  "Trying every taco in the city — for science.",
  "Bookstore browser and movie quote machine.",
  "Gym sometimes, Netflix always.",
  "Looking for the best slice in town.",
  "Will beat you at Mario Kart.",
  "Currently planning the next trip."
];

const UNSPLASH_SEEDS = [
  "1515462277126-2b47b9fa09e6",
  "1520975916090-3105956dac38",
  "1519340241574-2cec6aef0c01",
  "1554151228-14d9def656e4",
  "1548142813-c348350df52b",
  "1517841905240-472988babdf9",
  "1535713875002-d1d0cf377fde",
  "1545996124-0501ebae84d0",
  "1524504388940-b1c1722653e1",
  "1531123897727-8f129e1688ce",
];

function sample(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function pickTags() { return Array.from(new Set(Array.from({length:4}, ()=>sample(TAGS)))); }
function imgFor(seed) {
  return `https://images.unsplash.com/photo-${seed}?auto=format&fit=crop&w=1200&q=80`;
}

// Multiple photos per profile
function generateProfiles(count = 12) {
  const profiles = [];
  for (let i = 0; i < count; i++) {
    profiles.push({
      id: `p_${i}_${Date.now().toString(36)}`,
      name: sample(FIRST_NAMES),
      age: 18 + Math.floor(Math.random() * 22),
      city: sample(CITIES),
      title: sample(JOBS),
      bio: sample(BIOS),
      tags: pickTags(),
      photos: [
        imgFor(sample(UNSPLASH_SEEDS)),
        imgFor(sample(UNSPLASH_SEEDS)),
        imgFor(sample(UNSPLASH_SEEDS))
      ],
      photoIndex: 0
    });
  }
  return profiles;
}

// -------------------
// UI rendering
// -------------------
const deckEl = document.getElementById("deck");
const shuffleBtn = document.getElementById("shuffleBtn");
const likeBtn = document.getElementById("likeBtn");
const nopeBtn = document.getElementById("nopeBtn");
const superLikeBtn = document.getElementById("superLikeBtn");

let profiles = [];

function renderDeck() {
  deckEl.setAttribute("aria-busy", "true");
  deckEl.innerHTML = "";

  profiles.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = p.id;

    const img = document.createElement("img");
    img.className = "card__media";
    img.src = p.photos[p.photoIndex];
    img.alt = `${p.name} — profile photo`;

    const body = document.createElement("div");
    body.className = "card__body";

    const titleRow = document.createElement("div");
    titleRow.className = "title-row";
    titleRow.innerHTML = `
      <h2 class="card__title">${p.name}</h2>
      <span class="card__age">${p.age}</span>
    `;

    const meta = document.createElement("div");
    meta.className = "card__meta";
    meta.textContent = `${p.title} • ${p.city}`;

    const chips = document.createElement("div");
    chips.className = "card__chips";
    p.tags.forEach((t) => {
      const c = document.createElement("span");
      c.className = "chip";
      c.textContent = t;
      chips.appendChild(c);
    });

    body.appendChild(titleRow);
    body.appendChild(meta);
    body.appendChild(chips);

    card.appendChild(img);
    card.appendChild(body);

    deckEl.appendChild(card);
  });

  deckEl.removeAttribute("aria-busy");
  attachCardInteraction();
}

function resetDeck() {
  profiles = generateProfiles(12);
  renderDeck();
}

// -------------------
// Swipe + Double Tap Logic
// -------------------
let startX = 0;
let startY = 0;
let lastTap = 0;
const threshold = 80;
let isAnimating = false;   // ✅ Concurrency guard

function getTopCard() {
  return deckEl.querySelector(".card:last-child");
}

function removeTopCard(direction) {
  const card = getTopCard();

  if (!card || isAnimating) return;  // ✅ Prevent concurrent removals
  isAnimating = true;

  card.style.transition = "transform 0.4s ease, opacity 0.4s ease";

  if (direction === "right") {
    card.style.transform = "translateX(500px) rotate(20deg)";
  } else if (direction === "left") {
    card.style.transform = "translateX(-500px) rotate(-20deg)";
  } else if (direction === "up") {
    card.style.transform = "translateY(-500px)";
  }

  card.style.opacity = "0";

  setTimeout(() => {
    card.remove();
    isAnimating = false;          // ✅ Release guard
    attachCardInteraction();      // Reattach safely
  }, 400);
}

function like() {
  console.log("Liked");
  removeTopCard("right");
}

function reject() {
  console.log("Rejected");
  removeTopCard("left");
}

function superLike() {
  console.log("Super Liked");
  removeTopCard("up");
}

function nextPhoto(card) {
  const profileId = card.dataset.id;
  const profile = profiles.find(p => p.id === profileId);
  if (!profile) return;

  profile.photoIndex = (profile.photoIndex + 1) % profile.photos.length;
  const img = card.querySelector(".card__media");
  img.src = profile.photos[profile.photoIndex];
}

function attachCardInteraction() {
  const card = getTopCard();
  if (!card) return;

  card.addEventListener("pointerdown", (e) => {
    card.setPointerCapture(e.pointerId);

    startX = e.clientX;
    startY = e.clientY;

    const now = Date.now();
    if (now - lastTap < 300) {
      nextPhoto(card);
    }
    lastTap = now;
  });

  card.addEventListener("pointerup", (e) => {
    card.releasePointerCapture(e.pointerId);

    const deltaX = e.clientX - startX;
    const deltaY = e.clientY - startY;

    if (deltaX > threshold) {
      like();
    } else if (deltaX < -threshold) {
      reject();
    } else if (deltaY < -threshold) {
      superLike();
    }
  });

  card.addEventListener("pointercancel", (e) => {
    card.releasePointerCapture(e.pointerId);
  });
}

// -------------------
// Button Controls
// -------------------
likeBtn.addEventListener("click", like);
nopeBtn.addEventListener("click", reject);
superLikeBtn.addEventListener("click", superLike);
shuffleBtn.addEventListener("click", resetDeck);

// Boot
resetDeck();
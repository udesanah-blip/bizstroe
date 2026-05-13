// ────────────────────────────────────────────────────────────────────────────
// VAULTED Store — TypeScript App
// ────────────────────────────────────────────────────────────────────────────

// ─── TYPES ───────────────────────────────────────────────────────────────────

interface GoogleUser {
  name: string;
  email: string;
  picture: string;
  sub: string;
}

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  emoji: string;
  badge?: string;
  createdAt: number;
}

type ProductCategory = "Digital" | "Physical" | "Service" | "Bundle" | "Course";

// ─── STORE STATE ──────────────────────────────────────────────────────────────

class StoreApp {
  private currentUser: GoogleUser | null = null;
  private products: Product[] = [];
  private activeCategory: string = "All";
  private editingId: string | null = null;

  // ── Google Sign-In Client ID ─────────────────────────────────────────────
  // Replace with your own: https://console.cloud.google.com
  private readonly GOOGLE_CLIENT_ID =
    "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

  // ─── INIT ─────────────────────────────────────────────────────────────────

  init(): void {
    this.loadProducts();
    this.loadUser();
    this.renderGoogleSignIn();
    this.bindEvents();
    this.renderStore();
    this.updateAuthUI();
  }

  // ─── PERSISTENCE ──────────────────────────────────────────────────────────

  private loadProducts(): void {
    try {
      const raw = localStorage.getItem("vaulted_products");
      this.products = raw ? JSON.parse(raw) : this.defaultProducts();
    } catch {
      this.products = this.defaultProducts();
    }
  }

  private saveProducts(): void {
    localStorage.setItem("vaulted_products", JSON.stringify(this.products));
  }

  private loadUser(): void {
    try {
      const raw = sessionStorage.getItem("vaulted_user");
      this.currentUser = raw ? JSON.parse(raw) : null;
    } catch {
      this.currentUser = null;
    }
  }

  private saveUser(user: GoogleUser | null): void {
    if (user) {
      sessionStorage.setItem("vaulted_user", JSON.stringify(user));
    } else {
      sessionStorage.removeItem("vaulted_user");
    }
  }

  // ─── DEFAULT SAMPLE PRODUCTS ──────────────────────────────────────────────

  private defaultProducts(): Product[] {
    return [
      {
        id: "1",
        name: "Minimal UI Kit",
        description:
          "A clean, production-ready design system with 200+ components, dark mode support, and Figma source files included.",
        price: 49.0,
        category: "Digital",
        emoji: "🎨",
        badge: "HOT",
        createdAt: Date.now() - 86400000,
      },
      {
        id: "2",
        name: "TypeScript Mastery",
        description:
          "An in-depth video course covering advanced TypeScript patterns, generics, decorators, and real-world project architecture.",
        price: 79.0,
        category: "Course",
        emoji: "⚡",
        badge: "NEW",
        createdAt: Date.now() - 172800000,
      },
      {
        id: "3",
        name: "Brand Identity Pack",
        description:
          "Full brand identity design service — logo, color system, typography, and brand guidelines delivered in 7 days.",
        price: 299.0,
        category: "Service",
        emoji: "✦",
        createdAt: Date.now() - 259200000,
      },
      {
        id: "4",
        name: "Founder Bundle",
        description:
          "Everything you need to launch: UI Kit + TypeScript course + 1-hour consulting call. 40% off individual prices.",
        price: 149.0,
        category: "Bundle",
        emoji: "📦",
        badge: "SAVE",
        createdAt: Date.now() - 345600000,
      },
      {
        id: "5",
        name: "Leather Notebook",
        description:
          "Handcrafted A5 leather notebook with 200 pages of premium dot-grid paper. Lay-flat binding, ribbon bookmark.",
        price: 38.0,
        category: "Physical",
        emoji: "📓",
        createdAt: Date.now() - 432000000,
      },
      {
        id: "6",
        name: "Icon Library Pro",
        description:
          "2,000+ hand-crafted icons in SVG, PNG, and React component format. MIT licensed, free updates forever.",
        price: 24.0,
        category: "Digital",
        emoji: "◈",
        createdAt: Date.now() - 518400000,
      },
    ];
  }

  // ─── GOOGLE AUTH ──────────────────────────────────────────────────────────

  private renderGoogleSignIn(): void {
    const isConfigured =
      this.GOOGLE_CLIENT_ID !== "YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com";

    // Render native Google button if configured
    if (isConfigured && typeof google !== "undefined") {
      google.accounts.id.initialize({
        client_id: this.GOOGLE_CLIENT_ID,
        callback: (response: { credential: string }) => {
          this.handleGoogleCallback(response.credential);
        },
      });

      const headerBtn = document.getElementById("google-signin-btn");
      const gateBtn = document.getElementById("gate-signin-btn");

      [headerBtn, gateBtn].forEach((el) => {
        if (el) {
          google.accounts.id.renderButton(el, {
            type: "standard",
            shape: "rectangular",
            theme: "outline",
            size: "medium",
            text: "signin_with",
          });
        }
      });
    } else {
      // Demo mode — render mock buttons
      const markup = `
        <button class="btn" onclick="app.mockSignIn()">
          <svg width="16" height="16" viewBox="0 0 18 18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908C16.658 14.013 17.64 11.773 17.64 9.2z" fill="#4285F4"/>
            <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
            <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332z" fill="#FBBC05"/>
            <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58z" fill="#EA4335"/>
          </svg>
          Sign in with Google
        </button>`;

      const headerBtn = document.getElementById("google-signin-btn");
      const gateBtn = document.getElementById("gate-signin-btn");
      if (headerBtn) headerBtn.innerHTML = markup;
      if (gateBtn) gateBtn.innerHTML = markup;
    }
  }

  public mockSignIn(): void {
    // Demo mode — simulates a Google sign-in
    const mockUser: GoogleUser = {
      name: "Demo User",
      email: "demo@example.com",
      picture: `https://ui-avatars.com/api/?name=Demo+User&background=c9a83c&color=0f1410&size=64`,
      sub: "demo_001",
    };
    this.onSignIn(mockUser);
    this.showToast("✓ Signed in as Demo User");
  }

  private handleGoogleCallback(credential: string): void {
    try {
      // Decode JWT payload (no verification needed client-side)
      const payload = JSON.parse(atob(credential.split(".")[1]));
      const user: GoogleUser = {
        name: payload.name,
        email: payload.email,
        picture: payload.picture,
        sub: payload.sub,
      };
      this.onSignIn(user);
    } catch (e) {
      console.error("Failed to parse Google credential", e);
    }
  }

  private onSignIn(user: GoogleUser): void {
    this.currentUser = user;
    this.saveUser(user);
    this.updateAuthUI();
    this.renderStore();
    this.showToast(`Welcome, ${user.name.split(" ")[0]}!`);
  }

  public signOut(): void {
    this.currentUser = null;
    this.saveUser(null);
    if (typeof google !== "undefined") {
      google.accounts.id.disableAutoSelect();
    }
    this.updateAuthUI();
    this.renderStore();
    this.showToast("Signed out successfully");
  }

  // ─── UI STATE ─────────────────────────────────────────────────────────────

  private updateAuthUI(): void {
    const isLoggedIn = !!this.currentUser;

    const signinBtn = document.getElementById("google-signin-btn");
    const userInfo = document.getElementById("user-info");
    const adminLink = document.getElementById("admin-toggle-link");
    const heroSignin = document.getElementById("hero-signin");
    const adminPanel = document.getElementById("admin-panel");

    if (signinBtn) signinBtn.style.display = isLoggedIn ? "none" : "block";
    if (userInfo) {
      userInfo.style.display = isLoggedIn ? "flex" : "none";
      if (isLoggedIn && this.currentUser) {
        const avatar = document.getElementById("user-avatar") as HTMLImageElement;
        const name = document.getElementById("user-name");
        if (avatar) avatar.src = this.currentUser.picture;
        if (name) name.textContent = this.currentUser.name.split(" ")[0];
      }
    }
    if (adminLink) adminLink.style.display = isLoggedIn ? "block" : "none";
    if (heroSignin) heroSignin.style.display = isLoggedIn ? "none" : "inline-flex";
    if (adminPanel) {
      if (isLoggedIn) {
        adminPanel.classList.add("visible");
      } else {
        adminPanel.classList.remove("visible");
      }
    }
  }

  // ─── STORE RENDER ─────────────────────────────────────────────────────────

  private renderStore(): void {
    this.renderFilters();
    this.renderProducts();
  }

  private renderFilters(): void {
    const bar = document.getElementById("filter-chips");
    if (!bar) return;

    const categories = ["All", ...Array.from(new Set(this.products.map((p) => p.category)))];

    bar.innerHTML = categories
      .map(
        (cat) => `
      <button class="filter-chip ${cat === this.activeCategory ? "active" : ""}"
              onclick="app.filterBy('${cat}')">
        ${cat}
      </button>`
      )
      .join("");
  }

  public filterBy(category: string): void {
    this.activeCategory = category;
    this.renderStore();
  }

  private renderProducts(): void {
    const grid = document.getElementById("product-grid");
    const countEl = document.getElementById("product-count");
    if (!grid) return;

    const filtered =
      this.activeCategory === "All"
        ? this.products
        : this.products.filter((p) => p.category === this.activeCategory);

    if (countEl) {
      countEl.textContent = `${filtered.length} product${filtered.length !== 1 ? "s" : ""}`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No products yet</h3>
          <p>${this.currentUser ? "Add your first product above." : "Sign in to add products."}</p>
        </div>`;
      return;
    }

    grid.innerHTML = filtered
      .map(
        (product, i) => `
      <div class="product-card" style="animation-delay:${i * 0.06}s" onclick="app.openModal('${product.id}')">
        <div class="product-image">
          ${product.emoji}
          ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ""}
        </div>
        <p class="product-category">${product.category}</p>
        <h3 class="product-name">${product.name}</h3>
        <p class="product-desc">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          ${
            this.currentUser
              ? `<button class="btn btn-sm" onclick="event.stopPropagation(); app.deleteProduct('${product.id}')">Remove</button>`
              : `<button class="btn btn-sm">View →</button>`
          }
        </div>
      </div>`
      )
      .join("");
  }

  // ─── MODAL ────────────────────────────────────────────────────────────────

  public openModal(id: string): void {
    const product = this.products.find((p) => p.id === id);
    if (!product) return;

    const overlay = document.getElementById("modal-overlay");
    const emoji = document.getElementById("modal-emoji");
    const category = document.getElementById("modal-category");
    const title = document.getElementById("modal-title");
    const desc = document.getElementById("modal-desc");
    const price = document.getElementById("modal-price");

    if (emoji) emoji.textContent = product.emoji;
    if (category) category.textContent = product.category;
    if (title) title.textContent = product.name;
    if (desc) desc.textContent = product.description;
    if (price) price.textContent = `$${product.price.toFixed(2)}`;
    if (overlay) overlay.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  private closeModal(): void {
    const overlay = document.getElementById("modal-overlay");
    if (overlay) overlay.classList.remove("open");
    document.body.style.overflow = "";
  }

  // ─── PRODUCT CRUD ─────────────────────────────────────────────────────────

  public addProduct(): void {
    const nameEl = document.getElementById("p-name") as HTMLInputElement;
    const priceEl = document.getElementById("p-price") as HTMLInputElement;
    const categoryEl = document.getElementById("p-category") as HTMLSelectElement;
    const emojiEl = document.getElementById("p-emoji") as HTMLInputElement;
    const descEl = document.getElementById("p-desc") as HTMLTextAreaElement;
    const badgeEl = document.getElementById("p-badge") as HTMLInputElement;

    const name = nameEl?.value.trim();
    const price = parseFloat(priceEl?.value);
    const category = categoryEl?.value as ProductCategory;
    const emoji = emojiEl?.value.trim() || "📦";
    const description = descEl?.value.trim();
    const badge = badgeEl?.value.trim().toUpperCase() || undefined;

    if (!name) return this.showToast("⚠ Product name is required");
    if (isNaN(price) || price < 0) return this.showToast("⚠ Enter a valid price");
    if (!description) return this.showToast("⚠ Description is required");

    const product: Product = {
      id: Date.now().toString(),
      name,
      price,
      category,
      emoji,
      description,
      badge,
      createdAt: Date.now(),
    };

    this.products.unshift(product);
    this.saveProducts();
    this.clearForm();
    this.renderStore();
    this.showToast(`✓ "${name}" added to your store`);
  }

  public deleteProduct(id: string): void {
    const product = this.products.find((p) => p.id === id);
    if (!product) return;
    if (!confirm(`Remove "${product.name}" from your store?`)) return;

    this.products = this.products.filter((p) => p.id !== id);
    this.saveProducts();
    this.renderStore();
    this.showToast(`"${product.name}" removed`);
  }

  private clearForm(): void {
    ["p-name", "p-price", "p-emoji", "p-desc", "p-badge"].forEach((id) => {
      const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement;
      if (el) el.value = "";
    });
    const cat = document.getElementById("p-category") as HTMLSelectElement;
    if (cat) cat.value = "Digital";
  }

  // ─── TOAST ────────────────────────────────────────────────────────────────

  private showToast(message: string): void {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 3000);
  }

  // ─── EVENT BINDINGS ───────────────────────────────────────────────────────

  private bindEvents(): void {
    // Signout
    document.getElementById("signout-btn")?.addEventListener("click", () => this.signOut());

    // Add product
    document.getElementById("add-product-btn")?.addEventListener("click", () => this.addProduct());

    // Clear form
    document.getElementById("clear-form-btn")?.addEventListener("click", () => this.clearForm());

    // Admin panel collapse
    const adminCollapse = document.getElementById("admin-collapse");
    const adminPanel = document.getElementById("admin-panel");
    adminCollapse?.addEventListener("click", () => {
      const form = adminPanel?.querySelector(".admin-form") as HTMLElement;
      if (form) {
        const isHidden = form.style.display === "none";
        form.style.display = isHidden ? "grid" : "none";
        adminCollapse.textContent = isHidden ? "Collapse ↑" : "Expand ↓";
      }
    });

    // Admin nav link
    document.getElementById("admin-toggle-link")?.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("admin-panel")?.scrollIntoView({ behavior: "smooth" });
    });

    // Modal close
    document.getElementById("modal-close")?.addEventListener("click", () => this.closeModal());
    document.getElementById("modal-overlay")?.addEventListener("click", (e) => {
      if (e.target === e.currentTarget) this.closeModal();
    });

    // Keyboard: close modal on Escape
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") this.closeModal();
    });

    // Hero sign-in button
    document.getElementById("hero-signin")?.addEventListener("click", (e) => {
      e.preventDefault();
      const signinBtn = document.getElementById("google-signin-btn");
      signinBtn?.scrollIntoView({ behavior: "smooth" });
    });
  }
}

// ─── GOOGLE GLOBAL TYPE (minimal) ────────────────────────────────────────────

declare const google: {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (response: { credential: string }) => void;
      }) => void;
      renderButton: (
        element: HTMLElement,
        options: Record<string, string>
      ) => void;
      disableAutoSelect: () => void;
    };
  };
};

// ─── BOOT ────────────────────────────────────────────────────────────────────

const app = new StoreApp();
(window as unknown as Record<string, unknown>).app = app;
document.addEventListener("DOMContentLoaded", () => app.init());

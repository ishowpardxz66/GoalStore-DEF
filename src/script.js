// USUARIOS POR DEFECTO
if (!localStorage.getItem("users")) {
    localStorage.setItem("users", JSON.stringify([
        { user: "AdminPro", pass: "Adm*0423", name: "Administrador Pro", photo: "", role: "Administrador" },
        { user: "usuario1", pass: "", name: "usuario1", photo: "", role: "Usuario" }
    ]));
}

// LOGIN
function login() {
    let user = document.getElementById("username").value;
    let pass = document.getElementById("password").value;
    let users = JSON.parse(localStorage.getItem("users"));

    let found = users.find(u => u.user === user);

    if (!found) {
        document.getElementById("error").innerText = "Usuario no encontrado";
        return;
    }

    if (found.pass !== pass) {
        document.getElementById("error").innerText = "Contraseña incorrecta";
        return;
    }

    localStorage.setItem("session", JSON.stringify(found));
    window.location = "index.html";
}

// REGISTRO
function register() {
    let user = document.getElementById("newUser").value;
    let pass = document.getElementById("newPass").value;

    let users = JSON.parse(localStorage.getItem("users"));

    let exists = users.find(u => u.user === user);

    if (exists) {
        alert("Usuario ya existe");
        return;
    }

    users.push({ user, pass, name: user, photo: "" });
    localStorage.setItem("users", JSON.stringify(users));

    alert("Usuario registrado correctamente");
window.location = "login.html";
}

// SESIÓN
function checkSession() {
    let session = JSON.parse(localStorage.getItem("session"));
    
    // Visitante mode si no hay sesión
    if (!session) {
        session = { user: "visitante", pass: "", name: "Visitante", photo: "", role: "Visitante" };
    }
    
    let preview = document.getElementById("previewImg");
    let savedTheme = localStorage.getItem("theme");

    if (savedTheme === "light") {
        document.body.classList.add("light-mode");
        let themeIcon = document.getElementById("themeIcon");
        let themeText = document.getElementById("themeText");
        if (themeIcon) themeIcon.innerText = "☀️";
        if (themeText) themeText.innerText = "Modo claro";
    } else {
        let themeIcon = document.getElementById("themeIcon");
        let themeText = document.getElementById("themeText");
        if (themeIcon) themeIcon.innerText = "🌙";
        if (themeText) themeText.innerText = "Modo oscuro";
    }
    
    if (preview && session.photo) {
        preview.src = session.photo;
    }

    let userNameEl = document.getElementById("userName");
    let userRoleEl = document.getElementById("userRole");
    let infoUserEl = document.getElementById("infoUser");
    let userImgEl = document.getElementById("userImg");
    let roleSelect = document.getElementById("roleSelect");
    let newNameEl = document.getElementById("newName");
    
    if (userNameEl) userNameEl.innerText = session.name;
    if (userRoleEl) userRoleEl.innerText = session.role || "Empleado";
    if (infoUserEl) infoUserEl.innerText = session.user;

    if (session.photo && userImgEl) {
        userImgEl.src = session.photo;
    }

    if (roleSelect) roleSelect.value = session.role || "Empleado";
    if (newNameEl) newNameEl.value = session.name;
    
    // Cargar datos del dashboard
    updateDashboard();
    displayProducts();
    
    // Aplicar permisos
    if (typeof applyPermissions === 'function') {
        applyPermissions();
    }
}
// CAMBIAR SECCIÓN
function showSection(id) {
    document.querySelectorAll("section").forEach(sec => {
        sec.classList.add("hidden");
    });

    document.getElementById(id).classList.remove("hidden");
    
    // Cerrar sidebar en móviles al seleccionar sección
    let sidebar = document.querySelector(".sidebar");
    if (sidebar && sidebar.classList.contains("active")) {
        sidebar.classList.remove("active");
    }
}

// TOGGLE SIDEBAR (MOVIL)
function toggleSidebar() {
    let sidebar = document.querySelector(".sidebar");
    if (sidebar) {
        sidebar.classList.toggle("active");
    }
}

// LOGOUT
function logout() {
    localStorage.removeItem("session");
    window.location = "login.html";
}

// ACTUALIZAR PERFIL
function updateProfile() {
    let session = JSON.parse(localStorage.getItem("session"));
    let users = JSON.parse(localStorage.getItem("users"));

    let newName = document.getElementById("newName").value;
    let file = document.getElementById("fileInput").files[0];

    if (newName) session.name = newName;

    if (file) {
        let reader = new FileReader();
        reader.onload = function(e) {
            session.photo = e.target.result;
            saveUser(session, users);
        };
        reader.readAsDataURL(file);
    } else {
        saveUser(session, users);
    }
}

function saveUser(session, users) {
    let index = users.findIndex(u => u.user === session.user);
    users[index] = session;

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("session", JSON.stringify(session));

    alert("Perfil actualizado");
    location.reload();
}
function toggleMenu() {
    document.getElementById("dropdown").classList.toggle("hidden");
}

function handleProfileClick() {
    let session = JSON.parse(localStorage.getItem("session"));
    if (!session || session.role === "Visitante") {
        window.location = "login.html";
    } else {
        toggleMenu();
    }
}

function applyPermissions() {
    let session = JSON.parse(localStorage.getItem("session"));
    let isVisitor = !session || session.role === "Visitante";
    let isAdmin = session && session.role === "Administrador";

    // Selectores
    let dashboardShortcuts = document.querySelector(".dashboard-shortcuts");
    let summaryStats = document.querySelector(".summary-stats");
    let addProductForm = document.querySelector(".add-product-form-container");
    let searchOrders = document.getElementById("searchOrders");
    let ordersListContainer = document.querySelector(".orders-list-container");
    let soldOrdersContainer = document.querySelector(".sold-orders-container");
    let menuUsuarios = document.getElementById("menuUsuarios");

    if (isVisitor) {
        if (dashboardShortcuts) dashboardShortcuts.style.display = "none";
        if (summaryStats) summaryStats.style.display = "none";
        if (addProductForm) addProductForm.style.display = "none";
        if (searchOrders) searchOrders.style.display = "none";
        
        if (ordersListContainer) {
            ordersListContainer.style.display = "block";
            let title = ordersListContainer.querySelector("h2");
            if (title) title.innerText = "🎯 Mis Compras";
            let dividers = document.querySelectorAll("#pedidos .section-divider");
            if(dividers[1]) dividers[1].style.display = "none";
            if(dividers[2]) dividers[2].style.display = "none";
        }
        
        if (soldOrdersContainer) soldOrdersContainer.style.display = "none";
        if (menuUsuarios) menuUsuarios.style.display = "none";
    } else if (isAdmin) {
        if (dashboardShortcuts) dashboardShortcuts.style.display = "block";
        if (summaryStats) summaryStats.style.display = "flex";
        if (addProductForm) addProductForm.style.display = "block";
        if (searchOrders) searchOrders.style.display = "block";
        
        if (ordersListContainer) {
            ordersListContainer.style.display = "block";
            let title = ordersListContainer.querySelector("h2");
            if (title) title.innerText = "🎯 Compras Pendientes";
            let dividers = document.querySelectorAll("#pedidos .section-divider");
            if(dividers[1]) dividers[1].style.display = "block";
            if(dividers[2]) dividers[2].style.display = "block";
        }
        
        if (soldOrdersContainer) soldOrdersContainer.style.display = "block";
        if (menuUsuarios) menuUsuarios.style.display = "block";
    }
}
function saveProfile() {
    let session = JSON.parse(localStorage.getItem("session"));
    let users = JSON.parse(localStorage.getItem("users"));

    let newPass = document.getElementById("newPassword").value;
    let role = document.getElementById("roleSelect").value;
    let file = document.getElementById("fileInput").files[0];
let newName = document.getElementById("newName").value;

if (newName) {
    session.name = newName;
}
    if (newPass) session.pass = newPass;
    session.role = role;

    if (file) {
        let reader = new FileReader();
        reader.onload = function(e) {
            session.photo = e.target.result;
            updateUser(session, users);
        };
        reader.readAsDataURL(file);
    } else {
        updateUser(session, users);
    }
}

function updateUser(session, users) {
    let index = users.findIndex(u => u.user === session.user);
    users[index] = session;

    localStorage.setItem("users", JSON.stringify(users));
    localStorage.setItem("session", JSON.stringify(session));

    alert("Perfil actualizado");
    location.reload();
}
document.addEventListener("DOMContentLoaded", () => {
    let fileInput = document.getElementById("fileInput");

    if (fileInput) {
        fileInput.addEventListener("change", function () {
            let file = this.files[0];
            if (!file) return;

            let reader = new FileReader();

            reader.onload = function (e) {
                document.getElementById("previewImg").src = e.target.result;
            };

            reader.readAsDataURL(file);
        });
    }
});
function toggleTheme() {
    let isLight = document.body.classList.toggle("light-mode");

    if (isLight) {
        localStorage.setItem("theme", "light");
        document.getElementById("themeIcon").innerText = "☀️";
        document.getElementById("themeText").innerText = "Modo claro";
    } else {
        localStorage.setItem("theme", "dark");
        document.getElementById("themeIcon").innerText = "🌙";
        document.getElementById("themeText").innerText = "Modo oscuro";
    }
}
function loadTheme() {
    let theme = localStorage.getItem("theme");

    if (theme === "light") {
        document.body.classList.add("light-mode");
    }
}

// =============================
// 📦 GESTIÓN DE PRODUCTOS
// =============================

// =============================
// 📦 GESTIÓN DE PRODUCTOS
// =============================

// Productos predeterminados - 25 Prendas Deportivas para apoyar tu equipo
const defaultProducts = [
    {
        id: 1,
        name: "Jersey Real Madrid Blanco",
        description: "Jersey oficial Real Madrid blanco con escudo bordado. Material de poliéster transpirable. Perfecto para apoyar al equipo blanco.",
        price: 89000,
        discount: 0,
        image: "camisetas/Real Madrid White Jersey.jpg"
    },
    {
        id: 2,
        name: "Jersey Barcelona Azul Grana",
        description: "Clásico jersey Barcelona con rayas azul y grana. Tela de secado rápido. Cómodo y resistente para verdaderos seguidores.",
        price: 89000,
        discount: 10,
        image: "camisetas/Barcelona Blue & Garnet Jersey.jpg"
    },
    {
        id: 3,
        name: "Jersey PSG Negro",
        description: "Jersey PSG en negro con logo dorado. Material premium de poliéster. Ideal para fans del equipo parisino.",
        price: 95000,
        discount: 0,
        image: "camisetas/PSG Black Jersey.jpg"
    },
    {
        id: 4,
        name: "Jersey Liverpool Rojo",
        description: "Icónico jersey Liverpool en color rojo vibrante. Transpirable y con acabados de calidad. Para los reds del mundo.",
        price: 92000,
        discount: 5,
        image: "camisetas/Liverpool Red Jersey.jpg"
    },
    {
        id: 5,
        name: "Jersey Chelsea Azul",
        description: "Jersey Chelsea azul royal con escudo clásico. Material duradero y cómodo. Perfecto para fanáticos de The Blues.",
        price: 88000,
        discount: 0,
        image: "camisetas/Chelsea Blue Jersey.jpg"
    },
    {
        id: 6,
        name: "Jersey Manchester United Rojo",
        description: "Jersey rojo de Manchester United con logo del Diablo Rojo. Tela de alta calidad. Demuestra tu apoyo a los Red Devils.",
        price: 91000,
        discount: 12,
        image: "camisetas/MANCHESTER UNITED.jpg"
    },
    {
        id: 7,
        name: "Jersey Juventus Blanco Negro",
        description: "Clásico jersey Juventus con rayas blancas y negras verticales. Material transpirable. Para verdaderos Bianconeri.",
        price: 90000,
        discount: 0,
        image: "camisetas/Juventus Black & White Jersey.JPG"
    },
    {
        id: 8,
        name: "Jersey AC Milan Rojo Negro",
        description: "Jersey AC Milan con rayas rojas y negras. Tela premium con tecnología anti-sudor. Viste los colores rossoneri.",
        price: 88000,
        discount: 8,
        image: "camisetas/AC Milan Red & Black Jersey.jpg"
    },
    {
        id: 9,
        name: "Jersey Bayern Munich Rojo",
        description: "Jersey rojo Bayern Munich con logo del club. Material de secado rápido. Para apoyar a los bávaros.",
        price: 89000,
        discount: 0,
        image: "camisetas/Bayern Munich Red Jersey.jpg"
    },
    {
        id: 10,
        name: "Jersey Dortmund Amarillo Negro",
        description: "Jersey Dortmund con iconicidad amarillo y negro. Tela transpirable. Demuestra tu lealtad a los Schwarzgelben.",
        price: 86000,
        discount: 15,
        image: "camisetas/Dortmund Yellow & Black Jersey.jpg"
    },
    {
        id: 11,
        name: "Jersey Arsenal Rojo Blanco",
        description: "Jersey Arsenal con rayas rojas y blancas. Material de calidad premium. Para los Gunners del mundo.",
        price: 87000,
        discount: 0,
        image: "camisetas/Arsenal Red & White Jersey.jpg"
    },
    {
        id: 12,
        name: "Jersey Tottenham Blanco Marino",
        description: "Jersey Tottenham blanco y marino. Tela de secado rápido y cómoda. Apoya a los Spurs con estilo.",
        price: 85000,
        discount: 10,
        image: "camisetas/Tottenham White & Navy Jersey.jpg"
    },
    {
        id: 13,
        name: "Sudadera Deportiva Clásica Negra",
        description: "Sudadera deportiva negra de algodón-poliéster. Cálida y transpirable. Ideal para entrenamientos y casual.",
        price: 75000,
        discount: 0,
        image: "camisetas/Classic Black Sports Hoodie.jpg"
    },
    {
        id: 14,
        name: "Pantalón Deportivo Azul",
        description: "Pantalón deportivo azul marino con bolsillos laterales. Material elástico. Cómodo para cualquier actividad.",
        price: 68000,
        discount: 20,
        image: "camisetas/Blue Sports Pants.JPG"
    },
    {
        id: 15,
        name: "Chaqueta Deportiva Roja",
        description: "Chaqueta deportiva roja repelente al agua. Ideal para climas fríos. Mantén el calor sin sacrificar el estilo.",
        price: 120000,
        discount: 0,
        image: "camisetas/Red Sports Jacket.jpg"
    },
    {
        id: 16,
        name: "Shorts Deportivos Negros",
        description: "Shorts deportivos negros ligeros y cómodos. Tela de secado rápido. Perfecto para entrenar o jugar.",
        price: 55000,
        discount: 15,
        image: "camisetas/Black Sports Shorts.jpg"
    },
    {
        id: 17,
        name: "Gorra Deportiva Azul",
        description: "Gorra deportiva azul con visera. Ajuste regulable. Protege del sol mientras apoyas tu equipo.",
        price: 35000,
        discount: 0,
        image: "camisetas/Blue Sports Cap.jpg"
    },
    {
        id: 18,
        name: "Calcetines Deportivos Pack x3",
        description: "Pack de 3 pares de calcetines deportivos. Material transpirable. Mantén los pies cómodos durante el juego.",
        price: 45000,
        discount: 10,
        image: "camisetas/Sports Socks Pack x3.jpg"
    },
    {
        id: 19,
        name: "Bolsa Deportiva Grande",
        description: "Bolsa deportiva grande con múltiples compartimentos. Material resistente. Lleva todo tu equipo con facilidad.",
        price: 110000,
        discount: 0,
        image: "camisetas/Large Sports Bag.jpg"
    },
    {
        id: 20,
        name: "Bandana Deportiva Multicolor",
        description: "Bandana deportiva multicolor con diseños de equipos. Material transpirable. Accesorio imprescindible para fanáticos.",
        price: 25000,
        discount: 5,
        image: "camisetas/Multicolor Sports Bandana.JPG"
    },
    {
        id: 21,
        name: "Jersey Manchester City Celeste",
        description: "Jersey Manchester City celeste. Tela transpirable y cómoda para los Citizens.",
        price: 93000,
        discount: 5,
        image: "camisetas/Manchester City Light Blue Jersey.jpg"
    },
    {
        id: 22,
        name: "Jersey Inter Milan Azul Negro",
        description: "Clásico jersey del Inter con rayas azules y negras. Ideal para los Nerazzurri.",
        price: 89000,
        discount: 0,
        image: "camisetas/Inter Milan Blue & Black Jersey.jpg"
    },
    {
        id: 23,
        name: "Jersey Atletico Madrid Rojo Blanco",
        description: "Jersey del Atlético de Madrid con rayas rojiblancas. Demuestra tu pasión Colchonera.",
        price: 87000,
        discount: 10,
        image: "camisetas/Atletico Madrid Red & White Jersey.jpg"
    },
    {
        id: 24,
        name: "Jersey Napoli Azul Claro",
        description: "Jersey azul claro del Napoli. Tela premium para apoyar a los Partenopei.",
        price: 86000,
        discount: 0,
        image: "camisetas/Napoli Light Blue Jersey.jpg"
    },
    {
        id: 25,
        name: "Jersey Boca Juniors Azul Oro",
        description: "Jersey icónico de Boca Juniors con la franja de oro. Pasión Xeneize en su máxima expresión.",
        price: 85000,
        discount: 0,
        image: "camisetas/Boca Juniors Blue & Gold Jersey.jpg"
    }
];

const defaultProductImageMap = {
    "Jersey Real Madrid Blanco": "camisetas/Real Madrid White Jersey.jpg",
    "Jersey Barcelona Azul Grana": "camisetas/Barcelona Blue & Garnet Jersey.jpg",
    "Jersey PSG Negro": "camisetas/PSG Black Jersey.jpg",
    "Jersey Liverpool Rojo": "camisetas/Liverpool Red Jersey.jpg",
    "Jersey Chelsea Azul": "camisetas/Chelsea Blue Jersey.jpg",
    "Jersey Manchester United Rojo": "camisetas/MANCHESTER UNITED.jpg",
    "Jersey Juventus Blanco Negro": "camisetas/Juventus Black & White Jersey.JPG",
    "Jersey AC Milan Rojo Negro": "camisetas/AC Milan Red & Black Jersey.jpg",
    "Jersey Bayern Munich Rojo": "camisetas/Bayern Munich Red Jersey.jpg",
    "Jersey Dortmund Amarillo Negro": "camisetas/Dortmund Yellow & Black Jersey.jpg",
    "Jersey Arsenal Rojo Blanco": "camisetas/Arsenal Red & White Jersey.jpg",
    "Jersey Tottenham Blanco Marino": "camisetas/Tottenham White & Navy Jersey.jpg",
    "Sudadera Deportiva Clásica Negra": "camisetas/Classic Black Sports Hoodie.jpg",
    "Pantalón Deportivo Azul": "camisetas/Blue Sports Pants.JPG",
    "Chaqueta Deportiva Roja": "camisetas/Red Sports Jacket.jpg",
    "Shorts Deportivos Negros": "camisetas/Black Sports Shorts.jpg",
    "Gorra Deportiva Azul": "camisetas/Blue Sports Cap.jpg",
    "Calcetines Deportivos Pack x3": "camisetas/Sports Socks Pack x3.jpg",
    "Bolsa Deportiva Grande": "camisetas/Large Sports Bag.jpg",
    "Bandana Deportiva Multicolor": "camisetas/Multicolor Sports Bandana.JPG",
    "Jersey Manchester City Celeste": "camisetas/Manchester City Light Blue Jersey.jpg",
    "Jersey Inter Milan Azul Negro": "camisetas/Inter Milan Blue & Black Jersey.jpg",
    "Jersey Atletico Madrid Rojo Blanco": "camisetas/Atletico Madrid Red & White Jersey.jpg",
    "Jersey Napoli Azul Claro": "camisetas/Napoli Light Blue Jersey.jpg",
    "Jersey Boca Juniors Azul Oro": "camisetas/Boca Juniors Blue & Gold Jersey.jpg"
};

// Inicializar productos si no existen
if (!localStorage.getItem("products")) {
    localStorage.setItem("products", JSON.stringify(defaultProducts));
} else {
    // Migrar productos antiguos para agregar el campo image si no lo tienen
    let existingProducts = JSON.parse(localStorage.getItem("products"));
    let needsUpdate = false;
    
    existingProducts = existingProducts.map(product => {
        const needsImage = !product.hasOwnProperty("image") || !product.image;
        if (needsImage) {
            needsUpdate = true;
            return { ...product, image: defaultProductImageMap[product.name] || "" };
        }
        return product;
    });
    
    if (needsUpdate) {
        localStorage.setItem("products", JSON.stringify(existingProducts));
    }

    // Detectar catálogo antiguo (ej. nombres de selecciones) y reemplazar por el catálogo deportivo si se desea
    try {
        const legacyPattern = /(Colombia|Argentina|Brasil|Francia|España|Alemania|Portugal|México|Uruguay|Bélgica|Home 2026|Copa del Mundo)/i;
        const hasLegacy = existingProducts.some(p => legacyPattern.test(p.name));
        const missingNewTeams = existingProducts.length === 20; // Si solo tiene 20, falta actualizar a 25
        
        if (hasLegacy || missingNewTeams) {
            // Reemplazar automáticamente el catálogo por las 25 prendas deportivas
            localStorage.setItem("products", JSON.stringify(defaultProducts));
        }
    } catch (e) {
        // Si algo falla, no interrumpir la carga
        console.error('Error al verificar catálogo antiguo', e);
    }
}

// Mostrar productos en el catálogo
function displayProducts() {
    let products = JSON.parse(localStorage.getItem("products"));
    let productosCatalogo = document.getElementById("productosCatalogo");

    if (!productosCatalogo) return;

    productosCatalogo.innerHTML = "";

    // idioma actual
    let lang = localStorage.getItem('lang') || 'es-CO';

    products.forEach(product => {
        let priceDiscounted = product.discount > 0 
            ? Math.round(product.price * (1 - product.discount / 100))
            : product.price;

        let productCard = document.createElement("div");
        productCard.className = "product-card";
        
        let discountBadge = product.discount > 0 
            ? `<div class="discount-badge">-${product.discount}%</div>`
            : "";

        let priceHTML = product.discount > 0
            ? `<span class="price-original">$${product.price.toLocaleString('es-CO')}</span>
               <span class="price-discount">$${priceDiscounted.toLocaleString('es-CO')}</span>`
            : `<span class="price">$${product.price.toLocaleString('es-CO')}</span>`;

        let session = JSON.parse(localStorage.getItem("session")) || { user: "visitante", role: "Visitante" };
        let isAdmin = session && session.role === "Administrador";

        // Si el producto tiene imagen, mostrarla; si no, usar gradiente
        let imageHTML;
        let onClickAction = isAdmin ? `onclick="openEditModal(${product.id})"` : "";
        if (product.image && product.image !== "") {
            imageHTML = `<div class="product-image" style="background-image: url('${product.image}'); background-size: cover; background-position: center; ${isAdmin ? 'cursor: pointer;' : ''}" ${onClickAction}></div>`;
        } else {
            let randomGradient = [
                "linear-gradient(135deg, #ff6b6b, #ee5a6f)",
                "linear-gradient(135deg, #4ecdc4, #44a08a)",
                "linear-gradient(135deg, #2c3e50, #34495e)",
                "linear-gradient(135deg, #f39c12, #e67e22)",
                "linear-gradient(135deg, #1a1a1a, #3a3a3a)",
                "linear-gradient(135deg, #00b4d8, #0096c7)",
                "linear-gradient(135deg, #9b59b6, #8e44ad)",
                "linear-gradient(135deg, #e74c3c, #c0392b)",
                "linear-gradient(135deg, #1abc9c, #16a085)",
                "linear-gradient(135deg, #3498db, #2980b9)"
            ];
            let gradient = randomGradient[product.id % randomGradient.length];
            imageHTML = `<div class="product-image" style="background: ${gradient}; ${isAdmin ? 'cursor: pointer;' : ''}" ${onClickAction}></div>`;
        }

        // traducir nombre/descripcion si existe traducción por id; fallback a 'en'
        let displayName = product.name;
        let displayDesc = product.description;
        if (window.i18n && window.i18n.products) {
            const prodLang = window.i18n.products[lang] && window.i18n.products[lang][product.id];
            const prodEn = window.i18n.products['en'] && window.i18n.products['en'][product.id];
            if (prodLang) {
                displayName = prodLang.name || displayName;
                displayDesc = prodLang.description || displayDesc;
            } else if (prodEn) {
                displayName = prodEn.name || displayName;
                displayDesc = prodEn.description || displayDesc;
            }
        }

        let adminButtons = isAdmin ? `
            <button class="edit-btn" data-i18n="product.editBtn" onclick="openEditModal(${product.id})" style="flex: 0.3; background-color: #00b4d8;">✏️</button>
            <button class="delete-btn" data-i18n="product.deleteBtn" onclick="deleteProduct(${product.id})" style="flex: 0.3; background-color: #e74c3c;">🗑️</button>
        ` : "";

        productCard.innerHTML = `
            ${discountBadge}
            ${imageHTML}
            <div class="product-info">
                <h3>${displayName}</h3>
                <p class="description">${displayDesc}</p>
                <div class="price-section">
                    ${priceHTML}
                </div>
                <div style="display: flex; gap: 10px;">
                    <button class="add-btn" data-i18n="product.addCart" onclick="addToCart(${product.id})" style="flex: 1;">Agregar al carrito</button>
                    ${adminButtons}
                </div>
            </div>
        `;

        productosCatalogo.appendChild(productCard);
    });
}

// Abrir modal de edición
function openEditModal(productId) {
    let products = JSON.parse(localStorage.getItem("products"));
    // Convertir a número para comparación correcta
    productId = parseInt(productId);
    let product = products.find(p => p.id === productId);
    
    if (!product) {
        return;
    }
    
    // Guardar el ID actual para usar en guardar
    window.currentEditingProductId = productId;
    
    // Llenar el formulario
    document.getElementById("editProductName").value = product.name;
    document.getElementById("editProductDescription").value = product.description;
    document.getElementById("editProductPrice").value = product.price;
    
    // Mostrar imagen o placeholder
    if (product.image && product.image !== "") {
        document.getElementById("editImagePreview").src = product.image;
    } else {
        document.getElementById("editImagePreview").src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200'%3E%3Crect fill='%23ccc' width='200' height='200'/%3E%3Ctext x='50%' y='50%' dominant-baseline='middle' text-anchor='middle' font-family='Arial' font-size='24' fill='%23666'%3ESin imagen%3C/text%3E%3C/svg%3E";
    }
    
    // Limpiar el input de archivo
    document.getElementById("editProductImage").value = "";
    
    // Mostrar modal
    document.getElementById("editProductModal").classList.remove("hidden");
}

// Cerrar modal de edición
function closeEditModal() {
    document.getElementById("editProductModal").classList.add("hidden");
    window.currentEditingProductId = null;
}

// Hacer que la imagen sea clickeable para cambiarla
document.addEventListener("DOMContentLoaded", () => {
    let imagePreview = document.getElementById("editImagePreview");
    if (imagePreview) {
        imagePreview.addEventListener("click", () => {
            document.getElementById("editProductImage").click();
        });
    }
    
    let imageInput = document.getElementById("editProductImage");
    if (imageInput) {
        imageInput.addEventListener("change", function() {
            let file = this.files[0];
            if (!file) return;
            
            let reader = new FileReader();
            reader.onload = function(e) {
                document.getElementById("editImagePreview").src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }
});

// Guardar cambios del producto editado
function saveEditProduct(event) {
    event.preventDefault();
    
    let productId = window.currentEditingProductId;
    if (!productId) {
        alert("Error: No se encontró el producto");
        return;
    }
    
    let products = JSON.parse(localStorage.getItem("products"));
    let product = products.find(p => p.id === productId);
    
    if (!product) {
        alert("Error: No se encontró el producto");
        return;
    }
    
    // Actualizar datos
    product.name = document.getElementById("editProductName").value;
    product.description = document.getElementById("editProductDescription").value;
    product.price = parseInt(document.getElementById("editProductPrice").value);
    
    // Manejar la imagen
    let imageFile = document.getElementById("editProductImage").files[0];
    if (imageFile) {
        let reader = new FileReader();
        reader.onload = function(e) {
            product.image = e.target.result;
            localStorage.setItem("products", JSON.stringify(products));
            alert("Prenda actualizada correctamente");
            closeEditModal();
            displayProducts();
            loadProductOptions();
            updateDashboard();
        };
        reader.readAsDataURL(imageFile);
    } else {
        localStorage.setItem("products", JSON.stringify(products));
        alert("Prenda actualizada correctamente");
        closeEditModal();
        displayProducts();
        loadProductOptions();
        updateDashboard();
    }
}

// Agregar nuevo producto
function addNewProduct(event) {
    event.preventDefault();

    let productName = document.getElementById("productName").value;
    let productDescription = document.getElementById("productDescription").value;
    let productPrice = parseInt(document.getElementById("productPrice").value);
    let productDiscount = parseInt(document.getElementById("productDiscount").value) || 0;
    let productImageFile = document.getElementById("productImage").files[0];

    if (!productName || !productDescription || !productPrice) {
        alert("Por favor completa todos los campos requeridos");
        return;
    }

    let products = JSON.parse(localStorage.getItem("products"));
    
    // Crear el producto con imagen vacía por defecto
    let newProduct = {
        id: Math.max(...products.map(p => p.id)) + 1,
        name: productName,
        description: productDescription,
        price: productPrice,
        discount: productDiscount,
        image: ""
    };

    // Si hay imagen, convertirla a base64
    if (productImageFile) {
        let reader = new FileReader();
        reader.onload = function(e) {
            newProduct.image = e.target.result;
            products.push(newProduct);
            localStorage.setItem("products", JSON.stringify(products));
            alert("Producto agregado exitosamente");
            document.getElementById("addProductForm").reset();
            displayProducts();
            updateDashboard();
            loadProductOptions();
        };
        reader.readAsDataURL(productImageFile);
    } else {
        products.push(newProduct);
        localStorage.setItem("products", JSON.stringify(products));
        alert("Producto agregado exitosamente");
        document.getElementById("addProductForm").reset();
        displayProducts();
        updateDashboard();
        loadProductOptions();
    }
}

// Eliminar producto
function deleteProduct(productId) {
    if (confirm("¿Estás seguro de que deseas eliminar esta prenda?")) {
        let products = JSON.parse(localStorage.getItem("products"));
        products = products.filter(product => product.id !== productId);
        localStorage.setItem("products", JSON.stringify(products));
        
        displayProducts();
        updateDashboard();
        loadProductOptions();
    }
}

// Restablecer catálogo a los productos por defecto (20 prendas deportivas)
function resetCatalog() {
    if (!confirm('Esto reemplazará el catálogo actual por las 20 prendas deportivas. ¿Deseas continuar?')) return;
    localStorage.setItem('products', JSON.stringify(defaultProducts));
    displayProducts();
    updateDashboard();
    loadProductOptions();
    alert('Catálogo restablecido a las 20 prendas deportivas');
}

// =============================
// 📦 GESTIÓN DE PEDIDOS
// =============================

// Inicializar pedidos con ejemplos por defecto
if (!localStorage.getItem("orders")) {
    localStorage.setItem("orders", JSON.stringify([
        {
            id: Date.now() - 10000,
            clientName: "Juan García",
            product: "Jersey Real Madrid Blanco",
            quantity: 2,
            notes: "Talla M, color blanco, entrega urgente"
        },
        {
            id: Date.now() - 5000,
            clientName: "María López",
            product: "Jersey Barcelona Azul Grana",
            quantity: 1,
            notes: "Talla S, sin instrucciones especiales"
        }
    ]));
}

// Inicializar pedidos vendidos con ejemplos
if (!localStorage.getItem("soldOrders")) {
    localStorage.setItem("soldOrders", JSON.stringify([
        {
            id: Date.now() - 50000,
            clientName: "Carlos Rodríguez",
            product: "Sudadera Deportiva Clásica Negra",
            quantity: 1,
            notes: "Talla L, color negro",
            dateVended: "25 de abril de 2026",
            total: "$75.000"
        },
        {
            id: Date.now() - 40000,
            clientName: "Ana Martínez",
            product: "Jersey PSG Negro",
            quantity: 3,
            notes: "Talla S (2), Talla M (1)",
            dateVended: "26 de abril de 2026",
            total: "$285.000"
        },
        {
            id: Date.now() - 30000,
            clientName: "Luis Fernández",
            product: "Jersey Liverpool Rojo",
            quantity: 2,
            notes: "Talla M, color rojo",
            dateVended: "27 de abril de 2026",
            total: "$184.000"
        }
    ]));
}

// Migración temporal para limpiar pedidos de prueba antiguos si existen
let _migOrders = JSON.parse(localStorage.getItem("orders"));
if (_migOrders && _migOrders.some(o => o.product === "Prenda Premium" || o.product === "Pantalón Vaquero")) {
    localStorage.removeItem("orders");
    localStorage.removeItem("soldOrders");
    location.reload();
}

// Guardar nuevo pedido
function saveOrder(event) {
    event.preventDefault();

    let clientName = document.getElementById("clientName").value;
    let clientPhone = document.getElementById("clientPhone").value;
    let product = document.getElementById("productSelect").value;
    let quantity = document.getElementById("quantity").value;
    let notes = document.getElementById("notes").value;

    if (!clientName || !clientPhone || !product || !quantity) {
        alert("Por favor completa todos los campos requeridos");
        return;
    }

    let session = JSON.parse(localStorage.getItem("session")) || { user: "visitante", role: "Visitante" };

    let newOrder = {
        id: Date.now(),
        clientName: clientName,
        clientPhone: clientPhone,
        product: product,
        quantity: parseInt(quantity),
        notes: notes || "Sin notas adicionales",
        createdBy: session.user
    };

    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    orders.push(newOrder);
    localStorage.setItem("orders", JSON.stringify(orders));

    alert("Pedido guardado exitosamente");
    document.getElementById("orderForm").reset();
    document.getElementById("quantity").value = 1;

    displayOrders();
    updateDashboard();
}

// Agregar al carrito (desde el catálogo)
function addToCart(productId) {
    showSection('pedidos');
    let products = JSON.parse(localStorage.getItem('products')) || [];
    let prod = products.find(p => p.id === productId);
    if (prod) {
        let select = document.getElementById('productSelect');
        if (select) {
            select.value = prod.name;
        }
    }
}

// Mostrar todos los pedidos pendientes
function displayOrders() {
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let session = JSON.parse(localStorage.getItem("session")) || { user: "visitante", role: "Visitante" };
    let ordersList = document.getElementById("ordersList");

    if (!ordersList) return;

    ordersList.innerHTML = "";
    
    // Filtrar por rol
    if (session && session.role !== "Administrador") {
        orders = orders.filter(o => o.createdBy === session.user);
    }

    if (orders.length === 0) {
        ordersList.innerHTML = `<div class="empty-orders">${t('order.emptyPending') || 'No hay pedidos pendientes'}</div>`;
        return;
    }

    orders.forEach(order => {
        let phoneText = order.clientPhone ? `<br>📞 ${order.clientPhone}` : "";
        let btnActions = (session && session.role === "Administrador") 
            ? `<div style="display: flex; gap: 10px; margin-top: 12px;">
                <button class="mark-as-sold-btn" onclick="markAsSold(${order.id})">${t('order.markSoldBtn') || 'Marcar Vendido'}</button>
                <button class="delete-order-btn" onclick="deleteOrder(${order.id})">${t('order.deleteBtn') || 'Eliminar'}</button>
               </div>`
            : "";
        
        let orderElement = document.createElement("div");
        orderElement.className = "order-item";
        orderElement.innerHTML = `
            <div class="order-header">
                <div>
                    <div class="order-detail-label">${t('order.label.client') || 'CLIENTE'}</div>
                    <div class="order-detail-value">${order.clientName}${phoneText}</div>
                </div>
                <div>
                    <div class="order-detail-label">${t('order.label.product') || 'PRODUCTO'}</div>
                    <div class="order-detail-value">${typeof translateProductName === 'function' ? translateProductName(order.product) : order.product}</div>
                </div>
                <div>
                    <div class="order-detail-label">${t('order.label.quantity') || 'CANTIDAD'}</div>
                    <div class="order-detail-value">${order.quantity}</div>
                </div>
                <div>
                    <div class="order-detail-label">${t('order.label.id') || 'ID'}</div>
                    <div class="order-detail-value">#${order.id}</div>
                </div>
            </div>
            <div class="order-notes">
                <span class="order-notes-label">${t('order.notesLabel') || 'NOTAS'}</span>
                <div class="order-notes-text">${order.notes}</div>
            </div>
            ${btnActions}
        `;
        ordersList.appendChild(orderElement);
    });
}

// Marcar pedido como vendido
function markAsSold(orderId) {
    let orders = JSON.parse(localStorage.getItem("orders"));
    let soldOrders = JSON.parse(localStorage.getItem("soldOrders"));
    let products = JSON.parse(localStorage.getItem("products"));
    
    let order = orders.find(o => o.id === orderId);
    
    if (order) {
        // Buscar el precio del producto en la lista de productos
        let product = products.find(p => p.name === order.product);
        let price = product ? product.price : 0;
        let total = (price * order.quantity).toFixed(0);
        
        let today = new Date();
        let dateVended = `${today.getDate()} de ${getMonthName(today.getMonth())} de ${today.getFullYear()}`;
        
        let soldOrder = {
            ...order,
            dateVended: dateVended,
            total: "$" + parseInt(total).toLocaleString('es-CO')
        };
        
        soldOrders.push(soldOrder);
        orders = orders.filter(o => o.id !== orderId);
        
        localStorage.setItem("orders", JSON.stringify(orders));
        localStorage.setItem("soldOrders", JSON.stringify(soldOrders));
        
        displayOrders();
        displaySoldOrders();
        updateDashboard();
    }
}

// Obtener nombre del mes
function getMonthName(monthIndex) {
    const months = ["enero", "febrero", "marzo", "abril", "mayo", "junio", 
                   "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return months[monthIndex];
}

// Mostrar pedidos vendidos
function displaySoldOrders() {
    let soldOrders = JSON.parse(localStorage.getItem("soldOrders")) || [];
    let session = JSON.parse(localStorage.getItem("session")) || { user: "visitante", role: "Visitante" };
    let soldOrdersList = document.getElementById("soldOrdersList");

    if (!soldOrdersList) return;

    soldOrdersList.innerHTML = "";
    
    // Filtrar por rol
    if (session && session.role !== "Administrador") {
        soldOrders = soldOrders.filter(o => o.createdBy === session.user);
    }

    if (soldOrders.length === 0) {
        soldOrdersList.innerHTML = `<div class="empty-orders">${t('order.emptySold') || 'No hay pedidos completados'}</div>`;
        return;
    }

    soldOrders.forEach(order => {
        let phoneText = order.clientPhone ? `<br>📞 ${order.clientPhone}` : "";
        let orderElement = document.createElement("div");
        orderElement.className = "sold-order-item";
        orderElement.innerHTML = `
            <div class="sold-order-header">
                <div>
                    <div class="order-detail-label">${t('order.label.client') || 'CLIENTE'}</div>
                    <div class="sold-order-detail-value">${order.clientName}${phoneText}</div>
                </div>
                <div>
                    <div class="order-detail-label">${t('order.label.product') || 'PRODUCTO'}</div>
                    <div class="sold-order-detail-value">${typeof translateProductName === 'function' ? translateProductName(order.product) : order.product}</div>
                </div>
                <div>
                    <div class="order-detail-label">${t('order.label.quantity') || 'CANTIDAD'}</div>
                    <div class="sold-order-detail-value">${order.quantity}</div>
                </div>
                <div>
                    <div class="order-detail-label">${t('order.label.total') || 'TOTAL'}</div>
                    <div class="sold-order-detail-value">${order.total}</div>
                </div>
            </div>
            <div class="order-notes">
                <span class="order-notes-label">${t('order.notesLabel') || 'NOTAS'}</span>
                <div class="order-notes-text">${order.notes}</div>
            </div>
            <div>
                <span class="sold-status-badge">✓ ${t('order.soldOn') || 'Vendido el'} ${order.dateVended}</span>
            </div>
        `;
        soldOrdersList.appendChild(orderElement);
    });
}

// Eliminar pedido
function deleteOrder(orderId) {
    if (confirm("¿Estás seguro de que deseas eliminar este pedido?")) {
        let orders = JSON.parse(localStorage.getItem("orders"));
        orders = orders.filter(order => order.id !== orderId);
        localStorage.setItem("orders", JSON.stringify(orders));
        displayOrders();
        updateDashboard();
    }
}

// Buscar pedidos
function searchOrders() {
    let searchTerm = document.getElementById("searchOrders").value.toLowerCase();
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let soldOrders = JSON.parse(localStorage.getItem("soldOrders")) || [];
    let session = JSON.parse(localStorage.getItem("session")) || { user: "visitante", role: "Visitante" };
    let ordersList = document.getElementById("ordersList");
    let soldOrdersList = document.getElementById("soldOrdersList");
    
    // Filtrar por rol
    if (session && session.role !== "Administrador") {
        orders = orders.filter(o => o.createdBy === session.user);
        soldOrders = soldOrders.filter(o => o.createdBy === session.user);
    }

    if (!searchTerm) {
        displayOrders();
        displaySoldOrders();
        return;
    }

    // Filtrar pedidos pendientes
    let filteredOrders = orders.filter(order => {
        return order.clientName.toLowerCase().includes(searchTerm) ||
               (order.clientPhone && order.clientPhone.includes(searchTerm)) ||
               order.product.toLowerCase().includes(searchTerm) ||
               order.id.toString().includes(searchTerm);
    });

    // Mostrar pedidos pendientes filtrados
    if (ordersList) {
        ordersList.innerHTML = "";
        if (filteredOrders.length === 0) {
            ordersList.innerHTML = `<div class="empty-orders">${t('order.emptyPendingSearch') || 'No se encontraron resultados'}</div>`;
        } else {
            filteredOrders.forEach(order => {
                let phoneText = order.clientPhone ? `<br>📞 ${order.clientPhone}` : "";
                let btnActions = (session && session.role === "Administrador") 
                    ? `<div style="display: flex; gap: 10px; margin-top: 12px;">
                        <button class="mark-as-sold-btn" onclick="markAsSold(${order.id})">${t('order.markSoldBtn') || 'Marcar Vendido'}</button>
                        <button class="delete-order-btn" onclick="deleteOrder(${order.id})">${t('order.deleteBtn') || 'Eliminar'}</button>
                       </div>`
                    : "";
                
                let orderElement = document.createElement("div");
                orderElement.className = "order-item";
                orderElement.innerHTML = `
                    <div class="order-header">
                        <div>
                            <div class="order-detail-label">${t('order.label.client') || 'CLIENTE'}</div>
                            <div class="order-detail-value">${order.clientName}${phoneText}</div>
                        </div>
                        <div>
                            <div class="order-detail-label">${t('order.label.product') || 'PRODUCTO'}</div>
                            <div class="order-detail-value">${typeof translateProductName === 'function' ? translateProductName(order.product) : order.product}</div>
                        </div>
                        <div>
                            <div class="order-detail-label">${t('order.label.quantity') || 'CANTIDAD'}</div>
                            <div class="order-detail-value">${order.quantity}</div>
                        </div>
                        <div>
                            <div class="order-detail-label">${t('order.label.id') || 'ID'}</div>
                            <div class="order-detail-value">#${order.id}</div>
                        </div>
                    </div>
                    <div class="order-notes">
                        <span class="order-notes-label">${t('order.notesLabel') || 'NOTAS'}</span>
                        <div class="order-notes-text">${order.notes}</div>
                    </div>
                    ${btnActions}
                `;
                ordersList.appendChild(orderElement);
            });
        }
    }

    // Filtrar pedidos vendidos
    let filteredSoldOrders = soldOrders.filter(order => {
        return order.clientName.toLowerCase().includes(searchTerm) ||
               order.product.toLowerCase().includes(searchTerm) ||
               order.id.toString().includes(searchTerm);
    });

    // Mostrar pedidos vendidos filtrados
    if (soldOrdersList) {
        soldOrdersList.innerHTML = "";
        if (filteredSoldOrders.length === 0) {
            soldOrdersList.innerHTML = `<div class="empty-orders">${t('order.emptySoldSearch') || 'No se encontraron resultados'}</div>`;
        } else {
            filteredSoldOrders.forEach(order => {
                let phoneText = order.clientPhone ? `<br>📞 ${order.clientPhone}` : "";
                let orderElement = document.createElement("div");
                orderElement.className = "sold-order-item";
                orderElement.innerHTML = `
                    <div class="sold-order-header">
                        <div>
                            <div class="order-detail-label">${t('order.label.client') || 'CLIENTE'}</div>
                            <div class="sold-order-detail-value">${order.clientName}${phoneText}</div>
                        </div>
                        <div>
                            <div class="order-detail-label">${t('order.label.product') || 'PRODUCTO'}</div>
                            <div class="sold-order-detail-value">${typeof translateProductName === 'function' ? translateProductName(order.product) : order.product}</div>
                        </div>
                        <div>
                            <div class="order-detail-label">${t('order.label.quantity') || 'CANTIDAD'}</div>
                            <div class="sold-order-detail-value">${order.quantity}</div>
                        </div>
                        <div>
                            <div class="order-detail-label">${t('order.label.total') || 'TOTAL'}</div>
                            <div class="sold-order-detail-value">${order.total}</div>
                        </div>
                    </div>
                    <div class="order-notes">
                        <span class="order-notes-label">${t('order.notesLabel') || 'NOTAS'}</span>
                        <div class="order-notes-text">${order.notes}</div>
                    </div>
                    <div>
                        <span class="sold-status-badge">✓ ${t('order.soldOn') || 'Vendido el'} ${order.dateVended}</span>
                    </div>
                `;
                soldOrdersList.appendChild(orderElement);
            });
        }
    }
}

// =============================
// 📊 ACTUALIZAR DASHBOARD
// =============================

function updateDashboard() {
    let products = JSON.parse(localStorage.getItem("products")) || [];
    let orders = JSON.parse(localStorage.getItem("orders")) || [];
    let soldOrders = JSON.parse(localStorage.getItem("soldOrders")) || [];

    let totalProductsElement = document.getElementById("totalProducts");
    let pendingOrdersElement = document.getElementById("pendingOrders");
    let soldOrdersElement = document.getElementById("soldOrders");

    if (totalProductsElement) {
        totalProductsElement.innerText = products.length;
    }
    if (pendingOrdersElement) {
        pendingOrdersElement.innerText = orders.length;
    }
    if (soldOrdersElement) {
        soldOrdersElement.innerText = soldOrders.length;
    }
}

// Cargar opciones de productos en el formulario de pedidos
function loadProductOptions() {
    let products = JSON.parse(localStorage.getItem("products")) || [];
    let productSelect = document.getElementById("productSelect");

    if (!productSelect) return;

    // Limpiar opciones excepto la primera
    while (productSelect.options.length > 1) {
        productSelect.remove(1);
    }

    // Añadir opciones dinámicamente
    products.forEach(product => {
        let option = document.createElement("option");
        option.value = product.name;
        let priceDiscounted = product.discount > 0 
            ? Math.round(product.price * (1 - product.discount / 100))
            : product.price;
        option.textContent = `${translateProductName(product.name)} - $${priceDiscounted.toLocaleString('es-CO')}`;
        productSelect.appendChild(option);
    });
}

// Cargar pedidos cuando se abre la sección
document.addEventListener("DOMContentLoaded", () => {
    displayOrders();
    displaySoldOrders();
    displayProducts();
    updateDashboard();
    loadProductOptions();
    displayUsers();
    loadRoleOptions();
    
    // Mostrar pedidos cada vez que se abre la sección de pedidos
    let observer = new MutationObserver(() => {
        let pedidosSection = document.getElementById("pedidos");
        if (pedidosSection && !pedidosSection.classList.contains("hidden")) {
            displayOrders();
            displaySoldOrders();
        }
    });

    observer.observe(document.body, { subtree: true, attributes: true, attributeFilter: ["class"] });
});


// Buscar productos por nombre
function searchProducts() {
    let input = document.getElementById("searchInput").value.toLowerCase();
    let products = document.querySelectorAll("#productosCatalogo .product-card");

    products.forEach(product => {
        let name = product.querySelector("h3").innerText.toLowerCase();
        if (name.includes(input)) {
            product.style.display = "block";
        } else {
            product.style.display = "none";
        }
    });
}

// =============================
// 👥 GESTIÓN DE USUARIOS Y ROLES
// =============================

// Inicializar roles por defecto
if (!localStorage.getItem("roles")) {
    localStorage.setItem("roles", JSON.stringify([
        { name: "Administrador", perms: { add: true, edit: true, delete: true, history: true } },
        { name: "Usuario", perms: { add: false, edit: false, delete: false, history: false } }
    ]));
}

// Cargar opciones de roles en el select
function loadRoleOptions() {
    let roles = JSON.parse(localStorage.getItem("roles")) || [];
    let roleSelect = document.getElementById("newUserRole");
    
    if (!roleSelect) return;
    
    roleSelect.innerHTML = "";
    roles.forEach(role => {
        let option = document.createElement("option");
        option.value = role.name;
        option.textContent = role.name;
        roleSelect.appendChild(option);
    });
}

// Añadir nuevo rol
function addNewRole(event) {
    event.preventDefault();
    let roleName = document.getElementById("newRoleName").value;
    let roles = JSON.parse(localStorage.getItem("roles")) || [];
    
    if (roles.find(r => r.name.toLowerCase() === roleName.toLowerCase())) {
        alert("Ese rol ya existe");
        return;
    }
    
    let newRole = {
        name: roleName,
        perms: {
            add: document.getElementById("permAdd").checked,
            edit: document.getElementById("permEdit").checked,
            delete: document.getElementById("permDelete").checked,
            history: document.getElementById("permHistory").checked
        }
    };
    
    roles.push(newRole);
    localStorage.setItem("roles", JSON.stringify(roles));
    alert("Rol creado exitosamente");
    document.getElementById("addRoleForm").reset();
    loadRoleOptions();
}

// Añadir nuevo usuario
function addNewUser(event) {
    event.preventDefault();
    let username = document.getElementById("newUsername").value;
    let pass = document.getElementById("newUserPass").value;
    let fullName = document.getElementById("newUserFullName").value;
    let role = document.getElementById("newUserRole").value;
    
    let users = JSON.parse(localStorage.getItem("users")) || [];
    
    if (users.find(u => u.user === username)) {
        alert("El usuario ya existe");
        return;
    }
    
    users.push({
        user: username,
        pass: pass,
        name: fullName,
        photo: "",
        role: role
    });
    
    localStorage.setItem("users", JSON.stringify(users));
    alert("Usuario creado exitosamente");
    document.getElementById("addUserForm").reset();
    displayUsers();
}

// Mostrar lista de usuarios
function displayUsers() {
    let users = JSON.parse(localStorage.getItem("users")) || [];
    let usersList = document.getElementById("usersList");
    
    if (!usersList) return;
    
    usersList.innerHTML = "";
    users.forEach(u => {
        let userCard = document.createElement("div");
        userCard.className = "product-card";
        userCard.style.textAlign = "center";
        userCard.style.padding = "20px";
        
        let deleteBtnHTML = "";
        if (u.user !== "AdminPro" && u.user !== "usuario1") {
            deleteBtnHTML = `<button class="delete-btn" onclick="deleteUser('${u.user}')" style="margin-top: 10px; width: 100%; background-color: #e74c3c;">🗑️ Eliminar</button>`;
        }
        
        userCard.innerHTML = `
            <h3>${u.name}</h3>
            <p style="color: var(--neon); margin: 5px 0;">@${u.user}</p>
            <p style="font-size: 0.9em; background: rgba(255,255,255,0.1); padding: 5px; border-radius: 5px;">Rol: <b>${u.role}</b></p>
            ${deleteBtnHTML}
        `;
        usersList.appendChild(userCard);
    });
}

// Eliminar usuario
function deleteUser(username) {
    if (confirm("¿Estás seguro de que deseas eliminar este usuario?")) {
        let users = JSON.parse(localStorage.getItem("users")) || [];
        users = users.filter(u => u.user !== username);
        localStorage.setItem("users", JSON.stringify(users));
        displayUsers();
    }
}


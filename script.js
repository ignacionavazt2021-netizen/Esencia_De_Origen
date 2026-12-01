const products = [
  {
    id: "costilla",
    name: "Costilla Comiteca",
    price: 8,
    image: "imagenes/costilla.png",
    instructions: "imagenes/costilla-instrucciones.png",
    description:
      "Esencia para preparar costilla de res o cerdo con sabor tradicional.",
  },
  {
    id: "butifarra",
    name: "Butifarra de Origen",
    price: 23,
    image: "imagenes/butifarra.png",
    instructions: "imagenes/butifarra-instrucciones.png",
    description: "Esencia para preparar butifarra con carne de cerdo molida.",
  },
  {
    id: "chorizo",
    name: "Chorizo de Origen",
    price: 35,
    image: "imagenes/chorizo.png",
    instructions: "imagenes/chorizo-instrucciones.png",
    description: "Esencia para preparar chorizo con carne de cerdo molida.",
  },
];
const $ = (id) => document.getElementById(id),
  money = (n) => "$" + n.toLocaleString("es-MX") + " MXN";
let cart = {};
try {
  cart = JSON.parse(localStorage.getItem("esenciaCarrito") || "{}") || {};
} catch {
  cart = {};
}
$("productGrid").innerHTML = products
  .map(
    (p) =>
      `<article class="product"><img src="${p.image}" alt="Etiqueta de ${p.name}"><div class="product-body"><small>ESENCIA DE ORIGEN</small><h3>${p.name}</h3><p>${p.description}</p><div class="price">${money(p.price)}</div><div class="product-actions"><button class="add" data-add="${p.id}">＋ Agregar al carrito</button><button class="recipe" data-recipe="${p.id}">Ver receta</button></div></div></article>`,
  )
  .join("");
function save() {
  localStorage.setItem("esenciaCarrito", JSON.stringify(cart));
  render();
}
function add(id) {
  cart[id] = (cart[id] || 0) + 1;
  save();
  openCart();
}
function change(id, delta) {
  cart[id] = Math.max(0, (cart[id] || 0) + delta);
  if (!cart[id]) delete cart[id];
  save();
}
function render() {
  let count = 0,
    total = 0;
  const lines = [];
  products.forEach((p) => {
    const q = cart[p.id] || 0;
    if (!q) return;
    count += q;
    total += p.price * q;
    lines.push(
      `<div class="cart-line"><img src="${p.image}" alt=""><div class="cart-info"><strong>${p.name}</strong><small>${money(p.price)} c/u</small><div class="qty"><button data-change="${p.id}" data-delta="-1" aria-label="Disminuir cantidad">−</button><span>${q}</span><button data-change="${p.id}" data-delta="1" aria-label="Aumentar cantidad">＋</button><button class="remove" data-remove="${p.id}" aria-label="Eliminar ${p.name}" title="Eliminar">🗑️</button></div></div></div>`,
    );
  });
  $("checkout").disabled = count === 0;
  $("count").textContent = count;
  $("total").textContent = money(total);
  $("cartItems").innerHTML =
    lines.join("") ||
    "<p>Tu carrito está vacío. ¡Explora nuestras esencias!</p>";
}
function openCart() {
  $("overlay").hidden = false;
  $("drawer").classList.add("open");
  $("drawer").setAttribute("aria-hidden", "false");
}
function closeCart() {
  $("overlay").hidden = true;
  $("drawer").classList.remove("open");
  $("drawer").setAttribute("aria-hidden", "true");
}
document.addEventListener("click", (e) => {
  const addButton = e.target.closest("[data-add]"),
    recipeButton = e.target.closest("[data-recipe]"),
    changeButton = e.target.closest("[data-change]"),
    removeButton = e.target.closest("[data-remove]");
  if (addButton) add(addButton.dataset.add);
  if (changeButton)
    change(changeButton.dataset.change, Number(changeButton.dataset.delta));
  if (removeButton) {
    delete cart[removeButton.dataset.remove];
    save();
  }
  if (recipeButton) {
    const p = products.find((x) => x.id === recipeButton.dataset.recipe);
    $("recipeTitle").textContent = "Preparación: " + p.name;
    $("recipeImg").src = p.instructions;
    $("recipeDialog").showModal();
  }
});
$("openCart").onclick = openCart;
$("closeCart").onclick = closeCart;
$("overlay").onclick = closeCart;
$("closeRecipe").onclick = () => $("recipeDialog").close();
$("checkout").onclick = () => {
  const items = products.filter((product) => cart[product.id] > 0);
  if (!items.length) return;

  const lines = items.map((product) => {
    const quantity = cart[product.id];
    return `${quantity} × ${product.name} (${money(product.price)} c/u)`;
  });
  const body = [
    "Hola, me gustaría hacer el siguiente pedido:",
    "",
    ...lines,
    "",
    "Total: " + $("total").textContent,
  ].join("\r\n");
  window.location.href =
    "mailto:eseciadeorigen.mx@gmail.com?subject=" +
    encodeURIComponent("Pedido de Esencia de Origen") +
    "&body=" +
    encodeURIComponent(body);
};
render();

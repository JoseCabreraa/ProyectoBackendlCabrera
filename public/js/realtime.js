const socket = io();

socket.on("update-products", (products) => {
    const list = document.getElementById("products-list");
    list.innerHTML = "";
    products.forEach((p) => {
        const li = document.createElement("li");
        li.innerHTML = `<strong>${p.title}</strong> - $${p.price} (id: ${p.id})`;
        list.appendChild(li);
    });
});

document.getElementById("create-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.target));
    data.thumbnails = data.thumbnails ? data.thumbnails.split(",") : [];
    data.status = true;
    socket.emit("create-product", data);
});

document.getElementById("delete-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const id = e.target.id.value;
    socket.emit("delete-product", id);
});

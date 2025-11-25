const express = require("express");
const path = require("path");
const { Server } = require("socket.io");
const handlebars = require("express-handlebars");

const productsRouter = require("./src/routers/products.router");
const cartsRouter = require("./src/routers/carts.router");
const viewsRouter = require("./src/routers/views.router");
const ProductManager = require("./src/managers/ProductManager");

const app = express();
const PORT = 8080;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));

app.engine("handlebars", handlebars.engine());
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "src", "views"));

app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

const httpServer = app.listen(PORT, () => {
  console.log(`Servidor escuchando en http://localhost:${PORT}`);
});

const io = new Server(httpServer);
const pm = new ProductManager();

io.on("connection", async (socket) => {
  console.log("Cliente conectado");

  const products = await pm.getProducts();
  socket.emit("update-products", products);

  socket.on("create-product", async (data) => {
    await pm.addProduct(data);
    const updated = await pm.getProducts();
    io.emit("update-products", updated);
  });

  socket.on("delete-product", async (id) => {
    await pm.deleteProduct(id);
    const updated = await pm.getProducts();
    io.emit("update-products", updated);
  });
});

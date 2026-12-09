
import { useState, useEffect } from "react";
import API from "./api/axios";
import "./App.css";

function App() {
  // States
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [cart, setCart] = useState(() => {
    return JSON.parse(localStorage.getItem("cart")) || [];
  });

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user")) || null;
  });

  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);

  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [loginMessage, setLoginMessage] = useState("");

  const [registerName, setRegisterName] = useState("");
  const [registerEmail, setRegisterEmail] = useState("");
  const [registerPassword, setRegisterPassword] = useState("");
  const [registerMessage, setRegisterMessage] = useState("");

  // Fetch products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const response = await API.get("/products");
        setProducts(response.data.products);
      } catch (error) {
        console.error("Error fetching products:", error);
      }
    };

    fetchProducts();
  }, []);

  // Save cart in localStorage
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(cart));
  }, [cart]);
 const handlePlaceOrder = async () => {
  if (!user) {
    alert("Please login before placing an order.");
    return;
  }

  if (cart.length === 0) {
    alert("Your cart is empty.");
    return;
  }

  try {
    const response = await API.post("/orders", {
      user: user.id,
      products: cart.map((item) => ({
        product: item._id,
        quantity: item.quantity,
      })),
      totalAmount: cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
      ),
    });

    alert(response.data.message);
    setCart([]);
  } catch (error) {
    console.error("Order error:", error);
    alert(error.response?.data?.message || "Could not place order.");
  }
};
  // Register
  const handleRegister = async () => {
    setRegisterMessage("");

    if (!registerName || !registerEmail || !registerPassword) {
      setRegisterMessage("Please fill all fields.");
      return;
    }

    try {
      await API.post("/auth/register", {
        name: registerName.trim(),
        email: registerEmail.trim().toLowerCase(),
        password: registerPassword,
      });

      setRegisterMessage("Registration successful! Please login.");
      setRegisterName("");
      setRegisterEmail("");
      setRegisterPassword("");
    } catch (error) {
      setRegisterMessage(
        error.response?.data?.message || "Registration failed."
      );
    }
  };

  // Login
  const handleLogin = async () => {
    setLoginMessage("");

    const email = loginEmail.trim().toLowerCase();

    if (!email || !loginPassword) {
      setLoginMessage("Please enter email and password.");
      return;
    }

    try {
      const response = await API.post("/auth/login", {
        email,
        password: loginPassword,
      });

      if (!response.data.token || !response.data.user) {
        setLoginMessage("Login response is incomplete.");
        return;
      }

      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      setUser(response.data.user);
      setLoginEmail("");
      setLoginPassword("");
      setShowLogin(false);
    } catch (error) {
      console.error("Login error:", error.response?.data || error);
      setLoginMessage(
        error.response?.data?.message || "Login failed. Please try again."
      );
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // Add to cart
  const addToCart = (product) => {
    setCart((previousCart) => {
      const existingProduct = previousCart.find(
        (item) => item._id === product._id
      );

      if (existingProduct) {
        return previousCart.map((item) =>
          item._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousCart, { ...product, quantity: 1 }];
    });
  };

  // Increase quantity
  const increaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart.map((item) =>
        item._id === id
          ? { ...item, quantity: item.quantity + 1 }
          : item
      )
    );
  };

  // Decrease quantity
  const decreaseQuantity = (id) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          item._id === id
            ? { ...item, quantity: item.quantity - 1 }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Remove from cart
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter((item) => item._id !== id)
    );
  };

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesCategory =
      category === "All" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  // Cart total
  const cartTotal = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="app">
      <nav className="navbar">
        <h2>ShopEase</h2>

        <input
          type="text"
          placeholder="Search products..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div>
          {user ? (
            <>
              <span>Welcome, {user.name}</span>
              <button onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <button onClick={() => setShowLogin(true)}>Login</button>
              <button onClick={() => setShowRegister(true)}>Register</button>
            </>
          )}

          <span>Cart: {cart.length}</span>
        </div>
      </nav>

      <main>
        <h1>Welcome to ShopEase</h1>
        <p>Find your favourite products here.</p>

        <section>
          <h2>Categories</h2>

          <button onClick={() => setCategory("All")}>All</button>
          {[...new Set(products.map((p) => p.category))].map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)}>
              {cat}
            </button>
          ))}
        </section>

        <section>
          <h2>Our Products</h2>

          {filteredProducts.length === 0 ? (
            <p>No products found.</p>
          ) : (
            <div className="products">
              {filteredProducts.map((product) => (
                <div className="product-card" key={product._id}>
                  <img src={product.image} alt={product.name} />
                  <h3>{product.name}</h3>
                  <p>{product.description}</p>
                  <h3>₹{product.price}</h3>
                  <button onClick={() => addToCart(product)}>
                    Add to Cart
                  </button>
                  <button onClick={() => setSelectedProduct(product)}>
                    View Details
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        {selectedProduct && (
          <section className="product-details">
            <h2>Product Details</h2>

            <img src={selectedProduct.image} alt={selectedProduct.name} />

            <h3>{selectedProduct.name}</h3>

            <p>{selectedProduct.description}</p>

            <h3>Price: ₹{selectedProduct.price}</h3>

            <p>Available Stock: {selectedProduct.stock}</p>

            <button onClick={() => addToCart(selectedProduct)}>
              Add to Cart
            </button>

            <button onClick={() => setSelectedProduct(null)}>
              Close Details
            </button>
          </section>
        )}

        <section>
          <h2>Your Cart</h2>

          {cart.length === 0 ? (
            <p>Your cart is empty.</p>
          ) : (
            <>
              {cart.map((item) => (
                <div key={item._id} className="cart-item">
                  <h3>{item.name}</h3>
                  <p>₹{item.price}</p>

                  <button onClick={() => decreaseQuantity(item._id)}>-</button>

                  <span>{item.quantity}</span>

                  <button onClick={() => increaseQuantity(item._id)}>+</button>

                  <button onClick={() => removeFromCart(item._id)}>
                    Remove
                  </button>
                </div>
              ))}

              <h3>Total: ₹{cartTotal}</h3>
              <button onClick={handlePlaceOrder}>Place Order</button>
            </>
          )}
        </section>
      </main>

      {showLogin && (
        <div className="modal">
          <h2>Login</h2>

          <input
            type="email"
            placeholder="Email"
            value={loginEmail}
            onChange={(e) => setLoginEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={loginPassword}
            onChange={(e) => setLoginPassword(e.target.value)}
          />

          <button onClick={handleLogin}>Login</button>
          <button onClick={() => setShowLogin(false)}>Close</button>

          <p>{loginMessage}</p>
        </div>
      )}

      {showRegister && (
        <div className="modal">
          <h2>Register</h2>

          <input
            type="text"
            placeholder="Name"
            value={registerName}
            onChange={(e) => setRegisterName(e.target.value)}
          />

          <input
            type="email"
            placeholder="Email"
            value={registerEmail}
            onChange={(e) => setRegisterEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={registerPassword}
            onChange={(e) => setRegisterPassword(e.target.value)}
          />

          <button onClick={handleRegister}>Register</button>
          <button onClick={() => setShowRegister(false)}>Close</button>

          <p>{registerMessage}</p>
        </div>
      )}
      <footer>
        <p>© 2026 ShopEase. All rights reserved.</p>
      </footer>
    </div>
  );
}

export default App;

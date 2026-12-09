-- Jalankan pada database yang sudah dipilih/terkoneksi (defaultdb / coffeeshop_db)

-- Kategori
INSERT INTO categories (name, description) VALUES
('Kopi', 'Minuman kopi premium'),
('Non Kopi', 'Minuman non kopi'),
('Makanan', 'Makanan ringan dan snack');

-- Admin default
-- Password: admin123 (hash bcrypt)
INSERT INTO users (name, email, password, phone, role) VALUES
('Admin CoffeeShop', 'admin@coffeeshop.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '08123456789', 'admin');

-- Customer default
-- Password: customer123
INSERT INTO users (name, email, password, phone, role) VALUES
('Customer Demo', 'customer@coffeeshop.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', '08123456780', 'customer');

-- Menu kopi
INSERT INTO menus (category_id, name, description, price, image, stock, is_available) VALUES
(1, 'Espresso', 'Kopi hitam pekat dengan crema sempurna', 25000, 'espresso.jpg', 50, 1),
(1, 'Latte', 'Espresso dengan susu steamed dan busa halus', 32000, 'latte.jpg', 50, 1),
(1, 'Cappuccino', 'Espresso dengan lebih banyak busa susu', 34000, 'cappuccino.jpg', 50, 1),
(1, 'Americano', 'Espresso dicampur air panas', 27000, 'americano.jpg', 50, 1),
(1, 'Mocha', 'Espresso, cokelat, dan susu', 36000, 'mocha.jpg', 50, 1),
(2, 'Matcha Latte', 'Teh hijau matcha dengan susu', 35000, 'matcha.jpg', 50, 1),
(2, 'Cokelat Panas', 'Cokelat hangat lezat', 30000, 'hot_chocolate.jpg', 50, 1),
(3, 'Croissant', 'Roti khas Prancis renyah', 22000, 'croissant.jpg', 30, 1),
(3, 'Brownies', 'Kue cokelat panggang legit', 25000, 'brownie.jpg', 30, 1);

# Blackbox Testing — CoffeeShop Backend API

Tujuan: verifikasi perilaku API dari luar (tanpa lihat kode internal). Fokus input → output, status code, response body.

## Environment
- Prod: `https://backend-azure-ten-50.vercel.app/api`
- Dev: `http://localhost:3001/api`
- Auth: JWT Bearer token dari `POST /auth/login`

## Test Cases

### 1. Auth
| No | Test | Input | Expected |
| 1.1 | Register user baru | email, password, name, phone, role=customer | 201, user created |
| 1.2 | Register email duplikat | email sudah terdaftar | 400/409, error |
| 1.3 | Login benar | email + password valid | 200, token + user |
| 1.4 | Login salah | password salah | 401, error |
| 1.5 | Login user tidak terdaftar | email palsu | 401 |
| 1.6 | Route butuh auth, tanpa token | header kosong | 401 |
| 1.7 | Token expired | token kadaluarsa | 401 |

### 2. Menu (baca publik)
| No | Test | Input | Expected |
| 2.1 | Lihat semua menu | GET /menus | 200, array |
| 2.2 | Menu by ID valid | GET /menus/:id | 200, detail |
| 2.3 | Menu ID tidak ada | GET /menus/9999 | 404 |
| 2.4 | Filter by category | GET /menus?category_id=1 | 200, filtered |

### 3. Order (auth customer)
| No | Test | Input | Expected |
| 3.1 | Buat order valid | items, total_price | 201, order created |
| 3.2 | Order item kosong | items = [] | 400 |
| 3.3 | Total price tidak cocok | manipulated | 400 |
| 3.4 | Lihat order sendiri | GET /orders | 200, milik user |
| 3.5 | Order ID user lain | GET /orders/:id_other | 403/404 |
| 3.6 | Update status (admin) | PATCH /orders/:id status=completed | 200 admin / 403 customer |

### 4. Payment
| No | Test | Input | Expected |
| 4.1 | Bayar order pending | order_id, amount = total | 201, order status updated |
| 4.2 | Bayar order sudah lunas | order_id sudah paid | 400 |
| 4.3 | Amount kurang | amount < total | 400 |

### 5. Admin
| No | Test | Input | Expected |
| 5.1 | Buat kategori | name | 201 admin / 403 customer |
| 5.2 | Buat menu | name, price, category_id | 201 admin |
| 5.3 | Price negatif | price = -1000 | 400 |

## Status Code Guide
- 200 OK · 201 Created · 400 Bad Request · 401 Unauthorized · 403 Forbidden · 404 Not Found · 500 Server Error

## Cara Eksekusi
1. Pakai Postman / Insomnia / curl.
2. Daftarkan user customer + admin, ambil token via login.
3. Sertakan header `Authorization: Bearer <token>` di route butuh auth.
4. Jalankan tiap test case, catat actual vs expected.
5. Tandai PASS/FAIL; buat bug report kalau mismatch.

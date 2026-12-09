# 🐾 Thương Pet Spa — Tiệm Spa & Chăm Sóc Thú Cưng

Web app mô phỏng quản lý tiệm spa thú cưng phong cách **Hồng Đào Tối Giản**, 100% static client-side (không cần build step, không cần backend), sẵn sàng đẩy thẳng lên **Vercel**.

## ✨ Tính năng nổi bật
- **Phong cách Hồng Đào Tối Giản** + 3 theme có thể mở khóa trong game (*Matcha & Kem Bơ*, *Lavender & Bầu Trời*, *Cà Phê Mật Ong*).
- **12 giống thú cưng SVG tự vẽ** chia 5 bậc hiếm (Thường → Khá hiếm → Hiếm → Sử thi → Bí ẩn ???), thay đổi biểu cảm và hiển thị phụ kiện trực tiếp trên bàn spa.
- **Mini-game chăm sóc mượt mà** (hỗ trợ cả chuột, phím `Space` và cảm ứng điện thoại):
  - Gỡ rối / Chà bọt (kéo qua lại)
  - Xả nước (giữ và thả đúng vùng xanh lá, chọn đúng nước ấm/mát)
  - Sấy khô (canh thanh nhiệt tránh quá nóng)
  - Cắt tỉa & Cắt móng (bấm đúng nhịp vùng xanh lá)
  - Chọn đúng sữa tắm, tinh dầu, phụ kiện
- **Quản lý tiệm hoàn chỉnh**: Nhập kho vật tư, nâng cấp trang bị/trang trí/nhân viên phụ việc tự động, tùy chỉnh giá bán, đánh giá & phản hồi hồi phục danh tiếng, Sổ tay thú cưng (Petdex), Bảng Xếp Hạng đấu với các tiệm NPC.
- **Lưu trữ thông minh**: Tự động lưu vào `localStorage`, hỗ trợ **Đăng nhập Google đồng bộ đám mây (Supabase)** để lưu trạng thái đang chơi dở giữa nhiều thiết bị + Xuất/Nhập tệp `.json`.
- **Âm thanh Web Audio API**: Hiệu ứng bong bóng, cắt tỉa, tính tiền + nhạc nền lofi nhẹ nhàng tạo trực tiếp bằng trình duyệt.

## ☁️ Bật Đăng nhập Google & Lưu đám mây (Miễn phí với Supabase)
1. Tạo 1 project miễn phí tại [supabase.com](https://supabase.com).
2. Vào **SQL Editor** → dán toàn bộ nội dung tệp `supabase-setup.sql` và bấm **Run** để tạo bảng `player_saves` kèm bảo mật RLS.
3. Vào **Authentication → Providers → Google**, bật **Enable Google** và điền Google Client ID / Secret (tạo tại Google Cloud Console), sau đó vào **Authentication → URL Configuration** thêm link Vercel của bạn vào **Site URL** và **Redirect URLs**.
4. Vào **Project Settings → API**, copy **Project URL** và **anon public key** dán vào tệp `js/supabase-config.js`, rồi push lại lên GitHub!

## 🎨 Hướng dẫn Reskin nhanh
1. **Đổi bảng màu / font chữ**: Mở `css/tokens.css` và chỉnh các biến `--accent`, `--bg-gradient`, `--stage-wall`.
2. **Đổi tên thương hiệu / câu chữ**: Chỉnh trong `index.html` và `js/data.js`.
3. **Thêm giống thú cưng, vật tư, nâng cấp**: Chỉnh mảng `PETS`, `SUPPLIES`, `UPGRADES` trong `js/data.js`.

## 🚀 Đẩy lên Vercel (2 cách)
### Cách 1: Qua GitHub (khuyên dùng)
1. Push thư mục này lên một repository GitHub.
2. Vào [vercel.com/new](https://vercel.com/new) → Import repo đó.
3. Framework Preset: **Other** (không cần Build Command, Output Directory để mặc định `.`).
4. Bấm **Deploy** — xong sau ~10 giây!

### Cách 2: Qua Vercel CLI
```bash
npx vercel
```
(Chạy `npx vercel --prod` để đẩy lên domain chính thức.)

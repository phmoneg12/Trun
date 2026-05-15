# Hướng dẫn tích hợp Chatbot vào Website trường học

## Cách 1: Dùng mã nhúng (Embed Code)

1. **Đăng nhập vào Dashboard** và vào mục **Integration**.
2. **Sao chép** đoạn mã `<script>` được hiển thị.
3. **Mở file HTML** của website trường học (hoặc CMS).
4. **Dán mã** trước thẻ `</body>` (cuối trang).
5. **Lưu và xuất bản** website.

### Ví dụ mã nhúng:
```html
<script src="https://your-domain.com/widget.js" data-domain="school.edu.vn" data-school-id="abc-123"></script>
```

## Cách 2: Tuỳ chỉnh nâng cao

Bạn có thể tuỳ chỉnh giao diện chatbot qua Dashboard:
- **Màu sắc**: Đổi màu chủ đạo phù hợp với thương hiệu
- **Tên bot**: Đặt tên cho chatbot (vd: "Trợ lý Trường THPT A")
- **Avatar**: Thêm ảnh đại diện cho bot
- **Lời chào**: Thiết lập tin nhắn chào mừng khi người dùng mở chat

## Yêu cầu hệ thống

- Website cần hỗ trợ JavaScript
- Trình duyệt hiện đại (Chrome, Firefox, Safari, Edge)
- Không yêu cầu thêm thư viện nào khác

## Bảo mật

- Chatbot chỉ hoạt động trên domain đã đăng ký trong Dashboard
- Mỗi phiên chat được quản lý độc lập qua Session ID
- Dữ liệu được lưu trữ an toàn

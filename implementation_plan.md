# Mô tả mục tiêu (Goal Description)

Xây dựng một hệ thống chatbot tùy chỉnh dành cho các trường học, cho phép nhà trường tự cung cấp dữ liệu nội bộ (Private Data) và nhúng (embed) vào website của họ một cách dễ dàng. Hệ thống bao gồm một Dashboard quản lý trực quan, công nghệ RAG để trả lời dựa trên dữ liệu riêng, và khả năng tìm kiếm thông tin bên ngoài (Web Search/MCP Tools) khi dữ liệu nội bộ không có câu trả lời. 

Hệ thống được thiết kế để tối ưu chi phí (Zero Cost) trong bản demo, cung cấp trải nghiệm mượt mà, và có hệ thống quản lý session độc lập cho từng người dùng để tránh lỗi chéo dữ liệu cache.

## Yêu cầu người dùng đánh giá (User Review Required)

> [!IMPORTANT]
> **Vai trò của Cerebras API và Gemini API**: Bạn có yêu cầu sử dụng Cerebras API cho hệ thống RAG và Gemini API cho phần trả lời. Thông thường, Cerebras cung cấp suy luận LLM tốc độ cao (như Llama 3). Tôi đề xuất luồng sau: 
> 1. Dùng một mô hình Embedding miễn phí (như của HuggingFace hoặc BGE) để tạo vector cho dữ liệu nhà trường.
> 2. Dùng **Cerebras API** để trích xuất, đánh giá độ liên quan và tổng hợp thông tin RAG cực nhanh từ cơ sở dữ liệu.
> 3. Cung cấp ngữ cảnh đã lọc đó cho **Gemini API** để Gemini đóng vai trò tổng tư lệnh, xử lý ngôn ngữ tự nhiên, sử dụng Tools (Web Search) nếu cần và giao tiếp linh hoạt với người dùng cuối. 
> Bạn có đồng ý với kiến trúc phân chia này không?

> [!WARNING]
> **Cơ sở dữ liệu (Database) cho bản Demo**: Để đảm bảo dễ phát triển và không tốn phí thiết lập server cho bản Demo, dự án sẽ sử dụng Next.js kết hợp với một Vector Database cục bộ (ví dụ: ChromaDB hoặc in-memory vector store) và SQLite để lưu trữ cấu hình nhà trường. Khi sẵn sàng cho Production thực tế, ta có thể dễ dàng chuyển sang Supabase (Postgres + pgvector).

> [!TIP]
> **Quản lý Cache & Session thông minh**: Để giải quyết triệt để lỗi "người dùng này refresh mà người kia bị xóa cache", hệ thống sẽ sử dụng cơ chế `Session-Based`. Trình duyệt của mỗi người dùng truy cập website sẽ tự sinh ra một mã `session_id` duy nhất (lưu trong `sessionStorage`). Khi họ tải lại trang (refresh), `sessionStorage` bị xóa hoặc reset, một `session_id` mới sẽ được tạo ra, bắt đầu một cuộc hội thoại mới tinh mà không ảnh hưởng tới bất kỳ ai khác.

## Những điểm bổ sung để hệ thống hoàn thiện hơn (Architectural Additions)

Dựa trên cái nhìn tổng quát, tôi đã thêm một số tính năng thiết yếu để hệ thống thực sự "sẵn sàng" và chuyên nghiệp:
1. **Bảo mật truy cập (Domain Whitelisting)**: Nhà trường cần nhập domain website của họ vào Dashboard. Chatbot sẽ chỉ hoạt động trên những domain đã được cấp phép, ngăn chặn việc bị người lạ lấy mã nhúng gắn vào trang web khác để phá hoại.
2. **Tuỳ biến giao diện Widget (Appearance Customization)**: Dashboard cần có phần cho phép nhà trường đổi màu sắc chủ đạo, tên bot, avatar, và lời chào ban đầu (Welcome message) để phù hợp với bộ nhận diện thương hiệu của từng trường.
3. **Phân tách Widget Code**: Giao diện Chatbot sẽ được tải thông qua một thẻ `<script>` siêu nhẹ, tiêm (inject) một `iframe` hoặc Shadow DOM vào website đích để không gây xung đột CSS với website của nhà trường.

## Kế hoạch triển khai (Proposed Changes)

Dự án sẽ được phát triển theo mô hình Full-stack với **Next.js 14**, **Tailwind CSS** và **Shadcn UI** để đảm bảo giao diện Dashboard trực quan, hiện đại và "đẹp" như bạn yêu cầu.

### 1. Phần Frontend: Dashboard quản lý (Next.js)
Tạo một Dashboard trực quan với các trang:
- **Overview (Tổng quan)**: Hướng dẫn nhanh và trạng thái hoạt động của Chatbot.
- **Knowledge Base (Nguồn dữ liệu)**: Giao diện cho phép nhà trường nhập văn bản trực tiếp (thông tin trường, điểm chuẩn, giới thiệu khoa/giáo viên). Dữ liệu này sẽ được tự động xử lý và lưu vào Vector DB.
- **Customization (Tuỳ chỉnh)**: Thiết lập màu sắc, avatar, và System Prompt (Ví dụ: "Bạn là chatbot của Trường THPT A, hãy trả lời lịch sự...").
- **Integration (Tích hợp)**: Cung cấp đoạn mã `<script>` để copy-paste vào website trường học (Giống hệt cách tích hợp n8n hoặc Intercom).

### 2. Phần Backend & RAG Engine (Next.js API Routes)
- **Ingestion API**: API nhận dữ liệu từ Dashboard, cắt nhỏ (chunking), tạo embedding và lưu trữ vào Vector Store.
- **Luồng RAG (Retrieval-Augmented Generation)**:
  1. Nhận câu hỏi từ Widget (kèm `session_id`).
  2. Tìm kiếm các đoạn thông tin liên quan trong Vector Database.
  3. Gửi thông tin tìm được qua **Cerebras API** để tóm tắt / chắt lọc.
  4. Nếu thông tin RAG không đủ, kích hoạt Tool (Web Search như DuckDuckGo/Tavily) để lấy thêm thông tin.
  5. Đưa toàn bộ Context + Câu hỏi tới **Gemini API** để sinh câu trả lời cuối cùng và trả về cho Widget.

### 3. Phần Chatbot Widget (Embeddable Script)
- Xây dựng một file JavaScript tĩnh (ví dụ: `widget.js`). Khi được nhúng vào website, nó sẽ tự động render một nút Chat ở góc dưới màn hình. Khi click vào, cửa sổ chat mở ra với UI đẹp mắt, có hỗ trợ markdown.

### 4. Tài liệu hướng dẫn (Documentation)
- Tạo một file `integration_guide.md` (và hiển thị trực tiếp trên Dashboard) hướng dẫn chi tiết cách nhà trường dán mã nhúng vào thẻ `<head>` hoặc `<body>` của website.

## Kế hoạch kiểm thử (Verification Plan)

### Kiểm thử tự động & Thủ công (Testing)
- **Kiểm tra luồng RAG**: Nhập dữ liệu ảo về một trường học (ví dụ: Trường Đại học B, điểm chuẩn ngành IT là 25). Hỏi chatbot xem nó có lấy đúng dữ liệu private này không.
- **Kiểm tra Fallback (Web Search)**: Hỏi một câu hỏi nằm ngoài dữ liệu nhà trường (ví dụ: "Tin tức giáo dục hôm nay"). Chatbot phải sử dụng tool search để trả lời thay vì ảo giác (hallucination).
- **Kiểm tra độc lập Session/Cache**: Mở 2 tab ẩn danh khác nhau, thực hiện 2 cuộc trò chuyện khác nhau. Refresh 1 tab để đảm bảo chỉ cuộc trò chuyện của tab đó bị làm mới, tab kia hoàn toàn không bị ảnh hưởng.
- **Kiểm tra nhúng (Embed Test)**: Tạo một file `index.html` tĩnh độc lập (giả lập website nhà trường) và nhúng script vào để kiểm tra tính năng hoạt động có phá vỡ CSS của trang đích hay không.

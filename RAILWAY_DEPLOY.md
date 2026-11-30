# Triển khai Sunwin Dashboard + API trên Railway

## 1. Đưa source lên GitHub

- Giải nén thư mục project này.
- Tạo repository GitHub riêng và upload toàn bộ nội dung thư mục (giữ nguyên `src/`, `public/`, `package-lock.json`, `Dockerfile`, `railway.json`).
- Không upload `.env`, `sessions/`, hoặc dữ liệu thật. Không commit mật khẩu/tokens.

## 2. Tạo Railway service

- Railway → New Project → Deploy from GitHub Repo → chọn repository.
- Railway tự dùng `Dockerfile` trong repo. Docker image cài Node.js 22 và Chromium cho Playwright.
- Trong service → Settings → Networking → Generate Domain để tạo URL public.

## 3. Cấu hình Variables

Tạo các biến sau trong Railway → service → Variables:

| Variable | Giá trị |
|---|---|
| `SUNWIN_USERNAME` | Tên đăng nhập Sunwin của bạn |
| `SUNWIN_PASSWORD` | Mật khẩu Sunwin |
| `SUNWIN_SESSION_FILE` | `/app/sessions/session.json` |
| `SUNWIN_DATA_DIR` | `/app/data` |
| `SUNWIN_GAMES` | `all` |
| `SUNWIN_HOST` | `0.0.0.0` |
| `DASHBOARD_USER` | Tên đăng nhập bảo vệ dashboard, ví dụ `viewer` |
| `DASHBOARD_PASSWORD` | Mật khẩu mạnh, dài và riêng biệt |

Railway tự cấp `PORT`; không cần đặt `PORT` thủ công. Đặt `DASHBOARD_USER` và `DASHBOARD_PASSWORD` để bật Basic Auth cho cả dashboard và API. Nếu để trống cả hai, các endpoint sẽ public không cần đăng nhập.

## 4. Tạo volume bền vững

Trong Railway service → Volumes → Add Volume:

- Mount path `/app/data` để giữ lịch sử JSON/JSONL qua lần deploy/restart.
- Tạo volume thứ hai mount `/app/sessions` để giữ session đăng nhập.

Không dùng volume cho source code. Volume không tự đồng bộ giữa nhiều replicas; chỉ chạy một replica collector để tránh nhiều phiên đăng nhập/thu thập trùng nhau.

## 5. Kiểm tra

Sau khi deploy thành công, mở domain được Railway cấp:

- `/` — dashboard.
- `/healthz` — health check nội bộ Railway.
- `/health` — trạng thái collector và storage.
- `/games` — danh sách game.
- `/games/tai-xiu/latest` — dữ liệu mới nhất của Tài Xỉu.
- `/games/tai-xiu/history?limit=100` — lịch sử.
- `/games/tai-xiu/results?limit=100` — kết quả.

Trình duyệt sẽ hỏi Basic Auth nếu bạn đã cấu hình `DASHBOARD_USER` và `DASHBOARD_PASSWORD`.

## Ghi chú quan trọng

- Đây là collector/API đọc dữ liệu; dashboard không tạo dữ liệu giả. Game chỉ hiện dữ liệu khi collector nhận được dữ liệu từ nguồn.
- Lần khởi động đầu có thể mất vài phút vì Playwright/Chromium đăng nhập và khởi tạo adapters.
- Không gửi mật khẩu Sunwin hoặc session token qua chat. Chỉ nhập trong Railway Variables.
- Nên kiểm tra điều khoản sử dụng của nhà cung cấp trước khi vận hành collector.

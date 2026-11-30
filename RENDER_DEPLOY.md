# Triển khai Sunwin Dashboard + API trên Render

Project dùng Docker để chạy Node.js 22 + Chromium/Playwright. Một Render Web Service chạy đồng thời collector, dashboard và API JSON.

## 1. Đưa mã nguồn lên GitHub

1. Giải nén ZIP project.
2. Tạo repository GitHub riêng và upload toàn bộ nội dung thư mục.
3. Giữ nguyên `src/`, `public/`, `package.json`, `package-lock.json`, `Dockerfile` và `render.yaml`.
4. Không commit `.env`, `sessions/`, `data/`, mật khẩu hoặc session token.

## 2. Tạo dịch vụ Render

**Cách khuyên dùng — Blueprint:**

1. Đăng nhập Render, chọn **New → Blueprint**.
2. Kết nối GitHub và chọn repository vừa upload.
3. Render đọc `render.yaml`, tạo Docker Web Service, health check `/healthz` và persistent disk tại `/app/persist`.
4. Chọn Apply. Blueprint dùng gói `starter` vì collector cần chạy liên tục và lưu session/dữ liệu bền vững.

**Nếu tạo Web Service thủ công:**

- New → Web Service → chọn repository.
- Runtime: Docker; Dockerfile: `./Dockerfile`.
- Health Check Path: `/healthz`.
- Chọn gói có hỗ trợ Persistent Disk, gắn disk tại `/app/persist` (ít nhất 1 GB).
- Không đặt Start Command khác; Dockerfile đã có `CMD npm start`.

## 3. Khai báo Environment Variables

Trong Render → service → Environment, nhập các biến sau. Không gửi các giá trị bí mật qua chat hoặc commit lên GitHub.

| Key | Giá trị |
|---|---|
| `SUNWIN_USERNAME` | Tên đăng nhập Sunwin |
| `SUNWIN_PASSWORD` | Mật khẩu Sunwin |
| `SUNWIN_HOST` | `0.0.0.0` |
| `SUNWIN_GAMES` | `all` |
| `SUNWIN_DATA_DIR` | `/app/persist/data` |
| `SUNWIN_SESSION_FILE` | `/app/persist/sessions/session.json` |
| `DASHBOARD_USER` | Tên đăng nhập dashboard |
| `DASHBOARD_PASSWORD` | Mật khẩu dashboard mạnh, riêng biệt |

`PORT` do Render tự cấp; không tự đặt `PORT`. Cần cấu hình cả `DASHBOARD_USER` và `DASHBOARD_PASSWORD`: nếu để trống cả hai, dashboard và API không yêu cầu đăng nhập. Health check `/healthz` vẫn public và chỉ trả trạng thái sống tối thiểu.

Nếu dùng Blueprint, các biến bí mật có `sync: false`; Render sẽ yêu cầu bạn nhập trong lúc tạo/cập nhật service.

## 4. Mở dashboard và API

Sau khi deploy thành công, vào Render → service → **Settings → Domains** để mở domain `onrender.com`.

- `/` — dashboard.
- `/healthz` — health check tối thiểu.
- `/health` — trạng thái collector và lưu trữ (có bảo vệ Basic Auth).
- `/games` — danh sách game.
- `/games/tai-xiu/latest` — dữ liệu mới nhất.
- `/games/tai-xiu/snapshot` — snapshot.
- `/games/tai-xiu/history?limit=100` — lịch sử.
- `/games/tai-xiu/results?limit=100` — kết quả.

Đổi `tai-xiu` bằng key game khác. API chỉ chấp nhận GET. Trình duyệt sẽ yêu cầu Basic Auth khi bạn đã đặt thông tin dashboard.

## 5. Lưu ý vận hành

- Persistent Disk của Render gắn tại `/app/persist`; dữ liệu và session được lưu trong các thư mục con trên disk. Không scale nhiều instance: chỉ chạy một collector để tránh nhiều phiên đăng nhập/trùng dữ liệu.
- Lần chạy đầu có thể mất vài phút do Playwright/Chromium đăng nhập và khởi tạo game. HTTP server được mở trước bước đăng nhập để health check có thể phản hồi trong lúc khởi động.
- Nếu Render báo lỗi đăng nhập, kiểm tra username/password trong Environment và log của service. Không chia sẻ session file hoặc token.
- Gói Free có giới hạn về thời gian chạy và không có persistent disk phù hợp cho collector liên tục; cấu hình Blueprint chọn `starter` và disk 1 GB. Kiểm tra giá/khả dụng hiện tại trên Render trước khi tạo dịch vụ.
- Collector chỉ hiển thị dữ liệu mà nguồn cung cấp hoặc chương trình quan sát được; không đảm bảo có toàn bộ lịch sử phía nhà cung cấp và không dự đoán kết quả game.
- Kiểm tra điều khoản sử dụng của nhà cung cấp trước khi vận hành.

## Kiểm thử cục bộ

```bash
npm ci
npm test
npm run check
npm start
```

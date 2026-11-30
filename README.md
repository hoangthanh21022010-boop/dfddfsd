# SunwinApiData

Node.js thu dữ liệu thực tế của 15 game: WSS JSON/MessagePack, API HTTPS, snapshot, lịch sử và kết quả. Có API HTTP cục bộ và file JSON/JSONL riêng cho từng game. Danh sách endpoint nằm trong [docs/endpoints.json](docs/endpoints.json), URL quan sát nằm trong [docs/observed-urls.json](docs/observed-urls.json).

## Chạy

Cần Node.js 22.9+ và Chromium. Cài lần đầu:

```bash
npm ci
npx playwright install --with-deps chromium
cp .env.example .env
```

Điền `SUNWIN_USERNAME` và `SUNWIN_PASSWORD` trong `.env` trên máy của bạn, sau đó:

```bash
npm start
```

Chương trình đăng nhập qua website để lấy access token, WS token, refresh token và chữ ký phiên. Phiên lưu cục bộ ở `sessions/session.json`; tự làm mới khi hết hạn. Mật khẩu và phiên được loại khỏi Git. Nếu đã có Chromium hệ thống, đặt `SUNWIN_CHROMIUM_PATH=/usr/bin/chromium` trong `.env`.

## Chạy file riêng cho từng game

Sau khi cài dependency và điền `.env`, chọn file tương ứng trong bảng bên dưới. Ví dụ Sun Lân:

```bash
node sunlanapi.js
```

File tự đọc `.env` trong thư mục dự án, chỉ thu game đã chọn và in mỗi bản tin dữ liệu thành một dòng JSON ra terminal. Dữ liệu có `game`, `sessionId`, `kind`, `source`, `at` và `payload`; snapshot có lịch sử server trả, sự kiện `result` có kết quả công bố. Thông báo kết nối/khởi động nằm ở stderr. Vẫn lưu dữ liệu vào `data/` như trước. Các file dùng chung module trong `src/`, nên giữ nguyên cấu trúc repo khi chạy.

```bash
node sunlanapi.js --duration 60
node sunlanapi.js --server --port 3001
node xocdiatulinhapi.js --tu-linh-room bach-ho
```

Mặc định file riêng chạy liên tục và không mở server HTTP. `--server` hoặc `--port` bật API cục bộ khi cần. `Ctrl+C` để dừng. Có thể dùng `--help` để xem lựa chọn. Cấu hình `SUNWIN_GAMES=all` không làm file riêng chuyển sang đọc các game khác.

## Chạy collector tổng hợp

Mặc định chạy liên tục, đọc cả 15 game và mở API tại `http://127.0.0.1:3000`. Khởi động có thể mất vài phút vì phải tải website và game Sicbo. `Ctrl+C` dừng và lưu dữ liệu. Các lựa chọn:

```bash
npm run games
npm run login
npm start -- --games tai-xiu,sun-rong,volta --duration 120
npm start -- --games all --port 3001
npm start -- --games xoc-dia-tu-linh --tu-linh-room bach-ho
npm start -- --games tai-xiu --no-server
```

`--duration` tính từ khi các adapter khởi động xong; `0` chạy liên tục. Các phòng Tứ Linh: `hoang-kim-long`, `chu-tuoc`, `huyen-vu`, `bach-ho`. Mặc định là Hoàng Kim Long; mỗi lần chạy chọn một phòng.

## Các game

| File riêng | Key | Game | Cách đọc |
|---|---|---|---|
| `taixiuapi.js` | `tai-xiu` | Tài Xỉu | WSS MessagePack |
| `taixiuliveapi.js` | `tai-xiu-live` | Tài Xỉu Live | WSS JSON |
| `sunphungapi.js` | `sun-phung` | Sun Phụng / Phượng | WSS JSON |
| `sunlanapi.js` | `sun-lan` | Sun Lân | WSS JSON |
| `sunrongapi.js` | `sun-rong` | Sun Rồng | WSS JSON |
| `sunronghoapi.js` | `sun-rong-ho` | Sun Rồng Hổ | WSS JSON |
| `xocdialiveapi.js` | `xoc-dia-live` | Xóc Đĩa Live | WSS JSON |
| `xocdiatulinhapi.js` | `xoc-dia-tu-linh` | Xóc Đĩa Tứ Linh | WSS JSON |
| `baucualocthuapi.js` | `bau-cua-loc-thu` | Bầu Cua Lộc Thú | WSS JSON |
| `baucuaapi.js` | `bau-cua` | Bầu Cua | WSS JSON, vào phòng để đọc |
| `sunthethaoapi.js` | `sun-the-thao` | Sun Thể Thao | HTTPS + WSS |
| `voltaapi.js` | `volta` | Volta | HTTPS + WSS |
| `voltasapi.js` | `voltas` | VoltaS | HTTPS + WSS |
| `dagaapi.js` | `da-ga` | Đá Gà | HTTPS + WSS JSON lồng |
| `sicbomd5api.js` | `sicbo-md5` | Sicbo MD5 / Tài Phú | Mô hình dữ liệu đã giải mã trong Chromium |

Tứ Linh và Lộc Thú dùng chung một socket, tách dữ liệu theo `gid`. Khi có Sicbo, Tài Xỉu được đọc từ socket của trình duyệt để tránh hai phiên MiniGame cùng tài khoản. Tránh mở thêm website/chương trình bằng cùng tài khoản khi thu dữ liệu vì server có thể đóng phiên cũ.

## API đọc dữ liệu

```bash
curl http://127.0.0.1:3000/health
curl http://127.0.0.1:3000/games
curl http://127.0.0.1:3000/games/tai-xiu
curl http://127.0.0.1:3000/games/tai-xiu/latest
curl http://127.0.0.1:3000/games/tai-xiu/snapshot
curl 'http://127.0.0.1:3000/games/tai-xiu/history?limit=100'
curl 'http://127.0.0.1:3000/games/tai-xiu/results?limit=100'
```

Thay `tai-xiu` bằng bất kỳ key trong bảng. Chỉ chấp nhận GET. `limit` từ 1 đến 2000; kết quả theo thứ tự cũ đến mới, lấy các bản ghi gần nhất. `/games/:key` chứa `currentSessionId`, `snapshot`, `latest`, `history`, `results`, số bản tin và trạng thái kết nối. `/health` có lỗi lưu trữ và trạng thái từng game.

Dữ liệu ghi trong `data/<key>.json` và `data/<key>.jsonl`. JSONL giữ các sự kiện và nguồn dữ liệu. JSON giữ snapshot và tối đa 2000 mục lịch sử/kết quả, phục hồi các mục này khi chạy lại. `source: server` là lịch sử server cung cấp; `source: observed` là kết quả thu được khi chương trình chạy. Payload gốc được giữ để có thể đọc các trường riêng của từng game.

## Phạm vi dữ liệu

Lịch sử là phần server trả cho tài khoản và các kết quả tích lũy trong thời gian chạy. Đây không phải toàn bộ kho lịch sử của nhà cung cấp. Volta lấy 20 kết quả gần nhất mỗi 30 giây; các API trạng thái được gọi mỗi 10 giây. Sun Thể Thao lấy bóng đá live/lịch thi đấu 2 ngày và các sự kiện kết thúc quan sát được. Một số game chỉ trả chuỗi kết quả/thống kê, thiếu mã phiên; chương trình giữ `sessionId: null` cho các mục này, không suy ra mã phiên.

Đá Gà chỉ ghi kết quả phiên khi trạng thái `settled` và có trường thắng; thống kê cầu được lưu ở `/history`. Sun Phụng giữ `lastFlightRate` quan sát ở bản tin bay cuối của phiên; giá trị này chưa cộng jackpot, lịch sử `gr` giữ hệ số server cung cấp. Sicbo giữ MD5 công khai, khóa mở kết quả sau phiên và mặt xúc xắc từ dữ liệu trình duyệt. Adapter Sicbo cần Chromium chạy suốt phiên thu và phụ thuộc cấu trúc Cocos của website; chưa có bộ giải mã độc lập cho binary Socket.IO của nhà cung cấp.

Chương trình chỉ gửi đăng nhập, đăng ký luồng, vào phòng quan sát và heartbeat; các yêu cầu lấy dữ liệu là GET. Token không phải URL cố định: nó gắn với phiên, tài khoản và hạn dùng. URL video/asset có thể đổi khi website phát hành bản mới. Không có token hoặc mật khẩu thật trong repo; cần cấu hình `.env` trên máy chạy.

## Kiểm chứng

```bash
npm test
npm run check
```

[docs/validation.json](docs/validation.json) ghi số bản tin, lịch sử, kết quả và thời điểm của lần chạy thực tế. [docs/protocol.md](docs/protocol.md) mô tả handshake, mã bản tin và các trường đã quan sát.

## Dashboard website + API + Render

Project có dashboard tại `/` và API JSON chỉ đọc. Dashboard hiển thị trạng thái collector, số bản tin, thời điểm nhận dữ liệu, cùng các tab latest/snapshot/history/results cho từng game.

Triển khai bằng Render Blueprint theo [RENDER_DEPLOY.md](RENDER_DEPLOY.md). Blueprint dùng Dockerfile, health check `/healthz` và persistent disk tại `/app/persist`; Render tự cấp `PORT`. Cần nhập `SUNWIN_USERNAME`, `SUNWIN_PASSWORD`, `DASHBOARD_USER` và `DASHBOARD_PASSWORD` trong Environment của Render. Không commit bí mật vào GitHub.

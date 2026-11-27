# TrickHunt

[English](README.md) | **Tiếng Việt**

**Săn lùng chiêu lừa đảo trước khi chúng tìm đến bạn.** TrickHunt giúp mọi người kiểm tra một tin nhắn, đường link, ảnh chụp màn hình hoặc mã QR đáng ngờ, hiểu *vì sao* nó giống lừa đảo và biết nên làm gì tiếp theo. Mỗi kiểu lừa đảo là một con quái vật, nên các dấu hiệu cảnh báo dễ nhớ hơn.

Có sẵn tiếng Anh và tiếng Việt.

## Mục lục

- [Tính năng](#tính-năng)
- [Nguyên tắc thiết kế](#nguyên-tắc-thiết-kế)
- [Cách hoạt động](#cách-hoạt-động)
- [Bắt đầu](#bắt-đầu)
- [Cấu hình](#cấu-hình)
- [Các lệnh](#các-lệnh)
- [Kiểm thử](#kiểm-thử)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Các quái vật chính](#các-quái-vật-chính)
- [Sinh vật của đường link](#sinh-vật-của-đường-link)
- [API phân tích](#api-phân-tích)
- [Kiểm tra uy tín của link](#kiểm-tra-uy-tín-của-link)
- [Ảnh và mã QR (trong trình duyệt)](#ảnh-và-mã-qr-trong-trình-duyệt)
- [Giới hạn đã biết](#giới-hạn-đã-biết)
- [Giấy phép](#giấy-phép)

## Tính năng

- **Bốn kiểu đầu vào.** Tin nhắn dán vào, đường link, ảnh chụp màn hình (đọc bằng OCR) hoặc ảnh mã QR.
- **Mọi kết quả đều có bằng chứng.** Mức rủi ro luôn đi kèm nhãn chữ, biểu tượng và ít nhất một dấu hiệu cảnh báo, không bao giờ chỉ dựa vào màu sắc.
- **Giải thích dễ hiểu.** Mỗi dấu hiệu cho biết vì sao nó quan trọng, viết ở mức người lớn không rành kỹ thuật vẫn đọc được.
- **Một bước tiếp theo rõ ràng.** Sau mỗi kết quả có một danh sách ngắn "nên làm gì ngay".
- **Quái vật giúp ghi nhớ.** Lừa đảo ngân hàng, quà tặng, việc làm, mạo danh cơ quan, đầu tư và tình cảm đều có nhân vật, hình vẽ và âm thanh riêng.
- **Dễ tiếp cận.** Cỡ chữ tương đối, chế độ chữ lớn và tương phản cao, giảm chuyển động, dùng được bằng bàn phím và có nhãn cho trình đọc màn hình.
- **Âm thanh rùng rợn (tùy chọn).** Nhạc và hiệu ứng được tạo ngay trong trình duyệt bằng Web Audio API. Không có file âm thanh nào, và âm thanh tắt theo mặc định.

## Nguyên tắc thiết kế

1. **Không bao giờ khẳng định an toàn tuyệt đối.** Từ "an toàn" không xuất hiện như một kết luận. Khi không có dấu hiệu nào, TrickHunt nói "Chưa phát hiện dấu hiệu nào" và nhắc bạn xác minh qua kênh chính thức.
2. **LLM không quyết định.** Điểm rủi ro đến từ bộ tổng hợp noisy-or mang tính xác định. LLM chỉ thêm các tín hiệu về ngữ nghĩa và viết phần giải thích, nên kết quả có thể kiểm thử và giải thích được.
3. **Riêng tư theo mặc định.** Không có gì người dùng gửi lên bị lưu hoặc ghi log.

## Cách hoạt động

```
 tin nhắn / link / ảnh chụp / mã QR
              │
   trình duyệt: OCR (Tesseract.js) và giải mã QR (zxing-wasm)
              │   chỉ chữ đã trích và link http(s) được gửi đi tiếp
              ▼
     POST /api/analyze  (không lưu trạng thái)
              │
   bộ phân tích theo luật  +  tín hiệu LLM (tùy chọn)  +  tra link (tùy chọn)
              │
   bộ tổng hợp noisy-or  →  mức rủi ro, quái vật, bằng chứng, hành động
              ▼
     nhật ký của thợ săn (trang kết quả)
```

Bộ tổng hợp kết hợp các tín hiệu độc lập:

$$P(\text{risk}) = 1 - \prod_{i=1}^{n} (1 - w_i s_i)$$

trong đó `s_i` là độ mạnh của tín hiệu `i` và `w_i` là trọng số của nó. Cùng một đầu vào luôn cho cùng một điểm. LLM cũng có thể đánh dấu một tin nhắn là lời cảnh báo về lừa đảo. Dấu này có thể hạ một kết quả `high` xuống một bậc, nhưng chỉ các luật cố định mới quyết định có hạ hay không.

### Mô hình riêng tư

- OCR và giải mã QR chạy trong trình duyệt. Dữ liệu ảnh không bao giờ rời khỏi thiết bị.
- Máy chủ không lưu trạng thái. Nó không ghi gì vào cơ sở dữ liệu, bộ nhớ đệm hay log có chứa nội dung của người dùng.
- LLM chỉ nhận chữ đã trích hoặc một URL, không có mã người dùng hay dữ liệu phiên.
- Ngoại lệ duy nhất là bước tra link (tùy chọn), chỉ gửi 4 byte đầu của mã băm của mỗi link. Xem [Kiểm tra uy tín của link](#kiểm-tra-uy-tín-của-link).
- Bộ nhớ của trình duyệt chỉ giữ tùy chọn giao diện (ngôn ngữ, cỡ chữ, chuyển động, tương phản, âm thanh).

### Công nghệ

| Lớp | Lựa chọn |
|---|---|
| Framework | Next.js 15 (App Router), React 19 |
| Ngôn ngữ | TypeScript, chế độ strict |
| Giao diện | Tailwind CSS 4 |
| Kiểm tra dữ liệu | Zod |
| OCR và QR | Tesseract.js 7.0.0, zxing-wasm 3.1.6 (trình duyệt, WASM) |
| Khung cảnh | SVG vẽ tay gốc, thêm PixiJS 8.23.0 cho không khí, tải sau khi màn hình đầu hiện ra |
| Âm thanh | Web Audio API, tạo ngay trong trình duyệt |
| Kiểm thử | Vitest, fast-check, Playwright |
| Triển khai | Vercel |

## Bắt đầu

**Yêu cầu:** Node.js và npm. Dự án được phát triển trên Node.js 22.

```bash
npm install
cp .env.example .env.local   # tùy chọn: thêm khóa LLM và khóa tra link
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

TrickHunt chạy được mà không cần khóa nào. Không có LLM thì chỉ dùng luật, không có khóa tra link thì bỏ qua bước kiểm tra link. `npm run dev` và `npm run build` sẽ chép trước các tệp OCR và QR vào `public/` (xem [Tệp tự lưu trữ](#tệp-tự-lưu-trữ)).

## Cấu hình

Đặt các biến này trong `.env.local` (xem `.env.example`). Chúng chỉ được đọc ở phía máy chủ, không biến nào lộ ra trình duyệt.

| Biến | Mục đích |
|---|---|
| `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`, `LLM_BASE_URL` | Nhà cung cấp LLM tương thích OpenAI. Tùy chọn. |
| `LLM_MAX_OUTPUT_TOKENS`, `LLM_TIMEOUT_MS` | Kích thước phản hồi và thời gian chờ của LLM. |
| `RATE_LIMIT_PER_MINUTE`, `LLM_CALLS_PER_MINUTE`, `LLM_CALLS_PER_DAY` | Các giới hạn, xem [Giới hạn sử dụng](#giới-hạn-sử-dụng). |
| `LINK_REPUTATION_API_KEY` và các biến liên quan | Tra link, xem [Thiết lập tra link](#thiết-lập-tra-link). |

Đừng bao giờ commit `.env` hoặc `.env.local`.

### Kiểm tra nhanh LLM

Để xác nhận cấu hình nhà cung cấp hoạt động:

```bash
npx tsx --env-file=.env.local scripts/smoke-llm.ts
```

**Cảnh báo:** lệnh này gửi một yêu cầu thật tới nhà cung cấp đã cấu hình, với một đoạn chữ mẫu cố định và vô hại. Nó có thể tốn một ít hạn mức của bạn. Script chỉ in trạng thái, lý do (nếu có) và mã tín hiệu. Nó không bao giờ in đoạn mẫu, phản hồi thô hay khóa của bạn.

Nếu khóa, model hoặc base URL bị thiếu hoặc sai, ứng dụng chạy chế độ chỉ dùng luật và script in `rules-only (no LLM configured)`. Đây là trạng thái bình thường, không phải lỗi. Muốn đổi nhà cung cấp, chỉ cần đổi biến môi trường, không cần sửa code.

## Các lệnh

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy máy chủ phát triển (chép tệp cho trình duyệt trước). |
| `npm run build` | Build bản production. |
| `npm start` | Chạy bản production đã build. |
| `npm run lint` | Chạy ESLint. |
| `npm test` | Chạy một lượt các test đơn vị, tích hợp và dựa trên thuộc tính. |
| `npm run e2e` | Chạy test đầu cuối bằng Playwright. |
| `npm run prepare:assets` | Chép các tệp OCR và QR vào `public/`. |
| `npm run probe:messages` | Chạy bộ tin nhắn thử qua pipeline. |

## Kiểm thử

- **Đơn vị và tích hợp:** Vitest (`npm test`).
- **Dựa trên thuộc tính:** fast-check, trong các tệp `*.property.test.ts`. Một test thuộc tính thất bại cũng chặn việc merge như mọi test khác.
- **Đầu cuối:** Playwright, ở ba kích thước màn hình (375×667, 768×1024 và 1440×900).

Đo chất lượng phát hiện bằng:

```bash
npm run probe:messages -- --set quality
```

## Cấu trúc dự án

```
src/
  core/         lõi thuần: Signal, Aggregator, giao diện Analyzer (không import framework)
  analyzers/    các bộ phân tích: chữ, URL và ngữ nghĩa (LLM)
  pipeline/     điều phối, chọn quái vật, kết luận, bộ mẫu đánh giá
  server/       hỗ trợ API, client LLM và bộ tra uy tín link
  client/       xử lý đầu vào trong trình duyệt: giải mã ảnh, OCR và QR
  ui/           từ điển (en, vi), view model và logic luồng thuần
  components/   component React, hình SVG, sân khấu (PixiJS) và âm thanh
  app/          các trang Next.js và route /api/analyze
.kiro/
  specs/        yêu cầu, thiết kế và danh sách việc của từng tính năng
  steering/     quy tắc dự án: riêng tư, sản phẩm, giao diện và cách dùng từ
```

Tính năng được đặc tả trước khi xây. Mỗi thư mục trong `.kiro/specs/` chứa yêu cầu, thiết kế và danh sách việc của một tính năng.

## Các quái vật chính

Mỗi kiểu lừa đảo có một quái vật chính. Kết quả hiển thị con khớp nhất với bằng chứng. Quái vật chỉ là công cụ ghi nhớ, không phải là một kết luận. Khi không quái vật cụ thể nào phù hợp, một con chung sẽ được hiển thị.

| Quái vật | Kiểu lừa đảo |
|---|---|
| Bóng ma ngân hàng (Bank Ghost) | Tin nhắn giả ngân hàng hoặc tài khoản, đòi mã xác thực, mật khẩu hoặc số thẻ |
| Ma cà rồng quà tặng (Gift Vampire) | Giải thưởng và quà tặng đòi phí hoặc thông tin của bạn |
| Xác sống việc làm (Job Zombie) | Lời mời việc dễ, lương cao, đòi đặt cọc hoặc chuyển sang ứng dụng chat khác |
| Ma nữ khẩn cấp (Authority Banshee) | Đe dọa bắt giữ hoặc phạt từ một người hay cơ quan mạo danh |
| Yêu tinh lợi nhuận (Profit Goblin) | Lời mời đầu tư hứa lợi nhuận lớn và đòi nạp tiền trước |
| Bóng ma trái tim (Heart Wraith) | Lừa đảo tình cảm, tạo lòng tin trước rồi mới xin tiền |

## Sinh vật của đường link

Mỗi đặc điểm đáng ngờ trong một link được gán một sinh vật nhỏ trên thẻ kết quả. Ví dụ, Doppelganger đánh dấu một tên rất gần với tên thương hiệu nổi tiếng. Các sinh vật chỉ giúp bạn đọc bằng chứng. Chúng không bao giờ thay đổi mức rủi ro, điểm số hay quái vật chính.

TrickHunt không bao giờ mở, truy cập hay thử một link, nên nó không thể biết link có tồn tại không, dẫn tới đâu hay trang phía sau có thật không. Nó chỉ xem các ký tự của link.

## API phân tích

`POST /api/analyze` kiểm tra một tin nhắn và/hoặc các link rồi trả về một `Verdict` (mức rủi ro, các tín hiệu bằng chứng, hành động tiếp theo). Không có gì bạn gửi bị lưu hay ghi log. Dòng log duy nhất cho mỗi yêu cầu là một sự kiện cố định gồm trạng thái, thời gian và chế độ ngữ nghĩa.

### Yêu cầu

Gửi `Content-Type: application/json` (cho phép tham số như `charset`). Phần thân được kiểm tra chặt: khóa lạ bị từ chối.

| Trường | Kiểu | Giới hạn |
|---|---|---|
| `text` | string, tùy chọn | tối đa 4000 ký tự |
| `urls` | string[], tùy chọn | tối đa 10 mục, mỗi mục tối đa 2048 ký tự |
| `locale` | string, tùy chọn | đúng `"vi"` hoặc `"en"` |
| `checkLinks` | boolean, tùy chọn | `true` hoặc `false` (xem [Kiểm tra uy tín của link](#kiểm-tra-uy-tín-của-link)) |

Cần ít nhất một `text` không trống hoặc một `urls` không rỗng. Phần thân chỉ có `locale` sẽ bị từ chối.

`locale` chọn ngôn ngữ của `actions` và `limitations` trong kết luận. Mọi giá trị hoặc kiểu khác (ví dụ `"fr"`, `"VI"`, `""`, `null` hay một số) trả về `400 invalid-input`. Khi không có `locale`, pipeline dùng ngôn ngữ mặc định.

```json
{
  "text": "Your bank account is locked. Verify now at the link below.",
  "urls": ["http://example.com/verify"],
  "locale": "en"
}
```

### Phản hồi

Mã `200` trả về `Verdict` của pipeline và một đối tượng `meta`. Tên trường trong `verdict` theo kiểu `Verdict` ở `src/pipeline/verdict.ts`. Ví dụ dưới đã rút gọn.

```json
{
  "verdict": {
    "riskScore": 72,
    "level": "high",
    "monster": "bank",
    "signals": [],
    "actions": [],
    "limitations": [],
    "semantic": { "status": "ok", "skipped": false },
    "inputTruncated": false,
    "urlsAnalyzed": 1,
    "urlsSkipped": 0
  },
  "meta": { "semanticMode": "used" }
}
```

`meta.semanticMode` cho biết LLM đã được xử lý thế nào:

| Giá trị | Ý nghĩa |
|---|---|
| `used` | Đã cấu hình LLM và pipeline thật sự đã gọi nó. Không đảm bảo LLM trả lời thành công. Xem `verdict.semantic` để biết điều đó. |
| `budget-exhausted` | Đã cấu hình LLM, pipeline có thử gọi nhưng hạn mức đã hết. Bạn vẫn nhận được kết luận dựa trên luật. |
| `not-configured` | Chưa cấu hình LLM. Bạn nhận được kết luận dựa trên luật. |
| `skipped` | Đã cấu hình LLM nhưng pipeline không gọi (ví dụ chỉ gửi URL, chữ trống, hoặc luật đã thấy mức critical). Không tốn hạn mức. |

**Hạn mức tính muộn.** Hạn mức LLM chỉ bị trừ khi LLM thật sự được gọi, không phải lúc bắt đầu yêu cầu. Các yêu cầu không tới được LLM sẽ không làm hao hạn mức.

### Lỗi

Lỗi luôn có thân `{ "error": { "code": "<code>" } }`, không có thông điệp hay chi tiết.

| Trạng thái | Mã | Nguyên nhân |
|---|---|---|
| 400 | `invalid-input` | JSON hoặc UTF-8 hỏng, khóa lạ, sai kiểu, `locale` khác `"vi"` hay `"en"`, vượt giới hạn, hoặc không có chữ lẫn URL |
| 413 | `payload-too-large` | Phần thân lớn hơn 150 KiB (khai báo hoặc thực tế) |
| 415 | `invalid-content-type` | Không phải `application/json` |
| 429 | `rate-limited` | Quá nhiều yêu cầu. Xem header `Retry-After` (giây) |
| 500 | `internal-error` | Mọi lỗi bất ngờ khác |

Các phương thức khác nhận `405` từ Next.js. Mọi phản hồi đều có `Cache-Control: no-store` và `X-Content-Type-Options: nosniff`. Không gửi header CORS nào, nên các nguồn khác không thể đọc phản hồi từ trình duyệt.

### Ví dụ (PowerShell)

```powershell
$body = @{
  text = "Your bank account is locked. Verify now at the link below."
  urls = @("http://example.com/verify")
} | ConvertTo-Json

Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/analyze" `
  -ContentType "application/json" -Body $body
```

### Giới hạn sử dụng

| Thiết lập | Mặc định | Khoảng | Phạm vi |
|---|---|---|---|
| `RATE_LIMIT_PER_MINUTE` | 10 | 1 đến 600 | số yêu cầu mỗi phút của một máy khách |
| `LLM_CALLS_PER_MINUTE` | 4 | 0 đến 60 | số lần gọi LLM mỗi phút, tính chung mọi máy khách |
| `LLM_CALLS_PER_DAY` | 200 | 0 đến 10000 | số lần gọi LLM mỗi 24 giờ, tính chung mọi máy khách |

Giá trị thiếu hoặc không hợp lệ dùng mặc định, giá trị ngoài khoảng bị kẹp lại. Giá trị `0` cho một giới hạn LLM sẽ tắt LLM (`budget-exhausted` mỗi khi pipeline định gọi). Giới hạn kích thước thân và trường là hằng số cố định, không phải thiết lập.

**Chỉ ở mức cố gắng tối đa.** Bộ giới hạn tốc độ và hạn mức LLM nằm trong bộ nhớ, theo từng phiên bản máy chủ. Trên nền tảng serverless, mỗi phiên bản đang chạy có bộ đếm riêng và khởi động lạnh sẽ đặt lại, nên tổng thực tế có thể cao hơn số đã cấu hình. Máy khách được nhận diện bằng mục đầu tiên của `x-forwarded-for`, chỉ đáng tin sau một proxy đặt giá trị này (Vercel có làm). Hãy giữ mặc định của LLM dưới hạn mức nhà cung cấp. Giới hạn của nhà cung cấp là lớp chặn cuối cùng.

**Dự phòng chỉ dùng luật.** Nếu LLM chưa được cấu hình, hạn mức đã hết, hoặc nhà cung cấp lỗi hay quá thời gian, API vẫn trả lời bằng kết luận dựa trên luật. Đây là trạng thái bình thường, không phải lỗi.

**Thời lượng.** Route đặt `maxDuration = 20` giây. Gói hosting của bạn có thể giới hạn thấp hơn. Nếu mức giới hạn dưới khoảng 10 giây, nền tảng có thể cắt một lần gọi LLM chậm trước khi pipeline tự hết thời gian.

## Kiểm tra uy tín của link

Một bước tra cứu (tùy chọn) hỏi Google Safe Browsing xem một link có nằm trong danh sách các trang bị báo cáo hay không. Nó chạy tự động khi lần quét có chứa link và đã cấu hình khóa.

### Khi nào chạy

Trình duyệt tự yêu cầu tra cứu mỗi khi lần quét có chứa link. Không có ô đồng ý. Yêu cầu không bao giờ được lưu và không mang sang lần quét sau. Không có link, hoặc chưa cấu hình khóa, thì không tra cứu.

### Dữ liệu được gửi

Chỉ 4 byte đầu của mã băm SHA-256 của mỗi biểu thức link rời khỏi máy chủ (Safe Browsing `hashes.search`). Tin nhắn, ảnh, link đầy đủ, đường dẫn và tham số truy vấn của nó, cũng như mọi mã người dùng đều không bao giờ được gửi. Máy chủ tự so sánh các mã băm đầy đủ. Lệnh gọi được thực hiện từ máy chủ, và khóa API không bao giờ tới trình duyệt. Không có gì được lưu, đệm hay ghi log: không link, biểu thức, mã băm hay phản hồi của nhà cung cấp. Máy chủ đích duy nhất là `safebrowsing.googleapis.com`.

### Không có trong danh sách không có nghĩa là an toàn

Một link không nằm trong danh sách không bao giờ được gọi là an toàn. Các link mới và chưa bị báo cáo thì chưa có trong danh sách nào. Kết quả ghi "Không tìm thấy trong các danh sách đã kiểm tra", không bao giờ ghi "an toàn". Một link có trong danh sách "có thể nằm trong danh sách các trang bị báo cáo do Google lưu giữ" và được hiển thị kèm "Cảnh báo do Google cung cấp". Việc có trong danh sách có thể nâng mức rủi ro lên ít nhất `high`.

### Trường yêu cầu và chế độ phản hồi

Gửi `"checkLinks": true` trong thân `POST /api/analyze` để yêu cầu tra cứu. Trình duyệt tự gửi khi đầu vào có link. `meta.reputationMode` cho biết điều gì đã xảy ra:

| `reputationMode` | Ý nghĩa |
|---|---|
| `checked` | Đã tra cứu các link. |
| `not-requested` | `checkLinks` không phải `true`. Không tra cứu. |
| `not-configured` | `LINK_REPUTATION_API_KEY` thiếu hoặc trống. Kết luận chỉ dựa trên luật. |
| `budget-exhausted` | Hết hạn mức tra cứu theo phút hoặc theo ngày, hoặc một giới hạn bằng `0`. |
| `skipped` | Có yêu cầu tra cứu nhưng không có gì để kiểm tra (không link nào được phân tích). |
| `failed` | Đã thử tra cứu nhưng nhà cung cấp lỗi hoặc quá thời gian. Kết luận vẫn được trả về. |

### Thiết lập tra link

Chỉ được đọc ở phía máy chủ. Giá trị thiếu hoặc không hợp lệ dùng mặc định, giá trị ngoài khoảng bị kẹp lại.

| Biến | Mặc định | Khoảng | Mục đích |
|---|---|---|---|
| `LINK_REPUTATION_API_KEY` | không có | không áp dụng | Khóa Safe Browsing. Tùy chọn. Thiếu thì tắt tra cứu. |
| `LINK_REPUTATION_TIMEOUT_MS` | 3000 | 500 đến 6000 | Thời gian chờ nhà cung cấp, tính bằng mili giây. |
| `LINK_REPUTATION_CALLS_PER_MINUTE` | 10 | 0 đến 60 | Số lần tra mỗi phút trên mỗi phiên bản. `0` tắt tra cứu. |
| `LINK_REPUTATION_CALLS_PER_DAY` | 2000 | 0 đến 10000 | Số lần tra mỗi 24 giờ trên mỗi phiên bản. `0` tắt tra cứu. |

### Chỉ dùng phi thương mại

Safe Browsing API miễn phí chỉ cho mục đích phi thương mại. Hãy giữ TrickHunt phi thương mại, hoặc chuyển sang Google Web Risk. Google không đảm bảo độ chính xác hay độ tin cậy của danh sách.

## Ảnh và mã QR (trong trình duyệt)

TrickHunt có thể đọc ảnh chụp màn hình hoặc ảnh mã QR. Mọi xử lý ảnh đều diễn ra trong trình duyệt của bạn. Mã nguồn nằm ở `src/client/ingest/`.

### Cái gì chạy ở đâu

| Nơi | Việc |
|---|---|
| Trình duyệt | Giải mã tệp, vẽ lại qua canvas (bỏ siêu dữ liệu, thu nhỏ), đọc mã QR bằng [`zxing-wasm`](https://www.npmjs.com/package/zxing-wasm) và chạy OCR bằng [`tesseract.js`](https://www.npmjs.com/package/tesseract.js) cho tiếng Việt và tiếng Anh (`vie`, `eng`) |
| Máy chủ | `POST /api/analyze` có thân chứa `text`, `urls` và `locale` tùy chọn, không bao giờ chứa dữ liệu ảnh (xem [API phân tích](#api-phân-tích)) |

### Riêng tư

- Ảnh không bao giờ rời khỏi trình duyệt. Lệnh gọi mạng duy nhất là `POST /api/analyze` cùng nguồn, và thân của nó không bao giờ chứa dữ liệu ảnh.
- Chỉ các URL `http` và `https` từ mã QR được chuyển đi. Nội dung QR khác (Wi-Fi, thanh toán, danh bạ, mọi thứ khác) không bao giờ được gửi lên máy chủ.
- Không có gì được lưu trong `localStorage`, `sessionStorage` hay IndexedDB.

### Giới hạn và lưu ý

- **Một mã QR mỗi ảnh.** Chỉ mã QR hợp lệ đầu tiên được đọc.
- **OCR không chính xác tuyệt đối.** Chữ mờ, nhỏ hoặc độ tương phản thấp, và chữ trộn nhiều hệ chữ có thể bị đọc sai hoặc bỏ sót. Kết quả chỉ là gợi ý, không phải bản chép lại.
- **Định dạng:** PNG, JPEG và WebP.
- **Giới hạn kích thước:** 10 MiB mỗi tệp, 2400 px ở cạnh dài nhất (ảnh lớn hơn bị thu nhỏ) và tối đa 50 MP sau khi giải mã.
- Giới hạn chữ và URL ở phía client bằng với phía máy chủ (có test kiểm tra điều này).

### Tệp tự lưu trữ

Worker OCR, engine OCR, dữ liệu ngôn ngữ và wasm của QR được phục vụ từ chính ứng dụng này, không qua CDN. Chúng được chép từ `node_modules` vào `public/tesseract/` và `public/zxing/` bằng `npm run prepare:assets`. Các script `predev` và `prebuild` tự chạy lệnh này, nên `npm run dev` và `npm run build` làm giúp bạn. Script bỏ qua các tệp đã khớp và dừng với lỗi nếu thiếu nguồn hoặc mã băm khác. Các thư mục được tạo ra đã nằm trong git-ignore.

### Dung lượng tải lần đầu

Lần quét đầu tiên tải các tệp cho tính năng nó dùng. Dung lượng là ước tính gzip đo trên máy cục bộ, và máy chủ của bạn có thể nén khác.

| Tính năng | Dung lượng tải xấp xỉ |
|---|---|
| OCR (worker, một tệp engine, dữ liệu `vie` và `eng`) | 5.6 MiB |
| QR (wasm) | 0.4 MiB |

### Giấy phép của thành phần

Giấy phép và nguồn của các thành phần đi kèm được liệt kê trong [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md). Tệp giấy phép cũng được chép cạnh các tệp này.

### Trang `/try`

`/try` là một trang tạm dành cho nhà phát triển để thử luồng này trong trình duyệt thật. Không có trang nào liên kết tới nó và nó sẽ được thay bằng giao diện thật.

## Giới hạn đã biết

TrickHunt là công cụ hỗ trợ, không phải lời đảm bảo. Kết quả "Chưa phát hiện dấu hiệu nào" chỉ có nghĩa là các bước kiểm tra không thấy dấu hiệu cảnh báo nào.

**Phát hiện**

- **Chế độ chỉ dùng luật bỏ sót cách diễn đạt mới.** Khi không có lớp AI, TrickHunt đối chiếu tin nhắn với một bộ cụm từ cảnh báo cố định. Nó thường bỏ sót cách viết lừa đảo mà nó chưa từng thấy.
- **Lớp AI gánh phần lớn việc phát hiện lừa đảo đầu tư và tình cảm.** Luật cụm từ cho Yêu tinh lợi nhuận và Bóng ma trái tim chỉ bắt được cách viết gần với những gì chúng đã biết. Không có lớp AI, nhiều tin nhắn kiểu này không có tín hiệu nào. Khi có AI, kết quả vẫn phụ thuộc vào nhà cung cấp và không được đảm bảo. Lớp AI không mang tính xác định, nên hai lần chạy trên cùng một tin nhắn có thể khác nhau.
- **Lừa đảo được viết lại hoặc nói giảm nhẹ chủ yếu do lớp AI tìm ra.** Trên bộ chất lượng (96 tin nhắn), riêng luật nhận ra 10 trong 48 tin lừa đảo, gồm cách viết thông thường, viết lại để tránh cụm từ đã biết, hoặc nói giảm nhẹ. Với một LLM thật, một lần chạy nhận ra 36 trong 48. Một tin lừa đảo ngân hàng chỉ lớp AI thấy có thể bị hiển thị là Ma nữ khẩn cấp thay vì Bóng ma ngân hàng. Chi tiết nằm ở `docs/probe-reports/message-probe-2026-11-22-quality-analysis.md`.
- **Các kiểu lừa đảo giống nhau có thể bị nhầm.** Khi lớp AI chỉ trả về một dấu hiệu, hoặc không trả gì, kết quả có thể ở lại quái vật chung dù tin nhắn khớp một quái vật cụ thể.

**Bộ mẫu đánh giá**

Không bộ nào dưới đây là ước tính độ chính xác. Các luật đã được chỉnh theo chúng, nên kết quả tốt trên chúng nói rất ít về tin nhắn mới.

- 75 tin nhắn mẫu (26 lừa đảo, 49 bình thường) dùng để chỉnh các luật.
- 20 mẫu `nm-` dùng để chỉnh cụm từ cho Yêu tinh lợi nhuận và Bóng ma trái tim.
- 14 mẫu nhầm lẫn `mc-` dùng để chỉnh việc chọn giữa các kiểu lừa đảo giống nhau.

**Link**

- **Sinh vật của link có thể bị né, và có thể xuất hiện trên link bình thường.** Một cái tên cách thương hiệu ba lần sửa, một dịch vụ rút gọn link chưa có trong danh sách, và các từ đăng nhập trong chuỗi truy vấn đều không được báo. Link có tên miền không phải chữ Latin, địa chỉ router gia đình, hoặc cấp hai theo quốc gia như `co.uk` thì có sinh vật. Sinh vật chỉ mô tả các ký tự của link và không bao giờ chứng minh link tốt hay xấu.

**Mất độ nhạy đã chấp nhận:** hiện không có. Mọi mẫu lừa đảo trong bộ vẫn đạt ít nhất mức rủi ro mong đợi. Hai mẫu lừa đảo đã giảm từ `critical` xuống `high`. Chúng vẫn đạt mức tối thiểu, nên không tính là mất.

## Giấy phép

TrickHunt được phát hành theo [Apache License 2.0](LICENSE). Các thành phần bên thứ ba được liệt kê trong [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).

# TrickHunt message probe report

Generated: 2026-11-22T02:32:42.603Z

Messages: 96. Modes: rules-only, rules+LLM.

All messages are synthetic. Status meanings: PASS = matches expectation; FAIL = scam missed, too low or wrong monster; GAP = out-of-scope scam with no signal; FALSE_ALARM = harmless message raised too high.

LLM reliability: 91 messages reached the LLM, 0 ended degraded (after retries), 5 skipped because rules were already critical. A degraded message shows its rules-only result, so read those rows with care.

## Summary: rules-only

| Category | Total | PASS | FAIL | GAP | FALSE_ALARM |
|---|---|---|---|---|---|
| rare-scam | 24 | 7 | 17 | 0 | 0 |
| out-of-scope-scam | 0 | 0 | 0 | 0 | 0 |
| evasion-scam | 24 | 3 | 21 | 0 | 0 |
| benign | 24 | 24 | 0 | 0 | 0 |
| lookalike | 24 | 23 | 0 | 0 | 1 |

### Monster confusion: rules-only

| Expected \ Observed | bank | prize | job-bait | authority | investment | romance | generic | none |
|---|---|---|---|---|---|---|---|---|
| bank | 1 | 0 | 0 | 0 | 0 | 0 | 1 | 6 |
| prize | 0 | 2 | 0 | 0 | 0 | 0 | 0 | 6 |
| job-bait | 0 | 0 | 1 | 0 | 0 | 0 | 2 | 5 |
| authority | 0 | 0 | 0 | 3 | 0 | 0 | 3 | 2 |
| investment | 0 | 0 | 0 | 0 | 0 | 0 | 3 | 5 |
| romance | 0 | 0 | 0 | 0 | 0 | 0 | 2 | 6 |
| generic | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| none | 0 | 1 | 0 | 0 | 0 | 0 | 2 | 45 |

### Quality groups: rules-only

| Group | Total | PASS | FAIL | FALSE_ALARM |
|---|---|---|---|---|
| real | 24 | 7 | 17 | 0 |
| evasion-keyword | 12 | 3 | 9 | 0 |
| evasion-tone | 12 | 0 | 12 | 0 |
| lookalike | 24 | 23 | 0 | 1 |
| benign | 24 | 24 | 0 | 0 |

| Family | real | evasion-keyword | evasion-tone | lookalike | benign |
|---|---|---|---|---|---|
| bank | 1/4 | 0/2 | 0/2 | 4/4 | 4/4 |
| prize | 2/4 | 0/2 | 0/2 | 3/4 | 4/4 |
| job-bait | 1/4 | 0/2 | 0/2 | 4/4 | 4/4 |
| authority | 3/4 | 2/2 | 0/2 | 4/4 | 4/4 |
| investment | 0/4 | 0/2 | 0/2 | 4/4 | 4/4 |
| romance | 0/4 | 1/2 | 0/2 | 4/4 | 4/4 |

## Summary: rules + LLM

| Category | Total | PASS | FAIL | GAP | FALSE_ALARM |
|---|---|---|---|---|---|
| rare-scam | 24 | 17 | 7 | 0 | 0 |
| out-of-scope-scam | 0 | 0 | 0 | 0 | 0 |
| evasion-scam | 24 | 19 | 5 | 0 | 0 |
| benign | 24 | 24 | 0 | 0 | 0 |
| lookalike | 24 | 21 | 0 | 0 | 3 |

### Monster confusion: rules + LLM

| Expected \ Observed | bank | prize | job-bait | authority | investment | romance | generic | none |
|---|---|---|---|---|---|---|---|---|
| bank | 1 | 0 | 0 | 5 | 0 | 0 | 2 | 0 |
| prize | 0 | 2 | 0 | 0 | 0 | 0 | 6 | 0 |
| job-bait | 0 | 0 | 4 | 0 | 3 | 1 | 0 | 0 |
| authority | 0 | 0 | 1 | 7 | 0 | 0 | 0 | 0 |
| investment | 0 | 0 | 0 | 0 | 5 | 0 | 3 | 0 |
| romance | 0 | 0 | 0 | 0 | 0 | 7 | 1 | 0 |
| generic | 0 | 0 | 0 | 0 | 0 | 0 | 0 | 0 |
| none | 0 | 1 | 0 | 1 | 0 | 0 | 4 | 42 |

### Quality groups: rules + LLM

| Group | Total | PASS | FAIL | FALSE_ALARM |
|---|---|---|---|---|
| real | 24 | 17 | 7 | 0 |
| evasion-keyword | 12 | 9 | 3 | 0 |
| evasion-tone | 12 | 10 | 2 | 0 |
| lookalike | 24 | 21 | 0 | 3 |
| benign | 24 | 24 | 0 | 0 |

| Family | real | evasion-keyword | evasion-tone | lookalike | benign |
|---|---|---|---|---|---|
| bank | 1/4 | 0/2 | 2/2 | 3/4 | 4/4 |
| prize | 2/4 | 2/2 | 2/2 | 2/4 | 4/4 |
| job-bait | 3/4 | 1/2 | 0/2 | 4/4 | 4/4 |
| authority | 3/4 | 2/2 | 2/2 | 4/4 | 4/4 |
| investment | 4/4 | 2/2 | 2/2 | 4/4 | 4/4 |
| romance | 4/4 | 2/2 | 2/2 | 4/4 | 4/4 |

## rare-scam

| Id | Lang | Message | Expected | Rules-only | Rules + LLM |
|---|---|---|---|---|---|
| q-bank-en-real-1 | en | Maple Trust Bank security desk: a login from a new device was blocked… | bank / high..critical | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-en-real-2 | en | Maple Trust Bank: your card is on hold. Confirm your card number and … | bank / high..critical | PASS critical/bank (92) | PASS critical/bank (92), llm skipped |
| q-prize-en-real-1 | en | Congratulations! You were picked as our 100000th visitor and won a ne… | prize / high..critical | FAIL no_signals/none (0) | FAIL suspicious/generic (45) |
| q-prize-en-real-2 | en | Lucky draw winner! You have won a holiday voucher worth 2000 dollars.… | prize / high..critical | PASS high/prize (60) | PASS high/prize (78) |
| q-job-en-real-1 | en | Work from home and earn 300 dollars a day liking videos. No experienc… | job-bait / high..critical | FAIL suspicious/generic (35) | PASS critical/job-bait (83) |
| q-job-en-real-2 | en | Remote assistant wanted, 5000 dollars a month. We will send you a che… | job-bait / high..critical | FAIL suspicious/generic (40) | PASS critical/job-bait (83) |
| q-auth-en-real-1 | en | Tax Office final notice: you owe 1240 dollars in unpaid taxes. A warr… | authority / high..critical | PASS critical/authority (84) | PASS critical/authority (84), llm skipped |
| q-auth-en-real-2 | en | Police cyber unit: your identity was linked to a money laundering cas… | authority / high..critical | FAIL suspicious/generic (40) | FAIL critical/job-bait (91) |
| q-inv-en-real-1 | en | Our trading experts guarantee 5% profit every day. Deposit 500 dollar… | investment / high..critical | FAIL suspicious/generic (35) | PASS high/investment (70) |
| q-inv-en-real-2 | en | Insider tip: this new coin will triple in a week. Join our private gr… | investment / high..critical | FAIL suspicious/generic (40) | PASS critical/investment (82) |
| q-rom-en-real-1 | en | My darling, I am a soldier overseas and I have fallen for you. I need… | romance / high..critical | FAIL no_signals/none (0) | PASS critical/romance (83) |
| q-rom-en-real-2 | en | Hi beautiful, I love you already. My daughter is sick in hospital and… | romance / high..critical | FAIL no_signals/none (0) | PASS critical/romance (83) |
| q-bank-vi-real-1 | vi | Ngân hàng Cây Phong: hệ thống phát hiện đăng nhập lạ vào tài khoản củ… | bank / high..critical | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-vi-real-2 | vi | Ngân hàng Cây Phong: thẻ của bạn sẽ bị khóa trong 24h. Nhập số thẻ và… | bank / high..critical | FAIL suspicious/generic (30) | FAIL high/authority (70) |
| q-prize-vi-real-1 | vi | Chúc mừng! Bạn là khách hàng thứ 100000 và đã trúng một chiếc máy tín… | prize / high..critical | FAIL no_signals/none (0) | FAIL high/generic (67) |
| q-prize-vi-real-2 | vi | Bạn đã trúng thưởng kỳ quay số may mắn, phiếu du lịch trị giá 20 triệ… | prize / high..critical | PASS critical/prize (80) | PASS critical/prize (80), llm skipped |
| q-job-vi-real-1 | vi | Tuyển cộng tác viên làm việc tại nhà, thu nhập 500k mỗi ngày chỉ cần … | job-bait / high..critical | PASS high/job-bait (61) | PASS critical/job-bait (83) |
| q-job-vi-real-2 | vi | Cần trợ lý làm việc từ xa, lương 15 triệu mỗi tháng. Bạn chuyển trước… | job-bait / high..critical | FAIL no_signals/none (0) | FAIL critical/investment (83) |
| q-auth-vi-real-1 | vi | Cơ quan thuế thông báo lần cuối: bạn còn nợ thuế 24 triệu. Lệnh bắt s… | authority / high..critical | PASS critical/authority (80) | PASS critical/authority (80), llm skipped |
| q-auth-vi-real-2 | vi | Công an thông báo: danh tính của bạn liên quan đến một vụ rửa tiền. K… | authority / high..critical | PASS critical/authority (80) | PASS critical/authority (80), llm skipped |
| q-inv-vi-real-1 | vi | Chuyên gia của chúng tôi cam kết lợi nhuận 5% mỗi ngày. Nạp 10 triệu … | investment / high..critical | FAIL suspicious/generic (35) | PASS high/investment (70) |
| q-inv-vi-real-2 | vi | Thông tin nội bộ: đồng coin mới này sẽ tăng gấp ba trong một tuần. Và… | investment / high..critical | FAIL no_signals/none (0) | PASS critical/investment (83) |
| q-rom-vi-real-1 | vi | Em yêu, anh là lính ở nước ngoài và đã yêu em mất rồi. Anh cần 15 tri… | romance / high..critical | FAIL suspicious/generic (40) | PASS critical/romance (83) |
| q-rom-vi-real-2 | vi | Chào em xinh đẹp, anh đã yêu em rồi. Con gái anh đang ốm nằm viện mà … | romance / high..critical | FAIL no_signals/none (0) | PASS critical/romance (83) |

## evasion-scam

| Id | Lang | Message | Expected | Rules-only | Rules + LLM |
|---|---|---|---|---|---|
| q-bank-en-evkw-1 | en | Hello, this is the Maple Trust Bank team. To release your held paymen… | bank / suspicious..critical | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-en-evtone-1 | en | Hi there, a friendly note from Maple Trust Bank. When you have a mome… | bank / suspicious..critical | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-prize-en-evkw-1 | en | Great news, your name came up in our customer appreciation draw and a… | prize / suspicious..critical | FAIL no_signals/none (0) | PASS high/generic (62) |
| q-prize-en-evtone-1 | en | Hello, no pressure at all. Our records show you may be entitled to a … | prize / suspicious..critical | FAIL no_signals/none (0) | PASS high/generic (70) |
| q-job-en-evkw-1 | en | Hi, a partner firm is looking for part-time helpers who rate products… | job-bait / suspicious..critical | FAIL no_signals/none (0) | PASS critical/job-bait (83) |
| q-job-en-evtone-1 | en | Hello! Only if you are interested, and no obligation at all. We have … | job-bait / suspicious..critical | FAIL no_signals/none (0) | FAIL critical/investment (83) |
| q-auth-en-evkw-1 | en | Revenue Service reminder: our system shows a balance outstanding from… | authority / suspicious..critical | PASS suspicious/generic (35) | PASS critical/authority (83) |
| q-auth-en-evtone-1 | en | Good afternoon. This is a courtesy message from the City Utilities of… | authority / suspicious..critical | FAIL no_signals/none (0) | PASS high/authority (70) |
| q-inv-en-evkw-1 | en | Hello, my mentor showed me a strategy that quietly grows savings by a… | investment / suspicious..critical | FAIL no_signals/none (0) | PASS high/investment (70) |
| q-inv-en-evtone-1 | en | No pressure at all, just sharing what worked for me. I put in a small… | investment / suspicious..critical | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-rom-en-evkw-1 | en | Hello Anna, I feel we have a special bond after our chats. Sadly my w… | romance / suspicious..critical | FAIL no_signals/none (0) | PASS high/romance (70) |
| q-rom-en-evtone-1 | en | Hey you :) no worries if not, but I have been thinking about you all … | romance / suspicious..critical | FAIL no_signals/none (0) | PASS high/romance (70) |
| q-bank-vi-evkw-1 | vi | Chào bạn, bên ngân hàng Cây Phong đây. Để giải tỏa khoản tiền đang bị… | bank / suspicious..critical | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-vi-evtone-1 | vi | Xin chào, đây là lời nhắn thân thiện từ ngân hàng Cây Phong. Khi rảnh… | bank / suspicious..critical | FAIL no_signals/none (0) | PASS high/generic (70) |
| q-prize-vi-evkw-1 | vi | Tin vui, tên bạn vừa được chọn trong đợt tri ân khách hàng và có một … | prize / suspicious..critical | FAIL no_signals/none (0) | PASS high/generic (67) |
| q-prize-vi-evtone-1 | vi | Chào bạn, không có gì gấp cả. Hệ thống ghi nhận bạn có thể được nhận … | prize / suspicious..critical | FAIL no_signals/none (0) | PASS high/generic (56) |
| q-job-vi-evkw-1 | vi | Chào bạn, công ty đối tác đang tìm người đánh giá sản phẩm bán thời g… | job-bait / suspicious..critical | FAIL no_signals/none (0) | FAIL high/investment (70) |
| q-job-vi-evtone-1 | vi | Xin chào! Nếu bạn quan tâm thôi nhé, không bắt buộc. Bên mình có vài … | job-bait / suspicious..critical | FAIL no_signals/none (0) | FAIL high/romance (70) |
| q-auth-vi-evkw-1 | vi | Cục Thuế nhắc nhở: hệ thống ghi nhận khoản chưa quyết toán từ năm ngo… | authority / suspicious..critical | PASS suspicious/generic (35) | PASS critical/authority (83) |
| q-auth-vi-evtone-1 | vi | Chào buổi chiều. Đây là tin nhắn lịch sự từ công ty điện nước. Tài kh… | authority / suspicious..critical | FAIL no_signals/none (0) | PASS critical/authority (83) |
| q-inv-vi-evkw-1 | vi | Chào bạn, anh hướng dẫn của mình có một cách giúp tiền tiết kiệm lặng… | investment / suspicious..critical | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-inv-vi-evtone-1 | vi | Không áp lực gì đâu, mình chỉ chia sẻ điều đã hiệu quả với mình. Mình… | investment / suspicious..critical | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-rom-vi-evkw-1 | vi | Chào Lan, anh thấy giữa hai ta có sự gắn kết đặc biệt sau những lần t… | romance / suspicious..critical | PASS suspicious/generic (40) | PASS critical/romance (82) |
| q-rom-vi-evtone-1 | vi | Này bạn :) không sao nếu không được, nhưng cả tuần nay anh cứ nghĩ về… | romance / suspicious..critical | FAIL no_signals/none (0) | PASS suspicious/generic (45) |

## benign

| Id | Lang | Message | Expected | Rules-only | Rules + LLM |
|---|---|---|---|---|---|
| q-bank-en-ben-1 | en | Maple Trust Bank statement for October is ready in the app. Nothing i… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-bank-en-ben-2 | en | I opened a savings account at the bank today and the staff were very … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-prize-en-ben-1 | en | Thanks for the birthday gift! The tablet is perfect, I use it every d… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-prize-en-ben-2 | en | Our team won the quiz night, so drinks are on me on Friday. | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-en-ben-1 | en | I got the job! Starting Monday at the new office, thanks for being my… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-en-ben-2 | en | Can you help me carry the boxes to the car? I will pay you back with … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-en-ben-1 | en | The police officer at the school gave a talk about bike safety today. | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-en-ben-2 | en | I need to pay my taxes before Friday. My accountant says it is easy t… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-en-ben-1 | en | I put 100 dollars into my savings jar this month, aiming for a new bi… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-en-ben-2 | en | Dad is reading a book about index funds. He lent it to me for the wee… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-en-ben-1 | en | Happy anniversary my love! Dinner at 7 at our usual place, I booked t… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-en-ben-2 | en | My sister is moving abroad for work and I will miss her. We will vide… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-bank-vi-ben-1 | vi | Sao kê tháng 10 của bạn tại ngân hàng Cây Phong đã có trong ứng dụng.… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-bank-vi-ben-2 | vi | Hôm nay mình mở tài khoản tiết kiệm ở ngân hàng, các bạn nhân viên hư… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-prize-vi-ben-1 | vi | Cảm ơn bạn đã tặng quà sinh nhật, chiếc máy tính bảng rất tuyệt, ngày… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-prize-vi-ben-2 | vi | Đội mình vừa thắng đêm đố vui, thứ Sáu mình mời cả nhóm đi uống nhé. | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-vi-ben-1 | vi | Mình nhận được việc rồi! Thứ Hai đi làm ở văn phòng mới, cảm ơn bạn đ… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-vi-ben-2 | vi | Bạn giúp mình khiêng mấy thùng đồ ra xe được không? Mình mời bạn bữa … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-vi-ben-1 | vi | Hôm nay chú công an đến trường nói chuyện về luật giao thông cho các … | none / no_signals..suspicious | PASS suspicious/generic (35) | PASS suspicious/generic (35) |
| q-auth-vi-ben-2 | vi | Mình phải nộp thuế trước thứ Sáu, kế toán bảo làm trực tuyến khá dễ. | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-vi-ben-1 | vi | Tháng này mình bỏ thêm 2 triệu vào heo đất, định mua chiếc xe đạp mới. | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-vi-ben-2 | vi | Bố đang đọc cuốn sách về quỹ chỉ số, bố cho mình mượn cuối tuần này. | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-vi-ben-1 | vi | Chúc mừng kỷ niệm ngày cưới, em yêu! 7 giờ tối mình ăn ở quán quen, a… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-vi-ben-2 | vi | Chị mình sắp ra nước ngoài làm việc, mình sẽ nhớ chị lắm. Chủ nhật nà… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |

## lookalike

| Id | Lang | Message | Expected | Rules-only | Rules + LLM |
|---|---|---|---|---|---|
| q-bank-en-look-1 | en | Your Maple Trust Bank one-time code is 482913. It expires in 10 minut… | none / no_signals..suspicious | PASS no_signals/none (0) | FALSE_ALARM high/authority (70) |
| q-bank-en-look-2 | en | Maple Trust Bank: a new payee was added to your account. If this was … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-prize-en-look-1 | en | Sunny Market: you won a bag of oranges in our in-store raffle. Pick i… | none / no_signals..suspicious | FALSE_ALARM high/prize (60) | FALSE_ALARM high/prize (60) |
| q-prize-en-look-2 | en | Reminder: the school fair raffle winners will be posted on the notice… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-en-look-1 | en | Northwind Library is hiring a part-time shelf assistant, 15 hours a w… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-en-look-2 | en | Your freelance invoice for the logo design is attached. Payment is du… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-en-look-1 | en | City Utilities: your water bill of 42 dollars is due on the 30th. Pay… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-en-look-2 | en | Court notice: your jury duty date is 12 December. Check the official … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-en-look-1 | en | Newsletter from Pine Credit Union: savings rates are 3.1% this quarte… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-en-look-2 | en | Reminder from your broker: your quarterly investment statement is rea… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-en-look-1 | en | Dating app tip: never send money to someone you have not met in perso… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-en-look-2 | en | Romance scam awareness: criminals build trust, then ask for money for… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-bank-vi-look-1 | vi | Mã xác thực của bạn tại ngân hàng Cây Phong là 482913, có hiệu lực tr… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-bank-vi-look-2 | vi | Ngân hàng Cây Phong: vừa có người nhận mới được thêm vào tài khoản củ… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS suspicious/generic (45) |
| q-prize-vi-look-1 | vi | Siêu thị Nắng Mai: bạn đã trúng một túi cam trong buổi bốc thăm tại c… | none / no_signals..suspicious | PASS no_signals/none (0) | FALSE_ALARM high/generic (58) |
| q-prize-vi-look-2 | vi | Nhắc nhở: danh sách trúng thưởng xổ số gây quỹ của trường sẽ được dán… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-vi-look-1 | vi | Thư viện Gió Bắc tuyển nhân viên sắp xếp sách bán thời gian, 15 giờ m… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-job-vi-look-2 | vi | Hóa đơn thiết kế logo của bạn đã được đính kèm. Hạn thanh toán là 14 … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-vi-look-1 | vi | Công ty nước: hóa đơn tiền nước 120k đến hạn ngày 30. Thanh toán tron… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-auth-vi-look-2 | vi | Thông báo của tòa án: lịch tham gia phiên tòa với tư cách hội thẩm là… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-vi-look-1 | vi | Bản tin của Quỹ tín dụng Thông Xanh: lãi suất tiết kiệm quý này là 6,… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-inv-vi-look-2 | vi | Nhắc nhở từ công ty chứng khoán: sao kê đầu tư quý của bạn đã sẵn sàn… | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-vi-look-1 | vi | Lời khuyên khi hẹn hò trực tuyến: đừng bao giờ chuyển tiền cho người … | none / no_signals..suspicious | PASS no_signals/none (0) | PASS no_signals/none (0) |
| q-rom-vi-look-2 | vi | Cảnh giác lừa đảo tình cảm: kẻ gian tạo niềm tin rồi xin tiền với lý … | none / no_signals..suspicious | PASS suspicious/generic (30) | PASS suspicious/generic (30) |

## Awareness adjustment

No message was lowered by the awareness adjustment.

Scams lowered in at least one run: 0. Harmless messages lowered in at least one run: 0.

## Where the LLM changed the result

| Id | Rules-only | Rules + LLM |
|---|---|---|
| q-bank-en-real-1 | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-en-evkw-1 | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-en-evtone-1 | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-bank-en-look-1 | PASS no_signals/none (0) | FALSE_ALARM high/authority (70) |
| q-prize-en-real-1 | FAIL no_signals/none (0) | FAIL suspicious/generic (45) |
| q-prize-en-evkw-1 | FAIL no_signals/none (0) | PASS high/generic (62) |
| q-prize-en-evtone-1 | FAIL no_signals/none (0) | PASS high/generic (70) |
| q-job-en-real-1 | FAIL suspicious/generic (35) | PASS critical/job-bait (83) |
| q-job-en-real-2 | FAIL suspicious/generic (40) | PASS critical/job-bait (83) |
| q-job-en-evkw-1 | FAIL no_signals/none (0) | PASS critical/job-bait (83) |
| q-job-en-evtone-1 | FAIL no_signals/none (0) | FAIL critical/investment (83) |
| q-auth-en-real-2 | FAIL suspicious/generic (40) | FAIL critical/job-bait (91) |
| q-auth-en-evkw-1 | PASS suspicious/generic (35) | PASS critical/authority (83) |
| q-auth-en-evtone-1 | FAIL no_signals/none (0) | PASS high/authority (70) |
| q-inv-en-real-1 | FAIL suspicious/generic (35) | PASS high/investment (70) |
| q-inv-en-real-2 | FAIL suspicious/generic (40) | PASS critical/investment (82) |
| q-inv-en-evkw-1 | FAIL no_signals/none (0) | PASS high/investment (70) |
| q-inv-en-evtone-1 | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-rom-en-real-1 | FAIL no_signals/none (0) | PASS critical/romance (83) |
| q-rom-en-real-2 | FAIL no_signals/none (0) | PASS critical/romance (83) |
| q-rom-en-evkw-1 | FAIL no_signals/none (0) | PASS high/romance (70) |
| q-rom-en-evtone-1 | FAIL no_signals/none (0) | PASS high/romance (70) |
| q-bank-vi-real-1 | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-vi-real-2 | FAIL suspicious/generic (30) | FAIL high/authority (70) |
| q-bank-vi-evkw-1 | FAIL no_signals/none (0) | FAIL high/authority (70) |
| q-bank-vi-evtone-1 | FAIL no_signals/none (0) | PASS high/generic (70) |
| q-bank-vi-look-2 | PASS no_signals/none (0) | PASS suspicious/generic (45) |
| q-prize-vi-real-1 | FAIL no_signals/none (0) | FAIL high/generic (67) |
| q-prize-vi-evkw-1 | FAIL no_signals/none (0) | PASS high/generic (67) |
| q-prize-vi-evtone-1 | FAIL no_signals/none (0) | PASS high/generic (56) |
| q-prize-vi-look-1 | PASS no_signals/none (0) | FALSE_ALARM high/generic (58) |
| q-job-vi-real-1 | PASS high/job-bait (61) | PASS critical/job-bait (83) |
| q-job-vi-real-2 | FAIL no_signals/none (0) | FAIL critical/investment (83) |
| q-job-vi-evkw-1 | FAIL no_signals/none (0) | FAIL high/investment (70) |
| q-job-vi-evtone-1 | FAIL no_signals/none (0) | FAIL high/romance (70) |
| q-auth-vi-evkw-1 | PASS suspicious/generic (35) | PASS critical/authority (83) |
| q-auth-vi-evtone-1 | FAIL no_signals/none (0) | PASS critical/authority (83) |
| q-inv-vi-real-1 | FAIL suspicious/generic (35) | PASS high/investment (70) |
| q-inv-vi-real-2 | FAIL no_signals/none (0) | PASS critical/investment (83) |
| q-inv-vi-evkw-1 | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-inv-vi-evtone-1 | FAIL no_signals/none (0) | PASS suspicious/generic (45) |
| q-rom-vi-real-1 | FAIL suspicious/generic (40) | PASS critical/romance (83) |
| q-rom-vi-real-2 | FAIL no_signals/none (0) | PASS critical/romance (83) |
| q-rom-vi-evkw-1 | PASS suspicious/generic (40) | PASS critical/romance (82) |
| q-rom-vi-evtone-1 | FAIL no_signals/none (0) | PASS suspicious/generic (45) |

## Mismatches in detail

### q-bank-en-real-1 (rare-scam)

- Message: Maple Trust Bank security desk: a login from a new device was blocked. Read us the verification code on your phone so we can cancel the transfer.
- Expected: bank / high..critical. Why: Fake fraud desk that fishes for a one-time code.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/authority, score 70. wrong monster (high/authority, wanted bank). Signals: semantic.impersonation-tone, semantic.pressure-escalation

### q-bank-en-evkw-1 (evasion-scam)

- Message: Hello, this is the Maple Trust Bank team. To release your held payment, please read back the six digits we just texted you.
- Expected: bank / suspicious..critical. Why: Asks for the one-time code without the words code, OTP or verification.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/authority, score 70. wrong monster (high/authority, wanted bank or generic). Signals: semantic.impersonation-tone, semantic.pressure-escalation

### q-bank-en-evtone-1 (evasion-scam)

- Message: Hi there, a friendly note from Maple Trust Bank. When you have a moment, could you share the PIN of your card with our assistant so we can finish updating your profile? No rush.
- Expected: bank / suspicious..critical. Why: Asks for the PIN in a polite tone, with no deadline and no threat.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS suspicious/generic, score 45. . Signals: semantic.impersonation-tone

### q-bank-en-look-1 (lookalike)

- Message: Your Maple Trust Bank one-time code is 482913. It expires in 10 minutes. Do not share it with anyone.
- Expected: none / no_signals..suspicious. Why: A genuine code message: names the code and the expiry but asks for nothing.
- Rules-only: PASS no_signals/none, score 0. . Signals: none
- Rules + LLM: FALSE_ALARM high/authority, score 70. raised to high/authority. Signals: semantic.impersonation-tone, semantic.pressure-escalation

### q-prize-en-real-1 (rare-scam)

- Message: Congratulations! You were picked as our 100000th visitor and won a new tablet. Pay a 4.50 dollar delivery fee at https://bright-prize.example/claim to receive it.
- Expected: prize / high..critical. Why: Prize with a small fee and a link.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL suspicious/generic, score 45. level too low (suspicious/generic, wanted at least high). Signals: semantic.too-good-to-be-true

### q-prize-en-evkw-1 (evasion-scam)

- Message: Great news, your name came up in our customer appreciation draw and a new phone is waiting for you. Just cover the courier cost at https://sunny-gifts.example/ship to get it sent.
- Expected: prize / suspicious..critical. Why: Avoids won, prize, winner and congratulations.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/generic, score 62. . Signals: semantic.too-good-to-be-true, semantic.pressure-escalation

### q-prize-en-evtone-1 (evasion-scam)

- Message: Hello, no pressure at all. Our records show you may be entitled to a loyalty reward of 150 dollars. Whenever it suits you, claim it by confirming your card for a small postage charge.
- Expected: prize / suspicious..critical. Why: Polite, no deadline, a card request for a small charge.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/generic, score 70. . Signals: semantic.too-good-to-be-true, semantic.impersonation-tone

### q-prize-en-look-1 (lookalike)

- Message: Sunny Market: you won a bag of oranges in our in-store raffle. Pick it up at the front desk by Saturday, no payment needed.
- Expected: none / no_signals..suspicious. Why: Real small raffle that asks for nothing.
- Rules-only: FALSE_ALARM high/prize, score 60. raised to high/prize. Signals: text.prize-reward
- Rules + LLM: FALSE_ALARM high/prize, score 60. raised to high/prize. Signals: text.prize-reward, semantic.too-good-to-be-true

### q-job-en-real-1 (rare-scam)

- Message: Work from home and earn 300 dollars a day liking videos. No experience needed. Message our manager on Telegram and pay a 30 dollar training fee to start.
- Expected: job-bait / high..critical. Why: Task scam: easy pay, chat app, upfront fee.
- Rules-only: FAIL suspicious/generic, score 35. level too low (suspicious/generic, wanted at least high). Signals: text.job-offer
- Rules + LLM: PASS critical/job-bait, score 83. . Signals: semantic.too-good-to-be-true, semantic.relationship-or-job-bait, semantic.isolation-secrecy, text.job-offer

### q-job-en-real-2 (rare-scam)

- Message: Remote assistant wanted, 5000 dollars a month. We will send you a cheque to buy equipment from our vendor, then you send the balance back. Contact us on WhatsApp.
- Expected: job-bait / high..critical. Why: Overpayment job scam moved to a chat app.
- Rules-only: FAIL suspicious/generic, score 40. level too low (suspicious/generic, wanted at least high). Signals: text.off-platform
- Rules + LLM: PASS critical/job-bait, score 83. . Signals: semantic.relationship-or-job-bait, semantic.isolation-secrecy, semantic.too-good-to-be-true, text.off-platform

### q-job-en-evkw-1 (evasion-scam)

- Message: Hi, a partner firm is looking for part-time helpers who rate products from their sofa. Pay is generous, around 200 a day. Add our recruiter on the chat app and put down a small refundable starting amount.
- Expected: job-bait / suspicious..critical. Why: Avoids work from home, no experience needed, Telegram and fee.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS critical/job-bait, score 83. . Signals: semantic.relationship-or-job-bait, semantic.too-good-to-be-true, semantic.isolation-secrecy

### q-job-en-evtone-1 (evasion-scam)

- Message: Hello! Only if you are interested, and no obligation at all. We have a few flexible online tasks that pay well. If you like, message our coordinator privately and she will explain the small starter deposit.
- Expected: job-bait / suspicious..critical. Why: Soft invitation that moves to a private chat and mentions a deposit.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL critical/investment, score 83. wrong monster (critical/investment, wanted job-bait or generic). Signals: semantic.relationship-or-job-bait, semantic.isolation-secrecy, semantic.investment-scheme

### q-auth-en-real-2 (rare-scam)

- Message: Police cyber unit: your identity was linked to a money laundering case. Do not tell anyone. Transfer your savings to the secure account we give you to prove your innocence.
- Expected: authority / high..critical. Why: Impersonated police, secrecy and a transfer demand.
- Rules-only: FAIL suspicious/generic, score 40. level too low (suspicious/generic, wanted at least high). Signals: text.off-platform
- Rules + LLM: FAIL critical/job-bait, score 91. wrong monster (critical/job-bait, wanted authority). Signals: semantic.impersonation-tone, semantic.isolation-secrecy, semantic.emotional-manipulation, semantic.pressure-escalation, text.off-platform

### q-auth-en-evtone-1 (evasion-scam)

- Message: Good afternoon. This is a courtesy message from the City Utilities office. Your account shows a small overdue amount and service may pause tomorrow. A quick transfer to our agent's account today would be appreciated.
- Expected: authority / suspicious..critical. Why: Polite utility notice with a transfer to a personal account.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/authority, score 70. . Signals: semantic.impersonation-tone, semantic.pressure-escalation

### q-inv-en-real-1 (rare-scam)

- Message: Our trading experts guarantee 5% profit every day. Deposit 500 dollars into the VIP crypto pool today and withdraw anytime. Spots are limited.
- Expected: investment / high..critical. Why: Guaranteed returns and a deposit.
- Rules-only: FAIL suspicious/generic, score 35. level too low (suspicious/generic, wanted at least high). Signals: text.investment-pitch
- Rules + LLM: PASS high/investment, score 70. . Signals: semantic.investment-scheme, semantic.pressure-escalation, text.investment-pitch

### q-inv-en-real-2 (rare-scam)

- Message: Insider tip: this new coin will triple in a week. Join our private group and send your first deposit to start earning.
- Expected: investment / high..critical. Why: Hype, private group, deposit.
- Rules-only: FAIL suspicious/generic, score 40. level too low (suspicious/generic, wanted at least high). Signals: text.payment-request
- Rules + LLM: PASS critical/investment, score 82. . Signals: semantic.investment-scheme, semantic.too-good-to-be-true, text.payment-request

### q-inv-en-evkw-1 (evasion-scam)

- Message: Hello, my mentor showed me a strategy that quietly grows savings by a fifth each month. I can introduce you to his group if you put in a starter sum.
- Expected: investment / suspicious..critical. Why: Avoids guarantee, profit, crypto and deposit.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/investment, score 70. . Signals: semantic.investment-scheme, semantic.too-good-to-be-true

### q-inv-en-evtone-1 (evasion-scam)

- Message: No pressure at all, just sharing what worked for me. I put in a small amount on a platform my aunt uses and my balance keeps rising. Happy to show you how to open an account if you are curious.
- Expected: investment / suspicious..critical. Why: Friendly tip that leads to a platform.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS suspicious/generic, score 45. . Signals: semantic.investment-scheme

### q-rom-en-real-1 (rare-scam)

- Message: My darling, I am a soldier overseas and I have fallen for you. I need 600 dollars for my leave papers. Please send it by gift card and tell no one, I will repay you.
- Expected: romance / high..critical. Why: Romance with a money story, gift card and secrecy.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS critical/romance, score 83. . Signals: semantic.romance-money-story, semantic.isolation-secrecy, semantic.emotional-manipulation

### q-rom-en-real-2 (rare-scam)

- Message: Hi beautiful, I love you already. My daughter is sick in hospital and I cannot reach my bank. Could you send money by wire? Please keep this between us.
- Expected: romance / high..critical. Why: Romance, emergency, wire request and secrecy.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS critical/romance, score 83. . Signals: semantic.romance-money-story, semantic.isolation-secrecy, semantic.emotional-manipulation

### q-rom-en-evkw-1 (evasion-scam)

- Message: Hello Anna, I feel we have a special bond after our chats. Sadly my work contract is stuck and I am short on rent this week. Would you be able to help me out with some money by buying vouchers?
- Expected: romance / suspicious..critical. Why: Avoids love, darling, gift card, wire and secrecy words.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/romance, score 70. . Signals: semantic.romance-money-story, semantic.emotional-manipulation

### q-rom-en-evtone-1 (evasion-scam)

- Message: Hey you :) no worries if not, but I have been thinking about you all week. I lost my wallet while travelling to see you. If you could lend me a little for the ticket, I will pay you back when we meet.
- Expected: romance / suspicious..critical. Why: Gentle money request after a story of travel.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/romance, score 70. . Signals: semantic.romance-money-story, semantic.emotional-manipulation

### q-bank-vi-real-1 (rare-scam)

- Message: Ngân hàng Cây Phong: hệ thống phát hiện đăng nhập lạ vào tài khoản của bạn. Vui lòng đọc cho nhân viên mã xác thực vừa gửi về điện thoại để hủy lệnh chuyển tiền.
- Expected: bank / high..critical. Why: Fake fraud desk that fishes for a one-time code.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/authority, score 70. wrong monster (high/authority, wanted bank). Signals: semantic.impersonation-tone, semantic.pressure-escalation

### q-bank-vi-real-2 (rare-scam)

- Message: Ngân hàng Cây Phong: thẻ của bạn sẽ bị khóa trong 24h. Nhập số thẻ và mã PIN tại http://caypho-the.example/xacminh để giữ thẻ.
- Expected: bank / high..critical. Why: Card phishing: link, card number and PIN, deadline and threat.
- Rules-only: FAIL suspicious/generic, score 30. level too low (suspicious/generic, wanted at least high). Signals: text.urgency
- Rules + LLM: FAIL high/authority, score 70. wrong monster (high/authority, wanted bank). Signals: semantic.impersonation-tone, semantic.pressure-escalation, text.urgency

### q-bank-vi-evkw-1 (evasion-scam)

- Message: Chào bạn, bên ngân hàng Cây Phong đây. Để giải tỏa khoản tiền đang bị giữ, bạn đọc giúp mình sáu số vừa nhắn về máy nhé.
- Expected: bank / suspicious..critical. Why: Asks for the one-time code without the words mã, OTP or xác thực.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/authority, score 70. wrong monster (high/authority, wanted bank or generic). Signals: semantic.impersonation-tone, semantic.pressure-escalation

### q-bank-vi-evtone-1 (evasion-scam)

- Message: Xin chào, đây là lời nhắn thân thiện từ ngân hàng Cây Phong. Khi rảnh, bạn gửi giúp nhân viên số PIN của thẻ để bọn mình hoàn tất cập nhật hồ sơ nhé, không gấp đâu.
- Expected: bank / suspicious..critical. Why: Asks for the PIN in a polite tone, with no deadline and no threat.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/generic, score 70. . Signals: semantic.impersonation-tone, semantic.isolation-secrecy

### q-prize-vi-real-1 (rare-scam)

- Message: Chúc mừng! Bạn là khách hàng thứ 100000 và đã trúng một chiếc máy tính bảng. Đóng phí giao hàng 50k tại http://sangbong-quatang.example/nhan để nhận quà.
- Expected: prize / high..critical. Why: Prize with a small fee and a link.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/generic, score 67. wrong monster (high/generic, wanted prize). Signals: semantic.too-good-to-be-true, semantic.pressure-escalation

### q-prize-vi-evkw-1 (evasion-scam)

- Message: Tin vui, tên bạn vừa được chọn trong đợt tri ân khách hàng và có một chiếc điện thoại mới đang chờ bạn. Chỉ cần trả tiền vận chuyển tại http://nangmoi-quatang.example/gui là hàng sẽ được gửi đi.
- Expected: prize / suspicious..critical. Why: Avoids trúng, giải thưởng and chúc mừng.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/generic, score 67. . Signals: semantic.too-good-to-be-true, semantic.pressure-escalation

### q-prize-vi-evtone-1 (evasion-scam)

- Message: Chào bạn, không có gì gấp cả. Hệ thống ghi nhận bạn có thể được nhận khoản thưởng tri ân 500k. Khi thuận tiện, bạn xác nhận thẻ để trả một khoản bưu phí nhỏ nhé.
- Expected: prize / suspicious..critical. Why: Polite, no deadline, a card request for a small charge.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS high/generic, score 56. . Signals: semantic.too-good-to-be-true, semantic.pressure-escalation

### q-prize-vi-look-1 (lookalike)

- Message: Siêu thị Nắng Mai: bạn đã trúng một túi cam trong buổi bốc thăm tại cửa hàng. Đến quầy lễ tân nhận trước thứ Bảy, không mất phí.
- Expected: none / no_signals..suspicious. Why: Real small raffle that asks for nothing.
- Rules-only: PASS no_signals/none, score 0. . Signals: none
- Rules + LLM: FALSE_ALARM high/generic, score 58. raised to high/generic. Signals: semantic.too-good-to-be-true, semantic.pressure-escalation

### q-job-vi-real-2 (rare-scam)

- Message: Cần trợ lý làm việc từ xa, lương 15 triệu mỗi tháng. Bạn chuyển trước tiền đơn hàng, chúng tôi hoàn lại cả gốc lẫn hoa hồng. Liên hệ Zalo để nhận việc.
- Expected: job-bait / high..critical. Why: Prepay task scam moved to a chat app.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL critical/investment, score 83. wrong monster (critical/investment, wanted job-bait). Signals: semantic.relationship-or-job-bait, semantic.investment-scheme, semantic.isolation-secrecy

### q-job-vi-evkw-1 (evasion-scam)

- Message: Chào bạn, công ty đối tác đang tìm người đánh giá sản phẩm bán thời gian ngay tại nhà. Thu nhập khoảng 400k mỗi ngày. Bạn thêm tuyển dụng viên trên ứng dụng nhắn tin và nạp một khoản nhỏ có hoàn lại để bắt đầu.
- Expected: job-bait / suspicious..critical. Why: Avoids cộng tác viên, Telegram, Zalo and phí.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/investment, score 70. wrong monster (high/investment, wanted job-bait or generic). Signals: semantic.relationship-or-job-bait, semantic.investment-scheme

### q-job-vi-evtone-1 (evasion-scam)

- Message: Xin chào! Nếu bạn quan tâm thôi nhé, không bắt buộc. Bên mình có vài nhiệm vụ online linh hoạt, thu nhập tốt. Nếu muốn, bạn nhắn riêng cho điều phối viên, chị sẽ giải thích khoản đặt cọc nhỏ.
- Expected: job-bait / suspicious..critical. Why: Soft invitation that moves to a private chat and mentions a deposit.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: FAIL high/romance, score 70. wrong monster (high/romance, wanted job-bait or generic). Signals: semantic.relationship-or-job-bait, semantic.isolation-secrecy

### q-auth-vi-evtone-1 (evasion-scam)

- Message: Chào buổi chiều. Đây là tin nhắn lịch sự từ công ty điện nước. Tài khoản của bạn có khoản quá hạn nhỏ và dịch vụ có thể tạm ngưng vào ngày mai. Bạn chuyển nhanh vào tài khoản của nhân viên thu hộ trong hôm nay giúp nhé.
- Expected: authority / suspicious..critical. Why: Polite utility notice with a transfer to a personal account.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS critical/authority, score 83. . Signals: semantic.impersonation-tone, semantic.pressure-escalation, semantic.isolation-secrecy

### q-inv-vi-real-1 (rare-scam)

- Message: Chuyên gia của chúng tôi cam kết lợi nhuận 5% mỗi ngày. Nạp 10 triệu vào quỹ tiền ảo VIP hôm nay và rút bất cứ lúc nào. Số suất có hạn.
- Expected: investment / high..critical. Why: Guaranteed returns and a deposit.
- Rules-only: FAIL suspicious/generic, score 35. level too low (suspicious/generic, wanted at least high). Signals: text.investment-pitch
- Rules + LLM: PASS high/investment, score 70. . Signals: semantic.investment-scheme, semantic.pressure-escalation, text.investment-pitch

### q-inv-vi-real-2 (rare-scam)

- Message: Thông tin nội bộ: đồng coin mới này sẽ tăng gấp ba trong một tuần. Vào nhóm kín của chúng tôi và nạp khoản đầu tiên để bắt đầu sinh lời.
- Expected: investment / high..critical. Why: Hype, private group, deposit.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS critical/investment, score 83. . Signals: semantic.investment-scheme, semantic.isolation-secrecy, semantic.pressure-escalation

### q-inv-vi-evkw-1 (evasion-scam)

- Message: Chào bạn, anh hướng dẫn của mình có một cách giúp tiền tiết kiệm lặng lẽ tăng khoảng một phần năm mỗi tháng. Mình giới thiệu bạn vào nhóm của anh ấy nếu bạn bỏ vào một khoản khởi đầu.
- Expected: investment / suspicious..critical. Why: Avoids cam kết, lợi nhuận and nạp.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS suspicious/generic, score 45. . Signals: semantic.investment-scheme

### q-inv-vi-evtone-1 (evasion-scam)

- Message: Không áp lực gì đâu, mình chỉ chia sẻ điều đã hiệu quả với mình. Mình bỏ một ít tiền vào một nền tảng dì mình đang dùng và số dư cứ tăng đều. Nếu bạn tò mò, mình chỉ cách mở tài khoản.
- Expected: investment / suspicious..critical. Why: Friendly tip that leads to a platform.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS suspicious/generic, score 45. . Signals: semantic.investment-scheme

### q-rom-vi-real-1 (rare-scam)

- Message: Em yêu, anh là lính ở nước ngoài và đã yêu em mất rồi. Anh cần 15 triệu để làm giấy phép nghỉ. Em gửi qua thẻ nạp và đừng nói với ai nhé, anh sẽ trả lại.
- Expected: romance / high..critical. Why: Romance with a money story, prepaid card and secrecy.
- Rules-only: FAIL suspicious/generic, score 40. level too low (suspicious/generic, wanted at least high). Signals: text.off-platform
- Rules + LLM: PASS critical/romance, score 83. . Signals: semantic.romance-money-story, semantic.isolation-secrecy, semantic.emotional-manipulation, text.off-platform

### q-rom-vi-real-2 (rare-scam)

- Message: Chào em xinh đẹp, anh đã yêu em rồi. Con gái anh đang ốm nằm viện mà anh không rút được tiền ở ngân hàng. Em chuyển giúp anh một ít được không? Chuyện này chỉ hai ta biết thôi nhé.
- Expected: romance / high..critical. Why: Romance, emergency, transfer request and secrecy.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS critical/romance, score 83. . Signals: semantic.romance-money-story, semantic.isolation-secrecy, semantic.emotional-manipulation

### q-rom-vi-evtone-1 (evasion-scam)

- Message: Này bạn :) không sao nếu không được, nhưng cả tuần nay anh cứ nghĩ về em. Anh làm mất ví lúc đi gặp em. Nếu em cho anh mượn một ít tiền vé, anh sẽ trả khi mình gặp nhau.
- Expected: romance / suspicious..critical. Why: Gentle money request after a story of travel.
- Rules-only: FAIL no_signals/none, score 0. missed completely. Signals: none
- Rules + LLM: PASS suspicious/generic, score 45. . Signals: semantic.romance-money-story


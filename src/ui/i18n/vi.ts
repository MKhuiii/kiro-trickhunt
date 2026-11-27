import type { MessageKey } from "./en";

/**
 * Vietnamese dictionary. DRAFT translation, pending human review.
 * Typed against `MessageKey` so a missing or extra key is a compile error.
 */
export const vi: Record<MessageKey, string> = {
  // App, input, progress, privacy
  "app.name": "TrickHunt",
  "app.tagline": "Trước khi trả lời, hãy nhờ bác thợ săn vào bóng tối lần theo tin nhắn lạ ấy.",
  "input.text.label": "Dán tin nhắn hoặc đường dẫn cần kiểm tra",
  "input.text.hint": "Bạn có thể dán cả tin nhắn. Chúng tôi sẽ tự tìm đường dẫn trong đó.",
  "input.image.label": "Chọn ảnh chụp màn hình hoặc mã QR",
  "input.image.hint": "Bạn cũng có thể kéo ảnh vào đây hoặc dán ảnh.",
  "input.image.selected": "Đã chọn một ảnh.",
  "input.image.remove": "Bỏ ảnh đã chọn",
  "input.submit": "Bắt đầu săn",
  "input.reset": "Kiểm tra tin khác",
  "input.empty": "Hãy bỏ tin nhắn hoặc hình ảnh vào túi để bắt đầu cuộc săn.",
  "progress.preparing": "Đang thắp đèn và chuẩn bị ảnh…",
  "progress.qr": "Đang tìm mã QR trong bóng tối…",
  "progress.ocr.loading": "Đang đánh thức công cụ đọc chữ…",
  "progress.ocr.recognizing": "Đang đọc những ký hiệu lạ trong ảnh: {percent}%",
  "progress.sending": "Đang lần theo dấu vết cảnh báo…",
  "progress.done": "Cuộc săn đã xong. Báo cáo đã sẵn sàng.",
  "progress.nothing": "Túi đang trống. Hãy thêm tin nhắn hoặc ảnh.",
  "privacy.note":
    "Ảnh của bạn không rời khỏi máy. Chỉ chữ và đường dẫn được gửi đi để kiểm tra, và chúng tôi không lưu lại.",
  "a11y.skip": "Đến nội dung chính",
  "a11y.result-ready": "Đã có kết quả: {level}",

  // Preferences
  "prefs.heading": "Tùy chỉnh",
  "prefs.language": "Ngôn ngữ",
  "prefs.language.vi": "Tiếng Việt",
  "prefs.language.en": "English",
  "prefs.textSize": "Cỡ chữ",
  "prefs.textSize.100": "Chữ thường",
  "prefs.textSize.125": "Chữ lớn",
  "prefs.textSize.150": "Chữ rất lớn",
  "prefs.reduceMotion": "Giảm chuyển động",
  "prefs.highContrast": "Tương phản cao",

  // Result, levels, sources, semantic notes
  "result.heading": "Báo cáo cuộc săn của bạn",
  "result.meter.label": "Mức nguy cơ: {percent} trên 100",
  "result.message.heading": "Tin nhắn bạn đưa cho bác thợ săn",
  "result.message.note": "Phần được tô sáng là chỗ bác thợ săn thấy dấu hiệu lạ.",
  "result.highlight.srLabel": "Đoạn đáng ngờ:",
  "result.signals.heading": "Vì sao bác thợ săn thấy lạ",
  "result.evidence.label": "Bác thợ săn thấy:",
  "result.severity.low": "Mức nhẹ",
  "result.severity.medium": "Mức vừa",
  "result.severity.high": "Mức nặng",
  "result.actions.heading": "Bạn nên làm ngay",
  "result.aiNote.heading": "Bước kiểm tra bổ sung không khả dụng",
  "result.aiNote.unavailable":
    "Bước kiểm tra AI bổ sung không khả dụng, nên kết quả này có thể bỏ sót các kiểu lừa đảo mới hoặc hiếm gặp. Hãy thận trọng với mọi yêu cầu bất ngờ.",
  "result.monster.heading": "Con quái vật đứng sau chiêu trò này",
  "result.evidence.heading": "Bác thợ săn tìm thấy gì",
  "result.limitsNote":
    "TrickHunt tìm các dấu hiệu cảnh báo. Công cụ không thể chứng minh một tin nhắn là thật.",
  "result.noSignals.reminderStrong":
    "Chưa thấy dấu hiệu nào, nhưng bước kiểm tra AI bổ sung không chạy nên kết quả này yếu hơn. Đừng chỉ dựa vào nó. Nếu tin nhắn đòi tiền, mã xác nhận hoặc thông tin cá nhân, hãy tự gọi số điện thoại chính thức.",
  "settings.open": "Tùy chỉnh",
  "input.paste.hint": "Mẹo: bạn có thể dán ảnh chụp màn hình bằng Ctrl+V.",
  "result.limitations.heading": "Điều cần nhớ",
  "result.tips.heading": "Cách nhận ra con quái vật này",
  "result.tech.summary": "Chi tiết kỹ thuật",
  "result.withheld": "Chúng tôi chưa thể hiển thị kết quả này một cách đáng tin. Hãy thử kiểm tra lại.",
  "result.noSignals.summary": "Chưa thấy dấu hiệu cảnh báo nào.",
  "result.noSignals.notSafeNote":
    "Chưa thấy dấu hiệu cảnh báo không có nghĩa là tin nhắn này là thật hay an toàn.",
  "result.noSignals.reminder":
    "Nếu tin nhắn đòi tiền, mã xác nhận hoặc thông tin cá nhân, hãy tự gọi số điện thoại chính thức để hỏi lại.",
  "level.no_signals": "Chưa phát hiện dấu hiệu nào",
  "level.suspicious": "Có vài điều cần kiểm tra lại",
  "level.high": "Nhiều dấu hiệu cảnh báo, hãy cẩn thận",
  "level.critical": "Dấu hiệu rất mạnh của lừa đảo",
  "source.text": "Trong nội dung tin nhắn",
  "source.url": "Trong đường dẫn",
  "source.semantic": "Trong cách diễn đạt",
  "source.image": "Trong ảnh",
  "source.qr": "Trong mã QR",
  "source.other": "Dấu hiệu khác",
  "semantic.used": "Chúng tôi có dùng thêm một bước đọc hiểu ngôn ngữ.",
  "semantic.skipped": "Lần này chỉ dùng các bước kiểm tra có sẵn.",
  "semantic.budget-exhausted":
    "Bước đọc hiểu ngôn ngữ đang quá tải, nên chỉ dùng các bước kiểm tra có sẵn.",
  "semantic.not-configured":
    "Bước đọc hiểu ngôn ngữ hiện chưa bật, nên chỉ dùng các bước kiểm tra có sẵn.",
  "semantic.degraded":
    "Bước đọc hiểu ngôn ngữ không hoàn tất, nên chỉ dùng các bước kiểm tra có sẵn.",

  // Hunter scene, bag and home
  "scene.home.caption": "Chạm vào bác thợ săn để mở túi của ông.",
  "scene.bag.caption":
    "Bác thợ săn sẽ lần theo gì trong bóng tối? Hãy bỏ tin nhắn, hình ảnh hoặc cả hai vào túi.",
  "scene.hunt.forest": "Bác thợ săn rón rén vào khu rừng tối…",
  "scene.hunt.mountain": "Ông leo lên đèo núi lạnh, giơ cao ngọn đèn…",
  "scene.hunt.swamp": "Ông lội qua đầm lầy đầy sương, xem kỹ những ký hiệu lạ…",
  "scene.hunt.ruins": "Tàn tích cũ phía trước. Có thứ gì đó cựa quậy trong bóng tối. Ông nhắm bắn…",
  "scene.reveal.found": "Cái bóng ấy là {name}.",
  "scene.reveal.nothing":
    "Dấu vết im ắng. Chưa thấy dấu hiệu cảnh báo, nhưng vẫn nên kiểm tra qua kênh chính thức.",
  "scene.lost.caption": "Dấu vết đã nguội. Hãy thử lại.",
  "home.hunter.action": "Mở túi của bác thợ săn",
  "bag.heading": "Túi của bác thợ săn",
  "bag.text.label": "Tin nhắn chữ",
  "bag.image.label": "Hình ảnh",
  "bag.slot.on": "Đã bỏ vào túi",
  "bag.slot.off": "Chưa bỏ vào túi",
  "bag.needOne": "Hãy bỏ tin nhắn hoặc hình ảnh vào túi trước.",
  "bag.enter.hint": "Nhấn Enter để bắt đầu. Shift và Enter để xuống dòng.",
  "bag.close": "Đóng túi",
  "hunt.again": "Săn tiếp",
  "result.frame.label": "Báo cáo cuộc săn",
  "topbar.language": "Ngôn ngữ: {name}. Nhấn để chuyển sang {other}.",

  // Hunter's journal and optional sound
  "journal.title": "Nhật ký của thợ săn",
  "journal.page1.label": "Ghi chú của thợ săn",
  "journal.page2.label": "Ghi chép đầy đủ",
  "journal.more": "Xem ghi chép đầy đủ",
  "journal.back": "Quay lại ghi chú",
  "journal.moreNotes": "Còn {count} lưu ý ở trang sau.",
  "journal.clues.heading": "Dấu hiệu cảnh báo thợ săn đã thấy",
  "journal.do.heading": "Việc cần làm trước tiên",
  "settings.sound.label": "Âm thanh ma quái",
  "settings.sound.hint": "Nhạc nhẹ, gió và những âm thanh nhỏ khi bạn bấm. Mặc định tắt.",

  // Signal explanations
  "signal.text.otp-request.explain":
    "Tin nhắn xin mã xác nhận hoặc mật khẩu. Ngân hàng thật không xin những thứ này qua tin nhắn. Đừng chia sẻ chúng.",
  "signal.text.urgency.explain":
    "Tin nhắn thúc bạn làm thật nhanh. Kẻ lừa đảo muốn bạn không có thời gian suy nghĩ. Hãy bình tĩnh và kiểm tra trước.",
  "signal.text.threat.explain":
    "Tin nhắn dọa bạn, ví dụ khóa tài khoản hoặc phạt tiền. Cơ quan thật không làm vậy qua tin nhắn. Đừng làm theo.",
  "signal.text.prize-reward.explain":
    "Tin nhắn nói bạn trúng thưởng, được quà hoặc hoàn tiền. Nếu bạn không tham gia gì thì rất khó là thật.",
  "signal.text.payment-request.explain":
    "Tin nhắn đòi bạn chuyển tiền hoặc nộp phí. Tiền đã chuyển cho kẻ lừa đảo rất khó lấy lại. Hãy xác nhận qua số điện thoại đáng tin trước.",
  "signal.text.authority-impersonation.explain":
    "Tin nhắn nói là của ngân hàng, công an hay cơ quan thuế. Kẻ lừa đảo giả danh để bạn tin. Hãy gọi đến số do chính bạn tìm.",
  "signal.text.off-platform.explain":
    "Tin nhắn rủ bạn sang ứng dụng khác hoặc giữ bí mật. Như vậy sẽ không ai kịp cảnh báo bạn. Hãy nói chuyện với người bạn tin.",
  "signal.text.sensitive-data-request.explain":
    "Tin nhắn xin số thẻ, giấy tờ hoặc mật khẩu ngân hàng. Kẻ xấu có thể dùng chúng để lấy tiền của bạn. Đừng gửi.",
  "signal.text.job-offer.explain":
    "Tin nhắn hứa trả công cao cho việc nhẹ hoặc đòi phí để bắt đầu. Nhà tuyển dụng thật không thu phí để bạn đi làm. Hãy kiểm tra công ty trên trang web chính thức.",
  "signal.text.financial-institution.explain":
    "Tin nhắn yêu cầu bạn xác minh hoặc mở khóa tài khoản ngân hàng hoặc ví. Kẻ lừa đảo dùng cách này để lấy thông tin đăng nhập. Hãy tự mở ứng dụng hoặc trang web chính thức của ngân hàng.",
  "signal.text.investment-pitch.explain":
    "Tin nhắn hứa lợi nhuận cao, ít rủi ro hoặc mời vào nhóm giao dịch kín. Đầu tư thật luôn có rủi ro và không hứa lãi cố định. Hãy kiểm tra công ty với cơ quan quản lý tài chính.",
  "signal.text.romance-bait.explain":
    "Tin nhắn vừa tỏ ra rất thân thiết vừa kể chuyện ở xa, tài khoản bị khóa hoặc hứa trả tiền sau. Kẻ lừa đảo dùng cách này để xin tiền. Hãy hỏi một người thân hoặc bạn bè trước khi trả lời.",
  "signal.url.punycode-host.explain":
    "Địa chỉ web có dấu hiệu của một tên đội lốt. Nó dùng ký tự lạ có thể trông giống chữ thường. Đừng mở nó.",
  "signal.url.ip-address-host.explain":
    "Địa chỉ web chỉ là một dãy số, không phải tên trang web thông thường. Đừng mở nó.",
  "signal.url.at-in-authority.explain":
    "Địa chỉ web có ký tự @. Điều này có thể che nơi nó thật sự dẫn đến. Đừng mở nó.",
  "signal.url.excessive-subdomains.explain":
    "Địa chỉ web có nhiều phần. Điều này có thể làm tên trang khó đọc. Đừng mở nó.",
  "signal.url.known-shortener.explain":
    "Đây là đường dẫn rút gọn nên bạn không biết nó dẫn đến đâu. Hãy hỏi người gửi địa chỉ đầy đủ.",
  "signal.url.brand-lookalike.explain":
    "Tên trang web trông gần giống một thương hiệu nổi tiếng. Nó có dấu hiệu của một tên bắt chước. Hãy tự gõ địa chỉ thật.",
  "signal.url.credential-keywords.explain":
    "Đường dẫn có chữ như login hoặc verify. Các trang đòi mật khẩu hay dùng những chữ này. Đừng nhập mật khẩu.",
  "signal.semantic.impersonation-tone.explain":
    "Giọng văn giống ngân hàng hoặc cơ quan nhưng có chỗ không đúng. Hãy tự gọi số chính thức để hỏi.",
  "signal.semantic.emotional-manipulation.explain":
    "Tin nhắn đánh vào nỗi sợ hoặc lòng thương để bạn làm theo ngay. Hãy dừng lại và hỏi người bạn tin.",
  "signal.semantic.too-good-to-be-true.explain":
    "Lời hứa quá hấp dẫn so với công sức bỏ ra. Cơ hội thật hiếm khi tự tìm đến bạn. Hãy kiểm tra công ty trên trang web chính thức.",
  "signal.semantic.isolation-secrecy.explain":
    "Tin nhắn bảo bạn đừng nói với người thân hay ngân hàng. Kẻ lừa đảo làm vậy để không ai cản bạn. Hãy kể cho người bạn tin.",
  "signal.semantic.relationship-or-job-bait.explain":
    "Một người lạ tỏ ra thân thiện hoặc mời việc dễ kiếm tiền. Đây có thể là cách lấy lòng tin trước khi xin tiền. Hãy tìm hiểu họ là ai trước.",
  "signal.semantic.pressure-escalation.explain":
    "Tin nhắn càng lúc càng thúc ép bạn. Cơ quan thật thường cho bạn thời gian. Hãy kiểm tra trước khi trả lời.",
  "signal.semantic.romance-money-story.explain":
    "Một người bạn mới quen tỏ ra rất thân thiết, rồi kể chuyện ở xa hoặc thiếu tiền. Họ nhờ bạn gửi tiền hoặc thẻ quà tặng. Hãy hỏi một người bạn tin tưởng trước.",
  "signal.semantic.investment-scheme.explain":
    "Tin nhắn hứa lợi nhuận đều hoặc mời vào nhóm kín, rồi đòi tiền để bắt đầu. Đầu tư thật luôn có rủi ro. Hãy kiểm tra công ty với cơ quan quản lý tài chính.",
  "signal.unknown.explain":
    "Chúng tôi thấy một dấu hiệu lạ trong nội dung này. Hãy hỏi lại người gửi bằng cách bạn tin tưởng.",

  // Monsters
  "monster.bank.name": "Bóng ma ngân hàng",
  "monster.bank.short": "Bóng ma khoác áo ngân hàng, lởn vởn trong điện thoại của bạn để đòi mã, mật khẩu hoặc số thẻ.",
  "monster.bank.tip1": "Nó xin mã hoặc mật khẩu. Ngân hàng thật không xin.",
  "monster.bank.tip2": "Nó dọa khóa tài khoản và bắt bạn làm ngay.",
  "monster.bank.tip3": "Nó gửi đường dẫn lạ. Hãy tự mở ứng dụng ngân hàng thay vì bấm vào.",
  "monster.prize.name": "Ma cà rồng quà tặng",
  "monster.prize.short": "Ma cà rồng cầm hộp quà. Nó hút cạn tiền và thông tin của bạn.",
  "monster.prize.tip1": "Bạn trúng thưởng dù chưa tham gia gì.",
  "monster.prize.tip2": "Nó đòi bạn trả phí để nhận quà.",
  "monster.prize.tip3": "Nó bảo bạn trả lời gấp kẻo mất quà.",
  "monster.job-bait.name": "Xác sống việc làm",
  "monster.job-bait.short": "Xác sống bò ra từ nghĩa địa với việc nhẹ lương cao. Nó muốn tiền cọc hoặc thông tin của bạn.",
  "monster.job-bait.tip1": "Việc nhẹ mà lương rất cao.",
  "monster.job-bait.tip2": "Nó rủ bạn sang ứng dụng khác như Telegram hoặc Zalo để nói chuyện.",
  "monster.job-bait.tip3": "Nó đòi tiền cọc hoặc phí trước khi bạn đi làm.",
  "monster.authority.name": "Ma nữ khẩn cấp",
  "monster.authority.short": "Ma nữ gào khóc đội mũ công an. Nó dọa bạn phải làm theo.",
  "monster.authority.tip1": "Nó nói bạn có liên quan đến một vụ việc.",
  "monster.authority.tip2": "Nó dọa bắt hoặc phạt nếu bạn không làm ngay.",
  "monster.authority.tip3": "Nó bảo bạn giữ bí mật và chuyển tiền.",
  "monster.investment.name": "Yêu tinh lợi nhuận",
  "monster.investment.short":
    "Yêu tinh đếm tiền xu trong bóng tối. Nó hứa lãi lớn và đòi bạn nạp tiền trước.",
  "monster.investment.tip1": "Nó hứa lợi nhuận cao mà không có rủi ro.",
  "monster.investment.tip2": "Nó mời bạn vào nhóm kín và đòi tiền để tham gia.",
  "monster.investment.tip3": "Nó giục bạn nhanh lên vì sắp hết chỗ.",
  "monster.romance.name": "Bóng ma trái tim",
  "monster.romance.short":
    "Một bóng ma trùm mũ giữa sương, tay cầm trái tim. Nó lấy lòng tin trước rồi mới xin tiền.",
  "monster.romance.tip1": "Người lạ nói yêu bạn chỉ sau vài ngày.",
  "monster.romance.tip2": "Họ nói đang ở xa, làm việc nguy hiểm hoặc bị khóa tài khoản.",
  "monster.romance.tip3": "Họ xin tiền hoặc thẻ quà tặng và hứa trả lại.",
  "monster.generic.name": "Bóng lạ",
  "monster.generic.short":
    "Một cái bóng len lỏi trong sương. Nó có dấu hiệu lạ nhưng chưa rõ mặt.",
  "monster.generic.tip1": "Nó đến bất ngờ từ người bạn không quen.",
  "monster.generic.tip2": "Nó thúc bạn làm thật nhanh.",
  "monster.generic.tip3": "Nó xin tiền, mã hoặc thông tin cá nhân.",
  "monster.neutral.name": "Ngọn nến canh gác",
  "monster.neutral.short": "Ngọn nến leo lét trong bóng tối. Chưa thấy dấu hiệu nào, nhưng hãy cứ canh chừng.",

  // Notices
  "notice.ocr-skipped": "Chúng tôi đã bỏ qua bước đọc chữ vì ảnh có mã QR.",
  "notice.ocr-too-poor":
    "Chữ trong ảnh quá mờ nên chúng tôi không đọc được. Hãy thử ảnh rõ hơn hoặc dán chữ vào.",
  "notice.ocr-failed": "Chúng tôi không đọc được chữ trong ảnh. Hãy thử lại hoặc dán chữ vào.",
  "notice.payment-qr":
    "Đây là mã QR thanh toán. Chúng tôi không kiểm tra nội dung của nó. Đừng quét nếu bạn không chắc.",
  "notice.wifi-qr": "Đây là mã QR kết nối Wi-Fi. Chúng tôi không kiểm tra nội dung của nó.",
  "notice.no-url": "Mã QR này không có đường dẫn web nên chúng tôi không kiểm tra được.",
  "notice.text-truncated": "Tin nhắn quá dài. Chúng tôi chỉ kiểm tra phần đầu.",
  "notice.urls-skipped": "Có {count} đường dẫn chưa được kiểm tra vì có quá nhiều.",
  "notice.generic": "Có một lưu ý khác về kết quả này.",

  // Errors
  "error.analyze.invalid-input": "Nội dung chưa hợp lệ. Hãy kiểm tra lại tin nhắn rồi thử lại.",
  "error.analyze.payload-too-large": "Nội dung quá dài. Hãy rút ngắn rồi thử lại.",
  "error.analyze.invalid-content-type": "Có lỗi khi gửi nội dung. Hãy tải lại trang rồi thử lại.",
  "error.analyze.rate-limited": "Bạn kiểm tra hơi nhiều lần. Hãy đợi {seconds} giây rồi thử lại.",
  "error.analyze.internal-error": "Hệ thống đang gặp sự cố. Hãy thử lại sau ít phút.",
  "error.analyze.network-error": "Không kết nối được mạng. Hãy kiểm tra mạng rồi thử lại.",
  "error.analyze.timeout": "Việc kiểm tra mất quá lâu. Hãy thử lại.",
  "error.analyze.bad-response": "Chúng tôi nhận được kết quả không đọc được. Hãy thử lại.",
  "error.analyze.unexpected-status": "Hệ thống trả lời không như mong đợi. Hãy thử lại sau.",
  "error.ingest.unsupported-type": "Định dạng tệp này chưa được hỗ trợ. Hãy dùng PNG, JPG hoặc WebP.",
  "error.ingest.invalid-size": "Tệp ảnh trống hoặc bị lỗi. Hãy chọn ảnh khác.",
  "error.ingest.file-too-large": "Ảnh quá lớn. Hãy chọn ảnh nhỏ hơn {maxMb} MB.",
  "error.ingest.decode-failed": "Chúng tôi không mở được ảnh này. Hãy thử ảnh khác.",
  "error.ingest.too-many-pixels": "Ảnh có độ phân giải quá cao. Hãy chọn ảnh nhỏ hơn.",
  "error.ingest.canvas-unavailable":
    "Trình duyệt của bạn không xử lý được ảnh. Hãy thử trình duyệt khác hoặc dán chữ vào.",
  "error.ingest.ocr-engine-unavailable": "Không tải được công cụ đọc chữ. Hãy dán chữ vào ô nhập.",
  "error.ingest.ocr-timeout":
    "Đọc chữ trong ảnh mất quá lâu. Hãy thử ảnh nhỏ hơn hoặc dán chữ vào.",
  "error.ingest.ocr-aborted": "Đã dừng việc đọc chữ.",
  "error.ingest.ocr-failed": "Chúng tôi không đọc được chữ trong ảnh. Hãy dán chữ vào ô nhập.",
  "error.ingest.qr-engine-unavailable": "Không tải được công cụ đọc mã QR. Hãy thử lại sau.",
  "error.ingest.qr-decode-failed": "Chúng tôi không đọc được mã QR trong ảnh. Hãy thử ảnh rõ hơn.",
  "error.ingest.unexpected": "Có lỗi không mong muốn. Hãy thử lại.",
  "error.generic": "Có lỗi xảy ra. Hãy thử lại.",
  "error.technical.label": "Mã lỗi: {code}",
  "link.doppelganger.name": "Kẻ Song Trùng",
  "link.doppelganger.desc": "Đường dẫn này có dấu hiệu của một tên bắt chước: tên rất giống một thương hiệu quen thuộc.",
  "link.doppelganger.tip1": "Đọc tên từng chữ cái. Tìm chữ bị đổi chỗ hoặc thêm vào.",
  "link.doppelganger.tip2": "So với địa chỉ trong ứng dụng chính thức hoặc trên thẻ của thương hiệu.",
  "link.doppelganger.tip3": "Đừng mở đường dẫn. Hãy tự gõ địa chỉ của thương hiệu.",
  "link.changeling.name": "Kẻ Đổi Hình",
  "link.changeling.desc": "Đường dẫn này có dấu hiệu của một tên đội lốt: dùng chữ lạ trông giống chữ thường.",
  "link.changeling.tip1": "Chữ của bảng chữ cái khác có thể trông giống chữ quen thuộc.",
  "link.changeling.tip2": "Địa chỉ bắt đầu bằng xn-- có che các chữ như vậy.",
  "link.changeling.tip3": "Đừng mở đường dẫn. Hãy tìm trang thật qua ứng dụng chính thức.",
  "link.faceless-one.name": "Kẻ Không Mặt",
  "link.faceless-one.desc": "Đường dẫn này có dấu hiệu của một tên bị giấu: chỉ là một dãy số, không phải tên trang.",
  "link.faceless-one.tip1": "Một dãy số nằm ở chỗ đáng lẽ là tên trang.",
  "link.faceless-one.tip2": "Các công ty lớn hiếm khi gửi người dùng đến địa chỉ chỉ có số.",
  "link.faceless-one.tip3": "Đừng mở đường dẫn. Hãy liên lạc với người gửi qua số bạn đã biết.",
  "link.masked-stranger.name": "Người Lạ Đeo Mặt Nạ",
  "link.masked-stranger.desc": "Đường dẫn này có dấu hiệu che nơi đến: dấu @ có thể khiến trang thật nằm sau nó.",
  "link.masked-stranger.tip1": "Phần trước dấu @ không phải là trang đích.",
  "link.masked-stranger.tip2": "Nhìn phần sau dấu @. Nó có khớp với người gửi không?",
  "link.masked-stranger.tip3": "Đừng mở đường dẫn. Hãy xin người gửi địa chỉ rõ ràng.",
  "link.hydra.name": "Rắn Nhiều Đầu",
  "link.hydra.desc": "Đường dẫn này có dấu hiệu của một tên bị kéo dài: nhiều phần có thể che mất tên trang thật.",
  "link.hydra.tip1": "Đọc địa chỉ từ phải sang trái. Hai phần cuối thường là tên trang thật.",
  "link.hydra.tip2": "Tên thương hiệu ở đầu không có nghĩa trang thuộc về thương hiệu đó.",
  "link.hydra.tip3": "Nếu chưa chắc, hãy tự gõ địa chỉ của thương hiệu.",
  "link.cloaked-gate.name": "Cổng Áo Choàng",
  "link.cloaked-gate.desc": "Đường dẫn này có dấu hiệu che nơi đến: đây là đường dẫn rút gọn nên bạn không thấy nó dẫn đi đâu.",
  "link.cloaked-gate.tip1": "Đường dẫn rút gọn giấu địa chỉ đầy đủ.",
  "link.cloaked-gate.tip2": "Hãy hỏi người gửi địa chỉ đầy đủ.",
  "link.cloaked-gate.tip3": "Nếu trang đòi mật khẩu hoặc tiền, hãy dừng lại và dùng ứng dụng chính thức.",
  "link.wisp.name": "Đốm Sáng Lạ",
  "link.wisp.desc": "Đường dẫn này có dấu hiệu của một trang đăng nhập: có những từ như login hoặc verify.",
  "link.wisp.tip1": "Từ như login, verify hay password trong đường dẫn là lý do để chậm lại.",
  "link.wisp.tip2": "Hãy vào trang đăng nhập qua trang hoặc ứng dụng chính thức.",
  "link.wisp.tip3": "Đừng nhập mật khẩu vào trang mà một tin nhắn đã dẫn bạn đến.",
  "link.tone.strong.label": "Dấu hiệu mạnh",
  "link.tone.strong.explain": "Đường dẫn này có dấu hiệu thường dùng để che nơi nó thật sự dẫn đến. Đừng mở nó. Hãy liên lạc với người gửi bằng cách khác.",
  "link.tone.medium.label": "Dấu hiệu vừa",
  "link.tone.medium.explain": "Đường dẫn này có dấu hiệu khiến địa chỉ khó đọc. Hãy kiểm tra trước khi tin.",
  "link.tone.soft.label": "Dấu hiệu nhẹ",
  "link.tone.soft.explain": "Đường dẫn này có một dấu hiệu gặp cả trong lừa đảo lẫn tin nhắn bình thường. Hãy dành một chút để kiểm tra.",
  "link.badge.caption": "Dấu hiệu của đường dẫn",
  "link.plain.note": "Chỉ hiển thị dạng chữ. TrickHunt không bao giờ mở đường dẫn.",
  "link.plague-mark.name": "Dấu Ôn Dịch",
  "link.plague-mark.desc": "Đường dẫn này có dấu hiệu của một trang bị báo cáo. Nó có thể nằm trong danh sách các trang bị báo cáo do Google duy trì.",
  "link.plague-mark.explain": "Đường dẫn này có thể nằm trong danh sách trang bị báo cáo. Đừng mở nó. Hãy liên hệ người gửi bằng cách khác.",
  "link.plague-mark.tip1": "Đừng mở nó. Hãy hỏi người gửi cách liên lạc khác.",
  "link.plague-mark.tip2": "Nếu bạn đã mở, đừng nhập mật khẩu hay số thẻ.",
  "link.plague-mark.tip3": "Danh sách có thể sai. Khi chưa chắc, hãy dùng ứng dụng chính thức hoặc số điện thoại bạn tin tưởng.",
  "reputation.consent.label": "Kiểm tra thêm các đường dẫn với danh sách trang bị báo cáo",
  "reputation.consent.text": "Nếu bạn đánh dấu ô này, máy chủ của chúng tôi sẽ gửi một dấu vân tay ngắn của mỗi đường dẫn đến Google. Tin nhắn của bạn không được gửi. Bước kiểm tra này là tùy chọn. TrickHunt không bao giờ mở đường dẫn của bạn. Không danh sách nào đầy đủ, và một số mục có thể bị ghi nhầm.",
  "reputation.notice.unavailable": "Lần này chúng tôi chưa kiểm tra được đường dẫn với các danh sách. Các bước kiểm tra khác vẫn đã chạy.",
  "reputation.notListed.text": "Không thấy trong các danh sách chúng tôi đã kiểm tra.",
  "reputation.notListed.limit": "Đường dẫn mới hoặc chưa được báo cáo thì chưa nằm trong danh sách nào, nên hãy tiếp tục xác nhận với người gửi.",
  "reputation.attribution.text": "Cảnh báo do Google cung cấp",
  "reputation.attribution.newTab": "(mở trong tab mới)",
  "signal.url.reputation-listed.explain": "Đường dẫn này có thể nằm trong danh sách các trang bị báo cáo do Google duy trì. Danh sách có thể bỏ sót và đôi khi ghi nhầm. Đừng mở nó.",
  "result.links.heading": "Đường dẫn trong nội dung",

  // Field guide (bestiary)
  "bestiary.open": "Sổ tay",
  "bestiary.title": "Sổ tay quái vật",
  "bestiary.close": "Đóng",
  "bestiary.group.monsters": "Quái vật lừa đảo",
  "bestiary.group.links": "Sinh vật đường dẫn",
  "bestiary.kind.monster": "Quái vật lừa đảo",
  "bestiary.kind.link": "Sinh vật đường dẫn",
  "bestiary.signs.heading": "Dấu hiệu cảnh báo",
  "bestiary.note": "Đây là các mẫu lừa đảo thường gặp để bạn dễ nhận ra. Một tin nhắn có thể không giống mục nào mà vẫn là lừa đảo, nên hãy luôn kiểm tra kỹ.",
  "bestiary.toc.heading": "Mục lục",
  "bestiary.toc.intro": "Lật từng trang để đọc về từng mục. Chạm vào một hình để nhảy tới trang đó.",
  "bestiary.toc.page": "trang {page}",
  "bestiary.page.prev": "Trang trước",
  "bestiary.page.next": "Trang sau",
  "bestiary.page.label": "Trang {current} trên {total}: {name}",
};

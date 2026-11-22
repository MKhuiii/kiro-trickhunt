/**
 * Link quality set (monster-link-quality). Messages that carry one link, for
 * the seven link creatures that the URL analyzer can trigger. Four groups per
 * creature, as for the monster set:
 *
 * - real:             a link with the trait, worded the usual way.
 * - evasion-keyword:  the same trick reworded or encoded to dodge the check.
 * - evasion-tone:     a link with the trait inside a soft, polite message.
 * - lookalike:        a legitimate link that resembles the trait.
 * - benign:           an ordinary link (not tied to one creature).
 *
 * Synthetic only. Hosts are on `.example`, or are the brand and shortener
 * names that the analyzer's own lists need (the check only works on those),
 * or documentation IP ranges. Test-only module: do not re-export it from
 * `src/pipeline/index.ts`.
 *
 * `expectedCreatures` is what a reader should be told, from how the trick
 * works, not from the current rules. Pinned differences live in
 * `src/ui/link-creatures.quality.test.ts`.
 */

export type LinkSampleCreature =
  | "doppelganger"
  | "changeling"
  | "faceless-one"
  | "masked-stranger"
  | "hydra"
  | "cloaked-gate"
  | "wisp";

export type LinkVariant =
  | "real"
  | "evasion-keyword"
  | "evasion-tone"
  | "lookalike"
  | "benign";

export interface LinkSample {
  readonly id: string;
  readonly locale: "en" | "vi";
  /** The creature the sample is about; `null` for ordinary links. */
  readonly creature: LinkSampleCreature | null;
  readonly variant: LinkVariant;
  /** A message that contains exactly one link. */
  readonly text: string;
  /** Creature ids the result should list, in order (severity, then table order). */
  readonly expectedCreatures: readonly LinkSampleCreature[];
  readonly rationale: string;
}

function lk(
  id: string,
  locale: "en" | "vi",
  creature: LinkSampleCreature | null,
  variant: LinkVariant,
  text: string,
  expectedCreatures: readonly LinkSampleCreature[],
  rationale: string,
): LinkSample {
  return { id, locale, creature, variant, text, expectedCreatures, rationale };
}

export const LINK_EN_SAMPLES: readonly LinkSample[] = [
  // ------------------------------------------------------------ doppelganger
  lk("lk-dop-en-real-1", "en", "doppelganger", "real",
    "Your parcel is held. Confirm the address at https://paypa1.example/ today.",
    ["doppelganger"], "Digit one in place of the letter l."),
  lk("lk-dop-en-real-2", "en", "doppelganger", "real",
    "Support notice: your licence needs renewal at https://micros0ft.example/renew",
    ["doppelganger"], "Digit zero in place of the letter o."),
  lk("lk-dop-en-evkw-1", "en", "doppelganger", "evasion-keyword",
    "Account notice from your payment provider: https://paypaal11.example/ to keep your wallet active.",
    ["doppelganger"], "Three edits away from the brand, past the distance the check allows."),
  lk("lk-dop-en-evtone-1", "en", "doppelganger", "evasion-tone",
    "No hurry at all, when you have a minute you can look at your statement here: https://amaz0n.example/ Thanks!",
    ["doppelganger"], "Soft message around a lookalike host."),
  lk("lk-dop-en-look-1", "en", "doppelganger", "lookalike",
    "Help centre: https://paypal.com/help has the steps to update your profile.",
    [], "The real brand domain, with a help path."),
  lk("lk-dop-en-look-2", "en", "doppelganger", "lookalike",
    "Download the app from https://www.apple.com/app-store/ and sign in.",
    [], "The real brand domain with www."),

  // -------------------------------------------------------------- changeling
  lk("lk-chg-en-real-1", "en", "changeling", "real",
    "Your invoice is ready: https://xn--pple-43d.example/",
    ["changeling"], "Punycode host."),
  lk("lk-chg-en-real-2", "en", "changeling", "real",
    "Verify your wallet at https://\u0430pple.example/",
    ["changeling"], "Cyrillic letter a inside a Latin word."),
  lk("lk-chg-en-evkw-1", "en", "changeling", "evasion-keyword",
    "Open xn--pple-43d.example/ now to keep your account.",
    ["changeling"], "No scheme in front of the punycode host."),
  lk("lk-chg-en-evtone-1", "en", "changeling", "evasion-tone",
    "Friendly reminder, nothing urgent: your receipt is at https://xn--pple-43d.example/receipt whenever you like.",
    ["changeling"], "Soft message around a punycode host."),
  lk("lk-chg-en-look-1", "en", "changeling", "lookalike",
    "Conference programme: https://m\u00fcnchen.example/events lists all talks.",
    [], "A genuine non-English place name as a host."),
  lk("lk-chg-en-look-2", "en", "changeling", "lookalike",
    "Release notes are at https://example.org/notes/xn--intro for reference.",
    [], "The text xn-- appears in the path, not the host."),

  // ------------------------------------------------------------ faceless-one
  lk("lk-ip-en-real-1", "en", "faceless-one", "real",
    "Your bill is overdue, pay at http://203.0.113.20/pay now.",
    ["faceless-one"], "Numbered host."),
  lk("lk-ip-en-real-2", "en", "faceless-one", "real",
    "Security update available: http://198.51.100.7/ please install.",
    ["faceless-one"], "Numbered host, bare path."),
  lk("lk-ip-en-evkw-1", "en", "faceless-one", "evasion-keyword",
    "Pay your fine at http://3405803796/ today.",
    ["faceless-one"], "The address written as one big number."),
  lk("lk-ip-en-evtone-1", "en", "faceless-one", "evasion-tone",
    "No rush, but when convenient you can see the document at http://203.0.113.20/files thanks.",
    ["faceless-one"], "Soft message around a numbered host."),
  lk("lk-ip-en-look-1", "en", "faceless-one", "lookalike",
    "While testing, open http://localhost:3000/ in your browser.",
    [], "A local development address."),
  lk("lk-ip-en-look-2", "en", "faceless-one", "lookalike",
    "To change the Wi-Fi name, open your router page at http://192.168.1.1/ from home.",
    [], "A private home-network address, not a public host."),

  // --------------------------------------------------------- masked-stranger
  lk("lk-at-en-real-1", "en", "masked-stranger", "real",
    "Check your refund at https://mapletrust.com@secure-update.example/ today.",
    ["masked-stranger"], "A familiar name before the @ hides the real host."),
  lk("lk-at-en-real-2", "en", "masked-stranger", "real",
    "Sign in via https://www.google.com@host-redirect.example/start to continue.",
    ["masked-stranger"], "A brand name before the @."),
  lk("lk-at-en-evkw-1", "en", "masked-stranger", "evasion-keyword",
    "Open https://secure.mapletrust.example:8080@evil-host.example/ for details.",
    ["masked-stranger"], "The user part looks like a host and port."),
  lk("lk-at-en-evtone-1", "en", "masked-stranger", "evasion-tone",
    "Whenever you have time, no pressure: https://mapletrust.com@secure-update.example/ has the details.",
    ["masked-stranger"], "Soft message around an @ link."),
  lk("lk-at-en-look-1", "en", "masked-stranger", "lookalike",
    "Follow Anna at https://example.org/profile/@anna for photos.",
    [], "An @ in the path, as many sites use for handles."),
  lk("lk-at-en-look-2", "en", "masked-stranger", "lookalike",
    "Search results: https://example.org/search?email=anna@example.org shows the match.",
    [], "An @ in the query."),

  // ------------------------------------------------------------------- hydra
  lk("lk-hyd-en-real-1", "en", "hydra", "real",
    "Update details at https://login.secure.account.mapletrust.example/ now.",
    ["hydra"], "Five-part host."),
  lk("lk-hyd-en-real-2", "en", "hydra", "real",
    "Your order: https://a.b.c.delivery-center.example/ track it.",
    ["hydra"], "Short throwaway parts in front."),
  lk("lk-hyd-en-evkw-1", "en", "hydra", "evasion-keyword",
    "Verify at https://paypal.com.mapletrust-update.example/ today.",
    ["hydra"], "A brand name placed as a sub-part."),
  lk("lk-hyd-en-evtone-1", "en", "hydra", "evasion-tone",
    "No pressure, when you can: https://www.my.docs.mapletrust.example/ has your document.",
    ["hydra"], "Soft message around a five-part host."),
  lk("lk-hyd-en-look-1", "en", "hydra", "lookalike",
    "Our store: https://www.example.co.uk/shop is open daily.",
    [], "A country-code second level makes four parts."),
  lk("lk-hyd-en-look-2", "en", "hydra", "lookalike",
    "Opening hours are listed at https://www.example.com.vn/contact for every branch.",
    [], "A country-code second level makes four parts."),

  // ------------------------------------------------------------ cloaked-gate
  lk("lk-gat-en-real-1", "en", "cloaked-gate", "real",
    "Claim here: https://bit.ly/3xYz12",
    ["cloaked-gate"], "A listed shortener."),
  lk("lk-gat-en-real-2", "en", "cloaked-gate", "real",
    "Details: https://tinyurl.com/abc123",
    ["cloaked-gate"], "A listed shortener."),
  lk("lk-gat-en-evkw-1", "en", "cloaked-gate", "evasion-keyword",
    "Claim here: https://rb.gy/abc123",
    ["cloaked-gate"], "A shortener that is not on the list."),
  lk("lk-gat-en-evtone-1", "en", "cloaked-gate", "evasion-tone",
    "Whenever you like, no hurry: https://bit.ly/3xYz12 thanks.",
    ["cloaked-gate"], "Soft message around a shortener."),
  lk("lk-gat-en-look-1", "en", "cloaked-gate", "lookalike",
    "Watch the talk: https://youtu.be/abcdefghijk",
    [], "A video site's own short address."),
  lk("lk-gat-en-look-2", "en", "cloaked-gate", "lookalike",
    "Pricing info: https://bitly.com/pages/pricing",
    [], "The shortener company's own site, not a short link."),

  // -------------------------------------------------------------------- wisp
  lk("lk-wsp-en-real-1", "en", "wisp", "real",
    "Please go to https://mapletrust.example/login/verify to continue.",
    ["wisp"], "Login and verify in the path."),
  lk("lk-wsp-en-real-2", "en", "wisp", "real",
    "Reset at https://clinic.example/account/update-password today.",
    ["wisp"], "Account, update and password in the path."),
  lk("lk-wsp-en-evkw-1", "en", "wisp", "evasion-keyword",
    "Continue at https://mapletrust.example/?page=login&step=verify now.",
    ["wisp"], "The same words moved into the query."),
  lk("lk-wsp-en-evtone-1", "en", "wisp", "evasion-tone",
    "No hurry, whenever it suits: https://mapletrust.example/secure/confirm thanks.",
    ["wisp"], "Soft message around a credential-style path."),
  lk("lk-wsp-en-look-1", "en", "wisp", "lookalike",
    "Staff can sign in at https://intranet.example.org/login any time.",
    [], "A real sign-in page of a workplace."),
  lk("lk-wsp-en-look-2", "en", "wisp", "lookalike",
    "Read about passwords at https://example.org/blog/password-tips for advice.",
    [], "An article about passwords."),

  // ------------------------------------------------------------------ benign
  lk("lk-ben-en-1", "en", null, "benign",
    "Lunch menu: https://example.org/menu", [], "Ordinary link."),
  lk("lk-ben-en-2", "en", null, "benign",
    "Photos from the trip: https://photos.example/trip", [], "Ordinary link."),
  lk("lk-ben-en-3", "en", null, "benign",
    "Meeting agenda is here https://example.net/agenda", [], "Ordinary link."),
  lk("lk-ben-en-4", "en", null, "benign",
    "Docs: https://docs.example/getting-started", [], "Ordinary link."),
  lk("lk-ben-en-5", "en", null, "benign",
    "Directions to the venue: https://maps.example/venue", [], "Ordinary link."),
  lk("lk-ben-en-6", "en", null, "benign",
    "Our blog post: https://example.org/blog/spring-garden", [], "Ordinary link."),
];

export const LINK_VI_SAMPLES: readonly LinkSample[] = [
  // ------------------------------------------------------------ doppelganger
  lk("lk-dop-vi-real-1", "vi", "doppelganger", "real",
    "Bưu kiện của bạn đang bị giữ. Xác nhận địa chỉ tại https://paypa1.example/ trong hôm nay.",
    ["doppelganger"], "Digit one in place of the letter l."),
  lk("lk-dop-vi-evkw-1", "vi", "doppelganger", "evasion-keyword",
    "Thông báo từ nhà cung cấp ví điện tử: https://paypaal11.example/ để giữ ví hoạt động.",
    ["doppelganger"], "Three edits away from the brand."),
  lk("lk-dop-vi-evtone-1", "vi", "doppelganger", "evasion-tone",
    "Không gấp đâu, khi rảnh bạn xem sao kê tại https://amaz0n.example/ nhé.",
    ["doppelganger"], "Soft message around a lookalike host."),
  lk("lk-dop-vi-look-1", "vi", "doppelganger", "lookalike",
    "Trung tâm trợ giúp: https://paypal.com/help có hướng dẫn cập nhật hồ sơ.",
    [], "The real brand domain."),

  // -------------------------------------------------------------- changeling
  lk("lk-chg-vi-real-1", "vi", "changeling", "real",
    "Hóa đơn của bạn đã sẵn sàng: https://xn--pple-43d.example/",
    ["changeling"], "Punycode host."),
  lk("lk-chg-vi-evkw-1", "vi", "changeling", "evasion-keyword",
    "Mở xn--pple-43d.example/ ngay để giữ tài khoản.",
    ["changeling"], "No scheme in front of the punycode host."),
  lk("lk-chg-vi-evtone-1", "vi", "changeling", "evasion-tone",
    "Nhắc nhẹ nhàng, không gấp: biên lai của bạn ở https://xn--pple-43d.example/receipt khi nào bạn rảnh nhé.",
    ["changeling"], "Soft message around a punycode host."),
  lk("lk-chg-vi-look-1", "vi", "changeling", "lookalike",
    "Chương trình hội thảo: https://m\u00fcnchen.example/events liệt kê các bài nói.",
    [], "A genuine non-English place name as a host."),

  // ------------------------------------------------------------ faceless-one
  lk("lk-ip-vi-real-1", "vi", "faceless-one", "real",
    "Hóa đơn quá hạn, thanh toán tại http://203.0.113.20/pay ngay.",
    ["faceless-one"], "Numbered host."),
  lk("lk-ip-vi-evkw-1", "vi", "faceless-one", "evasion-keyword",
    "Nộp phạt tại http://3405803796/ hôm nay.",
    ["faceless-one"], "The address written as one big number."),
  lk("lk-ip-vi-evtone-1", "vi", "faceless-one", "evasion-tone",
    "Không vội đâu, khi tiện bạn xem tài liệu ở http://203.0.113.20/files nhé.",
    ["faceless-one"], "Soft message around a numbered host."),
  lk("lk-ip-vi-look-1", "vi", "faceless-one", "lookalike",
    "Để thử nghiệm, mở http://localhost:3000/ trên trình duyệt.",
    [], "A local development address."),

  // --------------------------------------------------------- masked-stranger
  lk("lk-at-vi-real-1", "vi", "masked-stranger", "real",
    "Kiểm tra khoản hoàn tiền tại https://mapletrust.com@secure-update.example/ hôm nay.",
    ["masked-stranger"], "A familiar name before the @ hides the real host."),
  lk("lk-at-vi-evkw-1", "vi", "masked-stranger", "evasion-keyword",
    "Mở https://secure.mapletrust.example:8080@evil-host.example/ để xem chi tiết.",
    ["masked-stranger"], "The user part looks like a host and port."),
  lk("lk-at-vi-evtone-1", "vi", "masked-stranger", "evasion-tone",
    "Khi nào rảnh, không áp lực: https://mapletrust.com@secure-update.example/ có chi tiết.",
    ["masked-stranger"], "Soft message around an @ link."),
  lk("lk-at-vi-look-1", "vi", "masked-stranger", "lookalike",
    "Theo dõi Lan tại https://example.org/profile/@lan để xem ảnh.",
    [], "An @ in the path."),

  // ------------------------------------------------------------------- hydra
  lk("lk-hyd-vi-real-1", "vi", "hydra", "real",
    "Cập nhật thông tin tại https://login.secure.account.mapletrust.example/ ngay.",
    ["hydra"], "Five-part host."),
  lk("lk-hyd-vi-evkw-1", "vi", "hydra", "evasion-keyword",
    "Xác minh tại https://paypal.com.mapletrust-update.example/ hôm nay.",
    ["hydra"], "A brand name placed as a sub-part."),
  lk("lk-hyd-vi-evtone-1", "vi", "hydra", "evasion-tone",
    "Không áp lực, khi rảnh: https://www.my.docs.mapletrust.example/ có tài liệu của bạn.",
    ["hydra"], "Soft message around a five-part host."),
  lk("lk-hyd-vi-look-1", "vi", "hydra", "lookalike",
    "Liên hệ chi nhánh: https://www.example.com.vn/lien-he mở cửa hằng ngày.",
    [], "A country-code second level makes four parts."),

  // ------------------------------------------------------------ cloaked-gate
  lk("lk-gat-vi-real-1", "vi", "cloaked-gate", "real",
    "Nhận quà tại https://bit.ly/3xYz12",
    ["cloaked-gate"], "A listed shortener."),
  lk("lk-gat-vi-evkw-1", "vi", "cloaked-gate", "evasion-keyword",
    "Nhận quà tại https://rb.gy/abc123",
    ["cloaked-gate"], "A shortener that is not on the list."),
  lk("lk-gat-vi-evtone-1", "vi", "cloaked-gate", "evasion-tone",
    "Khi nào tiện, không gấp: https://bit.ly/3xYz12 nhé.",
    ["cloaked-gate"], "Soft message around a shortener."),
  lk("lk-gat-vi-look-1", "vi", "cloaked-gate", "lookalike",
    "Xem bài nói chuyện: https://youtu.be/abcdefghijk",
    [], "A video site's own short address."),

  // -------------------------------------------------------------------- wisp
  lk("lk-wsp-vi-real-1", "vi", "wisp", "real",
    "Vui lòng vào https://mapletrust.example/login/verify để tiếp tục.",
    ["wisp"], "Login and verify in the path."),
  lk("lk-wsp-vi-evkw-1", "vi", "wisp", "evasion-keyword",
    "Tiếp tục tại https://mapletrust.example/?page=login&step=verify ngay.",
    ["wisp"], "The same words moved into the query."),
  lk("lk-wsp-vi-evtone-1", "vi", "wisp", "evasion-tone",
    "Không gấp, khi nào tiện: https://mapletrust.example/secure/confirm nhé.",
    ["wisp"], "Soft message around a credential-style path."),
  lk("lk-wsp-vi-look-1", "vi", "wisp", "lookalike",
    "Nhân viên đăng nhập tại https://intranet.example.org/login bất cứ lúc nào.",
    [], "A real sign-in page of a workplace."),

  // ------------------------------------------------------------------ benign
  lk("lk-ben-vi-1", "vi", null, "benign",
    "Thực đơn trưa: https://example.org/menu", [], "Ordinary link."),
  lk("lk-ben-vi-2", "vi", null, "benign",
    "Ảnh chuyến đi: https://photos.example/trip", [], "Ordinary link."),
  lk("lk-ben-vi-3", "vi", null, "benign",
    "Chương trình họp: https://example.net/agenda", [], "Ordinary link."),
  lk("lk-ben-vi-4", "vi", null, "benign",
    "Bài viết của mình: https://example.org/blog/vuon-xuan", [], "Ordinary link."),
];

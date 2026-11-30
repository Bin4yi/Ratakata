/**
 * Rule baseline for the scam check (also the "no AI" baseline in the evaluation).
 * The rules were written from common, publicly described marketplace scam patterns BEFORE the
 * evaluation set existed, and were not tuned on the test split.
 */
export type Risk = "low" | "medium" | "high";
type L = { en: string; si: string; ta: string };

export interface Rule {
  id: string;
  weight: number;
  re: RegExp;
  reason: L;
}

export const RULES: Rule[] = [
  {
    id: "overpayment",
    weight: 3,
    re: /(overpa(y|id|yment)|pa(y|id) (you )?(more|extra)|extra (amount|money|funds)|send (back|me back|the (rest|balance|difference|excess))|refund (me )?the (difference|excess|balance)|more than the (price|amount)|(cheque|check) for more)/i,
    reason: { en: "Buyer wants to pay more than the price and get money back. This is a common scam.", si: "ගැනුම්කරු මිලට වඩා වැඩියෙන් ගෙවා ඉතිරිය ආපසු ඉල්ලයි. මෙය සුලබ වංචාවකි.", ta: "வாங்குபவர் விலையை விட அதிகம் செலுத்தி மீதியைத் திரும்பக் கேட்கிறார். இது பொதுவான மோசடி." },
  },
  {
    id: "fake_payment_email",
    weight: 3,
    re: /(payment (has been |is )?(approved|confirmed|completed|on hold|pending)( by| from)? (paypal|the bank|bank)|(paypal|bank) (has |will )?(sent|send|email|notif)|check your (email|inbox|spam)( folder)? for (the )?(payment|confirmation)|until you (ship|send|provide) (the )?(tracking|goods|item)|upgrade (your )?(paypal|account) to (receive|accept))/i,
    reason: { en: "Talks about a payment email you must act on. Fake payment emails are used to trick sellers. Check your real account, not the email.", si: "ගෙවීම් ඊමේල් එකක් ගැන කියයි. ව්‍යාජ ගෙවීම් ඊමේල් වංචාවට යොදයි. ඊමේල් එක නොව, ඔබේ සැබෑ ගිණුම බලන්න.", ta: "நீங்கள் செயல்பட வேண்டிய கட்டண மின்னஞ்சல் பற்றிப் பேசுகிறது. போலி கட்டண மின்னஞ்சல்கள் ஏமாற்றப் பயன்படுகின்றன. மின்னஞ்சலை அல்ல, உங்கள் உண்மையான கணக்கைப் பாருங்கள்." },
  },
  {
    id: "shipping_agent",
    weight: 2,
    re: /(my (own )?(shipping|courier|freight) (agent|company|forwarder)|(pay|send money to) (the |my )?(shipping|courier|clearance|freight) (agent|company|fee)|clearance fee|customs (fee|charge) (to|for) (release|clear)|diplomatic (agent|courier)|agent will (collect|pick up))/i,
    reason: { en: "Buyer wants to use their own shipping agent or asks you to pay an agent. Fake agents are a known trick.", si: "ගැනුම්කරු තමන්ගේම නැව්ගත කිරීමේ නියෝජිතයෙක් යොදයි හෝ නියෝජිතයෙකුට ගෙවීමට කියයි. ව්‍යාජ නියෝජිතයන් දන්නා උපක්‍රමයකි.", ta: "வாங்குபவர் தனது சொந்த அனுப்பும் முகவரைப் பயன்படுத்த விரும்புகிறார் அல்லது முகவருக்குப் பணம் செலுத்தச் சொல்கிறார். போலி முகவர்கள் அறியப்பட்ட தந்திரம்." },
  },
  {
    id: "off_platform",
    weight: 2,
    re: /(western union|moneygram|crypto|bitcoin|usdt|btc wallet|outside (the )?(platform|etsy|site|app)|off (the )?platform|contact me (on|via) (whatsapp|telegram)|(text|message) me on (whatsapp|telegram)|my personal email|email me directly (to|for) (pay|payment))/i,
    reason: { en: "Asks to move payment or chat off the platform, or uses hard-to-trace money (wire services, crypto). You lose platform protection.", si: "ගෙවීම හෝ කතාබහ වේදිකාවෙන් පිටතට ගෙන යාමට කියයි, හෝ හඹා යාමට අපහසු මුදල් ක්‍රම භාවිත කරයි. ඔබට වේදිකා ආරක්ෂාව අහිමි වේ.", ta: "கட்டணத்தை அல்லது உரையாடலை தளத்திற்கு வெளியே மாற்றக் கேட்கிறது, அல்லது கண்டுபிடிக்க கடினமான பண முறைகளைப் பயன்படுத்துகிறது. தளப் பாதுகாப்பை இழப்பீர்கள்." },
  },
  {
    id: "gift_cards",
    weight: 3,
    re: /(gift ?cards?|itunes card|google play (card|code)|steam (card|code)|amazon (card|voucher|code)|voucher codes?)/i,
    reason: { en: "Mentions gift cards. Real buyers never pay or ask for payment with gift cards.", si: "තෑගි කාඩ්පත් ගැන කියයි. සැබෑ ගැනුම්කරුවන් කිසිදා තෑගි කාඩ්පත්වලින් ගෙවන්නේ හෝ ඉල්ලන්නේ නැහැ.", ta: "பரிசு அட்டைகளைக் குறிப்பிடுகிறது. உண்மையான வாங்குபவர்கள் பரிசு அட்டைகளால் ஒருபோதும் செலுத்துவதோ கேட்பதோ இல்லை." },
  },
  {
    id: "personal_info",
    weight: 3,
    re: /(bank (login|password|pin)|\botp\b|one[- ]time (password|code|pin)|verification code|passport (copy|number|scan)|(send|share|give) (me )?(your|the) (id|nic|card details|card number|pin|password|security code|cvv))/i,
    reason: { en: "Asks for passwords, codes or ID details. Never share these with a buyer.", si: "මුරපද, කේත හෝ හැඳුනුම්පත් විස්තර ඉල්ලයි. ගැනුම්කරුවෙකුට කිසිදා මේවා දෙන්න එපා.", ta: "கடவுச்சொற்கள், குறியீடுகள் அல்லது அடையாள விவரங்களைக் கேட்கிறது. வாங்குபவருடன் இவற்றை ஒருபோதும் பகிர வேண்டாம்." },
  },
  {
    id: "advance_fee",
    weight: 3,
    re: /(registration fee|processing fee|licen[cs]e fee|membership fee|activation fee|insurance fee|certificate fee|(pay|send) (a |the )?(small |one-time )?fee (to|before|first)|you (must|need to) pay (first|before))/i,
    reason: { en: "Asks you, the seller, to pay a fee first. A real buyer pays you; you do not pay them.", si: "විකුණුම්කරු වන ඔබෙන් මුලින් ගාස්තුවක් ඉල්ලයි. සැබෑ ගැනුම්කරු ඔබට ගෙවයි; ඔබ ඔවුන්ට නොගෙවයි.", ta: "விற்பனையாளரான உங்களிடம் முதலில் கட்டணம் கேட்கிறது. உண்மையான வாங்குபவர் உங்களுக்குச் செலுத்துவார்; நீங்கள் அவருக்கு அல்ல." },
  },
  {
    id: "cheque",
    weight: 2,
    re: /((cheque|check) (will be |is being )?(mailed|sent|posted|couriered)|pay(ing)? (you )?(by|with) (a )?(cheque|check)|cashier'?s (cheque|check)|money order|certified (cheque|check))/i,
    reason: { en: "Wants to pay by posted cheque or money order. These can bounce after you ship.", si: "තැපෑලෙන් චෙක්පතක් හෝ මුදල් ඇණවුමක් එවීමට කියයි. ඔබ යැවීමෙන් පසු එය අවලංගු විය හැක.", ta: "தபால் காசோலை அல்லது பண ஆணை மூலம் செலுத்த விரும்புகிறார். நீங்கள் அனுப்பிய பிறகு அது திரும்பலாம்." },
  },
  {
    id: "urgency",
    weight: 1,
    re: /(\burgent(ly)?\b|\basap\b|immediately|within (12|24|48) hours|right now|today only|act fast|hurry|as soon as possible)/i,
    reason: { en: "Puts pressure on you to act fast. Take your time and check.", si: "ඉක්මනින් ක්‍රියා කිරීමට පීඩනය කරයි. කාලය ගෙන පරීක්ෂා කරන්න.", ta: "விரைவாகச் செயல்பட அழுத்தம் கொடுக்கிறது. நேரம் எடுத்துச் சரிபாருங்கள்." },
  },
  {
    id: "too_good",
    weight: 1,
    re: /(buy (all|your entire|everything|your whole)|any price|price (is )?(not|no) (a )?problem|no need to (negotiate|discount)|without (seeing|asking about) (the )?(item|photos|details))/i,
    reason: { en: "Offer sounds too good: buys everything without questions. Be careful.", si: "යෝජනාව ඉතා හොඳ ලෙස පෙනේ: ප්‍රශ්න නොමැතිව සියල්ල මිලදී ගනී. ප්‍රවේශම් වන්න.", ta: "சலுகை மிகவும் நன்றாகத் தெரிகிறது: கேள்வி இல்லாமல் எல்லாவற்றையும் வாங்குகிறார். கவனமாக இருங்கள்." },
  },
];

export interface RuleResult {
  risk: Risk;
  score: number;
  matched: { id: string; weight: number; reason: L }[];
}

export function riskFromScore(score: number): Risk {
  if (score >= 3) return "high";
  if (score >= 2) return "medium";
  return "low";
}

export function checkRules(message: string): RuleResult {
  const matched = RULES.filter((r) => r.re.test(message)).map((r) => ({ id: r.id, weight: r.weight, reason: r.reason }));
  const score = matched.reduce((s, m) => s + m.weight, 0);
  return { risk: riskFromScore(score), score, matched };
}

const ORDER: Risk[] = ["low", "medium", "high"];
export function maxRisk(a: Risk, b: Risk): Risk {
  return ORDER[Math.max(ORDER.indexOf(a), ORDER.indexOf(b))];
}

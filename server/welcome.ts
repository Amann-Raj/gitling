import portraits from "./portraits.json";

const companions = {
  Pip: {
    quote: "I’ll keep an eye out for your first commit.",
    accent: "#bc4b12",
    paper: "#fff0dd",
  },
  Byte: {
    quote: "I’ve saved you a spot. I may also have sat on your keyboard.",
    accent: "#6341ae",
    paper: "#f0ebff",
  },
  Mochi: {
    quote: "I’ll be napping in the bamboo until your first pull request.",
    accent: "#167154",
    paper: "#e4f6ec",
  },
};
export type Companion = keyof typeof companions;
export function isCompanion(value: unknown): value is Companion {
  return typeof value === "string" && Object.hasOwn(companions, value);
}

export function welcomeEmail(pet: Companion) {
  const { quote, accent, paper } = companions[pet];
  const subject = "You’re on the Gitling waitlist! " + pet + " says hi";
  const message =
    "Your spot is saved. We’ll email you when Gitling is ready for you to try on GitHub. You don’t need to do anything else.";
  const footer =
    "You received this email because this address was used to join the Gitling waitlist. If that wasn’t you, you can ignore this message.";
  const text = `You’re on the Gitling waitlist!\n\n“${quote}” — ${pet}\n\n${message}\n\n${footer}`;
  // Only fixed companion strings are interpolated into HTML.
  const html = `<!doctype html><html lang="en"><body style="margin:0;padding:24px 12px;background:#faf7ef;color:#231f1b;font-family:Arial,sans-serif">
    <div style="display:none;max-height:0;overflow:hidden">Your spot is saved. Here’s a note from ${pet}.</div>
    <table role="presentation" cellspacing="0" cellpadding="0" align="center" width="100%" style="max-width:504px;background:#fffefa;border:1px solid #e5ddcc;border-radius:20px">
    <tr><td style="padding:25px 28px 20px;font-size:24px;letter-spacing:-1px;font-weight:bold">Gitling<span style="color:${accent}">.</span></td></tr>
    <tr><td style="padding:0 28px"><img width="448" src="cid:gitling-scene" alt="${pet}, your Gitling companion" style="display:block;width:100%;height:auto;border-radius:12px"></td></tr>
    <tr><td style="padding:26px 28px 30px">
    <div style="color:${accent};font:bold 12px monospace;letter-spacing:1.5px">EARLY ACCESS</div>
    <h1 style="font-size:32px;letter-spacing:-1.3px;line-height:1.14;margin:10px 0 14px">You’re on the waitlist!</h1>
    <p style="margin:0 0 20px;color:#504943;font-size:16px;line-height:1.55">${message}</p>
    <div style="padding:16px 18px;background:${paper};border-radius:12px;color:${accent};font-size:15px;line-height:1.5">“${quote}”<br><strong>— ${pet}</strong></div>
    <p style="margin:24px 0 0;color:#706860;font-size:12px;line-height:1.55">${footer}</p>
    </td></tr></table></body></html>`;
  return {
    subject,
    text,
    html,
    attachments: [
      {
        filename: pet + ".png",
        content: portraits[pet],
        content_id: "gitling-scene",
        content_type: "image/png",
      },
    ],
  };
}

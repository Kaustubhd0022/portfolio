/*
 * Email templates for the "Let's talk" form.
 *   visitorEmail: auto-reply to the person who filled the form (a "ticket" for their idea)
 *   ownerEmail:   lead notification to Kaustubh
 * Table layout + inline styles so it renders in Gmail / Outlook / Apple Mail.
 * No imports, so a plain `node` script can render previews of it.
 */

export type Lead = { email: string; message: string; date?: Date }
export type Mail = { subject: string; html: string; text: string }

const SITE = 'https://kdeshmukh.work'
const LINKEDIN = 'https://linkedin.com/in/kaustubhd0022'

const INK = '#0d0f0e'
const PAPER = '#fbf6f1'
const ACCENT = '#f0d6c6'
const MUTED = '#6b6560'
const FONT = "'Inter Tight','Helvetica Neue',Helvetica,Arial,sans-serif"
const DISPLAY = "Anton,Impact,'Arial Narrow Bold',sans-serif"

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const ist = (d: Date) =>
  d.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'medium', timeStyle: 'short' }) + ' IST'

/** short, readable ticket id from the timestamp, e.g. KD-7Q4M2 */
const ticketId = (d: Date) => 'KD-' + d.getTime().toString(36).slice(-5).toUpperCase()

const shell = (preheader: string, inner: string) => `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><title></title></head>
<body style="margin:0;padding:0;background:${PAPER};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${PAPER};">
<tr><td align="center" style="padding:32px 14px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;font-family:${FONT};color:${INK};">
${inner}
</table></td></tr></table></body></html>`

/* ───────────────────────── to the visitor ───────────────────────── */

export function visitorEmail({ email, date = new Date() }: Lead): Mail {
  const id = ticketId(date)
  const subject = `🎟️ Ticket ${id}: your idea is in the build queue`
  const step = (n: string, title: string, body: string) => `
<tr><td style="padding:0 0 14px 0;">
  <table role="presentation" cellpadding="0" cellspacing="0"><tr>
    <td valign="top" style="width:34px;font-family:${DISPLAY};font-size:22px;line-height:24px;color:${INK};">${n}</td>
    <td valign="top" style="font-size:15px;line-height:22px;"><b>${title}</b><br><span style="color:${MUTED};">${body}</span></td>
  </tr></table>
</td></tr>`

  const html = shell(
    'Kaustubh got your message and will reply within 24 hours.',
    `
<tr><td style="padding:0 4px 18px 4px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">kdeshmukh.work · let’s talk</td></tr>

<!-- the ticket -->
<tr><td style="background:${INK};border-radius:18px;padding:0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    <tr><td style="padding:28px 28px 8px 28px;color:#fff;">
      <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:${ACCENT};">boarding pass · idea → product</div>
      <div style="font-family:${DISPLAY};font-size:44px;line-height:48px;letter-spacing:.5px;margin-top:10px;color:#fff;">YOU’RE ON<br>MY DESK.</div>
    </td></tr>
    <tr><td style="padding:14px 28px 26px 28px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="color:#fff;font-size:12px;">
        <tr>
          <td style="color:${ACCENT};letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">ticket</td>
          <td style="color:${ACCENT};letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">status</td>
          <td style="color:${ACCENT};letter-spacing:1.5px;text-transform:uppercase;padding-bottom:4px;">reply eta</td>
        </tr>
        <tr style="font-size:16px;font-weight:700;">
          <td>${id}</td><td>Received ✓</td><td>&lt; 24 hrs</td>
        </tr>
      </table>
    </td></tr>
    <tr><td style="border-top:2px dashed rgba(240,214,198,.45);padding:14px 28px;font-size:12px;color:rgba(255,255,255,.6);">
      Passenger: ${esc(email)} · Issued ${esc(ist(date))}
    </td></tr>
  </table>
</td></tr>

<tr><td style="padding:30px 6px 6px 6px;font-size:16px;line-height:25px;">
  Hey there,<br><br>
  Thanks for reaching out. Your message just landed in my inbox, and I read every one myself. No bots on this side, just a product manager who gets a little too excited about new ideas.
</td></tr>

<tr><td style="padding:22px 6px 8px 6px;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;color:${MUTED};">what happens next</td></tr>
<tr><td style="padding:4px 6px 0 6px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
    ${step('01', 'I read it properly', 'Not skimmed. The problem, the users, the constraints.')}
    ${step('02', 'You hear back within 24 hours', 'With questions, first thoughts, or a time to talk.')}
    ${step('03', 'We find the smallest version worth building', 'Then ship it, measure it, and make it better.')}
  </table>
</td></tr>

<tr><td style="padding:16px 6px 6px 6px;font-size:16px;line-height:25px;">
  Talk soon,<br>
  <span style="font-family:'Caveat Brush','Bradley Hand','Comic Sans MS',cursive;font-size:30px;line-height:40px;">Kaustubh</span><br>
  <span style="font-size:13px;color:${MUTED};">AI Product Manager · 0→1 builder · Mumbai</span>
</td></tr>

<tr><td style="padding:28px 6px 0 6px;border-top:1px solid #e6ddd5;font-size:12px;line-height:19px;color:${MUTED};">
  Got something to add? Just reply to this email. It comes straight to me.<br>
  <a href="${LINKEDIN}" style="color:${MUTED};">LinkedIn</a> · <a href="${SITE}" style="color:${MUTED};">kdeshmukh.work</a><br>
  You’re getting this because someone used this address on the contact form at kdeshmukh.work. If that wasn’t you, you can ignore it.
</td></tr>`,
  )

  const text = `YOU'RE ON MY DESK.
Ticket ${id} · Status: Received · Reply ETA: < 24 hrs

Hey there,

Thanks for reaching out. Your message just landed in my inbox, and I read every one myself.

What happens next:
01  I read it properly: the problem, the users, the constraints.
02  You hear back within 24 hours, with questions, first thoughts, or a time to talk.
03  We find the smallest version worth building. Then ship it, measure it, make it better.

Talk soon,
Kaustubh
AI Product Manager · 0→1 builder · Mumbai

Got something to add? Just reply to this email.
You're getting this because someone used this address on the contact form at kdeshmukh.work. If that wasn't you, ignore it.`

  return { subject, html, text }
}

/* ───────────────────────── to Kaustubh ───────────────────────── */

export function ownerEmail({ email, message, date = new Date() }: Lead): Mail {
  const id = ticketId(date)
  const msg = message || '(no message, just their email)'
  const firstLine = msg.replace(/\s+/g, ' ').trim()
  const teaser = firstLine.length > 48 ? firstLine.slice(0, 47).trimEnd() + '…' : firstLine
  const subject = `New lead · ${email} · “${teaser}”`
  const replyHref = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent('Re: your message on kdeshmukh.work')}`
  const row = (k: string, v: string) => `<tr>
  <td style="padding:6px 0;width:92px;font-size:11px;letter-spacing:1.5px;text-transform:uppercase;color:${MUTED};">${k}</td>
  <td style="padding:6px 0;font-size:15px;">${v}</td></tr>`

  const html = shell(
    `${email}: ${teaser}`,
    `
<tr><td style="padding:0 4px 14px 4px;font-size:12px;letter-spacing:2px;text-transform:uppercase;color:${MUTED};">portfolio inbox · ${id}</td></tr>
<tr><td style="background:#fff;border:1px solid #e6ddd5;border-radius:16px;padding:26px 26px 24px 26px;">
  <div style="font-family:${DISPLAY};font-size:30px;line-height:34px;">NEW LEAD 🔔</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:16px;">
    ${row('from', `<a href="mailto:${esc(email)}" style="color:${INK};font-weight:700;">${esc(email)}</a>`)}
    ${row('sent', esc(ist(date)))}
    ${row('via', 'Let’s talk form · kdeshmukh.work')}
  </table>
  <div style="margin-top:18px;padding:16px 18px;background:${PAPER};border-left:4px solid ${ACCENT};border-radius:8px;font-size:15px;line-height:23px;white-space:pre-wrap;">${esc(msg)}</div>
  <table role="presentation" cellpadding="0" cellspacing="0" style="margin-top:20px;"><tr>
    <td style="background:${INK};border-radius:999px;"><a href="${replyHref}" style="display:inline-block;padding:12px 22px;font-size:14px;font-weight:700;color:#fff;text-decoration:none;">Reply to ${esc(email)} →</a></td>
  </tr></table>
</td></tr>
<tr><td style="padding:16px 6px 0 6px;font-size:12px;line-height:19px;color:${MUTED};">
  Hitting reply also works: it goes to them. They’ve been sent ticket ${id} with a “reply within 24 hours” promise.
</td></tr>`,
  )

  const text = `NEW LEAD (${id})
From: ${email}
Sent: ${ist(date)}
Via:  Let's talk form · kdeshmukh.work

${msg}

Reply to this email to answer them directly. They've been promised a reply within 24 hours.`

  return { subject, html, text }
}

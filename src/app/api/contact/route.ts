import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'

/*
 * "Let's talk" form → email to Kaustubh (via Resend's REST API) + Supabase backup.
 *
 * Env:
 *   RESEND_API_KEY  required to send email (https://resend.com/api-keys)
 *   CONTACT_TO      inbox that receives messages   (default connect@kdeshmukh.work)
 *   CONTACT_FROM    verified sender                 (default Resend's test sender, which
 *                   only delivers to the Resend account's own email until the
 *                   kdeshmukh.work domain is verified in Resend)
 */
const TO = process.env.CONTACT_TO || 'connect@kdeshmukh.work'
const FROM = process.env.CONTACT_FROM || 'Portfolio <onboarding@resend.dev>'
const FALLBACK = `Couldn’t send right now. Please email ${TO} directly.`

const esc = (s: string) =>
  s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

async function sendMail(email: string, message: string) {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn('[contact] RESEND_API_KEY is not set; email not sent')
    return false
  }
  const when = new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [TO],
      reply_to: email,
      subject: `Portfolio: new message from ${email}`,
      text: `From: ${email}\nSent: ${when} IST\n\n${message || '(no message)'}\n\nReply to this email to answer them directly.`,
      html: `<p><b>From:</b> <a href="mailto:${esc(email)}">${esc(email)}</a><br><b>Sent:</b> ${esc(when)} IST</p>
<p style="white-space:pre-wrap">${esc(message || '(no message)')}</p>
<p style="color:#888">Reply to this email to answer them directly.</p>`,
    }),
  })
  if (!r.ok) console.error('[contact] Resend error', r.status, await r.text().catch(() => ''))
  return r.ok
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const email = typeof body.email === 'string' ? body.email.trim() : ''
    const message = typeof body.message === 'string' ? body.message.trim().slice(0, 5000) : ''

    // bots fill the hidden "website" field; pretend success and drop it
    if (body.website) return NextResponse.json({ success: true, message: 'Thanks!' })

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return NextResponse.json({ error: 'Please provide a valid email address.' }, { status: 400 })
    }

    let saved = false
    try {
      if (supabase) {
        const { error } = await supabase
          .from('contacts')
          .insert([{ email, message: message || 'Portfolio Inbound Lead', created_at: new Date().toISOString() }])
        saved = !error
      }
    } catch (dbErr) {
      console.warn('[contact] Supabase backup failed:', dbErr)
    }

    const sent = await sendMail(email, message).catch(err => {
      console.error('[contact] send failed:', err)
      return false
    })

    if (!sent && !saved) return NextResponse.json({ error: FALLBACK }, { status: 502 })

    return NextResponse.json({
      success: true,
      message: 'Thanks for reaching out! Kaustubh will get back to you within 24 hours.',
    })
  } catch (error) {
    console.error('[contact] API error:', error)
    return NextResponse.json({ error: FALLBACK }, { status: 500 })
  }
}

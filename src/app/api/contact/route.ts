import { NextResponse } from 'next/server'
import { supabase } from '@/lib/supabase'
import { ownerEmail, visitorEmail, type Mail } from '@/lib/contactEmails'

/*
 * "Let's talk" form → lead email to Kaustubh + ticket auto-reply to the visitor
 * (via Resend's REST API), with Supabase as a backup. Templates: src/lib/contactEmails.ts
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
/* visitors see the auto-reply from Kaustubh by name; the address stays the verified sender */
const FROM_ADDR = (FROM.match(/<([^>]+)>/) || [, FROM])[1].trim()
const FROM_KD = `${process.env.CONTACT_NAME || 'Kaustubh Deshmukh'} <${FROM_ADDR}>`
const FALLBACK = `Couldn’t send right now. Please email ${TO} directly.`

async function send(mail: Mail, to: string, replyTo: string, from = FROM) {
  const key = process.env.RESEND_API_KEY
  if (!key) {
    console.warn('[contact] RESEND_API_KEY is not set; email not sent')
    return false
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ from, to: [to], reply_to: replyTo, ...mail }),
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

    const lead = { email, message, date: new Date() }
    const sent = await send(ownerEmail(lead), TO, email).catch(err => {
      console.error('[contact] lead email failed:', err)
      return false
    })
    // the auto-reply is a courtesy: only send it once the lead itself got through
    if (sent) {
      await send(visitorEmail(lead), email, TO, FROM_KD).catch(err => console.error('[contact] auto-reply failed:', err))
    }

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

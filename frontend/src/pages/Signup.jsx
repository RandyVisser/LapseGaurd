import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { track, getAttribution } from '../analytics'
import { readError, networkErrorMessage } from '../apiError'
import usePageTitle from '../usePageTitle'
import useHeadTags from '../useHeadTags'

const API = import.meta.env.VITE_API_URL || '/api'

const DISPLAY = '"Bricolage Grotesque", sans-serif'
const BODY = '"Hanken Grotesk", ui-sans-serif, system-ui, sans-serif'
const MONO = '"JetBrains Mono", monospace'
const BRAND_GRAD = 'linear-gradient(150deg,#001842 0%,#06245C 62%,#014AC5 150%)'
// faint 32px grid "squares" over the brand panel, faded with a radial mask
const SQUARES = {
  position: 'absolute', inset: 0, pointerEvents: 'none',
  backgroundImage: 'linear-gradient(rgba(255,255,255,.06) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.06) 1px,transparent 1px)',
  backgroundSize: '32px 32px',
  WebkitMaskImage: 'radial-gradient(90% 90% at 80% 25%,#000,transparent 72%)',
  maskImage: 'radial-gradient(90% 90% at 80% 25%,#000,transparent 72%)',
}
const INPUT = 'w-full rounded-lg border border-slate-300 px-3.5 py-2.5 text-base sm:text-sm text-[#0B1B33] placeholder-slate-400 focus:outline-none focus:border-[#014AC5] focus:ring-1 focus:ring-[#014AC5]'
const LABEL = 'block text-sm font-medium text-[#0B1B33] mb-1.5'

export default function Signup() {
  const [form, setForm] = useState({
    association_name: '', address: '', unit_count: '', has_owner_emails: '',
    admin_name: '', email: '',
    ho6_coverage_a_min: 50000, ho6_coverage_e_min: 300000, ho6_wind_required: true, ho6_additional_interest_required: false,
    ho6_policy_in_force_required: true, ho6_named_insured_match_required: true, ho6_property_address_match_required: true,
    certify_authorized: false,
    agree_tos: false,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const startedRef = useRef(false)
  usePageTitle('Set up your association')
  useHeadTags({ description: 'Request a free condo.insure setup for your condo association. We build your unit list from public property records and email your dashboard invite within one business day. 90 days free, no credit card.' })

  // Funnel beacon fires on the first touch of the form, not on page load —
  // a page view is not a started signup (matches SignupFirm).
  function markStarted() {
    if (!startedRef.current) {
      startedRef.current = true
      track('signup_started')
    }
  }

  function set(key) {
    return e => setForm(f => ({ ...f, [key]: e.target.value }))
  }

  function renderField({ label, key, placeholder, type, hint, autoComplete, inputMode }) {
    return (
      <div key={key}>
        <label className={LABEL} htmlFor={`su-${key}`}>{label}</label>
        <input
          id={`su-${key}`}
          type={type || 'text'}
          autoComplete={autoComplete}
          inputMode={inputMode}
          required
          value={form[key]}
          onChange={set(key)}
          placeholder={placeholder}
          className={INPUT}
        />
        {hint && <p className="text-xs text-[#54627A] mt-1">{hint}</p>}
      </div>
    )
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch(`${API}/onboard/association`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          ho6_coverage_a_min: form.ho6_coverage_a_min ? Number(form.ho6_coverage_a_min) : null,
          ho6_coverage_e_min: form.ho6_coverage_e_min ? Number(form.ho6_coverage_e_min) : null,
          unit_count: form.unit_count ? Number(form.unit_count) : null,
          has_owner_emails: form.has_owner_emails === 'yes' ? true : form.has_owner_emails === 'no' ? false : null,
          attribution: getAttribution(),
        }),
      })
      if (!res.ok) {
        throw new Error(await readError(res, 'Signup failed — please try again.'))
      }
      setSuccess(true)
      track('signup_completed')
    } catch (err) {
      setError(networkErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center px-4 text-[#0B1B33]" style={{ fontFamily: BODY }}>
        <div className="w-full max-w-md text-center">
          <img src="/assets/logo-full.svg" alt="condo.insure" className="h-[59px] mx-auto mb-8" />
          <div className="text-4xl mb-4">📬</div>
          <h1 className="text-2xl font-bold text-[#001842] mb-2" style={{ fontFamily: DISPLAY, letterSpacing: '-.02em' }}>
            Request received — we&rsquo;re setting up your association
          </h1>
          <p className="text-[#54627A] mb-4">
            A person on our team is building out {form.association_name || 'your association'} from public
            property records. We&rsquo;ll email your admin invite to{' '}
            <strong className="text-[#0B1B33]">{form.email}</strong> within one business day.
          </p>
          <p className="text-sm text-[#54627A] mb-6">
            Questions in the meantime? Email{' '}
            <a href="mailto:support@condo.insure" className="text-[#014AC5] hover:underline">support@condo.insure</a>.
          </p>
          <Link to="/" className="text-[#014AC5] hover:underline text-sm">&larr; Back to home</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex bg-white text-[#0B1B33]" style={{ fontFamily: BODY }}>
      {/* form side */}
      <div className="flex-1 flex flex-col px-6 py-10 sm:px-12">
        <div className="w-full max-w-xl mx-auto">
          <Link to="/" className="text-sm text-[#54627A] hover:text-[#001842] mb-7 inline-block">&larr; Back</Link>
          <img src="/assets/logo-full.svg" alt="condo.insure" className="h-[59px] mb-6" />
          <h1 className="text-3xl mb-1.5 text-[#001842]" style={{ fontFamily: DISPLAY, fontWeight: 800, letterSpacing: '-.02em' }}>
            Set up your association
          </h1>
          <p className="text-sm text-[#54627A] mb-6">
            Tell us about your association. We build your unit and owner list from public property records,
            then email you an invite to your dashboard within one business day. 90 days free, no credit card.
          </p>

          <Link to="/signup/firm"
            className="group flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 hover:border-[#014AC5] hover:bg-blue-50 px-4 py-3 mb-6 transition-colors">
            <span className="text-sm text-[#54627A]">
              <span className="font-semibold text-[#0B1B33]">Property management firm?</span>{' '}
              Set up a firm account for your whole portfolio
            </span>
            <span className="text-[#014AC5] text-sm font-semibold flex-shrink-0 group-hover:translate-x-0.5 transition-transform">&rarr;</span>
          </Link>

          <form onSubmit={handleSubmit} onFocusCapture={markStarted} className="space-y-4">
            {[
              { label: 'Association name', key: 'association_name', placeholder: 'Sunset Villas Condo Association', autoComplete: 'organization' },
              { label: 'Association address', key: 'address', placeholder: '123 Palm Ave, Miami, FL 33101', autoComplete: 'street-address' },
            ].map(renderField)}

            <div>
              <label className={LABEL} htmlFor="su-unit_count">Number of units</label>
              <input
                id="su-unit_count"
                type="number"
                inputMode="numeric"
                min="1"
                required
                value={form.unit_count}
                onChange={set('unit_count')}
                placeholder="e.g. 48"
                className={INPUT}
              />
            </div>

            <fieldset>
              <legend className={LABEL}>Do you already have email addresses for your owners?</legend>
              <div className="flex gap-3 mt-1">
                {['Yes', 'No'].map(opt => {
                  const val = opt.toLowerCase()
                  const active = form.has_owner_emails === val
                  return (
                    <label key={val}
                      className={`flex-1 flex items-center justify-center gap-2 border rounded-lg px-3 py-2.5 text-sm cursor-pointer transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#014AC5] ${
                        active ? 'border-[#014AC5] bg-blue-50 text-[#014AC5] font-medium' : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}>
                      <input
                        type="radio"
                        name="has_owner_emails"
                        value={val}
                        checked={active}
                        onChange={() => setForm(f => ({ ...f, has_owner_emails: val }))}
                        required
                        className="sr-only"
                      />
                      {opt}
                    </label>
                  )
                })}
              </div>
            </fieldset>

            {[
              { label: 'Your name', key: 'admin_name', placeholder: 'Jane Smith', autoComplete: 'name' },
              { label: 'Your email', key: 'email', placeholder: 'jane@example.com', type: 'email', autoComplete: 'email', inputMode: 'email', hint: 'Your dashboard invite goes here.' },
            ].map(renderField)}

            <div className="pt-4 border-t border-slate-200">
              <p className="text-sm text-slate-600">
                We&rsquo;ll pre-configure your association using standard Florida condo insurance requirements.
                You can review and customize them at any time.
              </p>
            </div>

            <label className="flex items-start gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                required
                checked={form.certify_authorized}
                onChange={e => setForm(f => ({ ...f, certify_authorized: e.target.checked }))}
                className="mt-0.5 rounded border-slate-300 text-[#014AC5] focus:ring-[#014AC5] flex-shrink-0"
              />
              <span>I certify that I&rsquo;m authorized to enroll this association in condo.insure.</span>
            </label>


            <label className="flex items-start gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                required
                checked={form.agree_tos}
                onChange={e => setForm(f => ({ ...f, agree_tos: e.target.checked }))}
                className="mt-0.5 rounded border-slate-300 text-[#014AC5] focus:ring-[#014AC5] flex-shrink-0"
              />
              <span>I have read and agree to the <Link to="/terms" target="_blank" rel="noopener noreferrer" className="text-[#014AC5] hover:underline">Terms of Service</Link>.</span>
            </label>

            {error && <p className="text-sm text-red-600" role="alert">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full rounded-lg bg-[#001842] hover:bg-[#0A2A63] text-white font-semibold py-2.5 text-sm transition-colors disabled:opacity-60">
              {loading ? 'Sending your request…' : 'Request my free setup'}
            </button>

            <p className="text-center text-xs text-slate-500">
              No credit card required. We&rsquo;ll email your dashboard invite within one business day.
            </p>
          </form>

          <p className="text-center text-sm text-[#54627A] mt-6">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#014AC5] hover:underline">Sign in</Link>
          </p>
        </div>
      </div>

      {/* brand side */}
      <aside
        className="hidden lg:flex lg:w-[40%] flex-col justify-center px-14 text-white lg:sticky lg:top-0 lg:h-screen relative overflow-hidden"
        style={{ background: BRAND_GRAD }}
      >
        <div aria-hidden="true" style={SQUARES} />
        <div className="relative max-w-md">
          <span className="text-xs uppercase tracking-[.14em] text-[#6FE3B6]" style={{ fontFamily: MONO }}>
            How setup works
          </span>
          <h2 className="mt-4 text-[34px] leading-[1.1] text-white" style={{ fontFamily: DISPLAY, fontWeight: 800, letterSpacing: '-.02em' }}>
            From a spreadsheet of unknowns to a dashboard that stays green.
          </h2>
          <ul className="mt-7 space-y-4 text-[15px] text-[#CBD8EC]">
            <li className="flex gap-3"><span className="text-[#6FE3B6] font-extrabold">1</span><span>Tell us about your association — about a minute</span></li>
            <li className="flex gap-3"><span className="text-[#6FE3B6] font-extrabold">2</span><span>We build your owner list from public records and email your invite within one business day</span></li>
            <li className="flex gap-3"><span className="text-[#6FE3B6] font-extrabold">3</span><span>Invite owners; they email or upload their declaration page</span></li>
            <li className="flex gap-3"><span className="text-[#6FE3B6] font-extrabold">4</span><span>Watch every unit go compliant, hands-off</span></li>
          </ul>
          <p className="mt-8 pt-5 border-t border-white/15 text-sm text-[#AEC0DC]">
            $0.60/unit/mo · as low as $0.25/unit/mo at scale · $50/mo minimum · cancel anytime
          </p>
        </div>
      </aside>
    </div>
  )
}

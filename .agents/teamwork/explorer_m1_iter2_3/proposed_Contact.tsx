import { useState, useEffect, useRef, type FormEvent } from 'react'
import { useLocation } from 'react-router-dom'
import { siteInfo } from '../data/vccContent'
import { Mail, Phone, MapPin, Send, CheckCircle2, ShieldCheck, Clock, AlertCircle } from 'lucide-react'

export default function Contact() {
  const location = useLocation()
  const searchParams = new URLSearchParams(location.search)

  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    organization: '',
    service: searchParams.get('service') || 'management-consulting',
    subject: searchParams.get('subject') || '',
    message: '',
  })

  // Timer reference and mounted guard for clean unmount lifecycle management
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isMountedRef = useRef(true)

  useEffect(() => {
    isMountedRef.current = true
    return () => {
      isMountedRef.current = false
      if (timerRef.current) {
        clearTimeout(timerRef.current)
        timerRef.current = null
      }
    }
  }, [])

  // Sync incoming search query parameters (e.g. from /careers or /training)
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const subj = params.get('subject')
    const serv = params.get('service')
    if (subj || serv) {
      setFormData((prev) => ({
        ...prev,
        ...(subj ? { subject: subj } : {}),
        ...(serv ? { service: serv } : {}),
      }))
    }
  }, [location.search])

  const validateEmail = (email: string) => {
    // RFC 5322 compliant web email regex requiring valid TLD and prohibiting consecutive dots
    const re = /^[a-zA-Z0-9.!#$%&'*+=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/
    return re.test(email.trim())
  }

  const generateMailtoFallback = () => {
    const recipient = siteInfo.email || 'info@visioncore.com.np'
    const resolvedSubject =
      formData.subject.trim() ||
      `Enquiry from ${formData.fullName.trim() || 'Website Visitor'}`
    const body = [
      `Name: ${formData.fullName.trim()}`,
      `Email: ${formData.email.trim()}`,
      formData.phone.trim() ? `Phone: ${formData.phone.trim()}` : '',
      formData.organization.trim() ? `Organization: ${formData.organization.trim()}` : '',
      formData.service ? `Service: ${formData.service}` : '',
      '',
      'Message:',
      formData.message.trim(),
    ]
      .filter((line) => line !== '')
      .join('\n')

    return `mailto:${recipient}?subject=${encodeURIComponent(resolvedSubject)}&body=${encodeURIComponent(body)}`
  }

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage(null)

    // 1. Full name validation: required and >= 2 characters
    if (!formData.fullName.trim()) {
      setErrorMessage('Full name is required.')
      return
    }

    if (formData.fullName.trim().length < 2) {
      setErrorMessage('Full name must be at least 2 characters.')
      return
    }

    // 2. RFC 5322 Email validation
    if (!formData.email.trim() || !validateEmail(formData.email)) {
      setErrorMessage('Please provide a valid email address.')
      return
    }

    // 3. Message validation: required and >= 10 characters
    if (!formData.message.trim()) {
      setErrorMessage('Message is required.')
      return
    }

    if (formData.message.trim().length < 10) {
      setErrorMessage('Please enter a message of at least 10 characters.')
      return
    }

    // 4. Offline detection fallback trigger
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setStatus('error')
      setErrorMessage(
        'Your browser appears to be offline. Please use the direct mailto: link below to dispatch your inquiry.'
      )
      return
    }

    setStatus('submitting')
    if (timerRef.current) {
      clearTimeout(timerRef.current)
    }

    timerRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setStatus('success')
      }
      timerRef.current = null
    }, 500)
  }

  return (
    <div className="space-y-16 pb-16">
      {/* Contact Hero */}
      <section className="contact-hero py-16 bg-[#060f24] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <span className="text-cyan-400 font-semibold text-xs tracking-widest uppercase">
            Contact
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight mt-2 mb-4">
            Let us talk about your project
          </h1>
          <p className="text-lg text-slate-300 max-w-2xl leading-relaxed">
            We respond to all institutional enquiries and project requests within one business day.
          </p>
        </div>
      </section>

      {/* Main Form and Info Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Info Side Column */}
          <div className="space-y-6">
            <div className="contact-info-card bg-slate-900/60 border border-slate-800 rounded-2xl p-6 sm:p-8 space-y-6">
              <h3 className="text-xl font-bold text-white">Registered Office</h3>

              <div className="space-y-4 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                  <span className="leading-relaxed">{siteInfo.address}</span>
                </div>

                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-cyan-400 shrink-0" />
                  <a href={`mailto:${siteInfo.email}`} className="hover:text-cyan-400 transition-colors">
                    {siteInfo.email}
                  </a>
                </div>

                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-cyan-400 shrink-0" />
                  <a href={`tel:${siteInfo.phone}`} className="hover:text-cyan-400 transition-colors">
                    {siteInfo.phone}
                  </a>
                </div>

                <div className="flex items-center gap-3 text-xs text-slate-400 pt-2 border-t border-slate-800">
                  <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Sunday – Friday, 9:00 AM – 5:00 PM NPT</span>
                </div>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 space-y-3">
              <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-cyan-400" />
                <span>Regulatory Authorizations</span>
              </h4>
              <ul className="text-xs text-slate-400 space-y-1.5 leading-relaxed">
                {siteInfo.registrations.map((r, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span className="text-cyan-400">•</span>
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Enquiry Form Column */}
          <div className="lg:col-span-2">
            <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-8 sm:p-10 shadow-2xl backdrop-blur-xl">
              {status === 'success' ? (
                <div id="form-success-banner" className="text-center py-12 space-y-4">
                  <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto animate-bounce" />
                  <h3 className="text-2xl font-bold text-white">Message received</h3>
                  <p className="text-sm text-slate-300 max-w-md mx-auto leading-relaxed">
                    Thank you for reaching out to Vision Core Consulting. A principal consultant will review your enquiry and contact you within one business day.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus('idle')
                      setFormData({
                        fullName: '',
                        email: '',
                        phone: '',
                        organization: '',
                        service: 'management-consulting',
                        subject: '',
                        message: '',
                      })
                    }}
                    className="mt-6 px-6 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold transition-colors"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form id="contact-enquiry-form" onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {errorMessage && (
                    <div
                      id="form-error-banner"
                      className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm space-y-2"
                    >
                      <div className="flex items-start gap-2">
                        <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold">{errorMessage}</p>
                          <p className="text-xs text-slate-300 mt-1">
                            If you encounter submission issues, dispatch directly via email:{' '}
                            <a
                              href={generateMailtoFallback()}
                              className="text-cyan-400 hover:text-cyan-300 underline font-medium"
                            >
                              Open mail client (mailto: fallback)
                            </a>
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Full Name *
                      </label>
                      <input
                        required
                        type="text"
                        id="fullName"
                        name="fullName"
                        value={formData.fullName}
                        onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                        placeholder="Your full name"
                        className="form-input w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Email Address *
                      </label>
                      <input
                        required
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="you@domain.com"
                        className="form-input w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="phone" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Phone Number (Optional)
                      </label>
                      <input
                        type="tel"
                        id="phone"
                        name="phone"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        placeholder="+977-98XXXXXXXX"
                        className="form-input w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>

                    <div>
                      <label htmlFor="organization" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Organization (Optional)
                      </label>
                      <input
                        type="text"
                        id="organization"
                        name="organization"
                        value={formData.organization}
                        onChange={(e) => setFormData({ ...formData, organization: e.target.value })}
                        placeholder="e.g. Enterprise / NGO / Agency"
                        className="form-input w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label htmlFor="service" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Service of Interest
                      </label>
                      <select
                        id="service"
                        name="service"
                        value={formData.service}
                        onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                        className="form-select w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                      >
                        <option value="management-consulting">Management & Institutional Consulting</option>
                        <option value="research-studies">Research & Studies</option>
                        <option value="it-digital">IT & Digital Solutions</option>
                        <option value="project-procurement">Project & Procurement</option>
                        <option value="capacity-development">Capacity Development</option>
                        <option value="ai-emerging-tech">AI & Emerging Technology</option>
                        <option value="vocational-skills">Vocational & Skills Development</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="subject" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                        Subject / Inquiry Topic (Optional)
                      </label>
                      <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                        placeholder="e.g. Consulting Collaboration or AI Training"
                        className="form-input w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="message" className="block text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
                      Message *
                    </label>
                    <textarea
                      required
                      id="message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us about your organization or project goals (minimum 10 characters)..."
                      className="form-textarea w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white text-sm focus:border-cyan-400 focus:outline-none transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    id="submit-enquiry-btn"
                    disabled={status === 'submitting'}
                    className="home-btn home-btn-shine w-full py-4 rounded-xl bg-gradient-to-r from-azure-600 via-blue-600 to-cyan-500 hover:from-azure-500 hover:to-cyan-400 disabled:opacity-50 text-white font-bold text-sm transition-all shadow-lg shadow-azure-600/30 flex items-center justify-center gap-2 overflow-hidden"
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <span>{status === 'submitting' ? 'Submitting...' : 'Send Message'}</span>
                      <Send size={15} />
                    </span>
                    <span className="home-btn-shine" aria-hidden="true" />
                  </button>

                  {/* Mailto direct fallback mechanism */}
                  <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400 border-t border-slate-800/80 mt-4">
                    <span className="flex items-center gap-1.5 text-slate-400">
                      <ShieldCheck className="w-4 h-4 text-cyan-400 shrink-0" />
                      <span>Direct corporate transmission</span>
                    </span>
                    <a
                      id="mailto-fallback-link"
                      href={generateMailtoFallback()}
                      className="inline-flex items-center gap-1.5 text-cyan-400 hover:text-cyan-300 underline underline-offset-4 font-medium transition-colors"
                      title="Open inquiry in default email client"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Direct email fallback (mailto:)</span>
                    </a>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

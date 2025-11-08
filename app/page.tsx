export default function Page() {
  return (
    <main>
      <h1 style={{fontSize: '2rem', fontWeight: 700, color: '#f5f5f5'}}>Iqra ? AI Call Assistant</h1>
      <p style={{marginTop: '1rem', color: '#cbd5e1'}}>
        Assalamualaikum, this is Iqra, Syed Eman Ali Shah?s virtual assistant. Urdu and English, emotionally aware, and ready to help.
      </p>
      <div style={{marginTop: '2rem', padding: '1rem', background: '#0b1220', borderRadius: 12, border: '1px solid #1f2937'}}>
        <p style={{color: '#9ca3af'}}>Use the Twilio webhooks at <code>/api/voice</code> and <code>/api/voice/handle</code> as your phone number voice URLs.</p>
      </div>
    </main>
  );
}

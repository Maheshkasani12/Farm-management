import React from 'react';

export function AboutPage() {
  const team = [
    { name: 'Dr. Rajvir Singh',  role: 'Veterinary Advisor',    emoji: '👨‍⚕️' },
    { name: 'Priya Sharma',      role: 'Full Stack Developer',   emoji: '👩‍💻' },
    { name: 'Harjeet Kaur',      role: 'AI/ML Engineer',         emoji: '🧠' },
    { name: 'Manpreet Sandhu',   role: 'Farm Management Expert', emoji: '🌾' },
  ];

  const features = [
    { icon: '🤖', title: 'AI Disease Prediction',   desc: 'Rule-based AI analyzes 30-day health data to predict diseases with confidence scores.' },
    { icon: '📊', title: 'Smart Data Tracking',      desc: 'Track production, food, water, medicine, and disease records for every animal.' },
    { icon: '💬', title: 'AI Chatbot Assistant',     desc: '24/7 chatbot provides instant answers about feeding, diseases, and care.' },
    { icon: '🔐', title: 'Secure Role-Based Access', desc: 'JWT authentication with admin and farmer roles to protect your data.' },
    { icon: '📱', title: 'Fully Responsive',          desc: 'Optimized for mobile, tablet, and desktop — manage your farm anywhere.' },
    { icon: '🌿', title: 'Prevention Guides',         desc: 'Comprehensive care guides for cows, buffaloes, goats, and chickens.' },
  ];

  return (
    <div className="space-y-12 animate-fade-in">
      {/* Hero */}
      <div className="bg-farm-gradient rounded-3xl p-10 text-white text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-hero-pattern opacity-10" />
        <div className="relative z-10">
          <div className="text-6xl mb-4">🌿</div>
          <h1 className="text-4xl font-display font-bold mb-3">About FarmAI</h1>
          <p className="text-green-200 max-w-xl mx-auto text-lg leading-relaxed">
            An AI-powered farm management system built to help Indian farmers monitor, manage, 
            and improve the health of their livestock with modern technology.
          </p>
        </div>
      </div>

      {/* Mission */}
      <div className="card text-center max-w-3xl mx-auto">
        <h2 className="text-2xl font-display font-bold text-gray-800 mb-4">Our Mission</h2>
        <p className="text-gray-600 leading-relaxed text-lg">
          We believe every farmer deserves access to intelligent tools that were once only 
          available to large agricultural enterprises. FarmAI democratizes livestock health management 
          by combining simple, intuitive design with powerful AI-driven insights.
        </p>
      </div>

     

      

 
    </div>
  );
}

export function ContactPage() {
  const [form, setForm]     = React.useState({ name: '', email: '', subject: '', message: '' });
  const [submitted, setSubmitted] = React.useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // In production: send to API endpoint
    setSubmitted(true);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-display font-bold text-gray-800">Contact Us</h1>
        <p className="text-gray-500 mt-2">We'd love to hear from you. Send us a message!</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contact Info */}
        <div className="space-y-4">
          {[
            { icon: '📧', label: 'Email',    value: 'helpdesk-agri@gov.in',       color: 'bg-blue-50 text-blue-700' },
            { icon: '📞', label: 'Phone',    value: '040-23383370',        color: 'bg-green-50 text-green-700' },
            { icon: '📍', label: 'Address',  value: 'Commissioner & Director of Agriculture PJTSAU Campus, Rajendranagar Hyderabad, Telangana – 500030', color: 'bg-yellow-50 text-yellow-700' },
            { icon: '🕐', label: 'Support',  value: 'Mon-Sat, 9AM - 6PM IST',  color: 'bg-purple-50 text-purple-700' },
          ].map(item => (
            <div key={item.label} className={`card flex items-start gap-3 ${item.color.split(' ')[0]} border-0`}>
              <div className="text-2xl">{item.icon}</div>
              <div>
                <p className={`text-xs font-semibold uppercase ${item.color.split(' ')[1]}`}>{item.label}</p>
                <p className="text-sm text-gray-800 mt-0.5">{item.value}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-2 card">
          {submitted ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">✅</div>
              <h3 className="text-xl font-display font-bold text-gray-800 mb-2">Message Sent!</h3>
              <p className="text-gray-500 text-sm mb-6">We'll get back to you within 24 hours.</p>
              <button onClick={() => { setForm({ name:'',email:'',subject:'',message:'' }); setSubmitted(false); }}
                className="btn-primary">Send Another</button>
            </div>
          ) : (
            <>
              <h2 className="text-xl font-display font-bold text-gray-800 mb-5">Send a Message</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Your Name</label>
                    <input className="input-field" placeholder="Ranjit Singh"
                      value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Email</label>
                    <input type="email" className="input-field" placeholder="you@email.com"
                      value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} required />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Subject</label>
                  <input className="input-field" placeholder="How can we help?"
                    value={form.subject} onChange={e => setForm(p=>({...p,subject:e.target.value}))} required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Message</label>
                  <textarea className="input-field" rows={5} placeholder="Describe your issue or question in detail..."
                    value={form.message} onChange={e => setForm(p=>({...p,message:e.target.value}))} required />
                </div>
                <button type="submit" className="btn-primary w-full">Send Message 📤</button>
              </form>
            </>
          )}
        </div>
      </div>

      {/* FAQ */}
      <div className="card">
        <h2 className="text-xl font-display font-bold text-gray-800 mb-5">Frequently Asked Questions</h2>
        <div className="space-y-4">
          {[
            { q: 'How does AI prediction work?', a: 'The AI engine analyzes the last 30 days of production, food intake, disease, and medicine records to detect patterns indicating possible diseases.' },
            { q: 'Is my farm data secure?', a: 'Yes. All data is protected with JWT authentication and only you (or an admin) can access your animal records.' },
            { q: 'Can I use this on mobile?', a: 'Absolutely. FarmAI is fully responsive and works great on smartphones, tablets, and desktops.' },
            { q: 'How accurate is the AI prediction?', a: 'The rule-based AI has around 65-80% confidence for common diseases. Always consult a veterinarian for confirmed diagnosis.' },
          ].map((faq, i) => (
            <details key={i} className="group bg-gray-50 rounded-xl p-4 cursor-pointer">
              <summary className="font-semibold text-gray-800 text-sm flex items-center justify-between">
                {faq.q}
                <span className="text-gray-400 group-open:rotate-180 transition-transform">▾</span>
              </summary>
              <p className="text-sm text-gray-600 mt-3 leading-relaxed">{faq.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}

export default AboutPage;

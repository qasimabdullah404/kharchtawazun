const CONTACT = 'qaximabdullah@hotmail.com';
const UPDATED = '27 December 2026';
const TURNSTILE_PRIVACY = 'https://www.cloudflare.com/turnstile-privacy-policy/';

const SECTIONS = [
  ['What we store', 'Your name, email, a hashed version of your password, and the budget, categories and expenses you enter.'],
  ['Why', 'Only to run your account and show you your budget. We don’t sell your data or show ads.'],
  ['Cookies', 'One essential cookie keeps you logged in for up to 1 day.'],
  ['Bot protection', 'We use Cloudflare Turnstile to block automated sign-ups. Its script loads when you visit this site. Cloudflare processes technical signals such as your IP address, browser details (user agent) and connection fingerprint, and also uses them to improve its bot detection.'],
  ['Other services', 'Fonts load from Google Fonts, so Google receives your IP address. We also use your IP address briefly to limit repeated login and sign-up attempts.'],
  ['Who can see your data', 'Other users can’t. The person running this service can access the database.'],
  ['Deleting your data', `Delete your account under Settings, or email ${CONTACT}. Copies may remain in backups for a while.`],
  ['Hosting', 'The app and its database run on servers from Linode (Akamai).'],
];

export default function Privacy() {
  return (
    <main className="page">
      <a href="/">Back to Kharch Tawazun</a>
      <h1>Kharch Tawazun privacy policy</h1>
      <p>Last updated: {UPDATED}</p>
      {SECTIONS.map(([title, text]) => (
        <section key={title}>
          <h2>{title}</h2>
          <p>{text}</p>
        </section>
      ))}
      <p>
        More detail: <a href={TURNSTILE_PRIVACY}>Cloudflare Turnstile Privacy Addendum</a>
      </p>
    </main>
  );
}

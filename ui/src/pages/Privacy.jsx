const CONTACT = 'you@example.com';
const UPDATED = '26 December 2026';

const SECTIONS = [
  ['What we store', 'Your name, email, a hashed version of your password, and the budget, categories and expenses you enter.'],
  ['Why', 'Only to run your account and show you your budget. We don’t sell your data or show ads.'],
  ['Cookies', 'One essential cookie keeps you logged in for up to 1 day.'],
  ['Other services', 'Fonts load from Google Fonts, so Google receives your IP address. Your IP address is also used briefly to limit repeated login attempts.'],
  ['Who can see your data', 'Other users can’t. The person running this service can access the database.'],
  ['Deleting your data', `Delete your account under Settings, or email ${CONTACT}. Copies may remain in backups for a while.`],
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
    </main>
  );
}
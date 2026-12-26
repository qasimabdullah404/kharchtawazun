export default function Landing() {
  return (
    <main className="page">
      <p className="brand">Kharch Tawazun</p>
      <h1>Know what’s left of your budget</h1>
      <p>Set a start date and a total, record what you spend, and see what remains.</p>
      <p>
        <a className="cta" href="/login?mode=register">Create account</a>{' '}
        <a href="/login">Log in</a>
      </p>
      <section className="panel">
        <h2>What you can do</h2>
        <ul>
          <li>Use ready-made categories or add your own</li>
          <li>Add, edit and delete expenses</li>
          <li>See your spending by category and the share of budget used</li>
        </ul>
      </section>
      <footer><a href="/privacy">Privacy policy</a></footer>
    </main>
  );
}